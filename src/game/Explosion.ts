import { GameObject } from '../engine/GameObject';

export class Explosion extends GameObject {
    private particles: { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string }[] = [];
    private duration: number = 0.5;
    private elapsed: number = 0;
    private audioContext: AudioContext | null = null;

    constructor(x: number, y: number, particleCount: number = 8) {
        super(x, y, 0, 0);
        
        this.initAudio();
        this.playExplosionSound();
        
        const colors = ['#ff4500', '#ff6600', '#ffaa00', '#ffff00', '#ffffff'];
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.5;
            const speed = 50 + Math.random() * 100;
            const life = 0.3 + Math.random() * 0.4;
            
            this.particles.push({
                x: 0,
                y: 0,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: life,
                maxLife: life,
                color: colors[Math.floor(Math.random() * colors.length)]
            });
        }
    }

    private initAudio(): void {
        try {
            this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }

    private playExplosionSound(): void {
        if (!this.audioContext) return;

        try {
            // Create noise for explosion effect
            const bufferSize = this.audioContext.sampleRate * 0.3; // 0.3 seconds
            const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
            const data = buffer.getChannelData(0);

            // Generate white noise
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.5;
            }

            // Create buffer source
            const bufferSource = this.audioContext.createBufferSource();
            bufferSource.buffer = buffer;

            // Create filter for the explosion rumble
            const lowpass = this.audioContext.createBiquadFilter();
            lowpass.type = 'lowpass';
            lowpass.frequency.setValueAtTime(800, this.audioContext.currentTime);
            lowpass.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.3);

            // Create gain for volume control
            const gainNode = this.audioContext.createGain();
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 0.01); // Quick attack
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3); // Decay

            // Connect the audio graph
            bufferSource.connect(lowpass);
            lowpass.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            // Play the sound
            bufferSource.start(this.audioContext.currentTime);
            bufferSource.stop(this.audioContext.currentTime + 0.3);
        } catch (e) {
            // Silently fail if audio doesn't work
        }
    }

    update(deltaTime: number): void {
        this.elapsed += deltaTime;
        
        for (const particle of this.particles) {
            particle.x += particle.vx * deltaTime;
            particle.y += particle.vy * deltaTime;
            particle.life -= deltaTime;
            
            particle.vx *= 0.98;
            particle.vy *= 0.98;
        }

        this.particles = this.particles.filter(p => p.life > 0);

        if (this.elapsed >= this.duration || this.particles.length === 0) {
            this.active = false;
        }
    }

    render(ctx: CanvasRenderingContext2D): void {
        ctx.save();
        ctx.translate(this.position.x, this.position.y);

        for (const particle of this.particles) {
            const alpha = particle.life / particle.maxLife;
            const size = 2 + (1 - alpha) * 3;
            
            ctx.globalAlpha = alpha;
            ctx.fillStyle = particle.color;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}