// ROM-accurate constants
const FPS            = 60;
const PLAYER_SPEED   = 3;    // px/frame
const DIAG_MULT      = 0.707;
const ATK_FRAMES     = 12;   // frames attack hitbox is active
const ROLL_SPEED     = 6;    // px/frame
const ROLL_FRAMES    = 16;
const ROLL_IFRAMES   = 14;   // invincibility during roll
const PLAYER_IFRAMES = 60;   // invincibility after being hit
const OGRE_SPEED     = 1;    // px/frame
const OGRE_ATK_RANGE = 48;
const OGRE_ATK_CD    = 90;   // frames between ogre attacks
const GROUND_Y       = 162;  // Y where characters stand
const BOUNDS_L       = 12;
const BOUNDS_R       = 308;
const BOUNDS_T       = 140;
const BOUNDS_B       = 218;
const W = 320, H = 224;

export default class OgreLevelScene extends Phaser.Scene {
  constructor() {
    super({ key: 'OgreLevelScene' });
  }

  create() {
    this.scene.launch('OgreUIScene');

    this._buildBackground();
    this._setupInput();
    this._initPlayer();
    this._initOgre();
    this._initSoldiers();

    // Hit FX and soldier drawing layer
    this.soldierGfx = this.add.graphics().setDepth(45);
    this.fxGfx      = this.add.graphics().setDepth(100);

    this.hitFx   = [];
    this.dmgNums = [];

    this._gameOver = false;
    this._victory  = false;

    // Emit initial HP values once UI scene is ready
    this.time.delayedCall(80, () => {
      this.events.emit('player-hp', this.player.hp, this.player.maxHp);
      this.events.emit('ogre-hp',   this.ogre.hp,   this.ogre.maxHp);
    });
  }

  // ── BACKGROUND ──────────────────────────────────────────────────────────────

  _buildBackground() {
    const rt = this.add.renderTexture(0, 0, W, H).setDepth(0);
    const g  = this.make.graphics({ add: false });

    // Sky gradient (fill two bands)
    g.fillStyle(0x5AB8DC);
    g.fillRect(0, 0, W, GROUND_Y);
    g.fillStyle(0x74C8E8, 0.5);
    g.fillRect(0, 0, W, Math.floor(GROUND_Y / 2));

    // Horizon haze
    g.fillStyle(0x9AD8EE, 0.35);
    g.fillRect(0, GROUND_Y - 14, W, 14);

    // Far hills
    g.fillStyle(0x70A830, 0.5);
    g.fillRect(0, GROUND_Y - 20, W, 20);
    // Hill bumps
    g.fillStyle(0x80B838, 0.6);
    for (const [hx, hr] of [[30,14],[90,10],[150,16],[220,11],[280,13]]) {
      g.fillEllipse(hx, GROUND_Y - 18, hr * 2, 18);
    }

    // ── Left tree cluster ────────────────────────────────────────────────────
    this._drawTree(g,  12, GROUND_Y, 22, 42);
    this._drawTree(g,  36, GROUND_Y, 15, 30);
    this._drawTree(g,   2, GROUND_Y, 10, 20);

    // ── Right tree cluster ───────────────────────────────────────────────────
    this._drawTree(g, 300, GROUND_Y, 20, 38);
    this._drawTree(g, 316, GROUND_Y, 13, 26);
    this._drawTree(g, 308, GROUND_Y,  8, 16);

    // ── Thatched hut (right-center background) ───────────────────────────────
    const hx = 192, hy = GROUND_Y - 58, hw = 90, hh = 58;

    // Shadow
    g.fillStyle(0x000000, 0.18);
    g.fillRect(hx + 5, hy + 5, hw, hh);

    // Bamboo wall
    g.fillStyle(0xC49055);
    g.fillRect(hx, hy, hw, hh);
    // Vertical bamboo stripes
    for (let bx = hx; bx < hx + hw; bx += 9) {
      g.fillStyle(0xA87038);
      g.fillRect(bx, hy, 1, hh);
      g.fillStyle(0xD4A870);
      g.fillRect(bx + 1, hy, 1, hh);
    }
    // Base shadow
    g.fillStyle(0x8A5C28);
    g.fillRect(hx, hy + hh - 5, hw, 5);

    // Door
    g.fillStyle(0x221008);
    g.fillRect(hx + 36, hy + 30, 18, hh - 30);
    // Door frame
    g.fillStyle(0x7A4C24);
    g.fillRect(hx + 34, hy + 28, 2, hh - 28);
    g.fillRect(hx + 54, hy + 28, 2, hh - 28);

    // Window
    g.fillStyle(0x221008);
    g.fillRect(hx + 10, hy + 16, 16, 14);
    g.fillStyle(0x4A3010);
    g.fillRect(hx + 11, hy + 17, 7, 5);
    g.fillRect(hx + 18, hy + 22, 6, 5);

    // Thatched roof
    const rBase = hy + 10;
    const rTip  = rBase - 38;
    const rMid  = hx + hw / 2;

    g.fillStyle(0xD0A830);
    g.fillTriangle(hx - 10, rBase, hx + hw + 10, rBase, rMid, rTip);
    // Thatch layer lines
    for (let tl = 1; tl < 6; tl++) {
      const frac = tl / 6;
      const ly1 = rBase - frac * (rBase - rTip);
      const lx1 = hx - 10 + frac * (rMid - (hx - 10));
      const lx2 = hx + hw + 10 - frac * ((hx + hw + 10) - rMid);
      g.fillStyle(0xB89020, 0.7);
      g.fillRect(lx1, ly1 - 1, lx2 - lx1, 2);
    }
    // Roof highlight
    g.fillStyle(0xF0CC50, 0.4);
    g.fillTriangle(rMid - 5, rBase - 22, rMid + 5, rBase - 22, rMid, rTip);
    // Ridge cap
    g.fillStyle(0x886010);
    g.fillRect(rMid - 3, rTip - 4, 6, 6);
    // Eave shadow
    g.fillStyle(0x000000, 0.15);
    g.fillRect(hx - 10, rBase, hw + 20, 4);

    // ── Wooden fence (mid-left) ──────────────────────────────────────────────
    const fy = GROUND_Y - 16;
    // Rails
    g.fillStyle(0x9A7040);
    g.fillRect(60, fy + 4, 118, 3);
    g.fillRect(60, fy + 9, 118, 3);
    // Posts
    for (let fx = 60; fx <= 178; fx += 20) {
      g.fillStyle(0x7A5020);
      g.fillRect(fx - 2, fy - 3, 5, 20);
      g.fillStyle(0xBC8A50);
      g.fillRect(fx - 1, fy - 3, 1, 20);
    }

    // ── Ground ───────────────────────────────────────────────────────────────
    // Main sandy layer
    g.fillStyle(0xC4A060);
    g.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    // Darker mid
    g.fillStyle(0xAE8E50);
    g.fillRect(0, GROUND_Y + 22, W, H - GROUND_Y - 22);
    // Darkest bottom
    g.fillStyle(0x9A7A40);
    g.fillRect(0, GROUND_Y + 44, W, H - GROUND_Y - 44);

    // Horizontal texture lines
    g.fillStyle(0xB89858, 0.4);
    for (let ty = GROUND_Y + 4; ty < H; ty += 9) {
      g.fillRect(0, ty, W, 1);
    }

    // Ground edge (where sky meets dirt)
    g.fillStyle(0x8A6830);
    g.fillRect(0, GROUND_Y, W, 3);
    g.fillStyle(0x6A4E1A);
    g.fillRect(0, GROUND_Y, W, 1);

    // Grass tufts along edge
    g.fillStyle(0x52941A);
    for (const tx of [6, 24, 68, 108, 148, 196, 238, 275, 306]) {
      g.fillRect(tx,     GROUND_Y - 5, 1, 5);
      g.fillRect(tx + 2, GROUND_Y - 7, 1, 7);
      g.fillRect(tx + 4, GROUND_Y - 4, 1, 4);
    }

    // Pebbles / dirt marks
    g.fillStyle(0x9A7040);
    for (const [mx, my] of [
      [18,172],[52,181],[88,175],[130,190],[165,178],
      [200,185],[248,173],[290,183],[38,198],[84,203],
      [144,199],[202,204],[264,197],[34,212],[98,217],
      [176,214],[258,210],
    ]) {
      g.fillRect(mx, my, 3, 1);
      g.fillRect(mx + 1, my + 1, 2, 1);
    }

    // Larger stones
    g.fillStyle(0x907858);
    for (const [sx, sy] of [[58,187],[142,194],[228,190],[76,207],[193,212]]) {
      g.fillEllipse(sx, sy, 8, 4);
    }

    rt.draw(g, 0, 0);
    g.destroy();
  }

  _drawTree(g, cx, groundY, radius, height) {
    // Trunk
    const trunkW = Math.max(3, Math.floor(radius * 0.35));
    g.fillStyle(0x6B4020);
    g.fillRect(cx - Math.floor(trunkW / 2), groundY - Math.floor(height * 0.25), trunkW, Math.floor(height * 0.25));
    // Shadow circle
    g.fillStyle(0x285A08, 0.4);
    g.fillCircle(cx + 2, groundY - height * 0.5, radius * 0.85);
    // Main canopy
    g.fillStyle(0x3A7A1A);
    g.fillCircle(cx, groundY - height * 0.55, radius);
    // Highlight
    g.fillStyle(0x4A9A2A, 0.7);
    g.fillCircle(cx - Math.floor(radius * 0.25), groundY - height * 0.65, Math.floor(radius * 0.6));
    // Top highlight
    g.fillStyle(0x5AB030, 0.4);
    g.fillCircle(cx - Math.floor(radius * 0.15), groundY - height * 0.75, Math.floor(radius * 0.35));
  }

  // ── INPUT ────────────────────────────────────────────────────────────────────

  _setupInput() {
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.keys = {
      left:    this.input.keyboard.addKey(K.A),
      right:   this.input.keyboard.addKey(K.D),
      up:      this.input.keyboard.addKey(K.W),
      down:    this.input.keyboard.addKey(K.S),
      left2:   this.input.keyboard.addKey(K.LEFT),
      right2:  this.input.keyboard.addKey(K.RIGHT),
      up2:     this.input.keyboard.addKey(K.UP),
      down2:   this.input.keyboard.addKey(K.DOWN),
      attack:  this.input.keyboard.addKey(K.J),
      attack2: this.input.keyboard.addKey(K.Z),
      roll:    this.input.keyboard.addKey(K.K),
      roll2:   this.input.keyboard.addKey(K.X),
    };
    this._prevAttack = false;
    this._prevRoll   = false;
  }

  // ── PLAYER ───────────────────────────────────────────────────────────────────

  _initPlayer() {
    this.player = {
      x: 70, y: GROUND_Y,
      hp: 6, maxHp: 6,
      state: 'idle',  // idle | walk | attack | roll | hurt | dead
      facing: 1,       // 1=right, -1=left
      atkTimer: 0,
      rollTimer: 0,
      iTimer: 0,       // general invincibility timer
      hurtTimer: 0,
      rollDx: 0, rollDy: 0,
      atkHitbox: null, // null or {x,y,w,h} in world coords
      hitEnemies: new Set(),
    };

    this.aliSprite = this.add.sprite(this.player.x, this.player.y, 'ali_sheet')
      .setOrigin(0.5, 1.0)
      .setScale(0.42)
      .setDepth(50)
      .play('ali_idle');

    this.aliShadow = this.add.ellipse(this.player.x, this.player.y + 2, 26, 7, 0x000000, 0.25)
      .setDepth(49);

    // Return to idle when attack animation ends
    this.aliSprite.on('animationcomplete', (anim) => {
      if (anim.key === 'ali_attack') {
        if (this.player.state === 'attack') {
          this.player.state = 'idle';
          this.player.atkTimer = 0;
          this.player.atkHitbox = null;
          this.aliSprite.play('ali_idle');
        }
      }
    });
  }

  // ── OGRE ─────────────────────────────────────────────────────────────────────

  _initOgre() {
    this.ogre = {
      x: 265, y: GROUND_Y,
      hp: 20, maxHp: 20,
      state: 'walk',  // idle | walk | attack | hurt | dead
      facing: -1,      // starts facing left toward player
      atkTimer: 0,
      atkCd: 0,
      hurtTimer: 0,
      dying: false,
      dyingTimer: 0,
    };

    this.ogreSprite = this.add.sprite(this.ogre.x, this.ogre.y, 'ogre_sheet')
      .setOrigin(0.5, 1.0)
      .setScale(0.50)
      .setDepth(51)
      .play('ogre_walk');

    this.ogreShadow = this.add.ellipse(this.ogre.x, this.ogre.y + 2, 44, 11, 0x000000, 0.25)
      .setDepth(49);

    // When ogre attack animation ends, transition back to idle
    this.ogreSprite.on('animationcomplete', (anim) => {
      if (anim.key === 'ogre_attack' && this.ogre.state === 'attack') {
        this.ogre.state = 'idle';
        this.ogre.atkCd = OGRE_ATK_CD;
        this.ogreSprite.play('ogre_idle');
      }
    });
  }

  // ── SOLDIERS ──────────────────────────────────────────────────────────────────

  _initSoldiers() {
    this.soldiers = [];

    const spawnSoldier = (startX, delay) => {
      this.time.delayedCall(delay, () => {
        if (this._gameOver || this._victory) return;
        this.soldiers.push({
          x: startX, y: GROUND_Y,
          hp: 3, maxHp: 3,
          state: 'walk',
          facing: 1,
          atkTimer: 0,
          atkCd: 0,
          hurtTimer: 0,
          alpha: 1,
          dying: false,
          dyingTimer: 0,
          walkPhase: Math.random() * Math.PI * 2,
        });
      });
    };

    spawnSoldier(-20,  800);
    spawnSoldier(-40, 2400);
  }

  // ── UPDATE LOOP ───────────────────────────────────────────────────────────────

  update(time, delta) {
    if (this._gameOver || this._victory) return;
    const dt = delta / (1000 / FPS); // frame-delta at 60fps = 1.0

    this._updatePlayer(dt);
    this._updateOgre(dt);
    this._updateSoldiers(dt, time);
    this._updateFx(dt);
    this._updateDmgNums(dt);
    this._doDepthSort();
  }

  // ── PLAYER UPDATE ─────────────────────────────────────────────────────────────

  _updatePlayer(dt) {
    const p = this.player;
    const k = this.keys;
    if (p.state === 'dead') return;

    // Tick timers
    if (p.atkTimer  > 0) p.atkTimer  -= dt;
    if (p.rollTimer > 0) p.rollTimer -= dt;
    if (p.iTimer    > 0) p.iTimer    -= dt;
    if (p.hurtTimer > 0) p.hurtTimer -= dt;

    const atkDown  = k.attack.isDown  || k.attack2.isDown;
    const rollDown = k.roll.isDown    || k.roll2.isDown;
    const goLeft   = k.left.isDown   || k.left2.isDown;
    const goRight  = k.right.isDown  || k.right2.isDown;
    const goUp     = k.up.isDown     || k.up2.isDown;
    const goDown   = k.down.isDown   || k.down2.isDown;

    // Hurt takes priority — can't act while staggered
    if (p.hurtTimer > 0) {
      p.state = 'hurt';

    } else if (p.rollTimer > 0) {
      // Rolling
      p.state = 'roll';
      p.x = Phaser.Math.Clamp(p.x + p.rollDx * ROLL_SPEED * dt, BOUNDS_L, BOUNDS_R);
      p.y = Phaser.Math.Clamp(p.y + p.rollDy * ROLL_SPEED * dt, BOUNDS_T, BOUNDS_B);

    } else if (p.atkTimer > 0) {
      // Mid-attack
      p.state = 'attack';
      // Hitbox active during first half of swing
      if (p.atkTimer > ATK_FRAMES * 0.5) {
        const ox = p.facing === 1 ? 31 : -(31 + 20);
        p.atkHitbox = { x: p.x + ox, y: p.y - 56, w: 20, h: 44 };
      } else {
        p.atkHitbox = null;
      }

    } else {
      // Free to accept new input
      p.atkHitbox = null;

      if (atkDown && !this._prevAttack) {
        // Start attack
        p.state    = 'attack';
        p.atkTimer = ATK_FRAMES;
        p.hitEnemies.clear();
        this.aliSprite.play('ali_attack');
        this._playSound('whoosh');

      } else if (rollDown && !this._prevRoll) {
        // Start roll in movement direction (default: forward)
        let dx = goRight ? 1 : goLeft ? -1 : p.facing;
        let dy = goDown ? 0.5 : goUp ? -0.5 : 0;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        p.rollDx = dx / len;
        p.rollDy = dy / len;
        p.rollTimer = ROLL_FRAMES;
        p.iTimer    = Math.max(p.iTimer, ROLL_IFRAMES);
        p.state     = 'roll';

      } else {
        // Normal movement
        let dx = 0, dy = 0;
        if (goLeft)  dx -= PLAYER_SPEED;
        if (goRight) dx += PLAYER_SPEED;
        if (goUp)    dy -= PLAYER_SPEED;
        if (goDown)  dy += PLAYER_SPEED;
        if (dx !== 0 && dy !== 0) { dx *= DIAG_MULT; dy *= DIAG_MULT; }

        p.x = Phaser.Math.Clamp(p.x + dx * dt, BOUNDS_L, BOUNDS_R);
        p.y = Phaser.Math.Clamp(p.y + dy * dt, BOUNDS_T, BOUNDS_B);

        if (dx !== 0) p.facing = dx > 0 ? 1 : -1;
        p.state = (dx !== 0 || dy !== 0) ? 'walk' : 'idle';
      }
    }

    this._prevAttack = atkDown;
    this._prevRoll   = rollDown;

    // Check hits while hitbox is live
    if (p.atkHitbox) {
      this._checkPlayerHits();
    }

    this._syncAliSprite();
  }

  _syncAliSprite() {
    const p  = this.player;
    const sp = this.aliSprite;

    sp.setPosition(p.x, p.y);
    sp.setFlipX(p.facing === -1);

    // Animation selection
    const cur = sp.anims.currentAnim?.key;
    if (p.state === 'attack') {
      if (cur !== 'ali_attack') sp.play('ali_attack');
    } else if (p.state === 'walk' || p.state === 'roll') {
      if (cur !== 'ali_walk') sp.play('ali_walk');
    } else {
      if (cur !== 'ali_idle') sp.play('ali_idle');
    }

    // Invincibility flicker (alternate every 4 frames)
    const flicker = p.iTimer > 0 && Math.floor(p.iTimer / 4) % 2 === 1;
    sp.setVisible(!flicker);

    // Hurt tint
    if (p.hurtTimer > 0) {
      sp.setTint(0xFF4444);
    } else {
      sp.clearTint();
    }

    // Shadow follows sprite
    this.aliShadow.setPosition(p.x, p.y + 2);
    this.aliShadow.setVisible(!flicker);
  }

  _checkPlayerHits() {
    const p  = this.player;
    const hb = p.atkHitbox;

    // Hit ogre
    if (!p.hitEnemies.has('ogre') && this.ogre.state !== 'dead' && !this.ogre.dying) {
      const o    = this.ogre;
      const oBox = { x: o.x - 32, y: o.y - 110, w: 64, h: 110 };
      if (this._aabb(hb, oBox)) {
        p.hitEnemies.add('ogre');
        this._damageOgre(1);
        this._spawnHitFx(o.x, o.y - 60);
        this._playSound('thud');
      }
    }

    // Hit soldiers
    for (let i = 0; i < this.soldiers.length; i++) {
      const s   = this.soldiers[i];
      const key = 'sol_' + i;
      if (s.state === 'dead' || p.hitEnemies.has(key)) continue;
      const sBox = { x: s.x - 11, y: s.y - 40, w: 22, h: 40 };
      if (this._aabb(hb, sBox)) {
        p.hitEnemies.add(key);
        s.hp--;
        s.hurtTimer = 12;
        this._spawnHitFx(s.x, s.y - 20);
        this._playSound('thud');
        if (s.hp <= 0) {
          s.state      = 'dead';
          s.dying      = true;
          s.dyingTimer = 30;
          this._spawnDmgNum(s.x, s.y - 48, 'KO!', 0xFF8888);
        } else {
          this._spawnDmgNum(s.x, s.y - 40, '-1', 0xFFCC44);
        }
      }
    }
  }

  // ── OGRE UPDATE ───────────────────────────────────────────────────────────────

  _updateOgre(dt) {
    const o = this.ogre;
    const p = this.player;

    // Handle death fade
    if (o.dying) {
      o.dyingTimer -= dt;
      const a = Math.max(0, o.dyingTimer / 60);
      this.ogreSprite.setAlpha(a);
      this.ogreShadow.setAlpha(a * 0.25);
      if (o.dyingTimer <= 0) {
        o.state = 'dead';
        this.ogreSprite.setVisible(false);
        this.ogreShadow.setVisible(false);
        this._checkVictory();
      }
      return;
    }

    if (o.state === 'dead') return;

    // Tick timers
    if (o.hurtTimer > 0) o.hurtTimer -= dt;
    if (o.atkCd    > 0) o.atkCd    -= dt;

    if (o.state === 'attack') {
      // Animation drives attack; check hit window at frame 3 (the swing frame)
      const frameIdx = this.ogreSprite.anims.currentFrame?.index ?? 0;
      if (frameIdx >= 3) {
        // Active hit window
        const atkBox = {
          x: o.facing === 1 ? o.x + 8 : o.x - 68,
          y: o.y - 90,
          w: 60, h: 90,
        };
        if (p.state !== 'dead' && p.iTimer <= 0) {
          const pBox = { x: p.x - 14, y: p.y - 64, w: 28, h: 64 };
          if (this._aabb(atkBox, pBox)) {
            this._damagePlayer(1);
          }
        }
      }
      // animationcomplete callback handles transition back to idle
      return;
    }

    if (o.hurtTimer > 0) {
      // Staggered — stand still
      if (o.state !== 'hurt') {
        o.state = 'hurt';
        this.ogreSprite.play('ogre_idle');
      }
      this._syncOgreSprite();
      return;
    }

    const dx   = p.x - o.x;
    const dist = Math.abs(dx);

    if (o.atkCd <= 0 && dist < OGRE_ATK_RANGE && p.state !== 'dead') {
      // Begin attack
      o.state  = 'attack';
      o.facing = dx >= 0 ? 1 : -1;
      this.ogreSprite.play('ogre_attack');
      this.cameras.main.shake(200, 0.005);

    } else if (dist > 20 && p.state !== 'dead') {
      // Walk toward player
      const dir = dx >= 0 ? 1 : -1;
      o.facing = dir;
      o.x = Phaser.Math.Clamp(o.x + dir * OGRE_SPEED * dt, BOUNDS_L, BOUNDS_R);
      if (o.state !== 'walk') {
        o.state = 'walk';
        this.ogreSprite.play('ogre_walk');
      }

    } else {
      // Stand idle
      if (o.state !== 'idle') {
        o.state = 'idle';
        this.ogreSprite.play('ogre_idle');
      }
    }

    this._syncOgreSprite();
  }

  _syncOgreSprite() {
    const o = this.ogre;
    this.ogreSprite.setPosition(o.x, o.y);
    this.ogreSprite.setFlipX(o.facing === 1);

    // Hurt flash (white)
    if (o.hurtTimer > 0 && Math.floor(o.hurtTimer / 3) % 2 === 0) {
      this.ogreSprite.setTint(0xFFFFFF);
    } else {
      this.ogreSprite.clearTint();
    }

    this.ogreShadow.setPosition(o.x, o.y + 2);
  }

  _damageOgre(amount) {
    const o = this.ogre;
    if (o.state === 'dead' || o.dying) return;

    o.hp -= amount;
    o.hurtTimer = 18;
    this.events.emit('ogre-hp', Math.max(0, o.hp), o.maxHp);
    this._spawnDmgNum(o.x, o.y - 120, '-' + amount, 0xFF4444);

    if (o.hp <= 0) {
      // Start death sequence
      o.dying      = true;
      o.dyingTimer = 60;
      o.state      = 'dead';
      this.ogreSprite.play('ogre_idle'); // freeze in idle pose while fading
      this.cameras.main.shake(300, 0.012);
      this._spawnDmgNum(o.x, o.y - 130, 'DOWN!', 0xFF2222);
    }
  }

  _damagePlayer(amount) {
    const p = this.player;
    if (p.state === 'dead' || p.iTimer > 0) return;

    p.hp -= amount;
    p.iTimer    = PLAYER_IFRAMES;
    p.hurtTimer = 12;
    this.cameras.main.shake(180, 0.008);
    this.events.emit('player-hp', Math.max(0, p.hp), p.maxHp);

    if (p.hp <= 0) {
      p.state = 'dead';
      this.aliSprite.setTint(0xFF2222);
      this.time.delayedCall(1800, () => {
        if (!this._gameOver) {
          this._gameOver = true;
          this.events.emit('gameover');
        }
      });
    }
  }

  // ── SOLDIERS UPDATE ───────────────────────────────────────────────────────────

  _updateSoldiers(dt, time) {
    const p = this.player;
    this.soldierGfx.clear();

    for (const sol of this.soldiers) {
      // Death fade
      if (sol.dying) {
        sol.dyingTimer -= dt;
        sol.alpha = Math.max(0, sol.dyingTimer / 30);
        if (sol.dyingTimer <= 0) {
          sol.state = 'dead';
          this._checkVictory();
        }
      }

      if (sol.state === 'dead' && !sol.dying) continue;

      // Tick timers
      if (sol.hurtTimer > 0) sol.hurtTimer -= dt;
      if (sol.atkCd    > 0) sol.atkCd    -= dt;

      if (sol.state !== 'dead') {
        const ddx  = p.x - sol.x;
        const dist = Math.abs(ddx);
        const dir  = ddx >= 0 ? 1 : -1;
        sol.facing = dir;

        if (dist > 20) {
          sol.state = 'walk';
          sol.x = Phaser.Math.Clamp(sol.x + dir * 1.5 * dt, BOUNDS_L, BOUNDS_R);
        } else {
          sol.state = 'idle';
          if (sol.atkCd <= 0 && p.iTimer <= 0 && p.state !== 'dead') {
            this._damagePlayer(1);
            sol.atkCd = 78;
          }
        }
      }

      this._drawSoldier(this.soldierGfx, sol, time);
    }
  }

  _drawSoldier(g, sol, time) {
    if (!sol.dying && sol.state === 'dead') return;

    const a   = sol.alpha ?? 1;
    const x   = Math.round(sol.x);
    const y   = Math.round(sol.y);
    const fl  = sol.facing === -1;

    // Slight bob when walking
    const bob = sol.state === 'walk' ? Math.sin((time / 120) + sol.walkPhase) * 1.2 : 0;
    const ty  = y + Math.round(bob); // top reference

    // Boots
    g.fillStyle(0x111120, a);
    g.fillRect(x - 7, ty - 2, 6, 4);
    g.fillRect(x + 1, ty - 2, 6, 4);

    // Legs
    g.fillStyle(0x1A3388, a);
    g.fillRect(x - 6, ty - 14, 5, 14);
    g.fillRect(x + 1, ty - 14, 5, 14);

    // Body / chest plate
    g.fillStyle(0x2244AA, a);
    g.fillRect(x - 8, ty - 32, 16, 18);
    // Chest highlight
    g.fillStyle(0x3355CC, a * 0.6);
    g.fillRect(x - 6, ty - 30, 5, 14);

    // Belt
    g.fillStyle(0x886622, a);
    g.fillRect(x - 8, ty - 16, 16, 3);

    // Left arm
    g.fillStyle(0x2244AA, a);
    g.fillRect(x - 12, ty - 30, 5, 12);
    // Right arm
    g.fillRect(x + 7, ty - 30, 5, 12);

    // Sword (held in leading hand based on facing)
    g.fillStyle(0xBBBBBB, a);
    if (!fl) {
      // Facing right: sword in left hand extended forward (right)
      g.fillRect(x + 10, ty - 36, 2, 16);
      g.fillStyle(0x886622, a);
      g.fillRect(x + 8,  ty - 30, 6, 2);  // crossguard
    } else {
      // Facing left: sword in right hand extended forward (left)
      g.fillRect(x - 12, ty - 36, 2, 16);
      g.fillStyle(0x886622, a);
      g.fillRect(x - 14, ty - 30, 6, 2);
    }

    // Neck
    g.fillStyle(0xC09060, a);
    g.fillRect(x - 3, ty - 36, 6, 5);

    // Helmet
    g.fillStyle(0x1A3388, a);
    g.fillRect(x - 7, ty - 46, 14, 12);
    // Helmet ridge
    g.fillStyle(0x4466CC, a);
    g.fillRect(x - 1, ty - 49, 2, 4);
    // Visor slit
    g.fillStyle(0x223355, a);
    g.fillRect(x - 5, ty - 43, 10, 3);

    // Hurt flash
    if (sol.hurtTimer > 0 && Math.floor(sol.hurtTimer / 3) % 2 === 0) {
      g.fillStyle(0xFF4444, Math.min(0.7, a));
      g.fillRect(x - 12, ty - 49, 24, 52);
    }

    // HP pips
    for (let i = 0; i < sol.maxHp; i++) {
      g.fillStyle(i < sol.hp ? 0x44FF44 : 0x224422, a);
      g.fillRect(x - 9 + i * 7, ty - 55, 5, 3);
    }
  }

  // ── VICTORY CHECK ─────────────────────────────────────────────────────────────

  _checkVictory() {
    if (this._victory || this._gameOver) return;
    if (this.ogre.state !== 'dead') return;
    if (this.soldiers.some(s => s.state !== 'dead')) return;

    this._victory = true;
    this.time.delayedCall(1200, () => {
      this.events.emit('victory');
    });
  }

  // ── HIT FX ───────────────────────────────────────────────────────────────────

  _spawnHitFx(x, y) {
    this.hitFx.push({ x, y, timer: 14, maxTimer: 14 });
  }

  _spawnDmgNum(x, y, text, color) {
    this.dmgNums.push({
      x, y,
      text,
      color,
      timer: 40,
      maxTimer: 40,
      vy: -0.8,
    });
  }

  _updateFx(dt) {
    const g = this.fxGfx;
    g.clear();

    // Hit sparks
    this.hitFx = this.hitFx.filter(fx => fx.timer > 0);
    for (const fx of this.hitFx) {
      fx.timer -= dt;
      const t = 1 - fx.timer / fx.maxTimer;
      const r = t * 14;

      g.fillStyle(0xFFFFFF, (1 - t) * 0.9);
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2 + t * 0.5;
        const px  = fx.x + Math.cos(ang) * r;
        const py  = fx.y + Math.sin(ang) * r;
        g.fillRect(px - 1.5, py - 1.5, 3, 3);
      }

      g.fillStyle(0xFFCC44, (1 - t) * 0.5);
      g.fillCircle(fx.x, fx.y, (1 - t) * 6);
    }
  }

  _updateDmgNums(dt) {
    this.dmgNums = this.dmgNums.filter(d => d.timer > 0);

    // Remove old text objects and re-render as needed via the fxGfx
    // We use Phaser text objects for crispness, so manage them separately
    if (!this._dmgTextPool) this._dmgTextPool = [];

    // Retire excess
    while (this._dmgTextPool.length > this.dmgNums.length) {
      this._dmgTextPool.pop().destroy();
    }
    // Grow pool
    while (this._dmgTextPool.length < this.dmgNums.length) {
      this._dmgTextPool.push(
        this.add.text(0, 0, '', {
          fontSize: '7px', fontFamily: 'monospace',
          stroke: '#000', strokeThickness: 2,
        }).setDepth(110).setOrigin(0.5)
      );
    }

    for (let i = 0; i < this.dmgNums.length; i++) {
      const d = this.dmgNums[i];
      d.timer -= dt;
      d.y += d.vy * dt;
      const a = Math.min(1, d.timer / (d.maxTimer * 0.5));
      const t = this._dmgTextPool[i];
      t.setPosition(d.x, d.y);
      t.setText(d.text);
      t.setStyle({ color: '#' + d.color.toString(16).padStart(6, '0'), alpha: a });
      t.setAlpha(a);
    }
  }

  // ── DEPTH SORT ────────────────────────────────────────────────────────────────

  _doDepthSort() {
    // Lower Y = further from camera = lower depth
    if (this.aliSprite)  this.aliSprite.setDepth(50  + this.player.y * 0.01);
    if (this.ogreSprite) this.ogreSprite.setDepth(50  + this.ogre.y   * 0.01 + 0.5);
    // Soldiers are drawn in soldierGfx at depth 45 (behind characters)
    this.soldierGfx.setDepth(45 + this.player.y * 0.005);
    this.fxGfx.setDepth(110);
  }

  // ── HELPERS ───────────────────────────────────────────────────────────────────

  _aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
           a.y < b.y + b.h && a.y + a.h > b.y;
  }

  _playSound(type) {
    try {
      const ctx = window._audioCtx;
      if (!ctx) return;
      const buf = type === 'whoosh' ? window._whooshBuffer : window._thudBuffer;
      if (!buf) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start();
    } catch (e) {}
  }
}
