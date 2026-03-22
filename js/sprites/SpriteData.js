// Color palette — closely matches Beyond Oasis original palette
export const PALETTE = {
  ' ': null,        // transparent
  '0': 0x000000,    // black outline
  's': 0xFFD4A8,    // skin light
  'S': 0xD4956A,    // skin shadow
  'h': 0x2A1400,    // dark hair
  'H': 0x5C3010,    // hair highlight
  'u': 0x2860C8,    // blue tunic (Ali's signature blue)
  'U': 0x1A4490,    // tunic shadow
  'c': 0xF0F0F0,    // white collar
  'b': 0x6B4020,    // brown belt/boots
  'B': 0x3A2010,    // dark brown
  'g': 0xF0C848,    // gold armlet
  'r': 0xD0D0D0,    // silver dagger
  'R': 0x909090,    // dagger shadow
  'l': 0xC83020,    // red accent (belt buckle)
  'n': 0x506050,    // neutral grey-green (goblin body)
  'N': 0x304030,    // goblin shadow
  'y': 0xF0D010,    // goblin eyes (yellow)
  'k': 0x805030,    // club/weapon brown
  'K': 0x503018,    // weapon shadow
};

// ─────────────────────────────────────────────────────────
//  ALI — 16×24 frames
//  Layout per row: walk0 walk1 walk2 walk3 atk0 atk1 atk2 idle
//  Rows: down(0) up(1) right(2) left(3)
// ─────────────────────────────────────────────────────────

// ── DOWN IDLE ────────────────────────────────────────────
export const ALI_DOWN_IDLE = [
  '    0hhhhhh0    ', // 0  hair
  '   0hHHHHHHh0   ', // 1
  '   0hsssssssh0  ', // 2  face
  '   0hsSSSSSsh0  ', // 3
  '   0hssSsSsSh0  ', // 4  eyes
  '   0hsSSSSSsh0  ', // 5
  '   0hssssssh0   ', // 6
  '    0scccccs0   ', // 7  collar
  '   0uucccccuu0  ', // 8  tunic top
  '  0uuuUUUUUuuu0 ', // 9
  '  0uuuUUUUUuuu0 ', // 10
  ' 0guuuUUUUUuuug0', // 11 gold armlet
  '  0bbbblbbbb0   ', // 12 belt + buckle
  '  0uuuUUUUUuu0  ', // 13 tunic lower
  '  0uuuUUUUUuu0  ', // 14
  '  0uuuUUUUUuu0  ', // 15
  '   0uu0 0uu0    ', // 16 legs split
  '   0bB0 0Bb0    ', // 17
  '   0bB0 0Bb0    ', // 18
  '   0bB0 0Bb0    ', // 19
  '   0bB0 0Bb0    ', // 20
  '  0bbBB00BBbb0  ', // 21 boots
  '  0BBBB00BBBB0  ', // 22
  ' 0BBBBB00BBBBB0 ', // 23
];

// ── DOWN WALK0 — right leg forward ───────────────────────
export const ALI_DOWN_WALK0 = [
  '    0hhhhhh0    ',
  '   0hHHHHHHh0   ',
  '   0hsssssssh0  ',
  '   0hsSSSSSsh0  ',
  '   0hssSsSsSh0  ',
  '   0hsSSSSSsh0  ',
  '   0hssssssh0   ',
  '    0scccccs0   ',
  '   0uucccccuu0  ',
  '  0uuuUUUUUuuu0 ',
  '  0uuuUUUUUuuu0 ',
  ' 0guuuUUUUUuuug0',
  '  0bbbblbbbb0   ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '   0uu0 0uu0    ',
  '   0bB0  0Bb0   ', // right leg slightly back
  '   0bB0   0Bb0  ',
  '  0bbB0   0Bbb0 ', // right boot forward
  '  0BBB0    0B0  ',
  ' 0BBBB0    0B0  ',
  ' 0BBBB0         ',
  '0BBBBB0         ',
];

// ── DOWN WALK1 — neutral ─────────────────────────────────
export const ALI_DOWN_WALK1 = [
  '    0hhhhhh0    ',
  '   0hHHHHHHh0   ',
  '   0hsssssssh0  ',
  '   0hsSSSSSsh0  ',
  '   0hssSsSsSh0  ',
  '   0hsSSSSSsh0  ',
  '   0hssssssh0   ',
  '    0scccccs0   ',
  '   0uucccccuu0  ',
  '  0uuuUUUUUuuu0 ',
  '  0uuuUUUUUuuu0 ',
  ' 0guuuUUUUUuuug0',
  '  0bbbblbbbb0   ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '   0uuu00uuu0   ',
  '   0bBB00BBb0   ',
  '   0bBB00BBb0   ',
  '   0bBB00BBb0   ',
  '   0bBB00BBb0   ',
  '  0bbBBB0BBbb0  ',
  '  0BBBBB0BBBBB0 ',
  ' 0BBBBBB0BBBBBB0',
];

// ── DOWN WALK2 — left leg forward ────────────────────────
export const ALI_DOWN_WALK2 = [
  '    0hhhhhh0    ',
  '   0hHHHHHHh0   ',
  '   0hsssssssh0  ',
  '   0hsSSSSSsh0  ',
  '   0hssSsSsSh0  ',
  '   0hsSSSSSsh0  ',
  '   0hssssssh0   ',
  '    0scccccs0   ',
  '   0uucccccuu0  ',
  '  0uuuUUUUUuuu0 ',
  '  0uuuUUUUUuuu0 ',
  ' 0guuuUUUUUuuug0',
  '  0bbbblbbbb0   ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '   0uu0 0uu0    ',
  '  0bBb0  0Bb0   ', // left leg forward
  ' 0bBbb0   0Bb0  ',
  ' 0BBB00    0Bb0 ',
  ' 0BB0       0B0 ',
  ' 0BB0       0B0 ',
  '            0B0 ',
  '           0BB0 ',
];

// ── DOWN WALK3 — neutral step ────────────────────────────
export const ALI_DOWN_WALK3 = ALI_DOWN_WALK1;

// ── DOWN ATTACK0 — wind-up ───────────────────────────────
export const ALI_DOWN_ATK0 = [
  '    0hhhhhh0    ',
  '   0hHHHHHHh0   ',
  '   0hsssssssh0  ',
  '   0hsSSSSSsh0  ',
  '   0hssSsSsSh0  ',
  '   0hsSSSSSsh0  ',
  '   0hssssssh0   ',
  '    0scccccs0   ',
  '   0uucccccuu0  ',
  '  0uuuUUUUUuuu0 ',
  '  0uuuUUUUUuuu0 ',
  ' 0guuuUUUUUuuug0',
  '  0bbbblbbbb0   ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '   0uu0 0uu0    ',
  '   0bB0 0Bb0    ',
  '   0bB0 0Bb0    ',
  '   0bB0 0Bb0    ', // arm with dagger going down
  '   0ss0 0Bb0    ',
  '   0ss0 0bb0    ', // arm extended down
  '   0rr0         ', // dagger tip
  '   0rr0         ',
];

// ── DOWN ATTACK1 — full thrust ───────────────────────────
export const ALI_DOWN_ATK1 = [
  '    0hhhhhh0    ',
  '   0hHHHHHHh0   ',
  '   0hsssssssh0  ',
  '   0hsSSSSSsh0  ',
  '   0hssSsSsSh0  ',
  '   0hsSSSSSsh0  ',
  '   0hssssssh0   ',
  '    0scccccs0   ',
  '   0uucccccuu0  ',
  '  0uuuUUUUUuuu0 ',
  '  0uuuUUUUUuuu0 ',
  ' 0guuuUUUUUuuug0',
  '  0bbbblbbbb0   ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '   0uu0 0ss0    ', // arm moves down
  '   0bB0 0ss0    ',
  '   0bB0 0bb0    ',
  '   0bB0 0rR0    ', // dagger handle
  '   0bB0 0rR0    ',
  '        0rr0    ', // dagger blade
  '        0rr0    ',
  '        0rr0    ',
];

// ── DOWN ATTACK2 — recovery ──────────────────────────────
export const ALI_DOWN_ATK2 = ALI_DOWN_ATK0;

// ─────────────────────────────────────────────────────────
//  ALI UP — facing away, back of head visible
// ─────────────────────────────────────────────────────────

export const ALI_UP_IDLE = [
  '    0hhhhhh0    ', // 0  back of head/hair
  '   0hHHHHHHh0   ', // 1
  '   0hhhhhhhhh0  ', // 2  all hair
  '   0hhhhhhhHh0  ', // 3
  '   0hhhhhhhHh0  ', // 4
  '   0hhhhhhhhh0  ', // 5
  '   0hSSSSSSSh0  ', // 6  neck skin
  '    0scccccs0   ', // 7  collar back
  '   0uucccccuu0  ', // 8  tunic back top
  '  0uuuUUUUUuuu0 ', // 9
  '  0uuuUUUUUuuu0 ', // 10
  ' 0guuuUUUUUuuug0', // 11 gold armlet
  '  0bbbblbbbb0   ', // 12 belt back
  '  0uuuUUUUUuu0  ', // 13
  '  0uuuUUUUUuu0  ', // 14
  '  0uuuUUUUUuu0  ', // 15
  '   0uu0 0uu0    ', // 16
  '   0bB0 0Bb0    ', // 17
  '   0bB0 0Bb0    ', // 18
  '   0bB0 0Bb0    ', // 19
  '   0bB0 0Bb0    ', // 20
  '  0bbBB00BBbb0  ', // 21
  '  0BBBB00BBBB0  ', // 22
  ' 0BBBBB00BBBBB0 ', // 23
];

export const ALI_UP_WALK0 = [
  '    0hhhhhh0    ',
  '   0hHHHHHHh0   ',
  '   0hhhhhhhhh0  ',
  '   0hhhhhhhHh0  ',
  '   0hhhhhhhHh0  ',
  '   0hhhhhhhhh0  ',
  '   0hSSSSSSSh0  ',
  '    0scccccs0   ',
  '   0uucccccuu0  ',
  '  0uuuUUUUUuuu0 ',
  '  0uuuUUUUUuuu0 ',
  ' 0guuuUUUUUuuug0',
  '  0bbbblbbbb0   ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '   0uu0 0uu0    ',
  '   0bB0  0Bb0   ',
  '   0bB0   0Bb0  ',
  '  0bbB0   0Bbb0 ',
  '  0BBB0    0B0  ',
  ' 0BBBB0    0B0  ',
  ' 0BBBB0         ',
  '0BBBBB0         ',
];

export const ALI_UP_WALK1 = ALI_UP_IDLE;

export const ALI_UP_WALK2 = [
  '    0hhhhhh0    ',
  '   0hHHHHHHh0   ',
  '   0hhhhhhhhh0  ',
  '   0hhhhhhhHh0  ',
  '   0hhhhhhhHh0  ',
  '   0hhhhhhhhh0  ',
  '   0hSSSSSSSh0  ',
  '    0scccccs0   ',
  '   0uucccccuu0  ',
  '  0uuuUUUUUuuu0 ',
  '  0uuuUUUUUuuu0 ',
  ' 0guuuUUUUUuuug0',
  '  0bbbblbbbb0   ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '   0uu0 0uu0    ',
  '  0bBb0  0Bb0   ',
  ' 0bBbb0   0Bb0  ',
  ' 0BBB00    0Bb0 ',
  ' 0BB0       0B0 ',
  ' 0BB0       0B0 ',
  '            0B0 ',
  '           0BB0 ',
];

export const ALI_UP_WALK3 = ALI_UP_IDLE;

export const ALI_UP_ATK0 = [
  '    0hhhhhh0    ',
  '   0hHHHHHHh0   ',
  '   0hhhhhhhhh0  ',
  '   0hhhhhhhHh0  ',
  '   0hhhhhhhHh0  ',
  '   0hhhhhhhhh0  ',
  '   0hSSSSSSSh0  ',
  '    0scccccs0   ',
  '   0uucccccuu0  ',
  '  0uuuUUUUUuuu0 ',
  ' 0rruuUUUUUuuu0 ', // dagger going up left side
  '0rrguuUUUUUuuug0',
  ' 0ss0bbbblbbbb0 ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '   0uu0 0uu0    ',
  '   0bB0 0Bb0    ',
  '   0bB0 0Bb0    ',
  '   0bB0 0Bb0    ',
  '   0bB0 0Bb0    ',
  '  0bbBB00BBbb0  ',
  '  0BBBB00BBBB0  ',
  ' 0BBBBB00BBBBB0 ',
];

export const ALI_UP_ATK1 = [
  '   0rr0         ', // dagger extended up-left
  '    0rr0        ',
  '  0ss0rR0       ',
  '  0ss0bB0       ',
  '    0hhhhhh0    ',
  '   0hHHHHHHh0   ',
  '   0hhhhhhhhh0  ',
  '   0hhhhhhhHh0  ',
  '   0hSSSSSSSh0  ',
  '    0scccccs0   ',
  '   0uucccccuu0  ',
  '  0uuuUUUUUuuu0 ',
  ' 0guuuUUUUUuuug0',
  '  0bbbblbbbb0   ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '  0uuuUUUUUuu0  ',
  '   0uu0 0uu0    ',
  '   0bB0 0Bb0    ',
  '   0bB0 0Bb0    ',
  '   0bB0 0Bb0    ',
  '  0bbBB00BBbb0  ',
  '  0BBBB00BBBB0  ',
  ' 0BBBBB00BBBBB0 ',
];

export const ALI_UP_ATK2 = ALI_UP_ATK0;

// ─────────────────────────────────────────────────────────
//  ALI RIGHT — side profile, right-facing
// ─────────────────────────────────────────────────────────

export const ALI_RIGHT_IDLE = [
  '      0hhhhh0   ', // 0  hair
  '    0hHHHHHHh0  ', // 1
  '    0hssssssh0  ', // 2  face profile
  '    0hsSSSSSh0  ', // 3
  '    0hssssSSh0  ', // 4  eye on right side
  '    0hsSSSSSh0  ', // 5
  '    0hssssssh0  ', // 6
  '     0scccccs0  ', // 7  collar
  '    0uuuccccuu0 ', // 8  tunic top
  '   0uUUUUUuuuu0 ', // 9
  '   0uUUUUUuuuu0 ', // 10
  '  0guUUUUUuuuug0', // 11 armlet (right arm in front)
  '   0bbbblbbbb0  ', // 12 belt
  '   0uUUUUUuuu0  ', // 13
  '   0uUUUUUuuu0  ', // 14
  '   0uUUUUUuuu0  ', // 15
  '    0uU0 0uu0   ', // 16 legs
  '    0bB0 0bB0   ', // 17
  '    0bB0 0bB0   ', // 18
  '    0bB0 0bB0   ', // 19
  '    0bB0 0bB0   ', // 20
  '   0bBBB00BBb0  ', // 21 boots
  '   0BBBB00BBB0  ', // 22
  '  0BBBBB00BBBB0 ', // 23
];

export const ALI_RIGHT_WALK0 = [
  '      0hhhhh0   ',
  '    0hHHHHHHh0  ',
  '    0hssssssh0  ',
  '    0hsSSSSSh0  ',
  '    0hssssSSh0  ',
  '    0hsSSSSSh0  ',
  '    0hssssssh0  ',
  '     0scccccs0  ',
  '    0uuuccccuu0 ',
  '   0uUUUUUuuuu0 ',
  '   0uUUUUUuuuu0 ',
  '  0guUUUUUuuuug0',
  '   0bbbblbbbb0  ',
  '   0uUUUUUuuu0  ',
  '   0uUUUUUuuu0  ',
  '   0uUUUUUuuu0  ',
  '    0uU0 0uu0   ',
  '    0bB00bBb0   ', // front leg forward
  '    0bB0 0bBb0  ',
  '   0bbB0  0BBb0 ',
  '   0BBB0   0BB0 ',
  '  0BBBB0   0BB0 ',
  '  0BBBB0        ',
  ' 0BBBBB0        ',
];

export const ALI_RIGHT_WALK1 = ALI_RIGHT_IDLE;

export const ALI_RIGHT_WALK2 = [
  '      0hhhhh0   ',
  '    0hHHHHHHh0  ',
  '    0hssssssh0  ',
  '    0hsSSSSSh0  ',
  '    0hssssSSh0  ',
  '    0hsSSSSSh0  ',
  '    0hssssssh0  ',
  '     0scccccs0  ',
  '    0uuuccccuu0 ',
  '   0uUUUUUuuuu0 ',
  '   0uUUUUUuuuu0 ',
  '  0guUUUUUuuuug0',
  '   0bbbblbbbb0  ',
  '   0uUUUUUuuu0  ',
  '   0uUUUUUuuu0  ',
  '   0uUUUUUuuu0  ',
  '    0uU0 0uu0   ',
  '   0bBb00bB0    ', // back leg forward
  '  0bBBb0 0bB0   ',
  '  0BBBb0  0bB0  ',
  '  0BBB0   0BB0  ',
  '  0BBB0  0BBB0  ',
  '          0BB0  ',
  '         0BBB0  ',
];

export const ALI_RIGHT_WALK3 = ALI_RIGHT_IDLE;

export const ALI_RIGHT_ATK0 = [
  '      0hhhhh0   ',
  '    0hHHHHHHh0  ',
  '    0hssssssh0  ',
  '    0hsSSSSSh0  ',
  '    0hssssSSh0  ',
  '    0hsSSSSSh0  ',
  '    0hssssssh0  ',
  '     0scccccs0  ',
  '    0uuuccccuu0 ',
  '   0uUUUUUuuuu0 ',
  '   0uUUUUUuuuu0 ',
  '  0guUUUUUuuuug0',
  '   0bbbblbbbb0  ',
  '   0uUUUUUuuu0  ',
  '   0uUUUUUuuu0  ',
  '    0sssuUUuu0  ', // arm extended right
  '    0uU0 0uu0   ',
  '    0bB0 0bB0   ',
  '    0bB0 0bB0   ',
  '    0bB0 0bB0   ',
  '    0bB0 0bB0   ',
  '   0bBBB00BBb0  ',
  '   0BBBB00BBB0  ',
  '  0BBBBB00BBBB0 ',
];

export const ALI_RIGHT_ATK1 = [
  '      0hhhhh0   ',
  '    0hHHHHHHh0  ',
  '    0hssssssh0  ',
  '    0hsSSSSSh0  ',
  '    0hssssSSh0  ',
  '    0hsSSSSSh0  ',
  '    0hssssssh0  ',
  '     0scccccs0  ',
  '    0uuuccccuuu0',
  '   0uUUUUUuuuuu0',
  '   0uUUUUUuuu0ss', // arm reaches right
  '  0guUUUUUuu0ss0', // arm + dagger handle
  '   0bbbbbbbb0bR0', // dagger handle at belt level
  '   0uUUUUUuuu0rR', // dagger blade extends right
  '   0uUUUUUuuu0rr',
  '   0uUUUUUuuu0rr',
  '    0uU0 0uu0   ',
  '    0bB0 0bB0   ',
  '    0bB0 0bB0   ',
  '    0bB0 0bB0   ',
  '    0bB0 0bB0   ',
  '   0bBBB00BBb0  ',
  '   0BBBB00BBB0  ',
  '  0BBBBB00BBBB0 ',
];

export const ALI_RIGHT_ATK2 = ALI_RIGHT_ATK0;

// Left is right flipped — handled in SpriteBuilder / sprite.setFlipX
export const ALI_LEFT_IDLE  = ALI_RIGHT_IDLE;
export const ALI_LEFT_WALK0 = ALI_RIGHT_WALK0;
export const ALI_LEFT_WALK1 = ALI_RIGHT_WALK1;
export const ALI_LEFT_WALK2 = ALI_RIGHT_WALK2;
export const ALI_LEFT_WALK3 = ALI_RIGHT_WALK3;
export const ALI_LEFT_ATK0  = ALI_RIGHT_ATK0;
export const ALI_LEFT_ATK1  = ALI_RIGHT_ATK1;
export const ALI_LEFT_ATK2  = ALI_RIGHT_ATK2;

// ─────────────────────────────────────────────────────────
//  GOBLIN — 16×20 frames
//  Layout per row: walk0 walk1 walk2 walk3 atk0 atk1
//  Rows: down(0) up(1) right(2) left(3)
//  Extra: hurt(frame 24) — single row after left
// ─────────────────────────────────────────────────────────

export const GOBLIN_DOWN_WALK0 = [
  '   0NNNNNNN0    ', // 0  horns/head top
  '  0NnNNNNnNN0   ', // 1  horns spread
  '  0NnnnnnnnN0   ', // 2  head
  '  0Nny0y0ynN0   ', // 3  eyes
  '  0NnnnnnnnN0   ', // 4
  '  0NnnnnnnnN0   ', // 5
  '   0nnnnnnN0    ', // 6  neck
  '  0nnnnnnnnn0   ', // 7  body top
  '  0nnnnnnnnn0   ', // 8
  ' 0NnnnnnnnnNN0  ', // 9  arms out
  ' 0kKK0nnnnnkK0  ', // 10 club in left arm
  ' 0kKK0nnnnn0K0  ', // 11
  '  0nnnnnnnnn0   ', // 12
  '  0nnnnnnnnn0   ', // 13
  '  0NNNnnnNNN0   ', // 14 lower body
  '   0NN0 0NN0    ', // 15 legs split
  '   0NN0 0NN0    ', // 16
  '   0NN0  0N0    ', // 17 right leg forward
  '   0NN0  0N0    ', // 18
  '  0NNN0  0NN0   ', // 19 feet
];

export const GOBLIN_DOWN_WALK1 = [
  '   0NNNNNNN0    ',
  '  0NnNNNNnNN0   ',
  '  0NnnnnnnnN0   ',
  '  0Nny0y0ynN0   ',
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ',
  '   0nnnnnnN0    ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  ' 0NnnnnnnnnNN0  ',
  ' 0kKK0nnnnnkK0  ',
  ' 0kKK0nnnnn0K0  ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  '  0NNNnnnNNN0   ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '  0NNN00NNN0    ',
];

export const GOBLIN_DOWN_WALK2 = [
  '   0NNNNNNN0    ',
  '  0NnNNNNnNN0   ',
  '  0NnnnnnnnN0   ',
  '  0Nny0y0ynN0   ',
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ',
  '   0nnnnnnN0    ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  ' 0NnnnnnnnnNN0  ',
  ' 0kKK0nnnnnkK0  ',
  ' 0kKK0nnnnn0K0  ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  '  0NNNnnnNNN0   ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0N0  0NN0    ', // left leg forward
  '   0N0  0NN0    ',
  '  0NN0  0NNN0   ',
];

export const GOBLIN_DOWN_WALK3 = GOBLIN_DOWN_WALK1;

export const GOBLIN_DOWN_ATK0 = [
  '   0NNNNNNN0    ',
  '  0NnNNNNnNN0   ',
  '  0NnnnnnnnN0   ',
  '  0Nny0y0ynN0   ',
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ',
  '   0nnnnnnN0    ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  ' 0Nnnnnnnnnn0   ', // arms in
  ' 0kKKnnnnnnn0   ',
  '  0kKKnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  '  0NNNnnnNNN0   ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '  0NNN00NNN0    ',
];

export const GOBLIN_DOWN_ATK1 = [
  '   0NNNNNNN0    ',
  '  0NnNNNNnNN0   ',
  '  0NnnnnnnnN0   ',
  '  0Nny0y0ynN0   ',
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ',
  '   0nnnnnnN0    ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  ' 0Nnnnnnnnnn0   ',
  '   0nnnnnnn0k0  ', // club swings down-right
  '   0nnnnnnn0kK0 ',
  '  0nnnnnnnnnkKK0', // club extended
  '  0nnnnnnnnn0KK0',
  '  0NNNnnnNNN0   ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '  0NNN00NNN0    ',
];

// ── GOBLIN UP ────────────────────────────────────────────
export const GOBLIN_UP_WALK0 = [
  '   0NNNNNNN0    ',
  '  0NnNNNNnNN0   ',
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ', // back of head, no eyes
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ',
  '   0NNnnnnN0    ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  ' 0NNnnnnnnnNN0  ',
  ' 0kKKnnnnnkKK0  ',
  ' 0kKKnnnnn0KK0  ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  '  0NNNnnnNNN0   ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0NN0  0N0    ',
  '   0NN0  0N0    ',
  '  0NNN0  0NN0   ',
];

export const GOBLIN_UP_WALK1 = [
  '   0NNNNNNN0    ',
  '  0NnNNNNnNN0   ',
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ',
  '   0NNnnnnN0    ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  ' 0NNnnnnnnnNN0  ',
  ' 0kKKnnnnnkKK0  ',
  ' 0kKKnnnnn0KK0  ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  '  0NNNnnnNNN0   ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '  0NNN00NNN0    ',
];

export const GOBLIN_UP_WALK2 = [
  '   0NNNNNNN0    ',
  '  0NnNNNNnNN0   ',
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ',
  '   0NNnnnnN0    ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  ' 0NNnnnnnnnNN0  ',
  ' 0kKKnnnnnkKK0  ',
  ' 0kKKnnnnn0KK0  ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  '  0NNNnnnNNN0   ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0N0  0NN0    ',
  '   0N0  0NN0    ',
  '  0NN0  0NNN0   ',
];

export const GOBLIN_UP_WALK3 = GOBLIN_UP_WALK1;

export const GOBLIN_UP_ATK0 = [
  '0kK0 0NNNNNNN0  ', // club raised up-left
  '0kK0NnNNNNnNN0  ',
  '0kK0NnnnnnnnN0  ',
  ' 0kKNnnnnnnnN0  ',
  '  0nNnnnnnnnN0  ',
  '  0nNnnnnnnnN0  ',
  '   0nNNnnnnN0   ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  ' 0NNnnnnnnnNN0  ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  '  0NNNnnnNNN0   ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '  0NNN00NNN0    ',
];

export const GOBLIN_UP_ATK1 = GOBLIN_UP_ATK0;

// ── GOBLIN RIGHT ─────────────────────────────────────────
export const GOBLIN_RIGHT_WALK0 = [
  '    0NNNNNNN0   ',
  '   0NnNNNNNnN0  ',
  '   0NnnnnnnNN0  ',
  '   0NnnnnnNNN0  ', // side profile no front eye visible
  '   0NnnnnNNN0   ',
  '   0NnnnnnnN0   ',
  '    0NNnnnN0    ',
  '   0nnnnnnnN0   ',
  '   0nnnnnnnN0   ',
  '   0nnnnnnnN00k0', // club arm extends right
  '   0nnnnnnn00kK0',
  '   0nnnnnnnn0kK0',
  '   0nnnnnnnN0   ',
  '   0nnnnnnnN0   ',
  '   0NNNnnnNN0   ',
  '    0NN0 0NN0   ',
  '    0NN0 0NN0   ',
  '    0NN00bNN0   ', // front leg forward
  '    0NN0 0NN0   ',
  '   0NNN0 0NNN0  ',
];

export const GOBLIN_RIGHT_WALK1 = [
  '    0NNNNNNN0   ',
  '   0NnNNNNNnN0  ',
  '   0NnnnnnnNN0  ',
  '   0NnnnnnNNN0  ',
  '   0NnnnnNNN0   ',
  '   0NnnnnnnN0   ',
  '    0NNnnnN0    ',
  '   0nnnnnnnN0   ',
  '   0nnnnnnnN0   ',
  '   0nnnnnnnN00k0',
  '   0nnnnnnn00kK0',
  '   0nnnnnnnn0kK0',
  '   0nnnnnnnN0   ',
  '   0nnnnnnnN0   ',
  '   0NNNnnnNN0   ',
  '    0NN0 0NN0   ',
  '    0NN0 0NN0   ',
  '    0NN0 0NN0   ',
  '    0NN0 0NN0   ',
  '   0NNN00NNN0   ',
];

export const GOBLIN_RIGHT_WALK2 = [
  '    0NNNNNNN0   ',
  '   0NnNNNNNnN0  ',
  '   0NnnnnnnNN0  ',
  '   0NnnnnnNNN0  ',
  '   0NnnnnNNN0   ',
  '   0NnnnnnnN0   ',
  '    0NNnnnN0    ',
  '   0nnnnnnnN0   ',
  '   0nnnnnnnN0   ',
  '   0nnnnnnnN00k0',
  '   0nnnnnnn00kK0',
  '   0nnnnnnnn0kK0',
  '   0nnnnnnnN0   ',
  '   0nnnnnnnN0   ',
  '   0NNNnnnNN0   ',
  '    0NN0 0NN0   ',
  '    0NN0 0NN0   ',
  '   0NNb0 0NN0   ', // back leg forward
  '   0NNN0 0NN0   ',
  '  0NNN00 0NNN0  ',
];

export const GOBLIN_RIGHT_WALK3 = GOBLIN_RIGHT_WALK1;

export const GOBLIN_RIGHT_ATK0 = [
  '    0NNNNNNN0   ',
  '   0NnNNNNNnN0  ',
  '   0NnnnnnnNN0  ',
  '   0NnnnynNNN0  ', // eye visible in attack face
  '   0NnnnnNNN0   ',
  '   0NnnnnnnN0   ',
  '    0NNnnnN0    ',
  '   0nnnnnnnN0   ',
  '   0nnnnnnn0ss0 ', // arm extends right
  '   0nnnnnnn0ss00', // arm+hand
  '   0nnnnnnn00kK0',
  '   0nnnnnnnn0KK0', // club tip right
  '   0nnnnnnnN0kK0',
  '   0nnnnnnnN0   ',
  '   0NNNnnnNN0   ',
  '    0NN0 0NN0   ',
  '    0NN0 0NN0   ',
  '    0NN0 0NN0   ',
  '    0NN0 0NN0   ',
  '   0NNN00NNN0   ',
];

export const GOBLIN_RIGHT_ATK1 = [
  '    0NNNNNNN0   ',
  '   0NnNNNNNnN0  ',
  '   0NnnnnnnNN0  ',
  '   0NnnnynNNN0  ',
  '   0NnnnnNNN0   ',
  '   0NnnnnnnN0   ',
  '    0NNnnnN0    ',
  '   0nnnnnnnN0   ',
  '   0nnnnnnn0ss0 ',
  '   0nnnnnnn0ss0k', // club fully extended
  '   0nnnnnnn0000kK',
  '   0nnnnnnnN000KK',
  '   0nnnnnnnN0   ',
  '   0nnnnnnnN0   ',
  '   0NNNnnnNN0   ',
  '    0NN0 0NN0   ',
  '    0NN0 0NN0   ',
  '    0NN0 0NN0   ',
  '    0NN0 0NN0   ',
  '   0NNN00NNN0   ',
];

// Left is right flipped
export const GOBLIN_LEFT_WALK0 = GOBLIN_RIGHT_WALK0;
export const GOBLIN_LEFT_WALK1 = GOBLIN_RIGHT_WALK1;
export const GOBLIN_LEFT_WALK2 = GOBLIN_RIGHT_WALK2;
export const GOBLIN_LEFT_WALK3 = GOBLIN_RIGHT_WALK3;
export const GOBLIN_LEFT_ATK0  = GOBLIN_RIGHT_ATK0;
export const GOBLIN_LEFT_ATK1  = GOBLIN_RIGHT_ATK1;

// ── GOBLIN HURT ──────────────────────────────────────────
export const GOBLIN_HURT = [
  '   0NNNNNNN0    ',
  '  0NnNNNNnNN0   ',
  '  0NnnnnnnnN0   ',
  '  0Nny0y0ynN0   ', // eyes wide
  '  0NnnnnnnnN0   ',
  '  0NnnnnnnnN0   ',
  '   0nnnnnnN0    ',
  '  0nnnnnnnnn0   ',
  ' 0NnnnnnnnnNN0  ', // arms up
  '0NNnnnnnnnNNN0  ',
  '0kKKnnnnnkKKN0  ',
  ' 0kKnnnnnkK0    ',
  '  0nnnnnnnnn0   ',
  '  0nnnnnnnnn0   ',
  '  0NNNnnnNNN0   ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '   0NN0 0NN0    ',
  '  0NNN00NNN0    ',
  ' 0NNNN00NNNN0   ',
];
