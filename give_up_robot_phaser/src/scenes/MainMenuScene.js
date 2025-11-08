import Phaser from 'phaser';

export default class MainMenuScene extends Phaser.Scene {
  constructor() {
    super('MainMenuScene');
  }

  create() {
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;

    // Background
    this.cameras.main.setBackgroundColor('#111111');

    // Title
    const title = this.add.text(width / 2, 60, 'GIVE UP ROBOT', {
      fontFamily: 'Arial',
      fontSize: '48px',
      color: '#ffffff',
      fontStyle: 'bold'
    });
    title.setOrigin(0.5);

    // Instructions
    const instructions = this.add.text(width / 2, height / 2 - 20,
      'CONTROLS:\n\n' +
      'LEFT / RIGHT - Move\n' +
      'X or S or UP - Jump (hold for higher jump)\n' +
      'Z or A - Grapple\n' +
      'UP / DOWN - Adjust rope length while grappling\n' +
      'LEFT / RIGHT - Swing while grappling\n\n' +
      'Press ENTER to start Level 1',
      {
        fontFamily: 'Arial',
        fontSize: '14px',
        color: '#cccccc',
        align: 'center',
        lineSpacing: 4
      }
    );
    instructions.setOrigin(0.5);

    // Menu options
    let selectedOption = 0;
    const options = [
      { text: 'Start Game (Level 1)', level: 1, mode: 0 },
      { text: 'Hard Mode (Level 1)', level: 1, mode: 1 }
    ];

    const optionTexts = [];
    options.forEach((option, index) => {
      const text = this.add.text(width / 2, height - 100 + index * 30, option.text, {
        fontFamily: 'Arial',
        fontSize: '20px',
        color: '#888888'
      });
      text.setOrigin(0.5);
      optionTexts.push(text);
    });

    // Highlight first option
    optionTexts[0].setColor('#ffffff');

    // Keyboard input
    const upKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    const downKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
    const enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    const spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);

    upKey.on('down', () => {
      optionTexts[selectedOption].setColor('#888888');
      selectedOption = (selectedOption - 1 + options.length) % options.length;
      optionTexts[selectedOption].setColor('#ffffff');
    });

    downKey.on('down', () => {
      optionTexts[selectedOption].setColor('#888888');
      selectedOption = (selectedOption + 1) % options.length;
      optionTexts[selectedOption].setColor('#ffffff');
    });

    const startGame = () => {
      const selected = options[selectedOption];
      this.scene.start('LevelScene', { level: selected.level, mode: selected.mode });
    };

    enterKey.on('down', startGame);
    spaceKey.on('down', startGame);

    // Click to start
    optionTexts.forEach((text, index) => {
      text.setInteractive({ useHandCursor: true });
      text.on('pointerover', () => {
        optionTexts[selectedOption].setColor('#888888');
        selectedOption = index;
        optionTexts[selectedOption].setColor('#ffffff');
      });
      text.on('pointerdown', startGame);
    });

    // Play menu music
    if (!this.sound.get('mus_menu')) {
      this.sound.play('mus_menu', { loop: true, volume: 0.5 });
    }

    // Stop game music if playing
    const gameMusic = this.sound.get('mus_game');
    if (gameMusic && gameMusic.isPlaying) {
      gameMusic.stop();
    }

    // Credits
    const credits = this.add.text(width / 2, height - 20,
      'Original game by John Cooney (jmtb02) | Phaser 3 port',
      {
        fontFamily: 'Arial',
        fontSize: '10px',
        color: '#666666'
      }
    );
    credits.setOrigin(0.5);
  }
}
