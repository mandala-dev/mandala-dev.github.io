import { GameObject } from './GameObject';
import { Input } from './Input';

export class Game {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private gameObjects: GameObject[] = [];
    private lastTime: number = 0;
    private running: boolean = false;
    private backgroundRenderer: ((ctx: CanvasRenderingContext2D) => void) | null = null;

    constructor(canvasId: string) {
        this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
        if (!this.canvas) {
            throw new Error(`Canvas with id "${canvasId}" not found`);
        }

        this.ctx = this.canvas.getContext('2d')!;
        if (!this.ctx) {
            throw new Error('Could not get 2D rendering context');
        }

        Input.init(this.canvas);
    }

    addGameObject(gameObject: GameObject): void {
        this.gameObjects.push(gameObject);
    }

    setBackgroundRenderer(renderer: (ctx: CanvasRenderingContext2D) => void): void {
        this.backgroundRenderer = renderer;
    }

    removeGameObject(gameObject: GameObject): void {
        const index = this.gameObjects.indexOf(gameObject);
        if (index > -1) {
            this.gameObjects.splice(index, 1);
        }
    }

    start(): void {
        this.running = true;
        this.lastTime = performance.now();
        this.gameLoop();
    }

    stop(): void {
        this.running = false;
    }

    private gameLoop = (): void => {
        if (!this.running) return;

        const currentTime = performance.now();
        const deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        this.update(deltaTime);
        this.render();

        requestAnimationFrame(this.gameLoop);
    };

    private update(deltaTime: number): void {
        this.gameObjects = this.gameObjects.filter(obj => obj.active);
        
        for (const gameObject of this.gameObjects) {
            gameObject.update(deltaTime);
        }
    }

    private render(): void {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (this.backgroundRenderer) {
            this.backgroundRenderer(this.ctx);
        }

        for (const gameObject of this.gameObjects) {
            gameObject.render(this.ctx);
        }
    }

    getCanvas(): HTMLCanvasElement {
        return this.canvas;
    }

    getContext(): CanvasRenderingContext2D {
        return this.ctx;
    }

    getGameObjects(): GameObject[] {
        return [...this.gameObjects];
    }
}