/**
 * Renders a scene to MP4 (H.264) or WebM (VP9 / VP8), frame by frame.
 * Nothing is captured in real time, so a slow computer takes longer but never drops frames.
 * Encoding is done by the browser (WebCodecs); the two small writers below pack the file.
 */
const Video = (() => {
    'use strict';

    const CODECS = {
        mp4: ['avc1.64002a', 'avc1.640034', 'avc1.4d0034', 'avc1.42e034'],
        webm: ['vp09.00.51.08', 'vp8']
    };

    function join(parts) {
        const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
        let at = 0;
        for (const p of parts) { out.set(p, at); at += p.length; }
        return out;
    }
    /** Big-endian unsigned integer. */
    function uint(value, size) {
        const out = new Uint8Array(size);
        for (let i = size - 1; i >= 0; i--) { out[i] = value % 256; value = Math.floor(value / 256); }
        return out;
    }
    const ascii = s => Uint8Array.from(s, c => c.charCodeAt(0));

    // ---------- MP4: ftyp, moov (the index), mdat (the frames) ----------

    function mp4({ width, height, fps, frames, description }) {
        const u16 = v => uint(v, 2), u32 = v => uint(v, 4), zeros = n => new Uint8Array(n);
        const box = (type, ...parts) => { const body = join(parts); return join([u32(body.length + 8), ascii(type), body]); };
        const full = (type, flags, ...parts) => box(type, u32(flags), ...parts);
        const table = (type, rows) => full(type, 0, u32(rows.length), ...rows.map(r => join(r.map(u32))));
        const matrix = join([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].map(u32));
        const tick = 1000, scale = fps * tick, duration = frames.length * tick;

        const ftyp = box('ftyp', ascii('isom'), u32(512), ascii('isomiso2avc1mp41'));
        const moov = offset => box('moov',
            full('mvhd', 0, u32(0), u32(0), u32(scale), u32(duration), u32(0x10000), u16(0x100), zeros(10), matrix, zeros(24), u32(2)),
            box('trak',
                full('tkhd', 3, u32(0), u32(0), u32(1), u32(0), u32(duration), zeros(16), matrix, u16(width), u16(0), u16(height), u16(0)),
                box('mdia',
                    full('mdhd', 0, u32(0), u32(0), u32(scale), u32(duration), u16(0x55c4), u16(0)),
                    full('hdlr', 0, u32(0), ascii('vide'), zeros(12), ascii('Video\0')),
                    box('minf',
                        full('vmhd', 1, zeros(8)),
                        box('dinf', full('dref', 0, u32(1), full('url ', 1))),
                        box('stbl',
                            full('stsd', 0, u32(1), box('avc1', zeros(6), u16(1), zeros(16), u16(width), u16(height),
                                u32(0x480000), u32(0x480000), u32(0), u16(1), zeros(32), u16(24), u16(0xffff), box('avcC', description))),
                            table('stts', [[frames.length, tick]]),
                            table('stss', frames.flatMap((f, i) => f.key ? [[i + 1]] : [])),
                            table('stsc', [[1, frames.length, 1]]),
                            full('stsz', 0, u32(0), u32(frames.length), ...frames.map(f => u32(f.data.length))),
                            table('stco', [[offset]]))))));
        const head = ftyp.length + moov(0).length;
        const size = frames.reduce((n, f) => n + f.data.length, 0);
        return new Blob([ftyp, moov(head + 8), u32(size + 8), ascii('mdat'), ...frames.map(f => f.data)], { type: 'video/mp4' });
    }

    // ---------- WebM: header, track, seek index, one cluster per key frame ----------

    function webm({ width, height, fps, frames, codec }) {
        const hex = id => Uint8Array.from(id.match(/../g), h => parseInt(h, 16));
        const el = (id, ...parts) => { const body = join(parts), size = uint(body.length, 8); size[0] = 1; return join([hex(id), size, body]); };
        const n = (id, value, size = 4) => el(id, uint(value, size));
        const float = value => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, value); return new Uint8Array(d.buffer); };
        const ms = i => Math.round(i * 1000 / fps);

        const groups = [];
        frames.forEach((f, i) => {
            if (f.key || !groups.length) groups.push({ time: ms(i), blocks: [] });
            const g = groups[groups.length - 1];
            g.blocks.push(el('a3', Uint8Array.of(0x81), uint(ms(i) - g.time, 2), Uint8Array.of(f.key ? 0x80 : 0), f.data));
        });
        const clusters = groups.map(g => el('1f43b675', n('e7', g.time), ...g.blocks));
        const info = el('1549a966', n('2ad7b1', 1000000), el('4489', float(frames.length * 1000 / fps)), el('4d80', ascii('MaRticle')), el('5741', ascii('MaRticle')));
        const tracks = el('1654ae6b', el('ae', n('d7', 1), n('73c5', 1), n('83', 1, 1), n('9c', 0, 1),
            el('86', ascii(codec === 'vp8' ? 'V_VP8' : 'V_VP9')), el('e0', n('b0', width), n('ba', height))));
        const cues = start => {
            let at = start;
            return el('1c53bb6b', ...clusters.map((c, i) => {
                const cue = el('bb', n('b3', groups[i].time), el('b7', n('f7', 1), n('f1', at, 8)));
                at += c.length;
                return cue;
            }));
        };
        const before = info.length + tracks.length;
        const header = el('1a45dfa3', n('4286', 1), n('42f7', 1), n('42f2', 4), n('42f3', 8), el('4282', ascii('webm')), n('4287', 4), n('4285', 2));
        return new Blob([header, el('18538067', info, tracks, cues(before + cues(0).length), ...clusters)], { type: 'video/webm' });
    }

    // ---------- encoding ----------

    async function config(type, width, height, fps) {
        if (typeof VideoEncoder === 'undefined') return null;
        for (const codec of CODECS[type]) {
            const c = { codec, width, height, framerate: fps, bitrate: Math.round(width * height * fps * 0.1) };
            if (type === 'mp4') c.avc = { format: 'avc' };
            try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch { /* unknown codec: try the next */ }
        }
        return null;
    }

    /** File types this browser can produce, best first. */
    async function types() {
        const list = [];
        for (const type of ['mp4', 'webm']) if (await config(type, 1280, 720, 30)) list.push(type);
        return list;
    }

    /**
     * options: { type, width, height, fps, seconds, loop, preview: {width, height}, onFrame(canvas, progress), signal }
     * Resolves with a Blob, or null when cancelled.
     */
    async function render(def, options) {
        const { type, width, height, fps, seconds, loop, preview, onFrame, signal } = options;
        const setup = await config(type, width, height, fps);
        if (!setup) throw new Error('No encoder for ' + type);

        const total = Math.round(seconds * fps), step = 1 / fps;
        const scale = Math.min(width / preview.width, height / preview.height);
        const pause = () => new Promise(done => setTimeout(done));
        const make = async lead => {
            const s = new Marticle.Scene(def, { seed: 7, width: width / scale, height: height / scale });
            for (let i = 0; i < lead && !signal.aborted; i++) {
                Exporter.advance(s, step, seconds);
                if (i % 30 === 29) await pause(); // keep Cancel responsive
            }
            return s;
        };
        const warm = def.layers.some(l => l.config.burstCount) ? 0 : 3 * fps;
        // For a loop, a second run that is one full length ahead fades into the first.
        const main = await make(loop ? warm + total : warm), early = loop ? await make(warm) : null;
        const canvas = Exporter.canvas(width, height), ctx = canvas.getContext('2d');
        const under = loop && Exporter.canvas(width, height);

        const frames = [];
        let description = null, failure = null;
        const encoder = new VideoEncoder({
            output(chunk, meta) {
                if (meta && meta.decoderConfig && meta.decoderConfig.description) {
                    const d = meta.decoderConfig.description;
                    description = ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength).slice() : new Uint8Array(d).slice();
                }
                const data = new Uint8Array(chunk.byteLength);
                chunk.copyTo(data);
                frames.push({ data, key: chunk.type === 'key' });
            },
            error(e) { failure = e; }
        });
        encoder.configure(setup);

        let shown = 0;
        try {
            for (let i = 0; i < total; i++) {
                if (signal.aborted) return null;
                if (failure) throw failure;
                Exporter.advance(main, step, seconds);
                main.render(ctx, { scale });
                if (loop) {
                    Exporter.advance(early, step, seconds);
                    early.render(under.getContext('2d'), { scale });
                    ctx.globalAlpha = i / total;
                    ctx.drawImage(under, 0, 0);
                    ctx.globalAlpha = 1;
                }
                const frame = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) });
                encoder.encode(frame, { keyFrame: i % fps === 0 });
                frame.close();
                while (encoder.encodeQueueSize > 4 && !failure) await pause();
                if (performance.now() - shown > 40) { shown = performance.now(); onFrame(canvas, i / total); await pause(); }
            }
            await encoder.flush();
            if (failure) throw failure;
        } finally {
            if (encoder.state !== 'closed') encoder.close();
        }
        return type === 'mp4' ? mp4({ width, height, fps, frames, description }) : webm({ width, height, fps, frames, codec: setup.codec });
    }

    return { types, render };
})();
