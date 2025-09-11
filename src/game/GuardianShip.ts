import { GameObject } from '../engine/GameObject';
import { Vector2 } from '../engine/Vector2';
import { GuardianBullet } from './GuardianBullet';

export class GuardianShip extends GameObject {
    private speed: number = 10;
    private primaryColor: string = '#8a0303';
    private secondaryColor: string = '#ff4444';
    private accentColor: string = '#ffaa00';
    private target: GameObject | null = null;
    private rotation: number = 0;
    private rotationSpeed: number = 1.5;
    private health: number = 10;
    private maxHealth: number = 10;
    private flickerTime: number = 0;
    private isFlickering: boolean = false;
    private patternTime: number = 0;
    public bullets: GuardianBullet[] = [];
    private shootCooldown: number = 0;
    private shootRate: number = 3.0;
    private spawnAnimationTime: number = 2.0;
    private currentSpawnTime: number = 0;
    private spawnScale: number = 0;

    constructor(x: number, y: number) {
        super(x, y, 60, 60); // Much larger than normal enemies
        this.currentSpawnTime = 0;
        this.spawnScale = 0;
    }

    setTarget(target: GameObject): void {
        this.target = target;
    }

    takeDamage(): void {
        this.health--;
        this.isFlickering = true;
        this.flickerTime = 0.3; // Flicker for 0.3 seconds

        // Colors get more damaged/decayed with each hit
        const damage = 1 - (this.health / this.maxHealth);
        const decay = Math.min(damage * 0.7, 0.7);
        
        this.primaryColor = `hsl(0, ${80 * (1 - decay)}%, ${30 + decay * 20}%)`;
        this.secondaryColor = `hsl(0, ${60 * (1 - decay)}%, ${40 + decay * 30}%)`;
        this.accentColor = `hsl(40, ${90 * (1 - decay)}%, ${60 - decay * 30}%)`;
    }

    getHealth(): number {
        return this.health;
    }

    isDead(): boolean {
        return this.health <= 0;
    }

    update(deltaTime: number): void {
        // Handle spawn animation
        if (this.currentSpawnTime < this.spawnAnimationTime) {
            this.currentSpawnTime += deltaTime;
            this.spawnScale = Math.min(this.currentSpawnTime / this.spawnAnimationTime, 1);
            // Don't do anything else during spawn animation
            return;
        }

        this.patternTime += deltaTime;
        this.rotation += this.rotationSpeed * deltaTime;
        this.shootCooldown -= deltaTime;

        // Handle flickering
        if (this.isFlickering) {
            this.flickerTime -= deltaTime;
            if (this.flickerTime <= 0) {
                this.isFlickering = false;
            }
        }

        // Complex movement pattern - figure-8 while pursuing player
        if (this.target) {
            const baseDirection = this.target.position.subtract(this.position).normalize();
            const patternOffset = new Vector2(
                Math.sin(this.patternTime * 2) * 50,
                Math.cos(this.patternTime * 1.5) * 30
            );
            
            const moveDirection = baseDirection.add(patternOffset.multiply(0.02)).normalize();
            this.velocity = moveDirection.multiply(this.speed);

            // Shoot at player
            if (this.shootCooldown <= 0) {
                this.shoot();
                this.shootCooldown = this.shootRate + Math.random() * 0.5; // Add some randomness
            }
        }

        // Update bullets
        this.bullets = this.bullets.filter(bullet => bullet.active);
        for (const bullet of this.bullets) {
            bullet.update(deltaTime);
        }

        super.update(deltaTime);

        // Keep guardian on screen but allow some edge movement
        if (this.position.x < -this.size.x * 0.5) this.position.x = -this.size.x * 0.5;
        if (this.position.x > 800 - this.size.x * 0.5) this.position.x = 800 - this.size.x * 0.5;
        if (this.position.y < -this.size.y * 0.5) this.position.y = -this.size.y * 0.5;
        if (this.position.y > 600 - this.size.y * 0.5) this.position.y = 600 - this.size.y * 0.5;
    }

    private shoot(): void {
        if (!this.target) return;

        const centerX = this.position.x + this.size.x / 2;
        const centerY = this.position.y + this.size.y / 2;

        // Calculate direction to player with some prediction
        const targetCenter = this.target.position.add(new Vector2(this.target.size.x / 2, this.target.size.y / 2));
        const direction = targetCenter.subtract(new Vector2(centerX, centerY));

        // Fire single bullet directly at player
        const bulletDirection = new Vector2(
            Math.cos(Math.atan2(direction.y, direction.x)),
            Math.sin(Math.atan2(direction.y, direction.x))
        );

        const bullet = new GuardianBullet(centerX - 4, centerY - 4, bulletDirection);
        this.bullets.push(bullet);
    }

    render(ctx: CanvasRenderingContext2D): void {
        // During spawn animation, render with scaling effect
        if (this.currentSpawnTime < this.spawnAnimationTime) {
            this.renderWithScale(ctx, this.spawnScale);
            return;
        }

        // Skip rendering during flicker (creates flashing effect)
        if (this.isFlickering && Math.sin(this.flickerTime * 30) > 0) {
            return;
        }

        this.renderWithScale(ctx, 1.0);
    }

    private renderWithScale(ctx: CanvasRenderingContext2D, scale: number): void {

        const centerX = this.position.x + this.size.x / 2;
        const centerY = this.position.y + this.size.y / 2;
        const width = this.size.x * scale;
        const height = this.size.y * scale;

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.scale(scale, scale);
        ctx.rotate(this.rotation);

        // Add spawn animation glow effect
        if (scale < 1.0) {
            ctx.shadowColor = this.accentColor;
            ctx.shadowBlur = 20 * (1 - scale);
        }

        // Main hull - larger and more imposing
        ctx.fillStyle = this.primaryColor;
        ctx.fillRect(-this.size.x / 3, -this.size.y / 2, this.size.x * 2 / 3, this.size.y);

        // Command bridge
        ctx.fillStyle = this.secondaryColor;
        ctx.fillRect(-this.size.x / 4, -this.size.y / 3, this.size.x / 2, this.size.y / 2);

        // Engine arrays
        ctx.fillStyle = this.accentColor;
        for (let i = 0; i < 4; i++) {
            const engineY = -this.size.y / 3 + (i * this.size.y / 6);
            ctx.fillRect(-this.size.x / 2, engineY, this.size.x / 6, this.size.y / 8);
            ctx.fillRect(this.size.x / 2 - this.size.x / 6, engineY, this.size.x / 6, this.size.y / 8);
        }

        // Front weapon array
        ctx.fillStyle = this.primaryColor;
        ctx.beginPath();
        ctx.moveTo(this.size.x / 3, 0);
        ctx.lineTo(this.size.x / 6, -this.size.y / 4);
        ctx.lineTo(this.size.x / 6, this.size.y / 4);
        ctx.closePath();
        ctx.fill();

        // Damage effects - more visible with lower health
        const damageLevel = 1 - (this.health / this.maxHealth);
        if (damageLevel > 0) {
            // Sparks and damage marks
            ctx.fillStyle = `rgba(255, 100, 0, ${damageLevel})`;
            for (let i = 0; i < Math.floor(damageLevel * 15); i++) {
                const sparkX = (Math.random() - 0.5) * this.size.x * 0.8;
                const sparkY = (Math.random() - 0.5) * this.size.y * 0.8;
                const sparkSize = 1 + Math.random() * 2;
                
                ctx.beginPath();
                ctx.arc(sparkX, sparkY, sparkSize, 0, Math.PI * 2);
                ctx.fill();
            }

            // Smoke trails
            ctx.fillStyle = `rgba(100, 100, 100, ${damageLevel * 0.6})`;
            for (let i = 0; i < Math.floor(damageLevel * 8); i++) {
                const smokeX = (Math.random() - 0.5) * this.size.x * 0.6;
                const smokeY = (Math.random() - 0.5) * this.size.y * 0.6;
                const smokeSize = 3 + Math.random() * 4;
                
                ctx.beginPath();
                ctx.arc(smokeX, smokeY, smokeSize, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // Menacing glow effect
        ctx.strokeStyle = this.accentColor;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.6;
        ctx.strokeRect(-this.size.x / 2, -this.size.y / 2, this.size.x, this.size.y);
        
        ctx.restore();

        // Render bullets
        for (const bullet of this.bullets) {
            bullet.render(ctx);
        }
    }
}