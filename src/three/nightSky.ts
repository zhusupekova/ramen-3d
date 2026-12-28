import * as THREE from 'three';

// One distant, repeating panorama. All windows are baked into a single texture.
export function nightSky() {
  const canvas = document.createElement('canvas');
  canvas.width = 4096;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  let seed = 87;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sky = ctx.createLinearGradient(0, 0, 0, 980);
  sky.addColorStop(0, '#070b1c');
  sky.addColorStop(0.33, '#142344');
  sky.addColorStop(0.52, '#764865');
  sky.addColorStop(1, '#090e20');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 4096, 1024);
  for (let layer = 0; layer < 3; layer++) {
    for (let x = 0; x < 4096; ) {
      const w = 18 + rand() * 42 + layer * 12;
      const y = 350 + layer * 80 + rand() * 170;
      ctx.fillStyle = ['#302e50', '#1b2039', '#101629'][layer];
      ctx.fillRect(x, y, w + 1, 1024 - y);
      ctx.fillRect(x + w * 0.2, y - 9, w * 0.4, 12);
      if (rand() > 0.65) {
        ctx.fillRect(x + w * 0.4, y - 42, 1.5, 40);
        ctx.fillStyle = '#ff626e';
        ctx.fillRect(x + w * 0.4 - 1, y - 43, 3, 3);
      }
      const light = ['255,171,111', '108,200,255', '255,119,165'][Math.floor(rand() * 3)];
      for (let j = y + 6; j < 780; j += 9) {
        for (let i = x + 4; i < x + w - 5; i += 8) {
          if (rand() > 0.74) {
            ctx.fillStyle = 'rgba(' + light + ',' + (rand() * 0.45 + 0.05) + ')';
            ctx.fillRect(i, j, 4, 3);
          }
        }
      }
      x += w;
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(34, 34, 54, 80, 1, true),
    new THREE.MeshBasicMaterial({
      map,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  mesh.renderOrder = -10;
  return mesh;
}
