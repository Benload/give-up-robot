import Phaser from 'phaser';
import Block from './Block.js';

export default class Saw extends Block {
  constructor(scene, x, y, flip) {
    super(scene, x, y, 16, 16, 'saw');

    this.flipX = flip;

    // Destroy the default sprite from parent
    if (this.sprite) {
      this.sprite.destroy();
    }

    // Create animated sprite
    this.sprite = scene.add.sprite(x + 8, y + 8, 'saw');
    this.sprite.setOrigin(0.5, 0.5);
    this.sprite.setFlipX(flip);
    this.sprite.setDepth(10);
    this.sprite.play('saw_spin');
  }

  update() {
    // Sprite animation is handled by Phaser
    this.sprite.setPosition(this.x + 8, this.y + 8);
  }

  destroy() {
    if (this.sprite) {
      this.sprite.destroy();
    }
  }
}
