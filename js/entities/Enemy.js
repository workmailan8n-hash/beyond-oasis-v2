import { playThud } from '../scenes/PreloadScene.js';
import { SOLID_TILES, TILE_SIZE, Level1Map, MAP_COLS, MAP_ROWS } from '../data/Level1Map.js';

export default class Enemy {
  constructor(scene, x, y) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.width = 12;
    this.height = 14;

    this.hp = 3;
    this.maxHp = 3;
    this.speed = 50;
    this.state = 'patrol'; // patrol/chase/attack/hurt/dead
    this.detectionRange = 80;
    this.attackRange = 16;
    this.attackDamage = 1;

    this.facing = 'down';
    this.walkFrame = 0;
    this.walkFrameTimer = 0;
    this.walkFrameDuration = 150;

    this.patrolTimer = 0;
    this.patrolDx = 0;
    this.patrolDy = 0;
    this.patrolChangeDuration = 1500;

    this.attackTimer = 0;
    this.attackDuration = 400;
    this.attackCooldown = 0;
    this.attackCooldownDuration = 800;
    this.hurtTimer = 0;
    this.hurtDuration = 250;
    this.knockbackX = 0;
    this.knockbackY = 0;
    this.knockbackDecay = 0.85;

    this.deadTimer = 0;
    this.deadDuration = 500;
    this.alpha = 1;

    this.flashTimer = 0;
    this.flashDuration = 200;

    this.damageNumbers = [];

    this._currentAnimKey = '';

    // Sprite — origin at feet center
    this.sprite = scene.add.sprite(x, y, 'goblin');
    this.sprite.setOrigin(0.5, 1);
    this.sprite.play('goblin_walk_down');
    this._currentAnimKey = 'goblin_walk_down';
  }

  update(player, delta) {
    delta = delta || 16;

    if (this.state === 'dead') {
      this.deadTimer -= delta;
      this.alpha = Math.max(0, this.deadTimer / this.deadDuration);
      return;
    }

    if (this.hurtTimer > 0) {
      this.hurtTimer -= delta;
      if (this.hurtTimer <= 0) {
        this.hurtTimer = 0;
        if (this.state === 'hurt') this.state = 'patrol';
      }
    }
    if (this.attackTimer > 0) {
      this.attackTimer -= delta;
      if (this.attackTimer <= 0) {
        this.attackTimer = 0;
        this.attackCooldown = this.attackCooldownDuration;
        if (this.state === 'attack') this.state = 'chase';
      }
    }
    if (this.attackCooldown > 0) {
      this.attackCooldown -= delta;
      if (this.attackCooldown < 0) this.attackCooldown = 0;
    }
    if (this.flashTimer > 0) {
      this.flashTimer -= delta;
      if (this.flashTimer < 0) this.flashTimer = 0;
    }

    for (let i = this.damageNumbers.length - 1; i >= 0; i--) {
      const dn = this.damageNumbers[i];
      dn.timer -= delta;
      dn.y -= 0.04 * delta;
      if (dn.timer <= 0) this.damageNumbers.splice(i, 1);
    }

    if (Math.abs(this.knockbackX) > 0.1 || Math.abs(this.knockbackY) > 0.1) {
      this._tryMove(this.knockbackX, this.knockbackY);
      this.knockbackX *= this.knockbackDecay;
      this.knockbackY *= this.knockbackDecay;
    }

    if (this.state === 'hurt') return;
    if (this.state === 'attack') return;

    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < this.detectionRange) {
      this.state = 'chase';
    } else if (this.state === 'chase' && dist > this.detectionRange * 1.5) {
      this.state = 'patrol';
    }

    if (this.state === 'chase') {
      if (dist < this.attackRange && this.attackCooldown <= 0) {
        this.state = 'attack';
        this.attackTimer = this.attackDuration;
      } else if (dist >= this.attackRange) {
        const nx = dx / dist;
        const ny = dy / dist;
        const moveX = nx * this.speed * (delta / 1000);
        const moveY = ny * this.speed * (delta / 1000);
        this._tryMove(moveX, moveY);

        if (Math.abs(dx) > Math.abs(dy)) {
          this.facing = dx > 0 ? 'right' : 'left';
        } else {
          this.facing = dy > 0 ? 'down' : 'up';
        }

        this.walkFrameTimer += delta;
        if (this.walkFrameTimer >= this.walkFrameDuration) {
          this.walkFrameTimer = 0;
          this.walkFrame = (this.walkFrame + 1) % 4;
        }
      }
    } else {
      this.patrolTimer -= delta;
      if (this.patrolTimer <= 0) {
        this.patrolTimer = this.patrolChangeDuration + Math.random() * 1000;
        const dirs = [[1,0],[-1,0],[0,1],[0,-1],[0,0],[0,0]];
        const dir = dirs[Math.floor(Math.random() * dirs.length)];
        this.patrolDx = dir[0];
        this.patrolDy = dir[1];
        if (this.patrolDx > 0) this.facing = 'right';
        else if (this.patrolDx < 0) this.facing = 'left';
        else if (this.patrolDy > 0) this.facing = 'down';
        else if (this.patrolDy < 0) this.facing = 'up';
      }

      if (this.patrolDx !== 0 || this.patrolDy !== 0) {
        const moveX = this.patrolDx * (this.speed * 0.5) * (delta / 1000);
        const moveY = this.patrolDy * (this.speed * 0.5) * (delta / 1000);
        this._tryMove(moveX, moveY);

        this.walkFrameTimer += delta;
        if (this.walkFrameTimer >= this.walkFrameDuration) {
          this.walkFrameTimer = 0;
          this.walkFrame = (this.walkFrame + 1) % 4;
        }
      }
    }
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
    this.x = Phaser.Math.Clamp(this.x, 20, mapW - 20);
    this.y = Phaser.Math.Clamp(this.y, 20, mapH - 20);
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

  takeDamage(amount, fromX, fromY) {
    if (this.state === 'dead') return false;
    this.hp -= amount;
    this.flashTimer = this.flashDuration;
    playThud();

    const kbForce = 60;
    const dx = this.x - fromX;
    const dy = this.y - fromY;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    this.knockbackX = (dx / dist) * kbForce * 0.1;
    this.knockbackY = (dy / dist) * kbForce * 0.1;

    this.hurtTimer = this.hurtDuration;
    this.state = 'hurt';

    this.damageNumbers.push({ text: '1', x: this.x, y: this.y - 16, timer: 700 });

    if (this.hp <= 0) {
      this.hp = 0;
      this.state = 'dead';
      this.deadTimer = this.deadDuration;
      this.alpha = 1;
    }
    return true;
  }

  isAttacking(player) {
    if (this.state !== 'attack') return false;
    const progress = 1 - (this.attackTimer / this.attackDuration);
    if (progress < 0.3 || progress > 0.7) return false;
    const dx = player.x - this.x;
    const dy = player.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    return dist < this.attackRange + 8;
  }

  isFullyDead() {
    return this.state === 'dead' && this.deadTimer <= 0;
  }

  // draw() is called by GameScene every frame.
  // Updates sprite visuals; uses graphics only for HP bar and damage numbers.
  draw(g) {
    if (this.state === 'dead' && this.deadTimer <= 0) {
      this.sprite.setVisible(false);
      return;
    }

    // ── Position ──────────────────────────────────────────
    this.sprite.setPosition(Math.round(this.x), Math.round(this.y));

    // ── Death fade ────────────────────────────────────────
    this.sprite.setAlpha(this.alpha);

    // ── Flip for left-facing ──────────────────────────────
    this.sprite.setFlipX(this.facing === 'left');

    // ── Animation key ─────────────────────────────────────
    let targetKey;
    if (this.state === 'hurt') {
      targetKey = 'goblin_hurt';
    } else if (this.state === 'attack') {
      targetKey = `goblin_attack_${this.facing}`;
    } else {
      // walk anim for patrol / chase movement; idle also uses walk (cycles slowly)
      targetKey = `goblin_walk_${this.facing}`;
    }

    if (this._currentAnimKey !== targetKey) {
      this._currentAnimKey = targetKey;
      this.sprite.play(targetKey, true);
    }

    // ── Damage flash (white tint) ─────────────────────────
    if (this.flashTimer > 0 && (Math.floor(this.flashTimer / 40) % 2 === 0)) {
      this.sprite.setTint(0xffffff);
    } else if (this.hurtTimer > 0) {
      this.sprite.setTint(0xff6644);
    } else {
      this.sprite.clearTint();
    }

    // ── Shadow ────────────────────────────────────────────
    g.fillStyle(0x000000, 0.2 * this.alpha);
    g.fillEllipse(Math.round(this.x), Math.round(this.y) + 1, 12, 5);

    // ── HP bar (positioned above sprite frame) ───────────
    if (this.hp < this.maxHp && this.state !== 'dead') {
      const bx = Math.round(this.x) - 6;
      const by = Math.round(this.y) - 24; // above 20px-tall goblin sprite
      g.fillStyle(0x330000, 0.8 * this.alpha);
      g.fillRect(bx, by, 13, 3);
      g.fillStyle(0xff2222, this.alpha);
      g.fillRect(bx, by, Math.round(13 * (this.hp / this.maxHp)), 3);
    }

    // ── Damage numbers ────────────────────────────────────
    for (const dn of this.damageNumbers) {
      const a = Math.min(1, dn.timer / 300);
      g.fillStyle(0xffff00, a);
      this._drawText(g, dn.text, Math.round(dn.x), Math.round(dn.y));
    }
  }

  _drawText(g, text, x, y) {
    const digits = {
      '1': [[1,0],[1,1],[1,2],[1,3],[1,4]],
      '2': [[0,0],[1,0],[2,0],[2,1],[1,2],[0,3],[0,4],[1,4],[2,4]],
      '3': [[0,0],[1,0],[2,0],[2,1],[1,2],[2,3],[0,4],[1,4],[2,4]],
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
}
