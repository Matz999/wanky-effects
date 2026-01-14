// pixelizer.js
const imgInput1 = document.getElementById('imgInput1');
const pixelSizeInput1 = document.getElementById('pixelSize1');
const pixelizeBtn1 = document.getElementById('lineBtn');
const canvas1 = document.getElementById('canvas1');
const ctx1 = canvas.getContext('2d');
let img1 = new Image();

imgInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(evt) {
    img.src = evt.target.result;
  };
  reader.readAsDataURL(file);
});

img.onload = function() {
  canvas.width = img.width;
  canvas.height = img.height;
  ctx.drawImage(img, 0, 0);
};

pixelizeBtn.addEventListener('click', () => {
  if (!img.src) return;
  const pixelSize = parseInt(pixelSizeInput.value, 10);
  pixelizeImage(pixelSize);
});

function pixelizeImage(pixelSize) {
  const width = canvas.width;
  const height = canvas.height;
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // First, collect all circle centers and their colors
  const circles = [];
  for (let y = 0; y < height; y += pixelSize) {
    for (let x = 0; x < width; x += pixelSize) {
      // Average RGB in the block
      let r = 0, g = 0, b = 0, count = 0;
      for (let dy = 0; dy < pixelSize; dy++) {
        for (let dx = 0; dx < pixelSize; dx++) {
          const px = x + dx;
          const py = y + dy;
          if (px < width && py < height) {
            const idx = (py * width + px) * 4;
            r += data[idx];
            g += data[idx + 1];
            b += data[idx + 2];
            count++;
          }
        }
      }
      r = Math.round(r / count);
      g = Math.round(g / count);
      b = Math.round(b / count);
      const darken = (v) => Math.max(0, Math.round(v * 0.9));
      const dr = darken(r);
      const dg = darken(g);
      const db = darken(b);
      const cx = x + pixelSize / 2;
      const cy = y + pixelSize / 2;
      const radius = pixelSize / 2.2;
      circles.push({cx, cy, dr, dg, db, radius});
    }
  }

  // Draw squares and circles (with inner shadow)
  let i = 0;
  for (let y = 0; y < height; y += pixelSize) {
    for (let x = 0; x < width; x += pixelSize) {
      // Get color and circle info
      const {cx, cy, dr, dg, db, radius} = circles[i];
      // Fill block with average color and shadow
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.1)';
      ctx.shadowBlur = pixelSize / 4;
      ctx.shadowOffsetX = pixelSize / 8;
      ctx.shadowOffsetY = pixelSize / 8;
      ctx.fillStyle = `rgb(${Math.round(dr/0.9)},${Math.round(dg/0.9)},${Math.round(db/0.9)})`;
      ctx.fillRect(x, y, pixelSize, pixelSize);
      ctx.restore();

      // Draw circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
      ctx.fillStyle = `rgb(${dr},${dg},${db})`;
      ctx.fill();

      // Inner shadow using radial gradient
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius);
      grad.addColorStop(0, (`rgba(${dr},${dg},${db},0.5)`));
      grad.addColorStop(1, (`rgba(${dr},${dg},${db},0)`));
      ctx.globalCompositeOperation = 'source-atop';
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();
      i++;
    }
  }

  // Draw lines from each circle to its closest neighbor
  for (let i = 0; i < circles.length; i++) {
    const c1 = circles[i];
    let minDist = Infinity;
    let closest = null;
    for (let j = 0; j < circles.length; j++) {
      if (i === j) continue;
      const c2 = circles[j];
      const dist = Math.hypot(c1.cx - c2.cx, c1.cy - c2.cy);
      if (dist < minDist) {
        minDist = dist;
        closest = c2;
      }
    }
    if (closest) {
      ctx.save();
      ctx.strokeStyle = `rgb(${c1.dr},${c1.dg},${c1.db})`;
      ctx.lineWidth = Math.max(1, pixelSize / 8);
      ctx.beginPath();
      ctx.moveTo(c1.cx, c1.cy);
      ctx.lineTo(closest.cx, closest.cy);
      ctx.stroke();
      ctx.restore();
    }
  }
    }
  
