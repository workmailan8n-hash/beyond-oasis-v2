export default class OgrePreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'OgrePreloadScene' });
  }

  preload() {
    // Loading bar
    const barBg = this.add.graphics();
    barBg.fillStyle(0x222222);
    barBg.fillRect(80, 106, 160, 12);

    const bar = this.add.graphics();
    this.load.on('progress', (v) => {
      bar.clear();
      bar.fillStyle(0xFFCC22);
      bar.fillRect(82, 108, Math.round(156 * v), 8);
    });

    this.add.text(160, 90, 'LOADING...', {
      fontSize: '10px', fontFamily: 'monospace',
      color: '#ffcc44', stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5, 0);

    // Load full sprite sheets as plain images — we'll carve frames manually
    this.load.image('ali_sheet', 'extracted/Ali_transparent.png');
    this.load.image('ogre_sheet', 'extracted/Ogre_transparent.png');
  }

  create() {
    this._defineOgreFrames();
    this._defineAliFrames();
    this._defineAnimations();
    this._createAudio();
    this.scene.start('OgreLevelScene');
  }

  // ── Web Audio synthesis (whoosh + thud) ──────────────────────────────────

  _createAudio() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      window._audioCtx = ctx;

      // Whoosh — short white noise burst
      const whooshDur = 0.15;
      const sr        = ctx.sampleRate;
      const whooshBuf = ctx.createBuffer(1, sr * whooshDur, sr);
      const wd        = whooshBuf.getChannelData(0);
      for (let i = 0; i < wd.length; i++) {
        const t = i / sr;
        wd[i] = (Math.random() * 2 - 1) * (1 - t / whooshDur) * 0.35;
      }
      window._whooshBuffer = whooshBuf;

      // Thud — punchy sine decay
      const thudDur = 0.12;
      const thudBuf = ctx.createBuffer(1, sr * thudDur, sr);
      const td      = thudBuf.getChannelData(0);
      for (let i = 0; i < td.length; i++) {
        const t  = i / sr;
        const env = Math.exp(-t * 38);
        const f   = 90 * (1 - t / thudDur);
        td[i] = Math.sin(2 * Math.PI * f * t) * env * 0.65;
      }
      window._thudBuffer = thudBuf;
    } catch (e) {
      // Audio not available in this environment
    }
  }

  // ── Ogre frame definitions ───────────────────────────────────────────────
  // Sprite sheet: 640x746, purple background already removed (transparent)
  //
  // Row 0  y=6..149   h=143  — 7 walk frames (main tan/brown Ogre)
  //   x spans: 9-80, 105-174, 181-252, 257-329, 338-406, 411-479, 482-555
  //
  // Row 4  y=408..512 h=104  — 5 attack frames
  //   x spans: 17-85, 94-150, 162-214, 232-284, 451-618

  _defineOgreFrames() {
    const tex = this.textures.get('ogre_sheet');

    // Walk frames — Row 0
    const walkDefs = [
      { x: 9,   w: 80  - 9   },   // frame 0
      { x: 105, w: 174 - 105 },   // frame 1
      { x: 181, w: 252 - 181 },   // frame 2
      { x: 257, w: 329 - 257 },   // frame 3
      { x: 338, w: 406 - 338 },   // frame 4
      { x: 411, w: 479 - 411 },   // frame 5
      { x: 482, w: 555 - 482 },   // frame 6
    ];
    walkDefs.forEach((f, i) => {
      tex.add('ogre_walk_' + i, 0, f.x, 6, f.w, 143);
    });

    // Attack frames — Row 4
    const atkDefs = [
      { x: 17,  w: 85  - 17  },   // frame 0
      { x: 94,  w: 150 - 94  },   // frame 1
      { x: 162, w: 214 - 162 },   // frame 2
      { x: 232, w: 284 - 232 },   // frame 3
      { x: 451, w: 618 - 451 },   // frame 4  (wide death/knockback pose)
    ];
    atkDefs.forEach((f, i) => {
      tex.add('ogre_atk_' + i, 0, f.x, 408, f.w, 104);
    });
  }

  // ── Ali frame definitions ────────────────────────────────────────────────
  // Sprite sheet: 839x1185, purple background removed
  //
  // Row 0  y=15..130  h=115  — walk/run right  (7 frames)
  //   Frames are packed with small gaps; measured x positions:
  //   0: x=8   w=60
  //   1: x=75  w=62
  //   2: x=145 w=58
  //   3: x=210 w=60
  //   4: x=278 w=62
  //   5: x=347 w=58
  //   6: x=412 w=60
  //
  // Row 5  y=506..566 h=60   — standing idle / light attack (5 frames)
  //   0: x=6   w=50
  //   1: x=62  w=52
  //   2: x=122 w=54
  //   3: x=184 w=50
  //   4: x=242 w=52
  //
  // Row 6  y=583..648 h=65   — attack swing sequence (4 frames)
  //   0: x=6   w=58
  //   1: x=72  w=64
  //   2: x=144 w=72
  //   3: x=224 w=66

  _defineAliFrames() {
    const tex = this.textures.get('ali_sheet');

    // Walk row (Row 0)
    const walkDefs = [
      { x: 8,   w: 60 },
      { x: 75,  w: 62 },
      { x: 145, w: 58 },
      { x: 210, w: 60 },
      { x: 278, w: 62 },
      { x: 347, w: 58 },
      { x: 412, w: 60 },
    ];
    walkDefs.forEach((f, i) => {
      tex.add('ali_walk_' + i, 0, f.x, 15, f.w, 115);
    });

    // Idle/light attack row (Row 5)
    const idleDefs = [
      { x: 6,   w: 50 },
      { x: 62,  w: 52 },
      { x: 122, w: 54 },
      { x: 184, w: 50 },
      { x: 242, w: 52 },
    ];
    idleDefs.forEach((f, i) => {
      tex.add('ali_idle_' + i, 0, f.x, 506, f.w, 60);
    });

    // Attack swing row (Row 6)
    const atkDefs = [
      { x: 6,   w: 58 },
      { x: 72,  w: 64 },
      { x: 144, w: 72 },
      { x: 224, w: 66 },
    ];
    atkDefs.forEach((f, i) => {
      tex.add('ali_atk_' + i, 0, f.x, 583, f.w, 65);
    });
  }

  // ── Animation definitions ────────────────────────────────────────────────

  _defineAnimations() {
    const anims = this.anims;

    // Ogre walk
    anims.create({
      key: 'ogre_walk',
      frames: Array.from({ length: 7 }, (_, i) => ({
        key: 'ogre_sheet',
        frame: 'ogre_walk_' + i,
      })),
      frameRate: 7,
      repeat: -1,
    });

    // Ogre idle (hold first walk frame)
    anims.create({
      key: 'ogre_idle',
      frames: [{ key: 'ogre_sheet', frame: 'ogre_walk_0' }],
      frameRate: 1,
      repeat: -1,
    });

    // Ogre attack (frames 0-3 are the punch wind-up/follow-through)
    anims.create({
      key: 'ogre_attack',
      frames: Array.from({ length: 4 }, (_, i) => ({
        key: 'ogre_sheet',
        frame: 'ogre_atk_' + i,
      })),
      frameRate: 10,
      repeat: 0,
    });

    // Ogre stagger (hold attack frame 2)
    anims.create({
      key: 'ogre_hurt',
      frames: [{ key: 'ogre_sheet', frame: 'ogre_atk_2' }],
      frameRate: 1,
      repeat: 0,
    });

    // Ali walk
    anims.create({
      key: 'ali_walk',
      frames: Array.from({ length: 7 }, (_, i) => ({
        key: 'ali_sheet',
        frame: 'ali_walk_' + i,
      })),
      frameRate: 10,
      repeat: -1,
    });

    // Ali idle (cycle first 2 idle frames slowly)
    anims.create({
      key: 'ali_idle',
      frames: [
        { key: 'ali_sheet', frame: 'ali_idle_0' },
        { key: 'ali_sheet', frame: 'ali_idle_1' },
      ],
      frameRate: 3,
      repeat: -1,
    });

    // Ali attack
    anims.create({
      key: 'ali_attack',
      frames: Array.from({ length: 4 }, (_, i) => ({
        key: 'ali_sheet',
        frame: 'ali_atk_' + i,
      })),
      frameRate: 14,
      repeat: 0,
    });
  }
}
