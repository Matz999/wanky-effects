# Image Effect Generator

Dead-simple local tool to apply stylized effects to images using HTML5 Canvas.

Files
- `index.html` — UI and controls.
- `pixelizer.js` — All effect implementations (Pixelizer, Liner, Randomized Jitter, Voronoi Cells, Wave Distortion, Mosaic Tiles) and save snapshot.

Quick start
1. Open `index.html` in a modern browser (double-click the file). For best results, serve the folder with a local server (e.g., `npx http-server` or VS Code Live Server) to avoid any browser file restrictions.
2. Click "Choose File" and pick an image.
3. Set "Pixel Size" and choose an Effect from the dropdown.
4. Click "Apply" to generate the effect.
5. Click "Save Snapshot" to download the resulting image as `snapshot.png`.

<img width="945" height="412" alt="screenmd" src="https://github.com/user-attachments/assets/dd5194aa-b947-41e8-83cd-0cd6af120cba" />


Notes
- Large images and small pixel sizes increase processing time and may be slow in the browser.
- To iterate, save a snapshot and re-open it (or run multiple effects sequentially).

License
Use freely for personal or educational projects.

