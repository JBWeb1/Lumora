# Promo video

`lumora-promo.mp4`: 70 s, 1920×1080, with a synthesised soundtrack (no samples, no licences).

To remake it (with `npm start` running), work in a scratch folder holding copies of these files:

1. `node capture.mjs`: screenshots of each feature into `shots/` (needs Playwright)
2. `python3 audio.py`: music and sound effects into `soundtrack.wav` (needs numpy and scipy)
3. Copy `assets/logo-512.png` next to them, then build `stage-built.html` by replacing
   `const cfg = SCENES;` in `stage.html` with the contents of `scenes.json`
4. `node render.mjs video`: renders the frames and encodes the MP4 with ffmpeg

The scene list, timings and captions are in `scenes.json`.
