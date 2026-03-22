import { PALETTE } from './SpriteData.js';

/**
 * Builds a Phaser texture (spritesheet) from an array of pixel-art frames.
 *
 * @param {Phaser.Scene} scene
 * @param {string}       key      Texture key to register
 * @param {string[][]}   frames   Array of frames; each frame is an array of strings
 * @param {number}       frameW   Width of one frame in pixels
 * @param {number}       frameH   Height of one frame in pixels
 * @param {number}       cols     How many frames to place per row in the sheet
 * @returns {string} The registered texture key
 */
export function buildTexture(scene, key, frames, frameW, frameH, cols) {
  const rows = Math.ceil(frames.length / cols);
  const g = scene.make.graphics({ x: 0, y: 0, add: false });

  frames.forEach((frame, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const ox = col * frameW;
    const oy = row * frameH;

    for (let py = 0; py < frame.length; py++) {
      const line = frame[py];
      for (let px = 0; px < Math.min(line.length, frameW); px++) {
        const char = line[px];
        const color = PALETTE[char];
        if (color !== null && color !== undefined) {
          g.fillStyle(color, 1);
          g.fillRect(ox + px, oy + py, 1, 1);
        }
      }
    }
  });

  g.generateTexture(key, cols * frameW, rows * frameH);
  g.destroy();

  // Register individual frame numbers so anims.generateFrameNumbers works
  const texture = scene.textures.get(key);
  frames.forEach((_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    texture.add(i, 0, col * frameW, row * frameH, frameW, frameH);
  });

  return key;
}
