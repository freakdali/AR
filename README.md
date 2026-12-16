# AR layers

A browser-based AR platform prototype, similar to Artivive. Upload an artwork image, add video and 3D (.glb) layers, place them in a 3D preview, save it as a project and share its link or QR code. Visitors open the link on a phone and see the layers on the real artwork. No app needed.

Built with [MindAR](https://github.com/hiukim/mind-ar-js) (image tracking) and [three.js](https://threejs.org), hosted on GitHub Pages.

- **Editor:** https://freakdali.github.io/AR/
- **Viewer:** `https://freakdali.github.io/AR/view.html?p=PROJECT-ID`

## How projects are stored
Saving commits the files into this repo under `projects/<id>/`:
`project.json` (scene), `target.mind` (precompiled tracking data), `art.jpg`, and the layer files. `projects/index.json` lists all projects. The editor writes them with a fine-grained GitHub token (this repo only, Contents read & write) that stays in your browser.

## Limits
- GitHub files must be under 100 MB; keep videos under ~25 MB for fast loading.
- 3D models must be a single `.glb` (no Draco compression).
- GitHub Pages takes about a minute to publish each save.
