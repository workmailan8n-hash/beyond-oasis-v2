// OgreUIScene — HP bars + game state overlays (runs as parallel overlay scene)

const BAR_W   = 8;
const BAR_H   = 88;
const BAR_X_L = 6;              // Ali bar left edge
const BAR_X_R = 320 - BAR_W - 6; // Ogre bar left edge
const BAR_Y   = 14;             // top of both bars

export default class OgreUIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'OgreUIScene' });
  }

  create() {
    this._aliHp  = 6;
    this._aliMax = 6;
    this._ogreHp = 20;
    this._ogreMax = 20;
    this._done   = false;

    // Static frames drawn once
    this._buildBarFrames();

    // Name labels
    this.add.text(BAR_X_L + BAR_W / 2, BAR_Y + BAR_H + 4, 'ALI', {
      fontSize: '6px', fontFamily: 'monospace',
      color: '#ffee44', stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5, 0);

    this.add.text(BAR_X_R + BAR_W / 2, BAR_Y + BAR_H + 4, 'OGRE', {
      fontSize: '6px', fontFamily: 'monospace',
      color: '#ff8844', stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5, 0);

    // Controls hint at bottom
    this.add.text(160, 216, 'WASD:Move  J:Attack  K:Roll', {
      fontSize: '6px', fontFamily: 'monospace',
      color: '#666666', stroke: '#000', strokeThickness: 1,
    }).setOrigin(0.5, 0);

    // Dynamic fill graphics (redrawn on each HP change)
    this.barGfx = this.add.graphics();
    this._redrawBars();

    // Attach to level scene events
    const level = this.scene.get('OgreLevelScene');
    level.events.on('player-hp', (hp, max) => {
      this._aliHp  = hp;
      this._aliMax = max;
      this._redrawBars();
    });
    level.events.on('ogre-hp', (hp, max) => {
      this._ogreHp  = hp;
      this._ogreMax = max;
      this._redrawBars();
    });
    level.events.on('victory',  () => this._showVictory());
    level.events.on('gameover', () => this._showGameOver());
  }

  // ── Static bar frames ────────────────────────────────────────────────────

  _buildBarFrames() {
    const g = this.add.graphics();

    // Ali bar — yellow border
    _drawFrame(g, BAR_X_L, BAR_Y, BAR_W, BAR_H, 0xFFCC22);

    // Ogre bar — orange-red border
    _drawFrame(g, BAR_X_R, BAR_Y, BAR_W, BAR_H, 0xFF4422);
  }

  // ── Dynamic fill ─────────────────────────────────────────────────────────

  _redrawBars() {
    const g = this.barGfx;
    g.clear();

    // Ali HP (green → yellow → red)
    const aRatio = Math.max(0, this._aliHp / this._aliMax);
    const aColor = aRatio > 0.5 ? 0x22DD44 : aRatio > 0.25 ? 0xFFCC00 : 0xFF4422;
    _fillBar(g, BAR_X_L, BAR_Y, BAR_W, BAR_H, this._aliHp, this._aliMax, aColor, 0x112211);

    // Ogre HP (orange → red → dark red)
    const oRatio = Math.max(0, this._ogreHp / this._ogreMax);
    const oColor = oRatio > 0.5 ? 0xFF6622 : oRatio > 0.25 ? 0xFF3300 : 0xCC1100;
    _fillBar(g, BAR_X_R, BAR_Y, BAR_W, BAR_H, this._ogreHp, this._ogreMax, oColor, 0x221111);
  }

  // ── End screens ──────────────────────────────────────────────────────────

  _showVictory() {
    if (this._done) return;
    this._done = true;

    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.70);
    bg.fillRect(50, 76, 220, 72);
    bg.lineStyle(2, 0x44FF44, 1.0);
    bg.strokeRect(50, 76, 220, 72);
    bg.lineStyle(1, 0x228822, 1.0);
    bg.strokeRect(52, 78, 216, 68);

    this.add.text(160, 92, 'VICTORY!', {
      fontSize: '18px', fontFamily: 'monospace',
      color: '#44ff44', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5, 0);

    this.add.text(160, 118, 'Ogre defeated!', {
      fontSize: '8px', fontFamily: 'monospace',
      color: '#aaffaa', stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5, 0);

    this.add.text(160, 133, 'Press F5 to play again', {
      fontSize: '7px', fontFamily: 'monospace',
      color: '#888888', stroke: '#000', strokeThickness: 1,
    }).setOrigin(0.5, 0);
  }

  _showGameOver() {
    if (this._done) return;
    this._done = true;

    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.75);
    bg.fillRect(50, 76, 220, 72);
    bg.lineStyle(2, 0xFF2222, 1.0);
    bg.strokeRect(50, 76, 220, 72);
    bg.lineStyle(1, 0x882222, 1.0);
    bg.strokeRect(52, 78, 216, 68);

    this.add.text(160, 90, 'GAME OVER', {
      fontSize: '16px', fontFamily: 'monospace',
      color: '#ff3333', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5, 0);

    this.add.text(160, 118, 'You were slain!', {
      fontSize: '8px', fontFamily: 'monospace',
      color: '#ffaaaa', stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5, 0);

    this.add.text(160, 133, 'Press F5 to try again', {
      fontSize: '7px', fontFamily: 'monospace',
      color: '#888888', stroke: '#000', strokeThickness: 1,
    }).setOrigin(0.5, 0);
  }
}

// ── Module helpers ────────────────────────────────────────────────────────────

function _drawFrame(g, x, y, w, h, borderColor) {
  // Outer dark bevel
  g.fillStyle(0x000000, 0.9);
  g.fillRect(x - 2, y - 2, w + 4, h + 4);
  // Colored border
  g.lineStyle(1, borderColor, 0.85);
  g.strokeRect(x - 1, y - 1, w + 2, h + 2);
}

function _fillBar(g, x, y, w, h, hp, maxHp, fillColor, emptyColor) {
  const ratio  = Math.max(0, Math.min(1, hp / maxHp));
  const fillH  = Math.round(h * ratio);
  const emptyH = h - fillH;

  // Empty portion (top of bar)
  g.fillStyle(emptyColor);
  if (emptyH > 0) g.fillRect(x, y, w, emptyH);

  // Filled portion (bottom of bar — grows upward)
  if (fillH > 0) {
    g.fillStyle(fillColor);
    g.fillRect(x, y + emptyH, w, fillH);
    // Left-edge highlight stripe
    g.fillStyle(0xFFFFFF, 0.18);
    g.fillRect(x + 1, y + emptyH, 2, fillH);
  }

  // Segment dividers (one per HP point)
  g.lineStyle(1, 0x000000, 0.35);
  const segH = h / maxHp;
  for (let i = 1; i < maxHp; i++) {
    const sy = y + Math.round(i * segH);
    g.lineBetween(x, sy, x + w, sy);
  }
}
