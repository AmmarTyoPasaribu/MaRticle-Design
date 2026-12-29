/** Turns a scene into files. No interface code in here. */
const Exporter = {
    slug(name) {
        return name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'effect';
    },

    download(blob, filename) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    },

    async copy(text) {
        try { await navigator.clipboard.writeText(text); return true; } catch { /* try the older way */ }
        const area = document.createElement('textarea');
        area.value = text;
        area.style.cssText = 'position:fixed;opacity:0';
        // Inside an open modal dialog only its own children can take focus.
        (document.querySelector('dialog[open]') || document.body).append(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        return ok;
    },

    // ---------- code ----------

    /** Drop settings that equal the defaults, to keep links and code short. */
    compact(def) {
        const always = ['colorStart', 'colorMid', 'colorEnd', 'emitters'];
        return {
            format: def.format, version: def.version, name: def.name, background: def.background,
            layers: def.layers.map(l => {
                const config = {};
                for (const [k, v] of Object.entries(l.config)) {
                    if (always.includes(k) || JSON.stringify(v) !== JSON.stringify(Marticle.DEFAULTS[k])) config[k] = v;
                }
                return Object.assign({ name: l.name }, l.visible ? {} : { visible: false }, { config });
            })
        };
    },

    _engine() {
        return MarticleRuntime.toString().split('\n')
            .filter(line => line.trim() && !line.trim().startsWith('//'))
            .map(line => line.replace(/^( +)/, s => ' '.repeat(s.length / 4))).join('\n');
    },

    // "<" is escaped so a layer name can never close the surrounding script tag.
    _literal(value) { return JSON.stringify(value).replace(/</g, '\\u003c'); },

    html(def) {
        const title = def.name.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
        return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
html, body { margin: 0; height: 100%; }
#effect { min-height: 100%; background: ${def.background}; color: #fff; font-family: system-ui, sans-serif; }
</style>
</head>
<body>
<div id="effect">
<!-- Anything you put here appears on top of the effect. -->
</div>
<script>
(function () {
const scene = ${this._literal(this.compact(def))};
const runtime = (${this._engine()})();
runtime.mount('#effect', scene);
})();
</script>
</body>
</html>
`;
    },

    js(def, options) {
        const slug = this.slug(def.name);
        return `/*
 * ${def.name.replace(/\*\//g, '')} - made with MaRticle Design
 *
 * 1. Mark the element:  <div data-marticle="${slug}" style="height: 400px">...</div>
 * 2. Load this file:    <script src="${slug}.js"></script>
 *
 * Or start it yourself: const fx = MaRticle["${slug}"]("#my-element");
 * and control it with   fx.play()  fx.pause()  fx.burst(200)  fx.destroy()
 */
(function () {
const scene = ${this._literal(this.compact(def))};
const options = { transparent: ${options.transparent} };
const runtime = (${this._engine()})();
const mount = (target, extra) => runtime.mount(target, scene, Object.assign({}, options, extra));
(window.MaRticle = window.MaRticle || {})["${slug}"] = mount;
const auto = () => document.querySelectorAll('[data-marticle="${slug}"]').forEach(el => mount(el));
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', auto); else auto();
})();
`;
    },

    json(def) { return JSON.stringify(def, null, 2); },

    // ---------- share link ----------

    link(def) {
        const bytes = new TextEncoder().encode(JSON.stringify(this.compact(def)));
        const b64 = btoa(Array.from(bytes, b => String.fromCharCode(b)).join(''));
        return location.href.split(/[?#]/)[0] + '#s=' + b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    },

    /** Reads current (#s=) and version 1 (?config=) links. Returns null when there is none. */
    readLink() {
        const hash = location.hash.match(/^#s=(.+)$/);
        const old = new URLSearchParams(location.search).get('config');
        if (!hash && !old) return null;
        const b64 = hash ? hash[1].replace(/-/g, '+').replace(/_/g, '/') : decodeURIComponent(old).replace(/ /g, '+');
        const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
        return Marticle.normalizeScene(JSON.parse(new TextDecoder().decode(bytes)));
    },

    // ---------- pictures ----------

    toBlob(canvas) { return new Promise(done => canvas.toBlob(done, 'image/png')); },

    canvas(width, height) {
        const c = document.createElement('canvas');
        c.width = width; c.height = height;
        return c;
    },

    /** Moves an imaginary cursor so cursor-driven effects are visible without one. */
    ghost(scene, period = 3) {
        if (!scene.layers.some(l => l.visible && l.config.pointer.startsWith('trail'))) return;
        const { width: w, height: h, time } = scene.env, a = time / period * Math.PI * 2;
        scene.movePointer(w * (0.5 + 0.27 * Math.cos(a)), h * (0.5 + 0.24 * Math.sin(a * 2)));
    },

    advance(scene, seconds, period) {
        const n = Math.max(1, Math.ceil(seconds * 45));
        for (let i = 0; i < n; i++) { this.ghost(scene, period); scene.step(seconds / n); }
    },

    png(scene, { scale, transparent }) {
        const c = this.canvas(Math.round(scene.env.width * scale), Math.round(scene.env.height * scale));
        scene.render(c.getContext('2d'), { scale, transparent });
        return c;
    },

    /**
     * Renders `frames` steps into a square grid of transparent cells.
     * The run is seeded, so the measuring pass and the drawing pass are identical.
     */
    sheet(def, { frames, size, seconds, loop, width, height }) {
        const cols = Math.sqrt(frames), total = loop ? frames * 2 : frames;
        const run = draw => {
            const scene = new Marticle.Scene(def, { seed: 7, width, height });
            if (loop) this.advance(scene, 3, seconds);
            for (let i = 0; i < total; i++) { this.advance(scene, seconds / frames, seconds); draw(scene, i); }
        };

        // Pass 1: find the area the effect touches.
        const k = 160 / Math.max(width, height);
        const small = this.canvas(Math.ceil(width * k), Math.ceil(height * k));
        const smallCtx = small.getContext('2d', { willReadFrequently: true });
        const byColumn = new Float64Array(small.width), byRow = new Float64Array(small.height);
        run(scene => {
            scene.render(smallCtx, { scale: k, transparent: true });
            const px = smallCtx.getImageData(0, 0, small.width, small.height).data;
            for (let i = 3, n = 0; i < px.length; i += 4, n++) {
                byColumn[n % small.width] += px[i];
                byRow[Math.floor(n / small.width)] += px[i];
            }
        });
        // Ignore the outermost 1% on each side, or one stray spark would shrink everything else.
        const extent = weights => {
            const cut = weights.reduce((a, b) => a + b, 0) * 0.01;
            if (!cut) return [0, weights.length];
            let a = 0, b = weights.length - 1;
            for (let left = weights[0]; left <= cut; left += weights[++a]);
            for (let right = weights[b]; right <= cut; right += weights[--b]);
            return [a, b + 1];
        };
        const [x0, x1] = extent(byColumn), [y0, y1] = extent(byRow);
        const side = Math.max(x1 - x0, y1 - y0) / k * 1.12;
        const view = { scale: size / side, x: (x0 + x1) / 2 / k - side / 2, y: (y0 + y1) / 2 / k - side / 2, transparent: true };

        // Pass 2: draw. For loops, frame i fades from the second half of the run into the first.
        const cell = this.canvas(size, size), out = this.canvas(size * cols, size * cols), ctx = out.getContext('2d');
        ctx.globalCompositeOperation = 'lighter';
        run((scene, i) => {
            const f = i % frames;
            ctx.globalAlpha = !loop ? 1 : i < frames ? f / frames : 1 - f / frames;
            if (!ctx.globalAlpha) return;
            scene.render(cell.getContext('2d'), view);
            ctx.drawImage(cell, f % cols * size, Math.floor(f / cols) * size);
        });
        return out;
    }
};
