import Phaser from 'phaser';
import LevelLoader from '../utils/LevelLoader.js';
import Player from '../entities/Player.js';
import Block from '../entities/Block.js';
import ElectricBlock from '../entities/ElectricBlock.js';
import Saw from '../entities/Saw.js';
import MovingPlat from '../entities/MovingPlat.js';
import FallingPlat from '../entities/FallingPlat.js';
import Particle from '../entities/Particle.js';
import Backdrop from '../entities/Backdrop.js';

export default class LevelScene extends Phaser.Scene {
  constructor() {
    super('LevelScene');
  }

  init(data) {
    this.currentLevel = data.level || 1;
    this.gameMode = data.mode || 0; // 0 = normal, 1 = hard
  }

  create() {
    // Setup
    this.blocks = [];
    this.entities = [];
    this.particlePool = [];
    this.activeParticles = [];
    this.shaking = false;
    this.shakeAmount = 0;
    this.shakeTimer = 0;
    this.levelTime = 0;
    this.restartDelay = 0;

    // Create backdrop (should be first, behind everything)
    this.backdrop = new Backdrop(this, 0, 0);

    // Setup keyboard controls
    this.cursors = {
      left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
      right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
      up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
      down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
      skip: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER)
    };

    // Jump keys: X, S, or UP
    this.jumpKeys = [
      this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X),
      this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP)
    ];

    // Grapple keys: Z or A
    this.grappleKeys = [
      this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
      this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A)
    ];

    // Create graphics for grapple rope
    this.grappleGraphics = this.add.graphics();
    this.grappleGraphics.setDepth(800);

    // Create graphics for particles (batch rendering)
    this.particleGraphics = this.add.graphics();
    this.particleGraphics.setDepth(500);

    // Create graphics for end line
    this.endLineGraphics = this.add.graphics();
    this.endLineGraphics.setDepth(10000);

    // Create particle pool
    for (let i = 0; i < 200; i++) {
      this.particlePool.push(new Particle(this));
    }

    // Load and build level
    this.loadLevel();

    // Create UI
    this.createUI();

    // Play game music
    if (!this.sound.get('mus_game')) {
      this.sound.play('mus_game', { loop: true, volume: 0.5 });
    }
  }

  loadLevel() {
    const levelData = LevelLoader.parseLevel(this, this.currentLevel, this.gameMode);

    if (!levelData) {
      console.error('Failed to load level');
      return;
    }

    this.levelWidth = levelData.width;
    this.levelHeight = levelData.height;

    // Set camera bounds
    this.cameras.main.setBounds(0, 0, this.levelWidth, this.levelHeight);

    // Create solid blocks
    levelData.solids.forEach(solid => {
      let height = solid.h;
      if (solid.y + solid.h === this.levelHeight) {
        height += 24; // Extend bottom blocks
      }
      const block = new Block(this, solid.x, solid.y, solid.w, height);
      this.blocks.push(block);
    });

    // Create objects
    levelData.objects.forEach(obj => {
      switch (obj.type) {
        case 'player':
          this.player = new Player(this, obj.x, obj.y + 3);
          break;

        case 'electricBlock':
          let eHeight = obj.height;
          if (obj.y + obj.height === this.levelHeight) {
            eHeight += 24;
          }
          const elecBlock = new ElectricBlock(this, obj.x, obj.y, obj.width, eHeight);
          this.blocks.push(elecBlock);
          break;

        case 'saw':
          const saw = new Saw(this, obj.x, obj.y, obj.flip);
          this.blocks.push(saw);
          break;

        case 'fallingPlat':
          const fallingPlat = new FallingPlat(this, obj.x, obj.y, obj.width, obj.height);
          this.blocks.push(fallingPlat);
          break;

        case 'movingPlat':
          const movingPlat = new MovingPlat(
            this,
            obj.x,
            obj.y,
            obj.width,
            obj.height,
            obj.nodeX,
            obj.nodeY,
            obj.speed,
            obj.dontMove,
            obj.stopAtEnd
          );
          this.blocks.push(movingPlat);
          break;
      }
    });

    // Add left and top walls
    this.blocks.push(new Block(this, -8, 0, 8, this.levelHeight));
    this.blocks.push(new Block(this, 0, -8, this.levelWidth, 8));

    // Set player reference for all blocks
    this.blocks.forEach(block => {
      block.player = this.player;
      if (block instanceof FallingPlat) {
        block.setEndY(this.levelHeight);
      }
    });

    // Center camera on player
    if (this.player) {
      this.cameras.main.scrollX = this.player.x - 320;
      this.cameras.main.scrollY = this.player.y - 240;
    }

    // Draw end line (3 vertical lines at the right edge)
    this.endLineGraphics.clear();
    this.endLineGraphics.fillStyle(0x444444, 1);
    this.endLineGraphics.fillRect(this.levelWidth - 3, 0, 3, this.levelHeight);
    this.endLineGraphics.fillRect(this.levelWidth - 6, 0, 2, this.levelHeight);
    this.endLineGraphics.fillRect(this.levelWidth - 8, 0, 1, this.levelHeight);
  }

  createUI() {
    // Level text
    const levelText = this.gameMode === 0
      ? `Level ${this.currentLevel}`
      : `Hard ${this.currentLevel}`;

    this.levelLabel = this.add.text(20, 20, levelText, {
      fontFamily: 'Arial',
      fontSize: '32px',
      color: '#666666',
      fontStyle: 'bold'
    });
    this.levelLabel.setScrollFactor(0);
    this.levelLabel.setDepth(10000);

    // Time display
    this.timeLabel = this.add.text(20, 60, '0:00', {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#555555'
    });
    this.timeLabel.setScrollFactor(0);
    this.timeLabel.setDepth(10000);
  }

  update(time, delta) {
    // Update backdrop
    if (this.backdrop) {
      this.backdrop.update();
    }

    // Update time
    this.levelTime++;
    const seconds = Math.floor(this.levelTime / 60);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    this.timeLabel.setText(`${minutes}:${secs.toString().padStart(2, '0')}`);

    // Update restart delay
    if (this.restartDelay > 0) {
      this.restartDelay--;
      if (this.restartDelay === 0) {
        this.restart();
      }
    }

    // Update player
    if (this.player) {
      this.player.update(this.cursors, this.jumpKeys, this.grappleKeys);
    }

    // Update entities (iterate backwards for safe removal)
    for (let i = this.entities.length - 1; i >= 0; i--) {
      const entity = this.entities[i];
      if (entity && entity.active !== false && entity.scene) {
        entity.update(this.cursors);
      }
    }

    // Update blocks
    this.blocks.forEach(block => {
      if (block.update) {
        block.update();
      }
    });

    // Update and render particles
    this.particleGraphics.clear();
    for (let i = this.activeParticles.length - 1; i >= 0; i--) {
      const particle = this.activeParticles[i];
      particle.update();

      if (!particle.active) {
        this.activeParticles.splice(i, 1);
        this.particlePool.push(particle);
      } else if (particle.delay === 0) {
        // Render particle
        const alpha = particle.getAlpha();
        this.particleGraphics.fillStyle(particle.color, alpha);
        this.particleGraphics.fillRect(
          particle.px - particle.size / 2,
          particle.py - particle.size / 2,
          particle.size,
          particle.size
        );
      }
    }

    // Draw grapple rope
    this.grappleGraphics.clear();
    const grapple = this.entities.find(e => e.constructor.name === 'Grapple');
    if (grapple && grapple.active !== false) {
      grapple.renderLine(this.grappleGraphics);
    }

    // Screen shake
    if (this.shaking) {
      this.cameras.main.shake(this.shakeTimer, this.shakeAmount / 1000);
      this.shaking = false;
    }
  }

  checkCollision(x, y, width, height) {
    for (const block of this.blocks) {
      if (block.checkCollision(x, y, width, height)) {
        return block;
      }
    }
    return null;
  }

  createParticles(amount, x, y, posRand, color, size, sizeRand, speed, speedRand, direction, dirRand, life, lifeRand, delay = 0) {
    for (let i = 0; i < amount; i++) {
      if (this.particlePool.length === 0) break;

      const particle = this.particlePool.pop();
      const finalX = x - posRand + Math.random() * posRand * 2;
      const finalY = y - posRand + Math.random() * posRand * 2;
      const finalSize = size - sizeRand + Math.random() * sizeRand * 2;
      const finalSpeed = speed - speedRand + Math.random() * speedRand * 2;
      const finalDir = direction - dirRand + Math.random() * dirRand * 2;
      const finalLife = life - lifeRand + Math.random() * lifeRand * 2;

      particle.init(finalX, finalY, color, finalSize, finalSpeed, finalDir, finalLife, delay);
      this.activeParticles.push(particle);
    }
  }

  screenShake(duration, amount = 2) {
    this.shaking = true;
    this.shakeTimer = duration / 60;
    this.shakeAmount = amount;
  }

  addEntity(entity) {
    this.entities.push(entity);
  }

  removeEntity(entity) {
    const index = this.entities.indexOf(entity);
    if (index > -1) {
      this.entities.splice(index, 1);
    }
  }

  onPlayerDie() {
    this.restartDelay = 40;
    this.levelTime = 0;
  }

  win() {
    if (!this.player) return;

    this.player.active = false;
    this.player.setVisible(false);
    this.player = null;

    this.sound.play('snd_end');

    // Go to next level or menu
    this.time.delayedCall(2000, () => {
      const maxLevels = this.gameMode === 0 ? 50 : 11;
      if (this.currentLevel < maxLevels) {
        this.scene.restart({ level: this.currentLevel + 1, mode: this.gameMode });
      } else {
        this.scene.start('MainMenuScene');
      }
    });
  }

  restart() {
    this.scene.restart({ level: this.currentLevel, mode: this.gameMode });
  }
}
