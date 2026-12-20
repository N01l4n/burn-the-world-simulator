export class SoundManager {
    ctx = null;
    enabled = true;
    musicEnabled = false;
    volume = 0.45;
    musicTimer = null;
    musicStep = 0;
    lastFlameSound = 0;
    configure(enabled, musicEnabled, volume) {
        this.enabled = enabled;
        this.volume = Math.max(0, Math.min(1, volume));
        if (this.musicEnabled !== musicEnabled) {
            this.musicEnabled = musicEnabled;
            if (musicEnabled)
                this.startMusic();
            else
                this.stopMusic();
        }
    }
    unlock() {
        if (!this.ctx && typeof window !== 'undefined') {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx)
                this.ctx = new Ctx();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => { });
        }
        if (this.musicEnabled && this.musicTimer === null) {
            this.startMusic();
        }
    }
    tone(freq, dur, type, gainScale = 0.25, slideTo) {
        if (!this.enabled)
            return;
        this.unlock();
        if (!this.ctx)
            return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (slideTo)
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
        const peak = Math.max(0.001, this.volume * gainScale);
        g.gain.setValueAtTime(peak, now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.02);
    }
    playFlameTick(pitch = 1) {
        const now = performance.now();
        if (now - this.lastFlameSound < 95)
            return;
        this.lastFlameSound = now;
        this.tone((140 + Math.random() * 65) * pitch, 0.08, 'sawtooth', 0.07, 85 * pitch);
    }
    playBlockDestroy(pitch = 1, crit = false) {
        if (crit) {
            this.tone(540 * pitch, 0.14, 'triangle', 0.22, 880 * pitch);
            this.tone(320 * pitch, 0.11, 'square', 0.12, 180);
        }
        else {
            this.tone((260 + Math.random() * 90) * pitch, 0.09, 'triangle', 0.14, 110);
        }
    }
    playCoin() {
        this.tone(880 + Math.random() * 120, 0.09, 'sine', 0.12, 1320);
    }
    playUpgrade() {
        this.tone(523.25, 0.09, 'triangle', 0.2, 659.25);
        setTimeout(() => this.tone(783.99, 0.14, 'triangle', 0.22, 1046.5), 70);
    }
    playEggHatch(rare = false) {
        const notes = rare ? [523, 659, 784, 1046, 1318] : [440, 554, 659];
        notes.forEach((n, idx) => {
            setTimeout(() => this.tone(n, 0.15, 'triangle', 0.22), idx * 80);
        });
    }
    playPrestige() {
        [261, 329, 392, 523, 659, 784, 1046].forEach((n, i) => {
            setTimeout(() => this.tone(n, 0.22, 'sawtooth', 0.16), i * 65);
        });
    }
    playJump() {
        this.tone(240, 0.12, 'sine', 0.14, 480);
    }
    playClick() {
        this.tone(620, 0.04, 'sine', 0.09, 740);
    }
    startMusic() {
        if (this.musicTimer !== null || typeof window === 'undefined')
            return;
        const scale = [220, 261.63, 293.66, 329.63, 392.0, 440.0, 392.0, 329.63];
        this.musicTimer = window.setInterval(() => {
            if (!this.enabled || !this.musicEnabled || !this.ctx || this.ctx.state !== 'running')
                return;
            const note = scale[this.musicStep % scale.length];
            this.musicStep++;
            this.tone(note * 0.5, 0.42, 'sine', 0.055);
            if (this.musicStep % 2 === 0)
                this.tone(note, 0.24, 'triangle', 0.04);
        }, 520);
    }
    stopMusic() {
        if (this.musicTimer !== null) {
            clearInterval(this.musicTimer);
            this.musicTimer = null;
        }
    }
}
