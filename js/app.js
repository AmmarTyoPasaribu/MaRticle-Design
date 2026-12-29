/** MaRticle Design: the editor. Engine, presets, text and exporters live in their own files. */
(function () {
    'use strict';

    const $ = id => document.getElementById(id);
    const M = Marticle;
    const SCENE_KEY = 'marticle-scene';
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const store = {
        get(key) { try { return localStorage.getItem(key); } catch { return null; } },
        set(key, value) { try { localStorage.setItem(key, value); } catch { /* private mode: keep working without saving */ } }
    };

    /** h('button', { class: 'btn', onclick }, 'text', child) */
    function h(tag, props = {}, ...children) {
        const el = document.createElement(tag);
        for (const [k, v] of Object.entries(props)) {
            if (v === undefined || v === false) continue;
            if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
            else if (k in el && k !== 'list' && typeof v !== 'string') el[k] = v;
            else el.setAttribute(k, v);
        }
        el.append(...children.filter(c => c !== null && c !== undefined));
        return el;
    }
    function icon(name) {
        const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), use = document.createElementNS(ns, 'use');
        use.setAttribute('href', '#i-' + name);
        svg.append(use);
        return svg;
    }
    function tip(el, text) { el.title = text; el.setAttribute('aria-label', text); }

    // ================= state =================

    const scene = new M.Scene({ layers: PRESETS[0].layers, background: PRESETS[0].background, name: tr(PRESETS[0].name) });
    let active = scene.layers.length - 1;   // index into scene.layers; last is in front
    let playing = !calm;
    let presetId = null;
    let group = 'all';
    let job = null;                         // running video render: { canvas, stop }
    let videoTypes = [];

    const layer = () => scene.layers[active];
    const cfg = () => layer().config;

    // ---------- history: whole-scene snapshots, so undo works across layers ----------

    const history = [];
    let cursor = -1, pending = 0;

    function record() {
        clearTimeout(pending); pending = 0;
        const snap = JSON.stringify({ scene: scene.serialize(true), active });
        if (cursor >= 0 && JSON.stringify(JSON.parse(history[cursor]).scene) === JSON.stringify(JSON.parse(snap).scene)) return;
        history.splice(cursor + 1);
        history.push(snap);
        if (history.length > 100) history.shift();
        cursor = history.length - 1;
        store.set(SCENE_KEY, JSON.stringify(scene.serialize()));
        syncHistory();
    }
    function changed() { clearTimeout(pending); pending = setTimeout(record, 300); }
    function travel(step) {
        if (pending) record();
        if (cursor + step < 0 || cursor + step >= history.length) return;
        cursor += step;
        const snap = JSON.parse(history[cursor]);
        scene.load(snap.scene);
        active = Math.min(snap.active, scene.layers.length - 1);
        store.set(SCENE_KEY, JSON.stringify(scene.serialize()));
        syncAll();
        syncHistory();
    }
    function syncHistory() { $('undoBtn').disabled = cursor <= 0; $('redoBtn').disabled = cursor >= history.length - 1; }

    // ---------- opening scenes ----------

    function presetScene(p) {
        return M.normalizeScene({ name: tr(p.name), background: p.background, layers: p.layers });
    }
    function settle() {
        scene.clear();
        if (!scene.layers.some(l => l.config.burstCount)) scene.prewarm(calm ? 3 : 1);
        else if (calm) scene.prewarm(0.5);
    }
    function openScene(def) {
        if (pending) record();
        scene.load(def);
        // Select the busiest layer: it is the one people want to change first.
        const amount = scene.layers.map(l => l.config.emissionRate + l.config.burstCount);
        active = amount.indexOf(Math.max(...amount));
        settle();
        setPlaying(!calm);
        syncAll();
        record();
    }
    function addLayers(defs) {
        const room = M.MAX_LAYERS - scene.layers.length;
        if (defs.length > room) return toast(t('tMaxLayers', { n: M.MAX_LAYERS })), false;
        scene.layers.push(...defs.map(d => new M.Layer(d)));
        active = scene.layers.length - 1;
        syncAll();
        record();
        return true;
    }

    // ================= toast =================

    let toastTimer = 0;
    function toast(message, action) {
        const el = $('toast');
        el.replaceChildren(message);
        if (action) el.append(h('button', { onclick: () => { action.run(); el.classList.remove('show'); } }, action.label));
        // Modal dialogs cover the page, so the message moves into the open one.
        (document.querySelector('dialog[open]') || document.body).append(el);
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), action ? 5000 : 2800);
    }
    const undoAction = () => ({ label: t('undoShort'), run: () => travel(-1) });

    // ================= stage =================

    const view = $('stageView'), canvas = $('stageCanvas'), ctx = canvas.getContext('2d');
    let ratio = 1, last = 0, frames = 0, statTime = 0, hovering = false;

    function resizeStage() {
        const w = view.clientWidth, hgt = view.clientHeight;
        if (!w || !hgt) return;
        ratio = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(hgt * ratio);
        scene.resize(w, hgt);
        drawStage();
        drawGuides();
    }

    function drawStage() {
        if (!job || !job.canvas) return scene.render(ctx, { scale: ratio });
        const k = Math.min(canvas.width / job.canvas.width, canvas.height / job.canvas.height);
        const w = job.canvas.width * k, hgt = job.canvas.height * k;
        ctx.fillStyle = '#0a1214';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(job.canvas, (canvas.width - w) / 2, (canvas.height - hgt) / 2, w, hgt);
    }

    function tick(now) {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        if (job) {
            // The stage shows the frames being rendered; see startRender.
        } else if (playing) {
            if (!hovering) Exporter.ghost(scene);
            scene.step(dt * Number($('speedSelect').value));
        }
        drawStage();
        animateThumb(dt);
        frames++;
        if (now - statTime > 500) {
            $('statFps').textContent = Math.round(frames * 1000 / (now - statTime));
            frames = 0; statTime = now;
            syncCounts();
        }
        requestAnimationFrame(tick);
    }

    function syncCounts() {
        const full = scene.layers.some(l => l.visible && l.particles.length >= M.MAX_PARTICLES);
        $('statCount').textContent = scene.count.toLocaleString(LANG ? 'id' : 'en');
        $('statCount').classList.toggle('full', full);
        if (full) explain($('explainer'), null, t('atLimit', { n: M.MAX_PARTICLES.toLocaleString(LANG ? 'id' : 'en') }));
        layerCounts.forEach((el, i) => { if (scene.layers[i]) el.textContent = scene.layers[i].particles.length; });
    }

    function setPlaying(value) {
        playing = value;
        $('playBtn').querySelector('use').setAttribute('href', playing ? '#i-pause' : '#i-play');
        tip($('playBtn'), t(playing ? 'pause' : 'play'));
    }
    function restart() { settle(); setPlaying(true); }
    function burst() { scene.burst(200, layer()); if (!playing) setPlaying(true); }
    function setFocusMode(on) { document.body.classList.toggle('focus-stage', on); $('fullBtn').setAttribute('aria-pressed', on); resizeStage(); }
    function toggleGuides() {
        const off = document.body.classList.toggle('no-guides');
        $('guidesBtn').setAttribute('aria-pressed', !off);
    }

    // ---------- emitter guides and handles ----------

    function wedge(cx, cy, r, direction, spread) {
        const p = a => [cx + Math.cos(a * Math.PI / 180) * r, cy + Math.sin(a * Math.PI / 180) * r].map(v => v.toFixed(1)).join(' ');
        if (spread >= 359) return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
        return `M${cx} ${cy}L${p(direction - spread / 2)}A${r} ${r} 0 ${spread > 180 ? 1 : 0} 1 ${p(direction + spread / 2)}Z`;
    }

    function drawGuides() {
        const c = cfg(), w = scene.env.width, hgt = scene.env.height, s = c.emitterSize;
        let out = '';
        if (c.emitterShape !== 'screen') {
            for (const e of c.emitters) {
                const x = e.x * w, y = e.y * hgt;
                const box = {
                    line: `<line x1="${x - s}" x2="${x + s}" y1="${y}" y2="${y}"/>`, width: `<line x1="0" x2="${w}" y1="${y}" y2="${y}"/>`,
                    circle: `<circle cx="${x}" cy="${y}" r="${s}"/>`, ring: `<circle cx="${x}" cy="${y}" r="${s}"/>`,
                    rectangle: `<rect x="${x - s}" y="${y - s / 2}" width="${s * 2}" height="${s}"/>`
                }[c.emitterShape] || '';
                const a = c.direction * Math.PI / 180;
                out += `<g class="shape">${box}</g><path class="cone" d="${wedge(x, y, 52, c.direction, c.spread)}"/>` +
                    `<line class="aim" x1="${x}" y1="${y}" x2="${x + Math.cos(a) * 52}" y2="${y + Math.sin(a) * 52}"/>`;
            }
        }
        $('guides').innerHTML = out; // numbers only, all from the validated config

        const list = c.emitterShape === 'screen' ? [] : c.emitters, box = $('handles');
        while (box.children.length > list.length) box.lastChild.remove();
        while (box.children.length < list.length) box.append(makeHandle());
        list.forEach((e, i) => {
            const el = box.children[i];
            el.style.left = e.x * 100 + '%'; el.style.top = e.y * 100 + '%';
            tip(el, t('handle', { n: i + 1 }));
        });
    }

    function makeHandle() {
        const el = h('button', { class: 'handle' });
        const index = () => [...$('handles').children].indexOf(el);
        const move = (x, y) => {
            const e = cfg().emitters[index()];
            e.x = Math.min(1, Math.max(0, x)); e.y = Math.min(1, Math.max(0, y));
            drawGuides(); changed();
        };
        el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); e.stopPropagation(); });
        el.addEventListener('pointermove', e => {
            if (!el.hasPointerCapture(e.pointerId)) return;
            const r = view.getBoundingClientRect();
            move((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
        });
        el.addEventListener('dblclick', e => e.stopPropagation());
        el.addEventListener('keydown', e => {
            const p = cfg().emitters[index()], d = e.shiftKey ? 0.05 : 0.01;
            const by = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
            if (by) { e.preventDefault(); move(p.x + by[0], p.y + by[1]); }
            if ((e.key === 'Delete' || e.key === 'Backspace') && cfg().emitters.length > 1) {
                e.preventDefault(); cfg().emitters.splice(index(), 1); syncInspector(); changed();
            }
        });
        return el;
    }

    function addEmitter(x, y) {
        const c = cfg();
        if (c.emitters.length >= M.MAX_EMITTERS || c.emitterShape === 'screen') return;
        c.emitters.push({ x, y });
        syncInspector(); changed();
    }

    view.addEventListener('pointermove', e => {
        hovering = true;
        const r = view.getBoundingClientRect();
        scene.movePointer(e.clientX - r.left, e.clientY - r.top);
    });
    view.addEventListener('pointerdown', () => view.classList.add('touching'));
    view.addEventListener('pointerleave', () => { hovering = false; scene.leavePointer(); view.classList.remove('touching'); });
    view.addEventListener('dblclick', e => {
        const r = view.getBoundingClientRect();
        addEmitter((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    });

    // ================= preset library =================

    let live = null; // the thumbnail being animated under the cursor

    function thumbScene(p) {
        const s = new M.Scene(presetScene(p), { seed: 11, width: 640, height: 400 });
        const longest = Math.max(...s.layers.map(l => l.config.lifetime.max));
        Exporter.advance(s, p.still || Math.min(longest, 5));
        return s;
    }
    function drawThumb(el, s) { s.render(el.getContext('2d'), { scale: el.width / 640 }); }

    // Thumbnails are simulated one per idle moment so the page stays responsive.
    const thumbQueue = [];
    const idle = window.requestIdleCallback || (fn => setTimeout(fn, 16));
    function nextThumb() {
        const item = thumbQueue.shift();
        if (!item) return;
        if (item.el.isConnected) drawThumb(item.el, item.preset.thumb = item.preset.thumb || thumbScene(item.preset));
        idle(nextThumb);
    }
    function animateThumb(dt) {
        if (!live || !live.preset.thumb || calm) return;
        Exporter.advance(live.preset.thumb, dt);
        drawThumb(live.el, live.preset.thumb);
    }

    let saved = [];
    function loadSaved() {
        saved = SavedPresets.all().map(s => ({ id: 'mine:' + s.name, name: s.name, background: s.scene.background, layers: s.scene.layers, mine: true }));
    }

    function renderChips() {
        $('groupChips').replaceChildren(...PRESET_GROUPS.map(([id, name]) => h('button', {
            class: 'chip', 'aria-pressed': String(id === group),
            onclick: () => { group = id; renderChips(); renderPresets(); }
        }, tr(name))));
    }

    function renderPresets() {
        live = null;
        thumbQueue.length = 0;
        const list = group === 'mine' ? saved : group === 'all' ? [...saved, ...PRESETS] : PRESETS.filter(p => p.group === group);
        const cards = list.map(p => {
            const name = tr(p.name), el = h('canvas', { width: 280, height: 175, 'aria-hidden': 'true' });
            thumbQueue.push({ el, preset: p });
            const about = () => explain($('presetExplainer'), name, p.mine ? t('savedOn') : `${t('goodFor')}: ${tr(p.use).replace(/^./, c => c.toLowerCase())}.`);
            const card = h('div', {
                class: 'preset', 'data-id': p.id,
                onpointerenter: () => { live = { el, preset: p }; about(); }, onpointerleave: () => { live = null; }, onfocusin: about
            }, h('button', { class: 'preset-main', onclick: () => { presetId = p.id; openScene(presetScene(p)); } }, el, h('span', { class: 'preset-name' }, name)));
            const side = h('button', { class: 'preset-side' }, icon(p.mine ? 'trash' : 'plus'));
            tip(side, t(p.mine ? 'removeSaved' : 'addLayerFrom', { name }));
            side.addEventListener('click', () => {
                if (!p.mine) return addLayers(presetScene(p).layers);
                const keep = p;
                SavedPresets.remove(p.name); loadSaved(); renderPresets();
                toast(t('tDeleted', { name }), { label: t('undoShort'), run: () => { SavedPresets.save(keep.name, presetScene(keep)); loadSaved(); renderPresets(); } });
            });
            card.append(side);
            return card;
        });
        $('presetGrid').replaceChildren(...(cards.length ? cards : [h('p', { class: 'empty' }, t('noSaved'))]));
        markPreset();
        idle(nextThumb);
    }
    function markPreset() { for (const c of $('presetGrid').children) c.setAttribute('aria-current', String(c.dataset.id === presetId)); }

    // ================= layers =================

    let layerCounts = [];

    function layerPaint(l) {
        const c = l.config;
        if (c.particleShape === 'emoji') return 'var(--raise-2)';
        return c.colorRandom ? 'conic-gradient(#ff6b6b,#ffd166,#4be3a4,#5fa8ff,#c77dff,#ff6b6b)' : `linear-gradient(135deg,${c.colorStart},${c.colorMid},${c.colorEnd})`;
    }

    function renderLayers() {
        layerCounts = [];
        const rows = scene.layers.map((l, i) => {
            const on = i === active;
            const count = h('small', {}, String(l.particles.length));
            layerCounts[i] = count;
            const name = on
                ? h('input', { class: 'layer-name', maxlength: '40', value: l.name, 'aria-label': t('layerName'), spellcheck: 'false', oninput: e => { l.name = e.target.value.trim() || t('newLayer', { n: i + 1 }); changed(); }, onkeydown: e => { if (e.key === 'Enter') e.target.blur(); } })
                : h('button', { class: 'layer-name' }, l.name);
            const eye = h('button', { class: 'icon-btn sm', onclick: e => { e.stopPropagation(); l.visible = !l.visible; renderLayers(); changed(); } }, icon(l.visible ? 'eye' : 'eye-off'));
            tip(eye, t(l.visible ? 'hide' : 'show'));
            return h('li', {
                class: 'layer' + (on ? ' active' : '') + (l.visible ? '' : ' off'),
                onclick: () => { if (active !== i) { active = i; renderLayers(); syncInspector(); } }
            }, h('span', { class: 'swatch', style: 'background:' + layerPaint(l) }), name, count, eye);
        });
        $('layerList').replaceChildren(...rows.reverse()); // front layer on top
        $('layerUp').disabled = active >= scene.layers.length - 1;
        $('layerDown').disabled = active <= 0;
        $('layerDelete').disabled = scene.layers.length < 2;
        $('layerCopy').disabled = $('layerAdd').disabled = scene.layers.length >= M.MAX_LAYERS;
    }

    function moveLayer(step) {
        const [l] = scene.layers.splice(active, 1);
        active += step;
        scene.layers.splice(active, 0, l);
        renderLayers(); record();
    }
    $('layerUp').onclick = () => moveLayer(1);
    $('layerDown').onclick = () => moveLayer(-1);
    $('layerAdd').onclick = () => addLayers([{ name: t('newLayer', { n: scene.layers.length + 1 }), visible: true, config: M.normalizeConfig({}) }]);
    $('layerCopy').onclick = () => addLayers([{ name: layer().name, visible: true, config: M.normalizeConfig(cfg()) }]);
    $('layerDelete').onclick = () => {
        const { name } = layer();
        scene.layers.splice(active, 1);
        active = Math.max(0, active - 1);
        syncAll(); record();
        toast(t('tDeleted', { name }), undoAction());
    };

    // ================= inspector =================

    let controls = []; // { el, item, sync() }

    function explain(box, title, text) { box.replaceChildren(...(title ? [h('b', {}, title)] : []), text); }

    function setValue(key, value) {
        cfg()[key] = value;
        layer().invalidate();
        changed();
        refresh(key);
    }

    // Update what depends on a value without rebuilding the control being dragged.
    function refresh(key) {
        for (const c of controls) {
            c.el.hidden = Boolean(c.item.when && !c.item.when(cfg()));
            if (c.item.key !== key) c.sync();
        }
        drawGuides();
        drawLife();
        const row = $('layerList').querySelector('.active .swatch');
        if (row) row.style.background = layerPaint(layer());
    }

    /** Slider plus number box. `get`/`set` use engine units; percentages are shown ×100. */
    function rangeControl(item, get, set) {
        const f = item.pct ? 100 : 1, [min, max] = M.LIMITS[item.key].map(v => v * f), step = item.pct ? 1 : item.step;
        const id = 'c-' + item.key;
        const range = h('input', { type: 'range', id, min: String(min), max: String(max), step: String(step) });
        const number = h('input', { type: 'number', min: String(min), max: String(max), step: String(step), 'aria-label': tr(item.label) });
        // Settings that can go negative fill from zero, the others from the left edge.
        const zero = min < 0 ? -min / (max - min) * 100 : 0;
        const paint = () => {
            const p = (range.value - min) / (max - min) * 100;
            range.style.setProperty('--o', Math.min(zero, p) + '%');
            range.style.setProperty('--p', Math.max(zero, p) + '%');
        };
        const sync = () => {
            const v = +(get() * f).toFixed(2);
            range.value = v; paint();
            if (document.activeElement !== number) number.value = v;
        };
        range.addEventListener('input', () => { set(range.value / f); number.value = range.value; paint(); });
        number.addEventListener('input', () => {
            if (number.value === '' || !Number.isFinite(+number.value)) return;
            set(Math.min(max, Math.max(min, +number.value)) / f);
            range.value = number.value; paint();
        });
        number.addEventListener('change', sync);
        number.addEventListener('blur', () => { number.value = +(get() * f).toFixed(2); });
        const top = h('div', { class: 'ctl-top' }, h('label', { for: id }, tr(item.label)),
            h('span', { class: 'nums' }, number, h('span', { class: 'unit' }, item.pct ? '%' : item.unit)));
        return { nodes: [top, range], sync };
    }

    const BUILDERS = {
        range(item) { return rangeControl(item, () => cfg()[item.key], v => setValue(item.key, v)); },

        dual(item) {
            const [min, max] = M.LIMITS[item.key], label = tr(item.label);
            const names = LANG ? ['minimum', 'maksimum'] : ['minimum', 'maximum'];
            const make = type => names.map(n => h('input', { type, min: String(min), max: String(max), step: String(item.step), 'aria-label': `${label}, ${n}` }));
            const ranges = make('range'), numbers = make('number');
            const track = h('div', { class: 'dual' }, ...ranges);
            const sync = () => ['min', 'max'].forEach((side, i) => {
                const v = +cfg()[item.key][side].toFixed(2);
                ranges[i].value = v;
                if (document.activeElement !== numbers[i]) numbers[i].value = v;
                track.style.setProperty(i ? '--b' : '--a', (v - min) / (max - min) * 100 + '%');
            });
            const change = (i, raw) => {
                let v = Math.min(max, Math.max(min, raw));
                const now = cfg()[item.key];
                v = i ? Math.max(v, now.min) : Math.min(v, now.max);
                setValue(item.key, i ? { min: now.min, max: v } : { min: v, max: now.max });
                sync();
            };
            ranges.forEach((r, i) => r.addEventListener('input', () => change(i, +r.value)));
            numbers.forEach((n, i) => {
                // Commit when done typing: "1" on the way to "15" must not clamp the other end.
                n.addEventListener('change', () => { if (n.value !== '') change(i, +n.value); n.value = +cfg()[item.key][i ? 'max' : 'min'].toFixed(2); });
            });
            // Keep the lower thumb reachable when both sit at the far right.
            track.addEventListener('pointermove', e => {
                if (e.buttons) return;
                const r = track.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * (max - min) + min, v = cfg()[item.key];
                const low = Math.abs(x - v.min) < Math.abs(x - v.max) || (v.min === v.max && x < v.min);
                ranges[0].style.zIndex = low ? 1 : 0; ranges[1].style.zIndex = low ? 0 : 1;
            });
            return {
                nodes: [h('div', { class: 'ctl-top' }, h('span', { class: 'ctl-label' }, label),
                    h('span', { class: 'nums' }, numbers[0], '–', numbers[1], h('span', { class: 'unit' }, item.unit))), track], sync
            };
        },

        select(item) {
            const id = 'c-' + item.key;
            const el = h('select', { id, onchange: () => setValue(item.key, el.value) }, ...item.options.map(([v, label]) => h('option', { value: v }, tr(label))));
            return { nodes: [h('div', { class: 'ctl-top' }, h('label', { for: id }, tr(item.label))), el], sync: () => { el.value = cfg()[item.key]; } };
        },

        switch(item) {
            const el = h('input', { type: 'checkbox', role: 'switch', onchange: () => setValue(item.key, el.checked) });
            return { nodes: [h('label', { class: 'switch' }, h('span', { class: 'ctl-label' }, tr(item.label)), el)], sync: () => { el.checked = cfg()[item.key]; } };
        },

        text(item) {
            const id = 'c-' + item.key;
            const el = h('input', { id, class: 'text', maxlength: '16', autocomplete: 'off', oninput: () => { if (el.value.trim()) setValue(item.key, Array.from(el.value.trim()).slice(0, 8).join('')); } });
            return { nodes: [h('label', { class: 'ctl-label', for: id }, tr(item.label)), el], sync: () => { if (document.activeElement !== el) el.value = cfg()[item.key]; } };
        },

        shapes(item) {
            const buttons = M.SHAPES.map(shape => {
                const icon = h('canvas', { width: 48, height: 48 }), g = icon.getContext('2d');
                const img = new M.Layer({ name: '', visible: true, config: M.normalizeConfig({ particleShape: shape, colorStart: '#e9f1ef', glyph: '😊' }) }).sprite(0, 0, 64);
                if (shape === 'streak') { g.translate(24, 24); g.rotate(-0.8); g.drawImage(img, -24, -5, 48, 10); } else g.drawImage(img, 3, 3, 42, 42);
                const b = h('button', { onclick: () => setValue(item.key, shape), onpointerenter: () => explain($('explainer'), tr(SHAPE_NAMES[shape]), tr(item.help)) }, icon);
                tip(b, tr(SHAPE_NAMES[shape]));
                return b;
            });
            const mark = () => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(M.SHAPES[i] === cfg().particleShape)));
            buttons.forEach(b => b.addEventListener('click', mark));
            return { nodes: [h('span', { class: 'ctl-label' }, tr(item.label)), h('div', { class: 'shape-grid', role: 'group', 'aria-label': tr(item.label) }, ...buttons)], sync: mark };
        },

        colors(item) {
            const inputs = COLOR_LABELS.map(([key]) => { const el = h('input', { type: 'color', oninput: () => setValue(key, el.value) }); return el; });
            return {
                nodes: [h('span', { class: 'ctl-label' }, tr(item.label)), h('div', { class: 'colors' }, ...COLOR_LABELS.map(([, label], i) => h('label', {}, inputs[i], tr(label))))],
                sync: () => COLOR_LABELS.forEach(([key], i) => { inputs[i].value = cfg()[key]; })
            };
        },

        dial(item) {
            const dial = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            dial.setAttribute('class', 'dial'); dial.setAttribute('viewBox', '0 0 84 84'); dial.setAttribute('aria-hidden', 'true');
            const direction = rangeControl({ ...item, step: 1, unit: '°' }, () => cfg().direction, v => { setValue('direction', v); draw(); });
            const spread = rangeControl(SPREAD, () => cfg().spread, v => { setValue('spread', v); draw(); });
            const draw = () => {
                const c = cfg(), a = c.direction * Math.PI / 180, x = 42 + Math.cos(a) * 32, y = 42 + Math.sin(a) * 32;
                dial.innerHTML = `<circle class="face" cx="42" cy="42" r="41"/><path class="cone" d="${wedge(42, 42, 41, c.direction, c.spread)}"/><line class="needle" x1="42" y1="42" x2="${x}" y2="${y}"/><circle class="tip" cx="${x}" cy="${y}" r="6"/>`;
            };
            const sync = () => { direction.sync(); spread.sync(); draw(); };
            const aim = e => {
                const r = dial.getBoundingClientRect();
                const deg = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI;
                setValue('direction', Math.round((deg + 360) % 360 / (e.shiftKey ? 15 : 1)) * (e.shiftKey ? 15 : 1));
                sync();
            };
            dial.addEventListener('pointerdown', e => { dial.setPointerCapture(e.pointerId); aim(e); });
            dial.addEventListener('pointermove', e => { if (dial.hasPointerCapture(e.pointerId)) aim(e); });
            return { nodes: [h('div', { class: 'dial-row' }, dial, h('div', { class: 'stack' }, h('div', {}, ...direction.nodes), h('div', {}, ...spread.nodes)))], sync };
        },

        emitters(item) {
            const count = h('span', { class: 'nums' });
            const add = h('button', { class: 'btn', onclick: () => addEmitter(0.2 + Math.random() * 0.6, 0.2 + Math.random() * 0.6) }, tr(ADD_REMOVE.add));
            const reset = h('button', { class: 'btn', onclick: () => { cfg().emitters.splice(1); syncInspector(); changed(); } }, tr(ADD_REMOVE.reset));
            return {
                nodes: [h('div', { class: 'ctl-top' }, h('span', { class: 'ctl-label' }, tr(item.label)), count), h('div', { class: 'row-btns' }, add, reset)],
                sync: () => {
                    const n = cfg().emitters.length;
                    count.textContent = tr(ADD_REMOVE.count).replace('{n}', n).replace('{max}', M.MAX_EMITTERS);
                    add.disabled = n >= M.MAX_EMITTERS; reset.disabled = n < 2;
                }
            };
        }
    };

    function buildInspector() {
        const open = new Map([...$('groups').children].map(d => [d.dataset.id, d.open]));
        controls = [];
        $('groups').replaceChildren(...GROUPS.map(g => {
            const body = h('div', { class: 'group-body' });
            for (const item of g.items) {
                const { nodes, sync } = BUILDERS[item.type || 'range'](item);
                const about = () => explain($('explainer'), tr(item.label), tr(item.help));
                const el = h('div', { class: 'ctl', onpointerenter: about, onfocusin: about, onpointerdown: about }, ...nodes);
                controls.push({ el, item, sync });
                body.append(el);
            }
            return h('details', { class: 'group', 'data-id': g.id, open: open.has(g.id) ? open.get(g.id) : g.open }, h('summary', {}, tr(g.name)), body);
        }));
    }
    function syncInspector() { refresh(null); }

    /** One particle at eleven moments of its life: the quickest way to read size, colour and opacity. */
    function drawLife() {
        const el = $('lifeCanvas'), w = el.clientWidth, hgt = el.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
        if (!w) return;
        el.width = w * k; el.height = hgt * k;
        const g = el.getContext('2d'), c = cfg(), n = 11;
        g.scale(k, k);
        g.fillStyle = scene.background;
        g.fillRect(0, 0, w, hgt);
        const fit = 44 / Math.max(c.sizeStart, c.sizeEnd, 1); // enlarged, so tiny particles can be read too
        for (let i = 0; i < n; i++) {
            const life = (i + 0.5) / n;
            const s = Math.max(1, (c.sizeStart + (c.sizeEnd - c.sizeStart) * life) * fit);
            g.globalAlpha = (c.opacityStart + (c.opacityEnd - c.opacityStart) * life) * (life < c.fadeIn ? life / c.fadeIn : 1);
            const img = layer().sprite(life, c.colorRandom ? i * 2 : 0, 64), x = (i + 0.5) * w / n;
            const wide = c.particleShape === 'streak' ? Math.max(s * 3, 16) : s;
            g.drawImage(img, x - wide / 2, hgt / 2 - s / 2, wide, s);
        }
    }

    // ================= export dialog =================

    const exp = { id: 'html', transparent: true, pngScale: 2, video: 'mp4', fps: 60, videoSize: '1920x1080', seconds: 6, frames: 36, frameSize: 128, sheetSeconds: 1.5, loop: true };
    let sheetTimer = 0, sheetRun = 0;

    function choice(label, key, options) {
        const el = h('select', { onchange: () => { exp[key] = typeof exp[key] === 'number' ? +el.value : el.value; renderExport(); } },
            ...options.map(([v, text]) => h('option', { value: String(v), selected: String(v) === String(exp[key]) }, text)));
        return h('label', { class: 'field' }, t(label), el);
    }
    function toggle(label, key) {
        const el = h('input', { type: 'checkbox', role: 'switch', checked: exp[key], onchange: () => { exp[key] = el.checked; renderExport(); } });
        return h('label', { class: 'switch' }, t(label), el);
    }
    const kb = text => Math.max(1, Math.round(new Blob([text]).size / 1024)) + ' KB';
    const finish = (blob, name) => { Exporter.download(blob, name); toast(t('tDone', { name })); };
    const copy = async (text, ok = 'tCopied') => toast(t(await Exporter.copy(text) ? ok : 'tCopyFail'));

    function openExport(id) {
        if (job) return;
        if (pending) record();
        if (id) exp.id = id;
        exp.loop = !scene.layers.some(l => l.visible && l.config.burstCount);
        if (!$('exportDialog').open) $('exportDialog').showModal();
        renderExport();
        $('formatList').querySelector('[aria-current="true"]').focus();
    }

    function renderExport() {
        clearTimeout(sheetTimer); sheetRun++;
        const fmt = FORMATS.find(f => f.id === exp.id), def = scene.serialize(), slug = Exporter.slug(def.name);
        const wv = scene.env.width, hv = scene.env.height;

        const side = [];
        for (const g of ['forWeb', 'forMedia', 'forLater']) {
            side.push(h('h3', {}, t(g)), ...FORMATS.filter(f => f.group === g).map(f =>
                h('button', { class: 'format', 'aria-current': String(f === fmt), onclick: () => { exp.id = f.id; renderExport(); } }, icon(f.icon), tr(f.name))));
        }
        // Rebuilding the list would drop keyboard focus, so only do it when needed.
        const listKey = LANG + exp.id;
        if ($('formatList').dataset.key !== listKey) {
            const hadFocus = $('formatList').contains(document.activeElement);
            $('formatList').replaceChildren(...side);
            $('formatList').dataset.key = listKey;
            if (hadFocus) $('formatList').querySelector('[aria-current="true"]').focus();
        }

        let file, detail, opts = [], body = [], actions = [], note = '';
        const button = (label, run, primary, props = {}) => h('button', { class: 'btn' + (primary ? ' primary big' : ' big'), onclick: run, ...props }, t(label));

        if (fmt.id === 'html') {
            const code = Exporter.html(def);
            file = slug + '.html'; detail = kb(code);
            body = [h('pre', { class: 'code', tabindex: '0' }, code)];
            actions = [button('copyCode', () => copy(code)), button('download', () => finish(new Blob([code], { type: 'text/html' }), file), true)];
        } else if (fmt.id === 'js') {
            const code = Exporter.js(def, exp);
            file = slug + '.js'; detail = kb(code);
            opts = [toggle('transparent', 'transparent')];
            const step = LANG
                ? [['Tandai elemen yang ingin diberi efek:', `<div data-marticle="${slug}">…</div>`], ['Muat file ini di halaman yang sama:', `<script src="${file}"></script>`]]
                : [['Mark the element that should get the effect:', `<div data-marticle="${slug}">…</div>`], ['Load the file on the same page:', `<script src="${file}"></script>`]];
            body = [h('ol', { class: 'usage' }, ...step.map(([text, sample]) => h('li', {}, h('span', {}, text, h('br'), h('code', {}, sample))))), h('pre', { class: 'code', tabindex: '0' }, code)];
            actions = [button('copyCode', () => copy(code)), button('download', () => finish(new Blob([code], { type: 'text/javascript' }), file), true)];
        } else if (fmt.id === 'video') {
            const type = videoTypes.includes(exp.video) ? exp.video : videoTypes[0];
            const even = v => Math.round(v * ratio / 2) * 2;
            const own = `${even(wv)}x${even(hv)}`;
            const [w, hgt] = (exp.videoSize === 'preview' ? own : exp.videoSize).split('x').map(Number);
            file = `${slug}.${type || 'mp4'}`; detail = `${w} × ${hgt} px, ${t('seconds', { n: exp.seconds })}, ${exp.fps} fps`;
            opts = [
                choice('size', 'videoSize', [['1920x1080', '1920 × 1080'], ['1080x1080', '1080 × 1080'], ['1080x1920', '1080 × 1920'], ['1280x720', '1280 × 720'], ['preview', t('likePreview')]]),
                choice('length', 'seconds', [3, 6, 10, 15, 30].map(n => [n, t('seconds', { n })])),
                choice('fps', 'fps', [30, 60].map(n => [n, String(n)])),
                choice('format', 'video', videoTypes.map(v => [v, v.toUpperCase()])),
                toggle('loop', 'loop')
            ];
            if (!type) { note = t('noVideo'); opts = []; }
            actions = [button('render', () => startRender(def, { type, width: w, height: hgt, fps: exp.fps, seconds: exp.seconds, loop: exp.loop }, file), true, { disabled: !type })];
        } else if (fmt.id === 'png') {
            const s = exp.pngScale;
            file = slug + '.png'; detail = `${Math.round(wv * s)} × ${Math.round(hv * s)} px`;
            opts = [choice('size', 'pngScale', [1, 2, 3, 4].map(n => [n, `${Math.round(wv * n)} × ${Math.round(hv * n)}`])), toggle('transparent', 'transparent')];
            const shot = Exporter.png(scene, { scale: Math.min(1, 520 / wv) * ratio, transparent: exp.transparent });
            body = [h('div', { class: 'sheet' }, shot)];
            actions = [button('download', async () => finish(await Exporter.toBlob(Exporter.png(scene, { scale: s, transparent: exp.transparent })), file), true)];
        } else if (fmt.id === 'sheet') {
            const cols = Math.sqrt(exp.frames), px = cols * exp.frameSize, fps = +(exp.frames / exp.sheetSeconds).toFixed(1);
            file = `${slug}-${cols}x${cols}-${exp.frameSize}px.png`; detail = `${px} × ${px} px, ${fps} fps`;
            opts = [
                choice('frames', 'frames', [16, 36, 64].map(n => [n, `${n} (${Math.sqrt(n)} × ${Math.sqrt(n)})`])),
                choice('frameSize', 'frameSize', [64, 128, 256].map(n => [n, `${n} px`])),
                choice('length', 'sheetSeconds', [0.5, 1, 1.5, 2, 3].map(n => [n, t('seconds', { n })])),
                toggle('loop', 'loop')
            ];
            const box = h('div', { class: 'sheet' }, t('building'));
            body = [box];
            const save = button('download', null, true, { disabled: true });
            actions = [save];
            const run = sheetRun;
            sheetTimer = setTimeout(() => {
                const sheet = Exporter.sheet(def, { frames: exp.frames, size: exp.frameSize, seconds: exp.sheetSeconds, loop: exp.loop, width: wv, height: hv });
                box.replaceChildren(playSheet(sheet, exp.frames, exp.frameSize, exp.sheetSeconds, run));
                save.disabled = false;
                save.addEventListener('click', async () => finish(await Exporter.toBlob(sheet), file));
            }, 60);
        } else if (fmt.id === 'json') {
            const text = Exporter.json(def);
            file = slug + '.json'; detail = kb(text);
            body = [h('pre', { class: 'code', tabindex: '0' }, text)];
            actions = [button('download', () => finish(new Blob([text], { type: 'application/json' }), file), true)];
        } else {
            const url = Exporter.link(def);
            file = tr(fmt.name); detail = LANG ? `${url.length} karakter` : `${url.length} characters`;
            body = [h('pre', { class: 'code', tabindex: '0', style: 'white-space:pre-wrap;overflow-wrap:anywhere' }, url)];
            actions = [button('copyLink', () => copy(url, 'tLink'), true)];
        }

        const n = def.layers.filter(l => l.visible).length;
        $('exportMain').replaceChildren(...[
            h('header', {}, h('h2', {}, tr(fmt.name)), h('p', {}, tr(fmt.about))),
            h('div', { class: 'io' },
                h('div', {}, h('span', {}, t('inputLabel')), h('strong', {}, def.name), h('small', {}, n === 1 ? t('layerOne') : t('layerCount', { n }))),
                icon('up'),
                h('div', {}, h('span', {}, t('outputLabel')), h('strong', {}, file), h('small', {}, detail))),
            opts.length ? h('div', { class: 'opts' }, ...opts) : null,
            ...body,
            h('footer', {}, h('p', {}, note || tr(fmt.out) + '.'), ...actions)
        ].filter(Boolean));
    }

    /** Shows the finished sheet next to a player that runs through its frames. */
    function playSheet(sheet, count, size, seconds, run) {
        const cols = Math.sqrt(count), player = h('canvas', { width: size, height: size, style: 'width:180px;height:180px' }), g = player.getContext('2d');
        sheet.style.cssText = 'width:180px;height:180px';
        const step = now => {
            if (run !== sheetRun || !player.isConnected) return;
            const f = Math.floor(now / 1000 / seconds * count) % count;
            g.clearRect(0, 0, size, size);
            g.drawImage(sheet, f % cols * size, Math.floor(f / cols) * size, size, size, 0, 0, size, size);
            requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        return h('div', { style: 'display:flex;gap:22px;flex-wrap:wrap;justify-content:center' }, sheet, player);
    }

    async function startRender(def, options, file) {
        $('exportDialog').close();
        const stop = new AbortController();
        const progress = p => { $('recText').textContent = t('rendering', { p: Math.round(p * 100) }); };
        job = { canvas: null, stop };
        progress(0);
        $('rec').hidden = false;
        document.body.classList.add('rendering');
        try {
            const blob = await Video.render(def, {
                ...options, signal: stop.signal, preview: { width: scene.env.width, height: scene.env.height },
                onFrame: (frame, p) => { job.canvas = frame; progress(p); }
            });
            if (blob) finish(blob, file);
        } catch (error) {
            console.error(error);
            toast(t('tVideoFail'));
        } finally {
            job = null;
            $('rec').hidden = true;
            document.body.classList.remove('rendering');
        }
    }

    // ================= files, saving, sharing =================

    async function openFile(file) {
        if (!file) return;
        try {
            const def = M.normalizeScene(JSON.parse(await file.text()));
            if (def.name === 'Untitled effect') def.name = file.name.replace(/\.json$/i, '').slice(0, 60) || def.name;
            presetId = null;
            openScene(def);
            toast(t('tOpened', { name: def.name }), undoAction());
        } catch { toast(t('tBadFile')); }
    }
    $('openBtn').onclick = () => $('fileInput').click();
    $('fileInput').onchange = e => { openFile(e.target.files[0]); e.target.value = ''; };

    const carriesFile = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
    addEventListener('dragover', e => { if (carriesFile(e)) { e.preventDefault(); view.classList.add('dropping'); } });
    addEventListener('dragleave', e => { if (!e.relatedTarget) view.classList.remove('dropping'); });
    addEventListener('drop', e => { if (carriesFile(e)) { e.preventDefault(); view.classList.remove('dropping'); openFile(e.dataTransfer.files[0]); } });

    $('saveBtn').onclick = () => { $('saveName').value = scene.name; $('saveDialog').showModal(); $('saveName').select(); };
    $('saveForm').addEventListener('submit', () => {
        const name = $('saveName').value.trim();
        if (!name) return;
        scene.name = name;
        const ok = SavedPresets.save(name, scene.serialize());
        $('sceneName').value = name;
        loadSaved();
        if (ok) { group = 'mine'; presetId = 'mine:' + name; }
        renderChips(); renderPresets(); changed();
        setTimeout(() => toast(ok ? t('tSaved', { name }) : t('tSaveFail')));
    });

    $('randomBtn').onclick = () => {
        presetId = null;
        openScene(randomScene(t('surpriseName')));
        toast(t('tRandom'), undoAction());
    };

    $('shareBtn').onclick = async () => toast(t(await Exporter.copy(Exporter.link(scene.serialize())) ? 'tLink' : 'tLinkFail'));

    // ================= remaining wiring =================

    $('undoBtn').onclick = () => travel(-1);
    $('redoBtn').onclick = () => travel(1);
    $('playBtn').onclick = () => setPlaying(!playing);
    $('restartBtn').onclick = restart;
    $('burstBtn').onclick = burst;
    $('guidesBtn').onclick = toggleGuides;
    $('fullBtn').onclick = () => setFocusMode(!document.body.classList.contains('focus-stage'));
    $('helpBtn').onclick = () => $('helpDialog').showModal();
    $('exportBtn').onclick = () => openExport();
    $('recStop').onclick = () => job && job.stop.abort();
    $('bgColor').oninput = e => { scene.background = e.target.value; drawLife(); changed(); };
    $('sceneName').oninput = e => { scene.name = e.target.value.trim() || 'Untitled effect'; changed(); };
    $('sceneName').onblur = e => { e.target.value = scene.name; };
    $('sceneName').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
    $('langBtn').onclick = () => { LANG = 1 - LANG; store.set('marticle-lang', LANG); translate(); };
    for (const b of $('viewTabs').children) b.onclick = () => showTab(b.dataset.view);
    function showTab(name) {
        $('work').dataset.view = name;
        for (const b of $('viewTabs').children) b.setAttribute('aria-selected', String(b.dataset.view === name));
        drawLife();
    }
    for (const d of document.querySelectorAll('dialog')) {
        d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
        d.addEventListener('close', () => { clearTimeout(sheetTimer); sheetRun++; document.body.append($('toast')); });
    }
    // After a mouse click, give the keyboard back to the shortcuts.
    document.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (b && e.detail > 0 && !b.closest('dialog') && !b.classList.contains('handle')) b.blur();
    });

    addEventListener('keydown', e => {
        if (document.querySelector('dialog[open]')) return;
        const el = e.target, typing = el.matches('input:not([type=range]):not([type=checkbox]):not([type=color]), select, textarea');
        if ((e.ctrlKey || e.metaKey) && !e.altKey) {
            const k = e.key.toLowerCase();
            if (k === 'e') { e.preventDefault(); openExport(); }
            if (typing) return;
            if (k === 'z') { e.preventDefault(); travel(e.shiftKey ? 1 : -1); }
            if (k === 'y') { e.preventDefault(); travel(1); }
            return;
        }
        if (typing || e.altKey) return;
        if (e.key === ' ') { if (el.matches('button, summary, input')) return; e.preventDefault(); return setPlaying(!playing); }
        const run = { r: restart, b: burst, g: toggleGuides, f: $('fullBtn').onclick, '?': $('helpBtn').onclick }[e.key.toLowerCase()];
        if (run) run();
        if (e.key === 'Escape') setFocusMode(false);
    });

    function syncAll() {
        $('sceneName').value = scene.name;
        $('bgColor').value = scene.background;
        renderLayers(); syncInspector(); markPreset(); drawStage();
    }

    function translate() {
        document.documentElement.lang = LANG ? 'id' : 'en';
        for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
        for (const el of document.querySelectorAll('[data-t-tip]')) tip(el, t(el.dataset.tTip));
        for (const el of document.querySelectorAll('[data-t-label]')) el.setAttribute('aria-label', t(el.dataset.tLabel));
        $('langBtn').textContent = LANG ? 'EN' : 'ID';
        tip($('exportBtn'), t('export') + ' (Ctrl+E)');
        $('keyList').replaceChildren(...KEYS.flatMap(([k, text]) => [h('dt', {}, h('kbd', {}, k)), h('dd', {}, tr(text))]));
        explain($('explainer'), null, t('insExplain'));
        explain($('presetExplainer'), null, t('libExplain'));
        setPlaying(playing);
        renderChips(); renderPresets(); buildInspector(); syncAll();
    }

    // ================= start =================

    const savedLang = store.get('marticle-lang');
    LANG = savedLang === null ? Number(/^id\b/i.test(navigator.language)) : Number(savedLang === '1');
    loadSaved();
    Video.types().then(list => { videoTypes = list; });

    let first = null;
    try { first = M.normalizeScene(JSON.parse(store.get(SCENE_KEY))); } catch { /* first visit */ }
    if (!first) { first = presetScene(PRESETS[0]); presetId = PRESETS[0].id; }

    translate();
    showTab('library');
    new ResizeObserver(resizeStage).observe(view);
    new ResizeObserver(drawLife).observe($('lifeCanvas'));
    resizeStage();
    openScene(first);

    let linked = null, badLink = false;
    try { linked = Exporter.readLink(); } catch { badLink = true; }
    if (linked) { presetId = null; openScene(linked); toast(t('tOpened', { name: linked.name }), undoAction()); }
    if (badLink) toast(t('tBadLink'));
    // Drop the link from the address bar so a reload keeps later edits.
    if (linked || badLink) window.history.replaceState(null, '', location.pathname);
    if (!store.get('marticle-seen') && !linked) $('helpDialog').showModal();
    store.set('marticle-seen', '1');

    requestAnimationFrame(now => { last = statTime = now; tick(now); });
})();
