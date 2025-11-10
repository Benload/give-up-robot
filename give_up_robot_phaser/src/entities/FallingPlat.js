import Block from './Block.js';

export default class FallingPlat extends Block {
  constructor(scene, x, y, width, height) {
    super(scene, x, y, width, height, 'falling');

    this.started = false;
    this.falling = false;
    this.finished = false;
    this.vSpeed = 0;
    this.GRAVITY = 0.2;
    this.MAX_FALL = 3.5;
    this.endY = 0;
    this.fallTimer = 0;
    this.waitTimer = 60;
    this.shaking = false;
  }

  setEndY(levelHeight) {
    this.endY = this.y;
    // Find the end position (next solid block or level bottom)
    while (this.endY < levelHeight) {
      const collision = this.scene.checkCollision(this.x, this.endY + 8, this.width, this.height);
      if (collision && collision.blockType !== 'falling' && collision.blockType !== 'saw') {
        break;
      }
      this.endY += 8;
    }

    if (this.endY >= levelHeight) {
      this.endY = levelHeight + 24;
    }
  }

  update() {
    // Update sprite shake effect
    if (this.started && !this.falling && !this.finished && this.shaking) {
      this.sprite.x = this.x + (-2 + Math.random() * 4);
      this.sprite.y = this.y + (-2 + Math.random() * 4);
    } else {
      this.sprite.x = this.x;
      this.sprite.y = this.y;
    }

    if (this.started) {
      if (this.falling) {
        this.vSpeed = Math.min(this.vSpeed + this.GRAVITY, this.MAX_FALL);
        const moveAmount = Math.min(this.vSpeed, this.endY - this.y);
        this.moveV(moveAmount);

        if (this.y >= this.endY) {
          this.finished = true;
          this.falling = false;
          this.scene.sound.play('snd_fall');
          this.scene.screenShake(10);

          // Create landing particles
          if (this.y > this.scene.levelHeight) {
            for (let i = this.x; i <= this.x + this.width; i += 4) {
              this.scene.createParticles(2, i, this.scene.levelHeight + 6, 3, 0xffffff, 4, 2, 0.8, 0.2, 90, 30, 50, 10);
            }
            this.destroy();
          } else {
            for (let i = this.x; i <= this.x + this.width; i += 4) {
              this.scene.createParticles(2, i, this.y + this.height, 3, 0xffffff, 4, 2, 0.3, 0.1, 0, 180, 50, 10);
            }
          }
        }
      } else if (!this.finished) {
        // Wait before falling
        const onTop = this.player && this.checkPlayerOnTop();
        if (!this.grapple && !onTop) {
          this.fall();
        } else if (this.waitTimer > 0) {
          this.waitTimer--;
          if (this.waitTimer <= 0) {
            this.fall();
          }
        }
      }
    } else {
      // Check if should start
      const onTop = this.player && this.checkPlayerOnTop();
      if (this.grapple || onTop) {
        this.scene.sound.play('snd_shake');
        this.scene.screenShake(10, 1);
        this.createParticleBurst();
        this.started = true;
        this.shaking = true;
        this.waitTimer = 60;
      }
    }
  }

  fall() {
    this.scene.sound.play('snd_fall');
    this.falling = true;
    this.shaking = false;
  }

  createParticleBurst() {
    for (let i = this.x; i < this.x + this.width; i += 4) {
      this.scene.createParticles(1, i, this.y + this.height, 2, 0xffffff, 3, 1, 0.7, 0.2, 270, 20, 10, 3);
      this.scene.createParticles(1, i, this.y, 2, 0xffffff, 3, 1, 0.7, 0.2, 90, 20, 10, 3);
    }
    for (let j = this.y; j < this.y + this.height; j += 4) {
      this.scene.createParticles(1, this.x + this.width, j, 2, 0xffffff, 3, 1, 0.7, 0.2, 0, 20, 10, 3);
      this.scene.createParticles(1, this.x, j, 2, 0xffffff, 3, 1, 0.7, 0.2, 180, 20, 10, 3);
    }
  }
}
