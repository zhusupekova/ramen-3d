import * as THREE from 'three';

export function createHologramShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHover: { value: 0 },
      uPixelRatio: { value: 1 },
      uTintA: { value: new THREE.Color(0x38bdf8) },
      uTintB: { value: new THREE.Color(0xff4d8d) },
      uSpeed: { value: 1.0 },
    },
    vertexShader: `
      attribute float aScale;
      attribute float aPhase;
      attribute vec3 aColor;
      attribute float aGroup;

      varying vec3 vColor;
      varying float vScan;
      varying float vAlpha;

      uniform float uTime;
      uniform float uHover;
      uniform float uPixelRatio;
      uniform vec3 uTintA;
      uniform vec3 uTintB;
      uniform float uSpeed;

      void main() {
        vec3 customMix = mix(uTintA, uTintB, clamp(aGroup, 0.0, 1.0));
        vColor = mix(aColor, customMix, 0.55);

        float t = uTime * uSpeed;
        vec3 pos = position;
        float bob = sin(t * 1.8 + aPhase) * 0.025;
        float shimmer = sin(t * 3.5 + pos.y * 8.0 + aPhase) * 0.012;
        pos.y += bob;
        pos.x += shimmer * (1.0 + uHover * 1.4);

        // Upward hologram scanline wave
        float scanWave = fract(pos.y * 1.15 - t * 0.65);
        vScan = smoothstep(0.0, 0.12, scanWave) * (1.0 - smoothstep(0.12, 0.35, scanWave));

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;

        float size = aScale * (28.0 + vScan * 14.0 + uHover * 10.0) * uPixelRatio;
        gl_PointSize = clamp(size / max(-mvPosition.z, 0.5), 1.5, 18.0);
        vAlpha = 0.72 + vScan * 0.28 + uHover * 0.2;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vScan;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;

        float glow = pow(1.0 - d * 2.0, 1.8);
        vec3 scanTint = vec3(0.55, 0.96, 1.0);
        vec3 col = mix(vColor, scanTint, vScan * 0.55);
        gl_FragColor = vec4(col, glow * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createSteamShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: `
      attribute float aOffset;
      attribute float aRadius;
      varying float vLife;

      uniform float uTime;

      void main() {
        float life = fract(uTime * 0.32 + aOffset);
        vLife = life;

        vec3 pos = position;
        pos.y += life * 0.69;
        pos.x += life*life*.42 + .029*sin(uTime*1.7+life*9.0);
        pos.x += sin(life * 6.2831 + aOffset * 12.0) * (0.04 + life * aRadius);
        pos.z += cos(life * 5.0 + aOffset * 8.0) * (0.04 + life * aRadius);

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = clamp((57.0 + life * 112.0) / max(-mvPosition.z, 0.5), 3.0, 144.0);
      }
    `,
    fragmentShader: `
      varying float vLife;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;

        float fadeIn = smoothstep(0.0, 0.22, vLife);
        float fadeOut = 1.0 - smoothstep(0.45, 1.0, vLife);
        float soft = pow(1.0 - d * 2.0, 2.0);
        gl_FragColor = vec4(0.95, 0.96, 1.0, soft * fadeIn * fadeOut * 0.053);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
}

export function createRainShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0.42 },
    },
    vertexShader: `
      attribute float aSpeed;
      attribute float aPhase;
      varying float vAlpha;

      uniform float uTime;
      uniform float uOpacity;

      void main() {
        vec3 pos = position;
        float heightSpan = 7.5;
        pos.y = mod(pos.y - uTime * aSpeed + aPhase * heightSpan, heightSpan) - 0.1;
        // Slight cyber-breeze slant
        pos.x += (7.5 - pos.y) * 0.04;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = clamp(14.0 / max(-mvPosition.z, 1.0), 1.5, 4.5);
        float sheltered = (abs(pos.x)<2.1 && pos.z > -2.04 && pos.z < 2.11 && pos.y < 3.05) ? 1.0 : 0.0;
        vAlpha = (1.0-sheltered) * uOpacity * smoothstep(-0.1, 0.8, pos.y) * (1.0 - smoothstep(6.2, 7.4, pos.y));
      }
    `,
    fragmentShader: `
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        // Vertical raindrop streak shape
        if (abs(uv.x) > 0.14) discard;
        float falloff = 1.0 - abs(uv.y) * 2.0;
        if (falloff <= 0.0) discard;
        gl_FragColor = vec4(0.68, 0.88, 1.0, falloff * vAlpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function createPuddleRippleMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uIntensity;

      float ring(vec2 p, vec2 center, float phase) {
        float t = fract(uTime * 0.55 + phase);
        float d = length(p - center);
        float r = t * 0.42;
        float width = 0.022;
        float band = smoothstep(r - width, r, d) * (1.0 - smoothstep(r, r + width, d));
        return band * (1.0 - t);
      }

      void main() {
        vec2 p = vUv - vec2(0.5);
        float r1 = ring(p, vec2(-0.15, 0.08), 0.1);
        float r2 = ring(p, vec2(0.18, -0.12), 0.45);
        float r3 = ring(p, vec2(0.02, 0.18), 0.78);
        float ripples = (r1 + r2 + r3) * uIntensity;

        float edgeFade = 1.0 - smoothstep(0.32, 0.5, length(p));
        vec3 baseCol = vec3(0.09, 0.14, 0.24);
        vec3 neonReflect = mix(vec3(0.13, 0.82, 0.93), vec3(1.0, 0.30, 0.55), vUv.x);
        vec3 col = mix(baseCol, neonReflect, clamp(ripples * 1.4, 0.0, 0.85));
        float alpha = (0.35 + ripples * 0.55) * edgeFade;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
}
