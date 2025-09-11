import { GameObject } from '../engine/GameObject';
import { Vector2 } from '../engine/Vector2';

export class Bullet extends GameObject {
    private speed: number = 400;
    private color: string = '#ffff00';

    constructor(x: number, y: number, direction?: Vector2) {
        super(x, y, 4, 8);
        if (direction) {
            this.velocity = direction.normalize().multiply(this.speed);
        } else {
            this.velocity.y = -this.speed;
        }
    }

    update(deltaTime: number): void {
        super.update(deltaTime);

        // Remove bullets that go off screen in any direction
        if (this.position.x < -this.size.x || this.position.x > 800 + this.size.x ||
            this.position.y < -this.size.y || this.position.y > 600 + this.size.y) {
            this.active = false;
        }
    }

    render(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.position.x, this.position.y, this.size.x, this.size.y);
        
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.position.x, this.position.y, this.size.x, this.size.y);
    }
}