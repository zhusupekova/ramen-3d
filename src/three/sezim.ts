import * as T from 'three';

const V = T.Vector3;
const up = new V(0, 1, 0);
const smooth = T.MathUtils.smoothstep;

// Facial features are drawn in local head coordinates. The mesh supplies the
// jaw, cheekbones and nose relief. Only three small maps are needed for a blink.
function portrait(openness: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const c = canvas.getContext('2d')!;
  const shape = (d: string, fill: string) => {
    c.fillStyle = fill;
    c.fill(new Path2D(d));
  };
  const oval = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
  };
  const shade = c.createRadialGradient(247, 287, 44, 256, 260, 260);
  shade.addColorStop(0, '#f3af80');
  shade.addColorStop(0.66, '#e69b71');
  shade.addColorStop(1, '#c67859');
  c.fillStyle = shade;
  c.fillRect(0, 0, 512, 512);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(256, 0);
    c.scale(side, 1);
    const blush = c.createRadialGradient(137, 339, 2, 137, 339, 72);
    blush.addColorStop(0, '#e44a4888');
    blush.addColorStop(1, '#dc444500');
    c.fillStyle = blush;
    c.fillRect(61, 260, 160, 153);
    shape('M40 224 Q96 194 161 222 Q119 205 65 230 Q46 239 40 224', '#351916');
    c.translate(93, 280);
    c.scale(1.08, 1.25);
    if (openness > 0.1) {
      c.scale(1, openness);
      const eye = new Path2D('M-53 12 Q-26 -45 46 -11 Q32 29 -19 22 Q-41 20 -53 12');
      c.fillStyle = '#fff2de';
      c.fill(eye);
      c.save();
      c.clip(eye);
      oval(-5, 3, 30, 33, '#2b1516');
      oval(-5, 6, 24, 29, '#754026');
      oval(-5, 2, 18, 22, '#180f15');
      oval(-14, -8, 7.8, 8, 'white');
      oval(7, 13, 3, 3, '#fff6cb');
      c.restore();
      shape('M-54 13 Q-27 -48 38 -20 L64 -26 L45 -11 Q-19 -39 -54 13', '#251015');
      shape('M23 -19 L49 -33 L36 -17', '#251015');
    } else shape('M-49 5 Q-3 28 62 -4 Q21 35 -49 5', '#301318');
    c.restore();
  }
  shape('M225 351 Q235 339 244 351 L230 354 M267 351 Q277 339 288 351 L274 354', '#a8543c');
  oval(255, 336, 10, 4, '#ffe2ba');
  shape('M185 375 C222 391 236 368 256 382 C272 370 302 388 327 375 Q258 439 185 375', '#c05241');
  shape('M185 375 Q256 399 327 375 Q263 407 185 375', '#762d2b');
  oval(254, 401, 19, 2.4, '#ffac86');
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

export function createSezim(parent: T.Group) {
  const root = new T.Group();
  parent.add(root);
  const mat = (color: number, roughness = 0.65) => new T.MeshStandardMaterial({ color, roughness });
  const skin = mat(0xe49b72),
    hair = mat(0x20151b, 0.42),
    lock = mat(0x352125, 0.47),
    cloth = mat(0x211f29),
    apron = mat(0x873029),
    trim = mat(0xffbc62, 0.36),
    bamboo = mat(0x9d4c22),
    noodle = mat(0xffcb62, 0.34);
  const sphere = new T.SphereGeometry(1, 24, 18);
  const mesh = (p: T.Object3D, g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => {
    const obj = new T.Mesh(g, m);
    obj.position.set(x, y, z);
    p.add(obj);
    return obj;
  };
  function ball(
    p: T.Object3D,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    a: number,
    b: number,
    d: number,
  ) {
    const obj = mesh(p, sphere, m, x, y, z);
    obj.scale.set(a, b, d);
    return obj;
  }
  function curve(p: T.Object3D, m: T.Material, r: number, points: number[][]) {
    const path = new T.CatmullRomCurve3(points.map(([x, y, z]) => new V(x, y, z)));
    return mesh(p, new T.TubeGeometry(path, 24, r, 8, false), m);
  }
  const body = new T.Group();
  root.add(body);
  body.position.set(-0.052, 1.31, 0.335);
  ball(body, cloth, 0, -0.183, 0, 0.215, 0.336, 0.139);
  ball(body, skin, 0, 0.15, 0.029, 0.071, 0.132, 0.079);
  ball(body, apron, 0, -0.219, 0.069, 0.196, 0.285, 0.109);
  const patch = new T.Mesh(new T.PlaneGeometry(0.152, 0.057), mat(0x57222a));
  patch.position.set(0, -0.044, 0.162);
  body.add(patch);
  patch.rotation.x = -0.275;
  const badge = document.createElement('canvas');
  badge.width = 384;
  badge.height = 144;
  const ctx = badge.getContext('2d')!;
  ctx.fillStyle = '#65212a';
  ctx.fillRect(0, 0, 384, 144);
  ctx.strokeStyle = ctx.fillStyle = '#ffd89c';
  ctx.lineWidth = 7;
  ctx.strokeRect(6, 6, 372, 132);
  ctx.font = 'bold 88px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SEZIM', 192, 104);
  const badgeTex = new T.CanvasTexture(badge);
  badgeTex.colorSpace = T.SRGBColorSpace;
  patch.material.color.set(0xffffff);
  patch.material.map = badgeTex;
  for (const side of [-1, 1]) {
    curve(body, apron, 0.015, [
      [side * 0.101, -0.04, 0.138],
      [side * 0.132, 0.053, 0.092],
      [side * 0.112, 0.116, 0],
      [side * 0.101, 0.04, -0.1],
    ]);
    ball(body, trim, side * 0.109, -0.017, 0.135, 0.011, 0.011, 0.006);
  }
  const head = new T.Group();
  body.add(head);
  head.position.set(0, 0.359, 0.052);
  const maps = [portrait(1), portrait(0.54), portrait(0)];
  const faceMat = new T.MeshStandardMaterial({ map: maps[0], roughness: 0.87 });
  const geo = new T.SphereGeometry(1, 72, 68);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const nose =
      0.026 * Math.exp(-x * x * 54 - (y + 0.305) ** 2 * 100) +
      0.009 * Math.exp(-x * x * 78 - (y + 0.19) ** 2 * 14);
    const jaw = 1 - 0.17 * smooth(-y, 0.25, 1);
    pos.setXYZ(i, 0.167 * x * jaw, 0.2 * y, 0.153 * z + Math.max(0, z) * nose);
    geo.attributes.uv.setXY(i, 0.5 + 0.5 * x, 0.5 + 0.5 * y);
  }
  geo.computeVertexNormals();
  mesh(head, geo, faceMat);
  ball(head, hair, 0, -0.125, -0.088, 0.207, 0.348, 0.116);
  ball(head, hair, 0, 0.049, -0.04, 0.19, 0.185, 0.158);
  for (const side of [-1, 1]) {
    ball(head, skin, 0.154 * side, -0.037, 0, 0.029, 0.048, 0.023);
    ball(head, trim, 0.161 * side, -0.08, 0.022, 0.012, 0.017, 0.012);
    // Sweep ribbon-like locks from a side part down behind the shoulders.
    for (let j = 0; j < 8; j++) {
      const f = j / 7;
      const path = new T.CatmullRomCurve3([
        new V(0.046, 0.162 + f * 0.042, 0.098 - f * 0.17),
        new V(side * 0.094, 0.165 - f * 0.015, 0.108 - f * 0.22),
        new V(side * (0.163 + f * 0.018), 0.061, 0.077 - f * 0.2),
        new V(side * (0.174 + f * 0.027), -0.099, 0.047 - f * 0.18),
        new V(side * (0.157 + 0.054 * f), -0.272, 0.02 - 0.164 * f),
        new V(side * (0.191 + 0.046 * f), -0.446, 0.063 - 0.228 * f),
        new V(side * (0.127 + 0.065 * f), -0.61 - 0.051 * Math.sin(j), 0.079 - f * 0.21),
      ]);
      const strand = new T.TubeGeometry(path, 36, 0.033, 8, false);
      const a = strand.attributes.position;
      for (let k = 0; k < a.count; k++) {
        const t = Math.floor(k / 9) / 36,
          center = path.getPointAt(t);
        const weight = 1 - 0.985 * smooth(t, 0.65, 1);
        a.setXYZ(
          k,
          center.x + (a.getX(k) - center.x) * weight,
          center.y + (a.getY(k) - center.y) * weight,
          center.z + (a.getZ(k) - center.z) * weight,
        );
      }
      strand.computeVertexNormals();
      mesh(head, strand, j % 4 === 1 ? lock : hair);
    }
  }
  // One front wave crossing the forehead from the part.
  curve(head, hair, 0.021, [
    [0.056, 0.166, 0.096],
    [-0.026, 0.164, 0.108],
    [-0.107, 0.115, 0.109],
    [-0.16, 0.022, 0.071],
    [-0.179, -0.094, 0.04],
  ]);
  // Tapered fringe: offset successive guides to give the side part volume.
  for (let i = 0; i < 6; i++) {
    const v = i / 5;
    const sweep = new T.CatmullRomCurve3([
      new V(0.057, 0.142 + v * 0.026, 0.12 - v * 0.014),
      new V(0.004, 0.138 + v * 0.044, 0.126 - v * 0.022),
      new V(-0.089, 0.096 + v * 0.046, 0.124 - v * 0.036),
      new V(-0.144, 0.014 + v * 0.061, 0.089 - v * 0.029),
      new V(-0.165, -0.11, 0.044 - v * 0.026),
      new V(-0.147, -0.225, 0.064 - v * 0.021),
      new V(-0.151, -0.319, 0.117 - v * 0.022),
      new V(-0.185, -0.405, 0.126 - v * 0.022),
      new V(-0.171, -0.513, 0.107 - v * 0.027),
    ]);
    const wave = new T.TubeGeometry(sweep, 38, 0.014, 7, false),
      verts = wave.attributes.position;
    for (let j = 0; j < verts.count; j++) {
      const t = Math.floor(j / 8) / 38,
        center = sweep.getPointAt(t);
      const k = (0.2 + 0.8 * smooth(t, 0, 0.08)) * (1 - 0.995 * smooth(t, 0.74, 1));
      verts.setXYZ(
        j,
        center.x + (verts.getX(j) - center.x) * k,
        center.y + (verts.getY(j) - center.y) * k,
        center.z + (verts.getZ(j) - center.z) * k,
      );
    }
    wave.computeVertexNormals();
    mesh(head, wave, i === 2 ? lock : hair);
  }
  const direction = new V();
  function link(m: T.Material, r: number, end = r) {
    const part = mesh(root, new T.CylinderGeometry(end, r, 1, 14), m);
    return (a: T.Vector3, b: T.Vector3) => {
      direction.subVectors(b, a);
      part.scale.y = direction.length();
      part.position.lerpVectors(a, b, 0.5);
      part.quaternion.setFromUnitVectors(up, direction.normalize());
    };
  }
  function arm(side: number) {
    const upper = link(cloth, 0.081, 0.063),
      sleeve = link(cloth, 0.068, 0.058),
      forearm = link(skin, 0.055, 0.036);
    const elbowMesh = ball(root, cloth, 0, 0, 0, 0.067, 0.065, 0.066);
    const shoulder = ball(root, cloth, 0, 0, 0, 0.082, 0.082, 0.082);
    const palm = new T.Group();
    root.add(palm);
    ball(palm, skin, 0, 0, 0, 0.052, 0.036, 0.056);
    for (let i = 0; i < 4; i++)
      ball(palm, skin, side * (i - 1.5) * 0.019, -0.015, 0.039, 0.012, 0.028, 0.024);
    ball(palm, skin, -side * 0.042, 0.006, 0.015, 0.021, 0.022, 0.044).rotation.y = -side * 0.42;
    const elbow = new V(),
      cuff = new V();
    return (wrist: T.Vector3, breath: number) => {
      const start = shoulder.position.set(-0.052 + side * 0.201, 1.349 + breath, 0.358);
      // Solve a two-link reach using an outward and downward elbow pole.
      const axis = direction.subVectors(wrist, start);
      const distance = axis.length();
      axis.normalize();
      elbow.set(side * 0.9, -1, -0.3);
      elbow
        .addScaledVector(axis, -elbow.dot(axis))
        .normalize()
        .multiplyScalar(Math.sqrt(Math.max(0.0001, 0.337 ** 2 - distance ** 2 / 4)));
      elbow.addScaledVector(axis, distance / 2).add(start);
      elbowMesh.position.copy(elbow);
      cuff.lerpVectors(elbow, wrist, 0.37);
      upper(start, elbow);
      sleeve(elbow, cuff);
      forearm(cuff, wrist);
      palm.position.copy(wrist);
    };
  }
  const right = arm(-1),
    left = arm(1);
  const sticks = [link(bamboo, 0.007, 0.0035), link(bamboo, 0.007, 0.0035)];
  const grip = new V(),
    tip = new V(),
    tail = new V(),
    end = new V(),
    steady = new V(0.28, 1.291, 0.917);
  // Flexible noodle strands share one dynamic mesh; no new geometry per frame.
  const count = 7,
    steps = 20,
    sides = 5;
  const strands = new T.BufferGeometry();
  const vertices = new T.BufferAttribute(new Float32Array(count * (steps + 1) * sides * 3), 3).setUsage(
    T.DynamicDrawUsage,
  );
  const triangles: number[] = [];
  for (let n = 0; n < count; n++)
    for (let i = 0; i < steps; i++)
      for (let j = 0; j < sides; j++) {
        const k = (n * (steps + 1) + i) * sides,
          a = k + j,
          b = k + ((j + 1) % sides);
        triangles.push(a, b, a + sides, b, b + sides, a + sides);
      }
  strands.setAttribute('position', vertices);
  strands.setIndex(triangles);
  noodle.side = T.DoubleSide;
  mesh(root, strands, noodle).frustumCulled = false;
  function update(t: number) {
    const cycle = (t + 1.87) % 5.6;
    const lift = smooth(cycle, 0.32, 2.12) * (1 - smooth(cycle, 2.63, 4.54));
    const breath = 0.007 * Math.sin(t * 2.6);
    body.position.y = 1.31 + breath;
    head.rotation.x = 0.178 - 0.16 * lift + 0.036 * Math.sin(t * 2.5);
    head.rotation.y = 0.132 + 0.075 * Math.sin(t * 1.22);
    head.rotation.z = 0.044 * Math.sin(t * 1.7) - 0.047;
    const blink = Math.abs(((t + 0.9) % 3.94) - 0.12);
    faceMat.map = maps[blink < 0.046 ? 2 : blink < 0.092 ? 1 : 0];
    tip.set(
      0.063 + 0.014 * Math.cos((cycle * Math.PI) / 1.4),
      1.288 + 0.233 * lift,
      0.951 + 0.012 * Math.sin((cycle * Math.PI) / 1.4),
    );
    grip.set(tip.x - 0.226, 1.449 + lift * 0.145, tip.z - 0.137);
    right(grip, breath);
    left(steady, breath);
    sticks.forEach((place, i) => {
      const s = i - 0.5;
      tail.lerpVectors(grip, tip, -0.42);
      tail.z += s * 0.041;
      end.copy(tip);
      end.z += s * (0.008 + 0.024 * (1 - lift));
      place(tail, end);
    });
    for (let n = 0; n < count; n++)
      for (let i = 0; i <= steps; i++) {
        const u = i / steps,
          lag = Math.sin(u * Math.PI);
        const x =
          tip.x +
          (n - 3) * 0.0055 +
          u * 0.005 * Math.sin(n * 15) +
          lag * 0.012 * Math.sin(t * 5 + n + u * 7);
        const z = tip.z + u * 0.012 * Math.cos(n * 2) + lag * 0.009 * Math.sin(t * 4 + u * 11 + n);
        for (let j = 0; j < sides; j++) {
          const a = (2 * Math.PI * j) / sides;
          vertices.setXYZ(
            (n * (steps + 1) + i) * sides + j,
            x + 0.0029 * Math.cos(a),
            T.MathUtils.lerp(tip.y, 1.272, u),
            z + 0.0029 * Math.sin(a),
          );
        }
      }
    vertices.needsUpdate = true;
    strands.computeVertexNormals();
  }
  update(0);
  return {
    update,
    dispose() {
      const resources = new Set<T.BufferGeometry | T.Material | T.Texture>([...maps, badgeTex]);
      root.traverse((o) => {
        if (o instanceof T.Mesh) {
          resources.add(o.geometry);
          resources.add(o.material);
        }
      });
      resources.forEach((r) => r.dispose());
      parent.remove(root);
    },
  };
}
