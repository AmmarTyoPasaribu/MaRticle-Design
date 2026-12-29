/**
 * Built-in presets. Each one is a whole scene: a background plus one or more
 * layers. A layer only lists what differs from Marticle.DEFAULTS.
 * Text pairs are [English, Indonesian].
 */
const at = (x, y) => [{ x, y }];
const range = (min, max) => ({ min, max });

const PRESET_GROUPS = [
    ['all', ['All', 'Semua']],
    ['nature', ['Nature', 'Alam']],
    ['energy', ['Fire & energy', 'Api & energi']],
    ['magic', ['Magic', 'Magis']],
    ['party', ['Celebration', 'Perayaan']],
    ['mine', ['Mine', 'Milik saya']]
];

const PRESETS = [
    {
        id: 'campfire', group: 'energy', name: ['Campfire', 'Api unggun'],
        use: ['Torches, hearths and warm hero sections', 'Obor, perapian, dan hero section bernuansa hangat'],
        background: '#0d0b0c',
        layers: [
            { name: 'Smoke', config: { emissionRate: 14, lifetime: range(2.5, 4.5), speed: range(30, 70), spread: 24, gravityX: 8, gravityY: -14, turbulence: 2, sizeStart: 40, sizeEnd: 100, sizeVariation: 0.3, colorStart: '#5b5150', colorMid: '#3a3638', colorEnd: '#1c1b1e', opacityStart: 0.22, fadeIn: 0.3, blendMode: 'normal', emitterShape: 'line', emitterSize: 30, emitters: at(0.5, 0.56) } },
            { name: 'Flames', config: { emissionRate: 170, lifetime: range(0.5, 1.7), speed: range(90, 250), spread: 14, gravityY: -90, turbulence: 6, pull: 45, sizeStart: 66, sizeEnd: 10, sizeVariation: 0.4, colorStart: '#ff9a35', colorMid: '#f2500f', colorEnd: '#7d120e', opacityStart: 0.42, fadeIn: 0.18, emitterShape: 'circle', emitterSize: 36, emitters: at(0.5, 0.78) } },
            { name: 'Embers', config: { emissionRate: 26, lifetime: range(1.5, 3.4), speed: range(80, 220), spread: 50, gravityY: -40, drag: 0.5, turbulence: 14, sizeStart: 5, sizeEnd: 1, sizeVariation: 0.5, colorStart: '#ffe2a0', colorMid: '#ff9a3c', colorEnd: '#ff3d14', emitterShape: 'line', emitterSize: 60, emitters: at(0.5, 0.75) } }
        ]
    },
    {
        id: 'fireworks', group: 'party', name: ['Fireworks', 'Kembang api'], still: 0.55,
        use: ['New year pages, launch moments, win screens', 'Halaman tahun baru, momen peluncuran, layar menang'],
        background: '#070b18',
        layers: [
            { name: 'Shells', config: { emissionRate: 0, burstCount: 190, burstInterval: 0.7, lifetime: range(1, 2), speed: range(90, 520), spread: 360, gravityY: 110, drag: 1.5, particleShape: 'streak', sizeStart: 6.5, sizeEnd: 1.5, sizeVariation: 0.3, colorRandom: true, emitterShape: 'rectangle', emitterSize: 280, emitters: at(0.5, 0.38) } },
            { name: 'Glitter', config: { emissionRate: 0, burstCount: 80, burstInterval: 1.4, lifetime: range(1, 2.6), speed: range(60, 420), spread: 360, gravityY: 70, drag: 1.6, particleShape: 'spark', sizeStart: 20, sizeEnd: 3, sizeVariation: 0.6, spin: 2, colorStart: '#fff6d8', colorMid: '#ffd889', colorEnd: '#ff9d5c', emitterShape: 'rectangle', emitterSize: 260, emitters: at(0.5, 0.4) } }
        ]
    },
    {
        id: 'rain', group: 'nature', name: ['Rain', 'Hujan'],
        use: ['Weather apps, moody backgrounds', 'Aplikasi cuaca, latar suasana sendu'],
        background: '#0e1a24',
        layers: [
            { name: 'Far rain', config: { emissionRate: 260, lifetime: range(1.4, 2), speed: range(430, 560), direction: 98, spread: 2, particleShape: 'streak', sizeStart: 2, sizeEnd: 2, colorStart: '#6d93b0', colorMid: '#6d93b0', colorEnd: '#547a98', opacityStart: 0.45, opacityEnd: 0.3, blendMode: 'normal', emitterShape: 'width', emitters: at(0.5, 0) } },
            { name: 'Near rain', config: { emissionRate: 130, lifetime: range(0.9, 1.3), speed: range(820, 1000), direction: 98, spread: 2, particleShape: 'streak', sizeStart: 3.4, sizeEnd: 3.4, colorStart: '#bfe0f5', colorMid: '#a5cfea', colorEnd: '#8bbbdc', opacityStart: 0.7, opacityEnd: 0.5, blendMode: 'normal', emitterShape: 'width', emitters: at(0.5, 0) } }
        ]
    },
    {
        id: 'snow', group: 'nature', name: ['Snow', 'Salju'],
        use: ['Winter campaigns, holiday headers', 'Kampanye musim dingin, header liburan'],
        background: '#16263a',
        layers: [
            { name: 'Far flakes', config: { emissionRate: 42, lifetime: range(8, 10), speed: range(60, 90), direction: 90, spread: 24, turbulence: 1.2, sizeStart: 5, sizeEnd: 5, sizeVariation: 0.5, colorStart: '#dbe8f7', colorMid: '#c9dbf0', colorEnd: '#b5cbe6', opacityStart: 0.7, opacityEnd: 0.3, blendMode: 'normal', emitterShape: 'width', emitters: at(0.5, 0) } },
            { name: 'Near flakes', config: { emissionRate: 13, lifetime: range(6, 9), speed: range(95, 150), direction: 94, spread: 24, turbulence: 2, sizeStart: 16, sizeEnd: 16, sizeVariation: 0.5, colorStart: '#ffffff', colorMid: '#f4f8ff', colorEnd: '#e4eefb', opacityStart: 0.9, opacityEnd: 0.5, blendMode: 'normal', emitterShape: 'width', emitters: at(0.5, 0) } }
        ]
    },
    {
        id: 'galaxy', group: 'magic', name: ['Galaxy', 'Galaksi'],
        use: ['Space scenes, loading screens', 'Adegan luar angkasa, layar loading'],
        background: '#070812',
        layers: [
            { name: 'Dust', config: { emissionRate: 26, lifetime: range(4, 7), speed: range(4, 26), spread: 360, swirl: 26, sizeStart: 60, sizeEnd: 90, colorStart: '#5b6bff', colorMid: '#a04fd6', colorEnd: '#3b1c6e', opacityStart: 0.16, fadeIn: 0.3, emitterShape: 'circle', emitterSize: 120 } },
            { name: 'Stars', config: { emissionRate: 190, lifetime: range(4, 8), speed: range(8, 46), spread: 360, swirl: 34, sizeStart: 5, sizeEnd: 2.5, sizeVariation: 0.7, colorStart: '#fff1d6', colorMid: '#c3a6ff', colorEnd: '#5f7dff', fadeIn: 0.15, emitterShape: 'circle', emitterSize: 40 } }
        ]
    },
    {
        id: 'confetti', group: 'party', name: ['Confetti', 'Konfeti'],
        use: ['Success states, checkout, birthdays', 'Status berhasil, checkout, ulang tahun'],
        background: '#17213a',
        layers: [
            { name: 'Confetti', config: { emissionRate: 70, lifetime: range(5, 8), speed: range(60, 150), direction: 90, spread: 70, gravityY: 42, drag: 0.5, turbulence: 4, particleShape: 'square', sizeStart: 14, sizeEnd: 14, sizeVariation: 0.4, spin: 5, colorRandom: true, opacityEnd: 0.9, blendMode: 'normal', emitterShape: 'width', emitters: at(0.5, 0) } }
        ]
    },
    {
        id: 'sakura', group: 'nature', name: ['Sakura', 'Sakura'],
        use: ['Spring themes, calm landing pages', 'Tema musim semi, landing page yang tenang'],
        background: '#2a2036',
        layers: [
            { name: 'Petals', config: { emissionRate: 20, lifetime: range(7, 10), speed: range(75, 140), direction: 78, spread: 34, gravityX: 4, turbulence: 3, particleShape: 'petal', sizeStart: 19, sizeEnd: 17, sizeVariation: 0.4, spin: 2, colorStart: '#ffd7e4', colorMid: '#ffb6cf', colorEnd: '#f590b5', opacityStart: 0.95, opacityEnd: 0.6, blendMode: 'normal', emitterShape: 'width', emitters: at(0.5, 0) } }
        ]
    },
    {
        id: 'portal', group: 'magic', name: ['Portal', 'Portal'],
        use: ['Game teleports, reveal moments', 'Teleport game, momen reveal'],
        background: '#06120f',
        layers: [
            { name: 'Rim', config: { emissionRate: 330, lifetime: range(0.7, 1.7), speed: range(0, 24), spread: 360, swirl: 150, pull: 60, sizeStart: 13, sizeEnd: 2, sizeVariation: 0.5, colorStart: '#e6ffd0', colorMid: '#4be3a4', colorEnd: '#0c6b74', opacityStart: 0.85, fadeIn: 0.1, emitterShape: 'ring', emitterSize: 125 } },
            { name: 'Sparks', config: { emissionRate: 50, lifetime: range(0.6, 1.4), speed: range(60, 160), spread: 360, swirl: 110, particleShape: 'streak', sizeStart: 2.5, sizeEnd: 0.5, colorStart: '#ffffff', colorMid: '#a7ffd9', colorEnd: '#2fbf9b', emitterShape: 'ring', emitterSize: 128 } }
        ]
    },
    {
        id: 'explosion', group: 'energy', name: ['Explosion', 'Ledakan'], still: 0.35,
        use: ['Game hits, impact frames, sprite sheets', 'Efek kena di game, frame benturan, sprite sheet'],
        background: '#0f0c10',
        layers: [
            { name: 'Smoke', config: { emissionRate: 0, burstCount: 40, burstInterval: 2, lifetime: range(0.9, 1.8), speed: range(30, 190), spread: 360, drag: 2, sizeStart: 60, sizeEnd: 100, sizeVariation: 0.4, colorStart: '#6b4a3c', colorMid: '#3a3032', colorEnd: '#1d1a1e', opacityStart: 0.45, blendMode: 'normal' } },
            { name: 'Blast', config: { emissionRate: 0, burstCount: 120, burstInterval: 2, lifetime: range(0.3, 0.9), speed: range(40, 420), spread: 360, drag: 3, sizeStart: 60, sizeEnd: 6, sizeVariation: 0.5, colorStart: '#ffdf9a', colorMid: '#ff7a26', colorEnd: '#a11b10', opacityStart: 0.6 } },
            { name: 'Shrapnel', config: { emissionRate: 0, burstCount: 90, burstInterval: 2, lifetime: range(0.5, 1.5), speed: range(200, 760), spread: 360, gravityY: 260, drag: 1.2, particleShape: 'streak', sizeStart: 3.5, sizeEnd: 1, colorStart: '#fff2cc', colorMid: '#ffb04a', colorEnd: '#ff4a1a' } }
        ]
    },
    {
        id: 'sparks', group: 'energy', name: ['Welding sparks', 'Percikan las'],
        use: ['Industrial visuals, machine impacts', 'Visual industri, benturan mesin'],
        background: '#0e1216',
        layers: [
            { name: 'Core', config: { emissionRate: 60, lifetime: range(0.08, 0.25), speed: range(0, 30), spread: 360, sizeStart: 70, sizeEnd: 20, colorStart: '#ffffff', colorMid: '#cfe6ff', colorEnd: '#6aa9ff', opacityStart: 0.5, emitters: at(0.36, 0.56) } },
            { name: 'Sparks', config: { emissionRate: 230, lifetime: range(0.4, 1.4), speed: range(180, 720), direction: 318, spread: 62, gravityY: 500, drag: 0.6, particleShape: 'streak', sizeStart: 4.5, sizeEnd: 1.5, sizeVariation: 0.4, colorStart: '#fffbe8', colorMid: '#ffc95c', colorEnd: '#ff6a1f', emitters: at(0.36, 0.56) } }
        ]
    },
    {
        id: 'fireflies', group: 'nature', name: ['Fireflies', 'Kunang-kunang'],
        use: ['Forest scenes, ambient night backgrounds', 'Suasana hutan, latar malam yang tenang'],
        background: '#0c1a14',
        layers: [
            { name: 'Fireflies', config: { emissionRate: 13, lifetime: range(3, 7), speed: range(8, 30), spread: 360, turbulence: 6, drag: 0.4, sizeStart: 28, sizeEnd: 22, sizeVariation: 0.6, colorStart: '#f3ff9c', colorMid: '#c9f05a', colorEnd: '#6fae2e', fadeIn: 0.35, sizePulse: 0.35, pulseSpeed: 0.5, emitterShape: 'screen' } }
        ]
    },
    {
        id: 'bubbles', group: 'nature', name: ['Bubbles', 'Gelembung'],
        use: ['Underwater scenes, soda, kids apps', 'Adegan bawah air, soda, aplikasi anak'],
        background: '#0a3346',
        layers: [
            { name: 'Bubbles', config: { emissionRate: 15, lifetime: range(5, 9), speed: range(40, 90), spread: 14, gravityY: -12, turbulence: 2.5, drag: 0.1, particleShape: 'ring', sizeStart: 14, sizeEnd: 40, sizeVariation: 0.7, colorStart: '#c9f4ff', colorMid: '#9be4f6', colorEnd: '#6fcfe8', opacityStart: 0.85, opacityEnd: 0.35, blendMode: 'normal', emitterShape: 'width', emitters: at(0.5, 1) } }
        ]
    },
    {
        id: 'aurora', group: 'magic', name: ['Aurora', 'Aurora'],
        use: ['Soft animated backgrounds behind text', 'Latar animasi lembut di belakang teks'],
        background: '#07131c',
        layers: [
            { name: 'Curtain', config: { emissionRate: 70, lifetime: range(3, 6), speed: range(15, 75), spread: 20, turbulence: 3, sizeStart: 90, sizeEnd: 100, sizeVariation: 0.3, colorStart: '#2ee6a0', colorMid: '#2ba7c4', colorEnd: '#7a48d8', opacityStart: 0.22, fadeIn: 0.35, emitterShape: 'width', emitters: at(0.5, 0.6) } },
            { name: 'Stars', config: { emissionRate: 12, lifetime: range(3, 7), speed: range(0, 2), spread: 360, sizeStart: 3.5, sizeEnd: 3, sizeVariation: 0.6, colorStart: '#ffffff', colorMid: '#dff6ff', colorEnd: '#b9dcec', opacityStart: 0.8, fadeIn: 0.4, emitterShape: 'screen' } }
        ]
    },
    {
        id: 'nebula', group: 'magic', name: ['Nebula', 'Nebula'],
        use: ['Album art, dreamy backdrops', 'Sampul album, latar bernuansa mimpi'],
        background: '#0b0714',
        layers: [
            { name: 'Gas', config: { emissionRate: 24, lifetime: range(4, 8), speed: range(4, 22), spread: 360, turbulence: 1.5, swirl: 8, sizeStart: 70, sizeEnd: 100, sizeVariation: 0.3, colorStart: '#ff6f91', colorMid: '#b04fd0', colorEnd: '#2f3fa8', opacityStart: 0.24, fadeIn: 0.35, emitterShape: 'circle', emitterSize: 170 } },
            { name: 'Stars', config: { emissionRate: 14, lifetime: range(3, 7), speed: range(0, 4), spread: 360, particleShape: 'spark', sizeStart: 9, sizeEnd: 5, sizeVariation: 0.8, colorStart: '#ffffff', colorMid: '#ffe3ef', colorEnd: '#cdbcff', fadeIn: 0.4, emitterShape: 'screen' } }
        ]
    },
    {
        id: 'meteor', group: 'energy', name: ['Meteor shower', 'Hujan meteor'],
        use: ['Night skies, dramatic headers', 'Langit malam, header dramatis'],
        background: '#0a1024',
        layers: [
            { name: 'Meteors', config: { emissionRate: 6, lifetime: range(0.9, 1.8), speed: range(520, 900), direction: 142, spread: 4, particleShape: 'streak', sizeStart: 11, sizeEnd: 3, sizeVariation: 0.5, colorStart: '#ffffff', colorMid: '#ffd59a', colorEnd: '#ff7a3a', fadeIn: 0.12, emitterShape: 'width', emitters: at(0.5, 0.02) } },
            { name: 'Stars', config: { emissionRate: 26, lifetime: range(3, 8), speed: range(0, 2), spread: 360, sizeStart: 6, sizeEnd: 5, sizeVariation: 0.7, colorStart: '#dfe8ff', colorMid: '#c6d4ff', colorEnd: '#9fb2ef', opacityStart: 0.8, fadeIn: 0.4, emitterShape: 'screen' } }
        ]
    },
    {
        id: 'waterfall', group: 'nature', name: ['Waterfall', 'Air terjun'],
        use: ['Water features, game environments', 'Fitur air, lingkungan game'],
        background: '#0c2430',
        layers: [
            { name: 'Water', config: { emissionRate: 420, lifetime: range(0.8, 1.25), speed: range(60, 130), direction: 90, spread: 8, gravityY: 420, particleShape: 'streak', sizeStart: 5, sizeEnd: 4, sizeVariation: 0.5, colorStart: '#d9f6ff', colorMid: '#82cfe9', colorEnd: '#4aa3c9', opacityStart: 0.55, opacityEnd: 0.35, blendMode: 'normal', emitterShape: 'line', emitterSize: 95, emitters: at(0.5, 0.12) } },
            { name: 'Mist', config: { emissionRate: 36, lifetime: range(1, 2.2), speed: range(20, 100), spread: 170, gravityY: -8, sizeStart: 34, sizeEnd: 90, colorStart: '#d9f6ff', colorMid: '#a9ddec', colorEnd: '#6fb5cc', opacityStart: 0.2, fadeIn: 0.2, blendMode: 'normal', emitterShape: 'line', emitterSize: 115, emitters: at(0.5, 0.86) } }
        ]
    },
    {
        id: 'smoke', group: 'nature', name: ['Smoke', 'Asap'],
        use: ['Chimneys, incense, coffee steam', 'Cerobong, dupa, uap kopi'],
        background: '#1b1f22',
        layers: [
            { name: 'Smoke', config: { emissionRate: 34, lifetime: range(3, 5.5), speed: range(50, 100), spread: 16, gravityX: 10, gravityY: -8, turbulence: 2.6, drag: 0.2, sizeStart: 16, sizeEnd: 100, sizeVariation: 0.3, colorStart: '#d6d8d8', colorMid: '#9aa0a2', colorEnd: '#5c6366', opacityStart: 0.3, fadeIn: 0.12, blendMode: 'normal', emitters: at(0.5, 0.88) } }
        ]
    },
    {
        id: 'cursor', group: 'magic', name: ['Cursor trail', 'Jejak kursor'],
        use: ['Move the mouse over the canvas. Made for websites', 'Gerakkan mouse di atas kanvas. Dibuat untuk website'],
        background: '#101a2c',
        layers: [
            { name: 'Trail', config: { emissionRate: 110, lifetime: range(0.5, 1.4), speed: range(10, 70), spread: 360, gravityY: 70, particleShape: 'spark', sizeStart: 20, sizeEnd: 1, sizeVariation: 0.7, spin: 2, colorStart: '#fff7d6', colorMid: '#ffd06b', colorEnd: '#ff7f8a', pointer: 'trailonly' } },
            { name: 'Glow', config: { emissionRate: 60, lifetime: range(0.3, 0.8), speed: range(0, 20), spread: 360, sizeStart: 42, sizeEnd: 6, colorStart: '#ffb86b', colorMid: '#ff7f8a', colorEnd: '#7a4fd0', opacityStart: 0.3, pointer: 'trailonly' } }
        ]
    },
    {
        id: 'sparkle', group: 'magic', name: ['Sparkle', 'Kilau'],
        use: ['Rewards, highlights, product shine', 'Hadiah, sorotan, kilau produk'],
        background: '#1c1830',
        layers: [
            { name: 'Sparkle', config: { emissionRate: 58, lifetime: range(0.6, 1.8), speed: range(4, 24), spread: 360, particleShape: 'spark', sizeStart: 44, sizeEnd: 2, sizeVariation: 0.8, colorStart: '#ffffff', colorMid: '#ffe49a', colorEnd: '#ffb14a', fadeIn: 0.25, emitterShape: 'circle', emitterSize: 170 } }
        ]
    },
    {
        id: 'electric', group: 'energy', name: ['Electric', 'Listrik'],
        use: ['Charged buttons, sci-fi weapons', 'Tombol berenergi, senjata sci-fi'],
        background: '#080f1f',
        layers: [
            { name: 'Core', config: { emissionRate: 70, lifetime: range(0.15, 0.4), speed: range(0, 40), spread: 360, sizeStart: 90, sizeEnd: 30, colorStart: '#d7f1ff', colorMid: '#58a9ff', colorEnd: '#2b3fd6', opacityStart: 0.3 } },
            { name: 'Arcs', config: { emissionRate: 280, lifetime: range(0.15, 0.55), speed: range(300, 1000), spread: 360, drag: 2.6, turbulence: 20, particleShape: 'streak', sizeStart: 6, sizeEnd: 1, colorStart: '#ffffff', colorMid: '#8fd0ff', colorEnd: '#3f63ff' } }
        ]
    },
    {
        id: 'lava', group: 'energy', name: ['Lava', 'Lava'],
        use: ['Volcano levels, heavy metal posters', 'Level gunung api, poster musik keras'],
        background: '#170a08',
        layers: [
            { name: 'Glow', config: { emissionRate: 26, lifetime: range(1.5, 3), speed: range(10, 40), spread: 60, sizeStart: 80, sizeEnd: 50, colorStart: '#ff6a1f', colorMid: '#c42a10', colorEnd: '#4a0a08', opacityStart: 0.3, fadeIn: 0.3, emitterShape: 'line', emitterSize: 150, emitters: at(0.5, 0.86) } },
            { name: 'Splatter', config: { emissionRate: 70, lifetime: range(1, 2.2), speed: range(180, 480), spread: 44, gravityY: 420, sizeStart: 24, sizeEnd: 8, sizeVariation: 0.6, colorStart: '#ffd27a', colorMid: '#ff5a1a', colorEnd: '#7a120c', opacityEnd: 0.4, emitterShape: 'line', emitterSize: 50, emitters: at(0.5, 0.86) } }
        ]
    },
    {
        id: 'warp', group: 'magic', name: ['Warp speed', 'Kecepatan warp'],
        use: ['Sci-fi transitions, launch countdowns', 'Transisi sci-fi, hitung mundur peluncuran'],
        background: '#05070f',
        layers: [
            { name: 'Stars', config: { emissionRate: 170, lifetime: range(1, 2), speed: range(30, 160), spread: 360, pull: -420, particleShape: 'streak', sizeStart: 0.8, sizeEnd: 6, colorStart: '#8fa8ff', colorMid: '#d5e3ff', colorEnd: '#ffffff', opacityEnd: 0.9, fadeIn: 0.25, emitterSize: 10 } }
        ]
    },
    {
        id: 'matrix', group: 'magic', name: ['Digital rain', 'Hujan digital'],
        use: ['Terminal themes, tech intros', 'Tema terminal, intro teknologi'],
        background: '#04110a',
        layers: [
            { name: 'Code', config: { emissionRate: 95, lifetime: range(2, 3.6), speed: range(150, 340), direction: 90, spread: 0, particleShape: 'streak', sizeStart: 5, sizeEnd: 4, colorStart: '#d8ffe2', colorMid: '#3fe07a', colorEnd: '#0c5a30', opacityEnd: 0.1, emitterShape: 'width', emitters: at(0.5, 0) } }
        ]
    },
    {
        id: 'hearts', group: 'party', name: ['Hearts', 'Hati'],
        use: ['Like buttons, live streams, Valentine', 'Tombol suka, live streaming, Valentine'],
        background: '#34152a',
        layers: [
            { name: 'Hearts', config: { emissionRate: 14, lifetime: range(3, 5.5), speed: range(70, 130), spread: 26, turbulence: 3.5, drag: 0.1, particleShape: 'heart', sizeStart: 14, sizeEnd: 34, sizeVariation: 0.5, colorStart: '#ff9db4', colorMid: '#ff5c86', colorEnd: '#d42a68', opacityStart: 0.95, fadeIn: 0.1, blendMode: 'normal', emitterShape: 'line', emitterSize: 170, emitters: at(0.5, 0.95) } }
        ]
    },
    {
        id: 'leaves', group: 'nature', name: ['Autumn leaves', 'Daun gugur'],
        use: ['Shows the emoji shape: swap 🍂 for anything', 'Contoh bentuk emoji: ganti 🍂 dengan apa saja'],
        background: '#2b211c',
        layers: [
            { name: 'Leaves', config: { emissionRate: 9, lifetime: range(7, 10), speed: range(75, 135), direction: 84, spread: 40, turbulence: 4, particleShape: 'emoji', glyph: '🍂', sizeStart: 30, sizeEnd: 28, sizeVariation: 0.4, spin: 1.6, opacityEnd: 0.8, blendMode: 'normal', emitterShape: 'width', emitters: at(0.5, 0) } }
        ]
    },
    {
        id: 'cannon', group: 'party', name: ['Party cannons', 'Meriam konfeti'], still: 0.9,
        use: ['One-off success bursts from both corners', 'Ledakan sukses sekali tembak dari dua sudut'],
        background: '#122a35',
        layers: [
            { name: 'Left cannon', config: { emissionRate: 0, burstCount: 80, burstInterval: 2.4, lifetime: range(2, 3.6), speed: range(300, 860), direction: 305, spread: 36, gravityY: 330, drag: 1.1, turbulence: 5, particleShape: 'square', sizeStart: 14, sizeEnd: 12, sizeVariation: 0.4, spin: 6, colorRandom: true, opacityEnd: 0.6, blendMode: 'normal', emitterShape: 'ring', emitterSize: 4, emitters: at(0.05, 0.95) } },
            { name: 'Right cannon', config: { emissionRate: 0, burstCount: 80, burstInterval: 2.4, lifetime: range(2, 3.6), speed: range(300, 860), direction: 235, spread: 36, gravityY: 330, drag: 1.1, turbulence: 5, particleShape: 'square', sizeStart: 14, sizeEnd: 12, sizeVariation: 0.4, spin: 6, colorRandom: true, opacityEnd: 0.6, blendMode: 'normal', emitterShape: 'ring', emitterSize: 4, emitters: at(0.95, 0.95) } }
        ]
    }
];

/**
 * A new effect that still holds together: it borrows the layers of a preset,
 * varies their motion, and paints them all from one family of hues.
 */
function randomScene(name) {
    const pick = list => list[Math.floor(Math.random() * list.length)];
    const preset = pick(PRESETS.filter(p => !['cursor', 'leaves'].includes(p.id)));
    const hue = Math.random() * 360, turn = pick([25, 45, 70, -45]);
    const hsl = (h, s, l) => Marticle.rgbToHex(Marticle.hslToRgb((h + 720) % 360, s, l));
    const swirl = Math.random() < 0.3 ? Math.round((Math.random() * 2 - 1) * 60) : 0;
    const shape = Math.random() < 0.5 ? pick(['spark', 'star', 'ring', 'petal', 'disc', 'triangle']) : null;

    const layers = preset.layers.map((l, i) => {
        const c = Marticle.normalizeConfig(l.config);
        for (const key of ['emissionRate', 'sizeStart', 'sizeEnd', 'turbulence', 'spread', 'gravityY', 'emitterSize']) {
            const [min, max] = Marticle.LIMITS[key], step = key === 'turbulence' ? 10 : key.startsWith('size') ? 2 : 1;
            const v = c[key] * (0.65 + Math.random() * 0.8);
            c[key] = Math.round(Math.min(max, Math.max(min, v)) * step) / step;
        }
        if (swirl && c.emitterShape !== 'width' && c.emitterShape !== 'screen') c.swirl = swirl;
        // Big soft layers stay soft; only small solid ones take a new shape.
        if (shape && c.particleShape !== 'streak' && c.sizeStart <= 30) {
            c.particleShape = shape;
            c.sizeStart = Math.max(c.sizeStart, 10);
        }
        const h = hue + i * turn;
        c.colorStart = hsl(h, 1, 0.8);
        c.colorMid = hsl(h + turn / 2, 0.85, 0.58);
        c.colorEnd = hsl(h + turn, 0.75, 0.36);
        return { name: l.name, config: c };
    });
    return Marticle.normalizeScene({ name, background: hsl(hue + turn, 0.4, 0.07), layers });
}

/** Presets the user saved in this browser. Reads version 1 entries too. */
const SavedPresets = {
    KEY: 'particle-designer-custom-presets',
    all() {
        let raw;
        try { raw = JSON.parse(localStorage.getItem(this.KEY)) || {}; } catch { return []; }
        return Object.keys(raw).flatMap(name => {
            try { return [{ name, scene: Object.assign(Marticle.normalizeScene(raw[name].scene || raw[name].config), { name }) }]; }
            catch { return []; }
        });
    },
    _write(change) {
        try {
            const raw = JSON.parse(localStorage.getItem(this.KEY)) || {};
            change(raw);
            localStorage.setItem(this.KEY, JSON.stringify(raw));
            return true;
        } catch { return false; }
    },
    save(name, scene) { return this._write(raw => { raw[name] = { name, scene, timestamp: Date.now() }; }); },
    remove(name) { return this._write(raw => { delete raw[name]; }); }
};

if (typeof module !== 'undefined' && module.exports) module.exports = { PRESETS };
