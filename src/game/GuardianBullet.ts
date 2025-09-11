import { GameObject } from '../engine/GameObject';
import { Vector2 } from '../engine/Vector2';

export class GuardianBullet extends GameObject {
    private speed: number = 200;
    private color: string = '#ff4444';
    private pulseTime: number = 0;

    constructor(x: number, y: number, direction: Vector2) {
        super(x, y, 8, 8);
        this.velocity = direction.normalize().multiply(this.speed);
    }

    update(deltaTime: number): void {
        this.pulseTime += deltaTime * 4;
        super.update(deltaTime);

        // Remove bullets that go off screen
        if (this.position.x < -this.size.x || this.position.x > 800 + this.size.x ||
            this.position.y < -this.size.y || this.position.y > 600 + this.size.y) {
            this.active = false;
        }
    }

    render(ctx: CanvasRenderingContext2D): void {
        const centerX = this.position.x + this.size.x / 2;
        const centerY = this.position.y + this.size.y / 2;
        const baseRadius = this.size.x / 2;

        ctx.save();
        ctx.translate(centerX, centerY);

        // Pulsing energy ball effect
        const pulse = Math.sin(this.pulseTime) * 0.3 + 0.7;
        
        // Outer glow
        ctx.fillStyle = `rgba(255, 68, 68, ${pulse * 0.3})`;
        ctx.beginPath();
        ctx.arc(0, 0, baseRadius * 2, 0, Math.PI * 2);
        ctx.fill();

        // Main bullet body
        ctx.fillStyle = `rgba(255, 68, 68, ${pulse})`;
        ctx.beginPath();
        ctx.arc(0, 0, baseRadius, 0, Math.PI * 2);
        ctx.fill();

        // Inner core
        ctx.fillStyle = `rgba(255, 150, 150, ${pulse})`;
        ctx.beginPath();
        ctx.arc(0, 0, baseRadius * 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Sparkling effect
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 4; i++) {
            const sparkAngle = (i / 4) * Math.PI * 2 + this.pulseTime;
            const sparkDistance = baseRadius * 0.8;
            const sparkX = Math.cos(sparkAngle) * sparkDistance;
            const sparkY = Math.sin(sparkAngle) * sparkDistance;
            
            ctx.beginPath();
            ctx.arc(sparkX, sparkY, 1, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}