import { GameObject } from '../engine/GameObject';
import { Input } from '../engine/Input';
import { Vector2 } from '../engine/Vector2';
import { Bullet } from './Bullet';
import { Mine } from './Mine';

export class Player extends GameObject {
    private speed: number = 200;
    private color: string = '#00ff00';
    private shootCooldown: number = 0;
    private shootRate: number = 0.2;
    public bullets: Bullet[] = [];
    public mines: Mine[] = [];
    private rotation: number = 0;
    private rotationSpeed: number = 3;
    private mineCooldown: number = 0;
    private mineRate: number = 2;
    private audioContext: AudioContext | null = null;

    constructor(x: number, y: number) {
        super(x, y, 30, 30);
        this.initAudio();
    }

    private initAudio(): void {
        try {
            this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }

    update(deltaTime: number): void {
        let movement = new Vector2(0, 0);

        if (Input.isKeyPressed('KeyW') || Input.isKeyPressed('ArrowUp')) {
            movement.y -= 1;
        }
        if (Input.isKeyPressed('KeyS') || Input.isKeyPressed('ArrowDown')) {
            movement.y += 1;
        }
        if (Input.isKeyPressed('KeyA') || Input.isKeyPressed('ArrowLeft')) {
            movement.x -= 1;
        }
        if (Input.isKeyPressed('KeyD') || Input.isKeyPressed('ArrowRight')) {
            movement.x += 1;
        }

        if (movement.magnitude() > 0) {
            movement = movement.normalize();
            this.velocity = movement.multiply(this.speed);
            
            // Update rotation to face movement direction
            const targetRotation = Math.atan2(movement.y, movement.x) + Math.PI / 2;
            let rotationDiff = targetRotation - this.rotation;
            
            // Normalize rotation difference to [-PI, PI]
            while (rotationDiff > Math.PI) rotationDiff -= Math.PI * 2;
            while (rotationDiff < -Math.PI) rotationDiff += Math.PI * 2;
            
            // Smoothly rotate towards target
            if (Math.abs(rotationDiff) > 0.1) {
                this.rotation += Math.sign(rotationDiff) * this.rotationSpeed * deltaTime;
            } else {
                this.rotation = targetRotation;
            }
        } else {
            this.velocity = new Vector2(0, 0);
        }

        this.shootCooldown -= deltaTime;
        this.mineCooldown -= deltaTime;

        if ((Input.isKeyPressed('Space') || Input.isMouseButtonPressed(0)) && this.shootCooldown <= 0) {
            this.shoot();
            this.shootCooldown = this.shootRate;
        }

        if (Input.isKeyPressed('KeyE') && this.mineCooldown <= 0) {
            this.plantMine();
            this.mineCooldown = this.mineRate;
        }

        this.bullets = this.bullets.filter(bullet => bullet.active);
        for (const bullet of this.bullets) {
            bullet.update(deltaTime);
        }

        this.mines = this.mines.filter(mine => mine.active);
        for (const mine of this.mines) {
            mine.update(deltaTime);
        }

        super.update(deltaTime);

        if (this.position.x < 0) this.position.x = 0;
        if (this.position.y < 0) this.position.y = 0;
        if (this.position.x + this.size.x > 800) this.position.x = 800 - this.size.x;
        if (this.position.y + this.size.y > 600) this.position.y = 600 - this.size.y;
    }

    private shoot(): void {
        const centerX = this.position.x + this.size.x / 2;
        const centerY = this.position.y + this.size.y / 2;
        
        // Calculate bullet spawn position at the front of the ship
        const frontOffset = this.size.y / 2 + 2;
        const bulletX = centerX + Math.sin(this.rotation) * frontOffset - 2;
        const bulletY = centerY - Math.cos(this.rotation) * frontOffset;
        
        // Calculate bullet direction based on player rotation
        const direction = new Vector2(Math.sin(this.rotation), -Math.cos(this.rotation));
        
        const bullet = new Bullet(bulletX, bulletY, direction);
        this.bullets.push(bullet);
        
        // Play shoot sound
        this.playShootSound();
    }

    private playShootSound(): void {
        if (!this.audioContext) return;

        try {
            // Create oscillator for the laser sound
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            // Connect oscillator to gain to destination
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            // Configure the laser sound
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime); // Start frequency
            oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1); // Drop frequency
            
            // Configure volume envelope
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.2, this.audioContext.currentTime + 0.01); // Quick attack
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1); // Quick decay
            
            // Play the sound
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.1);
        } catch (e) {
            // Silently fail if audio doesn't work
        }
    }

    private plantMine(): void {
        const mineX = this.position.x + this.size.x / 2 - 6;
        const mineY = this.position.y + this.size.y / 2 - 6;
        
        const mine = new Mine(mineX, mineY);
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

        // Spaceship body (main triangle)
        ctx.fillStyle = '#00ff00';
        ctx.beginPath();
        ctx.moveTo(0, -height / 2); // Top point
        ctx.lineTo(-width / 3, height / 2); // Bottom left
        ctx.lineTo(width / 3, height / 2); // Bottom right
        ctx.closePath();
        ctx.fill();

        // Spaceship wings
        ctx.fillStyle = '#00cc00';
        ctx.beginPath();
        ctx.moveTo(-width / 3, height / 4);
        ctx.lineTo(-width / 2, height / 2);
        ctx.lineTo(-width / 4, height / 3);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(width / 3, height / 4);
        ctx.lineTo(width / 2, height / 2);
        ctx.lineTo(width / 4, height / 3);
        ctx.closePath();
        ctx.fill();

        // Cockpit
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, -height / 6, width / 8, 0, Math.PI * 2);
        ctx.fill();

        // Engine glow at the back
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.moveTo(-width / 6, height / 2);
        ctx.lineTo(0, height / 2 + 8);
        ctx.lineTo(width / 6, height / 2);
        ctx.closePath();
        ctx.fill();

        // White outline
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -height / 2);
        ctx.lineTo(-width / 3, height / 2);
        ctx.lineTo(width / 3, height / 2);
        ctx.closePath();
        ctx.stroke();

        ctx.restore();

        for (const bullet of this.bullets) {
            bullet.render(ctx);
        }

        for (const mine of this.mines) {
            mine.render(ctx);
        }
    }
}