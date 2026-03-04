/**
 * MaRticle Design — Main Application Logic
 * Multi-layer particle system, undo/redo, mouse emitter, timeline,
 * fullscreen, share link, FPS graph, import/export, random preset
 */

(function () {
    'use strict';

    // ===== DOM References =====
    const canvas = document.getElementById('particleCanvas');
    const canvasContainer = document.getElementById('canvasContainer');
    const fpsValueEl = document.getElementById('fpsValue');
    const particleCountEl = document.getElementById('particleCount');
    const fpsGraphCanvas = document.getElementById('fpsGraph');
    const fpsGraphCtx = fpsGraphCanvas.getContext('2d');

    const sliders = {
        emissionRate: document.getElementById('emissionRate'),
        lifetimeMin: document.getElementById('lifetimeMin'),
        lifetimeMax: document.getElementById('lifetimeMax'),
        speedMin: document.getElementById('speedMin'),
        speedMax: document.getElementById('speedMax'),
        direction: document.getElementById('direction'),
        spread: document.getElementById('spread'),
        gravityX: document.getElementById('gravityX'),
        gravityY: document.getElementById('gravityY'),
        turbulence: document.getElementById('turbulence'),
        sizeStart: document.getElementById('sizeStart'),
        sizeEnd: document.getElementById('sizeEnd'),
        opacityStart: document.getElementById('opacityStart'),
        opacityEnd: document.getElementById('opacityEnd'),
        emitterSize: document.getElementById('emitterSize')
    };

    const valueDisplays = {
        emissionRate: document.getElementById('emissionRateValue'),
        lifetimeMin: document.getElementById('lifetimeMinValue'),
        lifetimeMax: document.getElementById('lifetimeMaxValue'),
        speedMin: document.getElementById('speedMinValue'),
        speedMax: document.getElementById('speedMaxValue'),
        direction: document.getElementById('directionValue'),
        spread: document.getElementById('spreadValue'),
        gravityX: document.getElementById('gravityXValue'),
        gravityY: document.getElementById('gravityYValue'),
        turbulence: document.getElementById('turbulenceValue'),
        sizeStart: document.getElementById('sizeStartValue'),
        sizeEnd: document.getElementById('sizeEndValue'),
        opacityStart: document.getElementById('opacityStartValue'),
        opacityEnd: document.getElementById('opacityEndValue'),
        emitterSize: document.getElementById('emitterSizeValue')
    };

    const colorStartInput = document.getElementById('colorStart');
    const colorEndInput = document.getElementById('colorEnd');
    const colorStartHex = document.getElementById('colorStartHex');
    const colorEndHex = document.getElementById('colorEndHex');
    const emitterShapeSelect = document.getElementById('emitterShape');
    const blendModeSelect = document.getElementById('blendMode');
    const particleShapeSelect = document.getElementById('particleShape');
    const colorRandomCheck = document.getElementById('colorRandom');
    const mouseEmitterCheck = document.getElementById('mouseEmitter');
    const mouseHint = document.getElementById('mouseHint');
    const bgColorCustom = document.getElementById('bgColorCustom');

    const playPauseBtn = document.getElementById('playPauseBtn');
    const playIcon = document.getElementById('playIcon');
    const pauseIcon = document.getElementById('pauseIcon');
    const resetBtn = document.getElementById('resetBtn');
    const burstBtn = document.getElementById('burstBtn');

    const exportJSONBtn = document.getElementById('exportJSON');
    const importJSONBtn = document.getElementById('importJSON');
    const importJSONInput = document.getElementById('importJSONInput');
    const exportWebMBtn = document.getElementById('exportWebM');
    const exportPNGBtn = document.getElementById('exportPNG');
    const exportJSBtn = document.getElementById('exportJS');
    const recordingIndicator = document.getElementById('recordingIndicator');

    const undoBtn = document.getElementById('undoBtn');
    const redoBtn = document.getElementById('redoBtn');
    const fullscreenBtn = document.getElementById('fullscreenBtn');
    const shareLinkBtn = document.getElementById('shareLinkBtn');
    const shareLinkBtn2 = document.getElementById('shareLinkBtn2');

    const addEmitterBtn = document.getElementById('addEmitterBtn');
    const removeEmitterBtn = document.getElementById('removeEmitterBtn');
    const resetEmittersBtn = document.getElementById('resetEmittersBtn');
    const emitterCountEl = document.getElementById('emitterCount');

    const timelineColorCycle = document.getElementById('timelineColorCycle');
    const timelineSizePulse = document.getElementById('timelineSizePulse');
    const timelineSpeed = document.getElementById('timelineSpeed');
    const timelineSpeedValue = document.getElementById('timelineSpeedValue');

    const presetsGrid = document.getElementById('presetsGrid');
    const savePresetBtn = document.getElementById('savePresetBtn');
    const deletePresetBtn = document.getElementById('deletePresetBtn');
    const randomPresetBtn = document.getElementById('randomPresetBtn');

    const savePresetModal = document.getElementById('savePresetModal');
    const presetNameInput = document.getElementById('presetNameInput');
    const confirmSavePreset = document.getElementById('confirmSavePreset');
    const cancelSavePreset = document.getElementById('cancelSavePreset');
    const deletePresetModal = document.getElementById('deletePresetModal');
    const deletePresetList = document.getElementById('deletePresetList');
    const cancelDeletePreset = document.getElementById('cancelDeletePreset');

    // Layer controls
    const addLayerBtn = document.getElementById('addLayerBtn');
    const layersList = document.getElementById('layersList');
    const layerCountEl = document.getElementById('layerCount');

    const toastEl = document.getElementById('toast');

    // ===== Multi-Layer System =====
    // Each layer = { ps: ParticleSystem, name: String, presetKey: String, visible: Boolean }
    const layers = [];
    let activeLayerIndex = 0;

    function createLayer(presetKey, name) {
        const ps = new ParticleSystem(canvas);
        if (presetKey && PRESETS[presetKey]) {
            ps.setConfig(JSON.parse(JSON.stringify(PRESETS[presetKey].config)));
        }
        const layer = {
            ps,
            name: name || (presetKey ? PRESETS[presetKey].name : 'Layer'),
            presetKey: presetKey || '',
            visible: true
        };
        layers.push(layer);
        return layers.length - 1;
    }

    function removeLayer(index) {
        if (layers.length <= 1) return;
        layers.splice(index, 1);
        if (activeLayerIndex >= layers.length) activeLayerIndex = layers.length - 1;
        syncUIToActiveLayer();
        renderLayersList();
    }

    function setActiveLayer(index) {
        if (index < 0 || index >= layers.length) return;
        activeLayerIndex = index;
        syncUIToActiveLayer();
        renderLayersList();
    }

    function getActivePS() {
        return layers[activeLayerIndex]?.ps;
    }

    function syncUIToActiveLayer() {
        const ps = getActivePS();
        if (!ps) return;
        updateUIFromConfig(ps.config);
        currentPreset = layers[activeLayerIndex].presetKey;
        renderPresets();
    }

    function renderLayersList() {
        layersList.innerHTML = '';
        layers.forEach((layer, i) => {
            const item = document.createElement('div');
            item.className = 'layer-item' + (i === activeLayerIndex ? ' active' : '');

            const info = document.createElement('div');
            info.className = 'layer-info';
            info.innerHTML = `<span class="layer-name">${layer.name}</span><span class="layer-particles">${layer.ps.activeCount} p</span>`;
            info.addEventListener('click', () => setActiveLayer(i));

            const actions = document.createElement('div');
            actions.className = 'layer-actions';

            const visBtn = document.createElement('button');
            visBtn.className = 'btn btn-xs' + (layer.visible ? '' : ' muted');
            visBtn.textContent = layer.visible ? '👁️' : '🚫';
            visBtn.title = 'Toggle visibility';
            visBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                layer.visible = !layer.visible;
                renderLayersList();
            });

            const removeBtn = document.createElement('button');
            removeBtn.className = 'btn btn-xs danger';
            removeBtn.textContent = '✕';
            removeBtn.title = 'Remove layer';
            removeBtn.disabled = layers.length <= 1;
            removeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                removeLayer(i);
            });

            actions.appendChild(visBtn);
            actions.appendChild(removeBtn);
            item.appendChild(info);
            item.appendChild(actions);
            layersList.appendChild(item);
        });
        layerCountEl.textContent = layers.length;
    }

    // ===== Initialize =====
    let isRecording = false;
    let currentPreset = 'fire';
    let isFullscreen = false;

    // Create first layer
    createLayer('fire', 'Fire 🔥');
    activeLayerIndex = 0;

    // ===== Undo/Redo =====
    const undoStack = [];
    const redoStack = [];
    const MAX_UNDO = 50;
    let undoThrottle = null;

    function pushUndo() {
        clearTimeout(undoThrottle);
        undoThrottle = setTimeout(() => {
            const config = readConfigFromUI();
            const last = undoStack[undoStack.length - 1];
            if (last && JSON.stringify(last) === JSON.stringify(config)) return;
            undoStack.push(config);
            if (undoStack.length > MAX_UNDO) undoStack.shift();
            redoStack.length = 0;
            updateUndoRedoUI();
        }, 300);
    }

    function undo() {
        if (undoStack.length < 2) return;
        redoStack.push(undoStack.pop());
        applyConfig(undoStack[undoStack.length - 1]);
        updateUndoRedoUI();
    }

    function redo() {
        if (redoStack.length === 0) return;
        const next = redoStack.pop();
        undoStack.push(next);
        applyConfig(next);
        updateUndoRedoUI();
    }

    function updateUndoRedoUI() {
        undoBtn.disabled = undoStack.length < 2;
        redoBtn.disabled = redoStack.length === 0;
    }

    function applyConfig(config) {
        const ps = getActivePS();
        if (ps) ps.setConfig(config);
        updateUIFromConfig(config);
    }

    // ===== Canvas Sizing =====
    function resizeCanvas() {
        const rect = canvasContainer.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // ===== Space Stars =====
    function createStars() {
        const spaceBg = document.getElementById('spaceBg');
        spaceBg.innerHTML = '';
        for (let i = 0; i < 120; i++) {
            const s = document.createElement('div');
            s.className = 'star';
            s.style.left = Math.random() * 100 + '%';
            s.style.top = Math.random() * 100 + '%';
            const sz = Math.random() * 2.5 + 0.5;
            s.style.width = sz + 'px'; s.style.height = sz + 'px';
            s.style.setProperty('--duration', (Math.random() * 4 + 2) + 's');
            s.style.setProperty('--max-opacity', (Math.random() * 0.5 + 0.2).toFixed(2));
            s.style.animationDelay = Math.random() * 5 + 's';
            spaceBg.appendChild(s);
        }
    }
    createStars();

    // ===== Toast =====
    let toastTimeout;
    function showToast(msg, type = '') {
        toastEl.textContent = msg;
        toastEl.className = 'toast show ' + type;
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => { toastEl.className = 'toast'; }, 2500);
    }

    // ===== Config <-> UI =====
    function updateUIFromConfig(config) {
        sliders.emissionRate.value = config.emissionRate;
        sliders.lifetimeMin.value = config.lifetime.min;
        sliders.lifetimeMax.value = config.lifetime.max;
        sliders.speedMin.value = config.speed.min;
        sliders.speedMax.value = config.speed.max;
        sliders.direction.value = config.direction;
        sliders.spread.value = config.spread;
        sliders.gravityX.value = config.gravityX;
        sliders.gravityY.value = config.gravityY;
        sliders.turbulence.value = config.turbulence;
        sliders.sizeStart.value = config.sizeStart;
        sliders.sizeEnd.value = config.sizeEnd;
        sliders.opacityStart.value = config.opacityStart;
        sliders.opacityEnd.value = config.opacityEnd;
        sliders.emitterSize.value = config.emitterSize;
        colorStartInput.value = config.colorStart;
        colorEndInput.value = config.colorEnd;
        colorStartHex.textContent = config.colorStart;
        colorEndHex.textContent = config.colorEnd;
        emitterShapeSelect.value = config.emitterShape;
        blendModeSelect.value = config.blendMode;
        particleShapeSelect.value = config.particleShape || 'circle';
        colorRandomCheck.checked = config.colorRandom || false;
        bgColorCustom.value = config.backgroundColor;
        updateBgButtons(config.backgroundColor);
        updateAllDisplayValues();
    }

    function updateAllDisplayValues() {
        valueDisplays.emissionRate.textContent = sliders.emissionRate.value;
        valueDisplays.lifetimeMin.textContent = parseFloat(sliders.lifetimeMin.value).toFixed(1);
        valueDisplays.lifetimeMax.textContent = parseFloat(sliders.lifetimeMax.value).toFixed(1);
        valueDisplays.speedMin.textContent = sliders.speedMin.value;
        valueDisplays.speedMax.textContent = sliders.speedMax.value;
        valueDisplays.direction.textContent = sliders.direction.value + '°';
        valueDisplays.spread.textContent = sliders.spread.value + '°';
        valueDisplays.gravityX.textContent = sliders.gravityX.value;
        valueDisplays.gravityY.textContent = sliders.gravityY.value;
        valueDisplays.turbulence.textContent = parseFloat(sliders.turbulence.value).toFixed(1);
        valueDisplays.sizeStart.textContent = sliders.sizeStart.value;
        valueDisplays.sizeEnd.textContent = sliders.sizeEnd.value;
        valueDisplays.opacityStart.textContent = parseFloat(sliders.opacityStart.value).toFixed(2);
        valueDisplays.opacityEnd.textContent = parseFloat(sliders.opacityEnd.value).toFixed(2);
        valueDisplays.emitterSize.textContent = sliders.emitterSize.value;
    }

    function readConfigFromUI() {
        return {
            emissionRate: parseFloat(sliders.emissionRate.value),
            lifetime: { min: parseFloat(sliders.lifetimeMin.value), max: parseFloat(sliders.lifetimeMax.value) },
            speed: { min: parseFloat(sliders.speedMin.value), max: parseFloat(sliders.speedMax.value) },
            direction: parseFloat(sliders.direction.value),
            spread: parseFloat(sliders.spread.value),
            sizeStart: parseFloat(sliders.sizeStart.value),
            sizeEnd: parseFloat(sliders.sizeEnd.value),
            colorStart: colorStartInput.value, colorEnd: colorEndInput.value,
            opacityStart: parseFloat(sliders.opacityStart.value),
            opacityEnd: parseFloat(sliders.opacityEnd.value),
            gravityX: parseFloat(sliders.gravityX.value),
            gravityY: parseFloat(sliders.gravityY.value),
            turbulence: parseFloat(sliders.turbulence.value),
            emitterShape: emitterShapeSelect.value,
            emitterSize: parseFloat(sliders.emitterSize.value),
            blendMode: blendModeSelect.value,
            backgroundColor: bgColorCustom.value,
            particleShape: particleShapeSelect.value,
            colorRandom: colorRandomCheck.checked
        };
    }

    function applyUIToEngine() {
        const config = readConfigFromUI();
        const ps = getActivePS();
        if (ps) {
            ps.setConfig(config);
            layers[activeLayerIndex].presetKey = '';
        }
        updateAllDisplayValues();
        pushUndo();
    }

    // ===== Bind Controls =====
    Object.keys(sliders).forEach(key => { sliders[key].addEventListener('input', applyUIToEngine); });
    colorStartInput.addEventListener('input', () => { colorStartHex.textContent = colorStartInput.value; applyUIToEngine(); });
    colorEndInput.addEventListener('input', () => { colorEndHex.textContent = colorEndInput.value; applyUIToEngine(); });
    emitterShapeSelect.addEventListener('change', applyUIToEngine);
    blendModeSelect.addEventListener('change', applyUIToEngine);
    particleShapeSelect.addEventListener('change', applyUIToEngine);
    colorRandomCheck.addEventListener('change', applyUIToEngine);
    bgColorCustom.addEventListener('input', () => { applyUIToEngine(); updateBgButtons(bgColorCustom.value); });

    document.querySelectorAll('.bg-btn').forEach(btn => {
        btn.addEventListener('click', () => { bgColorCustom.value = btn.dataset.bg; applyUIToEngine(); updateBgButtons(btn.dataset.bg); });
    });
    function updateBgButtons(c) { document.querySelectorAll('.bg-btn').forEach(b => b.classList.toggle('active', b.dataset.bg === c)); }

    // Undo/Redo
    undoBtn.addEventListener('click', undo);
    redoBtn.addEventListener('click', redo);

    // ===== Mouse Emitter =====
    mouseEmitterCheck.addEventListener('change', () => {
        const ps = getActivePS(); if (!ps) return;
        ps.mouseEmitterEnabled = mouseEmitterCheck.checked;
        canvasContainer.classList.toggle('mouse-emitter-active', mouseEmitterCheck.checked);
        mouseHint.style.display = mouseEmitterCheck.checked ? 'block' : 'none';
    });
    canvas.addEventListener('mousedown', (e) => { const ps = getActivePS(); if (!ps || !ps.mouseEmitterEnabled) return; ps.mouseDown = true; updateMousePos(e); });
    canvas.addEventListener('mousemove', (e) => { const ps = getActivePS(); if (!ps || !ps.mouseEmitterEnabled || !ps.mouseDown) return; updateMousePos(e); });
    canvas.addEventListener('mouseup', () => { const ps = getActivePS(); if (ps) ps.mouseDown = false; });
    canvas.addEventListener('mouseleave', () => { const ps = getActivePS(); if (ps) ps.mouseDown = false; });
    function updateMousePos(e) {
        const ps = getActivePS(); if (!ps) return;
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ps.mouseX = (e.clientX - rect.left) * dpr;
        ps.mouseY = (e.clientY - rect.top) * dpr;
    }

    // ===== Multi-Emitter =====
    addEmitterBtn.addEventListener('click', () => {
        const ps = getActivePS(); if (!ps) return;
        ps.addEmitter((Math.random() - 0.5) * canvas.width * 0.6, (Math.random() - 0.5) * canvas.height * 0.6);
        emitterCountEl.textContent = ps.emitters.length;
    });
    removeEmitterBtn.addEventListener('click', () => {
        const ps = getActivePS(); if (!ps) return;
        ps.removeEmitter(ps.emitters.length - 1); emitterCountEl.textContent = ps.emitters.length;
    });
    resetEmittersBtn.addEventListener('click', () => {
        const ps = getActivePS(); if (!ps) return;
        ps.resetEmitters(); emitterCountEl.textContent = ps.emitters.length;
    });

    // ===== Timeline =====
    let timelineTime = 0;
    timelineSpeed.addEventListener('input', () => { timelineSpeedValue.textContent = parseFloat(timelineSpeed.value).toFixed(1); });

    function updateTimeline(dt) {
        const speed = parseFloat(timelineSpeed.value);
        timelineTime += dt * speed;
        const ps = getActivePS(); if (!ps) return;
        if (timelineColorCycle.checked) {
            const hue = (timelineTime * 60) % 360;
            const c1 = hslToHex(hue, 80, 55);
            const c2 = hslToHex((hue + 40) % 360, 70, 40);
            ps.config.colorStart = c1; ps.config.colorEnd = c2;
            colorStartInput.value = c1; colorEndInput.value = c2;
            colorStartHex.textContent = c1; colorEndHex.textContent = c2;
        }
        if (timelineSizePulse.checked) {
            const pulse = Math.sin(timelineTime * 3) * 0.5 + 0.5;
            ps.config.sizeStart = parseFloat(sliders.sizeStart.value) * (0.5 + pulse);
        }
    }

    function hslToHex(h, s, l) {
        s /= 100; l /= 100;
        const a = s * Math.min(l, 1 - l);
        const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1))).toString(16).padStart(2, '0'); };
        return `#${f(0)}${f(8)}${f(4)}`;
    }

    // ===== Fullscreen =====
    fullscreenBtn.addEventListener('click', toggleFullscreen);
    function toggleFullscreen() {
        isFullscreen = !isFullscreen;
        document.body.classList.toggle('fullscreen-mode', isFullscreen);
        setTimeout(resizeCanvas, 50);
    }

    // ===== Share Link =====
    async function shareHandler() {
        const config = readConfigFromUI();
        const url = window.location.origin + window.location.pathname + '?config=' + encodeURIComponent(btoa(JSON.stringify(config)));
        const ok = await ExportManager.copyToClipboard(url);
        if (ok) showToast('Share link copied!', 'success');
    }
    function loadFromURL() {
        const p = new URLSearchParams(window.location.search).get('config');
        if (!p) return false;
        try {
            const config = JSON.parse(atob(decodeURIComponent(p)));
            const ps = getActivePS();
            if (ps) { ps.setConfig(config); updateUIFromConfig(config); ps.reset(); ps.play(); }
            showToast('Loaded from shared link!', 'success');
            return true;
        } catch { return false; }
    }
    shareLinkBtn.addEventListener('click', shareHandler);
    shareLinkBtn2.addEventListener('click', shareHandler);

    // ===== FPS Graph =====
    const fpsHistory = new Array(60).fill(60);
    function drawFPSGraph() {
        const ctx = fpsGraphCtx; const w = fpsGraphCanvas.width; const h = fpsGraphCanvas.height;
        ctx.clearRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
        ctx.beginPath(); ctx.strokeStyle = '#7c6aff'; ctx.lineWidth = 1.5;
        for (let i = 0; i < fpsHistory.length; i++) {
            const x = (i / (fpsHistory.length - 1)) * w;
            const y = h - (fpsHistory[i] / 120) * h;
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke(); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath();
        ctx.fillStyle = 'rgba(124,106,255,0.1)'; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.font = '8px Inter,sans-serif'; ctx.fillText('FPS', 4, 10);
    }

    // ===== Playback =====
    function updatePlayPauseUI() {
        const ps = getActivePS(); if (!ps) return;
        playIcon.style.display = ps.isPlaying ? 'none' : 'block';
        pauseIcon.style.display = ps.isPlaying ? 'block' : 'none';
    }
    playPauseBtn.addEventListener('click', () => {
        layers.forEach(l => l.ps.toggle());
        updatePlayPauseUI();
    });
    resetBtn.addEventListener('click', () => {
        layers.forEach(l => { l.ps.reset(); l.ps.play(); });
        updatePlayPauseUI();
    });
    burstBtn.addEventListener('click', () => { const ps = getActivePS(); if (ps) ps.burst(200); });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' && e.target.type === 'text') return;
        if (e.ctrlKey && e.code === 'KeyZ') { e.preventDefault(); undo(); return; }
        if (e.ctrlKey && e.code === 'KeyY') { e.preventDefault(); redo(); return; }
        switch (e.code) {
            case 'Space': e.preventDefault(); layers.forEach(l => l.ps.toggle()); updatePlayPauseUI(); break;
            case 'KeyR': layers.forEach(l => { l.ps.reset(); l.ps.play(); }); updatePlayPauseUI(); break;
            case 'KeyB': { const ps = getActivePS(); if (ps) ps.burst(200); } break;
            case 'KeyF': toggleFullscreen(); break;
        }
    });

    // ===== Layers =====
    addLayerBtn.addEventListener('click', () => {
        // Show a quick picker — pick random from all presets
        const presetKeys = Object.keys(PRESETS);
        const key = presetKeys[Math.floor(Math.random() * presetKeys.length)];
        const idx = createLayer(key, PRESETS[key].name);
        setActiveLayer(idx);
        renderLayersList();
        showToast(`Added layer: ${PRESETS[key].name}`, 'success');
    });

    // ===== Random Preset =====
    randomPresetBtn.addEventListener('click', () => {
        const config = generateRandomPreset();
        const ps = getActivePS();
        if (ps) {
            ps.reset(); ps.setConfig(config);
            updateUIFromConfig(config);
            ps.play();
            layers[activeLayerIndex].name = '🎲 Random';
            layers[activeLayerIndex].presetKey = '';
            currentPreset = '';
            renderPresets();
            renderLayersList();
            pushUndo();
            showToast('Random preset generated!', 'success');
        }
    });

    // ===== Presets =====
    let explosionInterval = null;

    function renderPresets() {
        presetsGrid.innerHTML = '';
        Object.keys(PRESETS).forEach(key => {
            const preset = PRESETS[key];
            const btn = document.createElement('button');
            btn.className = 'preset-btn' + (currentPreset === key ? ' active' : '');
            btn.innerHTML = `<span class="preset-emoji">${preset.emoji}</span><span class="preset-name">${preset.name.replace(preset.emoji, '').trim()}</span>`;
            btn.addEventListener('click', () => loadPreset(key));
            presetsGrid.appendChild(btn);
        });
        const customs = CustomPresets.getAll();
        Object.keys(customs).forEach(key => {
            const btn = document.createElement('button');
            btn.className = 'preset-btn custom-preset' + (currentPreset === 'custom:' + key ? ' active' : '');
            btn.innerHTML = `<span class="preset-emoji">⭐</span><span class="preset-name">${customs[key].name}</span>`;
            btn.addEventListener('click', () => loadCustomPreset(key));
            presetsGrid.appendChild(btn);
        });
        deletePresetBtn.style.display = Object.keys(customs).length > 0 ? '' : 'none';
    }

    function loadPreset(key) {
        if (!PRESETS[key]) return;
        const config = JSON.parse(JSON.stringify(PRESETS[key].config));
        currentPreset = key;
        const ps = getActivePS();
        if (ps) { ps.reset(); ps.setConfig(config); ps.play(); }
        layers[activeLayerIndex].name = PRESETS[key].name;
        layers[activeLayerIndex].presetKey = key;
        updateUIFromConfig(config);
        updatePlayPauseUI(); renderPresets(); renderLayersList(); pushUndo();
        stopExplosionLoop();
        if (key === 'explosion') { ps.burst(300); startExplosionLoop(); }
    }

    function startExplosionLoop() {
        stopExplosionLoop();
        explosionInterval = setInterval(() => {
            const ps = getActivePS();
            if (currentPreset === 'explosion' && ps && ps.isPlaying) ps.burst(300);
            else stopExplosionLoop();
        }, 1500);
    }
    function stopExplosionLoop() { if (explosionInterval) { clearInterval(explosionInterval); explosionInterval = null; } }

    function loadCustomPreset(key) {
        const customs = CustomPresets.getAll(); if (!customs[key]) return;
        const config = JSON.parse(JSON.stringify(customs[key].config));
        currentPreset = 'custom:' + key;
        const ps = getActivePS();
        if (ps) { ps.reset(); ps.setConfig(config); ps.play(); }
        layers[activeLayerIndex].name = '⭐ ' + customs[key].name;
        layers[activeLayerIndex].presetKey = '';
        updateUIFromConfig(config); updatePlayPauseUI(); renderPresets(); renderLayersList(); pushUndo();
        stopExplosionLoop();
    }

    // Save/Delete modals
    savePresetBtn.addEventListener('click', () => { savePresetModal.style.display = 'flex'; presetNameInput.value = ''; presetNameInput.focus(); });
    cancelSavePreset.addEventListener('click', () => { savePresetModal.style.display = 'none'; });
    confirmSavePreset.addEventListener('click', () => {
        const name = presetNameInput.value.trim();
        if (!name) { showToast('Please enter a name', 'error'); return; }
        CustomPresets.save(name, readConfigFromUI());
        currentPreset = 'custom:' + name; renderPresets(); savePresetModal.style.display = 'none';
        showToast(`"${name}" saved!`, 'success');
    });
    presetNameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') confirmSavePreset.click(); if (e.key === 'Escape') cancelSavePreset.click(); });

    deletePresetBtn.addEventListener('click', () => {
        const customs = CustomPresets.getAll();
        deletePresetList.innerHTML = '';
        Object.keys(customs).forEach(key => {
            const item = document.createElement('div'); item.className = 'delete-preset-item';
            item.innerHTML = `<span>⭐ ${customs[key].name}</span>`;
            const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = '🗑️ Delete';
            btn.addEventListener('click', () => {
                CustomPresets.delete(key);
                if (currentPreset === 'custom:' + key) currentPreset = 'fire';
                item.remove(); renderPresets();
                showToast('Preset deleted', 'success');
                if (Object.keys(CustomPresets.getAll()).length === 0) deletePresetModal.style.display = 'none';
            });
            item.appendChild(btn); deletePresetList.appendChild(item);
        });
        deletePresetModal.style.display = 'flex';
    });
    cancelDeletePreset.addEventListener('click', () => { deletePresetModal.style.display = 'none'; });
    [savePresetModal, deletePresetModal].forEach(m => m.addEventListener('click', (e) => { if (e.target === m) m.style.display = 'none'; }));

    // ===== Export/Import =====
    exportJSONBtn.addEventListener('click', () => { ExportManager.exportJSON(readConfigFromUI()); showToast('JSON downloaded!', 'success'); });
    importJSONBtn.addEventListener('click', () => { importJSONInput.click(); });
    importJSONInput.addEventListener('change', (e) => {
        const file = e.target.files[0]; if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const config = JSON.parse(ev.target.result);
                const ps = getActivePS();
                if (ps) { ps.reset(); ps.setConfig(config); ps.play(); }
                updateUIFromConfig(config); updatePlayPauseUI(); pushUndo();
                showToast('Config imported!', 'success');
            } catch { showToast('Invalid JSON file', 'error'); }
        };
        reader.readAsText(file); importJSONInput.value = '';
    });

    exportWebMBtn.addEventListener('click', async () => {
        if (isRecording) { ExportManager.stopRecording(); isRecording = false; recordingIndicator.style.display = 'none'; exportWebMBtn.classList.remove('recording'); exportWebMBtn.innerHTML = '<span>🎬</span> Record WebM'; return; }
        isRecording = true; recordingIndicator.style.display = 'flex'; exportWebMBtn.classList.add('recording'); exportWebMBtn.innerHTML = '<span>⏹️</span> Stop';
        try { await ExportManager.startRecording(canvas, 5000); showToast('WebM saved!', 'success'); }
        catch (err) { showToast('Recording failed', 'error'); }
        finally { isRecording = false; recordingIndicator.style.display = 'none'; exportWebMBtn.classList.remove('recording'); exportWebMBtn.innerHTML = '<span>🎬</span> Record WebM'; }
    });

    exportPNGBtn.addEventListener('click', () => { ExportManager.exportPNG(canvas); showToast('PNG saved!', 'success'); });
    exportJSBtn.addEventListener('click', async () => {
        const code = ExportManager.generateJSCode(readConfigFromUI());
        const ok = await ExportManager.copyToClipboard(code);
        showToast(ok ? 'JS code copied!' : 'Failed to copy', ok ? 'success' : 'error');
    });

    // ===== Animation Loop =====
    let lastTime = 0, fpsFrameCount = 0, fpsLastCheck = 0;

    function animate(timestamp) {
        if (!lastTime) lastTime = timestamp;
        const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
        lastTime = timestamp;

        // FPS
        fpsFrameCount++;
        if (timestamp - fpsLastCheck >= 500) {
            const fps = Math.round(fpsFrameCount / ((timestamp - fpsLastCheck) / 1000));
            fpsValueEl.textContent = fps;
            fpsFrameCount = 0; fpsLastCheck = timestamp;
            fpsHistory.push(fps); if (fpsHistory.length > 60) fpsHistory.shift();
        }

        // Timeline
        if (timelineColorCycle.checked || timelineSizePulse.checked) updateTimeline(dt);

        // Update all layers
        let totalParticles = 0;
        layers.forEach(l => { l.ps.update(dt); totalParticles += l.ps.activeCount; });
        particleCountEl.textContent = totalParticles;

        // Render: clear with first layer's bg, then render all layers
        const ctx = canvas.getContext('2d');
        const bgColor = layers[0]?.ps.config.backgroundColor || '#0a0a1a';
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        layers.forEach(l => { if (l.visible) l.ps.render(false); });

        drawFPSGraph();

        // Update layer particle counts in UI
        renderLayersParticleCounts();

        requestAnimationFrame(animate);
    }

    function renderLayersParticleCounts() {
        const items = layersList.querySelectorAll('.layer-particles');
        layers.forEach((l, i) => {
            if (items[i]) items[i].textContent = l.ps.activeCount + ' p';
        });
    }

    // ===== Init =====
    if (!loadFromURL()) {
        loadPreset('fire');
    }
    renderPresets();
    renderLayersList();
    updatePlayPauseUI();
    pushUndo();
    requestAnimationFrame(animate);

})();
