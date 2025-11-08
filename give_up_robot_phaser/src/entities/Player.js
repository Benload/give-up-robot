import Phaser from 'phaser';
import GameUtils from '../utils/GameUtils.js';
import Grapple from './Grapple.js';
import Corpse from './Corpse.js';

export default class Player extends Phaser.GameObjects.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'player_idle');
    this.scene = scene;

    // Add to scene
    scene.add.existing(this);

    // Collision box (not using Phaser physics body)
    this.collisionBox = {
      x: x - 4,
      y: y - 5,
      width: 8,
      height: 10
    };

    // Movement properties
    this.hSpeed = 0;
    this.vSpeed = 0;
    this.hCounter = 0;
    this.vCounter = 0;

    // Constants
    this.GRAVITY = 0.15;
    this.MAX_FALL = 3.0;
    this.RUN = 0.6;
    this.MAX_RUN = 2.0;
    this.FRIC = 0.6;
    this.AIR_FRIC = 0.1;
    this.JUMP = -2.0;
    this.VARJ_TIME = 12;

    // State
    this.dir = 1;
    this.varJ = false;
    this.varJTimer = 0;
    this.grapple = null;
    this.grappleWall = false;
    this.active = false; // Start inactive during spawn
    this.currentAnim = '';

    // Spawn animation
    this.spawning = true;
    this.spawnAlpha = 0;

    // Set origin
    this.setOrigin(0.5, 0.5);
    this.setDepth(900);

    // Set spawn appearance (invisible with white tint)
    this.setAlpha(0);
    this.setTint(0xffffff);

    // Play idle animation
    this.playAnim('idle');
  }

  playAnim(animKey) {
    if (this.currentAnim !== animKey) {
      this.currentAnim = animKey;
      this.play(animKey);
    }
  }

  update(cursors, jumpKeys, grappleKeys) {
    // Spawn animation
    if (this.spawning) {
      this.spawnAlpha += 0.05;
      this.setAlpha(this.spawnAlpha);

      if (this.spawnAlpha >= 1) {
        this.spawnAlpha = 1;
        this.setAlpha(1);
        this.spawning = false;
        this.active = true;
        this.clearTint(); // Remove white tint
      }
      return;
    }

    if (!this.active) return;

    const onGround = this.getBelow();

    // Check electric block collision
    if (onGround && onGround.blockType === 'electric') {
      this.die();
      return;
    }

    // Horizontal movement
    if (cursors.right.isDown) {
      if (onGround) {
        this.scene.createParticles(1, this.x, this.y + 6, 2, 0xffffff, 3, 1, 0.3, 0.1, 90, 15, 20, 5);
      }
      this.setFlipX(false);
      this.dir = 1;
      if (this.hSpeed < this.MAX_RUN) {
        this.hSpeed = Math.min(this.hSpeed + this.RUN, this.MAX_RUN);
      }
    } else if (cursors.left.isDown) {
      if (onGround) {
        this.scene.createParticles(1, this.x, this.y + 6, 2, 0xffffff, 3, 1, 0.3, 0.1, 90, 15, 20, 5);
      }
      this.setFlipX(true);
      this.dir = -1;
      if (this.hSpeed > -this.MAX_RUN) {
        this.hSpeed = Math.max(this.hSpeed - this.RUN, -this.MAX_RUN);
      }
    } else {
      this.hSpeed = GameUtils.approach(this.hSpeed, 0, onGround ? this.FRIC : this.AIR_FRIC);
    }

    // Grapple control - check if any grapple key is down
    const grappleDown = grappleKeys.some(key => key.isDown);
    const grapplePressed = grappleKeys.some(key => Phaser.Input.Keyboard.JustDown(key));

    if (this.grapple) {
      if (!grappleDown) {
        this.grapple.destroy();
      }
    } else if (grapplePressed) {
      this.scene.sound.play('snd_throw');
      this.grapple = new Grapple(this.scene, this, this.x, this.y, this.dir);
      this.scene.addEntity(this.grapple);
    }

    // Jumping and gravity
    const jumpPressed = jumpKeys.some(key => Phaser.Input.Keyboard.JustDown(key));
    const jumpDown = jumpKeys.some(key => key.isDown);

    if (!this.grappleWall) {
      if (onGround) {
        if (jumpPressed) {
          this.scene.createParticles(6, this.x, this.y + 6, 2, 0xffffff, 3, 2, 1, 0.5, 90, 30, 20, 8);
          this.varJ = true;
          this.varJTimer = this.VARJ_TIME;
          this.vSpeed = this.JUMP;
          this.scene.sound.play('snd_jump');
        }
      } else {
        this.vSpeed = Math.min(this.vSpeed + this.GRAVITY, this.MAX_FALL);
        if (this.varJ) {
          if (jumpDown) {
            this.vSpeed = this.JUMP;
          } else {
            this.varJ = false;
          }
        }
      }

      this.moveH(this.hSpeed);
      this.moveV(this.vSpeed);
    }

    // Variable jump timer
    if (this.varJTimer > 0) {
      this.varJTimer--;
      if (this.varJTimer <= 0) {
        this.varJ = false;
      }
    }

    // Grapple wall particles
    if (this.grappleWall) {
      this.scene.createParticles(2, this.x, this.y, 8, 0xff00ff, 3, 2, 2, 0.5, 0, 180, 4, 1);
    }

    // Animation states (exact copy from original)
    if (this.grappleWall) {
      if (onGround) {
        this.playAnim('grapple');
      } else {
        this.playAnim('grapple_air');
      }
    } else if (onGround) {
      if (this.grapple) {
        this.playAnim('throw');
      } else if (!cursors.left.isDown && !cursors.right.isDown) {
        this.playAnim('idle');
      } else {
        this.playAnim('run');
      }
    } else if (this.grapple) {
      if (Math.abs(this.vSpeed) <= 0.8) {
        this.playAnim('throw');
      } else if (this.vSpeed < 0) {
        this.playAnim('throw_up');
      } else {
        this.playAnim('throw_down');
      }
    } else if (Math.abs(this.vSpeed) <= 0.8) {
      this.playAnim('idle');
    } else if (this.vSpeed < 0) {
      this.playAnim('jump');
    } else {
      this.playAnim('fall');
    }

    // Camera follow
    this.scene.cameras.main.scrollX = this.x - 320;
    this.scene.cameras.main.scrollY = this.y - 240;

    // Win condition
    if (this.x > this.scene.levelWidth) {
      if (this.grapple) {
        this.grapple.destroy();
      }
      this.scene.win();
    }

    // Death by falling
    if (this.y > this.scene.levelHeight + 20) {
      this.die();
    }
  }

  moveH(amount, onCollide = null) {
    this.hCounter += amount;
    let go = Math.round(this.hCounter);
    this.hCounter -= go;

    const sign = go > 0 ? 1 : -1;
    while (go !== 0) {
      const collision = this.scene.checkCollision(this.x + sign, this.y, 8, 10);
      if (collision) {
        if (onCollide) {
          onCollide(collision);
        } else {
          this.collideH(collision);
        }
        return;
      }
      this.x += sign;
      this.collisionBox.x = this.x - 4;
      go -= sign;
    }
  }

  moveV(amount, onCollide = null) {
    this.vCounter += amount;
    let go = Math.round(this.vCounter);
    this.vCounter -= go;

    const sign = go > 0 ? 1 : -1;
    while (go !== 0) {
      const collision = this.scene.checkCollision(this.x, this.y + sign, 8, 10);
      if (collision) {
        if (onCollide) {
          onCollide(collision);
        } else {
          this.collideV(collision);
        }
        return;
      }
      this.y += sign;
      this.collisionBox.y = this.y - 5;
      go -= sign;
    }
  }

  collideH(block) {
    if (block.blockType === 'electric' || block.blockType === 'saw') {
      this.die();
    }
    this.hSpeed = 0;
  }

  collideV(block) {
    if (block.blockType === 'electric' || block.blockType === 'saw') {
      this.die();
    }
    this.vSpeed = 0;
  }

  getBelow() {
    return this.scene.checkCollision(this.x, this.y + 1, 8, 10);
  }

  onGrappleHitWall() {
    this.hSpeed = 0;
    this.vSpeed = 0;
    this.grappleWall = true;
  }

  removeGrapple() {
    this.grapple = null;
    this.grappleWall = false;
  }

  die() {
    if (!this.active) return;

    this.scene.sound.play('snd_die');
    this.scene.screenShake(20);
    this.active = false;
    this.setVisible(false);

    if (this.grapple) {
      this.grapple.kill();
    }

    // Create corpse
    const corpse = new Corpse(this.scene, this.x, this.y);
    this.scene.addEntity(corpse);

    // Death particles
    for (let angle = 0; angle < 360; angle += 45) {
      this.scene.createParticles(1, this.x, this.y, 0, 0xffffff, 6, 1, 1.5, 0, angle, 0, 60, 0);
    }
    this.scene.createParticles(26, this.x, this.y, 6, 0xffffff, 2, 1, 2, 1, 0, 180, 40, 10);
    this.scene.createParticles(13, this.x, this.y, 6, 0xffffff, 3, 2, 4, 1, 0, 180, 40, 10);

    this.scene.onPlayerDie();
  }
}
