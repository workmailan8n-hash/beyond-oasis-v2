export default class OgrePreloadScene extends Phaser.Scene {
  constructor() { super({ key: 'OgrePreloadScene' }); }

  preload() {
    this.add.rectangle(160, 102, 200, 10, 0x222222);
    this.bar = this.add.rectangle(62, 102, 0, 6, 0xFFCC22).setOrigin(0, 0.5);
    this.add.text(160, 85, 'BEYOND OASIS', {
      fontSize: '10px', color: '#ffcc44', fontFamily: 'monospace'
    }).setOrigin(0.5);
    this.load.on('progress', v => this.bar.setSize(196 * v, 6));
    this.load.image('ali_sheet', 'extracted/Ali_transparent.png');
    this.load.image('ogre_sheet', 'extracted/Ogre_transparent.png');
  }

  create() {
    this._defOgre();
    this._defAli();
    this._anims();
    this._audio();
    this.scene.start('OgreLevelScene');
  }

  _defOgre() {
    const t = this.textures.get('ogre_sheet');
    // Row 0: 7 walk frames (y=6, h=143)
    [{x:9,w:71},{x:105,w:69},{x:181,w:71},{x:257,w:72},{x:338,w:68},{x:411,w:68},{x:482,w:73}]
      .forEach((f,i) => t.add('ow'+i, 0, f.x, 6, f.w, 143));
    // Row 1: 5 idle frames (y=165, h=66)
    [{x:5,w:65},{x:78,w:66},{x:154,w:82},{x:242,w:82},{x:336,w:78}]
      .forEach((f,i) => t.add('oi'+i, 0, f.x, 165, f.w, 66));
    // Row 4: 4 attack frames (y=408, h=104)
    [{x:17,w:68},{x:94,w:56},{x:162,w:52},{x:232,w:52}]
      .forEach((f,i) => t.add('oa'+i, 0, f.x, 408, f.w, 104));
  }

  _defAli() {
    const t = this.textures.get('ali_sheet');
    // Row 0: 6 walk frames (y=15, h=115)
    [{x:0,w:110},{x:115,w:118},{x:238,w:116},{x:358,w:118},{x:478,w:116},{x:597,w:118}]
      .forEach((f,i) => t.add('aw'+i, 0, f.x, 15, f.w, 115));
    // Row 5: 2 idle frames (y=506, h=60)
    t.add('ai0', 0, 0,   506, 130, 60);
    t.add('ai1', 0, 140, 506, 130, 60);
    // Row 6: 4 attack frames (y=583, h=65)
    [{x:0,w:150},{x:155,w:150},{x:310,w:155},{x:470,w:160}]
      .forEach((f,i) => t.add('aa'+i, 0, f.x, 583, f.w, 65));
  }

  _anims() {
    const A = this.anims;
    A.create({ key:'ogre_walk',   frameRate:8,  repeat:-1, frames:[0,1,2,3,4,5,6].map(i=>({key:'ogre_sheet',frame:'ow'+i})) });
    A.create({ key:'ogre_idle',   frameRate:4,  repeat:-1, frames:[0,1,2,3,4].map(i=>({key:'ogre_sheet',frame:'oi'+i})) });
    A.create({ key:'ogre_attack', frameRate:10, repeat:0,  frames:[0,1,2,3].map(i=>({key:'ogre_sheet',frame:'oa'+i})) });
    A.create({ key:'ali_walk',    frameRate:10, repeat:-1, frames:[0,1,2,3,4,5].map(i=>({key:'ali_sheet',frame:'aw'+i})) });
    A.create({ key:'ali_idle',    frameRate:3,  repeat:-1, frames:[0,1].map(i=>({key:'ali_sheet',frame:'ai'+i})) });
    A.create({ key:'ali_attack',  frameRate:12, repeat:0,  frames:[0,1,2,3].map(i=>({key:'ali_sheet',frame:'aa'+i})) });
  }

  _audio() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      window._audioCtx = ctx;
      const sr = ctx.sampleRate;
      const wb = ctx.createBuffer(1, Math.floor(sr * 0.15), sr);
      const wd = wb.getChannelData(0);
      for (let i = 0; i < wd.length; i++) wd[i] = (Math.random() * 2 - 1) * (1 - i / wd.length) * 0.3;
      window._whoosh = wb;
      const tb = ctx.createBuffer(1, Math.floor(sr * 0.1), sr);
      const td = tb.getChannelData(0);
      for (let i = 0; i < td.length; i++) td[i] = Math.sin(6.28 * 80 * (i / sr)) * Math.exp(-(i / sr) * 40) * 0.6;
      window._thud = tb;
    } catch(e) {}
  }
}
