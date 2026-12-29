/**
 * All interface text and the description of every control.
 * Pairs are [English, Indonesian].
 */
let LANG = 0;
const tr = pair => Array.isArray(pair) ? pair[LANG] : pair;
const t = (key, vars) => tr(TEXT[key]).replace(/\{(\w+)\}/g, (_, k) => vars[k]);

const TEXT = {
    sceneName: ['Effect name', 'Nama efek'],
    undo: ['Undo (Ctrl+Z)', 'Urungkan (Ctrl+Z)'],
    redo: ['Redo (Ctrl+Y)', 'Ulangi (Ctrl+Y)'],
    language: ['Ganti ke Bahasa Indonesia', 'Switch to English'],
    help: ['How it works (?)', 'Cara kerja (?)'],
    share: ['Copy link', 'Salin tautan'],
    export: ['Export', 'Ekspor'],
    close: ['Close', 'Tutup'],
    cancel: ['Cancel', 'Batal'],

    libTitle: ['Pick a starting effect', 'Pilih efek awal'],
    libHint: ['Click to open one. Use + to stack it on top of the current effect.', 'Klik untuk membuka. Pakai + untuk menumpuknya di atas efek sekarang.'],
    libExplain: ['Point at an effect to see what it suits.', 'Arahkan kursor ke efek untuk melihat kegunaannya.'],
    goodFor: ['Good for', 'Cocok untuk'],
    savedOn: ['Saved in this browser.', 'Tersimpan di browser ini.'],
    noSaved: ['Nothing saved yet. Build an effect, then press Save.', 'Belum ada yang disimpan. Buat efek, lalu tekan Simpan.'],
    random: ['Surprise', 'Acak'],
    save: ['Save', 'Simpan'],
    open: ['Open file', 'Buka file'],
    addLayerFrom: ['Add {name} as a layer', 'Tambahkan {name} sebagai layer'],
    removeSaved: ['Delete {name}', 'Hapus {name}'],

    stage: ['Live preview', 'Pratinjau langsung'],
    particles: ['particles', 'partikel'],
    atLimit: ['A layer reached its limit of {n} particles. Lower the amount or the lifetime.', 'Satu layer mencapai batas {n} partikel. Kurangi jumlah atau umurnya.'],
    play: ['Play (Space)', 'Putar (Spasi)'],
    pause: ['Pause (Space)', 'Jeda (Spasi)'],
    restart: ['Restart (R)', 'Mulai ulang (R)'],
    burst: ['Burst', 'Semburan'],
    burstTip: ['Emit 200 particles at once from the selected layer (B)', 'Keluarkan 200 partikel sekaligus dari layer terpilih (B)'],
    speed: ['Speed', 'Kecepatan'],
    background: ['Background', 'Latar'],
    guides: ['Show emitter guides (G)', 'Tampilkan panduan emitter (G)'],
    fullscreen: ['Preview only (F)', 'Hanya pratinjau (F)'],
    dropHere: ['Drop a MaRticle .json file to open it', 'Lepas file .json MaRticle untuk membukanya'],
    handle: ['Emitter {n}. Drag, or use the arrow keys. Delete removes it.', 'Emitter {n}. Seret, atau pakai tombol panah. Delete untuk menghapus.'],

    tabLibrary: ['1. Effects', '1. Efek'],
    tabInspector: ['2. Adjust', '2. Atur'],
    insTitle: ['Adjust it', 'Atur efeknya'],
    insHint: ['Controls change the selected layer, live on the canvas.', 'Kontrol mengubah layer terpilih, langsung terlihat di kanvas.'],
    insExplain: ['Point at any control to read what it does.', 'Arahkan kursor ke kontrol mana pun untuk membaca fungsinya.'],
    layers: ['Layers', 'Layer'],
    layerUp: ['Bring forward', 'Majukan'],
    layerDown: ['Send backward', 'Mundurkan'],
    layerCopy: ['Duplicate layer', 'Duplikat layer'],
    layerDelete: ['Delete layer', 'Hapus layer'],
    layerAdd: ['New layer', 'Layer baru'],
    layerName: ['Layer name', 'Nama layer'],
    show: ['Show layer', 'Tampilkan layer'],
    hide: ['Hide layer', 'Sembunyikan layer'],
    born: ['Born', 'Lahir'],
    lifeCaption: ['one particle over its life', 'satu partikel sepanjang umurnya'],
    gone: ['Gone', 'Hilang'],

    helpTitle: ['Design a particle effect, then take it anywhere', 'Rancang efek partikel, lalu pakai di mana saja'],
    helpLead: ['Fire, snow, confetti, sparks: thousands of small moving images that together look alive. You steer them, MaRticle turns them into files.', 'Api, salju, konfeti, percikan: ribuan gambar kecil bergerak yang bersama-sama tampak hidup. Kamu yang mengatur, MaRticle mengubahnya menjadi file.'],
    flow1: ['Pick a starting effect', 'Pilih efek awal'],
    flow1Text: ['Choose one of the ready-made effects on the left, let Surprise invent one, or open a file you exported earlier.', 'Pilih efek siap pakai di sebelah kiri, biarkan Acak membuatkannya, atau buka file yang pernah kamu ekspor.'],
    flow2: ['Adjust it', 'Atur efeknya'],
    flow2Text: ['Change shape, colour, amount and movement on the right. Drag the ring on the canvas to move where particles come from.', 'Ubah bentuk, warna, jumlah, dan gerakan di sebelah kanan. Seret cincin di kanvas untuk memindahkan asal partikel.'],
    flow3: ['Export', 'Ekspor'],
    flow3Text: ['Get a web page, a script for your site, a video, a PNG or a sprite sheet for games. Everything runs in your browser and nothing is uploaded.', 'Dapatkan halaman web, skrip untuk situsmu, video, PNG, atau sprite sheet untuk game. Semua berjalan di browser, tidak ada yang diunggah.'],
    shortcuts: ['Keyboard shortcuts', 'Pintasan keyboard'],
    start: ['Start designing', 'Mulai merancang'],

    saveTitle: ['Save to Mine', 'Simpan ke Milik saya'],
    saveText: ['Keeps this effect in this browser. An effect with the same name is replaced.', 'Menyimpan efek ini di browser ini. Efek dengan nama yang sama akan diganti.'],
    saveName: ['Name', 'Nama'],
    saveConfirm: ['Save', 'Simpan'],

    exportTitle: ['Export', 'Ekspor'],
    forWeb: ['For websites', 'Untuk website'],
    forMedia: ['For video, design and games', 'Untuk video, desain, dan game'],
    forLater: ['To keep editing', 'Untuk diedit lagi'],
    inputLabel: ['From', 'Dari'],
    outputLabel: ['You get', 'Kamu dapat'],
    layerCount: ['{n} layers', '{n} layer'],
    layerOne: ['1 layer', '1 layer'],
    download: ['Download', 'Unduh'],
    copyCode: ['Copy code', 'Salin kode'],
    copyLink: ['Copy link', 'Salin tautan'],
    render: ['Render video', 'Render video'],
    rendering: ['Rendering {p}%', 'Merender {p}%'],
    fps: ['Frames per second', 'Frame per detik'],
    noVideo: ['This browser cannot encode video. Use a current Chrome, Edge or Safari.', 'Browser ini tidak bisa membuat video. Pakai Chrome, Edge, atau Safari terbaru.'],
    transparent: ['Transparent background', 'Latar transparan'],
    loop: ['Seamless loop', 'Loop mulus'],
    size: ['Size', 'Ukuran'],
    length: ['Length', 'Durasi'],
    format: ['Format', 'Format'],
    frames: ['Frames', 'Jumlah frame'],
    frameSize: ['Frame size', 'Ukuran frame'],
    seconds: ['{n} s', '{n} dtk'],
    likePreview: ['Same as preview', 'Sama dengan pratinjau'],
    building: ['Rendering…', 'Merender…'],

    tCopied: ['Copied to clipboard', 'Tersalin ke clipboard'],
    tCopyFail: ['The browser blocked copying. Use Download instead.', 'Browser memblokir penyalinan. Pakai Unduh.'],
    tLinkFail: ['The browser blocked copying. Open Export, then Share link, and copy it there.', 'Browser memblokir penyalinan. Buka Ekspor, lalu Tautan, dan salin dari sana.'],
    tLink: ['Link copied. It contains the whole effect.', 'Tautan tersalin. Isinya seluruh efek ini.'],
    tSaved: ['Saved {name}', '{name} disimpan'],
    tSaveFail: ['Could not save: browser storage is full or blocked.', 'Gagal menyimpan: penyimpanan browser penuh atau diblokir.'],
    tDeleted: ['Deleted {name}', '{name} dihapus'],
    tOpened: ['Opened {name}', '{name} dibuka'],
    tBadFile: ['That file is not a MaRticle effect. Choose a .json exported from here.', 'File itu bukan efek MaRticle. Pilih .json hasil ekspor dari sini.'],
    tBadLink: ['That link is incomplete, so your last effect was opened instead.', 'Tautan itu tidak lengkap, jadi efek terakhirmu yang dibuka.'],
    tMaxLayers: ['An effect can have up to {n} layers.', 'Satu efek maksimal {n} layer.'],
    tDone: ['Downloaded {name}', '{name} diunduh'],
    tVideoFail: ['Rendering failed. Try another format or a smaller size.', 'Render gagal. Coba format lain atau ukuran lebih kecil.'],
    tRandom: ['Here is a new one', 'Ini efek barunya'],
    surpriseName: ['Surprise', 'Efek acak'],
    undoShort: ['Undo', 'Urungkan'],
    newLayer: ['Layer {n}', 'Layer {n}']
};

const KEYS = [
    ['Space', ['Play or pause', 'Putar atau jeda']], ['R', ['Restart', 'Mulai ulang']],
    ['B', ['Burst of 200 particles', 'Semburan 200 partikel']], ['F', ['Preview only, Esc to return', 'Hanya pratinjau, Esc untuk kembali']],
    ['G', ['Show or hide emitter guides', 'Tampilkan atau sembunyikan panduan']], ['Ctrl+Z / Ctrl+Y', ['Undo or redo', 'Urungkan atau ulangi']],
    ['Ctrl+E', ['Export', 'Ekspor']], ['2× click', ['Add an emitter on the canvas', 'Tambah emitter di kanvas']]
];

const SHAPE_NAMES = {
    circle: ['Soft glow', 'Cahaya lembut'], disc: ['Disc', 'Bulatan'], ring: ['Bubble', 'Gelembung'], streak: ['Streak', 'Goresan'],
    spark: ['Sparkle', 'Kilau'], star: ['Star', 'Bintang'], square: ['Square', 'Persegi'], triangle: ['Triangle', 'Segitiga'],
    heart: ['Heart', 'Hati'], petal: ['Petal', 'Kelopak'], emoji: ['Emoji or text', 'Emoji atau teks']
};

const hasSize = cfg => cfg.emitterShape !== 'point' && cfg.emitterShape !== 'width' && cfg.emitterShape !== 'screen';

const GROUPS = [
    {
        id: 'shape', open: true, name: ['Shape and size', 'Bentuk dan ukuran'], items: [
            { key: 'particleShape', type: 'shapes', label: ['Particle shape', 'Bentuk partikel'], help: ['The image each particle is drawn with. Streak stretches along its direction of travel.', 'Gambar untuk tiap partikel. Goresan memanjang searah geraknya.'] },
            { key: 'glyph', type: 'text', when: c => c.particleShape === 'emoji', label: ['Emoji or text', 'Emoji atau teks'], help: ['Up to 8 characters, drawn as the particle. Colours do not apply to emoji.', 'Maksimal 8 karakter, digambar sebagai partikel. Warna tidak berlaku untuk emoji.'] },
            { key: 'sizeStart', step: 0.5, unit: 'px', label: ['Size at birth', 'Ukuran saat lahir'], help: ['How big a particle is when it appears.', 'Seberapa besar partikel saat muncul.'] },
            { key: 'sizeEnd', step: 0.5, unit: 'px', label: ['Size at the end', 'Ukuran di akhir'], help: ['How big it is just before it disappears. Larger than birth makes smoke, smaller makes sparks.', 'Ukuran tepat sebelum hilang. Lebih besar dari lahir jadi asap, lebih kecil jadi percikan.'] },
            { key: 'sizeVariation', pct: true, label: ['Size variation', 'Variasi ukuran'], help: ['How much particles differ from each other. 0% makes them identical.', 'Seberapa beda ukuran antar partikel. 0% berarti semuanya sama.'] },
            { key: 'spin', step: 0.1, unit: 'rad/s', label: ['Spin', 'Putaran'], help: ['How fast particles rotate. Squares and petals also tumble. 0 keeps them upright.', 'Seberapa cepat partikel berputar. Persegi dan kelopak juga berguling. 0 membuatnya tegak.'] }
        ]
    },
    {
        id: 'color', open: true, name: ['Colour and opacity', 'Warna dan opasitas'], items: [
            { key: 'colors', type: 'colors', when: c => !c.colorRandom && c.particleShape !== 'emoji', label: ['Colour over life', 'Warna sepanjang umur'], help: ['Particles blend from the first colour, through the middle one, to the last.', 'Partikel berubah dari warna pertama, lewat warna tengah, ke warna terakhir.'] },
            { key: 'colorRandom', type: 'switch', when: c => c.particleShape !== 'emoji', label: ['Random colours', 'Warna acak'], help: ['Gives every particle its own bright colour. In bursts, each burst shares one.', 'Tiap partikel dapat warna cerahnya sendiri. Pada semburan, satu semburan satu warna.'] },
            { key: 'opacityStart', pct: true, label: ['Opacity at birth', 'Opasitas saat lahir'], help: ['How solid a particle is when it appears. Low values suit fog and glow.', 'Seberapa pekat partikel saat muncul. Nilai rendah cocok untuk kabut dan cahaya.'] },
            { key: 'opacityEnd', pct: true, label: ['Opacity at the end', 'Opasitas di akhir'], help: ['At 0% particles fade away. Higher values make them vanish abruptly.', 'Pada 0% partikel memudar. Nilai lebih tinggi membuatnya hilang mendadak.'] },
            { key: 'fadeIn', pct: true, label: ['Fade in', 'Muncul perlahan'], help: ['The part of its life a particle spends appearing. Raise it if particles pop into view.', 'Bagian umur yang dipakai untuk muncul. Naikkan kalau partikel muncul tiba-tiba.'] },
            { key: 'blendMode', type: 'select', options: [['additive', ['Glow: overlaps get brighter', 'Bercahaya: tumpukan makin terang']], ['normal', ['Solid: overlaps cover', 'Padat: tumpukan menutupi']]], label: ['Blending', 'Pencampuran'], help: ['Glow suits fire and light on dark backgrounds. Solid suits snow, paper and light backgrounds.', 'Bercahaya cocok untuk api dan cahaya di latar gelap. Padat cocok untuk salju, kertas, dan latar terang.'] }
        ]
    },
    {
        id: 'emission', open: true, name: ['Amount and lifetime', 'Jumlah dan umur'], items: [
            { key: 'emissionRate', step: 1, unit: '/s', label: ['Steady stream', 'Aliran terus-menerus'], help: ['New particles per second. Set it to 0 to use bursts only.', 'Partikel baru per detik. Isi 0 untuk memakai semburan saja.'] },
            { key: 'lifetime', type: 'dual', step: 0.1, unit: 's', label: ['Lifetime', 'Umur'], help: ['Shortest and longest time a particle lives. Longer lives travel further and need more power.', 'Umur terpendek dan terpanjang partikel. Umur panjang bergerak lebih jauh dan lebih berat diproses.'] },
            { key: 'burstCount', step: 5, unit: '', label: ['Burst size', 'Ukuran semburan'], help: ['Particles thrown out together, again and again. 0 turns bursts off.', 'Partikel yang dilempar bersamaan, berulang-ulang. 0 mematikan semburan.'] },
            { key: 'burstInterval', step: 0.1, unit: 's', when: c => c.burstCount > 0, label: ['Time between bursts', 'Jeda antar semburan'], help: ['Seconds from one burst to the next.', 'Detik dari satu semburan ke semburan berikutnya.'] }
        ]
    },
    {
        id: 'motion', open: true, name: ['Movement', 'Gerakan'], items: [
            { key: 'direction', type: 'dial', label: ['Direction', 'Arah'], help: ['Where particles head. Drag the dial: 270° is up, 90° is down. Spread widens the cone, 360° goes everywhere.', 'Ke mana partikel menuju. Seret dial: 270° ke atas, 90° ke bawah. Sebaran melebarkan kerucut, 360° ke segala arah.'] },
            { key: 'speed', type: 'dual', step: 5, unit: 'px/s', label: ['Launch speed', 'Kecepatan awal'], help: ['Slowest and fastest launch. A wide gap looks natural, a narrow one looks mechanical.', 'Kecepatan awal paling lambat dan paling cepat. Rentang lebar terlihat alami, sempit terlihat mekanis.'] },
            { key: 'gravityY', step: 5, unit: 'px/s²', label: ['Gravity', 'Gravitasi'], help: ['Positive pulls down like rain. Negative lifts up like heat.', 'Positif menarik ke bawah seperti hujan. Negatif mengangkat seperti panas.'] },
            { key: 'gravityX', step: 5, unit: 'px/s²', label: ['Wind', 'Angin'], help: ['Constant push sideways. Positive blows right, negative blows left.', 'Dorongan tetap ke samping. Positif ke kanan, negatif ke kiri.'] },
            { key: 'turbulence', step: 0.1, unit: '', label: ['Turbulence', 'Turbulensi'], help: ['Swirling air. A little makes smoke and leaves drift, a lot makes them wild.', 'Udara yang berpusar. Sedikit membuat asap dan daun melayang, banyak membuatnya liar.'] },
            { key: 'drag', step: 0.1, unit: '', label: ['Air resistance', 'Hambatan udara'], help: ['Slows particles after launch. Explosions and fireworks need some.', 'Memperlambat partikel setelah diluncurkan. Ledakan dan kembang api membutuhkannya.'] },
            { key: 'swirl', step: 1, unit: '°/s', label: ['Swirl', 'Pusaran'], help: ['Turns particles around the emitter. Positive is clockwise.', 'Memutar partikel mengelilingi emitter. Positif searah jarum jam.'] },
            { key: 'pull', step: 5, unit: 'px/s²', label: ['Pull to emitter', 'Tarikan ke emitter'], help: ['Positive draws particles back to where they came from. Negative pushes them away.', 'Positif menarik partikel kembali ke asalnya. Negatif mendorongnya menjauh.'] }
        ]
    },
    {
        id: 'emitter', open: true, name: ['Emitter', 'Emitter'], items: [
            { key: 'emitterShape', type: 'select', options: [['point', ['Point', 'Titik']], ['line', ['Line', 'Garis']], ['circle', ['Filled circle', 'Lingkaran penuh']], ['ring', ['Ring', 'Cincin']], ['rectangle', ['Rectangle', 'Persegi panjang']], ['width', ['Full width of the canvas', 'Selebar kanvas']], ['screen', ['Whole canvas', 'Seluruh kanvas']]], label: ['Emits from', 'Keluar dari'], help: ['The area where particles are born. Full width suits rain and snow at any screen size.', 'Area tempat partikel lahir. Selebar kanvas cocok untuk hujan dan salju di layar ukuran apa pun.'] },
            { key: 'emitterSize', step: 1, unit: 'px', when: hasSize, label: ['Emitter size', 'Ukuran emitter'], help: ['Distance from the centre of the emitter to its edge.', 'Jarak dari pusat emitter ke tepinya.'] },
            { key: 'emitters', type: 'emitters', when: c => c.emitterShape !== 'screen', label: ['Positions', 'Posisi'], help: ['Drag the rings on the canvas to move them. Double-click the canvas to add one. The stream is shared between them.', 'Seret cincin di kanvas untuk memindahkannya. Klik dua kali di kanvas untuk menambah. Aliran dibagi di antara semuanya.'] }
        ]
    },
    {
        id: 'live', open: false, name: ['Animation and cursor', 'Animasi dan kursor'], items: [
            { key: 'pointer', type: 'select', options: [['none', ['Ignore it', 'Abaikan']], ['trail', ['Also emit from it', 'Ikut keluar dari kursor']], ['trailonly', ['Emit only from it', 'Hanya keluar dari kursor']], ['attract', ['Pull particles in', 'Tarik partikel']], ['repel', ['Push particles away', 'Dorong partikel']]], label: ['Mouse or finger', 'Mouse atau jari'], help: ['How particles react to the cursor. Works in the exported page and script too.', 'Reaksi partikel terhadap kursor. Berlaku juga di halaman dan skrip hasil ekspor.'] },
            { key: 'hueCycle', step: 5, unit: '°/s', when: c => !c.colorRandom && c.particleShape !== 'emoji', label: ['Colour cycling', 'Siklus warna'], help: ['Slowly shifts new particles around the colour wheel. Greys and white stay as they are.', 'Menggeser warna partikel baru mengitari roda warna. Abu-abu dan putih tidak berubah.'] },
            { key: 'sizePulse', pct: true, label: ['Size pulse', 'Denyut ukuran'], help: ['Makes the whole layer grow and shrink rhythmically.', 'Membuat seluruh layer membesar dan mengecil berirama.'] },
            { key: 'pulseSpeed', step: 0.1, unit: '/s', when: c => c.sizePulse > 0, label: ['Pulses', 'Kecepatan denyut'], help: ['Beats per second.', 'Denyut per detik.'] }
        ]
    }
];

const SPREAD = { key: 'spread', step: 1, unit: '°', label: ['Spread', 'Sebaran'] };
const COLOR_LABELS = [['colorStart', ['Birth', 'Lahir']], ['colorMid', ['Middle', 'Tengah']], ['colorEnd', ['End', 'Akhir']]];
const ADD_REMOVE = { add: ['Add one', 'Tambah'], reset: ['Back to one', 'Kembali ke satu'], count: ['{n} of {max}', '{n} dari {max}'] };

const FORMATS = [
    { id: 'html', icon: 'web', group: 'forWeb', name: ['Web page', 'Halaman web'], about: ['One file that runs the effect full screen, with no internet or libraries needed.', 'Satu file yang menjalankan efek satu layar penuh, tanpa internet atau library.'], out: ['Open it in any browser, or start your own page from it', 'Buka di browser apa pun, atau jadikan awal halamanmu'] },
    { id: 'js', icon: 'code', group: 'forWeb', name: ['Script for your site', 'Skrip untuk situsmu'], about: ['Adds the effect behind the content of any element on your site.', 'Menambahkan efek di belakang isi elemen mana pun di situsmu.'], out: ['A plain JavaScript file with no dependencies', 'File JavaScript biasa tanpa dependensi'] },
    { id: 'video', icon: 'video', group: 'forMedia', name: ['Video', 'Video'], about: ['Rendered frame by frame, so it stays smooth on any computer. Keep this tab open until it finishes.', 'Dirender frame demi frame, jadi tetap mulus di komputer apa pun. Biarkan tab ini terbuka sampai selesai.'], out: ['For video editors, social posts and slides', 'Untuk editor video, media sosial, dan slide'] },
    { id: 'png', icon: 'image', group: 'forMedia', name: ['PNG image', 'Gambar PNG'], about: ['The exact moment on the canvas. Pause first to choose it.', 'Persis momen yang ada di kanvas. Jeda dulu untuk memilihnya.'], out: ['For posters, thumbnails and design tools', 'Untuk poster, thumbnail, dan aplikasi desain'] },
    { id: 'sheet', icon: 'grid', group: 'forMedia', name: ['Sprite sheet', 'Sprite sheet'], about: ['All frames of the animation in one transparent PNG, cropped to the effect.', 'Semua frame animasi dalam satu PNG transparan, dipotong pas dengan efeknya.'], out: ['For Unity, Godot, Unreal, Phaser and CSS', 'Untuk Unity, Godot, Unreal, Phaser, dan CSS'] },
    { id: 'json', icon: 'file', group: 'forLater', name: ['Project file', 'File proyek'], about: ['Every layer and setting. Bring it back with Open file.', 'Semua layer dan pengaturan. Buka lagi lewat Buka file.'], out: ['For backups and working on another computer', 'Untuk cadangan dan bekerja di komputer lain'] },
    { id: 'link', icon: 'link', group: 'forLater', name: ['Share link', 'Tautan'], about: ['The whole effect is stored inside the link itself. Nothing is uploaded.', 'Seluruh efek tersimpan di dalam tautan itu sendiri. Tidak ada yang diunggah.'], out: ['Anyone who opens it gets an editable copy', 'Siapa pun yang membukanya mendapat salinan yang bisa diedit'] }
];
