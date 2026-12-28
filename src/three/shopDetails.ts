import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Batch by surface and location: distant street furniture can be culled in the kitchen.
function batch(parent: THREE.Object3D, luminous = false) {
  const pieces: THREE.BufferGeometry[] = [];
  function add(
    g: THREE.BufferGeometry,
    hex: number,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    g.rotateX(rx).rotateZ(rz).rotateY(ry).translate(x, y, z);
    const c = new THREE.Color(hex);
    const colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) c.toArray(colors, i);
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    pieces.push(g);
  }
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, rx, ry, rz);
  const jar = (x: number, y: number, z: number, r: number, h: number, c: number, base = r) =>
    add(new THREE.CylinderGeometry(r, base, h, 12), c, x, y, z);
  const finish = () => {
    const geometry = mergeGeometries(pieces)!;
    for (const p of pieces) p.dispose();
    pieces.length = 0;
    const material = luminous
      ? new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })
      : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.56 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = !luminous;
    parent.add(mesh);
    return () => {
      geometry.dispose();
      material.dispose();
    };
  };
  return { add, box, jar, finish };
}

export function shopDetails(parent: THREE.Group, halo: THREE.SpriteMaterial) {
  const kitchen = batch(parent),
    light = batch(parent, true),
    street = batch(parent);
  const wood = 0x72311c,
    ink = 0x171b29,
    gold = 0xc4853b,
    porcelain = 0xffefd2;
  // Backlit lattice and shelves above the stockpot.
  light.box(0, 1.64, -1.765, 3.35, 1.12, 0.02, 0xdb7434);
  for (let i = -8; i <= 8; i++) kitchen.box(i * 0.2, 1.64, -1.74, 0.023, 1.13, 0.038, wood);
  for (let i = 0; i < 6; i++) kitchen.box(0, 1.1 + i * 0.215, -1.73, 3.4, 0.021, 0.035, wood);
  for (const side of [-1, 1]) {
    kitchen.box(side * 1.14, 1.57, -1.55, 0.98, 0.049, 0.39, wood);
    for (let i = 0; i < 6; i++) {
      const x = side * (0.75 + i * 0.153),
        h = 0.179 + 0.06 * (1 + Math.sin(i * 71));
      const glass = [0x183832, 0x853b18, 0x273058][i % 3];
      kitchen.jar(x, 1.6 + h / 2, -1.47, 0.055, h, glass);
      kitchen.jar(x, 1.6 + h, -1.47, 0.027, 0.07, glass, 0.054);
      kitchen.jar(x, 1.66 + h, -1.47, 0.025, 0.07, glass);
      kitchen.jar(x, 1.7 + h, -1.47, 0.029, 0.023, gold);
      kitchen.jar(x, 1.6 + h * 0.47, -1.47, 0.056, 0.108, i % 2 ? porcelain : 0xb83921);
    }
  }
  for (let i = 0; i < 25; i++) kitchen.box(-1.08 + i * 0.09, 2.38, -0.962, 0.045, 0.24, 0.022, ink);
  light.box(0, 2.158, -1.01, 2.25, 0.023, 0.044, 0xffdb87);
  for (const side of [-1, 1]) {
    kitchen.box(side * 1.69, 1.62, -0.34, 0.06, 1.12, 1.42, wood);
    for (let i = 0; i < 10; i++)
      light.box(side * 1.65, 1.64, -0.93 + i * 0.13, 0.014, 0.85, 0.086, 0xd36835);
  }
  // Bamboo chopsticks, cups and condiment labels.
  for (const x of [-0.666, 1.349]) {
    kitchen.jar(x, 1.21, 1.012, 0.071, 0.18, ink, 0.058);
    kitchen.jar(x, 1.292, 1.012, 0.073, 0.015, gold);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4;
      kitchen.box(
        x + Math.cos(a) * 0.042,
        1.321 + Math.sin(8 * i) * 0.022,
        1.012 + Math.sin(a) * 0.042,
        0.008,
        0.28,
        0.008,
        i % 3 ? 0xd4a465 : wood,
        0.13 * Math.sin(a),
        0,
        -0.13 * Math.cos(a),
      );
    }
  }
  for (const x of [-0.36, -0.26]) {
    kitchen.jar(x, 1.19, x === -0.36 ? 0.92 : 0.96, 0.036, 0.045, porcelain);
    kitchen.jar(x, 1.257, x === -0.36 ? 0.92 : 0.96, 0.027, 0.03, ink);
  }
  // Glazed bowl bands, coiled noodles, spring onion and narutomaki.
  for (const [r, y] of [
    [0.223, 1.267],
    [0.232, 1.288],
    [0.239, 1.308],
  ]) {
    kitchen.add(
      new THREE.TorusGeometry(r, 0.004, 5, 48),
      y > 1.3 ? gold : 0x14356c,
      0.05,
      y,
      0.98,
      Math.PI / 2,
    );
  }
  for (let i = 0; i < 8; i++) {
    const path = Array.from({ length: 21 }, (_, j) => {
      const t = (j / 20) * 2 * Math.PI,
        r = 0.095 + i * 0.011 + 0.012 * Math.sin(t * 5 + i);
      return new THREE.Vector3(
        0.05 + r * Math.cos(t),
        1.278 + 0.005 * Math.sin(t * 6 + i),
        0.98 + r * Math.sin(t),
      );
    });
    kitchen.add(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path), 56, 0.004, 5, false),
      0xfcc351,
      0,
      0,
      0,
    );
  }
  for (let i = 0; i < 20; i++)
    kitchen.add(
      new THREE.TorusGeometry(0.009, 0.0028, 4, 8),
      i % 2 ? 0x7da839 : 0x44743a,
      0.035 + Math.sin(i * 19) * 0.045,
      1.288 + i * 0.0006,
      1.044 + 0.031 * Math.cos(i * 12),
      1.42,
      i,
    );
  kitchen.jar(0.157, 1.293, 0.91, 0.042, 0.018, porcelain);
  kitchen.add(new THREE.TorusGeometry(0.021, 0.005, 6, 22), 0xe57175, 0.157, 1.304, 0.91, Math.PI / 2);
  // Porcelain lucky cat.
  for (const side of [-1, 1]) {
    kitchen.add(new THREE.SphereGeometry(0.006, 8, 6), ink, 0.46 + side * 0.019, 1.296, 1.044);
    kitchen.add(new THREE.SphereGeometry(0.009, 8, 6), 0xf37374, 0.46 + side * 0.039, 1.281, 1.034);
  }
  kitchen.add(new THREE.SphereGeometry(0.005, 8, 6), 0xda605e, 0.46, 1.283, 1.048);

  // Roof seams, hinge brackets and brass drain pipe.
  for (let i = -10; i <= 10; i++) street.box(i * 0.2, 2.806, 1.495, 0.022, 0.023, 1.27, 0x435162, 0.24);
  street.jar(1.97, 1.49, 0.63, 0.053, 2.96, 0x925233);
  for (let i = 0; i < 5; i++) street.jar(1.97, 0.24 + i * 0.6, 0.63, 0.067, 0.055, ink);
  for (const x of [-1.65, 0.55]) street.box(x, 3.42, 0.734, 0.105, 0.65, 0.092, ink);
  // Leaf clusters with different azimuth, pitch and height.
  for (const [x, z, k] of [
    [-3.74, 1.85, 1.17],
    [-3.24, 2.16, 0.63],
    [3.9, 1.42, 1.15],
    [3.63, 1.68, 0.63],
    [-1.83, 1.53, 0.78],
  ]) {
    street.jar(x, 0.15 * k, z, 0.196 * k, 0.3 * k, 0x964328, 0.136 * k);
    street.jar(x, 0.293 * k, z, 0.211 * k, 0.064 * k, 0xc26b3b);
    street.jar(x, 0.327 * k, z, 0.176 * k, 0.012 * k, 0x25131c);
    for (let i = 0; i < 23; i++) {
      const a = 2.4 * i,
        h = k * (0.2 + 0.22 * (1 + Math.sin(i * 13)) * 0.5),
        r = k * (0.085 + 0.123 * Math.sin(i * 41) ** 2);
      const leaf = new THREE.SphereGeometry(1, 6, 4).scale(0.042 * k, h * 0.67, 0.014 * k);
      street.add(
        leaf,
        [0x2c7860, 0x639641, 0x24684b, 0x8aae4e][i % 4],
        x + r * Math.sin(a),
        0.329 * k + h * 0.43,
        z + r * Math.cos(a),
        Math.atan2(r * 1.65, h),
        a,
      );
    }
  }
  // Mark the edge of the road, leaving a gap at the access cover.
  for (let i = 0; i < 11; i++) street.box(-4.38 + i * 0.87, -0.114, 4.26, 0.52, 0.009, 0.055, 0xe6bd7c);
  // Lacquer service tray with a thin brass inlay.
  kitchen.box(0.05, 1.123, 0.98, 0.57, 0.006, 0.501, 0x331b20);
  for (const side of [-1, 1]) {
    kitchen.box(0.05 + side * 0.278, 1.127, 0.98, 0.005, 0.002, 0.491, gold);
    kitchen.box(0.05, 1.127, 0.98 + side * 0.244, 0.558, 0.002, 0.005, gold);
  }
  // The spiral of the rolled pork and the centre of the fish cake.
  const spiral = Array.from({ length: 64 }, (_, i) => {
    const a = i * 0.23,
      r = 0.004 + i * 0.00071;
    return new THREE.Vector3(-0.02 + Math.cos(a) * r, 1.294, 0.96 + Math.sin(a) * r);
  });
  kitchen.add(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral), 64, 0.0034, 5, false),
    0xf6b58a,
    0,
    0,
    0,
  );
  kitchen.jar(0.157, 1.304, 0.91, 0.007, 0.003, 0xd64e68);
  for (let i = 0; i < 6; i++) {
    const x = -1.3375 + i * 0.535;
    kitchen.box(x, 0.586, -1.023, 0.516, 0.855, 0.035, 0x26323f);
    kitchen.box(x, 0.586, -1.001, 0.486, 0.817, 0.018, 0x475564);
    kitchen.box(x, 0.925, -0.978, 0.244, 0.025, 0.043, gold);
    for (let j = 0; j < 4; j++) kitchen.box(x, 0.297 + j * 0.048, -0.987, 0.298, 0.015, 0.016, ink);
  }
  for (let i = 0; i < 4; i++) kitchen.jar(0.32, 1.092 + i * 0.048, -1.38, 0.182, 0.009, wood);
  kitchen.jar(0.32, 1.27, -1.38, 0.194, 0.032, gold);
  kitchen.jar(0.32, 1.298, -1.38, 0.044, 0.029, wood);
  // A row of handwritten menu tags suspended below the hood.
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  ctx.textAlign = 'center';
  ['醤油', '味噌', '塩麺', '煮卵', '海苔', '餃子'].forEach((title, i) => {
    const x = i * 128 + 64;
    ctx.fillStyle = i === 1 ? '#a02d20' : '#f1c78b';
    ctx.fillRect(x - 56, 0, 112, 384);
    ctx.fillStyle = '#42221d';
    ctx.fillRect(x - 6, 14, 12, 14);
    ctx.fillStyle = i === 1 ? '#fff3d0' : '#3e2118';
    ctx.font = 'bold 86px serif';
    ctx.fillText(title[0], x, 137);
    ctx.fillText(title[1], x, 231);
    ctx.font = 'bold 40px serif';
    ctx.fillText('◆', x, 333);
  });
  const tagsMap = new THREE.CanvasTexture(canvas);
  tagsMap.colorSpace = THREE.SRGBColorSpace;
  const tags = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 0.44),
    new THREE.MeshBasicMaterial({ map: tagsMap, transparent: true, alphaTest: 0.5, toneMapped: false }),
  );
  tags.position.set(0.205, 1.962, -0.952);
  parent.add(tags);
  // Red paper lanterns hung from a sagging line along the right alley.
  const start = new THREE.Vector3(1.94, 3.01, -1.33);
  const end = new THREE.Vector3(4.16, 3.18, -0.52);
  street.jar(end.x, 1.61, end.z, 0.045, 3.22, ink);
  street.jar(end.x, 3.22, end.z, 0.075, 0.065, gold);
  const line = new THREE.QuadraticBezierCurve3(start, new THREE.Vector3(3.1, 2.39, -0.88), end);
  street.add(new THREE.TubeGeometry(line, 24, 0.014, 6, false), ink, 0, 0, 0);
  for (let i = 0; i < 5; i++) {
    const { x, y, z } = line.getPoint((i + 0.5) / 5);
    const glow = new THREE.Sprite(halo);
    glow.position.set(x, y - 0.28, z);
    glow.scale.set(0.77, 0.9, 1);
    parent.add(glow);
    street.jar(x, y - 0.055, z, 0.009, 0.11, ink);
    street.jar(x, y - 0.12, z, 0.068, 0.049, ink);
    street.jar(x, y - 0.443, z, 0.071, 0.042, ink);
    light.add(
      new THREE.SphereGeometry(0.14, 14, 10).scale(1, 1.3, 1),
      i % 2 ? 0xffb554 : 0xff5730,
      x,
      y - 0.28,
      z,
    );
    for (let j = -3; j <= 3; j++)
      street.add(
        new THREE.TorusGeometry(0.14 * Math.sqrt(1 - (j * 0.235) ** 2), 0.004, 4, 16),
        0x872d1b,
        x,
        y - 0.28 + j * 0.043,
        z,
        Math.PI / 2,
      );
  }
  // Pack the small printed labels into a single atlas.
  const decals = document.createElement('canvas');
  decals.width = 512;
  decals.height = 512;
  const paint = decals.getContext('2d')!;
  paint.textAlign = 'center';
  paint.textBaseline = 'middle';
  const prints: THREE.BufferGeometry[] = [];
  function print(
    index: number,
    text: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    fg: string,
    bg: string,
  ) {
    paint.fillStyle = bg;
    paint.fillRect(0, index * 128, 512, 128);
    paint.fillStyle = fg;
    paint.font = 'bold 96px serif';
    paint.fillText(text, 256, index * 128 + 66, 450);
    const patch = new THREE.PlaneGeometry(w, h);
    const uv = patch.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, (3 - index + uv.getY(i)) * 0.25);
    patch.translate(x, y, z);
    prints.push(patch);
  }
  print(1, 'おてもと', -0.42, 1.15, 1.101, 0.198, 0.045, '#e6bc7e', '#49231c');
  print(2, '醤油', -0.36, 1.19, 0.957, 0.054, 0.031, '#42211d', '#ffdfaf');
  print(3, '七味', -0.26, 1.19, 0.997, 0.054, 0.031, '#921f13', '#ffdfaf');
  const atlas = new THREE.CanvasTexture(decals);
  atlas.colorSpace = THREE.SRGBColorSpace;
  const labels = new THREE.Mesh(
    mergeGeometries(prints)!,
    new THREE.MeshBasicMaterial({ map: atlas, toneMapped: false }),
  );
  prints.forEach((g) => g.dispose());
  parent.add(labels);
  const cleanup = [street.finish(), kitchen.finish(), light.finish()];
  return {
    dispose() {
      atlas.dispose();
      labels.material.dispose();
      labels.geometry.dispose();
      tags.geometry.dispose();
      tags.material.dispose();
      tagsMap.dispose();
      cleanup.forEach((release) => release());
    },
  };
}
