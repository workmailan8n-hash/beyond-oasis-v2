export default class OgreUIScene extends Phaser.Scene {
  constructor() { super({ key: 'OgreUIScene' }); }

  create() {
    this.pHp = 6; this.pMax = 6;
    this.oHp = 20; this.oMax = 20;
    this.g = this.add.graphics();
    this._draw();

    const game = this.scene.get('OgreLevelScene');
    game.events.on('hp-player', (hp, max) => { this.pHp = hp; this.pMax = max; this._draw(); });
    game.events.on('hp-ogre',   (hp, max) => { this.oHp = hp; this.oMax = max; this._draw(); });
    game.events.on('gameover',  () => this._gameOver());
    game.events.on('victory',   () => this._victory());
  }

  _draw() {
    const g = this.g;
    g.clear();
    const BH = 80, BW = 8;

    // Left bar (Player/Ali)
    const lx = 4, ly = 20;
    g.fillStyle(0x111111); g.fillRect(lx - 1, ly - 1, BW + 2, BH + 2);
    g.fillStyle(0x333333); g.fillRect(lx, ly, BW, BH);
    const pf = Math.max(0, this.pHp / this.pMax);
    const pH = Math.round(pf * BH);
    const pC = pf > 0.5 ? 0x44EE44 : pf > 0.25 ? 0xFFCC00 : 0xFF4422;
    g.fillStyle(pC); g.fillRect(lx, ly + BH - pH, BW, pH);
    // shine
    g.fillStyle(0xFFFFFF, 0.25); g.fillRect(lx, ly + BH - pH, 2, pH);
    // dividers
    g.fillStyle(0x000000, 0.35);
    for (let i = 1; i < this.pMax; i++) g.fillRect(lx, ly + Math.round(i * BH / this.pMax), BW, 1);
    // label below bar
    if (!this._lAli) {
      this._lAli = this.add.text(lx + BW / 2, ly + BH + 3, 'ALI', {
        fontSize: '6px', color: '#ffcc44', fontFamily: 'monospace'
      }).setOrigin(0.5, 0);
    }

    // Right bar (Ogre) — rx must be within 0..320
    const rx = 320 - 4 - BW, ry = 20;
    g.fillStyle(0x111111); g.fillRect(rx - 1, ry - 1, BW + 2, BH + 2);
    g.fillStyle(0x333333); g.fillRect(rx, ry, BW, BH);
    const of2 = Math.max(0, this.oHp / this.oMax);
    const oH = Math.round(of2 * BH);
    const oC = of2 > 0.5 ? 0xFF8833 : of2 > 0.25 ? 0xFF5500 : 0xFF2200;
    g.fillStyle(oC); g.fillRect(rx, ry + BH - oH, BW, oH);
    g.fillStyle(0xFFFFFF, 0.25); g.fillRect(rx, ry + BH - oH, 2, oH);
    g.fillStyle(0x000000, 0.35);
    for (let i = 1; i < this.oMax; i++) g.fillRect(rx, ry + Math.round(i * BH / this.oMax), BW, 1);
    if (!this._lOgre) {
      this._lOgre = this.add.text(rx + BW / 2, ry + BH + 3, 'OGRE', {
        fontSize: '6px', color: '#ff8844', fontFamily: 'monospace'
      }).setOrigin(0.5, 0);
    }
  }

  _gameOver() {
    const g2 = this.add.graphics();
    g2.fillStyle(0x000000, 0.6); g2.fillRect(70, 82, 180, 60);
    g2.fillStyle(0x880000); g2.fillRect(72, 84, 176, 56);
    this.add.text(160, 100, 'GAME OVER', {
      fontSize: '16px', color: '#FF3333', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5);
    this.add.text(160, 122, 'F5 to restart', {
      fontSize: '7px', color: '#aaaaaa', fontFamily: 'monospace'
    }).setOrigin(0.5);
  }

  _victory() {
    const g2 = this.add.graphics();
    g2.fillStyle(0x000000, 0.6); g2.fillRect(70, 82, 180, 60);
    g2.fillStyle(0x004400); g2.fillRect(72, 84, 176, 56);
    this.add.text(160, 98, 'VICTORY!', {
      fontSize: '16px', color: '#44FF44', fontFamily: 'monospace',
      stroke: '#000', strokeThickness: 3
    }).setOrigin(0.5);
    this.add.text(160, 118, 'Ogre defeated!', {
      fontSize: '7px', color: '#aaffaa', fontFamily: 'monospace'
    }).setOrigin(0.5);
    this.add.text(160, 130, 'F5 to restart', {
      fontSize: '7px', color: '#aaaaaa', fontFamily: 'monospace'
    }).setOrigin(0.5);
  }
}
