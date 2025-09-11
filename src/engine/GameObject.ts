import { Vector2 } from './Vector2';

export abstract class GameObject {
    public position: Vector2;
    public velocity: Vector2;
    public size: Vector2;
    public active: boolean;

    constructor(x: number = 0, y: number = 0, width: number = 10, height: number = 10) {
        this.position = new Vector2(x, y);
        this.velocity = new Vector2(0, 0);
        this.size = new Vector2(width, height);
        this.active = true;
    }

    update(deltaTime: number): void {
        this.position = this.position.add(this.velocity.multiply(deltaTime));
    }

    abstract render(ctx: CanvasRenderingContext2D): void;

    getBounds(): { left: number; right: number; top: number; bottom: number } {
        return {
            left: this.position.x,
            right: this.position.x + this.size.x,
            top: this.position.y,
            bottom: this.position.y + this.size.y
        };
    }

    intersects(other: GameObject): boolean {
        const thisBounds = this.getBounds();
        const otherBounds = other.getBounds();
        
        return !(thisBounds.right < otherBounds.left ||
                thisBounds.left > otherBounds.right ||
                thisBounds.bottom < otherBounds.top ||
                thisBounds.top > otherBounds.bottom);
    }
}