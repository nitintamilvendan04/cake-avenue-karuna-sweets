import * as THREE from 'three';

/**
 * Procedural PBR-friendly CanvasTextures modeled directly from the real
 * Karuna Cake & Sweets / Cake Avenue photographs (Bus Stand, Vaniyambadi).
 */

/**
 * Dark slate-green / charcoal marble floor tiles with rotated small white/cream
 * diamond inlays at every intersection — distinctive signature from Photo 2!
 */
export function createFloorTileTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Dark mottled green-slate marble base matching Photo 2
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#3e504c');
  grad.addColorStop(0.5, '#2b3937');
  grad.addColorStop(1, '#374844');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle organic marble clouding & veins
  for (let i = 0; i < 64; i++) {
    const x = (i * 89) % size;
    const y = (i * 157) % size;
    const r = 28 + (i % 5) * 18;
    const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
    rg.addColorStop(0, i % 2 === 0 ? 'rgba(104, 126, 120, 0.24)' : 'rgba(18, 25, 24, 0.28)');
    rg.addColorStop(1, 'rgba(48, 62, 59, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(162, 180, 172, 0.16)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 10; i++) {
    ctx.beginPath();
    ctx.moveTo(0, (i * 58) % size);
    ctx.bezierCurveTo(140, (i * 92 + 30) % size, 320, (i * 74 + 60) % size, size, (i * 86) % size);
    ctx.stroke();
  }

  // Tile grout lines (2x2 grid per repeat)
  const step = size / 2;
  ctx.strokeStyle = 'rgba(16, 22, 21, 0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(step, 0);
  ctx.lineTo(step, size);
  ctx.moveTo(0, step);
  ctx.lineTo(size, step);
  ctx.strokeRect(0, 0, size, size);
  ctx.stroke();

  // Signature cream/white 45° diamond accent tiles at intersections
  const drawDiamond = (cx, cy, r) => {
    ctx.fillStyle = '#f1ebdd';
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r, cy);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(24, 32, 30, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  };
  const dR = 28;
  drawDiamond(step, step, dR);
  drawDiamond(0, 0, dR);
  drawDiamond(size, 0, dR);
  drawDiamond(0, size, dR);
  drawDiamond(size, size, dR);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 7.5);
  tex.anisotropy = 8;
  return tex;
}

export function createFloorRoughnessTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2d2d2d'; // Polished glossy marble (~0.18 roughness)
  ctx.fillRect(0, 0, size, size);
  // Subtle micro variation
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(90,90,90,0.22)' : 'rgba(20,20,20,0.22)';
    ctx.fillRect((i * 47) % size, (i * 83) % size, 32, 26);
  }
  // Matte grout lines
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, size, size);
  ctx.beginPath();
  ctx.moveTo(size / 2, 0);
  ctx.lineTo(size / 2, size);
  ctx.moveTo(0, size / 2);
  ctx.lineTo(size, size / 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 7.5);
  return tex;
}

export function createLouverGrilleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#2f3237';
  ctx.fillRect(0, 0, 256, 128);
  for (let x = 14; x < 242; x += 12) {
    ctx.fillStyle = '#141619';
    ctx.fillRect(x, 18, 6, 92);
    ctx.fillStyle = '#484d54';
    ctx.fillRect(x + 6, 18, 2, 92);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBottleLabelTexture(brand, bgHex, textHex = '#ffffff', accentHex = null) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 96);
  if (accentHex) {
    ctx.fillStyle = accentHex;
    ctx.beginPath();
    ctx.ellipse(128, 48, 86, 36, -0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = textHex;
  ctx.font = '800 34px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(brand, 128, 49);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Rusty/tan corrugated metal roll-up shop shutter seen in Photo 1.
 */
export function createShutterTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  for (let y = 0; y < 256; y += 24) {
    const g = ctx.createLinearGradient(0, y, 0, y + 24);
    g.addColorStop(0, '#5d3826');
    g.addColorStop(0.28, '#8d5b3e');
    g.addColorStop(0.55, '#6e442c');
    g.addColorStop(0.85, '#422518');
    g.addColorStop(1, '#311a10');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, 512, 24);
  }
  // Subtle aged metal streaks
  for (let i = 0; i < 45; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(195, 165, 125, 0.08)' : 'rgba(30, 15, 10, 0.14)';
    ctx.fillRect((i * 41) % 512, 0, 8 + (i % 10), 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createHaierHeaderTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#edf7ff');
  g.addColorStop(1, '#cfe8fa');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = '#99c4e6';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 504, 120);

  ctx.fillStyle = '#00569c';
  ctx.font = '800 74px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Haier', 256, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRedShelfTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#b51f2d');
  grad.addColorStop(0.5, '#991824');
  grad.addColorStop(1, '#79111b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createGranularFoodTexture(baseHex, fleckA, fleckB, count = 420) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < count; i++) {
    const x = (i * 73 + (i % 7) * 19) % 256;
    const y = (i * 137 + (i % 5) * 23) % 256;
    ctx.fillStyle = i % 3 === 0 ? fleckA : fleckB;
    ctx.beginPath();
    ctx.ellipse(x, y, 4 + (i % 6), 2 + (i % 4), (i * 0.7) % Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createPackLabelTexture(label, primaryHex, accentHex, subLabel = 'KARUNA') {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, 192, 256);

  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(0, 56);
  ctx.lineTo(192, 32);
  ctx.lineTo(192, 128);
  ctx.lineTo(0, 152);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,248,230,0.88)';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 176, 240);

  ctx.fillStyle = '#fff9ec';
  ctx.font = '800 22px Inter, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 96, 92);

  ctx.fillStyle = 'rgba(255,246,210,0.86)';
  ctx.font = '600 13px Inter, Arial, sans-serif';
  ctx.fillText(subLabel, 96, 212);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createQrStandeeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 220;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 160, 220);
  ctx.fillStyle = '#00baf2';
  ctx.fillRect(0, 0, 160, 34);
  ctx.fillStyle = '#002e6e';
  ctx.font = '800 18px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('UPI PAY', 80, 23);

  // Stylized QR block pattern
  ctx.fillStyle = '#111111';
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if ((r * 7 + c * 11 + r * c) % 3 !== 0 || (r < 2 && c < 2) || (r < 2 && c > 6) || (r > 6 && c < 2)) {
        ctx.fillRect(26 + c * 12, 52 + r * 12, 10, 10);
      }
    }
  }
  ctx.fillStyle = '#002e6e';
  ctx.font = '600 12px Arial, sans-serif';
  ctx.fillText('Scan & Pay', 80, 190);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStreetBoardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0c4382';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#97d4ff';
  ctx.fillRect(14, 14, 484, 228);
  ctx.fillStyle = '#0c2c56';
  ctx.font = '700 28px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BUS STAND • VANIYAMBADI', 256, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWallPanelTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f2ece1';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = 'rgba(180, 168, 148, 0.09)';
  for (let i = 0; i < 40; i++) {
    ctx.fillRect((i * 59) % 256, (i * 89) % 256, 24, 16);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTrayLabelTexture(name) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 68;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff6e4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = '#9c6e22';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
  ctx.fillStyle = '#3b0911';
  ctx.font = '700 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.slice(0, 20), canvas.width / 2, canvas.height / 2 + 1);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
