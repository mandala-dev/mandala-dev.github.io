export class Input {
    private static keys: { [key: string]: boolean } = {};
    private static mousePos: { x: number; y: number } = { x: 0, y: 0 };
    private static mouseButtons: { [button: number]: boolean } = {};

    static init(canvas: HTMLCanvasElement): void {
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });

        canvas.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            this.mousePos.x = e.clientX - rect.left;
            this.mousePos.y = e.clientY - rect.top;
        });

        canvas.addEventListener('mousedown', (e) => {
            this.mouseButtons[e.button] = true;
        });

        canvas.addEventListener('mouseup', (e) => {
            this.mouseButtons[e.button] = false;
        });
    }

    static isKeyPressed(key: string): boolean {
        return !!this.keys[key];
    }

    static getMousePosition(): { x: number; y: number } {
        return { ...this.mousePos };
    }

    static isMouseButtonPressed(button: number): boolean {
        return !!this.mouseButtons[button];
    }
}