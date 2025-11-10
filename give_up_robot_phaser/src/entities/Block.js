import Phaser from 'phaser';

export default class Block {
  constructor(scene, x, y, width, height, blockType = 'solid') {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.blockType = blockType;
    this.grapple = null;
    this.player = null;

    // Counters for subpixel movement
    this.hCounter = 0;
    this.vCounter = 0;

    // Create sprite from texture
    this.createTexture();
    this.sprite = scene.add.sprite(x, y, `block_${this.textureKey}`);
    this.sprite.setOrigin(0, 0);
    this.sprite.setDepth(0);
  }

  update() {
    // Base block doesn't need update
  }

  createTexture() {
    // Create unique texture key
    this.textureKey = `${this.width}x${this.height}_${Date.now()}_${Math.random()}`;

    // Create render texture
    const rt = this.scene.add.renderTexture(0, 0, this.width, this.height);
    const tileSize = 8;

    // Draw tiles using the original spritesheet
    for (let i = 0; i < this.width; i += tileSize) {
      for (let j = 0; j < this.height; j += tileSize) {
        const tileIndex = Math.floor((i + j * 3) / 8) % 4;

        // Use sprite from block_tiles spritesheet
        const tile = this.scene.add.sprite(0, 0, 'block_tiles', tileIndex);
        tile.setOrigin(0, 0);
        rt.draw(tile, i, j);
        tile.destroy();
      }
    }

    rt.saveTexture(`block_${this.textureKey}`);
    rt.destroy();
  }

  checkCollision(px, py, pw, ph) {
    return (
      px - pw / 2 < this.x + this.width &&
      px + pw / 2 > this.x &&
      py - ph / 2 < this.y + this.height &&
      py + ph / 2 > this.y
    );
  }

  moveH(amount) {
    this.hCounter += amount;
    const go = Math.round(this.hCounter);
    this.hCounter -= go;

    if (go === 0) return;

    if (this.player && this.player.active) {
      const onTop = this.checkPlayerOnTop();
      if (onTop) {
        this.player.moveH(go);
      } else if (this.checkPlayerCollision(this.x + go)) {
        const sign = go > 0 ? 1 : -1;
        const move = sign === 1
          ? go - (this.player.x - 4 - (this.x + this.width))
          : go - (this.x - (this.player.x + 4));
        this.player.moveH(move);
      }
    }

    this.x += go;
    if (this.grapple) {
      this.grapple.x += go;
    }
    this.sprite.x = this.x;
  }

  moveV(amount) {
    this.vCounter += amount;
    const go = Math.round(this.vCounter);
    this.vCounter -= go;

    if (go === 0) return;

    if (this.player && this.player.active) {
      if (go > 0) {
        const onTop = this.checkPlayerOnTop();
        if (onTop) {
          this.player.moveV(go);
        } else if (this.checkPlayerCollision(null, this.y + go)) {
          const move = go - (this.player.y - 5 - (this.y + this.height));
          this.player.moveV(move);
        }
      } else if (this.checkPlayerCollision(null, this.y + go)) {
        const move = go + (this.y - (this.player.y + 5));
        this.player.moveV(move);
      }
    }

    this.y += go;
    if (this.grapple) {
      this.grapple.y += go;
    }
    this.sprite.y = this.y;
  }

  checkPlayerOnTop() {
    if (!this.player) return false;
    // Check if block at y-1 would collide with player (player is on top)
    return this.checkPlayerCollision(null, this.y - 1);
  }

  checkPlayerCollision(newX = null, newY = null) {
    if (!this.player) return false;
    const checkX = newX !== null ? newX : this.x;
    const checkY = newY !== null ? newY : this.y;

    return (
      this.player.x - 4 < checkX + this.width &&
      this.player.x + 4 > checkX &&
      this.player.y - 5 < checkY + this.height &&
      this.player.y + 5 > checkY
    );
  }

  destroy() {
    if (this.sprite) {
      this.sprite.destroy();
    }
  }
}
