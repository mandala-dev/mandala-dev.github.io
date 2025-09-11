# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.
Every development plan MUST include updating CLAUDE.md as the final task.

## Development Commands

- **Development server**: `npm run dev` - Starts webpack dev server with hot reloading on localhost
- **Production build**: `npm run build` - Creates optimized bundle in `dist/` directory
- **Test**: Currently no test framework configured (test script exits with error)

## Architecture Overview

This is a TypeScript-based 2D game built with HTML5 Canvas and Webpack. The project follows a clean entity-component architecture:

### Core Engine (`src/engine/`)
- **Game.ts**: Main game loop manager that handles canvas setup, game object lifecycle, and rendering pipeline
- **GameObject.ts**: Abstract base class for all game entities with position, velocity, collision detection
- **Vector2.ts**: 2D vector math utilities for position and movement calculations
- **Input.ts**: Centralized input handling system for keyboard and mouse events

### Game Logic (`src/game/`)
- **Player.ts**: Player-controlled spaceship with WASD/arrow key movement, smooth rotation toward movement direction, boundary collision, directional shooting system, and Web Audio API laser sound effects
- **Enemy.ts**: AI-controlled colorful ship sprites with 4 different types (fighter, cruiser, interceptor, bomber) featuring random HSL colors, procedural noise details, bullet firing capability, and mine planting
- **EnemyBullet.ts**: Red projectiles fired by enemy ships that can kill the player
- **Bullet.ts**: Directional projectiles fired by the player in the direction they're facing, with omnidirectional boundary cleanup
- **Mine.ts**: Unified explosive traps with configurable colors - red/orange for player mines, blue for enemy mines - that arm after 1 second and detonate when opponents come within range
- **GuardianShip.ts**: Large level boss enemies that appear slowly with spawn animation after 5 enemies are defeated, featuring 10 hit points, flicker damage effects, visual decay, and single-shot direct attack
- **GuardianBullet.ts**: Pulsing red energy projectiles fired by Guardian Bosses with glow effects and sparkling animations
- **Explosion.ts**: Particle-based visual effects with procedural explosion sound effects that trigger when enemies are destroyed or player dies
- **Background.ts**: Moon-like surface background with procedurally generated craters, rocks, and surface texture for atmospheric space combat environment

### Entry Points
- **index.html**: Canvas setup with 800x600 game area and basic styling
- **index.ts**: Main game class that orchestrates player spawning, enemy waves, collision detection, and game state

## Key Patterns

### Game Object Lifecycle
All game entities extend `GameObject` and implement:
- `update(deltaTime)`: Called every frame for game logic
- `render(ctx)`: Called every frame for drawing
- `active` property: Controls object lifecycle (inactive objects are automatically removed)

### Canvas Coordinates
- Game area: 800x600 pixels
- Player bounds checking keeps entities within canvas
- Enemies spawn from random sides and move toward player

### Input System
Uses singleton `Input` class initialized with canvas reference. Check key states with `Input.isKeyPressed('KeyW')` format.

### Player Movement and Rotation
- **Movement**: WASD/arrow keys control velocity in 8 directions with normalized movement
- **Rotation**: Player automatically rotates to face movement direction with smooth interpolation (3 rad/s)
- **Shooting**: Bullets fire from the front of the ship in the direction the player is facing
- **Boundary collision**: Player movement restricted to screen bounds

### Combat System
- **Player shooting**: Player can shoot bullets using SPACE key or left mouse click
- **Player rate limiting**: 0.2 second cooldown between shots (5 shots per second)
- **Player mine planting**: Player can plant mines using E key with 2 second cooldown
- **Enemy combat**: Enemies shoot red bullets every 4-6 seconds and plant blue mines every 8-12 seconds
- **Collision detection**: Bullets destroy enemies on impact, awarding 10 points each
- **Player vulnerability**: Enemy bullets and armed enemy mines can kill the player instantly
- **Mine explosions**: Armed mines detonate when enemies/player enter 40-pixel radius
- **Mine destruction**: Player bullets can destroy enemy mines for 5 bonus points
- **Bullet lifecycle**: All bullets automatically deactivate when leaving screen boundaries

### Mine System
- **Arming phase**: Mines take 1 second to arm after placement, shown with orange color and yellow arming circle
- **Armed state**: Armed mines pulse red with white center light and spike details
- **Explosion radius**: 40-pixel blast radius that can destroy multiple enemies simultaneously  
- **Visual feedback**: Mines have distinct arming and armed visual states with pulsing animations
- **Strategic placement**: Mines remain stationary where planted, creating area denial zones

### Game State Management
- **Start screen**: Welcome screen with game title, controls instructions, and "Press SPACE to Start" prompt
- **Lives system**: Player starts with 3 lives, loses one life per death, respawns after 1-second delay
- **Game over**: Triggered when all lives are lost, shows final score and level reached with 3-second countdown
- **Auto-restart**: Game automatically returns to start screen after game over countdown

### Level Progression System
- **Level structure**: Each level requires defeating 5 regular enemies before the Guardian Boss appears
- **Guardian Boss**: Large, powerful enemy ship that spawns after level requirements are met
- **Boss mechanics**: 
  - **Spawn animation**: 2-second slow appearance with scaling effect and glow
  - 10 hit points with visual flicker effect when damaged
  - Progressive visual decay with each hit (sparks, smoke, color degradation)
  - Complex movement patterns (figure-8 while pursuing player)
  - **Offensive capabilities**: Fires single direct shots every 1.5-2 seconds at player
  - **Guardian bullets**: Pulsing red energy balls with outer glow and rotating sparks
  - 50 points per hit, 500 bonus points for level completion
- **Difficulty scaling**: Enemy spawn rate increases by 0.1 seconds per level (minimum 0.8s)
- **Level UI**: Shows current level, lives remaining, enemy kill progress, and Guardian Boss health bar

### Visual Effects System
- **Explosions**: Particle-based explosions created at collision points
- **Particle system**: 8 particles per explosion with random colors (orange/yellow/white spectrum)
- **Animation**: Particles fade out over 0.3-0.7 seconds with physics-based movement and air resistance

### Enemy Design System
- **Ship types**: 4 distinct enemy ship designs with unique characteristics:
  - **Fighter**: Fast (1.2-1.5x speed), small-medium size (0.8-1.2x), agile with triangular body and wings
  - **Cruiser**: Slow (0.7-0.9x speed), large size (1.2-1.8x), rectangular hull with bridge and engine pods
  - **Interceptor**: Very fast (1.4-1.8x speed), small size (0.7-1.0x), sleek design with side fins
  - **Bomber**: Very slow (0.6-0.8x speed), very large size (1.3-2.0x), circular body with weapon pods
- **Color generation**: Random HSL-based color schemes with primary, secondary, and accent colors
- **Procedural variance**: 
  - Size multipliers based on ship type with random variation
  - Speed variation matching ship class characteristics
  - Continuous rotation with random rotation speeds (-1 to 1 rad/s)
- **Enhanced visual noise**: 8-20 random elements per ship including:
  - Colored dots and geometric shapes (rectangles, triangles)
  - 3-8 accent lines using ship colors
  - Bright random colored highlights (30% chance per element)
  - Consistent pseudo-random generation using noise offset seed

### Background Rendering System
- **Moon-like surface**: Procedurally generated lunar landscape with realistic crater formations
- **Crater generation**: 15-25 craters of varying sizes (10-50px radius) with depth-based shading and rim highlights
- **Rock formations**: 20-35 irregular rock shapes with procedural vertex generation for natural appearance
- **Surface texture**: Scattered surface details including dust particles and micro-fractures for realism
- **Color palette**: Realistic lunar colors (dark grays #1a1a1a to light grays #3a3a3a) with subtle highlights
- **Rendering order**: Background renders first, providing atmospheric depth without interfering with gameplay
- **Performance**: Static generation at game start with efficient single-pass rendering per frame

### Audio System
- **Web Audio API**: Browser-native audio generation for sound effects
- **Laser sound**: Procedurally generated shooting sound using oscillators with frequency sweep (800Hz→200Hz)
- **Explosion sound**: White noise-based explosion effect with lowpass filtering (800Hz→100Hz) for realistic rumble
- **Volume envelopes**: Quick attack and exponential decay patterns for punchy, impactful sound effects
- **Audio filtering**: Biquad filters for frequency shaping and realistic sound characteristics
- **Graceful degradation**: Audio system fails silently if Web Audio API is not supported
- **Performance**: Real-time audio synthesis without external audio files

## Build Configuration

- **TypeScript**: ES2020 target with strict mode enabled
- **Webpack**: Single bundle output to `dist/bundle.js` with source maps
- **Development**: Hot reloading enabled on webpack dev server

## Session Documentation

A complete development log is available at `weblog/session-log.html` documenting the entire development session from initial setup to final implementation.