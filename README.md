# 2D TypeScript Game

A 2D space combat game built with TypeScript, HTML5 Canvas, and Webpack. Features entity-component architecture, physics-based movement, and progressive level difficulty.

## Screenshot

![Game Screenshot](screenshot.png)

*Space combat game featuring atmospheric moon background, enemy ships, and particle effects*

## Features

- **Player Controls**: WASD/arrow keys for movement, SPACE/left-click to shoot, E to plant mines
- **Combat System**: Fight various enemy ship types with bullets and explosive mines
- **Level Progression**: Defeat enemies to face Guardian Boss battles with increasing difficulty
- **Visual Effects**: Particle-based explosions and dynamic enemy ship designs
- **Enemy AI**: Four distinct ship types (Fighter, Cruiser, Interceptor, Bomber) with unique behaviors

## Quick Start

### Prerequisites
- Node.js and npm installed

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```
Open your browser to the localhost URL shown in the terminal.

### Production Build
```bash
npm run build
```
Built files will be in the `dist/` directory.

## Gameplay

- **Movement**: Use WASD or arrow keys to move your ship
- **Shooting**: Press SPACE or left-click to fire bullets
- **Mines**: Press E to plant explosive mines (2-second cooldown)
- **Objective**: Defeat 5 enemies per level, then face the Guardian Boss
- **Scoring**: 10 points per enemy, 5 points for destroying mines, 500 bonus per level

### Enemy Types
- **Fighter**: Fast and agile with triangular design
- **Cruiser**: Large and slow with rectangular hull
- **Interceptor**: Very fast with sleek design
- **Bomber**: Slow but heavily armed with circular body

### Guardian Bosses
- Appear after defeating 5 enemies per level
- 10 hit points with visual damage effects
- Complex movement patterns and direct attacks
- Significant point rewards for defeat

## Architecture

### Core Engine (`src/engine/`)
- `Game.ts`: Main game loop and canvas management
- `GameObject.ts`: Base class for all game entities
- `Vector2.ts`: 2D vector mathematics
- `Input.ts`: Keyboard and mouse input handling

### Game Logic (`src/game/`)
- Player-controlled spaceship with smooth rotation
- Multiple enemy types with procedural visual generation
- Projectile and mine-based combat systems
- Particle-based explosion effects
- Progressive boss battle system

## Technology Stack

- **TypeScript**: Type-safe game development
- **HTML5 Canvas**: 2D rendering and animation
- **Webpack**: Module bundling and development server
- **Entity-Component Architecture**: Clean, modular game object system

## Development

The project uses a clean entity-component architecture where all game objects extend a base `GameObject` class with standardized `update()` and `render()` methods. The main game loop handles object lifecycle, collision detection, and rendering pipeline.

For detailed development information, see `CLAUDE.md` in the project root.