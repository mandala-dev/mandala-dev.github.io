import { GameObject } from '../engine/GameObject';

export interface MineColors {
    armed: string;
    arming: string;
    spikes: {
        armed: string;
        arming: string;
    };
}

export class Mine extends GameObject {
    private pulseTime: number = 0;
    private armed: boolean = false;
    private armingTime: number = 1; // 1 second to arm
    private explosionRadius: number = 40;
    private colors: MineColors;

    // Default colors for player mines (red/orange)
    private static PLAYER_COLORS: MineColors = {
        armed: 'rgba(255, 0, 0, {alpha})',
        arming: 'rgba(255, 102, 0, 0.8)',
        spikes: {
            armed: '#cc0000',
            arming: '#cc4400'
        }
    };

    // Colors for enemy mines (blue)
    private static ENEMY_COLORS: MineColors = {
        armed: 'rgba(68, 68, 255, {alpha})',
        arming: 'rgba(102, 102, 255, 0.8)',
        spikes: {
            armed: '#0000cc',
            arming: '#4444cc'
        }
    };

    constructor(x: number, y: number, isEnemyMine: boolean = false) {
        super(x, y, 12, 12);
        this.colors = isEnemyMine ? Mine.ENEMY_COLORS : Mine.PLAYER_COLORS;
    }

    update(deltaTime: number): void {
        this.pulseTime += deltaTime * 3;
        
        if (!this.armed) {
            this.armingTime -= deltaTime;
            if (this.armingTime <= 0) {
                this.armed = true;
            }
        }

        super.update(deltaTime);
    }

    render(ctx: CanvasRenderingContext2D): void {
        const centerX = this.position.x + this.size.x / 2;
        const centerY = this.position.y + this.size.y / 2;
        const baseRadius = this.size.x / 2;

        ctx.save();
        ctx.translate(centerX, centerY);

        // Main mine body
        if (this.armed) {
            // Armed mine with pulsing
            const pulse = Math.sin(this.pulseTime) * 0.3 + 0.7;
            ctx.fillStyle = this.colors.armed.replace('{alpha}', pulse.toString());
        } else {
            // Arming mine
            ctx.fillStyle = this.colors.arming;
        }

        // Main circular body
        ctx.beginPath();
        ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
        ctx.fill();

        // Spikes around the mine
        ctx.fillStyle = this.armed ? this.colors.spikes.armed : this.colors.spikes.arming;
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const spikeLength = baseRadius * 0.6;
            const spikeWidth = 2;
            
            ctx.save();
            ctx.rotate(angle);
            ctx.fillRect(-spikeWidth / 2, baseRadius, spikeWidth, spikeLength);
            ctx.restore();
        }

        // Central blinking light
        if (this.armed && Math.sin(this.pulseTime * 2) > 0) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, 0, baseRadius * 0.3, 0, Math.PI * 2);
            ctx.fill();
        }

        // Warning circle when arming
        if (!this.armed) {
            const armingProgress = 1 - (this.armingTime / 1);
            ctx.strokeStyle = `rgba(255, 255, 0, ${armingProgress})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, baseRadius * 1.5, 0, Math.PI * 2 * armingProgress);
            ctx.stroke();
        }

        ctx.restore();
    }

    isArmed(): boolean {
        return this.armed;
    }

    getExplosionRadius(): number {
        return this.explosionRadius;
    }

    explode(): void {
        this.active = false;
    }
}