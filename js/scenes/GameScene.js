import Player from '../entities/Player.js';
import Enemy from '../entities/Enemy.js';
import { Level1Map, EnemySpawns, TILE_SIZE, MAP_COLS, MAP_ROWS, SOLID_TILES } from '../data/Level1Map.js';

const TILE_TEXTURES = ['tile_grass', 'tile_dirt', 'tile_tree', 'tile_water', 'tile_darkgrass'];

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    // Launch UIScene as parallel overlay
    this.scene.launch('UIScene');

    const mapW = MAP_COLS * TILE_SIZE;
    const mapH = MAP_ROWS * TILE_SIZE;

    // Build tilemap as static images
    this._buildTilemap(mapW, mapH);

    // Entity graphics layer (drawn on top of tiles)
    this.entityGraphics = this.add.graphics();

    // Hit effect graphics (above entities)
    this.fxGraphics = this.add.graphics();

    // Spawn player at tile (3, 15)
    const spawnX = 3 * TILE_SIZE + TILE_SIZE / 2;
    const spawnY = 15 * TILE_SIZE + TILE_SIZE / 2;
    this.player = new Player(this, spawnX, spawnY);

    // Spawn enemies
    this.enemies = [];
    for (const spawn of EnemySpawns) {
      const ex = spawn.x * TILE_SIZE + TILE_SIZE / 2;
      const ey = spawn.y * TILE_SIZE + TILE_SIZE / 2;
      // Validate spawn not on solid tile
      const tileId = Level1Map[spawn.y] ? Level1Map[spawn.y][spawn.x] : 0;
      if (!SOLID_TILES.has(tileId)) {
        this.enemies.push(new Enemy(this, ex, ey));
      }
    }
    this.totalEnemies = this.enemies.length;
    this.killedCount = 0;

    // Camera
    this.cameras.main.setBounds(0, 0, mapW, mapH);
    this._camX = this.player.x;
    this._camY = this.player.y;
    this._mapW = mapW;
    this._mapH = mapH;

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = {
      left:   this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right:  this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      up:     this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down:   this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      attack: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J),
      attack2:this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z),
      roll:   this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K),
      roll2:  this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X),
    };

    // Hit effects queue
    this.hitEffects = [];

    // Death event already fired guard
    this._deathEventFired = false;

    // Initial HP emit
    this.time.delayedCall(50, () => {
      this.events.emit('player-hp-changed', this.player.hp, this.player.maxHp);
    });
  }

  _buildTilemap(mapW, mapH) {
    // Use RenderTexture for efficient tile rendering
    const rt = this.add.renderTexture(0, 0, mapW, mapH);

    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        const tileId = Level1Map[row][col];
        const texName = TILE_TEXTURES[tileId] || 'tile_grass';
        rt.draw(texName, col * TILE_SIZE, row * TILE_SIZE);
      }
    }
  }

  update(time, delta) {
    if (this.player.state === 'dead') {
      if (!this._deathEventFired) {
        this._deathEventFired = true;
        this.events.emit('player-dead');
        this.cameras.main.shake(200, 0.008);
      }
      // Still draw
      this.entityGraphics.clear();
      this.player.draw(this.entityGraphics);
      return;
    }

    // Build effective key proxy combining alternate bindings
    const effectiveKeys = {
      left:   this.keys.left,
      right:  this.keys.right,
      up:     this.keys.up,
      down:   this.keys.down,
      attack: { isDown: this.keys.attack.isDown || this.keys.attack2.isDown },
      roll:   { isDown: this.keys.roll.isDown   || this.keys.roll2.isDown   },
    };

    const prevHp = this.player.hp;
    this.player.update(this.cursors, effectiveKeys, delta);

    // Smooth camera follow
    this._updateCamera();

    // HP changed?
    if (this.player.hp !== prevHp) {
      this.events.emit('player-hp-changed', this.player.hp, this.player.maxHp);
      if (this.player.hp < prevHp) {
        this.cameras.main.shake(150, 0.006);
      }
    }

    // Update enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(this.player, delta);

      // Check if enemy attacks player
      if (enemy.isAttacking(this.player)) {
        const hit = this.player.takeDamage(enemy.attackDamage);
        if (hit) {
          this.events.emit('player-hp-changed', this.player.hp, this.player.maxHp);
          this.cameras.main.shake(150, 0.006);
          this._spawnHitEffect(this.player.x, this.player.y, 0xff4444);
        }
      }

      // Remove fully dead enemies
      if (enemy.isFullyDead()) {
        this.enemies.splice(i, 1);
        this.killedCount++;
        this.events.emit('enemy-killed', this.killedCount, this.totalEnemies);
      }
    }

    // Check player attack hitbox vs enemies
    const hitbox = this.player.getAttackHitbox();
    if (hitbox) {
      for (const enemy of this.enemies) {
        if (enemy.state === 'dead') continue;
        // AABB test
        if (this._rectOverlaps(hitbox, { x: enemy.x - enemy.width/2, y: enemy.y - enemy.height/2, w: enemy.width, h: enemy.height })) {
          enemy.takeDamage(1, this.player.x, this.player.y);
          this._spawnHitEffect(enemy.x, enemy.y - 8, 0xffff44);
        }
      }
    }

    // Update hit effects
    for (let i = this.hitEffects.length - 1; i >= 0; i--) {
      const fx = this.hitEffects[i];
      fx.timer -= delta;
      fx.y -= 0.03 * delta;
      fx.alpha = Math.max(0, fx.timer / fx.maxTimer);
      if (fx.timer <= 0) this.hitEffects.splice(i, 1);
    }

    // Draw everything
    this.entityGraphics.clear();
    this.fxGraphics.clear();

    // Draw enemies (sort by Y for pseudo-depth)
    const drawOrder = [...this.enemies].sort((a, b) => a.y - b.y);
    for (const enemy of drawOrder) {
      enemy.draw(this.entityGraphics);
    }

    // Draw player
    this.player.draw(this.entityGraphics);

    // Draw attack hitbox debug (optional - disabled)
    // if (hitbox) {
    //   this.fxGraphics.lineStyle(1, 0xff0000, 0.5);
    //   this.fxGraphics.strokeRect(hitbox.x, hitbox.y, hitbox.w, hitbox.h);
    // }

    // Draw hit effects (sparks)
    for (const fx of this.hitEffects) {
      this.fxGraphics.fillStyle(fx.color, fx.alpha);
      this.fxGraphics.fillCircle(fx.x, fx.y, fx.size * fx.alpha);
      // Spark lines
      for (let s = 0; s < 4; s++) {
        const angle = (s / 4) * Math.PI * 2 + fx.angleOffset;
        const len = fx.size * 2 * fx.alpha;
        const sx = fx.x + Math.cos(angle) * len * 0.3;
        const sy = fx.y + Math.sin(angle) * len * 0.3;
        const ex = fx.x + Math.cos(angle) * len;
        const ey = fx.y + Math.sin(angle) * len;
        this.fxGraphics.lineStyle(1, fx.color, fx.alpha);
        this.fxGraphics.lineBetween(sx, sy, ex, ey);
      }
    }
  }

  _updateCamera() {
    const cam = this.cameras.main;
    const hw = cam.width / 2;
    const hh = cam.height / 2;
    const lerpFactor = 0.12;

    this._camX += (this.player.x - this._camX) * lerpFactor;
    this._camY += (this.player.y - this._camY) * lerpFactor;

    const scrollX = Phaser.Math.Clamp(this._camX - hw, 0, this._mapW - cam.width);
    const scrollY = Phaser.Math.Clamp(this._camY - hh, 0, this._mapH - cam.height);
    cam.setScroll(scrollX, scrollY);
  }

  _spawnHitEffect(x, y, color) {
    this.hitEffects.push({
      x, y,
      color,
      timer: 250,
      maxTimer: 250,
      alpha: 1,
      size: 6,
      angleOffset: Math.random() * Math.PI,
    });
  }

  _rectOverlaps(a, b) {
    return !(
      a.x + a.w < b.x ||
      b.x + b.w < a.x ||
      a.y + a.h < b.y ||
      b.y + b.h < a.y
    );
  }
}
