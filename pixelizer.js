// pixelizer.js

const imgInput = document.getElementById('imgInput');
const pixelSizeInput = document.getElementById('pixelSize');
const effectSelect = document.getElementById('effectSelect');
const applyBtn = document.getElementById('applyBtn');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const saveBtn = document.getElementById('saveBtn');
// Save Snapshot Button Handler
saveBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'snapshot.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});
let img = new Image();
let imgLoaded = false;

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
  imgLoaded = true;
};



applyBtn.addEventListener('click', () => {
  if (!imgLoaded) return;
  const pixelSize = parseInt(pixelSizeInput.value, 10);
  const effect = effectSelect.value;
  if (effect === 'pixelizer') {
    pixelizeImage(pixelSize);
  } else if (effect === 'liner') {
    linerImage(pixelSize);
  } else if (effect === 'jitter') {
    jitterImage(pixelSize);
  } else if (effect === 'voronoi') {
    voronoiImage(pixelSize);
  } else if (effect === 'wave') {
    waveImage(pixelSize);
  } else if (effect === 'mosaic') {
    mosaicImage(pixelSize);
  }
// Mosaic Tiles Effect
function mosaicImage(pixelSize) {
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  // Choose a set of ASCII characters for tiles, from dark to light
  const chars = ['@', '#', 'S', '%', '?', '*', '+', ';', ':', ',', '.'];
  for (let y = 0; y < height; y += pixelSize) {
    for (let x = 0; x < width; x += pixelSize) {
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
      // Pick character based on brightness
      const brightness = (r + g + b) / 3;
      let charIdx = Math.floor((brightness / 256) * chars.length);
      if (charIdx >= chars.length) charIdx = chars.length - 1;
      const char = chars[charIdx];
      ctx.save();
      ctx.font = `${pixelSize}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillText(char, x + pixelSize / 2, y + pixelSize / 2);
      ctx.restore();
    }
  }
}
// Wave Distortion Effect
function waveImage(pixelSize) {
  const width = canvas.width;
  const height = canvas.height;
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const amplitude = pixelSize * 1.5; // wave height
  const frequency = 2 * Math.PI / (width / 2); // wave frequency
  for (let y = 0; y < height; y += pixelSize) {
    for (let x = 0; x < width; x += pixelSize) {
      // Calculate wave offset
      const offsetX = Math.round(amplitude * Math.sin(frequency * y));
      const offsetY = Math.round(amplitude * Math.cos(frequency * x));
      // Sample color from distorted position
      let r = 0, g = 0, b = 0, count = 0;
      for (let dy = 0; dy < pixelSize; dy++) {
        for (let dx = 0; dx < pixelSize; dx++) {
          let px = x + dx + offsetX;
          let py = y + dy + offsetY;
          if (px >= 0 && px < width && py >= 0 && py < height) {
            const idx = (py * width + px) * 4;
            r += data[idx];
            g += data[idx + 1];
            b += data[idx + 2];
            count++;
          }
        }
      }
      if (count > 0) {
        r = Math.round(r / count);
        g = Math.round(g / count);
        b = Math.round(b / count);
      } else {
        r = g = b = 0;
      }
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.1)';
      ctx.shadowBlur = pixelSize / 4;
      ctx.shadowOffsetX = pixelSize / 8;
      ctx.shadowOffsetY = pixelSize / 8;
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, y, pixelSize, pixelSize);
      ctx.restore();
    }
  }
}
});
// Voronoi Cells Effect
function voronoiImage(pixelSize) {
  const width = canvas.width;
  const height = canvas.height;
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  // Generate random seed points
  const numSeedsX = Math.ceil(width / pixelSize);
  const numSeedsY = Math.ceil(height / pixelSize);
  const numSeeds = numSeedsX * numSeedsY;
  const seeds = [];
  for (let i = 0; i < numSeeds; i++) {
    const sx = Math.random() * width;
    const sy = Math.random() * height;
    seeds.push({x: sx, y: sy, r: 0, g: 0, b: 0, count: 0});
  }
  // Assign each pixel to the closest seed and accumulate color
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let minDist = Infinity;
      let minIdx = 0;
      for (let i = 0; i < seeds.length; i++) {
        const dx = x - seeds[i].x;
        const dy = y - seeds[i].y;
        const dist = dx * dx + dy * dy;
        if (dist < minDist) {
          minDist = dist;
          minIdx = i;
        }
      }
      const idx = (y * width + x) * 4;
      seeds[minIdx].r += data[idx];
      seeds[minIdx].g += data[idx + 1];
      seeds[minIdx].b += data[idx + 2];
      seeds[minIdx].count++;
    }
  }
  // Compute average color for each seed
  for (let i = 0; i < seeds.length; i++) {
    if (seeds[i].count > 0) {
      seeds[i].r = Math.round(seeds[i].r / seeds[i].count);
      seeds[i].g = Math.round(seeds[i].g / seeds[i].count);
      seeds[i].b = Math.round(seeds[i].b / seeds[i].count);
    }
  }
  // Draw the Voronoi cells
  const outImage = ctx.createImageData(width, height);
  const outData = outImage.data;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let minDist = Infinity;
      let minIdx = 0;
      for (let i = 0; i < seeds.length; i++) {
        const dx = x - seeds[i].x;
        const dy = y - seeds[i].y;
        const dist = dx * dx + dy * dy;
        if (dist < minDist) {
          minDist = dist;
          minIdx = i;
        }
      }
      const idx = (y * width + x) * 4;
      outData[idx] = seeds[minIdx].r;
      outData[idx + 1] = seeds[minIdx].g;
      outData[idx + 2] = seeds[minIdx].b;
      outData[idx + 3] = 255;
    }
  }
  ctx.putImageData(outImage, 0, 0);
}
// Randomized Jitter Effect
function jitterImage(pixelSize) {
  const width = canvas.width;
  const height = canvas.height;
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const circles = [];
  for (let y = 0; y < height; y += pixelSize) {
    for (let x = 0; x < width; x += pixelSize) {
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
      const darken = v => Math.max(0, Math.round(v * 0.9));
      const dr = darken(r), dg = darken(g), db = darken(b);
      // Jitter: random offset within block, but not outside
      const jitterRange = pixelSize * 0.3;
      const cx = x + pixelSize / 2 + (Math.random() - 0.5) * jitterRange;
      const cy = y + pixelSize / 2 + (Math.random() - 0.5) * jitterRange;
      const radius = pixelSize / 2.2;
      circles.push({cx, cy, dr, dg, db, radius, x, y});
    }
  }
  // Draw squares and jittered circles
  for (let i = 0; i < circles.length; i++) {
    const {x, y, cx, cy, dr, dg, db, radius} = circles[i];
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.1)';
    ctx.shadowBlur = pixelSize / 4;
    ctx.shadowOffsetX = pixelSize / 8;
    ctx.shadowOffsetY = pixelSize / 8;
    ctx.fillStyle = `rgb(${Math.round(dr/0.9)},${Math.round(dg/0.9)},${Math.round(db/0.9)})`;
    ctx.fillRect(x, y, pixelSize, pixelSize);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.fillStyle = `rgb(${dr},${dg},${db})`;
    ctx.fill();
    const grad = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius);
    grad.addColorStop(0, `rgba(${dr},${dg},${db},0.5)`);
    grad.addColorStop(1, `rgba(${dr},${dg},${db},0)`);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();
  }
}


function pixelizeImage(pixelSize) {
  const width = canvas.width;
  const height = canvas.height;
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const circles = [];
  for (let y = 0; y < height; y += pixelSize) {
    for (let x = 0; x < width; x += pixelSize) {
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
      const darken = v => Math.max(0, Math.round(v * 0.9));
      const dr = darken(r), dg = darken(g), db = darken(b);
      const cx = x + pixelSize / 2;
      const cy = y + pixelSize / 2;
      const radius = pixelSize / 2.2;
      circles.push({cx, cy, dr, dg, db, radius});
    }
  }
  let i = 0;
  for (let y = 0; y < height; y += pixelSize) {
    for (let x = 0; x < width; x += pixelSize) {
      const {cx, cy, dr, dg, db, radius} = circles[i];
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.1)';
      ctx.shadowBlur = pixelSize / 4;
      ctx.shadowOffsetX = pixelSize / 8;
      ctx.shadowOffsetY = pixelSize / 8;
      ctx.fillStyle = `rgb(${Math.round(dr/0.9)},${Math.round(dg/0.9)},${Math.round(db/0.9)})`;
      ctx.fillRect(x, y, pixelSize, pixelSize);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
      ctx.fillStyle = `rgb(${dr},${dg},${db})`;
      ctx.fill();
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius);
      grad.addColorStop(0, `rgba(${dr},${dg},${db},0.5)`);
      grad.addColorStop(1, `rgba(${dr},${dg},${db},0)`);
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

function linerImage(pixelSize) {
  const width = canvas.width;
  const height = canvas.height;
  ctx.drawImage(img, 0, 0);
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  const circles = [];
  for (let y = 0; y < height; y += pixelSize) {
    for (let x = 0; x < width; x += pixelSize) {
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
      const darken = v => Math.max(0, Math.round(v * 0.9));
      const dr = darken(r), dg = darken(g), db = darken(b);
      const cx = x + pixelSize / 2;
      const cy = y + pixelSize / 2;
      const radius = pixelSize / 2.2;
      circles.push({cx, cy, dr, dg, db, radius});
    }
  }
  let i = 0;
  for (let y = 0; y < height; y += pixelSize) {
    for (let x = 0; x < width; x += pixelSize) {
      const {cx, cy, dr, dg, db, radius} = circles[i];
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.1)';
      ctx.shadowBlur = pixelSize / 4;
      ctx.shadowOffsetX = pixelSize / 8;
      ctx.shadowOffsetY = pixelSize / 8;
      ctx.fillStyle = `rgb(${Math.round(dr/0.9)},${Math.round(dg/0.9)},${Math.round(db/0.9)})`;
      ctx.fillRect(x, y, pixelSize, pixelSize);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
      ctx.fillStyle = `rgb(${dr},${dg},${db})`;
      ctx.fill();
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.6, cx, cy, radius);
      grad.addColorStop(0, `rgba(${dr},${dg},${db},0.5)`);
      grad.addColorStop(1, `rgba(${dr},${dg},${db},0)`);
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
  for (let i = 0; i < circles.length; i++) {
    const c1 = circles[i];
    // Closest on same row (x axis)
    let minDistX = Infinity;
    let closestX = null;
    // Closest on same column (y axis)
    let minDistY = Infinity;
    let closestY = null;
    for (let j = 0; j < circles.length; j++) {
      if (i === j) continue;
      const c2 = circles[j];
      // Same row (y coordinate)
      if (c2.cy === c1.cy) {
        const distX = Math.abs(c1.cx - c2.cx);
        if (distX < minDistX) {
          minDistX = distX;
          closestX = c2;
        }
      }
      // Same column (x coordinate)
      if (c2.cx === c1.cx) {
        const distY = Math.abs(c1.cy - c2.cy);
        if (distY < minDistY) {
          minDistY = distY;
          closestY = c2;
        }
      }
    }
    // Draw line to closest on x axis
    if (closestX) {
      ctx.save();
      ctx.strokeStyle = `rgb(${c1.dr},${c1.dg},${c1.db})`;
      ctx.lineWidth = Math.max(1, pixelSize / 8);
      ctx.beginPath();
      ctx.moveTo(c1.cx, c1.cy * 1.01);
      ctx.lineTo(closestX.cx  * 2, closestX.cy);
      ctx.stroke();
      ctx.restore();
    }
    // Draw line to closest on y axis
    if (closestY) {
      ctx.save();
      ctx.strokeStyle = `rgb(${c1.dr},${c1.dg},${c1.db})`;
      ctx.lineWidth = Math.max(1, pixelSize / 8);
      ctx.beginPath();
      ctx.moveTo(c1.cx, c1.cy * 1.01);
      ctx.lineTo(closestY.cx, closestY.cy * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}
  
