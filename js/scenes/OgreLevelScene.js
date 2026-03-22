// 60fps constants from ROM analysis
const W = 320, H = 224, GY = 164;
const PSPD = 3, DIAG = 0.707, OSPD = 1;
const O_RANGE = 50, O_CD = 90, P_IFRAMES = 60;

export default class OgreLevelScene extends Phaser.Scene {
  constructor() { super({ key: 'OgreLevelScene' }); }

  create() {
    this._bg();
    this._keys();
    this._ali();
    this._ogre();
    this.vfx = this.add.graphics().setDepth(99);
    this._sparks = [];
    this._atkPrev = false;
    this._done = false;
    this.scene.launch('OgreUIScene');
    this.time.delayedCall(50, () => {
      this.events.emit('hp-player', this.p.hp, 6);
      this.events.emit('hp-ogre', this.o.hp, 20);
    });
  }

  // BACKGROUND — drawn with Graphics, all within 0..320 x 0..224
  _bg() {
    const g = this.add.graphics().setDepth(0);

    // Sky
    g.fillStyle(0x6CBCE8); g.fillRect(0, 0, W, GY);

    // Distant greenery
    g.fillStyle(0x5A9A28); g.fillRect(0, GY - 20, W, 12);
    g.fillStyle(0x3A7010); g.fillRect(0, GY - 10, W, 10);

    // Left trees
    this._drawTree(g, 18, GY, 20, 36);
    this._drawTree(g, 44, GY, 14, 24);

    // Right trees
    this._drawTree(g, 292, GY, 18, 32);
    this._drawTree(g, 312, GY, 12, 22);

    // Building — right background
    const bx = 190, by = GY - 56, bw = 84, bh = 56;
    g.fillStyle(0x7A4A18); g.fillRect(bx + 3, by + 4, bw, bh); // shadow
    g.fillStyle(0xC8905A); g.fillRect(bx, by, bw, bh);          // wall
    for (let x = bx; x < bx + bw; x += 8) {
      g.fillStyle(0xA87040); g.fillRect(x, by, 1, bh);
      g.fillStyle(0xD4A870); g.fillRect(x + 1, by, 1, bh);
    }
    g.fillStyle(0x906040); g.fillRect(bx, by + bh - 5, bw, 5);
    g.fillStyle(0x2A1808); g.fillRect(bx + 36, by + 30, 16, bh - 30); // door
    g.fillStyle(0x2A1808); g.fillRect(bx + 10, by + 16, 16, 14);      // window
    // Roof
    const ry = by + 6;
    g.fillStyle(0xD4B040); g.fillTriangle(bx - 8, ry, bx + bw + 8, ry, bx + bw / 2, ry - 34);
    g.fillStyle(0xBC9828); g.fillTriangle(bx - 4, ry - 5, bx + bw + 4, ry - 5, bx + bw / 2, ry - 34);
    g.fillStyle(0xD4C050); g.fillTriangle(bx + 4, ry - 12, bx + bw - 4, ry - 12, bx + bw / 2, ry - 34);
    g.fillStyle(0x8A6018); g.fillRect(bx + bw / 2 - 2, ry - 36, 5, 5);

    // Fence
    g.fillStyle(0xA07848);
    g.fillRect(58, GY - 11, 118, 2);
    g.fillRect(58, GY - 6, 118, 2);
    for (let fx = 58; fx <= 176; fx += 20) {
      g.fillStyle(0x8A6030); g.fillRect(fx - 1, GY - 14, 4, 16);
      g.fillStyle(0xBB8840); g.fillRect(fx, GY - 14, 2, 16);
    }

    // Ground base
    g.fillStyle(0xC8A068); g.fillRect(0, GY, W, H - GY);
    g.fillStyle(0xB89050); g.fillRect(0, GY + 20, W, H - GY - 20);
    g.fillStyle(0xA88040); g.fillRect(0, GY + 42, W, H - GY - 42);
    // Ground edge
    g.fillStyle(0x7A5828); g.fillRect(0, GY, W, 2);
    g.fillStyle(0x906838); g.fillRect(0, GY + 2, W, 2);
    // Texture lines
    g.fillStyle(0xB89858);
    for (let y = GY + 8; y < H; y += 9) g.fillRect(0, y, W, 1);
    // Pebbles
    g.fillStyle(0xA07848);
    for (const [px, py] of [[28,168],[68,175],[108,172],[148,183],[188,175],[228,181],[268,169],[298,177],[45,192],[92,198],[152,195],[212,200],[272,193]]) {
      g.fillRect(px, py, 3, 1);
    }
    // Grass tufts
    g.fillStyle(0x5A9820);
    for (const tx of [14, 32, 72, 114, 152, 184, 220, 264, 302]) {
      g.fillRect(tx, GY - 5, 1, 5);
      g.fillRect(tx + 2, GY - 7, 1, 7);
      g.fillRect(tx + 4, GY - 4, 1, 4);
    }
  }

  _drawTree(g, cx, gy, r, h) {
    g.fillStyle(0x6B4020); g.fillRect(cx - 3, gy - Math.floor(h / 3), 6, Math.floor(h / 3));
    g.fillStyle(0x2A5A0A); g.fillCircle(cx, gy - h + 4, r - 2);
    g.fillStyle(0x3A7A1A); g.fillCircle(cx, gy - h + 2, r);
    g.fillStyle(0x4A9A2A); g.fillCircle(cx + Math.floor(r / 3), gy - h - Math.floor(r / 4), Math.floor(r * 0.6));
  }

  // INPUT
  _keys() {
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.k = {
      L:  this.input.keyboard.addKey(K.A),
      R:  this.input.keyboard.addKey(K.D),
      U:  this.input.keyboard.addKey(K.W),
      D:  this.input.keyboard.addKey(K.S),
      L2: this.input.keyboard.addKey(K.LEFT),
      R2: this.input.keyboard.addKey(K.RIGHT),
      U2: this.input.keyboard.addKey(K.UP),
      D2: this.input.keyboard.addKey(K.DOWN),
      A:  this.input.keyboard.addKey(K.J),
      A2: this.input.keyboard.addKey(K.Z),
    };
  }

  // PLAYER INIT
  _ali() {
    // p.state: 'idle' | 'walk' | 'attack' | 'hurt' | 'dead'
    this.p = { x: 72, y: GY, hp: 6, dir: 1, state: 'idle', iT: 0, hurtT: 0, hitSet: new Set() };

    this.aliSpr = this.add.sprite(72, GY, 'ali_sheet')
      .setOrigin(0.5, 1.0)
      .setScale(0.40)
      .setDepth(20)
      .play('ali_idle');

    this.aliShd = this.add.ellipse(72, GY + 1, 24, 6, 0x000000, 0.22).setDepth(19);

    // When attack anim finishes -> go idle
    this.aliSpr.on('animationcomplete', (anim) => {
      if (anim.key === 'ali_attack' && this.p.state === 'attack') {
        this.p.state = 'idle';
        this.p.hitSet.clear();
        this.aliSpr.play('ali_idle');
      }
    });
  }

  // OGRE INIT
  _ogre() {
    // o.state: 'idle' | 'walk' | 'attack' | 'hurt' | 'dead' | 'dying'
    this.o = { x: 262, y: GY, hp: 20, dir: -1, state: 'walk', atkCd: 30, hurtT: 0, dieT: 0, alpha: 1 };

    this.ogreSpr = this.add.sprite(262, GY, 'ogre_sheet')
      .setOrigin(0.5, 1.0)
      .setScale(0.48)
      .setDepth(21)
      .play('ogre_walk');

    this.ogreShd = this.add.ellipse(262, GY + 1, 40, 9, 0x000000, 0.22).setDepth(19);

    this.ogreSpr.on('animationcomplete', (anim) => {
      if (anim.key === 'ogre_attack' && this.o.state === 'attack') {
        this.o.state = 'idle';
        this.o.atkCd = O_CD;
        this.ogreSpr.play('ogre_idle');
      }
    });
  }

  // MAIN UPDATE
  update(_, delta) {
    if (this._done) return;
    const dt = delta / (1000 / 60);
    this._updateAli(dt);
    this._updateOgre(dt);
    this._updateVfx(dt);
  }

  // ALI UPDATE
  _updateAli(dt) {
    const p = this.p;
    if (p.state === 'dead') return;

    // Tick timers
    if (p.iT    > 0) { p.iT    -= dt; if (p.iT    < 0) p.iT    = 0; }
    if (p.hurtT > 0) { p.hurtT -= dt; if (p.hurtT < 0) p.hurtT = 0; }

    const k = this.k;
    const atkDown = k.A.isDown || k.A2.isDown;

    // Locked states — attack and hurt cannot be interrupted by movement input
    if (p.state === 'attack') {
      // Wait for animationcomplete callback to clear state
    } else if (p.hurtT > 0) {
      p.state = 'hurt';
    } else if (atkDown && !this._atkPrev) {
      // Start attack
      p.state = 'attack';
      p.hitSet.clear();
      this.aliSpr.play('ali_attack');
      this._snd('whoosh');
    } else {
      // Movement
      const L = k.L.isDown || k.L2.isDown;
      const R = k.R.isDown || k.R2.isDown;
      const U = k.U.isDown || k.U2.isDown;
      const D = k.D.isDown || k.D2.isDown;
      let dx = 0, dy = 0;
      if (L) dx -= PSPD;
      if (R) dx += PSPD;
      if (U) dy -= PSPD;
      if (D) dy += PSPD;
      if (dx !== 0 && dy !== 0) { dx *= DIAG; dy *= DIAG; }

      if (dx !== 0 || dy !== 0) {
        p.x = Phaser.Math.Clamp(p.x + dx * dt, 18, 302);
        p.y = Phaser.Math.Clamp(p.y + dy * dt, 148, 212);
        if (dx !== 0) p.dir = dx > 0 ? 1 : -1;
        if (p.state !== 'walk') { p.state = 'walk'; this.aliSpr.play('ali_walk'); }
      } else {
        if (p.state !== 'idle') { p.state = 'idle'; this.aliSpr.play('ali_idle'); }
      }
    }

    this._atkPrev = atkDown;

    // Attack hitbox check during attack state
    if (p.state === 'attack') {
      const ox = p.dir === 1 ? 16 : -36;
      const hb = { x: p.x + ox, y: p.y - 58, w: 32, h: 52 };
      if (!p.hitSet.has('ogre')) {
        const ob = { x: this.o.x - 28, y: this.o.y - 100, w: 56, h: 100 };
        if (this._box(hb, ob)) {
          p.hitSet.add('ogre');
          this._onHitOgre();
        }
      }
    }

    // Sprite update
    const sp = this.aliSpr;
    sp.setPosition(p.x, p.y);
    sp.setFlipX(p.dir === -1);
    sp.setDepth(20 + p.y * 0.001);
    sp.setVisible(p.iT <= 0 || Math.floor(p.iT / 5) % 2 === 0);
    sp.setTint(p.hurtT > 0 ? 0xFF6666 : 0xFFFFFF);
    this.aliShd.setPosition(p.x, p.y + 1);
  }

  // OGRE UPDATE
  _updateOgre(dt) {
    const o = this.o;
    const p = this.p;

    if (o.state === 'dying') {
      o.dieT -= dt;
      const a = Math.max(0, o.dieT / 60);
      this.ogreSpr.setAlpha(a);
      this.ogreShd.setAlpha(a * 0.22);
      if (o.dieT <= 0) {
        o.state = 'dead';
        this.ogreSpr.setVisible(false);
        this.ogreShd.setVisible(false);
        this._done = true;
        this.time.delayedCall(800, () => this.events.emit('victory'));
      }
      return;
    }
    if (o.state === 'dead') return;

    if (o.atkCd > 0) { o.atkCd -= dt; if (o.atkCd < 0) o.atkCd = 0; }
    if (o.hurtT > 0) { o.hurtT -= dt; if (o.hurtT < 0) o.hurtT = 0; }

    const dir  = p.x > o.x ? 1 : -1;
    const dist = Math.abs(p.x - o.x);
    o.dir = dir;

    if (o.state === 'attack') {
      // Check if player in range during swing frames
      const fi = this.ogreSpr.anims.currentFrame ? this.ogreSpr.anims.currentFrame.index : 0;
      if (fi >= 2) {
        const ab = { x: o.x + (o.dir === 1 ? 5 : -61), y: o.y - 88, w: 56, h: 88 };
        const pb = { x: p.x - 12, y: p.y - 56, w: 24, h: 56 };
        if (this._box(ab, pb)) this._onHitPlayer();
      }
      // animationcomplete callback handles transition back to idle
    } else if (o.hurtT > 0) {
      // Stagger — stand still, play idle if not already
      if (o.state !== 'hurt') {
        o.state = 'hurt';
        this.ogreSpr.play('ogre_idle');
      }
    } else if (o.atkCd <= 0 && dist < O_RANGE && p.state !== 'dead') {
      o.state = 'attack';
      this.ogreSpr.play('ogre_attack');
      this.cameras.main.shake(100, 0.004);
    } else if (dist > 22 && p.state !== 'dead') {
      o.x = Phaser.Math.Clamp(o.x + dir * OSPD * dt, 22, 300);
      if (o.state !== 'walk') { o.state = 'walk'; this.ogreSpr.play('ogre_walk'); }
    } else {
      if (o.state !== 'idle') { o.state = 'idle'; this.ogreSpr.play('ogre_idle'); }
    }

    this.ogreSpr.setPosition(o.x, o.y);
    this.ogreSpr.setFlipX(o.dir === 1);
    this.ogreSpr.setDepth(20 + o.y * 0.001 + 0.5);
    // Hurt flash — white tint flicker
    if (o.hurtT > 0 && Math.floor(o.hurtT / 4) % 2 === 0) {
      this.ogreSpr.setTint(0xFFFFFF);
    } else {
      this.ogreSpr.clearTint();
    }
    this.ogreShd.setPosition(o.x, o.y + 1);
  }

  _onHitOgre() {
    const o = this.o;
    if (o.state === 'dying' || o.state === 'dead') return;
    o.hp = Math.max(0, o.hp - 1);
    o.hurtT = 12;
    this._snd('thud');
    this._spark(o.x + (Math.random() - 0.5) * 16, o.y - 55 - Math.random() * 20);
    this.events.emit('hp-ogre', o.hp, 20);
    if (o.hp <= 0) { o.state = 'dying'; o.dieT = 60; }
  }

  _onHitPlayer() {
    const p = this.p;
    if (p.iT > 0 || p.state === 'dead') return;
    p.hp = Math.max(0, p.hp - 1);
    p.iT    = P_IFRAMES;
    p.hurtT = 12;
    this.cameras.main.shake(120, 0.006);
    this._spark(p.x, p.y - 40);
    this.events.emit('hp-player', p.hp, 6);
    if (p.hp <= 0) {
      p.state = 'dead';
      this.aliSpr.setTint(0xFF2222);
      this._done = true;
      this.time.delayedCall(1600, () => this.events.emit('gameover'));
    }
  }

  // VFX
  _spark(x, y) { this._sparks.push({ x, y, t: 10 }); }

  _updateVfx(dt) {
    this.vfx.clear();
    this._sparks = this._sparks.filter(s => s.t > 0);
    for (const s of this._sparks) {
      s.t -= dt;
      const prog = 1 - s.t / 10;
      const r = prog * 9;
      this.vfx.fillStyle(0xFFFFFF, (1 - prog) * 0.85);
      for (let a = 0; a < 6; a++) {
        const ang = (a / 6) * Math.PI * 2;
        this.vfx.fillRect(s.x + Math.cos(ang) * r - 1, s.y + Math.sin(ang) * r - 1, 2, 2);
      }
      this.vfx.fillStyle(0xFFCC44, (1 - prog) * 0.6);
      this.vfx.fillCircle(s.x, s.y, (1 - prog) * 3.5);
    }
  }

  _box(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  _snd(name) {
    try {
      const ctx = window._audioCtx;
      if (!ctx) return;
      const buf = name === 'whoosh' ? window._whoosh : window._thud;
      if (!buf) return;
      const s = ctx.createBufferSource();
      s.buffer = buf;
      s.connect(ctx.destination);
      s.start();
    } catch(e) {}
  }
}
