import { playWhoosh, playThud } from '../scenes/PreloadScene.js';
import { SOLID_TILES, TILE_SIZE, Level1Map, MAP_COLS, MAP_ROWS } from '../data/Level1Map.js';

export default class Player {
  constructor(scene, x, y) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.width = 12;
    this.height = 14;

    this.hp = 6;
    this.maxHp = 6;
    this.speed = 90;
    this.facing = 'right';
    this.state = 'idle'; // idle/walk/attack/roll/hurt/dead

    this.attackTimer = 0;
    this.attackDuration = 200;
    this.rollTimer = 0;
    this.rollDuration = 280;
    this.rollSpeed = 180;
    this.rollDx = 0;
    this.rollDy = 0;
    this.invincibleTimer = 0;
    this.hurtTimer = 0;
    this.hurtDuration = 300;

    this.attackHitbox = null;
    this.attackHitActive = false;
    this.attackHitUsed = false;

    this.walkFrame = 0;
    this.walkFrameTimer = 0;
    this.walkFrameDuration = 120;

    this.stepX = 0;
    this.stepY = 0;

    this._prevAttack = false;
    this._prevRoll = false;
    this._currentAnimKey = '';

    this.damageNumbers = [];

    // Sprite — origin at feet center
    this.sprite = scene.add.sprite(x, y, 'ali');
    this.sprite.setOrigin(0.5, 1);
    this.sprite.play('ali_idle_right');
  }

  update(cursors, keys, delta) {
    if (this.state === 'dead') return;

    delta = delta || 16;

    if (this.attackTimer > 0) {
      this.attackTimer -= delta;
      if (this.attackTimer <= 0) {
        this.attackTimer = 0;
        this.attackHitActive = false;
        this.attackHitbox = null;
        if (this.state === 'attack') this.state = 'idle';
      }
    }
    if (this.rollTimer > 0) {
      this.rollTimer -= delta;
      if (this.rollTimer <= 0) {
        this.rollTimer = 0;
        if (this.state === 'roll') this.state = 'idle';
      }
    }
    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= delta;
      if (this.invincibleTimer < 0) this.invincibleTimer = 0;
    }
    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
      if (this.hurtTimer <= 0) {
        this.hurtTimer = 0;
        if (this.state === 'hurt') this.state = 'idle';
      }
    }

    for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
      const dn = this.damageNumbers[i];
      dn.timer -= delta;
      dn.y -= 0.04 * delta;
      if (dn.timer <= 0) this.damageNumbers.splice(i, 1);
    }

    const attackPressed = keys.attack.isDown;
    if (attackPressed && !this._prevAttack && this.state !== 'attack' && this.state !== 'roll' && this.state !== 'hurt') {
      this._startAttack();
    }
    this._prevAttack = attackPressed;

    const rollPressed = keys.roll.isDown;
    if (rollPressed && !this._prevRoll && this.state !== 'attack' && this.state !== 'roll' && this.state !== 'hurt') {
      this._startRoll();
    }
    this._prevRoll = rollPressed;

    if (this.state === 'roll') {
      this._moveRoll(delta);
    } else if (this.state !== 'attack' && this.state !== 'hurt') {
      this._moveNormal(cursors, keys, delta);
    }

    if (this.state === 'walk') {
      this.walkFrameTimer += delta;
      if (this.walkFrameTimer >= this.walkFrameDuration) {
        this.walkFrameTimer = 0;
        this.walkFrame = (this.walkFrame + 1) % 4;
      }
    } else {
      this.walkFrameTimer = 0;
    }
  }

  _startAttack() {
    this.state = 'attack';
    this.attackTimer = this.attackDuration;
    this.attackHitActive = true;
    this.attackHitUsed = false;
    this._updateAttackHitbox();
    playWhoosh();
  }

  _startRoll() {
    this.state = 'roll';
    this.rollTimer = this.rollDuration;
    this.invincibleTimer = this.rollDuration;

    const dirMap = {
      right: [1, 0],
      left:  [-1, 0],
      up:    [0, -1],
      down:  [0, 1],
    };
    const [dx, dy] = dirMap[this.facing] || [1, 0];
    this.rollDx = dx;
    this.rollDy = dy;
  }

  _updateAttackHitbox() {
    const reach = 20;
    const hw = 14;
    const hh = 14;
    let hx = this.x;
    let hy = this.y;
    switch (this.facing) {
      case 'right': hx = this.x + reach;       hy = this.y - hh / 2; break;
      case 'left':  hx = this.x - reach - hw;  hy = this.y - hh / 2; break;
      case 'up':    hx = this.x - hw / 2;      hy = this.y - reach - hh; break;
      case 'down':  hx = this.x - hw / 2;      hy = this.y + reach; break;
    }
    this.attackHitbox = { x: hx, y: hy, w: hw, h: hh };
  }

  _moveNormal(cursors, keys, delta) {
    let dx = 0;
    let dy = 0;

    const left  = cursors.left.isDown  || keys.left.isDown;
    const right = cursors.right.isDown || keys.right.isDown;
    const up    = cursors.up.isDown    || keys.up.isDown;
    const down  = cursors.down.isDown  || keys.down.isDown;

    if (left)  dx -= 1;
    if (right) dx += 1;
    if (up)    dy -= 1;
    if (down)  dy += 1;

    if (dx > 0) this.facing = 'right';
    else if (dx < 0) this.facing = 'left';
    else if (dy > 0) this.facing = 'down';
    else if (dy < 0) this.facing = 'up';

    if (dx !== 0 || dy !== 0) {
      if (dx !== 0 && dy !== 0) {
        dx *= 0.7071;
        dy *= 0.7071;
      }
      const moveX = dx * this.speed * (delta / 1000);
      const moveY = dy * this.speed * (delta / 1000);
      this._tryMove(moveX, moveY);
      this.state = 'walk';
    } else {
      this.state = 'idle';
    }
  }

  _moveRoll(delta) {
    const moveX = this.rollDx * this.rollSpeed * (delta / 1000);
    const moveY = this.rollDy * this.rollSpeed * (delta / 1000);
    this._tryMove(moveX, moveY);
  }

  _tryMove(dx, dy) {
    const nx = this.x + dx;
    if (!this._collidesAt(nx, this.y)) {
      this.x = nx;
    }
    const ny = this.y + dy;
    if (!this._collidesAt(this.x, ny)) {
      this.y = ny;
    }

    const mapW = MAP_COLS * TILE_SIZE;
    const mapH = MAP_ROWS * TILE_SIZE;
    this.x = Phaser.Math.Clamp(this.x, this.width / 2, mapW - this.width / 2);
    this.y = Phaser.Math.Clamp(this.y, this.height / 2, mapH - this.height / 2);
  }

  _collidesAt(cx, cy) {
    const hw = this.width / 2;
    const hh = this.height / 2;
    const corners = [
      [cx - hw + 1, cy - hh + 1],
      [cx + hw - 1, cy - hh + 1],
      [cx - hw + 1, cy + hh - 1],
      [cx + hw - 1, cy + hh - 1],
    ];
    for (const [px, py] of corners) {
      const col = Math.floor(px / TILE_SIZE);
      const row = Math.floor(py / TILE_SIZE);
      if (col < 0 || row < 0 || col >= MAP_COLS || row >= MAP_ROWS) return true;
      const tileId = Level1Map[row][col];
      if (SOLID_TILES.has(tileId)) return true;
    }
    return false;
  }

  takeDamage(amount) {
    if (this.invincibleTimer > 0 || this.state === 'dead') return false;
    this.hp -= amount;
    this.invincibleTimer = 500;
    this.hurtTimer = this.hurtDuration;
    this.state = 'hurt';
    if (this.hp <= 0) {
      this.hp = 0;
      this.state = 'dead';
    }
    return true;
  }

  addDamageNumber(text) {
    this.damageNumbers.push({ text, x: this.x, y: this.y - 16, timer: 600 });
  }

  // draw() is called by GameScene every frame.
  // We update the sprite here (position, anim, tint, visibility)
  // and use the graphics object only for damage number text overlay.
  draw(g) {
    if (this.state === 'dead') {
      this.sprite.setVisible(false);
      return;
    }

    // ── Position ──────────────────────────────────────────
    this.sprite.setPosition(Math.round(this.x), Math.round(this.y));

    // ── Flip for left-facing ──────────────────────────────
    this.sprite.setFlipX(this.facing === 'left');

    // ── Animation key ─────────────────────────────────────
    let animState;
    if (this.state === 'attack') {
      animState = 'attack';
    } else if (this.state === 'roll') {
      animState = 'roll';
    } else if (this.state === 'walk') {
      animState = 'walk';
    } else {
      animState = 'idle';
    }
    const targetKey = `ali_${animState}_${this.facing}`;
    if (this._currentAnimKey !== targetKey) {
      this._currentAnimKey = targetKey;
      this.sprite.play(targetKey, true);
      // When attack finishes naturally, go back to idle
      if (animState === 'attack') {
        this.sprite.once('animationcomplete', () => {
          this._currentAnimKey = '';
        });
      }
    }

    // ── Roll scale oscillation ────────────────────────────
    if (this.state === 'roll') {
      this.sprite.setScale(1 + Math.sin(this.rollTimer * 0.05) * 0.2);
    } else {
      this.sprite.setScale(1);
    }

    // ── Hurt tint ─────────────────────────────────────────
    if (this.hurtTimer > 0) {
      this.sprite.setTint(0xff8888);
    } else {
      this.sprite.clearTint();
    }

    // ── Invincibility flicker ─────────────────────────────
    if (this.invincibleTimer > 0 && this.state !== 'roll') {
      this.sprite.setVisible(Math.floor(this.invincibleTimer / 60) % 2 === 0);
    } else {
      this.sprite.setVisible(true);
    }

    // ── Shadow ellipse ────────────────────────────────────
    g.fillStyle(0x000000, 0.25);
    g.fillEllipse(Math.round(this.x), Math.round(this.y) + 1, 12, 5);

    // ── Damage numbers ────────────────────────────────────
    for (const dn of this.damageNumbers) {
      const alpha = Math.min(1, dn.timer / 300);
      g.fillStyle(0xffff00, alpha);
      this._drawText(g, dn.text, Math.round(dn.x), Math.round(dn.y));
    }
  }

  _drawText(g, text, x, y) {
    const digits = {
      '1': [[1,0],[1,1],[1,2],[1,3],[1,4]],
      '2': [[0,0],[1,0],[2,0],[2,1],[1,2],[0,3],[0,4],[1,4],[2,4]],
      '3': [[0,0],[1,0],[2,0],[2,1],[1,2],[2,3],[0,4],[1,4],[2,4]],
      '-': [[0,2],[1,2],[2,2]],
    };
    let cx = x - Math.floor(text.length * 4 / 2);
    for (const ch of text) {
      if (digits[ch]) {
        for (const [px, py] of digits[ch]) {
          g.fillRect(cx + px, y + py, 1, 1);
        }
      }
      cx += 4;
    }
  }

  getAttackHitbox() {
    if (!this.attackHitActive || this.attackHitUsed) return null;
    return this.attackHitbox;
  }

  markAttackUsed() {
    // Allow hitting multiple enemies
  }
}
