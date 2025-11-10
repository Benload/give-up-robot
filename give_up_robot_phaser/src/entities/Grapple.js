import Phaser from 'phaser';
import GameUtils from '../utils/GameUtils.js';

export default class Grapple extends Phaser.GameObjects.Sprite {
  constructor(scene, player, x, y, dir) {
    super(scene, x, y, 'grapple');
    this.scene = scene;
    this.player = player;

    // Bind collision callbacks to maintain context
    this.onHitWall = this.onHitWall.bind(this);
    this.onHitWallSaw = this.onHitWallSaw.bind(this);

    scene.add.existing(this);

    // Constants
    this.MOVE_SPEED = 5;
    this.MAX_RADIUS = 128;
    this.MIN_RADIUS = 16;
    this.GRAVITY = 0.15;
    this.SWING = 0.1;
    this.FRIC = 0.025;
    this.MAX_MOMENTUM = 2.5;
    this.SAW_MOMENTUM = 5.0;
    this.RADIUS_UP = 1.0;
    this.RADIUS_DOWN = 1.5;
    this.MAX_PMOVE = 9.0;

    // State
    this.dir = dir;
    this.hitWall = false;
    this.goBack = false;
    this.wall = null;
    this.radius = 0;
    this.direction = 0;
    this.momentum = 0;

    // Visual
    this.setScale(3);
    this.setOrigin(0.5, 0.5);
    this.setDepth(1000);
    this.setFrame(0);

    // Collision box (not using Phaser physics body)
    this.collisionBox = {
      x: x - 3,
      y: y - 3,
      width: 6,
      height: 6
    };
  }

  update(cursors) {
    // Safety check: don't update if destroyed
    if (!this.active || !this.scene) return;

    if (!this.hitWall) {
      // Move grapple
      if (this.goBack) {
        const angle = GameUtils.angle(this.x, this.y, this.player.x, this.player.y);
        const point = GameUtils.anglePoint(angle, this.MOVE_SPEED * Math.SQRT2);
        this.x += point.x;
        this.y += point.y;

        // Check if returned to player
        if (GameUtils.distance(this.x, this.y, this.player.x, this.player.y) < 10) {
          this.destroy();
          return;
        }
      } else {
        // Move forward
        this.x += this.MOVE_SPEED * this.dir;
        this.y -= this.MOVE_SPEED;

        // Check max distance
        if (GameUtils.distance(this.x, this.y, this.player.x, this.player.y) > this.MAX_RADIUS) {
          this.goBack = true;
        }
      }

      // Check wall collision
      if (!this.scene) return; // Safety check after potential destroy() call
      const collision = this.scene.checkCollision(this.x, this.y, 6, 6);
      if (collision && (collision.x >= 0 && collision.y >= 0 || collision.blockType === 'moving')) {
        this.setFrame(1);
        this.player.onGrappleHitWall();
        this.radius = GameUtils.distance(this.x, this.y, this.player.x, this.player.y);
        this.direction = GameUtils.angle(this.x, this.y, this.player.x, this.player.y);
        this.hitWall = true;
        this.wall = collision;
        collision.grapple = this;

        // Play sounds
        if (collision.blockType === 'saw') {
          this.scene.sound.play('snd_grapple_saw');
        } else if (collision.blockType === 'electric') {
          this.scene.sound.play('snd_grapple_elec');
        } else {
          this.scene.sound.play('snd_grapple');
        }

        // Particles
        this.scene.createParticles(6, this.x, this.y, 4, 0x00ffff, 3, 2, 0.8, 0.3, 0, 180, 25, 5);
      }
    } else {
      // Grapple physics - swinging
      let onSaw = false;

      if (this.wall && this.wall.blockType === 'saw') {
        onSaw = true;
        this.momentum = this.SAW_MOMENTUM * (this.wall.flipX ? 1 : -1);
        this.scene.screenShake(4, 1);
      } else {
        // Apply gravity to momentum (exact copy from original)
        if (this.direction < 270 && this.direction > 90) {
          this.momentum = Math.min(this.momentum + this.GRAVITY, this.MAX_MOMENTUM);
        } else {
          this.momentum = Math.max(this.momentum - this.GRAVITY, -this.MAX_MOMENTUM);
        }

        // Player input for swinging (exact copy from original)
        if (cursors.right.isDown) {
          const swing = (this.direction > 260 && this.direction < 280) ? this.SWING * 3 : this.SWING;
          this.momentum = Math.min(this.momentum + swing, this.MAX_MOMENTUM);
        } else if (cursors.left.isDown) {
          const swing = (this.direction > 260 && this.direction < 280) ? this.SWING * 3 : this.SWING;
          this.momentum = Math.max(this.momentum - swing, -this.MAX_MOMENTUM);
        } else if (this.direction > 260 && this.direction < 280) {
          this.momentum = GameUtils.approach(this.momentum, 0, this.FRIC);
        }
      }

      // Rope length control
      if (cursors.up.isDown) {
        this.radius = Math.max(this.MIN_RADIUS, this.radius - this.RADIUS_UP);
      } else if (cursors.down.isDown) {
        this.radius = Math.min(this.MAX_RADIUS, this.radius + this.RADIUS_DOWN);
      }

      // Update angle
      this.direction += this.momentum;

      // Calculate player movement
      const point = GameUtils.anglePoint(this.direction, this.radius);
      let mx = point.x + this.x - this.player.x;
      let my = point.y + this.y - this.player.y;

      // Clamp movement
      mx = GameUtils.clamp(mx, -this.MAX_PMOVE, this.MAX_PMOVE);
      my = GameUtils.clamp(my, -this.MAX_PMOVE, this.MAX_PMOVE);

      // Move player with collision callbacks
      this.player.moveH(mx, onSaw ? this.onHitWallSaw : this.onHitWall);
      if (!this.player.active) return;

      this.player.moveV(my, onSaw ? this.onHitWallSaw : this.onHitWall);
      if (!this.player.active) return;

      this.player.hSpeed = mx;
      this.player.vSpeed = my;
    }

    // Update rotation
    this.setRotation(Phaser.Math.DegToRad(GameUtils.angle(this.player.x, this.player.y, this.x, this.y) - 90));
  }

  renderLine(graphics) {
    if (!this.player) return;

    graphics.clear();

    let color = 0xffff00; // Yellow
    if (this.hitWall) {
      color = 0x00ffff; // Cyan
    }

    graphics.lineStyle(2, color, 1);
    graphics.lineBetween(this.x, this.y, this.player.x, this.player.y - 4);
  }

  kill() {
    if (!this.scene || !this.active) return;

    const color = this.hitWall ? 0x00ffff : 0xffff00;

    // Create particle trail
    this.radius = GameUtils.distance(this.x, this.y, this.player.x, this.player.y - 10);
    this.direction = GameUtils.angle(this.x, this.y, this.player.x, this.player.y - 10);

    let delay = 0;
    for (let i = this.radius; i > 0; i -= 6) {
      const point = GameUtils.anglePoint(this.direction, i);
      this.scene.createParticles(1, this.x + point.x, this.y + point.y, 1, color, 2, 1, 0.2, 0.1, 0, 180, 6, 2, delay);
      delay += 2;
    }
    this.scene.createParticles(6, this.x, this.y, 4, color, 3, 1, 0.4, 0.2, 0, 180, 30, 10);

    this.destroy(false);
  }

  onHitWall(block) {
    this.direction = this.direction - this.momentum;
    this.momentum = 0;
    if (block.blockType === 'electric' || block.blockType === 'saw') {
      this.player.die();
    }
  }

  onHitWallSaw(block) {
    this.direction = this.direction - this.momentum;
    this.momentum = 0;
    if (block.blockType === 'electric' || block.blockType === 'saw') {
      this.player.die();
    }
    this.radius = this.radius - 2;
  }

  destroy(withParticles = true) {
    if (!this.active || !this.scene) return;

    if (withParticles && this.scene) {
      const color = this.hitWall ? 0x00ffff : 0xffff00;

      // Create particles
      for (let i = this.radius; i > 0; i -= 6) {
        const point = GameUtils.anglePoint(this.direction, i);
        this.scene.createParticles(1, this.x + point.x, this.y + point.y, 1, color, 3, 1, 0.2, 0.1, 0, 180, 12, 2);
      }
    }

    if (this.hitWall && this.scene) {
      this.scene.sound.play('snd_drop');
    }

    this.player.removeGrapple();
    if (this.wall && this.wall.grapple) {
      this.wall.grapple = null;
    }

    if (this.scene) {
      this.scene.removeEntity(this);
    }

    super.destroy();
  }
}
