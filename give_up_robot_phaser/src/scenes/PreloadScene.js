import Phaser from 'phaser';

export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  preload() {
    // Create loading bar
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x222222, 0.8);
    progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);

    const loadingText = this.add.text(width / 2, height / 2 - 50, 'Loading...', {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#ffffff'
    });
    loadingText.setOrigin(0.5, 0.5);

    // Loading progress callback
    this.load.on('progress', (value) => {
      progressBar.clear();
      progressBar.fillStyle(0xffffff, 1);
      progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
    });

    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
    });

    // Load player sprites
    this.load.spritesheet('player_idle', 'assets/images/Player_ImgIdle.png', { frameWidth: 10, frameHeight: 18 });
    this.load.spritesheet('player_run', 'assets/images/Player_ImgRun.png', { frameWidth: 12, frameHeight: 17 });
    this.load.spritesheet('player_jump', 'assets/images/Player_ImgJump.png', { frameWidth: 10, frameHeight: 18 });
    this.load.spritesheet('player_fall', 'assets/images/Player_ImgFall.png', { frameWidth: 10, frameHeight: 17 });
    this.load.spritesheet('player_throw', 'assets/images/Player_ImgThrow.png', { frameWidth: 10, frameHeight: 17 });
    this.load.spritesheet('player_throw_up', 'assets/images/Player_ImgThrowUp.png', { frameWidth: 10, frameHeight: 17 });
    this.load.spritesheet('player_throw_down', 'assets/images/Player_ImgThrowDown.png', { frameWidth: 10, frameHeight: 17 });
    this.load.spritesheet('player_grapple', 'assets/images/Player_ImgGrapple.png', { frameWidth: 12, frameHeight: 17 });
    this.load.spritesheet('player_grapple_air', 'assets/images/Player_ImgGrappleAir.png', { frameWidth: 12, frameHeight: 17 });

    // Load game objects
    this.load.spritesheet('grapple', 'assets/images/Grapple_ImgGrapple.png', { frameWidth: 4, frameHeight: 4 });
    this.load.spritesheet('block_tiles', 'assets/images/Block_ImgTiles.png', { frameWidth: 8, frameHeight: 8 });
    this.load.spritesheet('electric_block', 'assets/images/ElectricBlock_ImgElec.png', { frameWidth: 8, frameHeight: 8 });
    this.load.spritesheet('saw', 'assets/images/Saw_ImgSaw.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('disco_ball', 'assets/images/DiscoBall_ImgBall.png', { frameWidth: 16, frameHeight: 16 });

    // Load UI
    this.load.image('menu_fp', 'assets/images/MainMenu_ImgFP.png');
    this.load.image('menu_mmg', 'assets/images/MainMenu_ImgMMG.png');
    this.load.image('logo_text', 'assets/images/LogoText_ImgLogoText.png');
    this.load.image('logo_cogs', 'assets/images/LogoCogs_ImgLogoCogs.png');
    this.load.image('logo_heart', 'assets/images/LogoHeart_ImgLogoHeart.png');
    this.load.image('logo_pow', 'assets/images/LogoPow_ImgLogoPow.png');

    // Load sounds
    this.load.audio('snd_jump', 'assets/sounds/Assets_SndJump.mp3');
    this.load.audio('snd_die', 'assets/sounds/Assets_SndDie.mp3');
    this.load.audio('snd_throw', 'assets/sounds/Assets_SndDrop.mp3');
    this.load.audio('snd_grapple', 'assets/sounds/Assets_SndGrapple.mp3');
    this.load.audio('snd_grapple_elec', 'assets/sounds/Assets_SndGrappleElec.mp3');
    this.load.audio('snd_grapple_saw', 'assets/sounds/Assets_SndGrappleSaw.mp3');
    this.load.audio('snd_drop', 'assets/sounds/Assets_SndDrop.mp3');
    this.load.audio('snd_fall', 'assets/sounds/Assets_SndFall.mp3');
    this.load.audio('snd_end', 'assets/sounds/Assets_SndEnd.mp3');
    this.load.audio('snd_shake', 'assets/sounds/Assets_SndShake.mp3');
    this.load.audio('snd_start', 'assets/sounds/Assets_SndStart.mp3');
    this.load.audio('mus_menu', 'assets/sounds/Assets_MusMenu.mp3');
    this.load.audio('mus_game', 'assets/sounds/Assets_MusGame.mp3');
    this.load.audio('mus_intro', 'assets/sounds/Assets_MusIntro.mp3');

    // Load level data
    for (let i = 1; i <= 50; i++) {
      this.load.binary(`level_${i}`, `assets/levels/Assets_L${i}.bin`);
    }
    for (let i = 1; i <= 11; i++) {
      this.load.binary(`hard_${i}`, `assets/levels/Assets_H${i}.bin`);
    }
  }

  create() {
    // Create animations
    this.createAnimations();

    // Start main menu
    this.scene.start('MainMenuScene');
  }

  createAnimations() {
    // Player animations
    this.anims.create({
      key: 'idle',
      frames: this.anims.generateFrameNumbers('player_idle', { start: 0, end: -1 }),
      frameRate: 10,
      repeat: -1
    });

    this.anims.create({
      key: 'run',
      frames: this.anims.generateFrameNumbers('player_run', { start: 0, end: -1 }),
      frameRate: 10,
      repeat: -1
    });

    this.anims.create({
      key: 'jump',
      frames: this.anims.generateFrameNumbers('player_jump', { start: 0, end: -1 }),
      frameRate: 10,
      repeat: 0
    });

    this.anims.create({
      key: 'fall',
      frames: this.anims.generateFrameNumbers('player_fall', { start: 0, end: -1 }),
      frameRate: 10,
      repeat: 0
    });

    this.anims.create({
      key: 'grapple',
      frames: this.anims.generateFrameNumbers('player_grapple', { start: 0, end: -1 }),
      frameRate: 10,
      repeat: -1
    });

    this.anims.create({
      key: 'grapple_air',
      frames: this.anims.generateFrameNumbers('player_grapple_air', { start: 0, end: -1 }),
      frameRate: 12,
      repeat: -1
    });

    this.anims.create({
      key: 'throw',
      frames: this.anims.generateFrameNumbers('player_throw', { start: 0, end: -1 }),
      frameRate: 10,
      repeat: -1
    });

    this.anims.create({
      key: 'throw_up',
      frames: this.anims.generateFrameNumbers('player_throw_up', { start: 0, end: -1 }),
      frameRate: 10,
      repeat: -1
    });

    this.anims.create({
      key: 'throw_down',
      frames: this.anims.generateFrameNumbers('player_throw_down', { start: 0, end: -1 }),
      frameRate: 10,
      repeat: -1
    });

    // Saw animation
    this.anims.create({
      key: 'saw_spin',
      frames: this.anims.generateFrameNumbers('saw', { start: 0, end: -1 }),
      frameRate: 20,
      repeat: -1
    });

    // Electric block animation
    this.anims.create({
      key: 'electric',
      frames: this.anims.generateFrameNumbers('electric_block', { start: 0, end: -1 }),
      frameRate: 15,
      repeat: -1
    });
  }
}
