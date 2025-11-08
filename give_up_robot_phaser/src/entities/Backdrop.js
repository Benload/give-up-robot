import Phaser from 'phaser';

export default class Backdrop {
  constructor(scene, scrollX = 0, scrollY = 0) {
    this.scene = scene;
    this.scrollX = 1 - scrollX; // Inverted like original
    this.scrollY = 1 - scrollY; // Inverted like original

    // Create a simple background for now
    // TODO: Replace with actual background image when available (Preloader_ImgBG)
    const width = scene.cameras.main.width;
    const height = scene.cameras.main.height;

    // Create a dark gradient background matching the game aesthetic
    this.graphics = scene.add.graphics();
    this.graphics.setDepth(-1000); // Behind everything

    // Fill with dark color (matching the original game's dark aesthetic)
    this.graphics.fillGradientStyle(0x111111, 0x111111, 0x222222, 0x222222, 1);
    this.graphics.fillRect(0, 0, width * 3, height * 3);

    // Make it scroll with the camera using parallax
    this.graphics.setScrollFactor(0);
  }

  update() {
    // Update background position based on camera with parallax effect
    const camera = this.scene.cameras.main;

    // Apply parallax scrolling
    const offsetX = -camera.scrollX * this.scrollX;
    const offsetY = -camera.scrollY * this.scrollY;

    this.graphics.x = offsetX;
    this.graphics.y = offsetY;
  }

  destroy() {
    if (this.graphics) {
      this.graphics.destroy();
    }
  }
}
