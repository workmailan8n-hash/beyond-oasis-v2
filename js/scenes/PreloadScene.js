import { buildTexture } from '../sprites/SpriteBuilder.js';
import {
  ALI_DOWN_IDLE, ALI_DOWN_WALK0, ALI_DOWN_WALK1, ALI_DOWN_WALK2, ALI_DOWN_WALK3,
  ALI_DOWN_ATK0, ALI_DOWN_ATK1, ALI_DOWN_ATK2,
  ALI_UP_IDLE,   ALI_UP_WALK0,   ALI_UP_WALK1,   ALI_UP_WALK2,   ALI_UP_WALK3,
  ALI_UP_ATK0,   ALI_UP_ATK1,   ALI_UP_ATK2,
  ALI_RIGHT_IDLE, ALI_RIGHT_WALK0, ALI_RIGHT_WALK1, ALI_RIGHT_WALK2, ALI_RIGHT_WALK3,
  ALI_RIGHT_ATK0, ALI_RIGHT_ATK1, ALI_RIGHT_ATK2,
  ALI_LEFT_IDLE,  ALI_LEFT_WALK0,  ALI_LEFT_WALK1,  ALI_LEFT_WALK2,  ALI_LEFT_WALK3,
  ALI_LEFT_ATK0,  ALI_LEFT_ATK1,  ALI_LEFT_ATK2,
  GOBLIN_DOWN_WALK0, GOBLIN_DOWN_WALK1, GOBLIN_DOWN_WALK2, GOBLIN_DOWN_WALK3,
  GOBLIN_DOWN_ATK0,  GOBLIN_DOWN_ATK1,
  GOBLIN_UP_WALK0,   GOBLIN_UP_WALK1,   GOBLIN_UP_WALK2,   GOBLIN_UP_WALK3,
  GOBLIN_UP_ATK0,    GOBLIN_UP_ATK1,
  GOBLIN_RIGHT_WALK0, GOBLIN_RIGHT_WALK1, GOBLIN_RIGHT_WALK2, GOBLIN_RIGHT_WALK3,
  GOBLIN_RIGHT_ATK0,  GOBLIN_RIGHT_ATK1,
  GOBLIN_LEFT_WALK0,  GOBLIN_LEFT_WALK1,  GOBLIN_LEFT_WALK2,  GOBLIN_LEFT_WALK3,
  GOBLIN_LEFT_ATK0,   GOBLIN_LEFT_ATK1,
  GOBLIN_HURT,
} from '../sprites/SpriteData.js';

export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  create() {
    this._createTileTextures();
    this._buildAliSpritesheet();
    this._buildGoblinSpritesheet();
    this._defineAnimations();
    this._createHeartTextures();
    this._createSounds();
    this.scene.start('GameScene');
  }

  // ── Tile textures (v2 improvements) ────────────────────

  _createTileTextures() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    // tile_grass — subtle cross-hatch
    g.clear();
    g.fillStyle(0x4a7c3f);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0x3d6b34);
    g.fillRect(3, 5, 1, 1);
    g.fillRect(9, 2, 1, 1);
    g.fillRect(13, 10, 1, 1);
    g.fillRect(5, 13, 1, 1);
    g.fillRect(11, 7, 1, 1);
    // cross-hatch detail
    g.fillStyle(0x558040, 0.7);
    g.fillRect(7, 3, 1, 1);
    g.fillRect(1, 9, 1, 1);
    g.fillRect(14, 6, 1, 1);
    g.fillRect(6, 14, 1, 1);
    g.fillStyle(0x305528);
    g.fillRect(4, 8, 1, 1);
    g.fillRect(12, 4, 1, 1);
    g.fillRect(8, 11, 1, 1);
    g.generateTexture('tile_grass', 16, 16);

    // tile_dirt — warmer tone + pebble pixels
    g.clear();
    g.fillStyle(0x9B7422);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0x7a5c10);
    g.fillRect(4, 4, 1, 1);
    g.fillRect(10, 9, 1, 1);
    g.fillRect(7, 13, 1, 1);
    g.fillStyle(0xB08030);
    g.fillRect(2, 7, 2, 1);
    g.fillRect(11, 3, 2, 1);
    g.fillRect(8, 12, 2, 1);
    g.fillStyle(0x604010);
    g.fillRect(5, 1, 1, 1);
    g.fillRect(13, 7, 1, 1);
    g.fillRect(3, 14, 1, 1);
    g.generateTexture('tile_dirt', 16, 16);

    // tile_tree — better foliage + trunk shadow
    g.clear();
    g.fillStyle(0x1a3a0a);
    g.fillRect(0, 0, 16, 16);
    // shadow at base
    g.fillStyle(0x0e2205);
    g.fillRect(4, 12, 8, 4);
    // trunk
    g.fillStyle(0x5c3a1a);
    g.fillRect(6, 10, 4, 6);
    g.fillStyle(0x3a2010);
    g.fillRect(6, 10, 1, 6);
    // foliage layers
    g.fillStyle(0x2d6b1a);
    g.fillCircle(8, 7, 6);
    g.fillStyle(0x3d8b2a);
    g.fillCircle(8, 6, 4);
    g.fillStyle(0x4a9e35);
    g.fillCircle(7, 5, 2);
    g.fillCircle(10, 6, 2);
    // dark outline top
    g.fillStyle(0x1a3a0a);
    g.fillRect(5, 1, 6, 1);
    g.generateTexture('tile_tree', 16, 16);

    // tile_water — 2 frames for shimmer animation
    // Frame 0
    g.clear();
    g.fillStyle(0x1a6b8a);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0x2a8aaa);
    g.fillRect(0, 4, 16, 2);
    g.fillRect(0, 10, 16, 2);
    g.fillStyle(0x1a5a78);
    g.fillRect(0, 7, 16, 1);
    g.fillStyle(0x3aaabb);
    g.fillRect(2, 4, 3, 1);
    g.fillRect(9, 10, 4, 1);
    g.generateTexture('tile_water', 16, 16);

    // Frame 1 (offset shimmer)
    g.clear();
    g.fillStyle(0x1a6b8a);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0x2a8aaa);
    g.fillRect(0, 3, 16, 2);
    g.fillRect(0, 11, 16, 2);
    g.fillStyle(0x1a5a78);
    g.fillRect(0, 7, 16, 1);
    g.fillStyle(0x3aaabb);
    g.fillRect(6, 3, 3, 1);
    g.fillRect(1, 11, 4, 1);
    g.generateTexture('tile_water_b', 16, 16);

    // tile_darkgrass
    g.clear();
    g.fillStyle(0x2d5a27);
    g.fillRect(0, 0, 16, 16);
    g.fillStyle(0x265022);
    g.fillRect(5, 6, 1, 1);
    g.fillRect(11, 3, 1, 1);
    g.fillRect(8, 12, 1, 1);
    g.fillStyle(0x3a6830);
    g.fillRect(2, 11, 1, 1);
    g.fillRect(13, 8, 1, 1);
    g.generateTexture('tile_darkgrass', 16, 16);

    g.destroy();
  }

  // ── Ali spritesheet ─────────────────────────────────────
  // 8 frames per row × 4 rows = 32 frames
  // Row 0: down  walk0-3, atk0-2, idle
  // Row 1: up    walk0-3, atk0-2, idle
  // Row 2: right walk0-3, atk0-2, idle
  // Row 3: left  walk0-3, atk0-2, idle  (rendered same as right; flip done at runtime)

  _buildAliSpritesheet() {
    const aliFrames = [
      // row 0 — down
      ALI_DOWN_WALK0, ALI_DOWN_WALK1, ALI_DOWN_WALK2, ALI_DOWN_WALK3,
      ALI_DOWN_ATK0,  ALI_DOWN_ATK1,  ALI_DOWN_ATK2,  ALI_DOWN_IDLE,
      // row 1 — up
      ALI_UP_WALK0, ALI_UP_WALK1, ALI_UP_WALK2, ALI_UP_WALK3,
      ALI_UP_ATK0,  ALI_UP_ATK1,  ALI_UP_ATK2,  ALI_UP_IDLE,
      // row 2 — right
      ALI_RIGHT_WALK0, ALI_RIGHT_WALK1, ALI_RIGHT_WALK2, ALI_RIGHT_WALK3,
      ALI_RIGHT_ATK0,  ALI_RIGHT_ATK1,  ALI_RIGHT_ATK2,  ALI_RIGHT_IDLE,
      // row 3 — left (same pixel data; setFlipX at runtime)
      ALI_LEFT_WALK0, ALI_LEFT_WALK1, ALI_LEFT_WALK2, ALI_LEFT_WALK3,
      ALI_LEFT_ATK0,  ALI_LEFT_ATK1,  ALI_LEFT_ATK2,  ALI_LEFT_IDLE,
    ];
    buildTexture(this, 'ali', aliFrames, 16, 24, 8);
  }

  // ── Goblin spritesheet ──────────────────────────────────
  // 6 frames per row × 5 rows = 30 frames
  // Row 0: down  walk0-3, atk0-1
  // Row 1: up    walk0-3, atk0-1
  // Row 2: right walk0-3, atk0-1
  // Row 3: left  walk0-3, atk0-1  (flip at runtime)
  // Row 4: hurt (frame 24), then padding

  _buildGoblinSpritesheet() {
    const goblinFrames = [
      // row 0 — down
      GOBLIN_DOWN_WALK0, GOBLIN_DOWN_WALK1, GOBLIN_DOWN_WALK2, GOBLIN_DOWN_WALK3,
      GOBLIN_DOWN_ATK0,  GOBLIN_DOWN_ATK1,
      // row 1 — up
      GOBLIN_UP_WALK0, GOBLIN_UP_WALK1, GOBLIN_UP_WALK2, GOBLIN_UP_WALK3,
      GOBLIN_UP_ATK0,  GOBLIN_UP_ATK1,
      // row 2 — right
      GOBLIN_RIGHT_WALK0, GOBLIN_RIGHT_WALK1, GOBLIN_RIGHT_WALK2, GOBLIN_RIGHT_WALK3,
      GOBLIN_RIGHT_ATK0,  GOBLIN_RIGHT_ATK1,
      // row 3 — left (flip at runtime)
      GOBLIN_LEFT_WALK0, GOBLIN_LEFT_WALK1, GOBLIN_LEFT_WALK2, GOBLIN_LEFT_WALK3,
      GOBLIN_LEFT_ATK0,  GOBLIN_LEFT_ATK1,
      // row 4 — hurt
      GOBLIN_HURT,
    ];
    buildTexture(this, 'goblin', goblinFrames, 16, 20, 6);
  }

  // ── Animation definitions ───────────────────────────────

  _defineAnimations() {
    const anims = this.anims;

    // Helper: build array of { key, frame } objects for a range
    const frameRange = (textureKey, start, end) => {
      const arr = [];
      for (let f = start; f <= end; f++) {
        arr.push({ key: textureKey, frame: f });
      }
      return arr;
    };

    // Ali: 8 frames per direction row
    // indices: walk0 walk1 walk2 walk3  atk0 atk1 atk2  idle
    //            +0   +1   +2   +3      +4   +5   +6    +7
    const aliDirs = ['down', 'up', 'right', 'left'];
    aliDirs.forEach((dir, di) => {
      const base = di * 8;

      anims.create({
        key: `ali_idle_${dir}`,
        frames: [{ key: 'ali', frame: base + 7 }],
        frameRate: 1,
        repeat: -1,
      });

      anims.create({
        key: `ali_walk_${dir}`,
        frames: frameRange('ali', base, base + 3),
        frameRate: 8,
        repeat: -1,
      });

      anims.create({
        key: `ali_attack_${dir}`,
        frames: frameRange('ali', base + 4, base + 6),
        frameRate: 12,
        repeat: 0,
      });

      // roll re-uses walk at higher speed
      anims.create({
        key: `ali_roll_${dir}`,
        frames: frameRange('ali', base, base + 3),
        frameRate: 16,
        repeat: -1,
      });
    });

    // Goblin: 6 frames per direction row
    // indices: walk0 walk1 walk2 walk3  atk0 atk1
    //            +0   +1   +2   +3      +4   +5
    const goblinDirs = ['down', 'up', 'right', 'left'];
    goblinDirs.forEach((dir, di) => {
      const base = di * 6;

      anims.create({
        key: `goblin_walk_${dir}`,
        frames: frameRange('goblin', base, base + 3),
        frameRate: 6,
        repeat: -1,
      });

      anims.create({
        key: `goblin_attack_${dir}`,
        frames: frameRange('goblin', base + 4, base + 5),
        frameRate: 8,
        repeat: 0,
      });
    });

    anims.create({
      key: 'goblin_hurt',
      frames: [{ key: 'goblin', frame: 24 }],
      frameRate: 1,
      repeat: 0,
    });
  }

  // ── Hearts ──────────────────────────────────────────────

  _createHeartTextures() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });

    g.clear();
    g.fillStyle(0xdd2222);
    g.fillCircle(5, 5, 4);
    g.fillCircle(11, 5, 4);
    g.fillTriangle(1, 7, 15, 7, 8, 15);
    g.generateTexture('heart_full', 16, 16);

    g.clear();
    g.fillStyle(0x441111);
    g.fillCircle(5, 5, 4);
    g.fillCircle(11, 5, 4);
    g.fillTriangle(1, 7, 15, 7, 8, 15);
    g.generateTexture('heart_empty', 16, 16);

    g.destroy();
  }

  // ── Audio ───────────────────────────────────────────────

  _createSounds() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      this._generateWhoosh(ctx);
      this._generateThud(ctx);
    } catch (e) {
      // Audio not available
    }
  }

  _generateWhoosh(ctx) {
    const duration = 0.15;
    const sampleRate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const env = (1 - t / duration);
      data[i] = (Math.random() * 2 - 1) * env * 0.4;
    }
    window._whooshBuffer = buffer;
    window._audioCtx = ctx;
  }

  _generateThud(ctx) {
    const duration = 0.1;
    const sampleRate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const env = Math.exp(-t * 40);
      const freq = 80 * (1 - t / duration);
      data[i] = Math.sin(2 * Math.PI * freq * t) * env * 0.6;
    }
    window._thudBuffer = buffer;
  }
}

export function playWhoosh() {
  try {
    if (window._audioCtx && window._whooshBuffer) {
      const src = window._audioCtx.createBufferSource();
      src.buffer = window._whooshBuffer;
      src.connect(window._audioCtx.destination);
      src.start();
    }
  } catch (e) {}
}

export function playThud() {
  try {
    if (window._audioCtx && window._thudBuffer) {
      const src = window._audioCtx.createBufferSource();
      src.buffer = window._thudBuffer;
      src.connect(window._audioCtx.destination);
      src.start();
    }
  } catch (e) {}
}
