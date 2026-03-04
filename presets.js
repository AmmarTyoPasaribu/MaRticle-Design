/**
 * MaRticle Design — Particle System Presets
 * 18 built-in templates for common particle effects
 */

const PRESETS = {
    fire: {
        name: 'Fire 🔥', emoji: '🔥',
        config: {
            emissionRate: 200, lifetime: { min: 0.5, max: 1.5 },
            speed: { min: 80, max: 200 }, direction: 270, spread: 40,
            sizeStart: 20, sizeEnd: 4, colorStart: '#ffaa00', colorEnd: '#ff2200',
            opacityStart: 0.9, opacityEnd: 0, gravityX: 0, gravityY: -50,
            turbulence: 2, emitterShape: 'line', emitterSize: 60,
            blendMode: 'additive', backgroundColor: '#0a0a1a',
            particleShape: 'circle', colorRandom: false
        }
    },
    rain: {
        name: 'Rain 🌧️', emoji: '🌧️',
        config: {
            emissionRate: 500, lifetime: { min: 0.8, max: 1.5 },
            speed: { min: 400, max: 700 }, direction: 100, spread: 5,
            sizeStart: 3, sizeEnd: 2, colorStart: '#88bbff', colorEnd: '#4488cc',
            opacityStart: 0.7, opacityEnd: 0.2, gravityX: 20, gravityY: 300,
            turbulence: 0, emitterShape: 'line', emitterSize: 500,
            blendMode: 'normal', backgroundColor: '#0d1117',
            particleShape: 'circle', colorRandom: false
        }
    },
    snow: {
        name: 'Snow ❄️', emoji: '❄️',
        config: {
            emissionRate: 100, lifetime: { min: 3, max: 7 },
            speed: { min: 20, max: 60 }, direction: 100, spread: 30,
            sizeStart: 6, sizeEnd: 4, colorStart: '#ffffff', colorEnd: '#ccddff',
            opacityStart: 0.9, opacityEnd: 0.3, gravityX: 10, gravityY: 30,
            turbulence: 3, emitterShape: 'line', emitterSize: 500,
            blendMode: 'normal', backgroundColor: '#0f1923',
            particleShape: 'circle', colorRandom: false
        }
    },
    smoke: {
        name: 'Smoke 💨', emoji: '💨',
        config: {
            emissionRate: 60, lifetime: { min: 2, max: 5 },
            speed: { min: 30, max: 80 }, direction: 270, spread: 25,
            sizeStart: 15, sizeEnd: 60, colorStart: '#666666', colorEnd: '#222222',
            opacityStart: 0.5, opacityEnd: 0, gravityX: 15, gravityY: -20,
            turbulence: 4, emitterShape: 'point', emitterSize: 30,
            blendMode: 'normal', backgroundColor: '#0a0a1a',
            particleShape: 'circle', colorRandom: false
        }
    },
    sparkle: {
        name: 'Sparkle ✨', emoji: '✨',
        config: {
            emissionRate: 80, lifetime: { min: 0.3, max: 1.2 },
            speed: { min: 20, max: 100 }, direction: 270, spread: 360,
            sizeStart: 10, sizeEnd: 0, colorStart: '#ffffaa', colorEnd: '#ffcc00',
            opacityStart: 1, opacityEnd: 0, gravityX: 0, gravityY: 0,
            turbulence: 5, emitterShape: 'circle', emitterSize: 80,
            blendMode: 'additive', backgroundColor: '#0a0a1a',
            particleShape: 'star', colorRandom: false
        }
    },
    explosion: {
        name: 'Explosion 💥', emoji: '💥',
        config: {
            emissionRate: 0, lifetime: { min: 0.5, max: 2 },
            speed: { min: 200, max: 600 }, direction: 0, spread: 360,
            sizeStart: 14, sizeEnd: 2, colorStart: '#ffcc00', colorEnd: '#ff3300',
            opacityStart: 1, opacityEnd: 0, gravityX: 0, gravityY: 100,
            turbulence: 2, emitterShape: 'point', emitterSize: 10,
            blendMode: 'additive', backgroundColor: '#0a0a1a',
            particleShape: 'circle', colorRandom: false
        }
    },
    confetti: {
        name: 'Confetti 🎉', emoji: '🎉',
        config: {
            emissionRate: 150, lifetime: { min: 2, max: 5 },
            speed: { min: 100, max: 300 }, direction: 270, spread: 90,
            sizeStart: 8, sizeEnd: 6, colorStart: '#ff44aa', colorEnd: '#44aaff',
            opacityStart: 1, opacityEnd: 0.6, gravityX: 20, gravityY: 150,
            turbulence: 3, emitterShape: 'line', emitterSize: 200,
            blendMode: 'normal', backgroundColor: '#0a0a1a',
            particleShape: 'square', colorRandom: true
        }
    },
    fireflies: {
        name: 'Fireflies 🪲', emoji: '🪲',
        config: {
            emissionRate: 50, lifetime: { min: 2, max: 6 },
            speed: { min: 15, max: 50 }, direction: 270, spread: 360,
            sizeStart: 10, sizeEnd: 12, colorStart: '#ccffaa', colorEnd: '#66ff44',
            opacityStart: 0.9, opacityEnd: 0.3, gravityX: 5, gravityY: -10,
            turbulence: 12, emitterShape: 'rectangle', emitterSize: 400,
            blendMode: 'additive', backgroundColor: '#050a05',
            particleShape: 'circle', colorRandom: false
        }
    },
    galaxy: {
        name: 'Galaxy 🌌', emoji: '🌌',
        config: {
            emissionRate: 120, lifetime: { min: 2, max: 6 },
            speed: { min: 10, max: 50 }, direction: 0, spread: 360,
            sizeStart: 4, sizeEnd: 2, colorStart: '#aa88ff', colorEnd: '#4466ff',
            opacityStart: 0.8, opacityEnd: 0, gravityX: 0, gravityY: 0,
            turbulence: 6, emitterShape: 'circle', emitterSize: 150,
            blendMode: 'additive', backgroundColor: '#030308',
            particleShape: 'circle', colorRandom: false
        }
    },

    // ===== NEW PRESETS =====

    bubbles: {
        name: 'Bubbles 🫧', emoji: '🫧',
        config: {
            emissionRate: 40, lifetime: { min: 3, max: 8 },
            speed: { min: 30, max: 80 }, direction: 270, spread: 30,
            sizeStart: 12, sizeEnd: 20, colorStart: '#88ddff', colorEnd: '#44aaee',
            opacityStart: 0.5, opacityEnd: 0.1, gravityX: 5, gravityY: -40,
            turbulence: 4, emitterShape: 'line', emitterSize: 200,
            blendMode: 'normal', backgroundColor: '#061522',
            particleShape: 'circle', colorRandom: false
        }
    },
    aurora: {
        name: 'Aurora 🌊', emoji: '🌊',
        config: {
            emissionRate: 200, lifetime: { min: 2, max: 5 },
            speed: { min: 30, max: 80 }, direction: 180, spread: 20,
            sizeStart: 6, sizeEnd: 10, colorStart: '#00ff88', colorEnd: '#8844ff',
            opacityStart: 0.4, opacityEnd: 0, gravityX: 0, gravityY: -15,
            turbulence: 8, emitterShape: 'line', emitterSize: 400,
            blendMode: 'additive', backgroundColor: '#020810',
            particleShape: 'circle', colorRandom: false
        }
    },
    meteor: {
        name: 'Meteor ☄️', emoji: '☄️',
        config: {
            emissionRate: 30, lifetime: { min: 0.5, max: 1.5 },
            speed: { min: 300, max: 600 }, direction: 135, spread: 15,
            sizeStart: 6, sizeEnd: 2, colorStart: '#ffcc44', colorEnd: '#ff4400',
            opacityStart: 1, opacityEnd: 0, gravityX: 50, gravityY: 200,
            turbulence: 1, emitterShape: 'line', emitterSize: 300,
            blendMode: 'additive', backgroundColor: '#050510',
            particleShape: 'circle', colorRandom: false
        }
    },
    waterfall: {
        name: 'Waterfall 💧', emoji: '💧',
        config: {
            emissionRate: 300, lifetime: { min: 1, max: 3 },
            speed: { min: 100, max: 250 }, direction: 90, spread: 15,
            sizeStart: 4, sizeEnd: 3, colorStart: '#66ccff', colorEnd: '#2288dd',
            opacityStart: 0.8, opacityEnd: 0.2, gravityX: 0, gravityY: 200,
            turbulence: 2, emitterShape: 'line', emitterSize: 80,
            blendMode: 'normal', backgroundColor: '#0a1520',
            particleShape: 'circle', colorRandom: false
        }
    },
    sakura: {
        name: 'Sakura 🌸', emoji: '🌸',
        config: {
            emissionRate: 30, lifetime: { min: 4, max: 10 },
            speed: { min: 15, max: 40 }, direction: 120, spread: 40,
            sizeStart: 10, sizeEnd: 8, colorStart: '#ffaacc', colorEnd: '#ff6699',
            opacityStart: 0.8, opacityEnd: 0.2, gravityX: 15, gravityY: 20,
            turbulence: 6, emitterShape: 'line', emitterSize: 500,
            blendMode: 'normal', backgroundColor: '#0f0a14',
            particleShape: 'heart', colorRandom: false
        }
    },
    lightning: {
        name: 'Lightning ⚡', emoji: '⚡',
        config: {
            emissionRate: 300, lifetime: { min: 0.1, max: 0.5 },
            speed: { min: 200, max: 800 }, direction: 0, spread: 360,
            sizeStart: 4, sizeEnd: 1, colorStart: '#aaccff', colorEnd: '#4488ff',
            opacityStart: 1, opacityEnd: 0, gravityX: 0, gravityY: 0,
            turbulence: 15, emitterShape: 'point', emitterSize: 5,
            blendMode: 'additive', backgroundColor: '#050510',
            particleShape: 'circle', colorRandom: false
        }
    },
    lava: {
        name: 'Lava 🌋', emoji: '🌋',
        config: {
            emissionRate: 80, lifetime: { min: 1, max: 4 },
            speed: { min: 40, max: 120 }, direction: 270, spread: 60,
            sizeStart: 18, sizeEnd: 10, colorStart: '#ff4400', colorEnd: '#aa0000',
            opacityStart: 0.9, opacityEnd: 0.3, gravityX: 0, gravityY: 60,
            turbulence: 3, emitterShape: 'line', emitterSize: 100,
            blendMode: 'additive', backgroundColor: '#100500',
            particleShape: 'circle', colorRandom: false
        }
    },
    matrix: {
        name: 'Matrix 🟢', emoji: '🟢',
        config: {
            emissionRate: 200, lifetime: { min: 1, max: 3 },
            speed: { min: 100, max: 300 }, direction: 90, spread: 5,
            sizeStart: 3, sizeEnd: 2, colorStart: '#00ff44', colorEnd: '#003311',
            opacityStart: 1, opacityEnd: 0, gravityX: 0, gravityY: 50,
            turbulence: 0.5, emitterShape: 'line', emitterSize: 500,
            blendMode: 'additive', backgroundColor: '#000800',
            particleShape: 'square', colorRandom: false
        }
    },
    nebula: {
        name: 'Nebula 🔮', emoji: '🔮',
        config: {
            emissionRate: 80, lifetime: { min: 3, max: 8 },
            speed: { min: 5, max: 25 }, direction: 0, spread: 360,
            sizeStart: 20, sizeEnd: 30, colorStart: '#cc44ff', colorEnd: '#4400aa',
            opacityStart: 0.3, opacityEnd: 0, gravityX: 0, gravityY: 0,
            turbulence: 5, emitterShape: 'circle', emitterSize: 120,
            blendMode: 'additive', backgroundColor: '#030008',
            particleShape: 'circle', colorRandom: false
        }
    }
};

// Generate a completely random preset
function generateRandomPreset() {
    const shapes = ['circle', 'square', 'star', 'triangle', 'heart'];
    const emitterShapes = ['point', 'circle', 'line', 'rectangle'];
    const blendModes = ['additive', 'normal'];

    const r = (min, max) => Math.random() * (max - min) + min;
    const rInt = (min, max) => Math.floor(r(min, max));
    const rHex = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');

    return {
        emissionRate: rInt(20, 500),
        lifetime: { min: parseFloat(r(0.1, 3).toFixed(1)), max: parseFloat(r(2, 8).toFixed(1)) },
        speed: { min: rInt(10, 300), max: rInt(100, 700) },
        direction: rInt(0, 360),
        spread: rInt(5, 360),
        sizeStart: rInt(2, 40),
        sizeEnd: rInt(1, 30),
        colorStart: rHex(),
        colorEnd: rHex(),
        opacityStart: parseFloat(r(0.3, 1).toFixed(2)),
        opacityEnd: parseFloat(r(0, 0.5).toFixed(2)),
        gravityX: rInt(-200, 200),
        gravityY: rInt(-200, 200),
        turbulence: parseFloat(r(0, 12).toFixed(1)),
        emitterShape: emitterShapes[rInt(0, emitterShapes.length)],
        emitterSize: rInt(10, 400),
        blendMode: blendModes[rInt(0, blendModes.length)],
        backgroundColor: '#0a0a1a',
        particleShape: shapes[rInt(0, shapes.length)],
        colorRandom: Math.random() > 0.7
    };
}

// Custom presets management
const CustomPresets = {
    STORAGE_KEY: 'particle-designer-custom-presets',
    getAll() {
        try { const d = localStorage.getItem(this.STORAGE_KEY); return d ? JSON.parse(d) : {}; }
        catch { return {}; }
    },
    save(name, config) {
        const p = this.getAll();
        p[name] = { name, config: JSON.parse(JSON.stringify(config)), timestamp: Date.now() };
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(p));
    },
    delete(name) {
        const p = this.getAll(); delete p[name];
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(p));
    },
    exists(name) { return name in this.getAll(); }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { PRESETS, CustomPresets, generateRandomPreset };
}
