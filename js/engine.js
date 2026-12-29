/**
 * MaRticle engine.
 *
 * Everything lives inside one self-contained function on purpose: the editor
 * calls it for the live preview, and the exporter embeds its source in the
 * HTML / JS files it produces. What you see is therefore what you export.
 * Do not reference anything outside MarticleRuntime from inside it.
 */
function MarticleRuntime() {
    'use strict';

    const TAU = Math.PI * 2;
    const RAD = Math.PI / 180;
    const MAX_PARTICLES = 6000; // per layer
    const MAX_LAYERS = 8;
    const MAX_EMITTERS = 8;
    const COLOR_STEPS = 20;     // colour resolution over a particle's life
    const HUES = 24;            // hue variants for random colours and colour cycling
    const POINTER_RADIUS = 170;

    const SHAPES = ['circle', 'disc', 'ring', 'streak', 'spark', 'star', 'square', 'triangle', 'heart', 'petal', 'emoji'];
    const EMITTERS = ['point', 'line', 'circle', 'ring', 'rectangle', 'width', 'screen'];
    const POINTERS = ['none', 'trail', 'trailonly', 'attract', 'repel'];
    const BLENDS = ['additive', 'normal'];

    const DEFAULTS = {
        emissionRate: 100, burstCount: 0, burstInterval: 1.5,
        lifetime: { min: 1, max: 3 }, speed: { min: 50, max: 150 },
        direction: 270, spread: 30,
        gravityX: 0, gravityY: 0, drag: 0, turbulence: 0, swirl: 0, pull: 0,
        particleShape: 'circle', glyph: '🍂',
        sizeStart: 8, sizeEnd: 2, sizeVariation: 0, spin: 0,
        colorStart: '#ffb35c', colorMid: '#ff6a3d', colorEnd: '#b3261e', colorRandom: false,
        opacityStart: 1, opacityEnd: 0, fadeIn: 0, blendMode: 'additive',
        emitterShape: 'point', emitterSize: 50, emitters: [{ x: 0.5, y: 0.5 }],
        hueCycle: 0, sizePulse: 0, pulseSpeed: 1, pointer: 'none'
    };

    const LIMITS = {
        emissionRate: [0, 1000], burstCount: [0, 1000], burstInterval: [0.2, 10],
        lifetime: [0.1, 10], speed: [0, 1000], direction: [0, 360], spread: [0, 360],
        gravityX: [-500, 500], gravityY: [-500, 500], drag: [0, 6], turbulence: [0, 20],
        swirl: [-360, 360], pull: [-500, 500],
        sizeStart: [0, 100], sizeEnd: [0, 100], sizeVariation: [0, 1], spin: [0, 10],
        opacityStart: [0, 1], opacityEnd: [0, 1], fadeIn: [0, 0.9],
        emitterSize: [1, 500], hueCycle: [0, 360], sizePulse: [0, 1], pulseSpeed: [0.1, 5]
    };

    // ---------- validation: any JSON in, a safe scene out ----------

    function num(value, range, fallback) {
        const n = typeof value === 'string' && value.trim() === '' ? NaN : Number(value);
        return value === null || !Number.isFinite(n) ? fallback : Math.min(range[1], Math.max(range[0], n));
    }
    function pick(value, list, fallback) { return list.includes(value) ? value : fallback; }
    function hex(value, fallback) {
        return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : fallback;
    }
    function text(value, max, fallback) {
        return typeof value === 'string' && value.trim() ? Array.from(value.trim()).slice(0, max).join('') : fallback;
    }

    function normalizeConfig(input, legacy) {
        const src = input && typeof input === 'object' ? input : {};
        const out = {};
        for (const key of Object.keys(LIMITS)) {
            if (key === 'lifetime' || key === 'speed') {
                const r = src[key] && typeof src[key] === 'object' ? src[key] : {};
                const a = num(r.min, LIMITS[key], DEFAULTS[key].min);
                const b = num(r.max, LIMITS[key], DEFAULTS[key].max);
                out[key] = { min: Math.min(a, b), max: Math.max(a, b) };
            } else {
                out[key] = num(src[key], LIMITS[key], DEFAULTS[key]);
            }
        }
        out.particleShape = pick(src.particleShape, SHAPES, DEFAULTS.particleShape);
        out.emitterShape = pick(src.emitterShape, EMITTERS, DEFAULTS.emitterShape);
        out.blendMode = pick(src.blendMode, BLENDS, DEFAULTS.blendMode);
        out.pointer = pick(src.pointer, POINTERS, DEFAULTS.pointer);
        out.glyph = text(src.glyph, 8, DEFAULTS.glyph);
        out.colorRandom = src.colorRandom === true;
        out.colorStart = hex(src.colorStart, DEFAULTS.colorStart);
        out.colorEnd = hex(src.colorEnd, DEFAULTS.colorEnd);
        out.colorMid = hex(src.colorMid, legacy || src.colorStart
            ? rgbToHex(mix(toRgb(out.colorStart), toRgb(out.colorEnd), 0.5)) : DEFAULTS.colorMid);
        const list = Array.isArray(src.emitters) ? src.emitters.slice(0, MAX_EMITTERS) : [];
        out.emitters = list.filter(e => e && typeof e === 'object')
            .map(e => ({ x: num(e.x, [0, 1], 0.5), y: num(e.y, [0, 1], 0.5) }));
        if (!out.emitters.length) out.emitters = [{ x: 0.5, y: 0.5 }];
        if (legacy) {
            // Version 1 files had no bursts or spin fields; reproduce what they did.
            if (src.spin === undefined) out.spin = 3;
            if (out.emissionRate === 0 && src.burstCount === undefined) out.burstCount = 300;
        }
        return out;
    }

    function looksLikeScene(input) {
        if (!input || typeof input !== 'object') return false;
        if (Array.isArray(input.layers)) return input.layers.length > 0;
        return 'emissionRate' in input && 'colorStart' in input; // version 1: a bare config
    }

    function normalizeScene(input) {
        if (!looksLikeScene(input)) throw new Error('Not a MaRticle scene');
        const legacy = !Array.isArray(input.layers);
        const layers = legacy ? [{ name: 'Layer 1', config: input }] : input.layers.slice(0, MAX_LAYERS);
        return {
            format: 'marticle', version: 2,
            name: text(input.name, 60, 'Untitled effect'),
            background: hex(legacy ? input.backgroundColor : input.background, '#0a1013'),
            layers: layers.map((layer, i) => {
                const l = layer && typeof layer === 'object' ? layer : {};
                const out = { name: text(l.name, 40, 'Layer ' + (i + 1)), visible: l.visible !== false, config: normalizeConfig(l.config, legacy) };
                if (Number.isInteger(l.id)) out.id = l.id;
                return out;
            })
        };
    }

    // ---------- colour ----------

    function toRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
    function rgbToHex(c) { return '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); }
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    function hslToRgb(h, s, l) {
        const a = s * Math.min(l, 1 - l);
        const f = n => { const k = (n + h / 30) % 12; return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
        return [f(0), f(8), f(4)];
    }
    function rotateHue(c, deg) {
        const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
        if (!d) return c;
        const s = d / (1 - Math.abs(2 * l - 1));
        const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return hslToRgb((h * 60 + deg) % 360, s, l);
    }

    function colorAt(cfg, t, variant) {
        let a, m, b;
        const h = (variant || 0) * (360 / HUES);
        if (cfg.colorRandom) {
            a = hslToRgb(h, 0.95, 0.7); m = hslToRgb((h + 10) % 360, 0.88, 0.6); b = hslToRgb((h + 28) % 360, 0.8, 0.48);
        } else {
            a = toRgb(cfg.colorStart); m = toRgb(cfg.colorMid); b = toRgb(cfg.colorEnd);
            if (h) { a = rotateHue(a, h); m = rotateHue(m, h); b = rotateHue(b, h); }
        }
        return t < 0.5 ? mix(a, m, t * 2) : mix(m, b, t * 2 - 1);
    }

    // ---------- sprites: each shape is drawn once per colour step, then stamped ----------

    function drawSprite(shape, size, rgb, glyph) {
        const canvas = document.createElement('canvas');
        const c = size / 2, r = c - 1;
        canvas.width = canvas.height = size;
        const g = canvas.getContext('2d');
        const col = a => 'rgba(' + rgb.map(Math.round).join(',') + ',' + a + ')';
        g.translate(c, c);
        g.fillStyle = col(1);
        g.beginPath();
        if (shape === 'circle') {
            const f = g.createRadialGradient(0, 0, 0, 0, 0, r);
            f.addColorStop(0, col(1)); f.addColorStop(0.25, col(0.8)); f.addColorStop(0.55, col(0.28)); f.addColorStop(1, col(0));
            g.fillStyle = f; g.arc(0, 0, r, 0, TAU); g.fill();
        } else if (shape === 'disc') {
            g.arc(0, 0, r, 0, TAU); g.fill();
        } else if (shape === 'ring') {
            const f = g.createRadialGradient(0, 0, r * 0.5, 0, 0, r);
            f.addColorStop(0, col(0.05)); f.addColorStop(0.8, col(0.22)); f.addColorStop(0.92, col(1)); f.addColorStop(1, col(0));
            g.fillStyle = f; g.arc(0, 0, r, 0, TAU); g.fill();
            g.beginPath(); g.fillStyle = 'rgba(255,255,255,.85)';
            g.ellipse(-r * 0.4, -r * 0.45, r * 0.2, r * 0.11, -0.8, 0, TAU); g.fill();
        } else if (shape === 'streak') {
            const f = g.createLinearGradient(-r, 0, r, 0);
            f.addColorStop(0, col(0)); f.addColorStop(0.75, col(0.75)); f.addColorStop(1, col(1));
            g.fillStyle = f; g.moveTo(-r, 0); g.quadraticCurveTo(r * 0.4, -r, r * 0.8, -r * 0.8);
            g.quadraticCurveTo(r * 1.15, 0, r * 0.8, r * 0.8); g.quadraticCurveTo(r * 0.4, r, -r, 0); g.fill();
        } else if (shape === 'spark') {
            const f = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.5);
            f.addColorStop(0, col(0.7)); f.addColorStop(1, col(0));
            g.fillStyle = f; g.arc(0, 0, r * 0.5, 0, TAU); g.fill();
            g.beginPath(); g.fillStyle = col(1);
            for (let i = 0; i < 4; i++) {
                const a = i * TAU / 4, b = a + TAU / 8;
                g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
                g.lineTo(Math.cos(b) * r * 0.13, Math.sin(b) * r * 0.13);
            }
            g.fill();
        } else if (shape === 'star') {
            for (let i = 0; i < 10; i++) {
                const a = i * TAU / 10 - TAU / 4, q = i % 2 ? r * 0.45 : r;
                g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
            }
            g.fill();
        } else if (shape === 'square') {
            g.fillRect(-r * 0.8, -r * 0.8, r * 1.6, r * 1.6);
        } else if (shape === 'triangle') {
            g.moveTo(0, -r); g.lineTo(r * 0.87, r * 0.5); g.lineTo(-r * 0.87, r * 0.5); g.fill();
        } else if (shape === 'heart') {
            g.moveTo(0, r * 0.85);
            g.bezierCurveTo(-r * 1.5, -r * 0.2, -r * 0.7, -r * 1.15, 0, -r * 0.4);
            g.bezierCurveTo(r * 0.7, -r * 1.15, r * 1.5, -r * 0.2, 0, r * 0.85); g.fill();
        } else if (shape === 'petal') {
            const f = g.createLinearGradient(0, r, 0, -r);
            f.addColorStop(0, col(0.65)); f.addColorStop(1, col(1));
            g.fillStyle = f; g.moveTo(0, r);
            g.bezierCurveTo(-r * 0.95, r * 0.3, -r * 0.7, -r * 0.9, -r * 0.12, -r * 0.92);
            g.lineTo(0, -r * 0.7); g.lineTo(r * 0.12, -r * 0.92);
            g.bezierCurveTo(r * 0.7, -r * 0.9, r * 0.95, r * 0.3, 0, r); g.fill();
        } else {
            g.font = Math.round(size * 0.74) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
            g.textAlign = 'center'; g.textBaseline = 'middle';
            g.fillText(glyph, 0, size * 0.05, size);
        }
        return canvas;
    }

    // ---------- layer ----------

    let nextId = 1;

    class Layer {
        constructor(def) {
            this.id = def.id || nextId;
            nextId = Math.max(nextId, this.id) + 1;
            this.particles = [];
            this.pool = [];
            this.sprites = new Map();
            this.carry = 0;
            this.apply(def);
            this.burstClock = this.config.burstInterval;
        }

        apply(def) {
            this.name = def.name;
            this.visible = def.visible;
            this.config = def.config;
            this.invalidate();
        }

        // Call after changing config so sprites are redrawn with the new look.
        invalidate() {
            const c = this.config;
            const key = [c.particleShape, c.glyph, c.colorStart, c.colorMid, c.colorEnd, c.colorRandom].join();
            if (key !== this.spriteKey) { this.sprites.clear(); this.spriteKey = key; }
        }

        clear() {
            this.pool.push(...this.particles);
            this.particles.length = 0;
            this.carry = 0;
            this.burstClock = this.config.burstInterval;
        }

        sprite(t, variant, pixels) {
            const c = this.config;
            const res = pixels <= 32 ? 32 : pixels <= 64 ? 64 : pixels <= 128 ? 128 : 256;
            const step = c.particleShape === 'emoji' ? 0 : Math.min(COLOR_STEPS - 1, Math.floor(t * COLOR_STEPS));
            const key = res * 100000 + variant * 100 + step;
            let s = this.sprites.get(key);
            if (!s) {
                if (this.sprites.size > 1500) this.sprites.clear();
                s = drawSprite(c.particleShape, res, colorAt(c, step / (COLOR_STEPS - 1), variant), c.glyph);
                this.sprites.set(key, s);
            }
            return s;
        }

        // A random spot inside the emitter shape.
        spot(emitter, env) {
            const c = this.config, rnd = env.random, s = c.emitterSize;
            const x = emitter.x * env.width, y = emitter.y * env.height;
            switch (c.emitterShape) {
                case 'line': return [x + (rnd() * 2 - 1) * s, y];
                case 'rectangle': return [x + (rnd() * 2 - 1) * s, y + (rnd() - 0.5) * s];
                case 'circle': { const a = rnd() * TAU, r = Math.sqrt(rnd()) * s; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }
                case 'ring': { const a = rnd() * TAU; return [x + Math.cos(a) * s, y + Math.sin(a) * s]; }
                case 'width': return [(rnd() * 1.2 - 0.1) * env.width, y];
                case 'screen': return [rnd() * env.width, rnd() * env.height];
                default: return [x, y];
            }
        }

        emit(x, y, ox, oy, env, variant) {
            if (this.particles.length >= MAX_PARTICLES) return;
            const c = this.config, rnd = env.random;
            const p = this.pool.pop() || {};
            const a = (c.direction + (rnd() - 0.5) * c.spread) * RAD;
            const v = c.speed.min + rnd() * (c.speed.max - c.speed.min);
            p.x = x; p.y = y; p.ox = ox; p.oy = oy;
            p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v;
            p.age = 0; p.life = c.lifetime.min + rnd() * (c.lifetime.max - c.lifetime.min);
            p.scale = 1 + (rnd() * 2 - 1) * c.sizeVariation;
            p.seed = rnd() * 6;
            p.rot = c.spin ? rnd() * TAU : 0;
            p.spin = (rnd() * 2 - 1) * c.spin;
            p.flip = rnd() * TAU;
            p.variant = variant !== undefined ? variant : this.variant(env);
            this.particles.push(p);
        }

        variant(env) {
            const c = this.config;
            if (c.colorRandom) return Math.floor(env.random() * HUES);
            return c.hueCycle ? Math.floor((env.time * c.hueCycle % 360) / 360 * HUES) : 0;
        }

        // One burst starts from one shared spot and, with random colours, shares one hue.
        burst(count, env) {
            const c = this.config;
            for (const e of c.emitters) {
                const wide = c.emitterShape === 'width' || c.emitterShape === 'screen' || c.emitterShape === 'ring';
                const at = this.spot(e, env);
                const variant = this.variant(env);
                const n = Math.ceil(count / c.emitters.length);
                for (let i = 0; i < n; i++) {
                    const s = wide ? this.spot(e, env) : at;
                    this.emit(s[0], s[1], e.x * env.width, e.y * env.height, env, wide ? undefined : variant);
                }
            }
        }

        step(dt, env) {
            const c = this.config, ptr = env.pointer, list = this.particles;

            if (c.pointer !== 'trailonly') {
                this.carry += c.emissionRate * dt;
                while (this.carry >= 1) {
                    this.carry--;
                    const e = c.emitters[Math.floor(env.random() * c.emitters.length)];
                    const s = this.spot(e, env);
                    this.emit(s[0], s[1], e.x * env.width, e.y * env.height, env);
                }
                if (c.burstCount > 0) {
                    this.burstClock += dt;
                    if (this.burstClock >= c.burstInterval) { this.burstClock = 0; this.burst(c.burstCount, env); }
                }
            }
            if ((c.pointer === 'trail' || c.pointer === 'trailonly') && ptr.inside && ptr.moving > 0) {
                this.trail = (this.trail || 0) + Math.max(c.emissionRate, 60) * dt;
                const n = Math.floor(this.trail);
                this.trail -= n;
                for (let i = 0; i < n; i++) {
                    const k = env.random();
                    this.emit(ptr.px + (ptr.x - ptr.px) * k, ptr.py + (ptr.y - ptr.py) * k, ptr.x, ptr.y, env);
                }
            }

            const damp = c.drag ? Math.exp(-c.drag * dt) : 1;
            const wobble = c.turbulence * 11, swirl = c.swirl * RAD * dt;
            const force = ptr.inside && c.pointer === 'attract' ? 1 : ptr.inside && c.pointer === 'repel' ? -1 : 0;

            for (let i = list.length - 1; i >= 0; i--) {
                const p = list[i];
                p.age += dt;
                if (p.age >= p.life) {
                    list[i] = list[list.length - 1];
                    list.pop();
                    this.pool.push(p);
                    continue;
                }
                let ax = c.gravityX, ay = c.gravityY;
                if (wobble) {
                    // Smooth flow field: neighbours drift together instead of jittering.
                    const t = env.time;
                    ax += wobble * (Math.sin(p.y * 0.011 + t * 1.3 + p.seed) + Math.sin(p.y * 0.023 - t * 0.8 + p.seed * 2));
                    ay += wobble * (Math.sin(p.x * 0.012 - t * 1.1 + p.seed * 1.5) + Math.cos(p.x * 0.021 + t * 0.9 + p.seed)) * 0.7;
                }
                if (c.pull) {
                    const dx = p.ox - p.x, dy = p.oy - p.y, d = Math.sqrt(dx * dx + dy * dy) + 1;
                    ax += dx / d * c.pull; ay += dy / d * c.pull;
                }
                if (force) {
                    const dx = ptr.x - p.x, dy = ptr.y - p.y, d = Math.sqrt(dx * dx + dy * dy) + 1;
                    if (d < POINTER_RADIUS) {
                        const f = force * 1800 * (1 - d / POINTER_RADIUS) / d;
                        ax += dx * f; ay += dy * f;
                    }
                }
                p.vx = (p.vx + ax * dt) * damp;
                p.vy = (p.vy + ay * dt) * damp;
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                if (swirl) {
                    const dx = p.x - p.ox, dy = p.y - p.oy;
                    const w = swirl / (0.4 + Math.sqrt(dx * dx + dy * dy) / 160);
                    const cos = Math.cos(w), sin = Math.sin(w), vx = p.vx;
                    p.x = p.ox + dx * cos - dy * sin; p.y = p.oy + dx * sin + dy * cos;
                    p.vx = vx * cos - p.vy * sin; p.vy = vx * sin + p.vy * cos;
                }
                p.rot += p.spin * dt;
                p.flip += c.spin * dt * 1.6;
            }
        }

        render(ctx, view, time) {
            const c = this.config, k = view.scale, shape = c.particleShape;
            const pulse = c.sizePulse ? 1 + c.sizePulse * 0.6 * Math.sin(time * c.pulseSpeed * TAU) : 1;
            const peak = Math.max(c.sizeStart, c.sizeEnd) * (1 + c.sizeVariation) * pulse * k;
            const tumble = c.spin > 0 && (shape === 'square' || shape === 'petal');
            ctx.globalCompositeOperation = c.blendMode === 'additive' ? 'lighter' : 'source-over';
            for (const p of this.particles) {
                const t = p.age / p.life;
                const size = (c.sizeStart + (c.sizeEnd - c.sizeStart) * t) * p.scale * pulse * k;
                let alpha = c.opacityStart + (c.opacityEnd - c.opacityStart) * t;
                if (c.fadeIn && t < c.fadeIn) alpha *= t / c.fadeIn;
                if (size < 0.15 || alpha < 0.004) continue;
                const x = (p.x - view.x) * k, y = (p.y - view.y) * k;
                const img = this.sprite(t, p.variant, peak);
                ctx.globalAlpha = alpha;
                if (shape === 'streak') {
                    const v = Math.sqrt(p.vx * p.vx + p.vy * p.vy) || 1;
                    const len = size * (2 + Math.min(v, 900) / 45), cos = p.vx / v, sin = p.vy / v;
                    ctx.setTransform(cos * len, sin * len, -sin * size, cos * size, x, y);
                    ctx.drawImage(img, -0.5, -0.5, 1, 1);
                } else if (p.rot || tumble) {
                    const w = tumble ? size * (0.15 + 0.85 * Math.abs(Math.cos(p.flip))) : size;
                    const cos = Math.cos(p.rot), sin = Math.sin(p.rot);
                    ctx.setTransform(cos * w, sin * w, -sin * size, cos * size, x, y);
                    ctx.drawImage(img, -0.5, -0.5, 1, 1);
                } else {
                    ctx.setTransform(1, 0, 0, 1, 0, 0);
                    ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
                }
            }
            ctx.setTransform(1, 0, 0, 1, 0, 0);
        }
    }

    // ---------- scene ----------

    function seeded(seed) {
        let s = seed >>> 0;
        return () => {
            s = (s + 0x6d2b79f5) | 0;
            let t = Math.imul(s ^ (s >>> 15), 1 | s);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    class Scene {
        constructor(def, options) {
            const o = options || {};
            this.env = {
                width: o.width || 800, height: o.height || 500, time: 0,
                random: o.seed === undefined ? Math.random : seeded(o.seed),
                pointer: { x: 0, y: 0, px: 0, py: 0, inside: false, moving: 0 }
            };
            this.layers = [];
            this.load(def);
        }

        // Layers whose id is already on stage keep their living particles.
        load(def) {
            const scene = normalizeScene(def);
            const old = new Map(this.layers.map(l => [l.id, l]));
            this.name = scene.name;
            this.background = scene.background;
            this.layers = scene.layers.map(l => {
                const same = l.id && old.get(l.id);
                if (!same) return new Layer(l);
                same.apply(l);
                return same;
            });
        }

        serialize(withIds) {
            return {
                format: 'marticle', version: 2, name: this.name, background: this.background,
                layers: this.layers.map(l => Object.assign(withIds ? { id: l.id } : {},
                    { name: l.name, visible: l.visible, config: JSON.parse(JSON.stringify(l.config)) }))
            };
        }

        resize(width, height) { this.env.width = width; this.env.height = height; }

        movePointer(x, y) {
            const p = this.env.pointer;
            if (!p.inside) { p.x = x; p.y = y; }
            p.px = p.x; p.py = p.y; p.x = x; p.y = y;
            p.inside = true; p.moving = 0.08;
        }
        leavePointer() { this.env.pointer.inside = false; }

        step(dt) {
            this.env.time += dt;
            for (const l of this.layers) if (l.visible) l.step(dt, this.env);
            this.env.pointer.moving -= dt;
        }

        // Run ahead without drawing, so an effect does not start from an empty canvas.
        prewarm(seconds) { for (let t = 0; t < seconds; t += 1 / 30) this.step(1 / 30); }

        clear() { this.env.time = 0; this.layers.forEach(l => l.clear()); }
        burst(count, layer) { (layer ? [layer] : this.layers).forEach(l => l.burst(count, this.env)); }
        get count() { return this.layers.reduce((n, l) => n + (l.visible ? l.particles.length : 0), 0); }

        // view: { scale, x, y } picks the part of the scene to draw.
        render(ctx, options) {
            const o = options || {};
            const view = { scale: o.scale || 1, x: o.x || 0, y: o.y || 0 };
            const w = ctx.canvas.width, h = ctx.canvas.height;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
            if (o.transparent) ctx.clearRect(0, 0, w, h);
            else { ctx.fillStyle = this.background; ctx.fillRect(0, 0, w, h); }
            for (const l of this.layers) if (l.visible) l.render(ctx, view, this.env.time);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }
    }

    // ---------- mount: what exported pages call ----------

    function mount(target, def, options) {
        const o = Object.assign({ transparent: false, prewarm: 1.5 }, options);
        const host = typeof target === 'string' ? document.querySelector(target) : target;
        if (!host) throw new Error('MaRticle: element not found: ' + target);
        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        // Sits above the element's own background and below its content.
        canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
        host.style.isolation = 'isolate';
        if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
        if (!host.clientHeight) host.style.minHeight = '360px';
        host.prepend(canvas);
        const ctx = canvas.getContext('2d');
        const scene = new Scene(def);
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let frame = 0, last = 0, playing = !still, onScreen = true, ratio = 1;

        const draw = () => scene.render(ctx, { scale: ratio, transparent: o.transparent });
        const resize = () => {
            ratio = Math.min(devicePixelRatio || 1, 2);
            canvas.width = Math.max(1, Math.round(host.clientWidth * ratio));
            canvas.height = Math.max(1, Math.round(host.clientHeight * ratio));
            scene.resize(host.clientWidth, host.clientHeight);
            draw();
        };
        const loop = now => {
            const dt = Math.min((now - last) / 1000, 0.05);
            last = now;
            scene.step(dt); draw();
            frame = requestAnimationFrame(loop);
        };
        const update = () => {
            cancelAnimationFrame(frame);
            if (playing && onScreen) { last = performance.now(); frame = requestAnimationFrame(loop); }
        };
        const move = e => {
            const r = host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
            if (x < 0 || y < 0 || x > r.width || y > r.height) scene.leavePointer(); else scene.movePointer(x, y);
        };
        const sizes = new ResizeObserver(resize);
        const seen = new IntersectionObserver(list => { onScreen = list[list.length - 1].isIntersecting; update(); });

        scene.resize(host.clientWidth, host.clientHeight);
        scene.prewarm(still ? 3 : o.prewarm);
        resize(); sizes.observe(host); seen.observe(host);
        addEventListener('pointermove', move, { passive: true });
        update();

        return {
            scene,
            play() { playing = true; update(); },
            pause() { playing = false; update(); },
            burst(count) { scene.burst(count || 200); },
            destroy() {
                cancelAnimationFrame(frame); sizes.disconnect(); seen.disconnect();
                removeEventListener('pointermove', move); canvas.remove();
            }
        };
    }

    return {
        DEFAULTS, LIMITS, SHAPES, EMITTERS, POINTERS, BLENDS, MAX_PARTICLES, MAX_LAYERS, MAX_EMITTERS,
        Scene, Layer, mount, normalizeScene, normalizeConfig, colorAt, rgbToHex, hslToRgb
    };
}

const Marticle = MarticleRuntime();
if (typeof module !== 'undefined' && module.exports) module.exports = { MarticleRuntime, Marticle };
