// OgreUIScene — dual HP bars (Ali left, Ogre right) + game state overlays
// Runs as a parallel overlay scene on top of OgreLevelScene.

const BAR_W   = 8;
const BAR_H   = 88;
const BAR_X_L = 6;      // Ali bar left edge
const BAR_X_R = 320 - BAR_W - 6; // Ogre bar left edge
const BAR_Y   = 12;     // top of bars

export default class OgreUIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'OgreUIScene' });
  }

  create() {
    this._aliHp    = 6;
    this._aliMax   = 6;
    this._ogreHp   = 20;
    this._ogreMax  = 20;
    this._done     = false;

    // Static decorative frame around bars
    this._buildBarFrames();

    // Dynamic HP bar graphics
    this.barGfx = this.add.graphics();
    this._redrawBars();

    // Name labels
    this.add.text(BAR_X_L + BAR_W / 2, BAR_Y + BAR_H + 4, 'ALI', {
      fontSize: '6px', fontFamily: 'monospace',
      color: '#ffee44', stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5, 0);

    this.add.text(BAR_X_R + BAR_W / 2, BAR_Y + BAR_H + 4, 'OGRE', {
      fontSize: '6px', fontFamily: 'monospace',
      color: '#ff6644', stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5, 0);

    // Controls hint at bottom
    this.add.text(160, 216, 'WASD:Move  J:Attack  K:Roll', {
      fontSize: '6px', fontFamily: 'monospace',
      color: '#888888', stroke: '#000', strokeThickness: 1,
    }).setOrigin(0.5, 0);

    // Listen to level events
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
    level.events.on('victory', () => this._showVictory());
    level.events.on('gameover', () => this._showGameOver());
  }

  // ── Static decorative frames ─────────────────────────────────────────────

  _buildBarFrames() {
    const g = this.add.graphics();

    // Left frame (Ali)
    _drawBarFrame(g, BAR_X_L, BAR_Y, BAR_W, BAR_H, 0xFFCC22);

    // Right frame (Ogre)
    _drawBarFrame(g, BAR_X_R, BAR_Y, BAR_W, BAR_H, 0xFF4422);
  }

  // ── Dynamic bar drawing ──────────────────────────────────────────────────

  _redrawBars() {
    const g = this.barGfx;
    g.clear();

    // Ali HP bar (left, yellow→green)
    _fillBar(g, BAR_X_L, BAR_Y, BAR_W, BAR_H, this._aliHp, this._aliMax,
             0x22DD44, 0x118822, 0x331111);

    // Ogre HP bar (right, red)
    _fillBar(g, BAR_X_R, BAR_Y, BAR_W, BAR_H, this._ogreHp, this._ogreMax,
             0xFF4422, 0xAA2200, 0x331111);
  }

  // ── End screens ──────────────────────────────────────────────────────────

  _showVictory() {
    if (this._done) return;
    this._done = true;

    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.65);
    overlay.fillRect(50, 75, 220, 74);
    overlay.lineStyle(2, 0xFFCC22, 1.0);
    overlay.strokeRect(50, 75, 220, 74);

    this.add.text(160, 90, 'VICTORY!', {
      fontSize: '18px', fontFamily: 'monospace',
      color: '#ffee44', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0.5, 0);

    this.add.text(160, 116, 'Ogre defeated!', {
      fontSize: '9px', fontFamily: 'monospace',
      color: '#ccffcc', stroke: '#000000', strokeThickness: 2,
    }).setOrigin(0.5, 0);

    this.add.text(160, 132, 'Refresh to play again', {
      fontSize: '7px', fontFamily: 'monospace',
      color: '#aaaaaa', stroke: '#000000', strokeThickness: 1,
    }).setOrigin(0.5, 0);
  }

  _showGameOver() {
    if (this._done) return;
    this._done = true;

    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.70);
    overlay.fillRect(50, 75, 220, 74);
    overlay.lineStyle(2, 0xFF2222, 1.0);
    overlay.strokeRect(50, 75, 220, 74);

    this.add.text(160, 90, 'GAME OVER', {
      fontSize: '16px', fontFamily: 'monospace',
      color: '#ff4444', stroke: '#000000', strokeThickness: 4,
    }).setOrigin(0.5, 0);

    this.add.text(160, 116, 'You were slain by the Ogre', {
      fontSize: '7px', fontFamily: 'monospace',
      color: '#ffaaaa', stroke: '#000000', strokeThickness: 2,
    }).setOrigin(0.5, 0);

    this.add.text(160, 132, 'Refresh to try again', {
      fontSize: '7px', fontFamily: 'monospace',
      color: '#aaaaaa', stroke: '#000000', strokeThickness: 1,
    }).setOrigin(0.5, 0);
  }
}

// ── Module helpers ────────────────────────────────────────────────────────────

function _drawBarFrame(g, x, y, w, h, borderColor) {
  // Outer dark border
  g.fillStyle(0x000000, 0.85);
  g.fillRect(x - 2, y - 2, w + 4, h + 4);
  // Colored border
  g.lineStyle(1, borderColor, 0.9);
  g.strokeRect(x - 1, y - 1, w + 2, h + 2);
}

function _fillBar(g, x, y, w, h, hp, maxHp, colorFull, colorLow, colorEmpty) {
  const ratio     = Math.max(0, hp / maxHp);
  const fillH     = Math.round(h * ratio);
  const emptyH    = h - fillH;
  const fillColor = ratio > 0.33 ? colorFull : colorLow;

  // Empty portion (top)
  g.fillStyle(colorEmpty);
  if (emptyH > 0) g.fillRect(x, y, w, emptyH);

  // Filled portion (bottom — grows upward)
  if (fillH > 0) {
    g.fillStyle(fillColor);
    g.fillRect(x, y + emptyH, w, fillH);

    // Highlight stripe
    g.fillStyle(0xFFFFFF, 0.18);
    g.fillRect(x + 1, y + emptyH, 2, fillH);
  }

  // Segment lines (dividers every 10% of bar)
  g.lineStyle(1, 0x000000, 0.3);
  const segCount = maxHp;
  const segH = h / segCount;
  for (let i = 1; i < segCount; i++) {
    const sy = y + Math.round(i * segH);
    g.lineBetween(x, sy, x + w, sy);
  }
}
