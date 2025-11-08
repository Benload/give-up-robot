import Phaser from 'phaser';

export default class Particle {
  constructor(scene) {
    this.scene = scene;
    this.active = false;
    this.life = 0;
    this.maxLife = 0;
    this.delay = 0;
    this.vx = 0;
    this.vy = 0;
    this.size = 0;
    this.color = 0xffffff;
    this.px = 0;
    this.py = 0;
  }

  init(x, y, color, size, speed, direction, life, delay = 0) {
    this.px = x;
    this.py = y;
    this.color = color;
    this.size = size;
    this.life = life;
    this.maxLife = life;
    this.delay = delay;
    this.active = true;

    const rad = direction * Math.PI / 180;
    this.vx = Math.cos(rad) * speed;
    this.vy = Math.sin(rad) * speed;
  }

  update() {
    if (!this.active) return;

    if (this.delay > 0) {
      this.delay--;
      return;
    }

    this.px += this.vx;
    this.py += this.vy;
    this.life--;

    if (this.life <= 0) {
      this.active = false;
    }
  }

  getAlpha() {
    return this.life / this.maxLife;
  }

  reset() {
    this.active = false;
  }
}
