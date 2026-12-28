import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

// Render the shop from below the sidewalk. Sample the projected image in
// narrow, uneven bands so that asphalt reads differently from a glass mirror.
export function wetStreet() {
  const geometry = new THREE.PlaneGeometry(9.14, 7.22);
  const floor = new Reflector(geometry, {
    textureWidth: 512,
    textureHeight: 384,
    multisample: 0,
    clipBias: 0.002,
    shader: {
      name: 'WetAsphalt',
      uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null } },
      vertexShader: `
        uniform mat4 textureMatrix;
        varying vec4 projected;
        varying vec2 tile;
        void main() {
          projected = textureMatrix * vec4(position,1.);
          tile = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        }`,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        varying vec4 projected;
        varying vec2 tile;
        float hash(vec2 p) {
          vec3 q=fract(p.xyx * .1031);
          q+=dot(q,q.yzx+33.33);
          return fract((q.x+q.y)*q.z);
        }
        void main(){
          vec2 uv=projected.xy/projected.w;
          float grain=hash(floor(tile*vec2(175.,820.)));
          float streak=hash(floor(tile*vec2(36.,340.)));
          uv.y+=(grain-.5)*.013+(streak-.5)*.009;
          vec3 c=texture2D(tDiffuse,uv).rgb*.5;
          c+=texture2D(tDiffuse,uv+vec2(0.,.006)).rgb*.25;
          c+=texture2D(tDiffuse,uv-vec2(0.,.006)).rgb*.25;
          vec2 edge=min(tile,1.-tile);
          float mask=smoothstep(0.,.05,min(edge.x,edge.y));
          gl_FragColor=vec4(min(c,vec3(2.)),mask*(.20+.22*grain+.12*streak));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    },
  });
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.003, 0.21);
  floor.renderOrder = -1;
  const material = floor.material as THREE.ShaderMaterial;
  material.transparent = true;
  material.depthWrite = false;
  // While orbiting keep the mirror in sync. At rest only refresh moving signage.
  const draw = floor.onBeforeRender;
  const view = new THREE.Matrix4();
  const projection = new THREE.Matrix4();
  let last = -Infinity;
  floor.onBeforeRender = function (...args) {
    const camera = args[2];
    const now = performance.now();
    if (now - last < 95 && view.equals(camera.matrixWorld) && projection.equals(camera.projectionMatrix))
      return;
    view.copy(camera.matrixWorld);
    projection.copy(camera.projectionMatrix);
    last = now;
    draw.apply(floor, args);
  };
  return floor;
}
