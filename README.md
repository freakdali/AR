# AR layers

A browser-based AR prototype, similar to Artivive. Upload an artwork image, add video and 3D (.glb) layers, place them in a 3D preview, then point a phone at the real artwork to see the layers on it. No app needed.

Built with [MindAR](https://github.com/hiukim/mind-ar-js) (image tracking) and [three.js](https://threejs.org).

**Live site:** https://freakdali.github.io/AR/

## Try it
1. Open the site on a laptop and tap **Show full screen** to display the demo artwork.
2. Open the same site on your phone, tap **Start AR**, allow the camera, and point it at the screen.

## Limits of this prototype
- Scenes are not saved; set them up on the device you scan with.
- 3D models must be a single `.glb` (no Draco compression).
- No transparent video yet.
