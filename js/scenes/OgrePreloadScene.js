export default class OgrePreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'OgrePreloadScene' });
  }

  preload() {
    // Loading bar background
    this.add.rectangle(160, 112, 200, 12, 0x333333);
    this.progressBar = this.add.rectangle(60, 112, 0, 8, 0xFFCC22);
    this.load.on('progress', v => this.progressBar.setSize(180 * v, 8));

    this.add.text(160, 90, 'BEYOND OASIS', {
      fontSize: '12px', color: '#ffcc44', fontFamily: 'monospace',
    }).setOrigin(0.5);
    this.add.text(160, 100, 'loading...', {
      fontSize: '8px', color: '#888888', fontFamily: 'monospace',
    }).setOrigin(0.5);

    this.load.image('ali_sheet', 'extracted/Ali_transparent.png');
    this.load.image('ogre_sheet', 'extracted/Ogre_transparent.png');
  }

  create() {
    this._defineAliFrames();
    this._defineOgreFrames();
    this._defineAnimations();
    this._createAudio();
    this.scene.start('OgreLevelScene');
  }

  // ── Ali frame definitions ────────────────────────────────────────────────
  // Sheet: 839x1185, purple bg removed
  //
  // Row 0  y=15  h=115 — walk right, 7 frames
  // Row 5  y=506 h=60  — idle/standing, 5 frames
  // Row 6  y=583 h=65  — attack swing, 4 frames

  _defineAliFrames() {
    const tex = this.textures.get('ali_sheet');

    // Walk row 0
    const walkDefs = [
      { x: 8,   w: 60 },
      { x: 75,  w: 62 },
      { x: 145, w: 58 },
      { x: 210, w: 60 },
      { x: 278, w: 62 },
      { x: 347, w: 58 },
      { x: 412, w: 60 },
    ];
    walkDefs.forEach((f, i) => tex.add('ali_walk_' + i, 0, f.x, 15, f.w, 115));

    // Idle row 5
    const idleDefs = [
      { x: 6,   w: 50 },
      { x: 62,  w: 52 },
      { x: 122, w: 54 },
      { x: 184, w: 50 },
      { x: 242, w: 52 },
    ];
    idleDefs.forEach((f, i) => tex.add('ali_idle_' + i, 0, f.x, 506, f.w, 60));

    // Attack row 6
    const atkDefs = [
      { x: 6,   w: 58 },
      { x: 72,  w: 64 },
      { x: 144, w: 72 },
      { x: 224, w: 66 },
    ];
    atkDefs.forEach((f, i) => tex.add('ali_atk_' + i, 0, f.x, 583, f.w, 65));
  }

  // ── Ogre frame definitions ───────────────────────────────────────────────
  // Sheet: 640x746, purple bg removed
  //
  // Row 0  y=6   h=143 — 7 walk frames
  // Row 1  y=165 h=66  — 5 idle breathing frames
  // Row 4  y=408 h=104 — 5 attack frames

  _defineOgreFrames() {
    const tex = this.textures.get('ogre_sheet');

    // Walk row 0
    const walkDefs = [
      { x: 9,   w: 71 },
      { x: 105, w: 69 },
      { x: 181, w: 71 },
      { x: 257, w: 72 },
      { x: 338, w: 68 },
      { x: 411, w: 68 },
      { x: 482, w: 73 },
    ];
    walkDefs.forEach((f, i) => tex.add('ogre_walk_' + i, 0, f.x, 6, f.w, 143));

    // Idle row 1
    const idleDefs = [
      { x: 5,   w: 65 },
      { x: 78,  w: 66 },
      { x: 154, w: 82 },
      { x: 242, w: 82 },
      { x: 336, w: 78 },
    ];
    idleDefs.forEach((f, i) => tex.add('ogre_idle_' + i, 0, f.x, 165, f.w, 66));

    // Attack row 4
    const atkDefs = [
      { x: 17,  w: 68  },
      { x: 94,  w: 56  },
      { x: 162, w: 52  },
      { x: 232, w: 52  },
      { x: 451, w: 167 },
    ];
    atkDefs.forEach((f, i) => tex.add('ogre_atk_' + i, 0, f.x, 408, f.w, 104));
  }

  // ── Animation definitions ────────────────────────────────────────────────

  _defineAnimations() {
    const A = this.anims;

    // Ali walk
    A.create({
      key: 'ali_walk',
      frames: Array.from({ length: 7 }, (_, i) => ({
        key: 'ali_sheet', frame: 'ali_walk_' + i,
      })),
      frameRate: 10,
      repeat: -1,
    });

    // Ali idle
    A.create({
      key: 'ali_idle',
      frames: [
        { key: 'ali_sheet', frame: 'ali_idle_0' },
        { key: 'ali_sheet', frame: 'ali_idle_1' },
      ],
      frameRate: 3,
      repeat: -1,
    });

    // Ali attack (plays once, fires animationcomplete)
    A.create({
      key: 'ali_attack',
      frames: Array.from({ length: 4 }, (_, i) => ({
        key: 'ali_sheet', frame: 'ali_atk_' + i,
      })),
      frameRate: 14,
      repeat: 0,
    });

    // Ogre walk
    A.create({
      key: 'ogre_walk',
      frames: Array.from({ length: 7 }, (_, i) => ({
        key: 'ogre_sheet', frame: 'ogre_walk_' + i,
      })),
      frameRate: 8,
      repeat: -1,
    });

    // Ogre idle (breathing)
    A.create({
      key: 'ogre_idle',
      frames: Array.from({ length: 5 }, (_, i) => ({
        key: 'ogre_sheet', frame: 'ogre_idle_' + i,
      })),
      frameRate: 4,
      repeat: -1,
    });

    // Ogre attack (plays once)
    A.create({
      key: 'ogre_attack',
      frames: Array.from({ length: 5 }, (_, i) => ({
        key: 'ogre_sheet', frame: 'ogre_atk_' + i,
      })),
      frameRate: 10,
      repeat: 0,
    });
  }

  // ── Web Audio synthesis (whoosh + thud) ──────────────────────────────────

  _createAudio() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      window._audioCtx = ctx;
      const sr = ctx.sampleRate;

      // Whoosh — short white noise burst with pitch fall
      const whooshDur = 0.15;
      const wBuf = ctx.createBuffer(1, Math.ceil(sr * whooshDur), sr);
      const wd = wBuf.getChannelData(0);
      for (let i = 0; i < wd.length; i++) {
        const t = i / sr;
        wd[i] = (Math.random() * 2 - 1) * (1 - t / whooshDur) * 0.35;
      }
      window._whooshBuffer = wBuf;

      // Thud — punchy sine decay
      const thudDur = 0.12;
      const tBuf = ctx.createBuffer(1, Math.ceil(sr * thudDur), sr);
      const td = tBuf.getChannelData(0);
      for (let i = 0; i < td.length; i++) {
        const t = i / sr;
        const env = Math.exp(-t * 38);
        const f = 90 * (1 - t / thudDur);
        td[i] = Math.sin(2 * Math.PI * f * t) * env * 0.65;
      }
      window._thudBuffer = tBuf;
    } catch (e) {
      // Audio not available
    }
  }
}
