/**
 * MaRticle Design — Particle System Engine
 * High-performance particle system with object pooling, multiple shapes, mouse interaction
 */

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.life = 0;
        this.maxLife = 1;
        this.size = 1;
        this.sizeStart = 1;
        this.sizeEnd = 1;
        this.colorR = 255;
        this.colorG = 255;
        this.colorB = 255;
        this.colorEndR = 255;
        this.colorEndG = 255;
        this.colorEndB = 255;
        this.opacity = 1;
        this.opacityStart = 1;
        this.opacityEnd = 0;
        this.rotation = 0;
        this.rotationSpeed = 0;
        this.active = false;
        this.emitterIndex = 0; // which emitter spawned this
    }
}

class ParticleSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.poolSize = 15000;
        this.activeCount = 0;
        this.emissionAccumulator = 0;
        this.isPlaying = true;
        this.lastTime = 0;
        this.fps = 0;
        this.frameCount = 0;
        this.fpsTime = 0;
        this.burstMode = false;
        this.burstTimer = 0;

        // Mouse emitter
        this.mouseEmitterEnabled = false;
        this.mouseX = 0;
        this.mouseY = 0;
        this.mouseDown = false;

        // Multi-emitter positions (relative to center, {x, y} offsets)
        this.emitters = [{ x: 0, y: 0 }];

        // FPS history for graph
        this.fpsHistory = new Array(60).fill(60);

        // Default configuration
        this.config = {
            emissionRate: 100,
            lifetime: { min: 1, max: 3 },
            speed: { min: 50, max: 150 },
            direction: 270,
            spread: 30,
            sizeStart: 8,
            sizeEnd: 2,
            colorStart: '#ff6600',
            colorEnd: '#ff0000',
            opacityStart: 1,
            opacityEnd: 0,
            gravityX: 0,
            gravityY: 0,
            turbulence: 0,
            emitterShape: 'point',
            emitterSize: 50,
            blendMode: 'additive',
            backgroundColor: '#0a0a1a',
            particleShape: 'circle',   // circle, square, star, triangle, heart
            colorRandom: false          // randomize color per particle
        };

        this._initPool();
    }

    _initPool() {
        this.particles = [];
        for (let i = 0; i < this.poolSize; i++) {
            this.particles.push(new Particle());
        }
    }

    _getParticle() {
        for (let i = 0; i < this.poolSize; i++) {
            if (!this.particles[i].active) {
                return this.particles[i];
            }
        }
        return null;
    }

    _hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : { r: 255, g: 255, b: 255 };
    }

    _randomRange(min, max) {
        return min + Math.random() * (max - min);
    }

    _degToRad(deg) {
        return deg * (Math.PI / 180);
    }

    _hslToRgb(h, s, l) {
        h /= 360; s /= 100; l /= 100;
        let r, g, b;
        if (s === 0) { r = g = b = l; }
        else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1; if (t > 1) t -= 1;
                if (t < 1/6) return p + (q - p) * 6 * t;
                if (t < 1/2) return q;
                if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                return p;
            };
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1/3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1/3);
        }
        return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
    }

    _emitParticle(emitterPos) {
        const p = this._getParticle();
        if (!p) return;

        const cfg = this.config;
        let cx, cy;

        if (emitterPos) {
            cx = emitterPos.x;
            cy = emitterPos.y;
        } else {
            cx = this.canvas.width / 2;
            cy = this.canvas.height / 2;
        }

        // Emitter shape position offset
        switch (cfg.emitterShape) {
            case 'circle': {
                const angle = Math.random() * Math.PI * 2;
                const radius = Math.random() * cfg.emitterSize;
                p.x = cx + Math.cos(angle) * radius;
                p.y = cy + Math.sin(angle) * radius;
                break;
            }
            case 'line': {
                p.x = cx + this._randomRange(-cfg.emitterSize, cfg.emitterSize);
                p.y = cy;
                break;
            }
            case 'rectangle': {
                p.x = cx + this._randomRange(-cfg.emitterSize, cfg.emitterSize);
                p.y = cy + this._randomRange(-cfg.emitterSize / 2, cfg.emitterSize / 2);
                break;
            }
            default:
                p.x = cx;
                p.y = cy;
                break;
        }

        // Lifetime
        p.maxLife = this._randomRange(cfg.lifetime.min, cfg.lifetime.max);
        p.life = p.maxLife;

        // Velocity
        const dir = this._degToRad(cfg.direction);
        const spreadRad = this._degToRad(cfg.spread);
        const angle = dir + this._randomRange(-spreadRad / 2, spreadRad / 2);
        const speed = this._randomRange(cfg.speed.min, cfg.speed.max);

        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;

        // Size
        p.sizeStart = cfg.sizeStart;
        p.sizeEnd = cfg.sizeEnd;
        p.size = cfg.sizeStart;

        // Color (with optional randomization)
        if (cfg.colorRandom) {
            const hue = Math.random() * 360;
            const randomC = this._hslToRgb(hue, 80, 60);
            const hue2 = (hue + 30 + Math.random() * 60) % 360;
            const randomC2 = this._hslToRgb(hue2, 70, 40);
            p.colorR = randomC.r;
            p.colorG = randomC.g;
            p.colorB = randomC.b;
            p.colorEndR = randomC2.r;
            p.colorEndG = randomC2.g;
            p.colorEndB = randomC2.b;
        } else {
            const startC = this._hexToRgb(cfg.colorStart);
            const endC = this._hexToRgb(cfg.colorEnd);
            p.colorR = startC.r;
            p.colorG = startC.g;
            p.colorB = startC.b;
            p.colorEndR = endC.r;
            p.colorEndG = endC.g;
            p.colorEndB = endC.b;
        }

        // Opacity
        p.opacityStart = cfg.opacityStart;
        p.opacityEnd = cfg.opacityEnd;
        p.opacity = cfg.opacityStart;

        // Rotation
        p.rotation = Math.random() * Math.PI * 2;
        p.rotationSpeed = this._randomRange(-3, 3);

        p.active = true;
    }

    burst(count, pos) {
        for (let i = 0; i < count; i++) {
            this._emitParticle(pos);
        }
    }

    update(dt) {
        if (!this.isPlaying) return;

        const cfg = this.config;

        // Burst mode handling
        if (this.burstMode) {
            this.burstTimer -= dt;
            if (this.burstTimer <= 0) this.burstMode = false;
        }

        // Emit new particles
        if (!this.burstMode) {
            const ratePerEmitter = cfg.emissionRate / this.emitters.length;

            for (let e = 0; e < this.emitters.length; e++) {
                const emitter = this.emitters[e];
                const cx = this.canvas.width / 2 + emitter.x;
                const cy = this.canvas.height / 2 + emitter.y;

                // Each emitter has its own accumulator (simplified: shared)
                this.emissionAccumulator += ratePerEmitter * dt;
            }

            const toEmit = Math.floor(this.emissionAccumulator);
            this.emissionAccumulator -= toEmit;

            for (let i = 0; i < toEmit; i++) {
                // Distribute among emitters
                const eIdx = i % this.emitters.length;
                const emitter = this.emitters[eIdx];
                const cx = this.canvas.width / 2 + emitter.x;
                const cy = this.canvas.height / 2 + emitter.y;
                this._emitParticle({ x: cx, y: cy });
            }

            // Mouse emitter
            if (this.mouseEmitterEnabled && this.mouseDown) {
                const mouseRate = cfg.emissionRate * dt;
                const mouseEmit = Math.floor(mouseRate);
                for (let i = 0; i < mouseEmit; i++) {
                    this._emitParticle({ x: this.mouseX, y: this.mouseY });
                }
            }
        }

        // Update existing particles
        this.activeCount = 0;
        for (let i = 0; i < this.poolSize; i++) {
            const p = this.particles[i];
            if (!p.active) continue;

            p.life -= dt;
            if (p.life <= 0) {
                p.active = false;
                continue;
            }

            this.activeCount++;

            const t = 1 - (p.life / p.maxLife);

            p.vx += cfg.gravityX * dt;
            p.vy += cfg.gravityY * dt;

            if (cfg.turbulence > 0) {
                p.vx += (Math.random() - 0.5) * cfg.turbulence * dt * 100;
                p.vy += (Math.random() - 0.5) * cfg.turbulence * dt * 100;
            }

            p.x += p.vx * dt;
            p.y += p.vy * dt;

            p.size = p.sizeStart + (p.sizeEnd - p.sizeStart) * t;
            p.opacity = p.opacityStart + (p.opacityEnd - p.opacityStart) * t;
            p.rotation += p.rotationSpeed * dt;
        }
    }

    render(clearBg = true) {
        const ctx = this.ctx;
        const cfg = this.config;

        if (clearBg) {
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = cfg.backgroundColor;
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        }

        if (cfg.blendMode === 'additive') {
            ctx.globalCompositeOperation = 'lighter';
        } else {
            ctx.globalCompositeOperation = 'source-over';
        }

        const shape = cfg.particleShape || 'circle';

        for (let i = 0; i < this.poolSize; i++) {
            const p = this.particles[i];
            if (!p.active) continue;

            const t = 1 - (p.life / p.maxLife);
            const r = Math.round(p.colorR + (p.colorEndR - p.colorR) * t);
            const g = Math.round(p.colorG + (p.colorEndG - p.colorG) * t);
            const b = Math.round(p.colorB + (p.colorEndB - p.colorB) * t);

            ctx.globalAlpha = Math.max(0, Math.min(1, p.opacity));
            const halfSize = p.size / 2;

            switch (shape) {
                case 'square':
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rotation);
                    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
                    ctx.fillRect(-halfSize, -halfSize, p.size, p.size);
                    ctx.restore();
                    break;

                case 'star':
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rotation);
                    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
                    this._drawStar(ctx, 0, 0, 5, halfSize, halfSize * 0.4);
                    ctx.restore();
                    break;

                case 'triangle':
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rotation);
                    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
                    ctx.beginPath();
                    ctx.moveTo(0, -halfSize);
                    ctx.lineTo(-halfSize, halfSize);
                    ctx.lineTo(halfSize, halfSize);
                    ctx.closePath();
                    ctx.fill();
                    ctx.restore();
                    break;

                case 'heart':
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rotation);
                    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
                    this._drawHeart(ctx, 0, 0, halfSize);
                    ctx.restore();
                    break;

                default: // circle with glow
                    if (p.size > 3) {
                        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, halfSize);
                        gradient.addColorStop(0, `rgb(${r}, ${g}, ${b})`);
                        gradient.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.8)`);
                        gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
                        ctx.fillStyle = gradient;
                        ctx.beginPath();
                        ctx.arc(p.x, p.y, halfSize, 0, Math.PI * 2);
                        ctx.fill();
                    } else {
                        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
                        ctx.fillRect(p.x - halfSize, p.y - halfSize, p.size, p.size);
                    }
                    break;
            }
        }

        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    }

    _drawStar(ctx, x, y, points, outerR, innerR) {
        ctx.beginPath();
        for (let i = 0; i < points * 2; i++) {
            const r = i % 2 === 0 ? outerR : innerR;
            const angle = (Math.PI / points) * i - Math.PI / 2;
            const px = x + Math.cos(angle) * r;
            const py = y + Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
    }

    _drawHeart(ctx, x, y, size) {
        ctx.beginPath();
        const topY = y - size * 0.4;
        ctx.moveTo(x, y + size * 0.6);
        ctx.bezierCurveTo(x - size, y - size * 0.2, x - size * 0.5, topY - size * 0.5, x, topY + size * 0.2);
        ctx.bezierCurveTo(x + size * 0.5, topY - size * 0.5, x + size, y - size * 0.2, x, y + size * 0.6);
        ctx.closePath();
        ctx.fill();
    }

    reset() {
        for (let i = 0; i < this.poolSize; i++) {
            this.particles[i].active = false;
        }
        this.activeCount = 0;
        this.emissionAccumulator = 0;
    }

    play() { this.isPlaying = true; }
    pause() { this.isPlaying = false; }
    toggle() { this.isPlaying = !this.isPlaying; }

    setConfig(newConfig) {
        Object.assign(this.config, newConfig);
    }

    getConfig() {
        return JSON.parse(JSON.stringify(this.config));
    }

    // Add/remove emitter positions
    addEmitter(x, y) {
        this.emitters.push({ x, y });
    }

    removeEmitter(index) {
        if (this.emitters.length > 1 && index < this.emitters.length) {
            this.emitters.splice(index, 1);
        }
    }

    resetEmitters() {
        this.emitters = [{ x: 0, y: 0 }];
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ParticleSystem, Particle };
}
