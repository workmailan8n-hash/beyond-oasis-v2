import OgrePreloadScene from './scenes/OgrePreloadScene.js';
import OgreLevelScene from './scenes/OgreLevelScene.js';
import OgreUIScene from './scenes/OgreUIScene.js';

const config = {
  type: Phaser.AUTO,
  width: 320,
  height: 224,
  zoom: 3,
  backgroundColor: '#1a1a1a',
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  parent: 'game-container',
  scene: [OgrePreloadScene, OgreLevelScene, OgreUIScene],
  physics: {
    default: 'arcade',
    arcade: {
      debug: false,
    },
  },
};

window.addEventListener('load', () => {
  const game = new Phaser.Game(config);
  window._game = game;
});
