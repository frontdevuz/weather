/**
 * Simplified geographic continent outlines in [lon, lat] degrees
 * used to render a clean, license-free procedural Earth texture on Canvas.
 */
export const CONTINENT_POLYGONS = [
  // North America
  [
    [-168, 65], [-160, 71], [-135, 70], [-125, 72], [-95, 74], [-80, 70],
    [-65, 62], [-54, 52], [-60, 46], [-70, 42], [-76, 35], [-81, 25],
    [-88, 22], [-97, 26], [-97, 18], [-88, 16], [-83, 10], [-78, 8],
    [-85, 11], [-94, 15], [-105, 20], [-112, 28], [-117, 32], [-124, 40],
    [-125, 49], [-136, 58], [-152, 60], [-165, 55],
  ],
  // Greenland
  [
    [-52, 60], [-42, 60], [-20, 70], [-18, 81], [-45, 83], [-68, 77], [-56, 68],
  ],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -14],
    [-40, -22], [-48, -28], [-54, -34], [-62, -41], [-67, -50], [-69, -55],
    [-74, -52], [-74, -42], [-72, -30], [-70, -18], [-77, -12], [-81, -5], [-79, 2],
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [6, 60],
    [15, 68], [28, 71], [42, 68], [60, 68], [58, 56], [48, 46], [38, 45],
    [29, 41], [24, 37], [16, 38], [12, 44], [5, 43], [-2, 36],
  ],
  // Great Britain & Ireland
  [
    [-6, 50], [1, 51], [0, 58], [-6, 58], [-8, 54], [-10, 52],
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-6, 36], [10, 37], [12, 33], [24, 32], [33, 31],
    [43, 12], [51, 12], [41, -2], [40, -15], [35, -25], [27, -34], [18, -35],
    [14, -22], [12, -12], [9, 4], [2, 6], [-8, 5], [-16, 11],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -13], [48, -12], [44, -18],
  ],
  // Asia
  [
    [27, 41], [36, 36], [35, 30], [43, 13], [59, 22], [52, 26], [60, 25],
    [68, 23], [77, 8], [82, 16], [89, 22], [98, 16], [104, 2], [104, 10],
    [109, 13], [108, 21], [121, 24], [122, 31], [120, 39], [129, 35],
    [131, 43], [141, 52], [160, 58], [175, 66], [162, 70], [130, 73],
    [104, 77], [78, 73], [60, 68], [58, 50], [48, 46], [39, 45],
  ],
  // Japan
  [
    [130, 31], [136, 34], [141, 38], [145, 44], [140, 42], [135, 36],
  ],
  // Indonesia / Maritime SE Asia
  [
    [96, 5], [105, -6], [114, -8], [118, -3], [116, 4], [102, 1],
  ],
  // Australia
  [
    [114, -22], [122, -17], [130, -12], [136, -12], [142, -11], [146, -18],
    [153, -28], [150, -37], [140, -38], [131, -32], [121, -34], [115, -34],
  ],
  // Antarctica (rim)
  [
    [-180, -72], [-120, -74], [-60, -64], [0, -70], [60, -68], [120, -67], [180, -72],
    [180, -90], [-180, -90],
  ],
];

export function generateProceduralEarthCanvasTexture() {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Deep ocean bathymetry gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0c234a');
  oceanGrad.addColorStop(0.5, '#0b356b');
  oceanGrad.addColorStop(1, '#081b3d');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle lat/lon graticule lines
  ctx.strokeStyle = 'rgba(148, 197, 255, 0.12)';
  ctx.lineWidth = 1;
  for (let lon = -150; lon <= 150; lon += 30) {
    const x = ((lon + 180) / 360) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = ((90 - lat) / 180) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Draw continents
  const toXY = (lon, lat) => [((lon + 180) / 360) * width, ((90 - lat) / 180) * height];

  CONTINENT_POLYGONS.forEach((ring, idx) => {
    ctx.beginPath();
    ring.forEach(([lon, lat], pIdx) => {
      const [x, y] = toXY(lon, lat);
      if (pIdx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();

    const isIce = idx === 1 || idx === CONTINENT_POLYGONS.length - 1;
    ctx.fillStyle = isIce ? '#cbd5e1' : '#1e5b53';
    ctx.fill();
    ctx.strokeStyle = isIce ? '#e2e8f0' : '#38bdf8';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  });

  return canvas;
}
