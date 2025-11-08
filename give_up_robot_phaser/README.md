# Give Up Robot - Phaser 3 Port

A complete port of the classic Flash game "Give Up Robot" to Phaser 3 with JavaScript.

## Original Game

Original game by John Cooney (jmtb02), published on Adult Swim Games.

## Features

- ✅ Complete translation from ActionScript 3 to JavaScript
- ✅ All 50 levels + 11 hard mode levels
- ✅ Grappling hook physics with rope swinging mechanics
- ✅ Pixel-perfect collision detection
- ✅ Particle effects system
- ✅ Moving platforms, falling platforms, electric blocks, and saws
- ✅ Original sprites and sounds
- ✅ Responsive canvas scaling

## Controls

- **LEFT / RIGHT** - Move
- **X, S, or UP** - Jump (hold for higher jump with variable jump height)
- **Z or A** - Throw grappling hook
- **UP / DOWN** - Adjust rope length while grappling
- **LEFT / RIGHT** - Swing while attached to wall
- **ENTER** - Skip/Advance menus

## Installation

```bash
npm install
```

## Development

Run the development server:

```bash
npm run dev
```

Then open http://localhost:3000 in your browser.

## Build

Create a production build:

```bash
npm run build
```

The built files will be in the `dist/` folder, ready to deploy to any static hosting service.

## Project Structure

```
give_up_robot_phaser/
├── public/
│   └── assets/
│       ├── images/      # Sprite sheets and images
│       ├── sounds/      # Sound effects and music
│       └── levels/      # Level data files (XML binary)
├── src/
│   ├── entities/        # Game entities (Player, Grapple, Blocks, etc.)
│   ├── scenes/          # Phaser scenes
│   ├── utils/           # Helper utilities
│   ├── GameConfig.js    # Phaser configuration
│   └── main.js          # Entry point
├── index.html
└── package.json
```

## Technical Details

### Physics

- Custom pixel-perfect collision system (not using Phaser's built-in physics)
- Grappling hook with rope physics, swinging momentum, and adjustable length
- Variable jump height based on button hold duration
- Platform movement with player carrying

### Rendering

- 320x240 base resolution (scaled 2x by default)
- Pixel art rendering with crisp pixels
- Custom tile-based block rendering
- Particle system with object pooling

### Level Loading

- Parses binary XML level data from original game
- Supports all object types: blocks, electric blocks, saws, moving platforms, falling platforms
- Dynamic level size and camera bounds

## Differences from Original

- Uses Phaser 3 instead of FlashPunk
- Some visual effects simplified (screen shake implementation)
- Menu system simplified
- No score submission system (Adult Swim integration removed)

## License

This is a fan port for educational purposes. Original game and assets belong to John Cooney and Adult Swim Games.

## Deployment

You can deploy this game to:
- **GitHub Pages**: `npm run build` then upload `dist/` folder
- **Netlify**: Connect your repo and set build command to `npm run build`
- **Vercel**: Same as Netlify
- **itch.io**: Upload the `dist/` folder as HTML5 game

Enjoy!
