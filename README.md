MGS PS1 Card Slider UI Demo

This is a small static demo that reproduces the card-slider menu UI from Metal Gear Solid (PS1).

Files:
- `index.html` - demo page
- `styles.css` - layout and 3D styling
- `script.js` - navigation and controls (keyboard, mouse wheel, touch, basic gamepad)

How to run:
- Open `index.html` in a modern browser. For gamepad support and to avoid cross-origin issues, it's recommended to serve over a local static server.

Quick serve (Python 3):

```powershell
python -m http.server 8000; Start-Process http://localhost:8000
```

Notes:
- This is a visual demo, not a production component. It focuses on look-and-feel and simple interactions.
- Next steps: add images, sound effects, focus outlines, and finer animation timing to match the original exactly.

Repository
----------
This project is published to GitHub: https://github.com/MetricMike1991/mgs-menu
