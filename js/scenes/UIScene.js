export default class UIScene extends Phaser.Scene {
  constructor() {
    super({ key: 'UIScene' });
    this.heartGraphics = null;
    this.currentHp = 6;
    this.maxHp = 6;
    this.killedText = null;
    this.enemiesKilled = 0;
    this.totalEnemies = 8;
  }

  create() {
    this.heartGraphics = this.add.graphics();
    this.drawHearts();

    // HP label - small pixel style
    this.hpLabel = this.add.text(6, 6, 'HP', {
      fontSize: '8px',
      fontFamily: 'monospace',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
    });

    // Enemy kill counter
    this.killText = this.add.text(6, 26, 'Enemies: 0/8', {
      fontSize: '7px',
      fontFamily: 'monospace',
      color: '#ffff88',
      stroke: '#000000',
      strokeThickness: 2,
    });

    // Controls hint at bottom
    this.add.text(160, 216, 'WASD/Arrows: Move  J/Z: Attack  K/X: Roll', {
      fontSize: '6px',
      fontFamily: 'monospace',
      color: '#aaaaaa',
      stroke: '#000000',
      strokeThickness: 1,
    }).setOrigin(0.5, 0);

    // Listen for HP changes from GameScene
    this.scene.get('GameScene').events.on('player-hp-changed', (hp, maxHp) => {
      this.currentHp = hp;
      this.maxHp = maxHp;
      this.drawHearts();
    });

    this.scene.get('GameScene').events.on('enemy-killed', (killed, total) => {
      this.enemiesKilled = killed;
      this.totalEnemies = total;
      this.killText.setText('Enemies: ' + killed + '/' + total);

      if (killed >= total) {
        this._showVictory();
      }
    });

    this.scene.get('GameScene').events.on('player-dead', () => {
      this._showGameOver();
    });
  }

  drawHearts() {
    this.heartGraphics.clear();
    const startX = 24;
    const startY = 4;
    const spacing = 16;

    for (let i = 0; i < this.maxHp; i++) {
      const hx = startX + i * spacing;
      const hy = startY;
      const full = i < this.currentHp;

      if (full) {
        // Full heart - red
        this._drawHeart(hx, hy, 0xdd2222, 0xff4444);
      } else {
        // Empty heart - dark
        this._drawHeart(hx, hy, 0x441111, 0x662222);
      }
    }
  }

  _drawHeart(x, y, colorMain, colorHighlight) {
    // Draw a small 12x11 heart
    const g = this.heartGraphics;

    // Heart shape using filled rectangles to approximate
    // Top two bumps
    g.fillStyle(colorMain);
    g.fillRect(x + 1, y,     4, 2);  // left bump top
    g.fillRect(x + 7, y,     4, 2);  // right bump top
    g.fillRect(x,     y + 2, 5, 2);  // left bump
    g.fillRect(x + 7, y + 2, 5, 2);  // right bump
    g.fillRect(x,     y + 4, 12, 2); // middle row
    g.fillRect(x + 1, y + 6, 10, 2); // lower middle
    g.fillRect(x + 2, y + 8, 8, 2);  // lower
    g.fillRect(x + 3, y + 10, 6, 1); // near bottom
    g.fillRect(x + 4, y + 11, 4, 1); // near bottom 2
    g.fillRect(x + 5, y + 12, 2, 1); // tip

    // Highlight
    g.fillStyle(colorHighlight);
    g.fillRect(x + 2, y + 1, 2, 2);
    g.fillRect(x + 8, y + 1, 2, 2);
  }

  _showGameOver() {
    // Semi-transparent overlay
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.6);
    overlay.fillRect(40, 80, 240, 64);

    this.add.text(160, 96, 'GAME OVER', {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.add.text(160, 120, 'Refresh to restart', {
      fontSize: '8px',
      fontFamily: 'monospace',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5);
  }

  _showVictory() {
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.6);
    overlay.fillRect(40, 80, 240, 64);

    this.add.text(160, 96, 'STAGE CLEAR!', {
      fontSize: '16px',
      fontFamily: 'monospace',
      color: '#ffff44',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.add.text(160, 120, 'All enemies defeated!', {
      fontSize: '8px',
      fontFamily: 'monospace',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 2,
    }).setOrigin(0.5);
  }
}
