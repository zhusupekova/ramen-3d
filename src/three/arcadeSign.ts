import * as THREE from 'three';

// Double-sided marquee on the street side of the cabinet.
export function arcadeSign() {
  const group = new THREE.Group();
  group.position.set(-3.69, 2.83, 0.98);
  group.rotation.y = 0.5;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1e0732';
  ctx.fillRect(0, 0, 256, 768);
  ctx.shadowBlur = 22;
  ctx.shadowColor = ctx.strokeStyle = '#ff258f';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(13, 13, 230, 742, 30);
  ctx.stroke();
  ctx.strokeStyle = '#ffd7f8';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.shadowColor = '#18dfea';
  ctx.fillStyle = '#81fff1';
  const sprite = [
    '001000100',
    '000101000',
    '001111100',
    '011111110',
    '110111011',
    '111111111',
    '101111101',
    '101000101',
    '000101000',
  ];
  sprite.forEach((line, y) =>
    [...line].forEach((pixel, x) => {
      if (pixel === '1') ctx.fillRect(51 + x * 17, 52 + y * 17, 17, 17);
    }),
  );
  ctx.textAlign = 'center';
  ctx.shadowColor = '#fa1994';
  ctx.fillStyle = '#ffe2fa';
  ctx.font = 'bold 144px sans-serif';
  ['ゲ', 'ー', 'ム'].forEach((char, i) => {
    ctx.save();
    ctx.translate(128, 299 + i * 145);
    if (i === 1) ctx.rotate(Math.PI / 2);
    ctx.textBaseline = 'middle';
    ctx.fillText(char, 0, 0);
    ctx.restore();
  });
  ctx.fillStyle = '#73fdff';
  ctx.font = 'bold 48px monospace';
  ctx.fillText('ARCADE', 128, 703);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const steel = new THREE.MeshStandardMaterial({ color: 0x342842, metalness: 0.55, roughness: 0.42 });
  const face = new THREE.MeshBasicMaterial({ map, toneMapped: false });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.86, 0.15), [
    steel,
    steel,
    steel,
    steel,
    face,
    face,
  ]);
  group.add(panel);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.065, 4.03, 10), steel);
  pole.position.set(0, -0.81, -0.13);
  group.add(pole);
  const wires = [0, 0.17].map((offset) => {
    const cable = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 1 - offset, -0.13),
      new THREE.Vector3(1, 1 - offset, -1.6),
      group.worldToLocal(new THREE.Vector3(-3.45 + offset, 4.75, -2.05)),
    );
    const wire = new THREE.Mesh(new THREE.TubeGeometry(cable, 18, 0.015, 5, false), steel);
    group.add(wire);
    return wire;
  });
  return {
    group,
    panel,
    dispose() {
      for (const item of [panel, pole, ...wires]) item.geometry.dispose();
      map.dispose();
      steel.dispose();
      face.dispose();
    },
  };
}
