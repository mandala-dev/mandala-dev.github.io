import { Game } from './engine/Game';
import { Player } from './game/Player';
import { Enemy } from './game/Enemy';
import { Explosion } from './game/Explosion';
import { Mine } from './game/Mine';
import { GuardianShip } from './game/GuardianShip';
import { GuardianBullet } from './game/GuardianBullet';
import { EnemyBullet } from './game/EnemyBullet';
import { Background } from './game/Background';
import { Vector2 } from './engine/Vector2';
import { Input } from './engine/Input';

class SimpleGame {
    private game: Game;
    private player: Player;
    private background: Background;
    private enemies: Enemy[] = [];
    private explosions: Explosion[] = [];
    private guardian: GuardianShip | null = null;
    private enemySpawnTimer: number = 0;
    private enemySpawnInterval: number = 2;
    private score: number = 0;
    private lives: number = 3;
    private gameOverTimer: number = 0;
    private isGameOver: boolean = false;
    private gameStarted: boolean = false;
    private playerDying: boolean = false;
    private level: number = 1;
    private enemiesKilledThisLevel: number = 0;
    private enemiesNeededPerLevel: number = 5;
    private isGuardianPhase: boolean = false;

    constructor() {
        this.game = new Game('gameCanvas');
        this.background = new Background(800, 600);
        this.game.setBackgroundRenderer((ctx) => this.background.render(ctx));
        this.player = new Player(400, 300);
        this.player.active = false; // Hide player until game starts

        this.startGameLoop();
    }

    private startGameLoop(): void {
        const gameLoop = () => {
            this.update();
            this.render();
            requestAnimationFrame(gameLoop);
        };

        this.game.start();
        gameLoop();
    }

    private update(): void {
        if (!this.gameStarted) {
            if (Input.isKeyPressed('Space')) {
                this.startGame();
            }
            return;
        }
        
        if (this.isGameOver) {
            this.gameOverTimer += 1/60;
            if (this.gameOverTimer >= 3.0) {
                this.resetGame();
                this.isGameOver = false;
                this.gameOverTimer = 0;
                this.gameStarted = false;
            }
        } else {
            if (!this.isGuardianPhase) {
                this.enemySpawnTimer += 1/60;
                
                if (this.enemySpawnTimer >= this.enemySpawnInterval && this.enemiesKilledThisLevel < this.enemiesNeededPerLevel) {
                    this.spawnEnemy();
                    this.enemySpawnTimer = 0;
                }

                // Check if we need to spawn guardian
                if (this.enemiesKilledThisLevel >= this.enemiesNeededPerLevel && this.enemies.length === 0 && !this.guardian) {
                    this.spawnGuardian();
                }
            }

            // Check collisions with enemies
            for (const enemy of this.enemies) {
                if (this.player.intersects(enemy) && !this.playerDying) {
                    this.handlePlayerDeath();
                    return;
                }
            }

            // Check collision with guardian
            if (this.guardian && this.guardian.active && this.player.intersects(this.guardian) && !this.playerDying) {
                this.handlePlayerDeath();
                return;
            }

            // Check collision with guardian bullets
            if (this.guardian && this.guardian.active) {
                for (const bullet of this.guardian.bullets) {
                    if (bullet.active && this.player.intersects(bullet) && !this.playerDying) {
                        this.handlePlayerDeath();
                        return;
                    }
                }
            }

            // Check collision with enemy bullets
            for (const enemy of this.enemies) {
                for (const bullet of enemy.bullets) {
                    if (bullet.active && this.player.intersects(bullet) && !this.playerDying) {
                        this.handlePlayerDeath();
                        return;
                    }
                }
            }

            // Check collision with enemy mines
            for (const enemy of this.enemies) {
                for (const mine of enemy.mines) {
                    if (!mine.isArmed()) continue;
                    
                    const playerCenter = this.player.position.add(new Vector2(this.player.size.x / 2, this.player.size.y / 2));
                    const mineCenter = mine.position.add(new Vector2(mine.size.x / 2, mine.size.y / 2));
                    const distance = playerCenter.distance(mineCenter);

                    if (distance <= mine.getExplosionRadius() && !this.playerDying) {
                        // Explode mine and kill player
                        mine.explode();
                        this.handlePlayerDeath();
                        return;
                    }
                }
            }

            // Bullet-enemy collisions
            for (const bullet of this.player.bullets) {
                for (let i = this.enemies.length - 1; i >= 0; i--) {
                    const enemy = this.enemies[i];
                    if (bullet.intersects(enemy)) {
                        bullet.active = false;
                        enemy.active = false;
                        this.score += 10;
                        this.enemiesKilledThisLevel++;
                        this.createExplosion(enemy.position.x + enemy.size.x / 2, 
                                           enemy.position.y + enemy.size.y / 2);
                        break;
                    }
                }

                // Bullet-guardian collisions
                if (this.guardian && this.guardian.active && bullet.intersects(this.guardian)) {
                    bullet.active = false;
                    this.guardian.takeDamage();
                    this.score += 50; // Bonus points for hitting guardian
                    
                    if (this.guardian.isDead()) {
                        this.createExplosion(this.guardian.position.x + this.guardian.size.x / 2,
                                           this.guardian.position.y + this.guardian.size.y / 2);
                        this.guardian.active = false;
                        this.completeLevel();
                    }
                    break;
                }
            }
        }

        // Check mine-enemy collisions
        for (const mine of this.player.mines) {
            if (!mine.isArmed()) continue;

            for (let i = this.enemies.length - 1; i >= 0; i--) {
                const enemy = this.enemies[i];
                const distance = mine.position.add(new Vector2(mine.size.x / 2, mine.size.y / 2))
                    .distance(enemy.position.add(new Vector2(enemy.size.x / 2, enemy.size.y / 2)));

                if (distance <= mine.getExplosionRadius()) {
                    // Explode mine
                    mine.explode();
                    this.createExplosion(mine.position.x + mine.size.x / 2, 
                                       mine.position.y + mine.size.y / 2);

                    // Destroy all enemies in explosion radius
                    for (let j = this.enemies.length - 1; j >= 0; j--) {
                        const otherEnemy = this.enemies[j];
                        const enemyDistance = mine.position.add(new Vector2(mine.size.x / 2, mine.size.y / 2))
                            .distance(otherEnemy.position.add(new Vector2(otherEnemy.size.x / 2, otherEnemy.size.y / 2)));

                        if (enemyDistance <= mine.getExplosionRadius()) {
                            otherEnemy.active = false;
                            this.score += 15; // Bonus points for mine kills
                            this.enemiesKilledThisLevel++;
                            this.createExplosion(otherEnemy.position.x + otherEnemy.size.x / 2,
                                               otherEnemy.position.y + otherEnemy.size.y / 2);
                        }
                    }
                    break;
                }
            }
        }

        // Player bullets can destroy enemy mines
        for (const bullet of this.player.bullets) {
            for (const enemy of this.enemies) {
                for (let i = enemy.mines.length - 1; i >= 0; i--) {
                    const mine = enemy.mines[i];
                    if (bullet.intersects(mine)) {
                        bullet.active = false;
                        mine.active = false;
                        this.score += 5; // Small bonus for destroying enemy mines
                        this.createExplosion(mine.position.x + mine.size.x / 2, 
                                           mine.position.y + mine.size.y / 2);
                        break;
                    }
                }
            }
        }

        // Clean up inactive objects
        this.enemies = this.enemies.filter(enemy => enemy.active);
        this.explosions = this.explosions.filter(explosion => explosion.active);
        
        // Clean up enemy bullets and mines from inactive enemies
        for (const enemy of this.enemies) {
            enemy.bullets = enemy.bullets.filter(bullet => bullet.active);
            enemy.mines = enemy.mines.filter(mine => mine.active);
        }

        for (const explosion of this.explosions) {
            explosion.update(1/60);
        }

        // Update guardian
        if (this.guardian && this.guardian.active) {
            this.guardian.update(1/60);
        }
    }

    private spawnEnemy(): void {
        const side = Math.floor(Math.random() * 4);
        let x: number, y: number;

        switch (side) {
            case 0:
                x = Math.random() * 800;
                y = -20;
                break;
            case 1:
                x = 820;
                y = Math.random() * 600;
                break;
            case 2:
                x = Math.random() * 800;
                y = 620;
                break;
            case 3:
                x = -20;
                y = Math.random() * 600;
                break;
            default:
                x = 0;
                y = 0;
        }

        const enemy = new Enemy(x, y, this.level);
        enemy.setTarget(this.player);
        this.enemies.push(enemy);
        this.game.addGameObject(enemy);
    }

    private spawnGuardian(): void {
        this.isGuardianPhase = true;
        
        // Calculate furthest corner from player
        const playerX = this.player.position.x + this.player.size.x / 2;
        const playerY = this.player.position.y + this.player.size.y / 2;
        
        const corners = [
            { x: 60, y: 60 },      // Top-left
            { x: 740, y: 60 },     // Top-right  
            { x: 60, y: 540 },     // Bottom-left
            { x: 740, y: 540 }     // Bottom-right
        ];
        
        let furthestCorner = corners[0];
        let maxDistance = 0;
        
        for (const corner of corners) {
            const distance = Math.sqrt(
                Math.pow(corner.x - playerX, 2) + Math.pow(corner.y - playerY, 2)
            );
            if (distance > maxDistance) {
                maxDistance = distance;
                furthestCorner = corner;
            }
        }
        
        this.guardian = new GuardianShip(furthestCorner.x - 30, furthestCorner.y - 30);
        this.guardian.setTarget(this.player);
        this.game.addGameObject(this.guardian);
    }

    private completeLevel(): void {
        this.level++;
        this.enemiesKilledThisLevel = 0;
        this.isGuardianPhase = false;
        this.guardian = null;
        
        // Increase difficulty slightly
        this.enemySpawnInterval = Math.max(0.8, this.enemySpawnInterval - 0.1);
        this.score += 500; // Level completion bonus
    }

    private createExplosion(x: number, y: number): void {
        const explosion = new Explosion(x, y, 8);
        this.explosions.push(explosion);
        this.game.addGameObject(explosion);
    }

    private resetGame(): void {
        this.enemies.forEach(enemy => enemy.active = false);
        this.enemies = [];
        this.explosions.forEach(explosion => explosion.active = false);
        this.explosions = [];
        this.player.bullets.forEach(bullet => bullet.active = false);
        this.player.bullets = [];
        this.player.mines.forEach(mine => mine.active = false);
        this.player.mines = [];
        // Clean up enemy bullets and mines
        for (const enemy of this.enemies) {
            enemy.bullets.forEach(bullet => bullet.active = false);
            enemy.bullets = [];
            enemy.mines.forEach(mine => mine.active = false);
            enemy.mines = [];
        }
        if (this.guardian) {
            this.guardian.bullets.forEach(bullet => bullet.active = false);
            this.guardian.active = false;
            this.guardian = null;
        }
        this.player.position.x = 400;
        this.player.position.y = 300;
        this.player.active = false; // Hide player until game starts again
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.enemiesKilledThisLevel = 0;
        this.isGuardianPhase = false;
        this.enemySpawnTimer = 0;
        this.enemySpawnInterval = 2;
    }

    private handlePlayerDeath(): void {
        if (this.playerDying) return; // Prevent multiple death calls
        
        this.playerDying = true;
        this.createExplosion(this.player.position.x + this.player.size.x / 2, 
                           this.player.position.y + this.player.size.y / 2);
        this.player.active = false;
        this.lives--;
        
        console.log(`Player death! Lives remaining: ${this.lives}`);
        
        if (this.lives <= 0) {
            console.log('Game over triggered!');
            this.isGameOver = true;
            this.playerDying = false; // Reset for next game
        } else {
            console.log('Respawning player in 1 second...');
            // Respawn player after a brief delay
            setTimeout(() => {
                this.respawnPlayer();
            }, 1000);
        }
    }

    private respawnPlayer(): void {
        this.player.position.x = 400;
        this.player.position.y = 300;
        this.player.active = true;
        this.playerDying = false; // Reset dying state
        this.game.addGameObject(this.player);
        console.log(`Player respawned! Lives: ${this.lives}`);
    }

    private startGame(): void {
        this.gameStarted = true;
        this.lives = 3;
        this.score = 0;
        this.level = 1;
        this.enemiesKilledThisLevel = 0;
        this.isGuardianPhase = false;
        this.enemySpawnTimer = 2; // Start at interval value for immediate first spawn
        this.enemySpawnInterval = 2;
        this.playerDying = false;
        this.player.position.x = 400;
        this.player.position.y = 300;
        this.player.active = true;
        this.game.addGameObject(this.player);
        console.log(`Game started! Lives: ${this.lives}`);
    }

    private render(): void {
        const ctx = this.game.getContext();
        
        if (!this.gameStarted) {
            this.renderStartScreen(ctx);
            return;
        }
        
        if (this.isGameOver) {
            this.renderGameOverScreen(ctx);
            return;
        }
        
        // Game UI
        ctx.fillStyle = '#ffffff';
        ctx.font = '20px Arial';
        ctx.fillText(`Score: ${this.score}`, 10, 30);
        ctx.fillText(`Level: ${this.level}`, 10, 60);
        ctx.fillText(`Lives: ${this.lives}`, 10, 90);
        
        if (this.isGuardianPhase) {
            ctx.fillStyle = '#ff4444';
            ctx.fillText('GUARDIAN BOSS!', 10, 120);
            if (this.guardian) {
                ctx.fillText(`Guardian Health: ${this.guardian.getHealth()}/10`, 10, 150);
            }
        } else {
            ctx.fillStyle = '#ffaa00';
            ctx.fillText(`Enemies: ${this.enemiesKilledThisLevel}/${this.enemiesNeededPerLevel}`, 10, 120);
        }
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '16px Arial';
        ctx.fillText('Use WASD or Arrow Keys to move', 10, 580);
        ctx.fillText('Press SPACE or click to shoot!', 10, 560);
        ctx.fillText('Press E to plant mines!', 10, 540);
    }

    private renderStartScreen(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = '#ffffff';
        ctx.font = '48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('SPACE COMBAT', 400, 200);
        
        ctx.font = '24px Arial';
        ctx.fillText('Defend against enemy ships and defeat Guardian Bosses!', 400, 250);
        
        ctx.font = '20px Arial';
        ctx.fillText('CONTROLS:', 400, 320);
        ctx.fillText('WASD or Arrow Keys - Move', 400, 350);
        ctx.fillText('SPACE or Left Click - Shoot', 400, 380);
        ctx.fillText('E - Plant Mines', 400, 410);
        
        ctx.font = '32px Arial';
        ctx.fillStyle = '#ffff00';
        ctx.fillText('Press SPACE to Start!', 400, 500);
        
        ctx.textAlign = 'left';
    }

    private renderGameOverScreen(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, 800, 600);
        
        ctx.fillStyle = '#ff4444';
        ctx.font = '48px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', 400, 250);
        
        ctx.fillStyle = '#ffffff';
        ctx.font = '24px Arial';
        ctx.fillText(`Final Score: ${this.score}`, 400, 300);
        ctx.fillText(`Level Reached: ${this.level}`, 400, 330);
        
        ctx.font = '20px Arial';
        ctx.fillText('Restarting in ' + Math.ceil(3 - this.gameOverTimer) + ' seconds...', 400, 400);
        
        ctx.textAlign = 'left';
    }
}

window.addEventListener('DOMContentLoaded', () => {
    new SimpleGame();
});