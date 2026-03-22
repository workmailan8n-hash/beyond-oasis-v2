// OgreLevelScene — Beyond Oasis Ogre Boss Fight
// 320x224 logical canvas, zoomed 3x in index.html

const GROUND_Y = 160;      // Y where ground begins (entities stand on this line)
const SCENE_W  = 320;
const SCENE_H  = 224;

export default class OgreLevelScene extends Phaser.Scene {
  constructor() {
    super({ key: 'OgreLevelScene' });
  }

  create() {
    // Launch UI overlay
    this.scene.launch('OgreUIScene');

    // ── Background (static render texture) ──────────────────────────────────
    this._buildBackground();

    // ── Input ────────────────────────────────────────────────────────────────
    this.keys = {
      left:   this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      right:  this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      up:     this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      down:   this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      attack: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J),
      roll:   this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K),
    };

    // ── Player (Ali) ─────────────────────────────────────────────────────────
    this._initPlayer();

    // ── Ogre boss ────────────────────────────────────────────────────────────
    this._initOgre();

    // ── Soldiers ────────────────────────────────────────────────────────────
    this._initSoldiers();

    // ── Hit-effect particles ─────────────────────────────────────────────────
    this.hitFx = [];

    // ── Damage numbers ───────────────────────────────────────────────────────
    this.dmgNums = [];

    // ── Graphics layers ─────────────────────────────────────────────────────
    // Entities layer is handled by sprites; we need a layer for soldiers
    // (drawn with Graphics) and for VFX.
    this.soldierGfx = this.add.graphics();
    this.fxGfx      = this.add.graphics();

    // ── Notify UI of initial HPs ─────────────────────────────────────────────
    this.time.delayedCall(80, () => {
      this.events.emit('player-hp', this.player.hp, this.player.maxHp);
      this.events.emit('ogre-hp', this.ogre.hp, this.ogre.maxHp);
    });

    // Victory / defeat flags
    this._gameOver = false;
    this._victory  = false;
  }

  // ══════════════════════════════════════════════════════════════════════════
  // BACKGROUND
  // ══════════════════════════════════════════════════════════════════════════

  _buildBackground() {
    const rt = this.add.renderTexture(0, 0, SCENE_W, SCENE_H);
    const g  = this.make.graphics({ add: false });

    // Sky
    g.fillStyle(0x6CBCE8);
    g.fillRect(0, 0, SCENE_W, GROUND_Y);

    // Distant horizon haze band
    g.fillStyle(0x8DCDE8, 0.4);
    g.fillRect(0, GROUND_Y - 12, SCENE_W, 12);

    // ── Trees — left cluster ─────────────────────────────────────────────────
    this._drawTree(g, 10, GROUND_Y, 18, 36);
    this._drawTree(g, 28, GROUND_Y, 14, 28);

    // ── Trees — right cluster ────────────────────────────────────────────────
    this._drawTree(g, 295, GROUND_Y, 20, 38);
    this._drawTree(g, 310, GROUND_Y, 14, 28);

    // ── Background building (thatched hut, right-center) ─────────────────────
    // Hut body — bamboo-textured wall
    const hutX = 200, hutY = GROUND_Y - 50, hutW = 80, hutH = 50;
    g.fillStyle(0xB8965A);
    g.fillRect(hutX, hutY, hutW, hutH);
    // Bamboo vertical stripes
    g.fillStyle(0xA07840);
    for (let bx = hutX + 8; bx < hutX + hutW; bx += 8) {
      g.fillRect(bx, hutY, 2, hutH);
    }
    // Hut shadow / base
    g.fillStyle(0x8A6030);
    g.fillRect(hutX, hutY + hutH - 4, hutW, 4);
    // Thatched roof — layered triangles
    const rBase = hutY + 4;
    // Bottom layer
    g.fillStyle(0xD4AA44);
    g.fillTriangle(hutX - 6, rBase, hutX + hutW + 6, rBase, hutX + hutW / 2, rBase - 28);
    // Middle layer
    g.fillStyle(0xBC9030);
    g.fillTriangle(hutX - 2, rBase - 6, hutX + hutW + 2, rBase - 6, hutX + hutW / 2, rBase - 28);
    // Top layer
    g.fillStyle(0xD4AA44);
    g.fillTriangle(hutX + 4, rBase - 12, hutX + hutW - 4, rBase - 12, hutX + hutW / 2, rBase - 28);
    // Roof ridge cap
    g.fillStyle(0x8A6020);
    g.fillRect(hutX + hutW / 2 - 2, rBase - 30, 4, 6);
    // Window
    g.fillStyle(0x3A2808);
    g.fillRect(hutX + 20, hutY + 14, 14, 14);
    g.fillStyle(0x5A3810);
    g.fillRect(hutX + 21, hutY + 15, 5, 5);

    // ── Fence posts ─────────────────────────────────────────────────────────
    const fenceY = GROUND_Y - 16;
    g.fillStyle(0x8A6030);
    for (let fx = 60; fx < 190; fx += 22) {
      // Post
      g.fillRect(fx, fenceY, 3, 16);
      // Rail
    }
    // Horizontal rail connecting posts
    g.fillStyle(0xA07840);
    g.fillRect(60, fenceY + 5, 130, 2);
    g.fillRect(60, fenceY + 11, 130, 2);

    // ── Ground ───────────────────────────────────────────────────────────────
    // Base sand
    g.fillStyle(0xC8A068);
    g.fillRect(0, GROUND_Y, SCENE_W, SCENE_H - GROUND_Y);

    // Subtle ground texture rows
    g.fillStyle(0xB89050);
    for (let ty = GROUND_Y + 6; ty < SCENE_H; ty += 10) {
      g.fillRect(0, ty, SCENE_W, 1);
    }

    // Scattered ground dots
    g.fillStyle(0xB08850);
    const dots = [
      [30,168],[55,175],[90,182],[120,170],[155,185],[190,173],[225,180],
      [260,168],[290,176],[42,192],[78,198],[140,194],[200,200],[270,195],
      [15,185],[305,188],[68,210],[180,208],[240,212],[100,215],[160,219],
    ];
    for (const [dx, dy] of dots) {
      g.fillRect(dx, dy, 2, 1);
    }
    // Some larger pebbles
    g.fillStyle(0xA07848);
    const pebbles = [[45,178],[110,190],[220,185],[280,200],[70,205],[195,215]];
    for (const [px, py] of pebbles) {
      g.fillRect(px, py, 3, 2);
    }

    // Ground edge highlight
    g.fillStyle(0xDCBE88);
    g.fillRect(0, GROUND_Y, SCENE_W, 2);

    rt.draw(g);
    g.destroy();
  }

  _drawTree(g, cx, groundY, canopyR, trunkH) {
    const trunkX = cx - 3;
    const trunkY = groundY - trunkH;
    // Shadow
    g.fillStyle(0x000000, 0.15);
    g.fillEllipse(cx, groundY, canopyR * 1.6, 6);
    // Trunk
    g.fillStyle(0x6B4010);
    g.fillRect(trunkX, trunkY, 6, trunkH);
    g.fillStyle(0x4A2C08);
    g.fillRect(trunkX, trunkY, 2, trunkH);
    // Foliage outer
    g.fillStyle(0x2A6010);
    g.fillCircle(cx, trunkY - canopyR * 0.4, canopyR);
    // Foliage mid
    g.fillStyle(0x388018);
    g.fillCircle(cx - 3, trunkY - canopyR * 0.55, canopyR * 0.72);
    // Foliage highlight
    g.fillStyle(0x4A9A22);
    g.fillCircle(cx - 2, trunkY - canopyR * 0.65, canopyR * 0.45);
    // Dark top
    g.fillStyle(0x1A4008);
    g.fillCircle(cx, trunkY - canopyR * 0.7, canopyR * 0.3);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // PLAYER
  // ══════════════════════════════════════════════════════════════════════════

  _initPlayer() {
    this.player = {
      x: 60,
      y: GROUND_Y,
      hp: 6,
      maxHp: 6,
      speed: 85,
      facing: 1,           // 1 = right, -1 = left
      state: 'idle',       // idle / walk / attack / roll / hurt / dead
      attackTimer: 0,
      attackDuration: 280,
      attackHitActive: false,
      attackHitUsed: false,
      rollTimer: 0,
      rollDuration: 300,
      rollDx: 0,
      invTimer: 0,
      invDuration: 1000,
      hurtTimer: 0,
      hurtDuration: 200,
      _prevAttack: false,
      _prevRoll: false,
      shadowY: 0,
    };

    const p = this.player;
    p.sprite = this.add.sprite(p.x, p.y, 'ali_sheet', 'ali_idle_0');
    p.sprite.setOrigin(0.5, 1.0);
    p.sprite.setScale(0.38);
    p.sprite.play('ali_idle');

    p.sprite.on('animationcomplete', (anim) => {
      if (anim.key === 'ali_attack') {
        p.state = 'idle';
        p.attackHitActive = false;
        p.sprite.play('ali_idle');
      }
    });
  }

  _updatePlayer(delta) {
    const p    = this.player;
    const keys = this.keys;
    const dt   = delta / 1000;

    if (p.state === 'dead') return;

    // Timers
    if (p.invTimer   > 0) p.invTimer   -= delta;
    if (p.hurtTimer  > 0) p.hurtTimer  -= delta;
    if (p.attackTimer > 0) p.attackTimer -= delta;
    if (p.rollTimer  > 0) p.rollTimer  -= delta;

    // Resolve hurt
    if (p.state === 'hurt' && p.hurtTimer <= 0) {
      p.state = 'idle';
    }

    const attackPress = Phaser.Input.Keyboard.JustDown(keys.attack);
    const rollPress   = Phaser.Input.Keyboard.JustDown(keys.roll);

    // Attack input
    if (p.state === 'idle' || p.state === 'walk') {
      if (attackPress) {
        p.state = 'attack';
        p.attackTimer = p.attackDuration;
        p.attackHitActive = true;
        p.attackHitUsed = false;
        p.sprite.play('ali_attack', true);
        _playWhoosh();
        return;
      }
      // Roll input
      if (rollPress) {
        p.state = 'roll';
        p.rollTimer = p.rollDuration;
        const dx = (keys.right.isDown ? 1 : 0) - (keys.left.isDown ? 1 : 0);
        p.rollDx = dx !== 0 ? dx : p.facing;
        p.sprite.play('ali_walk', true);
        return;
      }
    }

    // Attack in progress
    if (p.state === 'attack') {
      if (p.attackTimer <= 0) {
        p.state = 'idle';
        p.attackHitActive = false;
        p.sprite.play('ali_idle', true);
      }
      return;
    }

    // Roll in progress
    if (p.state === 'roll') {
      p.x += p.rollDx * 160 * dt;
      if (p.rollTimer <= 0) {
        p.state = 'idle';
        p.sprite.play('ali_idle', true);
      }
      p.x = Phaser.Math.Clamp(p.x, 12, SCENE_W - 12);
      p.sprite.setFlipX(p.rollDx < 0);
      _syncSpritePos(p);
      return;
    }

    // Hurt state movement (knockback)
    if (p.state === 'hurt') {
      _syncSpritePos(p);
      return;
    }

    // ── Normal movement ──────────────────────────────────────────────────────
    let dx = 0, dy = 0;
    if (keys.left.isDown)  { dx -= 1; p.facing = -1; }
    if (keys.right.isDown) { dx += 1; p.facing =  1; }
    if (keys.up.isDown)    dy -= 1;
    if (keys.down.isDown)  dy += 1;

    // Normalize diagonal
    if (dx !== 0 && dy !== 0) { dx *= 0.707; dy *= 0.707; }

    if (dx !== 0 || dy !== 0) {
      p.x += dx * p.speed * dt;
      p.y += dy * p.speed * dt * 0.5; // vertical movement is foreshortened
      p.state = 'walk';
      if (!p.sprite.anims.isPlaying || p.sprite.anims.currentAnim?.key !== 'ali_walk') {
        p.sprite.play('ali_walk', true);
      }
    } else {
      p.state = 'idle';
      if (!p.sprite.anims.isPlaying || p.sprite.anims.currentAnim?.key !== 'ali_idle') {
        p.sprite.play('ali_idle', true);
      }
    }

    // Clamp to arena
    p.x = Phaser.Math.Clamp(p.x, 16, SCENE_W - 16);
    p.y = Phaser.Math.Clamp(p.y, GROUND_Y - 30, GROUND_Y + 40);

    // Flip sprite based on facing
    p.sprite.setFlipX(p.facing < 0);

    // Flash when invincible
    if (p.invTimer > 0) {
      p.sprite.setAlpha(Math.floor(p.invTimer / 100) % 2 === 0 ? 0.4 : 1.0);
    } else {
      p.sprite.setAlpha(1.0);
    }

    _syncSpritePos(p);
  }

  _playerGetHit(damage, fromX) {
    const p = this.player;
    if (p.invTimer > 0 || p.state === 'dead' || p.state === 'roll') return false;

    p.hp = Math.max(0, p.hp - damage);
    p.invTimer  = p.invDuration;
    p.hurtTimer = p.hurtDuration;
    p.state = 'hurt';

    // Knockback away from attacker
    const kbDir = p.x > fromX ? 1 : -1;
    p.x += kbDir * 18;
    p.x = Phaser.Math.Clamp(p.x, 16, SCENE_W - 16);

    // Red tint flash
    p.sprite.setTint(0xff4444);
    this.time.delayedCall(200, () => {
      if (p.sprite) p.sprite.clearTint();
    });

    this.events.emit('player-hp', p.hp, p.maxHp);
    _playThud();

    if (p.hp <= 0) {
      p.state = 'dead';
      p.sprite.play('ali_idle', true);
      p.sprite.setTint(0x880000);
      this.time.delayedCall(600, () => this._showGameOver());
    }

    return true;
  }

  _getPlayerHitbox() {
    const p = this.player;
    if (p.state !== 'attack' || !p.attackHitActive) return null;

    const reach = 42;
    const hx = p.facing > 0 ? p.x : p.x - reach;
    return { x: hx, y: p.y - 55, w: reach, h: 40 };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // OGRE BOSS
  // ══════════════════════════════════════════════════════════════════════════

  _initOgre() {
    this.ogre = {
      x: 270,
      y: GROUND_Y - 2,
      hp: 20,
      maxHp: 20,
      speed: 36,
      facing: -1,           // starts facing left (toward player)
      state: 'idle',        // idle / walk / attack / hurt / dead
      attackTimer: 0,
      attackDuration: 700,
      attackCooldown: 0,
      attackCooldownMax: 1800,
      hurtTimer: 0,
      hurtDuration: 320,
      aiTimer: 0,
      aiDecideInterval: 800,
    };

    const o = this.ogre;
    o.sprite = this.add.sprite(o.x, o.y, 'ogre_sheet', 'ogre_walk_0');
    o.sprite.setOrigin(0.5, 1.0);
    o.sprite.setScale(0.52);
    o.sprite.play('ogre_idle');

    o.sprite.on('animationcomplete', (anim) => {
      if (anim.key === 'ogre_attack') {
        o.state = 'idle';
        o.attackCooldown = o.attackCooldownMax;
        o.sprite.play('ogre_idle');
      }
      if (anim.key === 'ogre_hurt') {
        o.state = 'idle';
        o.sprite.play('ogre_idle');
      }
    });
  }

  _updateOgre(delta) {
    const o = this.ogre;
    const p = this.player;
    const dt = delta / 1000;

    if (o.state === 'dead') return;

    if (o.attackCooldown > 0) o.attackCooldown -= delta;
    if (o.hurtTimer > 0)      o.hurtTimer -= delta;
    if (o.aiTimer > 0)        o.aiTimer   -= delta;

    // Resolve hurt
    if (o.state === 'hurt' && o.hurtTimer <= 0) {
      o.state = 'idle';
      o.sprite.play('ogre_idle');
    }

    if (o.state === 'attack' || o.state === 'hurt') {
      _syncSpritePos(o);
      return;
    }

    const dist = Math.abs(p.x - o.x);

    // Attack range check
    const attackRange = 70;
    if (dist < attackRange && o.attackCooldown <= 0 && p.state !== 'dead') {
      o.state = 'attack';
      o.attackTimer = o.attackDuration;
      o.sprite.play('ogre_attack', true);

      // Screen shake for ogre attack
      this.cameras.main.shake(180, 0.005);
      _playThud();

      // Check hit on player slightly after attack starts
      this.time.delayedCall(280, () => {
        if (o.state !== 'dead' && p.state !== 'dead') {
          const currentDist = Math.abs(p.x - o.x);
          if (currentDist < attackRange + 20) {
            this._playerGetHit(1, o.x);
          }
        }
      });

      _syncSpritePos(o);
      return;
    }

    // Walk toward player
    if (p.state !== 'dead' && dist > 30) {
      const dir = p.x > o.x ? 1 : -1;
      o.x += dir * o.speed * dt;
      o.facing = dir;
      if (!o.sprite.anims.isPlaying || o.sprite.anims.currentAnim?.key !== 'ogre_walk') {
        o.sprite.play('ogre_walk', true);
      }
    } else {
      if (!o.sprite.anims.isPlaying || o.sprite.anims.currentAnim?.key === 'ogre_walk') {
        o.sprite.play('ogre_idle', true);
      }
    }

    o.x = Phaser.Math.Clamp(o.x, 20, SCENE_W - 20);
    o.sprite.setFlipX(o.facing > 0);
    _syncSpritePos(o);
  }

  _ogreGetHit() {
    const o = this.ogre;
    if (o.state === 'dead') return false;

    o.hp = Math.max(0, o.hp - 1);

    // White flash stagger
    o.sprite.setTint(0xffffff);
    this.time.delayedCall(120, () => {
      if (o.sprite) o.sprite.clearTint();
    });

    if (o.hp <= 0) {
      o.state = 'dead';
      o.sprite.play('ogre_hurt', true);
      o.sprite.setTint(0x884400);
      this.cameras.main.shake(350, 0.012);
      this.events.emit('ogre-hp', 0, o.maxHp);
      this.time.delayedCall(900, () => this._showVictory());
      return true;
    }

    // Stagger
    o.state = 'hurt';
    o.hurtTimer = o.hurtDuration;
    o.attackCooldown = Math.max(o.attackCooldown, 600);
    o.sprite.play('ogre_hurt', true);

    this.events.emit('ogre-hp', o.hp, o.maxHp);
    return true;
  }

  _getOgreHitbox() {
    const o = this.ogre;
    if (o.state !== 'attack') return null;
    const reach = 65;
    const hx = o.facing < 0 ? o.x - reach : o.x;
    return { x: hx, y: o.y - 80, w: reach, h: 55 };
  }

  // ══════════════════════════════════════════════════════════════════════════
  // SOLDIERS
  // ══════════════════════════════════════════════════════════════════════════

  _initSoldiers() {
    this.soldiers = [
      this._makeSoldier(-20, GROUND_Y, 1,  800),
      this._makeSoldier(-50, GROUND_Y, 1, 2200),
    ];
  }

  _makeSoldier(x, y, dir, spawnDelay) {
    return {
      x,
      y,
      hp: 3,
      maxHp: 3,
      speed: 50,
      facing: dir,
      state: 'spawning',    // spawning / walk / attack / hurt / dead
      spawnTimer: spawnDelay,
      attackTimer: 0,
      attackDuration: 400,
      attackCooldown: 0,
      attackCooldownMax: 1400,
      hurtTimer: 0,
      hurtDuration: 200,
      invTimer: 0,
      walkFrame: 0,
      walkTimer: 0,
    };
  }

  _updateSoldiers(delta) {
    for (const s of this.soldiers) {
      this._updateSoldier(s, delta);
    }
  }

  _updateSoldier(s, delta) {
    const p  = this.player;
    const dt = delta / 1000;

    if (s.state === 'dead') return;

    // Spawn delay
    if (s.state === 'spawning') {
      s.spawnTimer -= delta;
      if (s.spawnTimer <= 0) {
        s.state = 'walk';
        s.x = -20;
      }
      return;
    }

    if (s.attackCooldown > 0) s.attackCooldown -= delta;
    if (s.hurtTimer > 0)      s.hurtTimer -= delta;
    if (s.invTimer > 0)       s.invTimer   -= delta;

    if (s.state === 'hurt' && s.hurtTimer <= 0) s.state = 'walk';
    if (s.state === 'attack') {
      s.attackTimer -= delta;
      if (s.attackTimer <= 0) {
        s.state = 'walk';
        s.attackCooldown = s.attackCooldownMax;
      }
      return;
    }

    const dist = Math.abs(p.x - s.x);

    // Attack check
    if (dist < 22 && s.attackCooldown <= 0 && p.state !== 'dead') {
      s.state = 'attack';
      s.attackTimer = s.attackDuration;
      // Check hit slightly after swing starts
      this.time.delayedCall(180, () => {
        if (s.state !== 'dead' && p.state !== 'dead') {
          const cd = Math.abs(p.x - s.x);
          if (cd < 28) this._playerGetHit(1, s.x);
        }
      });
      return;
    }

    // Chase player
    if (p.state !== 'dead') {
      const dir = p.x > s.x ? 1 : -1;
      s.facing = dir;
      s.x += dir * s.speed * dt;
      // Walk animation tick
      s.walkTimer += delta;
      if (s.walkTimer > 180) { s.walkTimer = 0; s.walkFrame = (s.walkFrame + 1) % 4; }
    }

    s.x = Phaser.Math.Clamp(s.x, -10, SCENE_W + 10);
    s.y = GROUND_Y;
  }

  _soldierGetHit(s) {
    if (s.state === 'dead' || s.invTimer > 0) return false;

    s.hp--;
    s.invTimer = 400;
    s.hurtTimer = s.hurtDuration;
    s.state = 'hurt';

    if (s.hp <= 0) {
      s.state = 'dead';
    }
    return true;
  }

  _drawSoldiers() {
    const g = this.soldierGfx;
    g.clear();

    for (const s of this.soldiers) {
      if (s.state === 'spawning' || s.state === 'dead') continue;

      const { x, y, facing, state, walkFrame, hp, invTimer } = s;

      // Depth sort relative to other entities — draw behind ogre if further back
      // (Handled by draw order; soldiers drawn before player/ogre sprites)

      const alpha = (state === 'hurt' && Math.floor(invTimer / 80) % 2 === 0) ? 0.4 : 1.0;
      g.setAlpha(alpha);

      // Shadow
      g.fillStyle(0x000000, 0.2);
      g.fillEllipse(x, y, 18, 5);

      // Body bob based on walk frame
      const bob = (state === 'walk') ? (walkFrame % 2 === 0 ? 0 : -1) : 0;
      const bY = y - bob;

      // Legs
      g.fillStyle(0x2244AA);
      if (state === 'walk') {
        const legSway = (walkFrame % 4 < 2) ? 2 : -2;
        g.fillRect(x - 4, bY - 10, 3, 10);    // left leg
        g.fillRect(x + 1,  bY - 10 + legSway, 3, 10); // right leg
      } else {
        g.fillRect(x - 4, bY - 10, 3, 10);
        g.fillRect(x + 1,  bY - 10, 3, 10);
      }
      // Feet
      g.fillStyle(0x442200);
      g.fillRect(x - 5 + (facing > 0 ? 0 : 1), bY - 1, 5, 2);
      g.fillRect(x,      bY - 1, 5, 2);

      // Torso — blue armor
      g.fillStyle(0x2255CC);
      g.fillRect(x - 5, bY - 20, 10, 10);

      // Armor highlight
      g.fillStyle(0x4488EE);
      g.fillRect(x - 4, bY - 19, 3, 4);

      // Shoulder pads
      g.fillStyle(0x1133AA);
      g.fillRect(x - 7, bY - 20, 3, 5);
      g.fillRect(x + 4,  bY - 20, 3, 5);

      // Sword arm
      if (state === 'attack') {
        const swingOffset = facing > 0 ? 12 : -12;
        g.fillStyle(0xCCCCCC);
        g.fillRect(x + (facing > 0 ? 5 : -14), bY - 22, 2, 12); // blade
        g.fillStyle(0x888800);
        g.fillRect(x + (facing > 0 ? 3 : -10), bY - 24, 6, 3);  // guard
      } else {
        // Sword at side
        g.fillStyle(0xCCCCCC);
        const sOff = facing > 0 ? 6 : -7;
        g.fillRect(x + sOff, bY - 22, 2, 10);
        g.fillStyle(0x888800);
        g.fillRect(x + sOff - 2, bY - 24, 6, 3);
      }

      // Helmet
      g.fillStyle(0x1133AA);
      g.fillRect(x - 5, bY - 29, 10, 9);
      // Visor
      g.fillStyle(0x000000, 0.6);
      g.fillRect(x - 4, bY - 26, 8, 4);
      // Helmet crest
      g.fillStyle(0xCC2222);
      g.fillRect(x - 2, bY - 33, 4, 5);

      // HP pip dots above head
      for (let hi = 0; hi < s.maxHp; hi++) {
        g.fillStyle(hi < hp ? 0x44FF44 : 0x224422);
        g.fillRect(x - 4 + hi * 4, bY - 38, 3, 3);
      }
    }

    g.setAlpha(1.0);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // HIT DETECTION
  // ══════════════════════════════════════════════════════════════════════════

  _checkHits() {
    const playerHitbox = this._getPlayerHitbox();
    const p = this.player;

    if (playerHitbox && !p.attackHitUsed) {
      // Player hits Ogre
      const o = this.ogre;
      if (o.state !== 'dead') {
        const oBox = {
          x: o.x - 32, y: o.y - 90, w: 64, h: 90,
        };
        if (_rectOverlap(playerHitbox, oBox)) {
          if (this._ogreGetHit()) {
            p.attackHitUsed = true;
            this._spawnHitFx(o.x, o.y - 60, 0xFFFFAA, 8);
          }
        }
      }

      // Player hits soldiers
      for (const s of this.soldiers) {
        if (s.state === 'dead' || s.state === 'spawning') continue;
        const sBox = { x: s.x - 8, y: s.y - 32, w: 16, h: 32 };
        if (_rectOverlap(playerHitbox, sBox)) {
          if (this._soldierGetHit(s)) {
            p.attackHitUsed = true;
            this._spawnHitFx(s.x, s.y - 20, 0xFFFF44, 5);
          }
        }
      }
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // HIT EFFECTS
  // ══════════════════════════════════════════════════════════════════════════

  _spawnHitFx(x, y, color, size) {
    this.hitFx.push({
      x, y, color, size,
      timer: 280, maxTimer: 280,
      alpha: 1,
      angle: Math.random() * Math.PI * 2,
    });
    _playWhoosh();
  }

  _updateHitFx(delta) {
    for (let i = this.hitFx.length - 1; i >= 0; i--) {
      const fx = this.hitFx[i];
      fx.timer -= delta;
      fx.y     -= 0.025 * delta;
      fx.alpha  = Math.max(0, fx.timer / fx.maxTimer);
      if (fx.timer <= 0) this.hitFx.splice(i, 1);
    }
  }

  _drawHitFx() {
    const g = this.fxGfx;
    g.clear();
    for (const fx of this.hitFx) {
      g.fillStyle(fx.color, fx.alpha);
      g.fillCircle(fx.x, fx.y, fx.size * fx.alpha);
      for (let s = 0; s < 5; s++) {
        const ang = fx.angle + (s / 5) * Math.PI * 2;
        const len = fx.size * 2.2 * fx.alpha;
        const sx  = fx.x + Math.cos(ang) * len * 0.25;
        const sy  = fx.y + Math.sin(ang) * len * 0.25;
        const ex  = fx.x + Math.cos(ang) * len;
        const ey  = fx.y + Math.sin(ang) * len;
        g.lineStyle(1, fx.color, fx.alpha);
        g.lineBetween(sx, sy, ex, ey);
      }
    }
  }

  // ══════════════════════════════════════════════════════════════════════════
  // DEPTH SORTING  (sprites on Y axis)
  // ══════════════════════════════════════════════════════════════════════════

  _depthSort() {
    const p = this.player;
    const o = this.ogre;

    // Set depth by Y position so lower = drawn on top
    p.sprite.setDepth(p.y);
    o.sprite.setDepth(o.y);
    // soldiers are drawn graphics layer; force it above background
    this.soldierGfx.setDepth(150);
    this.fxGfx.setDepth(200);
  }

  // ══════════════════════════════════════════════════════════════════════════
  // GAME STATE
  // ══════════════════════════════════════════════════════════════════════════

  _showVictory() {
    if (this._victory) return;
    this._victory = true;
    this.events.emit('victory');
  }

  _showGameOver() {
    if (this._gameOver) return;
    this._gameOver = true;
    this.events.emit('gameover');
  }

  // ══════════════════════════════════════════════════════════════════════════
  // MAIN UPDATE
  // ══════════════════════════════════════════════════════════════════════════

  update(time, delta) {
    if (this._gameOver || this._victory) return;

    this._updatePlayer(delta);
    this._updateOgre(delta);
    this._updateSoldiers(delta);
    this._checkHits();
    this._updateHitFx(delta);
    this._drawSoldiers();
    this._drawHitFx();
    this._depthSort();
  }
}

// ── Module-level helpers ─────────────────────────────────────────────────────

function _syncSpritePos(entity) {
  entity.sprite.setPosition(entity.x, entity.y);
}

function _rectOverlap(a, b) {
  return !(
    a.x + a.w < b.x ||
    b.x + b.w < a.x ||
    a.y + a.h < b.y ||
    b.y + b.h < a.y
  );
}

function _playWhoosh() {
  try {
    if (window._audioCtx && window._whooshBuffer) {
      const src = window._audioCtx.createBufferSource();
      src.buffer = window._whooshBuffer;
      src.connect(window._audioCtx.destination);
      src.start();
    }
  } catch (e) {}
}

function _playThud() {
  try {
    if (window._audioCtx && window._thudBuffer) {
      const src = window._audioCtx.createBufferSource();
      src.buffer = window._thudBuffer;
      src.connect(window._audioCtx.destination);
      src.start();
    }
  } catch (e) {}
}
