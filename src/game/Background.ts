interface Crater {
    x: number;
    y: number;
    radius: number;
    depth: number;
}

interface Rock {
    x: number;
    y: number;
    size: number;
    shape: number[];
}

interface SurfaceDot {
    x: number;
    y: number;
    size: number;
    opacity: number;
}

interface SurfaceLine {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    opacity: number;
}

export class Background {
    private craters: Crater[] = [];
    private rocks: Rock[] = [];
    private surfaceDots: SurfaceDot[] = [];
    private surfaceLines: SurfaceLine[] = [];
    private baseColor = '#2a2a2a';
    private craterColor = '#1a1a1a';
    private highlightColor = '#3a3a3a';

    constructor(private width: number, private height: number) {
        this.generateCraters();
        this.generateRocks();
        this.generateSurfaceTexture();
    }

    private generateCraters(): void {
        const numCraters = 15 + Math.floor(Math.random() * 10);
        
        for (let i = 0; i < numCraters; i++) {
            const crater: Crater = {
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                radius: 10 + Math.random() * 40,
                depth: 0.3 + Math.random() * 0.7
            };
            this.craters.push(crater);
        }

        this.craters.sort((a, b) => b.radius - a.radius);
    }

    private generateRocks(): void {
        const numRocks = 20 + Math.floor(Math.random() * 15);
        
        for (let i = 0; i < numRocks; i++) {
            const rock: Rock = {
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: 2 + Math.random() * 6,
                shape: this.generateRockShape()
            };
            this.rocks.push(rock);
        }
    }

    private generateRockShape(): number[] {
        const points = 6 + Math.floor(Math.random() * 6);
        const shape: number[] = [];
        
        for (let i = 0; i < points; i++) {
            const angle = (i / points) * Math.PI * 2;
            const variance = 0.7 + Math.random() * 0.6;
            shape.push(Math.cos(angle) * variance);
            shape.push(Math.sin(angle) * variance);
        }
        
        return shape;
    }

    private generateSurfaceTexture(): void {
        // Generate static dots
        const numDots = 100;
        for (let i = 0; i < numDots; i++) {
            this.surfaceDots.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: Math.random() * 1.5,
                opacity: 0.1 + Math.random() * 0.2
            });
        }
        
        // Generate static lines
        const numLines = 20;
        for (let i = 0; i < numLines; i++) {
            const x1 = Math.random() * this.width;
            const y1 = Math.random() * this.height;
            this.surfaceLines.push({
                x1: x1,
                y1: y1,
                x2: x1 + (Math.random() - 0.5) * 20,
                y2: y1 + (Math.random() - 0.5) * 20,
                opacity: 0.05 + Math.random() * 0.1
            });
        }
    }

    public render(ctx: CanvasRenderingContext2D): void {
        ctx.fillStyle = this.baseColor;
        ctx.fillRect(0, 0, this.width, this.height);

        this.renderCraters(ctx);
        this.renderRocks(ctx);
        this.renderSurfaceTexture(ctx);
    }

    private renderCraters(ctx: CanvasRenderingContext2D): void {
        ctx.save();
        
        for (const crater of this.craters) {
            const gradient = ctx.createRadialGradient(
                crater.x, crater.y, 0,
                crater.x, crater.y, crater.radius
            );
            
            gradient.addColorStop(0, this.craterColor);
            gradient.addColorStop(0.6, this.darkenColor(this.baseColor, 0.3));
            gradient.addColorStop(0.8, this.baseColor);
            gradient.addColorStop(1, this.highlightColor);

            ctx.beginPath();
            ctx.arc(crater.x, crater.y, crater.radius, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();

            const rimGradient = ctx.createRadialGradient(
                crater.x - crater.radius * 0.3, crater.y - crater.radius * 0.3, 0,
                crater.x, crater.y, crater.radius * 0.9
            );
            rimGradient.addColorStop(0, this.lightenColor(this.highlightColor, 0.5));
            rimGradient.addColorStop(1, 'transparent');

            ctx.beginPath();
            ctx.arc(crater.x, crater.y, crater.radius * 0.9, 0, Math.PI * 2);
            ctx.fillStyle = rimGradient;
            ctx.fill();
        }
        
        ctx.restore();
    }

    private renderRocks(ctx: CanvasRenderingContext2D): void {
        ctx.save();
        
        for (const rock of this.rocks) {
            ctx.save();
            ctx.translate(rock.x, rock.y);
            ctx.scale(rock.size, rock.size);
            
            ctx.beginPath();
            ctx.moveTo(rock.shape[0], rock.shape[1]);
            
            for (let i = 2; i < rock.shape.length; i += 2) {
                ctx.lineTo(rock.shape[i], rock.shape[i + 1]);
            }
            
            ctx.closePath();
            
            ctx.fillStyle = this.darkenColor(this.baseColor, 0.4);
            ctx.fill();
            
            ctx.strokeStyle = this.darkenColor(this.baseColor, 0.6);
            ctx.lineWidth = 0.2;
            ctx.stroke();
            
            ctx.restore();
        }
        
        ctx.restore();
    }

    private renderSurfaceTexture(ctx: CanvasRenderingContext2D): void {
        ctx.save();
        
        // Render pre-generated dots
        for (const dot of this.surfaceDots) {
            ctx.fillStyle = `rgba(255, 255, 255, ${dot.opacity})`;
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Render pre-generated lines
        for (const line of this.surfaceLines) {
            ctx.strokeStyle = `rgba(255, 255, 255, ${line.opacity})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(line.x1, line.y1);
            ctx.lineTo(line.x2, line.y2);
            ctx.stroke();
        }
        
        ctx.restore();
    }

    private darkenColor(color: string, factor: number): string {
        const hex = color.replace('#', '');
        const r = Math.max(0, parseInt(hex.substr(0, 2), 16) * (1 - factor));
        const g = Math.max(0, parseInt(hex.substr(2, 2), 16) * (1 - factor));
        const b = Math.max(0, parseInt(hex.substr(4, 2), 16) * (1 - factor));
        
        return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`;
    }

    private lightenColor(color: string, factor: number): string {
        const hex = color.replace('#', '');
        const r = Math.min(255, parseInt(hex.substr(0, 2), 16) + (255 * factor));
        const g = Math.min(255, parseInt(hex.substr(2, 2), 16) + (255 * factor));
        const b = Math.min(255, parseInt(hex.substr(4, 2), 16) + (255 * factor));
        
        return `rgb(${Math.floor(r)}, ${Math.floor(g)}, ${Math.floor(b)})`;
    }
}