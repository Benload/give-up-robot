import Phaser from 'phaser';

export default class Corpse extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player_idle');
    this.scene = scene;

    // Add to scene
    scene.add.existing(this);

    // Set appearance
    this.setOrigin(0.5, 0.5);
    this.setDepth(900);
    this.setTint(0xffffff); // White tint
    this.setAlpha(1);
    this.setScale(1, 1);

    // Play idle animation
    this.play('idle');
  }

  update() {
    // Fade out and grow
    this.alpha -= 0.05;
    this.scaleX += 0.02;
    this.scaleY += 0.02;

    // Destroy when fully faded
    if (this.alpha <= 0) {
      this.destroy();
    }
  }
}
