import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Load any critical assets needed for preloader
  }

  create() {
    // Initialize game settings
    this.scene.start('PreloadScene');
  }
}
