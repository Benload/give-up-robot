import Block from './Block.js';
import GameUtils from '../utils/GameUtils.js';

export default class MovingPlat extends Block {
  constructor(scene, x, y, width, height, endX, endY, speed, dontStart, stopAtEnd) {
    super(scene, x, y, width, height, 'moving');

    this.startX = x;
    this.startY = y;
    this.endX = endX;
    this.endY = endY;
    this.dontStart = dontStart;
    this.stopAtEnd = stopAtEnd;
    this.going = !dontStart;
    this.shaking = false;
    this.shakeTimer = 0;

    // Calculate speeds
    const angle = GameUtils.angle(x, y, endX, endY);
    const point = GameUtils.anglePoint(angle, speed);
    this.hSpeed = Math.abs(point.x);
    this.vSpeed = Math.abs(point.y);

    this.goX = endX;
    this.goY = endY;

    if (dontStart) {
      this.waitTimer = 20;
      this.waiting = true;
    }
  }

  update() {
    if (this.shaking) {
      this.shakeTimer--;
      if (this.shakeTimer <= 0) {
        this.shaking = false;
        this.going = true;
        this.sprite.x = this.x;
        this.sprite.y = this.y;
      } else {
        // Apply shake to sprite position
        this.sprite.x = this.x + (-2 + Math.random() * 4);
        this.sprite.y = this.y + (-2 + Math.random() * 4);
      }
      return;
    } else {
      this.sprite.x = this.x;
      this.sprite.y = this.y;
    }

    if (this.going) {
      // Move towards target
      if (this.x < this.goX) {
        this.moveH(Math.min(this.goX - this.x, this.hSpeed));
      } else if (this.x > this.goX) {
        this.moveH(Math.max(this.goX - this.x, -this.hSpeed));
      }

      if (this.y < this.goY) {
        this.moveV(Math.min(this.goY - this.y, this.vSpeed));
      } else if (this.y > this.goY) {
        this.moveV(Math.max(this.goY - this.y, -this.vSpeed));
      }

      // Check if reached target
      if (this.x === this.goX && this.y === this.goY) {
        if (this.goX === this.endX && this.goY === this.endY) {
          this.goX = this.startX;
          this.goY = this.startY;
          if (this.stopAtEnd) {
            this.scene.sound.play('snd_end');
            this.going = false;
          }
        } else {
          this.goX = this.endX;
          this.goY = this.endY;
        }
      }
    } else if (this.dontStart && !this.shaking) {
      // Check if should start
      const onTop = this.player && this.checkPlayerOnTop();
      if (onTop || this.grapple) {
        this.dontStart = false;
        this.shaking = true;
        this.shakeTimer = 20;
        this.scene.sound.play('snd_start');
        this.scene.screenShake(10, 1);
        this.createParticleBurst();
      }
    }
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
