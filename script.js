/**
 * GRAND MAGIC CIRCUS - "Keep the Joker Happy!"
 * Built by Antigravity (Advanced Agentic Coding at Google DeepMind)
 */

// Canvas roundRect Polyfill for older browser support
if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, radii) {
        if (!radii) radii = 0;
        if (typeof radii === 'number') {
            radii = [radii, radii, radii, radii];
        } else if (radii.length === 1) {
            radii = [radii[0], radii[0], radii[0], radii[0]];
        } else if (radii.length === 2) {
            radii = [radii[0], radii[1], radii[0], radii[1]];
        } else if (radii.length === 3) {
            radii = [radii[0], radii[1], radii[2], radii[1]];
        }
        const r1 = radii[0] || 0;
        const r2 = radii[1] || 0;
        const r3 = radii[2] || 0;
        const r4 = radii[3] || 0;
        this.beginPath();
        this.moveTo(x + r1, y);
        this.lineTo(x + w - r2, y);
        this.quadraticCurveTo(x + w, y, x + w, y + r2);
        this.lineTo(x + w, y + h - r3);
        this.quadraticCurveTo(x + w, y + h, x + w - r3, y + h);
        this.lineTo(x + r4, y + h);
        this.quadraticCurveTo(x, y + h, x, y + h - r4);
        this.lineTo(x, y + r1);
        this.quadraticCurveTo(x, y, x + r1, y);
        this.closePath();
        return this;
    };
}

// Base Virtual Resolution
const BASE_WIDTH = 800;
const BASE_HEIGHT = 600;

// Game Object Types, Scores & Emotional Impacts
const OBJECT_TYPES = {
    // POSITIVE ITEMS (Catch List)
    BALLOON: { name: 'BALLOON', char: '🎈', points: 10, emotionImpact: 4, positive: true, spawnWeight: 20, color: '#ff4d6d', size: 36 },
    TICKET: { name: 'TICKET', char: '🎪', points: 15, emotionImpact: 5, positive: true, spawnWeight: 18, color: '#ffd166', size: 34 },
    BALLS: { name: 'BALLS', char: '🤹', points: 20, emotionImpact: 6, positive: true, spawnWeight: 16, color: '#ff70a6', size: 34 },
    MASK: { name: 'MASK', char: '🎭', points: 25, emotionImpact: 7, positive: true, spawnWeight: 12, color: '#4cc9f0', size: 36 },
    POPCORN: { name: 'POPCORN', char: '🍿', points: 15, emotionImpact: 5, positive: true, spawnWeight: 15, color: '#fff', size: 34 },
    WAND: { name: 'WAND', char: '🪄', points: 30, emotionImpact: 8, positive: true, spawnWeight: 10, color: '#70e000', size: 36 },
    CROWN: { name: 'CROWN', char: '🎩', points: 25, emotionImpact: 6, positive: true, spawnWeight: 12, color: '#e0aaff', size: 36 },

    // NEGATIVE ITEMS (Avoid List)
    TOMATO: { name: 'TOMATO', char: '🍅', points: -5, emotionImpact: -15, positive: false, spawnWeight: 16, color: '#d90429', size: 36 },
    BOMB: { name: 'BOMB', char: '💣', points: 0, emotionImpact: -25, positive: false, spawnWeight: 14, color: '#ff003c', size: 38 },
    AXE: { name: 'AXE', char: '🪓', points: -10, emotionImpact: -20, positive: false, spawnWeight: 12, color: '#8d99ae', size: 38 },
    SPIDER: { name: 'SPIDER', char: '🕷️', points: -5, emotionImpact: -15, positive: false, spawnWeight: 14, color: '#2b2d42', size: 36 },
    POISON: { name: 'POISON', char: '☠️', points: -15, emotionImpact: -22, positive: false, spawnWeight: 10, color: '#9d4edd', size: 36 },
    ROCK: { name: 'ROCK', char: '🪨', points: -10, emotionImpact: -18, positive: false, spawnWeight: 12, color: '#6c757d', size: 38 },
    SHOE: { name: 'SHOE', char: '👢', points: -5, emotionImpact: -12, positive: false, spawnWeight: 12, color: '#b5838d', size: 36 },

    // POWER-UPS
    SHIELD: { name: 'SHIELD', char: '🛡️', powerup: 'shield', positive: true, spawnWeight: 2.2, color: '#00f0ff', size: 38 },
    MAGNET: { name: 'MAGNET', char: '🧲', powerup: 'magnet', positive: true, spawnWeight: 2.2, color: '#f72585', size: 38 },
    SLOWMO: { name: 'SLOWMO', char: '⌛', powerup: 'slowmo', positive: true, spawnWeight: 2.2, color: '#9b5de5', size: 38 },
    DOUBLE: { name: 'DOUBLE', char: '🌟', powerup: 'double', positive: true, spawnWeight: 2.2, color: '#ffea00', size: 38 }
};

// Custom Joker Costumes (Skins)
const JOKER_SKINS = [
    { id: 'classic', name: 'Standard Joker', desc: 'The classic purple & green clown attire.', cost: 0, mult: 1.0, primary: '#7b2cbf', secondary: '#39ff14' },
    { id: 'neon', name: 'Neon Harlequin', desc: 'Flashing neon blue suit with sharp teeth patterns.', cost: 0, mult: 1.2, primary: '#00f0ff', secondary: '#ff007f' },
    { id: 'golden', name: 'Golden Jester', desc: 'Circus royalty suit woven with pure gold.', cost: 0, mult: 1.5, primary: '#ffd166', secondary: '#ffb703' },
    { id: 'dark', name: 'Chaos Ringmaster', desc: 'A gothic red & black tailcoat costume.', cost: 0, mult: 2.0, primary: '#d90429', secondary: '#150000' }
];

// Achievements
const ACHIEVEMENTS_DB = [
    { id: 'score_100', title: 'Novice Juggler', desc: 'Score 150 points in a single performance.', reward: 100, target: 150, type: 'score', icon: '🎈' },
    { id: 'score_500', title: 'Ringmaster Legend', desc: 'Score 600 points in a single performance.', reward: 300, target: 600, type: 'score', icon: '🎪' },
    { id: 'combo_15', title: 'Smiles Streak', desc: 'Maintain a 15 Happy Catch Streak.', reward: 150, target: 15, type: 'combo', icon: '🤩' },
    { id: 'survive_90', title: 'Show Stopper', desc: 'Keep the show running for 90 seconds.', reward: 200, target: 90, type: 'time', icon: '⌛' },
    { id: 'coins_1000', title: 'Gold Ticket Box', desc: 'Accumulate 1,000 total circus coins.', reward: 250, target: 1000, type: 'coins', icon: '🪙' },
    { id: 'perfect_dodge', title: 'Trap Evader', desc: 'Evade 12 traps (rotten tomatoes/bombs) in a run.', reward: 100, target: 12, type: 'dodge', icon: '🛡️' }
];

// Emotion State Labels
const EMOTIONS = {
    SUPER_EXCITED: { id: 3, label: 'MOOD: 🤩 SUPER EXCITED!', min: 96, max: 100, color: '#ffea00', speed: 17 },
    VERY_HAPPY: { id: 2, label: 'MOOD: 😁 VERY HAPPY!', min: 81, max: 95, color: '#39ff14', speed: 14 },
    HAPPY: { id: 1, label: 'MOOD: 😊 HAPPY', min: 61, max: 80, color: '#a2d2ff', speed: 12 },
    WORRIED: { id: 4, label: 'MOOD: 😐 WORRIED', min: 41, max: 60, color: '#ffd166', speed: 9 },
    SAD: { id: 5, label: 'MOOD: 😟 SAD', min: 21, max: 40, color: '#ff9f1c', speed: 7 },
    CRYING: { id: 6, label: 'MOOD: 😭 CRYING...', min: 1, max: 20, color: '#ff5c5c', speed: 5 },
    FAILED: { id: 7, label: 'MOOD: 💀 FAIL', min: 0, max: 0, color: '#ff003c', speed: 0 }
};

// ----------------------------------------------------
// PROCEDURAL AUDIO SYNTHESIZER
// ----------------------------------------------------
class SoundManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.musicEnabled = true;
        this.musicSeq = null;
    }

    init() {
        if (this.ctx) {
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
            return;
        }
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.musicSeq = new ProceduralMusic(this.ctx);
            if (this.musicEnabled) {
                this.musicSeq.start();
            }
        } catch (e) {
            console.error('AudioContext not supported', e);
        }
    }

    toggleSound(forceState = null) {
        this.enabled = forceState !== null ? forceState : !this.enabled;
        return this.enabled;
    }

    toggleMusic(forceState = null) {
        this.musicEnabled = forceState !== null ? forceState : !this.musicEnabled;
        if (this.musicSeq) {
            if (this.musicEnabled) {
                this.musicSeq.start();
            } else {
                this.musicSeq.stop();
            }
        }
        return this.musicEnabled;
    }

    playClick() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.frequency.setValueAtTime(450, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.08);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
    }

    playCatch() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        // Happy arpeggio
        osc.frequency.setValueAtTime(523.25, now); // C5
        osc.frequency.setValueAtTime(659.25, now + 0.05); // E5
        osc.frequency.setValueAtTime(783.99, now + 0.10); // G5
        osc.frequency.setValueAtTime(1046.50, now + 0.15); // C6
        
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    playPowerup() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.linearRampToValueAtTime(600, now + 0.1);
        osc.frequency.linearRampToValueAtTime(450, now + 0.15);
        osc.frequency.linearRampToValueAtTime(900, now + 0.3);
        
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
    }

    playExplosion() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        
        // Sawtooth rumble
        const subOsc = this.ctx.createOscillator();
        subOsc.type = 'sawtooth';
        subOsc.frequency.setValueAtTime(110, now);
        subOsc.frequency.linearRampToValueAtTime(20, now + 0.45);
        const subGain = this.ctx.createGain();
        subGain.gain.setValueAtTime(0.3, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        subOsc.connect(subGain);
        subGain.connect(this.ctx.destination);
        subOsc.start(now);
        subOsc.stop(now + 0.45);

        // White noise crash
        try {
            const bufferSize = this.ctx.sampleRate * 0.45;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(700, now);
            filter.frequency.exponentialRampToValueAtTime(40, now + 0.45);
            const noiseGain = this.ctx.createGain();
            noiseGain.gain.setValueAtTime(0.25, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
            
            noise.connect(filter);
            filter.connect(noiseGain);
            noiseGain.connect(this.ctx.destination);
            
            noise.start(now);
            noise.stop(now + 0.45);
        } catch (e) {
            console.error(e);
        }
    }

    playSadBump() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(70, now + 0.25);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    playFrighten() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.frequency.setValueAtTime(350, now);
        osc.frequency.linearRampToValueAtTime(180, now + 0.35);
        
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now);
        osc.stop(now + 0.35);
    }

    playShieldBlock() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(1600, now + 0.2);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    playSadViolin() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.connect(gain);
        
        // Lowpass filter for smooth violin tone
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, now);
        
        gain.connect(this.ctx.destination);
        filter.connect(gain);
        osc.connect(filter);
        
        osc.frequency.setValueAtTime(196, now); // G3
        osc.frequency.linearRampToValueAtTime(174.61, now + 0.6); // F3
        osc.frequency.linearRampToValueAtTime(146.83, now + 1.2); // D3
        
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.8);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
        
        osc.start(now);
        osc.stop(now + 1.3);
    }

    playGameOver() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        
        const now = this.ctx.currentTime;
        
        // Play a descending dramatic game-over tone
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.linearRampToValueAtTime(150, now + 0.5);
        osc.frequency.linearRampToValueAtTime(75, now + 1.0);
        
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        
        osc.start(now);
        osc.stop(now + 1.2);
        
        // Also play the sad violin sound slightly after
        setTimeout(() => {
            this.playSadViolin();
        }, 300);
    }
}

// ----------------------------------------------------
// SEQUENCED CIRCUS MUSIC
// ----------------------------------------------------
class ProceduralMusic {
    constructor(audioCtx) {
        this.ctx = audioCtx;
        this.isPlaying = false;
        this.tempo = 105;
        this.stepDuration = 60 / this.tempo / 2; // Eighth notes
        this.nextNoteTime = 0;
        this.stepIndex = 0;
        this.timeoutId = null;
        this.sadMusicState = false; // Toggle music mood

        // Energetic happy sequences
        this.happyBass = [55, 55, 65.41, 65.41, 58.27, 58.27, 65.41, 65.41];
        this.happyMelody = [261.63, 329.63, 392, 523.25, 493.88, 392, 329.63, 261.63];

        // Sad melancholic sequences
        this.sadBass = [48.99, 48.99, 48.99, 48.99, 43.65, 43.65, 41.2, 41.2]; // G1 -> F1 -> E1
        this.sadMelody = [196, 233.08, 293.66, 349.23, 293.66, 233.08, 196, 174.61]; // G minor/sad chimes
    }

    start() {
        if (this.isPlaying) return;
        this.isPlaying = true;
        this.nextNoteTime = this.ctx.currentTime;
        this.stepIndex = 0;
        this.tick();
    }

    stop() {
        this.isPlaying = false;
        if (this.timeoutId) {
            clearTimeout(this.timeoutId);
        }
    }

    setMood(sadState) {
        this.sadMusicState = sadState;
        this.stepDuration = 60 / (sadState ? 65 : 105) / 2; // Slow down tempo when sad
    }

    tick() {
        if (!this.isPlaying) return;
        const now = this.ctx.currentTime;
        while (this.nextNoteTime < now + 0.15) {
            this.scheduleNote(this.stepIndex, this.nextNoteTime);
            this.nextNoteTime += this.stepDuration;
            this.stepIndex = (this.stepIndex + 1) % 16;
        }
        this.timeoutId = setTimeout(() => this.tick(), 25);
    }

    scheduleNote(step, time) {
        if (!this.isPlaying) return;

        // Dynamic volume based on Joker's emotion
        const volumeFactor = window.gameInstance ? window.gameInstance.emotion / 100 : 1.0;
        
        if (step % 2 === 0) {
            // Bass
            const note = this.sadMusicState 
                ? this.sadBass[Math.floor(step / 2) % this.sadBass.length]
                : this.happyBass[Math.floor(step / 2) % this.happyBass.length];
            
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = this.sadMusicState ? 'sawtooth' : 'triangle';
            osc.frequency.setValueAtTime(note, time);
            
            // Violin lowpass filter when sad
            let filterNode = null;
            if (this.sadMusicState) {
                filterNode = this.ctx.createBiquadFilter();
                filterNode.type = 'lowpass';
                filterNode.frequency.setValueAtTime(150, time);
                osc.connect(filterNode);
                filterNode.connect(gain);
            } else {
                osc.connect(gain);
            }
            
            gain.connect(this.ctx.destination);
            
            const gainVal = this.sadMusicState ? 0.03 : 0.05;
            gain.gain.setValueAtTime(gainVal * volumeFactor, time);
            gain.gain.exponentialRampToValueAtTime(0.001, time + this.stepDuration * 1.5);
            
            osc.start(time);
            osc.stop(time + this.stepDuration * 1.5);
        }

        if (step % 2 === 1 && Math.random() > 0.2) {
            // Melody chimes
            const note = this.sadMusicState
                ? this.sadMelody[step % this.sadMelody.length]
                : this.happyMelody[step % this.happyMelody.length];
            
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(note, time);
            
            gain.connect(this.ctx.destination);
            osc.connect(gain);
            
            const gainVal = this.sadMusicState ? 0.02 : 0.03;
            gain.gain.setValueAtTime(gainVal * volumeFactor, time);
            gain.gain.exponentialRampToValueAtTime(0.001, time + this.stepDuration * 0.8);
            
            osc.start(time);
            osc.stop(time + this.stepDuration * 0.8);
        }
    }
}

// ----------------------------------------------------
// PARTICLE ENGINE
// ----------------------------------------------------
class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.color = '#fff';
        this.alpha = 1;
        this.decay = 0.02;
        this.size = 3;
        this.gravity = 0.05;
        this.isSparkle = false;
        this.isTear = false;
    }

    initExplosion(x, y, color, sizeMultiplier = 1) {
        this.x = x;
        this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.5 + Math.random() * 3.5) * sizeMultiplier;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed - (1 * sizeMultiplier);
        this.color = color;
        this.alpha = 1;
        this.decay = 0.015 + Math.random() * 0.02;
        this.size = (2 + Math.random() * 4) * sizeMultiplier;
        this.gravity = 0.08;
        this.isSparkle = false;
        this.isTear = false;
    }

    initSparkle(x, y) {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = - (0.2 + Math.random() * 0.8);
        this.color = Math.random() > 0.5 ? '#7b2cbf' : '#39ff14';
        this.alpha = 0.3 + Math.random() * 0.5;
        this.decay = 0.002 + Math.random() * 0.003;
        this.size = 1 + Math.random() * 3;
        this.gravity = 0;
        this.isSparkle = true;
        this.isTear = false;
    }

    initTear(x, y, dir) {
        this.x = x;
        this.y = y;
        this.vx = dir * (0.8 + Math.random() * 1.2);
        this.vy = - (1.0 + Math.random() * 1.5);
        this.color = '#4cc9f0';
        this.alpha = 1;
        this.decay = 0.03 + Math.random() * 0.02;
        this.size = 3 + Math.random() * 3;
        this.gravity = 0.15;
        this.isSparkle = false;
        this.isTear = true;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.alpha -= this.decay;
        return this.alpha > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        if (!this.isSparkle) {
            ctx.shadowBlur = 8;
            ctx.shadowColor = this.color;
        }
        ctx.beginPath();
        if (this.isTear) {
            // Tear droplet shape
            ctx.moveTo(this.x, this.y - this.size);
            ctx.quadraticCurveTo(this.x + this.size / 2, this.y + this.size / 2, this.x, this.y + this.size);
            ctx.quadraticCurveTo(this.x - this.size / 2, this.y + this.size / 2, this.x, this.y - this.size);
        } else {
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        }
        ctx.fill();
        ctx.restore();
    }
}

const particlePool = {
    pool: [],
    get() {
        return this.pool.length > 0 ? this.pool.pop() : new Particle();
    },
    recycle(p) {
        this.pool.push(p);
    }
};

// ----------------------------------------------------
// GAME FALLING OBJECT CLASS
// ----------------------------------------------------
class GameObject {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.type = null;
        this.size = 35;
        this.angle = 0;
        this.spinSpeed = 0;
        this.bobOffset = 0;
        this.bobSpeed = 0;
    }

    init(type, speedMultiplier, difficulty) {
        this.type = type;
        this.size = type.size;
        const playZoneWidth = 560;
        this.x = Math.random() * (playZoneWidth - this.size * 2) + this.size;
        this.y = -50;
        
        this.spinSpeed = (Math.random() - 0.5) * 0.08;
        this.angle = Math.random() * Math.PI * 2;
        
        let baseVy = 2.5 + Math.random() * 2.0;
        if (difficulty === 'medium') baseVy += 1.0;
        if (difficulty === 'hard') baseVy += 2.2;

        if (type.name === 'BALLS' || type.name === 'MASK' || type.name === 'WAND') {
            this.bobSpeed = 0.04 + Math.random() * 0.05;
            this.bobOffset = Math.random() * 100;
            this.vx = 0;
        } else {
            this.bobSpeed = 0;
            this.vx = (Math.random() - 0.5) * 0.5;
        }

        this.vy = baseVy * speedMultiplier;
    }

    update(magnetActive, basketX, slowmoActive) {
        const fallScale = slowmoActive && !this.type.positive ? 0.45 : 1.0;
        
        if (magnetActive && this.type.positive) {
            const dx = basketX - this.x;
            this.x += dx * 0.08;
        } else if (this.bobSpeed > 0) {
            this.bobOffset += this.bobSpeed;
            this.x += Math.sin(this.bobOffset) * 1.8;
        } else {
            this.x += this.vx;
        }

        this.y += this.vy * fallScale;
        this.angle += this.spinSpeed;
        const playZoneWidth = 560;
        this.x = Math.max(this.size / 2, Math.min(playZoneWidth - this.size / 2, this.x));
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        ctx.shadowColor = this.type.color;
        ctx.shadowBlur = 12;
        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.type.char, 0, 0);
        ctx.restore();
    }
}

const objectPool = {
    pool: [],
    get() {
        return this.pool.length > 0 ? this.pool.pop() : new GameObject();
    },
    recycle(obj) {
        this.pool.push(obj);
    }
};

// ----------------------------------------------------
// FLOATING FLOATING TEXTS
// ----------------------------------------------------
class FloatingText {
    constructor(x, y, text, color, isDouble = false) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.isDouble = isDouble;
        this.alpha = 1;
        this.vy = -1.3;
        this.scale = isDouble ? 1.4 : 1.0;
    }

    update() {
        this.y += this.vy;
        this.alpha -= 0.02;
        return this.alpha > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.shadowColor = '#000';
        ctx.shadowBlur = 4;
        ctx.font = `bold ${Math.round(20 * this.scale)}px var(--font-stats)`;
        ctx.textAlign = 'center';
        ctx.fillText(this.text, this.x, this.y);
        ctx.restore();
    }
}

// ----------------------------------------------------
// MAIN PERFORMANCE CONTROLLER
// ----------------------------------------------------
class CarnivalGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        this.sound = new SoundManager();

        this.state = 'start';
        this.score = 0;
        this.emotion = 75; // Mood scale: 0 to 100
        this.difficulty = 'easy';
        this.timeElapsed = 0;
        
        this.speedMultiplier = 1.0;
        this.difficultyBonus = 1.0;
        this.lastSpeedIncreaseTime = 0;

        // Controlled Character: The Joker
        this.basketX = BASE_WIDTH / 2;
        this.basketWidth = 110; // Hat catchment width
        this.basketHeight = 20;
        this.basketY = BASE_HEIGHT - 130; // Shifted up slightly to draw Joker beneath it
        this.keys = { ArrowLeft: false, ArrowRight: false, a: false, d: false };

        // Joker Body Dimensions
        this.jokerHeight = 100;
        this.jokerWidth = 55;
        this.walkCycle = 0;
        this.danceTimer = 0;
        
        // Character Backflip Trigger
        this.flipAngle = 0;
        this.isFlipped = false;

        // Entities lists
        this.objects = [];
        this.particles = [];
        this.floatingTexts = [];

        this.lastSpawnTime = 0;
        this.spawnInterval = 1400;

        this.stats = {
            positiveCaught: 0,
            positiveSpawned: 0,
            bombsEvaded: 0,
            happyCombo: 0,
            longestHappyCombo: 0,
            timeStarted: 0
        };

        this.powerupActive = null;
        this.powerupDuration = 0;
        this.powerupMaxDuration = 8000;

        // Meta States
        this.totalCoins = 0;
        this.highScore = 0;
        this.activeSkin = 'classic';
        this.unlockedSkins = ['classic'];
        this.activeTheme = 'classic-dark';
        this.unlockedAchievements = [];

        this.bgSparkles = [];
        this.initBackgroundSparkles();

        this.setupInputListeners();
        this.setupUIListeners();
        this.loadLocalStorage();
        this.updateDOM();

        window.addEventListener('resize', () => this.resizeCanvas());
        this.resizeCanvas();

        this.lastFrameTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
    }

    // ----------------------------------------------------
    // STORAGE & SYSTEM SETUP
    // ----------------------------------------------------
    loadLocalStorage() {
        try {
            this.highScore = parseInt(localStorage.getItem('joker_highscore_happy') || '0', 10);
            this.totalCoins = parseInt(localStorage.getItem('joker_total_coins_happy') || '0', 10);
            
            const savedSkins = localStorage.getItem('joker_unlocked_skins_happy');
            if (savedSkins) {
                const parsed = JSON.parse(savedSkins);
                if (Array.isArray(parsed)) this.unlockedSkins = parsed;
            }
            
            const activeSkin = localStorage.getItem('joker_active_skin_happy');
            if (activeSkin && this.unlockedSkins.includes(activeSkin)) this.activeSkin = activeSkin;

            const activeTheme = localStorage.getItem('joker_active_theme_happy');
            if (activeTheme) {
                this.activeTheme = activeTheme;
                document.body.className = `theme-${activeTheme}`;
            }

            const savedAchievements = localStorage.getItem('joker_unlocked_achievements_happy');
            if (savedAchievements) {
                const parsed = JSON.parse(savedAchievements);
                if (Array.isArray(parsed)) this.unlockedAchievements = parsed;
            }

            // Audio config
            const soundState = localStorage.getItem('joker_sound_enabled_happy');
            if (soundState !== null) this.sound.toggleSound(soundState === 'true');
            const musicState = localStorage.getItem('joker_music_enabled_happy');
            if (musicState !== null) this.sound.toggleMusic(musicState === 'true');
        } catch (e) {
            console.error("Error loading local storage:", e);
        }
    }

    saveLocalStorage() {
        try {
            localStorage.setItem('joker_highscore_happy', this.highScore.toString());
            localStorage.setItem('joker_total_coins_happy', this.totalCoins.toString());
            localStorage.setItem('joker_unlocked_skins_happy', JSON.stringify(this.unlockedSkins));
            localStorage.setItem('joker_active_skin_happy', this.activeSkin);
            localStorage.setItem('joker_active_theme_happy', this.activeTheme);
            localStorage.setItem('joker_unlocked_achievements_happy', JSON.stringify(this.unlockedAchievements));
            localStorage.setItem('joker_sound_enabled_happy', this.sound.enabled.toString());
            localStorage.setItem('joker_music_enabled_happy', this.sound.musicEnabled.toString());
        } catch (e) {
            console.error(e);
        }
    }

    resizeCanvas() {
        const rect = this.canvas.parentNode.getBoundingClientRect();
        let width = rect.width;
        let height = rect.width * (BASE_HEIGHT / BASE_WIDTH);
        if (height > rect.height) {
            height = rect.height;
            width = height * (BASE_WIDTH / BASE_HEIGHT);
        }
        this.canvas.style.width = `${width}px`;
        this.canvas.style.height = `${height}px`;
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = BASE_WIDTH * dpr;
        this.canvas.height = BASE_HEIGHT * dpr;
        this.ctx.scale(dpr, dpr);
    }

    initBackgroundSparkles() {
        for (let i = 0; i < 40; i++) {
            const p = new Particle();
            p.initSparkle(Math.random() * BASE_WIDTH, Math.random() * BASE_HEIGHT);
            p.alpha = Math.random();
            this.bgSparkles.push(p);
        }
    }

    // ----------------------------------------------------
    // EMOTIONAL STATE GETTER
    // ----------------------------------------------------
    getMoodState() {
        if (this.emotion >= EMOTIONS.SUPER_EXCITED.min) return EMOTIONS.SUPER_EXCITED;
        if (this.emotion >= EMOTIONS.VERY_HAPPY.min) return EMOTIONS.VERY_HAPPY;
        if (this.emotion >= EMOTIONS.HAPPY.min) return EMOTIONS.HAPPY;
        if (this.emotion >= EMOTIONS.WORRIED.min) return EMOTIONS.WORRIED;
        if (this.emotion >= EMOTIONS.SAD.min) return EMOTIONS.SAD;
        if (this.emotion >= EMOTIONS.CRYING.min) return EMOTIONS.CRYING;
        return EMOTIONS.FAILED;
    }

    // ----------------------------------------------------
    // CONTROLS & LISTENERS
    // ----------------------------------------------------
    setupInputListeners() {
        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            if (e.key === 'ArrowLeft' || key === 'a') this.keys.ArrowLeft = true;
            if (e.key === 'ArrowRight' || key === 'd') this.keys.ArrowRight = true;
            if (e.key === 'Escape' || e.key === 'p') {
                if (this.state === 'playing') this.pauseGame();
                else if (this.state === 'paused') this.resumeGame();
                else if (this.state === 'gameover') {
                    this.sound.playClick();
                    this.quitToMainMenu();
                }
            }
            if ((e.code === 'Space' || e.key === ' ') && this.state === 'gameover') {
                e.preventDefault();
                this.sound.playClick();
                this.startGame();
            }
        });

        window.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            if (e.key === 'ArrowLeft' || key === 'a') this.keys.ArrowLeft = false;
            if (e.key === 'ArrowRight' || key === 'd') this.keys.ArrowRight = false;
        });

        // Click to restart if gameover
        const container = document.getElementById('game-container');
        container.addEventListener('click', (e) => {
            if (this.state === 'gameover' && !e.target.closest('button')) {
                this.sound.playClick();
                this.startGame();
            }
        });

        // Mouse run control (listens on window to track cursor movements outside playing boundaries)
        window.addEventListener('mousemove', (e) => {
            if (this.state !== 'playing' || this.emotion <= 0) return;
            const rect = this.canvas.getBoundingClientRect();
            const relativeX = e.clientX - rect.left;
            const logicalX = (relativeX / rect.width) * BASE_WIDTH;
            
            // Speed factor limits dragging responsiveness based on mood
            const mood = this.getMoodState();
            const targetX = logicalX - this.basketWidth / 2;
            const dx = targetX - this.basketX;
            
            // Sluggish tracking delay when sad
            const lag = mood.id === 6 ? 0.12 : (mood.id === 5 ? 0.28 : (mood.id === 4 ? 0.55 : 1.0));
            this.basketX += dx * lag;
            this.keepBasketInBounds();
        });

        // Mobile swipe/drag control (listens on window to track drag gestures outside container)
        const handleTouch = (e) => {
            this.sound.init();
            if (this.state !== 'playing' || this.emotion <= 0) return;
            if (e.touches.length > 0) {
                const rect = this.canvas.getBoundingClientRect();
                const relativeX = e.touches[0].clientX - rect.left;
                const logicalX = (relativeX / rect.width) * BASE_WIDTH;
                const mood = this.getMoodState();
                const targetX = logicalX - this.basketWidth / 2;
                const dx = targetX - this.basketX;
                const lag = mood.id === 6 ? 0.12 : (mood.id === 5 ? 0.28 : (mood.id === 4 ? 0.55 : 1.0));
                this.basketX += dx * lag;
                this.keepBasketInBounds();
            }
        };

        window.addEventListener('touchstart', handleTouch, { passive: true });
        window.addEventListener('touchmove', handleTouch, { passive: true });
    }

    keepBasketInBounds() {
        const playZoneWidth = 560;
        this.basketX = Math.max(0, Math.min(playZoneWidth - this.basketWidth, this.basketX));
    }

    setupUIListeners() {
        // Toggle sound click handlers
        const soundBtn = document.getElementById('btn-toggle-sound');
        soundBtn.addEventListener('click', () => {
            this.sound.playClick();
            const isSoundOn = this.sound.toggleSound();
            soundBtn.textContent = `🔊 Sound: ${isSoundOn ? 'ON' : 'OFF'}`;
            this.saveLocalStorage();
        });

        const musicBtn = document.getElementById('btn-toggle-music');
        musicBtn.addEventListener('click', () => {
            this.sound.playClick();
            const isMusicOn = this.sound.toggleMusic();
            musicBtn.textContent = `🎵 Music: ${isMusicOn ? 'ON' : 'OFF'}`;
            this.saveLocalStorage();
        });

        // Start Performance
        document.getElementById('btn-play').addEventListener('click', () => {
            this.sound.playClick();
            this.startGame();
        });

        document.getElementById('btn-skins').addEventListener('click', () => {
            this.sound.playClick();
            this.openSkinsMenu();
        });

        document.getElementById('btn-achievements').addEventListener('click', () => {
            this.sound.playClick();
            this.openAchievementsMenu();
        });

        document.getElementById('btn-how').addEventListener('click', () => {
            this.sound.playClick();
            this.showScreenOverlay('screen-instructions');
        });

        // Modal close buttons
        document.getElementById('btn-close-skins').addEventListener('click', () => {
            this.sound.playClick();
            this.closeScreenOverlay('screen-skins');
        });

        document.getElementById('btn-close-achievements').addEventListener('click', () => {
            this.sound.playClick();
            this.closeScreenOverlay('screen-achievements');
        });

        document.getElementById('btn-close-instructions').addEventListener('click', () => {
            this.sound.playClick();
            this.closeScreenOverlay('screen-instructions');
        });

        // Pause Action Buttons
        document.getElementById('btn-pause-hud').addEventListener('click', () => {
            this.sound.playClick();
            this.pauseGame();
        });

        document.getElementById('btn-resume').addEventListener('click', () => {
            this.sound.playClick();
            this.resumeGame();
        });

        document.getElementById('btn-restart-pause').addEventListener('click', () => {
            this.sound.playClick();
            this.closeScreenOverlay('screen-pause');
            this.startGame();
        });

        document.getElementById('btn-menu-pause').addEventListener('click', () => {
            this.sound.playClick();
            this.closeScreenOverlay('screen-pause');
            this.quitToMainMenu();
        });

        // Concluded Perform Actions
        document.getElementById('btn-play-again').addEventListener('click', () => {
            this.sound.playClick();
            // Open curtains instantly on new start
            document.getElementById('game-container').classList.remove('curtains-closed');
            this.closeScreenOverlay('screen-game-over');
            this.startGame();
        });

        document.getElementById('btn-home-over').addEventListener('click', () => {
            this.sound.playClick();
            document.getElementById('game-container').classList.remove('curtains-closed');
            this.closeScreenOverlay('screen-game-over');
            this.quitToMainMenu();
        });

        // Shop skins equipping/purchases
        document.getElementById('skins-grid-container').addEventListener('click', (e) => {
            const btn = e.target.closest('.purchase-skin-btn');
            if (!btn) return;
            this.sound.playClick();
            
            const skinId = btn.dataset.skinId;
            const skin = JOKER_SKINS.find(s => s.id === skinId);
            if (!skin) return;

            if (this.unlockedSkins.includes(skinId)) {
                this.activeSkin = skinId;
                this.renderSkinsShop();
                this.saveLocalStorage();
            } else {
                if (this.totalCoins >= skin.cost) {
                    this.totalCoins -= skin.cost;
                    this.unlockedSkins.push(skinId);
                    this.activeSkin = skinId;
                    this.renderSkinsShop();
                    this.checkAchievements('coins');
                    this.saveLocalStorage();
                    this.updateDOM();
                } else {
                    this.showToast('Not enough coins!');
                }
            }
        });

        // Themes equipping
        const themeCards = document.querySelectorAll('.theme-card');
        themeCards.forEach(card => {
            const btn = card.querySelector('.select-theme-btn');
            btn.addEventListener('click', () => {
                this.sound.playClick();
                const themeId = card.dataset.theme;
                themeCards.forEach(c => c.classList.remove('active'));
                card.classList.add('active');
                this.activeTheme = themeId;
                document.body.className = `theme-${themeId}`;
                this.saveLocalStorage();
            });
        });

        // Tabs
        const tabBtns = document.querySelectorAll('.shop-tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.sound.playClick();
                tabBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                const tabId = btn.dataset.tab;
                document.getElementById('shop-tab-skins').classList.toggle('hidden', tabId !== 'skins');
                document.getElementById('shop-tab-themes').classList.toggle('hidden', tabId !== 'themes');
            });
        });

        // Daily Reward Claim
        document.getElementById('btn-claim-daily').addEventListener('click', () => {
            this.sound.playClick();
            this.claimDailyReward();
        });
    }

    updateDifficultyWeights() {
        if (this.difficulty === 'easy') {
            this.spawnInterval = 1450;
            this.difficultyBonus = 1.0;
        } else if (this.difficulty === 'medium') {
            this.spawnInterval = 1100;
            this.difficultyBonus = 1.3;
        } else {
            this.spawnInterval = 780;
            this.difficultyBonus = 1.8;
        }
    }

    updateDOM() {
        document.getElementById('start-coins-val').textContent = this.totalCoins.toLocaleString();
        document.getElementById('shop-coins-val').textContent = this.totalCoins.toLocaleString();
        document.getElementById('hud-highscore-val').textContent = this.highScore.toLocaleString();
        
        document.getElementById('btn-toggle-sound').textContent = `🔊 Sound: ${this.sound.enabled ? 'ON' : 'OFF'}`;
        document.getElementById('btn-toggle-music').textContent = `🎵 Music: ${this.sound.musicEnabled ? 'ON' : 'OFF'}`;

        const themeCards = document.querySelectorAll('.theme-card');
        themeCards.forEach(card => {
            card.classList.toggle('active', card.dataset.theme === this.activeTheme);
        });

        this.updateDailyRewardButton();
    }

    updateDailyRewardButton() {
        const claimBtn = document.getElementById('btn-claim-daily');
        const statusText = document.getElementById('daily-status');
        const lastClaim = parseInt(localStorage.getItem('joker_last_claim_happy') || '0', 10);
        const now = Date.now();
        const oneDay = 86400000;

        if (now - lastClaim >= oneDay) {
            claimBtn.disabled = false;
            claimBtn.textContent = 'Claim Free Coins';
            statusText.textContent = 'Gift Box is waiting at the circus gates!';
        } else {
            claimBtn.disabled = true;
            const remaining = oneDay - (now - lastClaim);
            
            if (this.dailyTimerInterval) clearInterval(this.dailyTimerInterval);
            this.dailyTimerInterval = setInterval(() => {
                const uNow = Date.now();
                const uRem = oneDay - (uNow - lastClaim);
                if (uRem <= 0) {
                    clearInterval(this.dailyTimerInterval);
                    this.updateDailyRewardButton();
                } else {
                    const hours = Math.floor(uRem / 3600000);
                    const mins = Math.floor((uRem % 3600000) / 60000);
                    const secs = Math.floor((uRem % 60000) / 1000);
                    claimBtn.textContent = `Claim in ${hours}h ${mins}m ${secs}s`;
                }
            }, 1000);

            const hours = Math.floor(remaining / 3600000);
            const mins = Math.floor((remaining % 3600000) / 60000);
            claimBtn.textContent = `Claim in ${hours}h ${mins}m`;
            statusText.textContent = 'Come back tomorrow for another act!';
        }
    }

    claimDailyReward() {
        const now = Date.now();
        localStorage.setItem('joker_last_claim_happy', now.toString());
        const coinsGift = Math.floor(100 + Math.random() * 200);
        this.totalCoins += coinsGift;
        this.checkAchievements('coins');
        this.saveLocalStorage();
        this.updateDOM();
        this.sound.playPowerup();
        
        const claimBtnRect = document.getElementById('btn-claim-daily').getBoundingClientRect();
        const containerRect = document.getElementById('game-container').getBoundingClientRect();
        const triggerX = claimBtnRect.left + claimBtnRect.width / 2 - containerRect.left;
        const triggerY = claimBtnRect.top - containerRect.top;
        
        for (let i = 0; i < 30; i++) {
            const p = particlePool.get();
            p.initExplosion(triggerX, triggerY, '#ffd166', 1.2);
            this.particles.push(p);
        }

        this.showToast(`+${coinsGift} Circus Coins! 🪙`);
        this.updateDailyRewardButton();
    }

    showToast(message) {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.remove('hidden');
        void toast.offsetWidth;
        toast.style.animation = 'none';
        void toast.offsetHeight;
        toast.style.animation = 'toast-fade 2s ease forwards';
        setTimeout(() => toast.classList.add('hidden'), 2000);
    }

    showScreenOverlay(id) {
        document.getElementById(id).classList.remove('hidden');
    }

    closeScreenOverlay(id) {
        document.getElementById(id).classList.add('hidden');
    }

    openSkinsMenu() {
        this.renderSkinsShop();
        this.showScreenOverlay('screen-skins');
    }

    renderSkinsShop() {
        const container = document.getElementById('skins-grid-container');
        container.innerHTML = '';

        JOKER_SKINS.forEach(skin => {
            const isUnlocked = this.unlockedSkins.includes(skin.id);
            const isActive = this.activeSkin === skin.id;
            let btnClass = 'purchase-skin-btn menu-btn ';
            let btnText = '';

            if (isActive) {
                btnClass += 'play-btn';
                btnText = 'EQUIPPED';
            } else if (isUnlocked) {
                btnClass += 'secondary-btn';
                btnText = 'EQUIP';
            } else {
                btnClass += 'secondary-btn';
                btnText = `🛒 Buy: 🪙 ${skin.cost}`;
            }

            const card = document.createElement('div');
            card.className = `shop-card skin-card ${isActive ? 'active' : ''}`;
            
            card.innerHTML = `
                <h3>${skin.name}</h3>
                <p>${skin.desc}</p>
                <div class="color-preview">
                    <span style="background: ${skin.primary};"></span>
                    <span style="background: ${skin.secondary};"></span>
                </div>
                <div style="font-size: 0.8rem; color: var(--secondary-color); font-family: var(--font-stats);">Coin Reward: ${skin.mult}x</div>
                <button class="${btnClass}" data-skin-id="${skin.id}">${btnText}</button>
            `;
            container.appendChild(card);
        });
    }

    openAchievementsMenu() {
        const list = document.getElementById('achievements-list');
        list.innerHTML = '';

        let unlockedCount = 0;
        ACHIEVEMENTS_DB.forEach(ach => {
            const isUnlocked = this.unlockedAchievements.includes(ach.id);
            if (isUnlocked) unlockedCount++;

            const item = document.createElement('div');
            item.className = `achievement-item ${isUnlocked ? 'unlocked' : ''}`;
            item.innerHTML = `
                <div class="achievement-icon">${ach.icon}</div>
                <div class="achievement-info">
                    <h4>${ach.title}</h4>
                    <p>${ach.desc}</p>
                </div>
                <div class="achievement-badge">${isUnlocked ? 'UNLOCKED' : `+🪙 ${ach.reward}`}</div>
            `;
            list.appendChild(item);
        });

        document.getElementById('achievements-unlocked-count').textContent = unlockedCount;
        document.getElementById('achievements-total-count').textContent = ACHIEVEMENTS_DB.length;
        const pct = (unlockedCount / ACHIEVEMENTS_DB.length) * 100;
        document.getElementById('achievements-progress-bar').style.width = `${pct}%`;

        this.showScreenOverlay('screen-achievements');
    }

    // ----------------------------------------------------
    // PERFORMANCE MECHANICS
    // ----------------------------------------------------
    startGame() {
        this.sound.init();
        
        this.state = 'playing';
        this.score = 0;
        this.emotion = 75; // Starts at 75% (Happy)
        
        this.timeElapsed = 0;
        this.speedMultiplier = 1.0;
        this.difficultyBonus = 1.0;
        this.lastSpeedIncreaseTime = 0;

        this.basketX = BASE_WIDTH / 2 - this.basketWidth / 2;
        
        this.powerupActive = null;
        this.powerupDuration = 0;
        this.isFlipped = false;
        this.flipAngle = 0;

        this.objects.forEach(obj => objectPool.recycle(obj));
        this.objects = [];
        this.floatingTexts = [];
        
        this.stats.positiveCaught = 0;
        this.stats.positiveSpawned = 0;
        this.stats.bombsEvaded = 0;
        this.stats.happyCombo = 0;
        this.stats.longestHappyCombo = 0;
        this.stats.timeStarted = performance.now();

        this.updateDifficultyWeights();

        this.canvas.classList.remove('hidden');
        document.getElementById('hud').classList.remove('hidden');
        document.getElementById('game-container').classList.remove('curtains-closed');
        
        this.closeScreenOverlay('screen-start');
        this.closeScreenOverlay('screen-game-over');
        this.closeScreenOverlay('screen-pause');
        
        this.updateHUDHappiness();
        document.getElementById('score-val').textContent = '0';
        document.getElementById('combo-val').textContent = '0';
    }

    pauseGame() {
        if (this.state !== 'playing') return;
        this.state = 'paused';
        this.showScreenOverlay('screen-pause');
        if (this.sound.musicSeq) this.sound.musicSeq.stop();
    }

    resumeGame() {
        if (this.state !== 'paused') return;
        this.state = 'playing';
        this.closeScreenOverlay('screen-pause');
        this.lastFrameTime = performance.now();
        if (this.sound.musicEnabled && this.sound.musicSeq) {
            this.sound.musicSeq.start();
        }
    }

    quitToMainMenu() {
        this.state = 'start';
        this.canvas.classList.add('hidden');
        document.getElementById('hud').classList.add('hidden');
        document.getElementById('powerup-bar-container').classList.add('hidden');
        this.showScreenOverlay('screen-start');
        this.objects.forEach(obj => objectPool.recycle(obj));
        this.objects = [];
        this.floatingTexts = [];
        if (this.sound.musicSeq) this.sound.musicSeq.stop();
        
        // Reset emotional filter and curtains on exit
        const container = document.getElementById('game-container');
        container.classList.remove('curtains-closed');
        container.style.setProperty('--game-grayscale', '0%');
        container.style.setProperty('--game-brightness', '100%');
    }

    gameOver() {
        this.state = 'gameover';
        this.sound.playGameOver();
        if (this.sound.musicSeq) this.sound.musicSeq.stop();

        try {
            const currentSkin = JOKER_SKINS.find(s => s.id === this.activeSkin) || JOKER_SKINS[0];
            const coinFormula = Math.round((this.score * 0.12 + this.stats.positiveCaught * 1.5) * currentSkin.mult);
            this.totalCoins += coinFormula;
            
            let isNewHigh = false;
            if (this.score > this.highScore) {
                this.highScore = this.score;
                isNewHigh = true;
            }

            this.saveLocalStorage();
            this.updateDOM();

            // Concluded Stats safely
            const statScore = document.getElementById('stat-score');
            if (statScore) statScore.textContent = this.score;
            
            const statHigh = document.getElementById('stat-highscore');
            if (statHigh) {
                if (isNewHigh) {
                    statHigh.classList.add('neon-green-glow');
                    statHigh.innerHTML = `${this.highScore} <span style="font-size: 0.8rem; color:#39ff14;">NEW!</span>`;
                } else {
                    statHigh.classList.remove('neon-green-glow');
                    statHigh.textContent = this.highScore;
                }
            }
            
            const finalTime = Math.floor((performance.now() - this.stats.timeStarted) / 1000);
            const mins = Math.floor(finalTime / 60).toString().padStart(2, '0');
            const secs = (finalTime % 60).toString().padStart(2, '0');
            const statTime = document.getElementById('stat-time');
            if (statTime) statTime.textContent = `${mins}:${secs}`;
            
            const accuracy = this.stats.positiveSpawned > 0 
                ? Math.round((this.stats.positiveCaught / this.stats.positiveSpawned) * 100) 
                : 0;
            const statAcc = document.getElementById('stat-accuracy');
            if (statAcc) statAcc.textContent = `${accuracy}%`;
            
            const statCaught = document.getElementById('stat-caught');
            if (statCaught) statCaught.textContent = this.stats.positiveCaught;
            
            const statCoins = document.getElementById('stat-coins');
            if (statCoins) statCoins.textContent = `+🪙 ${coinFormula}`;

            // Show Concluded Rating Stars and title
            this.concludePerformanceRating(accuracy, finalTime);
        } catch (err) {
            console.error("Error setting game over stats:", err);
        }

        // Hide HUD
        try {
            const hudEl = document.getElementById('hud');
            if (hudEl) hudEl.classList.add('hidden');
            const pbEl = document.getElementById('powerup-bar-container');
            if (pbEl) pbEl.classList.add('hidden');
        } catch (err) {
            console.error("Error hiding HUD on game over:", err);
        }
        
        // Show game over modal screen directly (instant, no curtains)!
        this.showScreenOverlay('screen-game-over');
    }

    concludePerformanceRating(accuracy, time) {
        try {
            // Star calculation formula based on performance
            const finalPerformanceVal = (this.score * 0.45) + (this.stats.longestHappyCombo * 12) + (accuracy * 2);
            let starsCount = 1;
            let ratingTitle = 'THE AUDIENCE BOOED... 🍅';
            let taunt = '"Aw... Let\'s wipe away the tears and try again!"';

            if (finalPerformanceVal >= 800) {
                starsCount = 5;
                ratingTitle = '⭐ LEGENDARY PERFORMER! ⭐';
                taunt = '"Sensational show! The audience is throwing golden bouquets!"';
            } else if (finalPerformanceVal >= 500) {
                starsCount = 4;
                ratingTitle = '🌟 AMAZING SHOW! 🌟';
                taunt = '"Brilliant acts! A standing ovation from the crowd!"';
            } else if (finalPerformanceVal >= 300) {
                starsCount = 3;
                ratingTitle = '🎪 GREAT PERFORMANCE! 🎪';
                taunt = '"Well done! The circus tent was full of laughs and cheers!"';
            } else if (finalPerformanceVal >= 120) {
                starsCount = 2;
                ratingTitle = '🤹 GOOD ATTEMPT 🤹';
                taunt = '"Decent try, but the Joker had a few slips on stage."';
            }

            // Generate stars DOM list
            const starsContainer = document.getElementById('rating-stars-list');
            if (starsContainer) {
                starsContainer.innerHTML = '';
                for (let i = 1; i <= 5; i++) {
                    const span = document.createElement('span');
                    span.textContent = '⭐';
                    if (i <= starsCount) {
                        span.className = 'lit';
                        span.style.animationDelay = `${i * 0.15}s`;
                    }
                    starsContainer.appendChild(span);
                }
            }

            const ratingTxt = document.getElementById('rating-text-val');
            if (ratingTxt) ratingTxt.textContent = ratingTitle;
            
            const tauntTxt = document.getElementById('game-over-taunt');
            if (tauntTxt) tauntTxt.textContent = taunt;

            // Perform achievements checking
            this.checkAchievements('score');
            this.checkAchievements('time', time);
        } catch (err) {
            console.error("Error building performance rating stars:", err);
        }
    }

    shareScore() {
        const text = `🎪 Keep the Joker Happy! I got ${this.score} pts with a ${this.stats.longestHappyCombo}x Happy Streak at the Grand Magic Circus! 🤹🎪`;
        try {
            navigator.clipboard.writeText(text).then(() => {
                this.showToast('Copied to clipboard!');
            }, () => {
                this.showToast('Sharing failed.');
            });
        } catch (e) {
            this.showToast('Sharing failed.');
        }
    }

    checkAchievements(type, paramVal = null) {
        ACHIEVEMENTS_DB.forEach(ach => {
            if (this.unlockedAchievements.includes(ach.id)) return;

            let matches = false;
            if (ach.type === 'score' && type === 'score' && this.score >= ach.target) matches = true;
            if (ach.type === 'combo' && type === 'combo' && this.stats.longestHappyCombo >= ach.target) matches = true;
            if (ach.type === 'time' && type === 'time' && paramVal >= ach.target) matches = true;
            if (ach.type === 'coins' && type === 'coins' && this.totalCoins >= ach.target) matches = true;
            if (ach.type === 'dodge' && type === 'dodge' && this.stats.bombsEvaded >= ach.target) matches = true;
            if (ach.type === 'shield' && type === 'shield') matches = true;

            if (matches) {
                this.unlockedAchievements.push(ach.id);
                this.totalCoins += ach.reward;
                this.saveLocalStorage();
                this.showToast(`🏆 Act Unlocked: ${ach.title} (+🪙 ${ach.reward})`);
            }
        });
    }

    updateDifficultySpeed(dt) {
        this.timeElapsed += dt;
        const seconds = Math.floor(this.timeElapsed / 1000);
        
        if (seconds > 0 && seconds % 20 === 0 && seconds !== this.lastSpeedIncreaseTime) {
            this.lastSpeedIncreaseTime = seconds;
            this.speedMultiplier += 0.12;
            this.showToast('🎪 COMPLEXITY INCREASING!');
            this.sound.playPowerup();
        }

        // Format duration timer (HUD doesn't use it, but game Concluded uses it)
    }

    // ----------------------------------------------------
    // SPAWNING
    // ----------------------------------------------------
    spawnRandomObject() {
        const type = this.getRandomObjectType();
        const obj = objectPool.get();
        obj.init(type, this.speedMultiplier, this.difficulty);
        this.objects.push(obj);

        if (type.positive) {
            this.stats.positiveSpawned++;
        }
    }

    getRandomObjectType() {
        let totalWeight = 0;
        for (let key in OBJECT_TYPES) {
            totalWeight += OBJECT_TYPES[key].spawnWeight;
        }
        let rand = Math.random() * totalWeight;
        let sum = 0;
        for (let key in OBJECT_TYPES) {
            sum += OBJECT_TYPES[key].spawnWeight;
            if (rand <= sum) return OBJECT_TYPES[key];
        }
        return OBJECT_TYPES.BALLOON;
    }

    // ----------------------------------------------------
    // UPDATER TICKS
    // ----------------------------------------------------
    loop(timestamp) {
        const dt = timestamp - this.lastFrameTime;
        this.lastFrameTime = timestamp;

        if (this.state === 'playing') {
            this.update(dt);
            this.draw();
        } else if (this.state === 'concluding') {
            this.updateConcluding(dt);
            this.draw();
        } else if (this.state === 'start') {
            this.updateStartScreen(dt);
            this.drawStartScreen();
        } else if (this.state === 'paused') {
            this.draw();
        } else if (this.state === 'gameover') {
            this.draw();
        }

        requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
        this.updateDifficultySpeed(dt);

        // Passive mood decay over time (scaled with speed/difficulty multiplier)
        const decayPerSecond = 1.2 * this.speedMultiplier;
        this.adjustJokerHappiness(-(decayPerSecond * dt) / 1000);

        // Powerup timers
        if (this.powerupActive) {
            this.powerupDuration -= dt;
            const barContainer = document.getElementById('powerup-bar-container');
            const progress = document.getElementById('powerup-progress');
            
            if (this.powerupDuration <= 0) {
                barContainer.classList.add('hidden');
                this.powerupActive = null;
            } else {
                barContainer.classList.remove('hidden');
                document.getElementById('powerup-label').textContent = `${this.powerupActive.toUpperCase()} ACTIVE`;
                const pct = (this.powerupDuration / this.powerupMaxDuration) * 100;
                progress.style.width = `${pct}%`;
            }
        }

        // Steer Joker body using keys
        const mood = this.getMoodState();
        if (this.emotion > 0) {
            const moveSpeed = mood.speed; // Bound to mood state!
            let dx = 0;
            if (this.keys.ArrowLeft || this.keys.a) {
                dx = -moveSpeed;
                this.walkCycle += 0.25;
            }
            if (this.keys.ArrowRight || this.keys.d) {
                dx = moveSpeed;
                this.walkCycle += 0.25;
            }
            this.basketX += dx;
            this.keepBasketInBounds();

            // Set background music tempo & violin switches based on mood!
            if (this.sound.musicSeq) {
                this.sound.musicSeq.setMood(this.emotion <= 40); // Sad track at <= 40%
            }
        }

        // Trigger dynamic color filtering on game elements
        // Dim elements and fade out colors as Joker grows sadder
        const grayscaleAmt = Math.max(0, (60 - this.emotion) * 1.5);
        const brightnessAmt = Math.max(40, 40 + this.emotion * 0.6);
        const container = document.getElementById('game-container');
        container.style.setProperty('--game-grayscale', `${grayscaleAmt}%`);
        container.style.setProperty('--game-brightness', `${brightnessAmt}%`);

        // Spawner
        const now = performance.now();
        if (now - this.lastSpawnTime >= this.spawnInterval) {
            this.lastSpawnTime = now;
            this.spawnRandomObject();
            if (this.difficulty === 'hard' && Math.random() > 0.6) {
                this.spawnRandomObject();
            }
        }

        // Entities update
        // 1. Objects
        for (let i = this.objects.length - 1; i >= 0; i--) {
            const obj = this.objects[i];
            obj.update(
                this.powerupActive === 'magnet',
                this.basketX + this.basketWidth / 2,
                this.powerupActive === 'slowmo'
            );

            // Colision check with Joker's Hat Catchment
            if (this.checkCollision(obj)) {
                this.handleItemCollision(obj);
                objectPool.recycle(obj);
                this.objects.splice(i, 1);
            } else if (obj.y > BASE_HEIGHT + 30) {
                // Fallen out of screen
                if (obj.type.positive) {
                    // Audience boos if prop falls on floor!
                    this.adjustJokerHappiness(-3);
                    this.stats.happyCombo = 0;
                    document.getElementById('combo-val').textContent = '0';
                    this.floatingTexts.push(new FloatingText(obj.x, BASE_HEIGHT - 35, 'MISSED!  Boo', '#ff003c'));
                    this.sound.playSadBump();
                } else {
                    // Traps avoided successfully
                    this.stats.bombsEvaded++;
                    this.adjustJokerHappiness(1); // Small mood recovery
                    this.checkAchievements('dodge');
                }
                objectPool.recycle(obj);
                this.objects.splice(i, 1);
            }
        }

        // Crying: shoot teardrop streams from sides of eyes on the stage!
        if (mood.id === 6 && Math.random() > 0.65) {
            const tearXLeft = 680 - 11;
            const tearXRight = 680 + 11;
            const tearY = 368; // Eye level on stage pedestal
            
            const pLeft = particlePool.get();
            pLeft.initTear(tearXLeft, tearY, -1);
            this.particles.push(pLeft);
            
            const pRight = particlePool.get();
            pRight.initTear(tearXRight, tearY, 1);
            this.particles.push(pRight);
        }

        // Backflip rotations
        if (this.isFlipped) {
            this.flipAngle += 0.2;
            if (this.flipAngle >= Math.PI * 2) {
                this.flipAngle = 0;
                this.isFlipped = false;
            }
        }

        // 2. Particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            if (!this.particles[i].update()) {
                particlePool.recycle(this.particles[i]);
                this.particles.splice(i, 1);
            }
        }

        // 3. Texts
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            if (!this.floatingTexts[i].update()) {
                this.floatingTexts.splice(i, 1);
            }
        }
    }

    checkCollision(obj) {
        // Hat top landing surface boundaries
        const objLeft = obj.x - obj.size / 2 + 5;
        const objRight = obj.x + obj.size / 2 - 5;
        const objBottom = obj.y + obj.size / 2;

        const hatLeft = this.basketX;
        const hatRight = this.basketX + this.basketWidth;
        const hatTop = this.basketY;
        const hatBottom = this.basketY + this.basketHeight;

        return objBottom >= hatTop && 
               objBottom <= hatBottom + 12 &&
               objRight >= hatLeft && 
               objLeft <= hatRight;
    }

    handleItemCollision(obj) {
        const item = obj.type;

        // Shield blocks hit
        if (!item.positive && this.powerupActive === 'shield') {
            this.powerupActive = null;
            document.getElementById('powerup-bar-container').classList.add('hidden');
            this.sound.playShieldBlock();
            this.spawnExplosionParticles(obj.x, obj.y, '#00f0ff', 12, 1.4);
            this.floatingTexts.push(new FloatingText(obj.x, obj.y - 20, 'BLOCKED 🛡️', '#00f0ff'));
            this.checkAchievements('shield');
            return;
        }

        if (item.positive) {
            // Success Catches
            this.stats.positiveCaught++;
            this.stats.happyCombo++;
            this.stats.longestHappyCombo = Math.max(this.stats.longestHappyCombo, this.stats.happyCombo);
            document.getElementById('combo-val').textContent = this.stats.happyCombo;

            // Trigger happy arpeggio or powerup
            if (item.powerup) {
                this.powerupActive = item.powerup;
                this.powerupDuration = this.powerupMaxDuration;
                this.sound.playPowerup();
                this.spawnExplosionParticles(obj.x, obj.y, item.color, 18, 1.3);
                this.floatingTexts.push(new FloatingText(obj.x, obj.y - 20, `${item.name}!`, item.color));
            } else {
                const doubleScale = this.powerupActive === 'double' ? 2 : 1;
                const happinessGained = item.emotionImpact * doubleScale;
                this.adjustJokerHappiness(happinessGained);

                const pointsEarned = Math.round(item.points * doubleScale * this.difficultyBonus);
                this.score += pointsEarned;
                document.getElementById('score-val').textContent = this.score;

                this.sound.playCatch();
                this.spawnExplosionParticles(obj.x, obj.y, item.color, 10, 1.0);
                
                // Backflip arpeggio trigger on entering super excited
                if (this.emotion >= 96 && !this.isFlipped && Math.random() > 0.4) {
                    this.isFlipped = true;
                    this.flipAngle = 0;
                    this.sound.playPowerup();
                }

                this.floatingTexts.push(new FloatingText(
                    obj.x, 
                    obj.y - 20, 
                    `+${pointsEarned} pts`, 
                    item.color,
                    this.powerupActive === 'double'
                ));
            }
            this.checkAchievements('combo');
        } else {
            // Traps Hit
            this.stats.happyCombo = 0;
            document.getElementById('combo-val').textContent = '0';

            const doubleScale = this.powerupActive === 'double' ? 2 : 1; // Double score doesn't double trap hurts
            this.adjustJokerHappiness(item.emotionImpact);

            if (item.name === 'BOMB') {
                this.sound.playExplosion();
                this.triggerScreenShake();
                this.spawnExplosionParticles(obj.x, obj.y, '#ff4a22', 25, 2.5);
                this.floatingTexts.push(new FloatingText(obj.x, obj.y - 20, 'KABOOM! 💣', '#ff003c'));
            } else {
                this.sound.playSadBump();
                this.spawnExplosionParticles(obj.x, obj.y, item.color, 10, 1.1);
                this.floatingTexts.push(new FloatingText(obj.x, obj.y - 20, `${item.name}!`, '#ff3c00'));
            }
        }
    }

    adjustJokerHappiness(amount) {
        this.emotion = Math.max(0, Math.min(100, this.emotion + amount));
        this.updateHUDHappiness();
        
        if (this.emotion <= 0) {
            this.startConcludingSequence();
        }
    }

    startConcludingSequence() {
        this.state = 'concluding';
        this.concludeTimer = 2200; // 2.2s blushing/embarrassment animation
        this.sound.playFrighten(); // Emphasized shock sound
        
        // Clear falling objects
        this.objects.forEach(obj => objectPool.recycle(obj));
        this.objects = [];
    }

    updateConcluding(dt) {
        this.concludeTimer -= dt;
        
        // Update particles (flying teardrops)
        for (let i = this.particles.length - 1; i >= 0; i--) {
            if (!this.particles[i].update()) {
                particlePool.recycle(this.particles[i]);
                this.particles.splice(i, 1);
            }
        }
        
        // Update floating texts
        for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
            if (!this.floatingTexts[i].update()) {
                this.floatingTexts.splice(i, 1);
            }
        }
        
        if (this.concludeTimer <= 0) {
            this.gameOver();
        }
    }

    updateHUDHappiness() {
        const mood = this.getMoodState();
        
        // Update label text
        document.getElementById('mood-label').textContent = mood.label;
        document.getElementById('mood-label').className = 'hud-label';
        
        // Update fill bar style & width
        const barFill = document.getElementById('happiness-bar-fill');
        barFill.style.width = `${this.emotion}%`;
        barFill.style.background = `linear-gradient(90deg, ${mood.color}, #ffffff)`;
        barFill.style.boxShadow = `0 0 12px ${mood.color}`;
    }

    spawnExplosionParticles(x, y, color, count, sizeMult) {
        for (let i = 0; i < count; i++) {
            const p = particlePool.get();
            p.initExplosion(x, y, color, sizeMult);
            this.particles.push(p);
        }
    }

    triggerScreenShake() {
        const container = document.getElementById('game-container');
        container.classList.add('shake-screen');
        setTimeout(() => container.classList.remove('shake-screen'), 400);
    }

    // ----------------------------------------------------
    // BACKGROUND CANVAS RENDERINGS
    // ----------------------------------------------------
    updateStartScreen(dt) {
        this.bgSparkles.forEach(p => {
            p.y += p.vy;
            p.x += p.vx;
            if (p.y < -10) {
                p.y = BASE_HEIGHT + 10;
                p.x = Math.random() * BASE_WIDTH;
            }
        });
    }

    drawStartScreen() {
        this.ctx.clearRect(0, 0, BASE_WIDTH, BASE_HEIGHT);
        
        // Big carnival neon glowing tent overlay in background
        this.ctx.save();
        this.ctx.strokeStyle = 'rgba(123, 44, 191, 0.08)';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        // Stylized stripes of circus tent ceiling
        this.ctx.moveTo(BASE_WIDTH / 2, 50);
        for (let x = 0; x <= BASE_WIDTH; x += 100) {
            this.ctx.lineTo(x, 180);
            this.ctx.moveTo(BASE_WIDTH / 2, 50);
        }
        this.ctx.stroke();
        this.ctx.restore();

        this.bgSparkles.forEach(p => p.draw(this.ctx));
    }

    // ----------------------------------------------------
    // CANVAS GAME DRAWINGS
    // ----------------------------------------------------
    draw() {
        this.ctx.clearRect(0, 0, BASE_WIDTH, BASE_HEIGHT);

        // Draw circus tent striped background grids
        this.ctx.save();
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.012)';
        this.ctx.lineWidth = 1;
        const spacing = 45;
        for (let x = 0; x < BASE_WIDTH; x += spacing) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, BASE_HEIGHT);
            this.ctx.stroke();
        }
        this.ctx.restore();

        // Draw stage divider pole at X = 560
        this.ctx.save();
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.moveTo(560, 0);
        this.ctx.lineTo(560, BASE_HEIGHT);
        this.ctx.stroke();

        // Spiral neon lights on divider pole
        this.ctx.strokeStyle = this.activeTheme === 'bloody-carnival' ? '#ffb703' : '#39ff14';
        this.ctx.lineWidth = 2.5;
        this.ctx.shadowColor = this.ctx.strokeStyle;
        this.ctx.shadowBlur = 8;
        this.ctx.beginPath();
        const time = performance.now() * 0.003;
        for (let y = 0; y < BASE_HEIGHT; y += 12) {
            const xOffset = Math.sin(y * 0.05 + time) * 6;
            if (y === 0) this.ctx.moveTo(560 + xOffset, y);
            else this.ctx.lineTo(560 + xOffset, y);
        }
        this.ctx.stroke();
        this.ctx.restore();

        // Draw falling objects
        this.objects.forEach(obj => obj.draw(this.ctx));

        // Draw character Joker on the right stage pedestal
        this.drawJoker();

        // Draw player catcher basket on the left lane
        this.drawCatcherBasket(this.ctx, this.basketX, this.basketY, this.basketWidth, this.basketHeight);

        // Draw particles
        this.particles.forEach(p => p.draw(this.ctx));

        // Draw floating texts
        this.floatingTexts.forEach(txt => txt.draw(this.ctx));
    }

    drawJoker() {
        this.ctx.save();

        const mood = this.getMoodState();
        const skin = JOKER_SKINS.find(s => s.id === this.activeSkin) || JOKER_SKINS[0];
        
        // Pinned coordinates for the Joker on the stage pedestal
        const jX = 680;
        const jY = 380;
        const pedY = 475;
        const pedW = 140;
        const pedH = 30;

        // Draw Pedestal
        this.ctx.save();
        const drawPedY = pedY + (mood.id === 7 ? 12 : 0);
        const pedGrad = this.ctx.createLinearGradient(jX - pedW/2, drawPedY, jX + pedW/2, drawPedY);
        pedGrad.addColorStop(0, '#d90429');
        pedGrad.addColorStop(1, '#900c3f');
        this.ctx.fillStyle = pedGrad;
        this.ctx.strokeStyle = '#ffd166';
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.roundRect(jX - pedW / 2, drawPedY, pedW, pedH, [8, 8, 0, 0]);
        this.ctx.fill();
        this.ctx.stroke();

        // Draw yellow circus diamonds on pedestal
        this.ctx.fillStyle = '#ffd166';
        for (let offset = -50; offset <= 50; offset += 25) {
            this.ctx.beginPath();
            this.ctx.moveTo(jX + offset, drawPedY + 5);
            this.ctx.lineTo(jX + offset + 8, drawPedY + 15);
            this.ctx.lineTo(jX + offset, drawPedY + 25);
            this.ctx.lineTo(jX + offset - 8, drawPedY + 15);
            this.ctx.closePath();
            this.ctx.fill();
        }
        this.ctx.restore();

        // --- DANCING CALCULATIONS ---
        const time = performance.now();
        let bob = 0;
        let headXOffset = 0;
        let danceStep = 0;
        let armLeftX = jX - 25;
        let armLeftY = jY + 58;
        let armRightX = jX + 25;
        let armRightY = jY + 58;

        let leftShoeY = pedY - 8;
        let rightShoeY = pedY - 8;
        let leftShoeX = jX - 18 + danceStep;
        let rightShoeX = jX + 3 + danceStep;

        if (this.state === 'concluding') {
            // Embarrassed blushing shrug
            bob = Math.sin(time * 0.008) * 3.5;
            const shake = Math.sin(time * 0.065) * 3;
            armLeftX = jX - 10 + shake;
            armLeftY = jY - 12 + bob + 16;
            armRightX = jX + 10 - shake;
            armRightY = jY - 12 + bob + 16;
            leftShoeY += bob;
            rightShoeY += bob;
            leftShoeX = jX - 18 + danceStep;
            rightShoeX = jX + 3 + danceStep;
        } else if (mood.id === 7) {
            // State 7: FAILED - Slumped dead flat on the floor pedestal with a tiny foot twitch
            bob = 14; // slouched down low
            armLeftX = jX - 30;
            armLeftY = drawPedY + 6;
            armRightX = jX + 30;
            armRightY = drawPedY + 6;
            
            const twitch = Math.random() > 0.97 ? Math.sin(time * 0.08) * 3 : 0;
            leftShoeY = drawPedY - 7;
            rightShoeY = drawPedY - 7 + twitch;
        } else if (mood.id === 3) {
            // State 3: SUPER_EXCITED - Hyperactive Jazz Hands & Spin Dance
            bob = Math.sin(time * 0.022) * 12;
            headXOffset = Math.sin(time * 0.03) * 8;
            danceStep = Math.sin(time * 0.012) * 10;
            
            // Arms waving high and wiggling rapidly above head
            armLeftX = jX - 32 + danceStep + Math.sin(time * 0.035) * 12;
            armLeftY = jY - 20 + bob + Math.cos(time * 0.035) * 12;
            armRightX = jX + 32 + danceStep + Math.cos(time * 0.035) * 12;
            armRightY = jY - 20 + bob + Math.sin(time * 0.035) * 12;
            
            // Alternating hopping shoes
            const hopLeft = Math.max(0, Math.sin(time * 0.018) * 10);
            const hopRight = Math.max(0, Math.cos(time * 0.018) * 10);
            leftShoeY = pedY - 8 - hopLeft;
            rightShoeY = pedY - 8 - hopRight;
            leftShoeX = jX - 18 + danceStep;
            rightShoeX = jX + 3 + danceStep;
        } else if (mood.id === 2) {
            // State 2: VERY_HAPPY - Disco Fever Point Dance (travolta style)
            bob = Math.sin(time * 0.014) * 6;
            danceStep = Math.sin(time * 0.007) * 14;
            headXOffset = -danceStep * 0.25;
            
            // Alternating arm points
            const pointCycle = Math.sin(time * 0.006) > 0;
            if (pointCycle) {
                // Right arm points up-right, left arm points down-left
                armLeftX = jX - 26 + danceStep;
                armLeftY = jY + 45 + bob;
                armRightX = jX + 34 + danceStep;
                armRightY = jY - 12 + bob;
            } else {
                // Left arm points up-left, right arm points down-right
                armLeftX = jX - 34 + danceStep;
                armLeftY = jY - 12 + bob;
                armRightX = jX + 26 + danceStep;
                armRightY = jY + 45 + bob;
            }
            leftShoeY += bob;
            rightShoeY += bob;
            leftShoeX = jX - 18 + danceStep;
            rightShoeX = jX + 3 + danceStep;
        } else if (mood.id === 1) {
            // State 1: HAPPY - Hip Swing / Wiggle Dance
            bob = Math.sin(time * 0.01) * 4;
            danceStep = Math.sin(time * 0.014) * 8;
            headXOffset = Math.sin(time * 0.006) * 4;
            
            // Arms swing rhythmically left and right together
            const swingX = Math.sin(time * 0.014) * 14;
            armLeftX = jX - 24 + danceStep + swingX;
            armLeftY = jY + 34 + bob;
            armRightX = jX + 24 + danceStep + swingX;
            armRightY = jY + 34 + bob;
            
            leftShoeY += bob;
            rightShoeY += bob;
            leftShoeX = jX - 18 + danceStep;
            rightShoeX = jX + 3 + danceStep;
        } else if (mood.id === 4) {
            // State 4: WORRIED - Nervous Knee Knocking & Shiver
            bob = Math.sin(time * 0.045) * 2;
            headXOffset = Math.sin(time * 0.055) * 1.5;
            danceStep = 0; // stands centered
            
            // Arms shiver closely around the belly
            armLeftX = jX - 14 + Math.sin(time * 0.06) * 3;
            armLeftY = jY + 28 + bob;
            armRightX = jX + 14 + Math.cos(time * 0.06) * 3;
            armRightY = jY + 28 + bob;
            
            // Knees knock together and apart rapidly
            const knock = Math.max(-2, Math.sin(time * 0.045) * 6);
            leftShoeX = jX - 18 + knock;
            rightShoeX = jX + 3 - knock;
            leftShoeY += bob;
            rightShoeY += bob;
        } else if (mood.id === 5) {
            // State 5: SAD - Heavy Slouch / Facepalm Tear-Wipe
            bob = 7 + Math.sin(time * 0.004) * 7; // slouched posture and slow breathing
            danceStep = Math.sin(time * 0.0025) * 3;
            headXOffset = Math.sin(time * 0.004) * 2;
            
            // Left hand covers face (wipes eyes), right hand hangs limp
            armLeftX = jX + danceStep + headXOffset - 6;
            armLeftY = jY - 12 + bob + 6 + Math.sin(time * 0.005) * 2.5;
            armRightX = jX + 18 + danceStep;
            armRightY = jY + 54 + bob;
            
            leftShoeY += bob * 0.4;
            rightShoeY += bob * 0.4;
            leftShoeX = jX - 18 + danceStep;
            rightShoeX = jX + 3 + danceStep;
        } else if (mood.id === 6) {
            // State 6: CRYING - Childish Tantrum Stomping & Fit
            bob = Math.sin(time * 0.03) * 3;
            headXOffset = Math.sin(time * 0.045) * 5; // rapid head shaking
            danceStep = Math.sin(time * 0.01) * 2;
            
            // Arms flail up and down in absolute despair
            armLeftX = jX - 26 + Math.sin(time * 0.025) * 5;
            armLeftY = jY + bob + Math.sin(time * 0.035) * 14;
            armRightX = jX + 26 + Math.cos(time * 0.025) * 5;
            armRightY = jY + bob + Math.cos(time * 0.035) * 14;
            
            // Rapid feet stomping
            const stompLeft = Math.max(0, Math.sin(time * 0.035) * 10);
            const stompRight = Math.max(0, Math.sin(time * 0.035 + Math.PI) * 10);
            leftShoeY = pedY - 8 - stompLeft;
            rightShoeY = pedY - 8 - stompRight;
            leftShoeX = jX - 18 + danceStep;
            rightShoeX = jX + 3 + danceStep;
        }

        // 1. Draw Legs / Shoes on pedestal
        this.ctx.fillStyle = '#b5838d';
        if (mood.id !== 7) {
            // Left shoe
            this.ctx.beginPath();
            this.ctx.roundRect(leftShoeX, leftShoeY, 15, 10, 4);
            this.ctx.fill();
            // Right shoe
            this.ctx.beginPath();
            this.ctx.roundRect(rightShoeX, rightShoeY, 15, 10, 4);
            this.ctx.fill();
        } else {
            // Sitting flat on the floor pedestal (failed)
            this.ctx.beginPath();
            this.ctx.roundRect(jX - 28, drawPedY - 7, 16, 9, 3);
            this.ctx.roundRect(jX + 12, drawPedY - 7, 16, 9, 3);
            this.ctx.fill();
        }

        // 2. Draw Body (Harlequin Clown Dress)
        const primaryColor = skin.primary;
        const secondaryColor = skin.secondary;

        this.ctx.fillStyle = primaryColor;
        this.ctx.beginPath();
        this.ctx.roundRect(jX - this.jokerWidth / 2 + danceStep, jY + 12 + bob, this.jokerWidth, 60, 8);
        this.ctx.fill();

        // Draw diamond harlequin print stripes
        this.ctx.fillStyle = secondaryColor;
        this.ctx.beginPath();
        this.ctx.moveTo(jX - 10 + danceStep, jY + 12 + bob);
        this.ctx.lineTo(jX + danceStep, jY + 30 + bob);
        this.ctx.lineTo(jX - 10 + danceStep, jY + 48 + bob);
        this.ctx.lineTo(jX - this.jokerWidth / 2 + danceStep, jY + 30 + bob);
        this.ctx.closePath();
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.moveTo(jX + 10 + danceStep, jY + 12 + bob);
        this.ctx.lineTo(jX + this.jokerWidth / 2 + danceStep, jY + 30 + bob);
        this.ctx.lineTo(jX + 10 + danceStep, jY + 48 + bob);
        this.ctx.lineTo(jX + danceStep, jY + 30 + bob);
        this.ctx.closePath();
        this.ctx.fill();

        // 3. Draw Hands & Arms
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 6;
        this.ctx.lineCap = 'round';
        this.ctx.beginPath();
        this.ctx.moveTo(jX - this.jokerWidth / 2 + danceStep, jY + 25 + bob);
        this.ctx.lineTo(armLeftX, armLeftY);
        this.ctx.moveTo(jX + this.jokerWidth / 2 + danceStep, jY + 25 + bob);
        this.ctx.lineTo(armRightX, armRightY);
        this.ctx.stroke();

        // 4. Draw Head (Anchored to hX, hY)
        const hX = jX + danceStep + headXOffset;
        const hY = jY - 12 + bob;

        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(hX, hY, 24, 0, Math.PI * 2);
        this.ctx.fill();

        // 4.5 Blushing cheeks if concluding
        if (this.state === 'concluding') {
            this.ctx.save();
            this.ctx.fillStyle = 'rgba(255, 0, 127, 0.75)';
            this.ctx.shadowColor = '#ff007f';
            this.ctx.shadowBlur = 10;
            this.ctx.beginPath();
            this.ctx.arc(hX - 11, hY + 4, 6, 0, Math.PI * 2);
            this.ctx.arc(hX + 11, hY + 4, 6, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        }

        // 5. Face details (Red nose)
        this.ctx.fillStyle = '#d90429';
        this.ctx.beginPath();
        this.ctx.arc(hX, hY, 5.5, 0, Math.PI * 2);
        this.ctx.fill();

        // Eyes
        this.ctx.strokeStyle = '#2b2d42';
        this.ctx.lineWidth = 2.5;
        this.ctx.lineCap = 'round';

        if (this.state === 'concluding') {
            // Closed blushing cross eyes > <
            this.ctx.beginPath();
            this.ctx.moveTo(hX - 13, hY - 6);
            this.ctx.lineTo(hX - 7, hY);
            this.ctx.lineTo(hX - 13, hY + 4);
            this.ctx.moveTo(hX + 13, hY - 6);
            this.ctx.lineTo(hX + 7, hY);
            this.ctx.lineTo(hX + 13, hY + 4);
            this.ctx.stroke();
        } else if (mood.id === 3) {
            // Star eyes
            this.ctx.fillStyle = '#ffea00';
            this.ctx.font = '14px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('⭐', hX - 10, hY - 2);
            this.ctx.fillText('⭐', hX + 10, hY - 2);
        } else if (mood.id === 1 || mood.id === 2) {
            // Smiling curves
            this.ctx.beginPath();
            this.ctx.arc(hX - 9, hY, 4, Math.PI, 0);
            this.ctx.arc(hX + 9, hY, 4, Math.PI, 0);
            this.ctx.stroke();
        } else if (mood.id === 4) {
            // Worried lines
            this.ctx.beginPath();
            this.ctx.moveTo(hX - 13, hY - 3);
            this.ctx.lineTo(hX - 5, hY - 3);
            this.ctx.moveTo(hX + 5, hY - 3);
            this.ctx.lineTo(hX + 13, hY - 3);
            this.ctx.stroke();
        } else if (mood.id === 5) {
            // Sad arcs
            this.ctx.beginPath();
            this.ctx.arc(hX - 9, hY - 3, 4, 0, Math.PI);
            this.ctx.arc(hX + 9, hY - 3, 4, 0, Math.PI);
            this.ctx.stroke();
        } else if (mood.id === 6 || mood.id === 7) {
            // Crying crosses
            this.ctx.beginPath();
            this.ctx.moveTo(hX - 13, hY - 6);
            this.ctx.lineTo(hX - 7, hY);
            this.ctx.lineTo(hX - 13, hY + 4);
            this.ctx.moveTo(hX + 13, hY - 6);
            this.ctx.lineTo(hX + 7, hY);
            this.ctx.lineTo(hX + 13, hY + 4);
            this.ctx.stroke();
        }

        // Mouth
        if (mood.id <= 3) {
            this.ctx.fillStyle = '#ff003c';
            this.ctx.beginPath();
            this.ctx.arc(hX, hY + 6, 8, 0, Math.PI);
            this.ctx.fill();
        } else if (mood.id === 4) {
            this.ctx.beginPath();
            this.ctx.moveTo(hX - 8, hY + 7);
            this.ctx.lineTo(hX + 8, hY + 7);
            this.ctx.stroke();
        } else {
            this.ctx.beginPath();
            this.ctx.arc(hX, hY + 12, 6, Math.PI, 0);
            this.ctx.stroke();
        }

        // 6. Harlequin clown crown on head
        if (mood.id !== 7) {
            this.ctx.fillStyle = '#7b2cbf';
            this.ctx.strokeStyle = '#ffd166';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            const cx = hX;
            const cy = hY - 24;
            this.ctx.moveTo(cx - 15, cy + 5);
            this.ctx.lineTo(cx - 15, cy - 10);
            this.ctx.lineTo(cx - 7, cy - 2);
            this.ctx.lineTo(cx, cy - 15);
            this.ctx.lineTo(cx + 7, cy - 2);
            this.ctx.lineTo(cx + 15, cy - 10);
            this.ctx.lineTo(cx + 15, cy + 5);
            this.ctx.closePath();
            this.ctx.fill();
            this.ctx.stroke();
        } else {
            // Draw dropped crown on the pedestal beside failed Joker
            this.ctx.fillStyle = '#7b2cbf';
            this.ctx.strokeStyle = '#ffd166';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            const cx = jX + 42;
            const cy = drawPedY - 6;
            this.ctx.moveTo(cx - 12, cy + 4);
            this.ctx.lineTo(cx - 12, cy - 8);
            this.ctx.lineTo(cx - 5, cy - 1);
            this.ctx.lineTo(cx, cy - 12);
            this.ctx.lineTo(cx + 5, cy - 1);
            this.ctx.lineTo(cx + 12, cy - 8);
            this.ctx.lineTo(cx + 12, cy + 4);
            this.ctx.closePath();
            this.ctx.fill();
            this.ctx.stroke();
        }

        // Sparkle particles when excited
        if (mood.id === 3 && Math.random() > 0.7) {
            const sparkles = particlePool.get();
            sparkles.initExplosion(hX, hY - 30, Math.random() > 0.5 ? '#39ff14' : '#ffea00', 0.6);
            this.particles.push(sparkles);
        }

        this.ctx.restore();
    }

    drawCatcherBasket(ctx, x, y, w, h) {
        ctx.save();
        
        // Powerup glowing indicators
        if (this.powerupActive === 'shield') {
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 18;
            ctx.strokeStyle = 'rgba(0, 240, 255, 0.6)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(x + w / 2, y + h / 2, w / 1.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.shadowBlur = 0;
        } else if (this.powerupActive === 'magnet') {
            const p = (performance.now() % 1000) / 1000;
            ctx.strokeStyle = `rgba(247, 37, 133, ${1.0 - p})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(x + w / 2, y + h / 2, w * (0.8 + p * 0.45), Math.PI, 0);
            ctx.stroke();
        } else if (this.powerupActive === 'double') {
            ctx.shadowColor = '#ffea00';
            ctx.shadowBlur = 15;
        }

        // Draw catcher basket based on costume/skin equipped
        if (this.activeSkin === 'classic') {
            // Woven wood basket
            const gradient = ctx.createLinearGradient(x, y, x, y + h);
            gradient.addColorStop(0, '#a0522d');
            gradient.addColorStop(1, '#6b3c1c');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 6);
            ctx.fill();

            // Cross weaves
            ctx.strokeStyle = '#4a250e';
            ctx.lineWidth = 1.5;
            for (let offset = 10; offset < w; offset += 15) {
                ctx.beginPath();
                ctx.moveTo(x + offset, y);
                ctx.lineTo(x + offset - 4, y + h);
                ctx.stroke();
            }
        } else if (this.activeSkin === 'neon') {
            // Neon cyan glowing basket
            ctx.fillStyle = 'rgba(0, 240, 255, 0.12)';
            ctx.strokeStyle = '#00f0ff';
            ctx.shadowColor = '#00f0ff';
            ctx.shadowBlur = 12;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 6);
            ctx.fill();
            ctx.stroke();

            // Central neon accent line
            ctx.strokeStyle = '#ff007f';
            ctx.beginPath();
            ctx.moveTo(x + 12, y + h / 2);
            ctx.lineTo(x + w - 12, y + h / 2);
            ctx.stroke();
        } else if (this.activeSkin === 'golden') {
            // Shiny Golden chest catcher
            const gradient = ctx.createLinearGradient(x, y, x, y + h);
            gradient.addColorStop(0, '#ffd700');
            gradient.addColorStop(0.5, '#ffaa00');
            gradient.addColorStop(1, '#8b6508');
            ctx.fillStyle = gradient;
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 4);
            ctx.fill();
            ctx.stroke();

            // Lock plate
            ctx.fillStyle = '#222';
            ctx.fillRect(x + w / 2 - 12, y + 3, 24, 10);
        } else if (this.activeSkin === 'dark') {
            // Gothic Red & Black Tailcoat Catcher
            const gradient = ctx.createLinearGradient(x, y, x, y + h);
            gradient.addColorStop(0, '#d90429');
            gradient.addColorStop(1, '#1b0005');
            ctx.fillStyle = gradient;
            ctx.strokeStyle = '#ffd166';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(x, y, w, h, 6);
            ctx.fill();
            ctx.stroke();
        }

        ctx.restore();
    }
}

// ----------------------------------------------------
// BOOTSTRAP INITIALIZATION
// ----------------------------------------------------
window.addEventListener('DOMContentLoaded', () => {
    window.gameInstance = new CarnivalGame();
});
