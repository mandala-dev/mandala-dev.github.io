import { GameObject } from '../engine/GameObject';
import { Vector2 } from '../engine/Vector2';
import { EnemyBullet } from './EnemyBullet';
import { Mine } from './Mine';

type EnemyShipType = 'fighter' | 'cruiser' | 'interceptor' | 'bomber';

export class Enemy extends GameObject {
    private baseSpeed: number = 100;
    private speed: number = 100;
    private primaryColor: string = '';
    private secondaryColor: string = '';
    private accentColor: string = '';
    private target: GameObject | null = null;
    private shipType: EnemyShipType = 'fighter';
    private noiseOffset: number = 0;
    private rotation: number = 0;
    private rotationSpeed: number = 0;
    private sizeMultiplier: number = 1;
    private shootCooldown: number = 0;
    private shootRate: number = 4; // Shoot every 4 seconds
    private mineCooldown: number = 0;
    private mineRate: number = 8; // Plant mine every 8 seconds
    public bullets: EnemyBullet[] = [];
    public mines: Mine[] = [];

    constructor(x: number, y: number, level: number = 1) {
        super(x, y, 20, 20);
        const shipTypes: EnemyShipType[] = ['fighter', 'cruiser', 'interceptor', 'bomber'];
        this.shipType = shipTypes[Math.floor(Math.random() * shipTypes.length)];
        this.noiseOffset = Math.random() * Math.PI * 2;
        this.generateRandomColors();
        this.generateVariance(level);
    }

    private generateRandomColors(): void {
        const hue1 = Math.random() * 360;
        const hue2 = (hue1 + 60 + Math.random() * 120) % 360;
        const hue3 = (hue1 + 180 + Math.random() * 60) % 360;
        
        const saturation = 60 + Math.random() * 40;
        const lightness = 40 + Math.random() * 30;
        
        this.primaryColor = `hsl(${hue1}, ${saturation}%, ${lightness}%)`;
        this.secondaryColor = `hsl(${hue2}, ${saturation * 0.8}%, ${lightness * 0.7}%)`;
        this.accentColor = `hsl(${hue3}, ${saturation * 1.2}%, ${lightness * 1.3}%)`;
    }

    private generateVariance(level: number = 1): void {
        // Level-based speed multiplier (10% increase per level)
        const levelSpeedMultiplier = 1 + (level - 1) * 0.1;
        
        // Size variance based on ship type
        switch (this.shipType) {
            case 'fighter':
                this.sizeMultiplier = 0.8 + Math.random() * 0.4; // 0.8-1.2x
                this.speed = this.baseSpeed * (1.2 + Math.random() * 0.3) * levelSpeedMultiplier; // Fast
                break;
            case 'cruiser':
                this.sizeMultiplier = 1.2 + Math.random() * 0.6; // 1.2-1.8x
                this.speed = this.baseSpeed * (0.7 + Math.random() * 0.2) * levelSpeedMultiplier; // Slow
                break;
            case 'interceptor':
                this.sizeMultiplier = 0.7 + Math.random() * 0.3; // 0.7-1.0x
                this.speed = this.baseSpeed * (1.4 + Math.random() * 0.4) * levelSpeedMultiplier; // Very fast
                break;
            case 'bomber':
                this.sizeMultiplier = 1.3 + Math.random() * 0.7; // 1.3-2.0x
                this.speed = this.baseSpeed * (0.6 + Math.random() * 0.2) * levelSpeedMultiplier; // Very slow
                break;
        }

        // Update actual size
        this.size.x *= this.sizeMultiplier;
        this.size.y *= this.sizeMultiplier;

        // Random rotation speed
        this.rotationSpeed = (Math.random() - 0.5) * 2; // -1 to 1 rad/s
    }

    setTarget(target: GameObject): void {
        this.target = target;
    }

    update(deltaTime: number): void {
        this.rotation += this.rotationSpeed * deltaTime;
        this.shootCooldown -= deltaTime;
        this.mineCooldown -= deltaTime;

        if (this.target) {
            const direction = this.target.position.subtract(this.position).normalize();
            this.velocity = direction.multiply(this.speed);

            // Shoot at player occasionally
            if (this.shootCooldown <= 0) {
                this.shoot();
                this.shootCooldown = this.shootRate + Math.random() * 2; // Add randomness
            }

            // Plant mines occasionally
            if (this.mineCooldown <= 0) {
                this.plantMine();
                this.mineCooldown = this.mineRate + Math.random() * 4; // Add randomness
            }
        }

        // Update bullets
        this.bullets = this.bullets.filter(bullet => bullet.active);
        for (const bullet of this.bullets) {
            bullet.update(deltaTime);
        }

        // Update mines
        this.mines = this.mines.filter(mine => mine.active);
        for (const mine of this.mines) {
            mine.update(deltaTime);
        }

        super.update(deltaTime);

        if (this.position.x < -this.size.x || this.position.x > 800 + this.size.x ||
            this.position.y < -this.size.y || this.position.y > 600 + this.size.y) {
            this.active = false;
        }
    }

    private shoot(): void {
        if (!this.target) return;

        const centerX = this.position.x + this.size.x / 2;
        const centerY = this.position.y + this.size.y / 2;
        const targetCenter = this.target.position.add(new Vector2(this.target.size.x / 2, this.target.size.y / 2));
        const direction = targetCenter.subtract(new Vector2(centerX, centerY)).normalize();

        const bullet = new EnemyBullet(centerX - 2, centerY - 4, direction);
        this.bullets.push(bullet);
    }

    private plantMine(): void {
        const mine = new Mine(this.position.x, this.position.y, true); // true = isEnemyMine
        this.mines.push(mine);
    }

    render(ctx: CanvasRenderingContext2D): void {
        const centerX = this.position.x + this.size.x / 2;
        const centerY = this.position.y + this.size.y / 2;
        const width = this.size.x;
        const height = this.size.y;

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(this.rotation);

        switch (this.shipType) {
            case 'fighter':
                this.renderFighter(ctx, width, height);
                break;
            case 'cruiser':
                this.renderCruiser(ctx, width, height);
                break;
            case 'interceptor':
                this.renderInterceptor(ctx, width, height);
                break;
            case 'bomber':
                this.renderBomber(ctx, width, height);
                break;
        }

        ctx.restore();

        // Render bullets
        for (const bullet of this.bullets) {
            bullet.render(ctx);
        }

        // Render mines
        for (const mine of this.mines) {
            mine.render(ctx);
        }
    }

    private renderFighter(ctx: CanvasRenderingContext2D, width: number, height: number): void {
        // Main body
        ctx.fillStyle = this.primaryColor;
        ctx.beginPath();
        ctx.moveTo(0, -height / 2);
        ctx.lineTo(-width / 4, height / 3);
        ctx.lineTo(width / 4, height / 3);
        ctx.closePath();
        ctx.fill();

        // Wings
        ctx.fillStyle = this.secondaryColor;
        ctx.beginPath();
        ctx.moveTo(-width / 2, 0);
        ctx.lineTo(-width / 3, height / 4);
        ctx.lineTo(-width / 6, height / 6);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(width / 2, 0);
        ctx.lineTo(width / 3, height / 4);
        ctx.lineTo(width / 6, height / 6);
        ctx.closePath();
        ctx.fill();

        // Cockpit
        ctx.fillStyle = this.accentColor;
        ctx.beginPath();
        ctx.arc(0, -height / 6, width / 10, 0, Math.PI * 2);
        ctx.fill();

        // Noise details
        this.addNoiseDetails(ctx, width, height);
    }

    private renderCruiser(ctx: CanvasRenderingContext2D, width: number, height: number): void {
        // Main hull
        ctx.fillStyle = this.primaryColor;
        ctx.fillRect(-width / 3, -height / 2, width * 2 / 3, height);

        // Bridge
        ctx.fillStyle = this.secondaryColor;
        ctx.fillRect(-width / 6, -height / 3, width / 3, height / 2);

        // Engine pods
        ctx.fillStyle = this.accentColor;
        ctx.fillRect(-width / 2, -height / 4, width / 8, height / 2);
        ctx.fillRect(width / 2 - width / 8, -height / 4, width / 8, height / 2);

        // Front tip
        ctx.fillStyle = this.primaryColor;
        ctx.beginPath();
        ctx.moveTo(width / 3, 0);
        ctx.lineTo(0, -height / 6);
        ctx.lineTo(0, height / 6);
        ctx.closePath();
        ctx.fill();

        this.addNoiseDetails(ctx, width, height);
    }

    private renderInterceptor(ctx: CanvasRenderingContext2D, width: number, height: number): void {
        // Sleek triangular body
        ctx.fillStyle = this.primaryColor;
        ctx.beginPath();
        ctx.moveTo(width / 3, 0);
        ctx.lineTo(-width / 3, -height / 3);
        ctx.lineTo(-width / 4, 0);
        ctx.lineTo(-width / 3, height / 3);
        ctx.closePath();
        ctx.fill();

        // Side fins
        ctx.fillStyle = this.secondaryColor;
        ctx.beginPath();
        ctx.moveTo(-width / 6, -height / 2);
        ctx.lineTo(-width / 2, -height / 3);
        ctx.lineTo(-width / 4, -height / 4);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-width / 6, height / 2);
        ctx.lineTo(-width / 2, height / 3);
        ctx.lineTo(-width / 4, height / 4);
        ctx.closePath();
        ctx.fill();

        // Engine glow
        ctx.fillStyle = this.accentColor;
        ctx.fillRect(-width / 3, -height / 8, width / 12, height / 4);

        this.addNoiseDetails(ctx, width, height);
    }

    private renderBomber(ctx: CanvasRenderingContext2D, width: number, height: number): void {
        // Large central body
        ctx.fillStyle = this.primaryColor;
        ctx.beginPath();
        ctx.arc(0, 0, width / 3, 0, Math.PI * 2);
        ctx.fill();

        // Forward section
        ctx.fillStyle = this.secondaryColor;
        ctx.beginPath();
        ctx.moveTo(width / 3, 0);
        ctx.lineTo(width / 6, -height / 6);
        ctx.lineTo(width / 6, height / 6);
        ctx.closePath();
        ctx.fill();

        // Wing extensions
        ctx.fillStyle = this.accentColor;
        ctx.fillRect(-width / 2, -height / 6, width / 4, height / 3);
        ctx.fillRect(width / 4, -height / 6, width / 4, height / 3);

        // Weapon pods
        ctx.fillStyle = this.primaryColor;
        ctx.beginPath();
        ctx.arc(-width / 3, -height / 3, width / 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-width / 3, height / 3, width / 12, 0, Math.PI * 2);
        ctx.fill();

        this.addNoiseDetails(ctx, width, height);
    }

    private addNoiseDetails(ctx: CanvasRenderingContext2D, width: number, height: number): void {
        // Use noise offset for consistent randomness per ship
        const random = (seed: number) => {
            const x = Math.sin(seed + this.noiseOffset) * 10000;
            return x - Math.floor(x);
        };

        // More varied noise elements
        const noiseCount = Math.floor(8 + random(1) * 12); // 8-20 elements
        
        for (let i = 0; i < noiseCount; i++) {
            const x = (random(i * 2) - 0.5) * width * 0.9;
            const y = (random(i * 2 + 1) - 0.5) * height * 0.9;
            const size = 0.5 + random(i * 3) * 2.5;
            
            // Random bright colors for some details
            if (random(i * 4) > 0.7) {
                ctx.fillStyle = `hsl(${random(i * 5) * 360}, 80%, 70%)`;
            } else {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            }
            
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
        }

        // More varied accent lines and shapes
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.8;
        
        const lineCount = Math.floor(3 + random(10) * 5); // 3-8 lines
        for (let i = 0; i < lineCount; i++) {
            ctx.strokeStyle = i % 2 === 0 ? this.accentColor : this.secondaryColor;
            
            const startX = (random(i * 6) - 0.5) * width * 0.7;
            const startY = (random(i * 6 + 1) - 0.5) * height * 0.7;
            const endX = startX + (random(i * 6 + 2) - 0.5) * width * 0.4;
            const endY = startY + (random(i * 6 + 3) - 0.5) * height * 0.4;
            
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, endY);
            ctx.stroke();
        }

        // Add some random geometric shapes
        const shapeCount = Math.floor(random(20) * 4); // 0-4 shapes
        for (let i = 0; i < shapeCount; i++) {
            const x = (random(i * 8) - 0.5) * width * 0.6;
            const y = (random(i * 8 + 1) - 0.5) * height * 0.6;
            const size = 2 + random(i * 8 + 2) * 4;
            
            ctx.fillStyle = `hsla(${random(i * 8 + 3) * 360}, 70%, 60%, 0.6)`;
            
            if (random(i * 8 + 4) > 0.5) {
                // Rectangle
                ctx.fillRect(x - size/2, y - size/2, size, size);
            } else {
                // Triangle
                ctx.beginPath();
                ctx.moveTo(x, y - size/2);
                ctx.lineTo(x - size/2, y + size/2);
                ctx.lineTo(x + size/2, y + size/2);
                ctx.closePath();
                ctx.fill();
            }
        }
        
        ctx.globalAlpha = 1;
    }
}