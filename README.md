# Beyond Oasis — browser explorer

A small experiment around **Beyond Oasis** (Sega Mega Drive, 1994): extract sprites from the ROM and render an ogre demo entirely in the browser.

## What's inside

- `index.html` + `js/` — static page that renders the extracted ogre sprite in a `<canvas>`
- `extract_sprites.py` — Python script that pulls sprite tiles from the ROM
- `extracted/` — extracted sprite sheets
- `Beyond Oasis (USA).gen` — ROM file (not committed if licensing matters in your fork — see notes)

## Run locally

```bash
python -m http.server 8000
# open http://localhost:8000
```

## Status

Toy / personal sandbox. Not actively developed.
