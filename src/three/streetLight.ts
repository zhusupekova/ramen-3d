import * as THREE from 'three';

// Bake broken streaks of storefront light once, keeping the mobile pass to one quad.
export function streetLight() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  let seed = 204;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ctx.globalCompositeOperation = 'lighter';
  function pool(x: number, radius: number, color: string) {
    for (let y = 0; y < 384; y++) {
      const t = y / 384;
      const spread = radius * (1 + t);
      const center = x + (random() - 0.5) * spread * 0.55;
      const light = ctx.createRadialGradient(center, y, 0, center, y, spread);
      light.addColorStop(0, color);
      light.addColorStop(1, color + '00');
      ctx.fillStyle = light;
      ctx.globalAlpha = Math.sin(Math.PI * t) ** 0.65 * (0.16 + 0.78 * random() ** 3);
      ctx.fillRect(center - spread, y, spread * 2, 1);
    }
  }
  pool(182, 85, '#b66dff');
  pool(335, 65, '#ff7637');
  pool(510, 180, '#ef4267');
  pool(688, 64, '#ff9229');
  pool(852, 78, '#30ebce');
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

export function paperGlow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, '#fff');
  gradient.addColorStop(0.32, '#ffffff85');
  gradient.addColorStop(1, '#ffffff00');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}
