"""
Beyond Oasis (USA).gen - Sprite & Tile Extractor
Extracts all 8x8 tiles and palettes from Sega Genesis ROM
"""
import struct
import os
from PIL import Image

ROM_PATH = "Beyond Oasis (USA).gen"
OUT_DIR  = "extracted"
os.makedirs(OUT_DIR, exist_ok=True)

# ── Genesis colour helper ────────────────────────────────────────────────────
def gen_color(word):
    """Convert 9-bit Genesis BGR word → (R,G,B) 0-255"""
    b = ((word >> 1) & 7) * 36
    g = ((word >> 5) & 7) * 36
    r = ((word >> 9) & 7) * 36
    return (r, g, b)

# ── Decode one 8×8 4bpp tile ─────────────────────────────────────────────────
def decode_tile(data, offset):
    pixels = []
    for row in range(8):
        byte_offset = offset + row * 4
        if byte_offset + 4 > len(data):
            pixels.extend([0] * 8)
            continue
        for byte in data[byte_offset:byte_offset + 4]:
            pixels.append((byte >> 4) & 0xF)
            pixels.append(byte & 0xF)
    return pixels  # 64 palette-index values

# ── Apply palette to pixel indices ───────────────────────────────────────────
def apply_palette(pixels, palette, transparent_index=0):
    rgba = []
    for p in pixels:
        if p == transparent_index:
            rgba.append((0, 0, 0, 0))
        else:
            r, g, b = palette[p] if p < len(palette) else (0, 0, 0)
            rgba.append((r, g, b, 255))
    return rgba

# ── Find palette blocks in ROM ───────────────────────────────────────────────
def find_palettes(rom):
    """
    Genesis palettes are 16×2-byte words (32 bytes per palette line).
    We scan for plausible Genesis colour words (bits 0 and upper bits zeroed).
    Returns list of (offset, [[r,g,b]×16]) tuples.
    """
    palettes = []
    for i in range(0, len(rom) - 32, 2):
        block = []
        valid = True
        for j in range(16):
            w = struct.unpack_from('>H', rom, i + j * 2)[0]
            # Valid Genesis colour: bits 15-13 and bit 0 should be 0
            if w & 0xE001:
                valid = False
                break
            block.append(gen_color(w))
        if valid:
            palettes.append((i, block))
    return palettes

# ── Build tile sheet for a given palette ─────────────────────────────────────
def build_sheet(tiles_data, palette, tiles_per_row=64):
    n = len(tiles_data) // 32
    rows = (n + tiles_per_row - 1) // tiles_per_row
    img = Image.new('RGBA', (tiles_per_row * 8, rows * 8), (0, 0, 0, 0))
    for idx in range(n):
        pixels = decode_tile(tiles_data, idx * 32)
        rgba   = apply_palette(pixels, palette)
        tile   = Image.new('RGBA', (8, 8))
        tile.putdata(rgba)
        x = (idx % tiles_per_row) * 8
        y = (idx // tiles_per_row) * 8
        img.paste(tile, (x, y))
    return img, n

# ── Main extraction ───────────────────────────────────────────────────────────
with open(ROM_PATH, 'rb') as f:
    rom = f.read()

print(f"ROM size: {len(rom):,} bytes")

# Find all palettes
palettes = find_palettes(rom)
print(f"Found {len(palettes)} potential palettes")

# Pick the most visually diverse palettes (by colour variance)
def palette_score(pal):
    vals = [r + g + b for r, g, b in pal]
    return max(vals) - min(vals)

# Sort by variety and take top ones + evenly spaced
palettes.sort(key=lambda x: -palette_score(x[1]))
good_palettes = palettes[:20]

# Also grab palettes from fixed ROM locations (common Genesis pattern)
# Header ends at 0x200; tile data often starts around 0x200-0x400
# Look for palette tables near known data sections
header_area = [(i, p) for i, p in palettes if 0x200 <= i <= 0x4000][:10]
for hp in header_area:
    if hp not in good_palettes:
        good_palettes.append(hp)

print(f"Using {len(good_palettes)} palettes for extraction")

# ── Extract tiles using top palettes ─────────────────────────────────────────
# Split ROM into chunks for manageable sheets (every 256KB)
CHUNK = 256 * 1024
chunks = [rom[i:i+CHUNK] for i in range(0, len(rom), CHUNK)]

for chunk_idx, chunk_data in enumerate(chunks):
    for pal_rank, (pal_offset, palette) in enumerate(good_palettes[:5]):
        sheet, n_tiles = build_sheet(chunk_data, palette, tiles_per_row=64)
        fname = f"{OUT_DIR}/tiles_chunk{chunk_idx:02d}_pal{pal_rank:02d}.png"
        sheet.save(fname)
        if pal_rank == 0:
            print(f"  Chunk {chunk_idx}: {n_tiles} tiles → {fname}")

# ── Also: extract sprites (raw tile dump, grayscale) ─────────────────────────
grayscale_pal = [(i * 17, i * 17, i * 17) for i in range(16)]  # 0..255
full_sheet, total = build_sheet(rom, grayscale_pal, tiles_per_row=128)
full_sheet.save(f"{OUT_DIR}/ALL_TILES_GRAYSCALE.png")
print(f"\nGrayscale dump: {total} tiles → {OUT_DIR}/ALL_TILES_GRAYSCALE.png")

# ── Save palette swatches ─────────────────────────────────────────────────────
swatch = Image.new('RGB', (16 * 16, len(good_palettes) * 16))
for row, (off, pal) in enumerate(good_palettes):
    for col, (r, g, b) in enumerate(pal):
        for py in range(16):
            for px in range(16):
                swatch.putpixel((col * 16 + px, row * 16 + py), (r, g, b))
swatch.save(f"{OUT_DIR}/PALETTES.png")
print(f"Palettes swatch → {OUT_DIR}/PALETTES.png")

print("\nDone! Open the extracted/ folder to view tiles.")
print("Look at tiles_chunk00_pal00.png through tiles_chunk03_pal04.png")
print("Find the Ogre character tiles visually, then tell me which sheet/row they're on.")
