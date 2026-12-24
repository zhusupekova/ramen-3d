import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { CAMERA_PRESETS, UI_COPY, type Language, type StationId } from '../data/portfolioData';
import {
  buildRamenShop,
  type HologramMode,
  type RamenShopSceneHandle,
} from '../three/buildRamenShop';

export type AtmosphereMood = 'cyber' | 'izakaya' | 'vapor';

interface RamenViewportProps {
  lang: Language;
  activeStation: StationId;
  bloomEnabled: boolean;
  rainEnabled: boolean;
  mood: AtmosphereMood;
  hologramMode: HologramMode;
  dispensedDrinkEvent: { color: string; token: number } | null;
  onSelectStation: (station: StationId) => void;
  onUserOrbitStart?: () => void;
  focusRequestToken: number;
}

interface HoverTag {
  id: StationId;
  label: string;
  jpLabel: string;
  accent: string;
  x: number;
  y: number;
}

const MOOD_PALETTES: Record<
  AtmosphereMood,
  { bg: number; keyColor: number; rimColor: number; keyIntensity: number }
> = {
  cyber: { bg: 0x0b0e17, keyColor: 0xffe0b8, rimColor: 0x38bdf8, keyIntensity: 1.45 },
  izakaya: { bg: 0x160e12, keyColor: 0xffb36b, rimColor: 0xf97316, keyIntensity: 1.72 },
  vapor: { bg: 0x160d24, keyColor: 0xf5d0fe, rimColor: 0xc084fc, keyIntensity: 1.4 },
};

const _mouse = new THREE.Vector2();
const _projVec = new THREE.Vector3();
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _targetBgCol = new THREE.Color();
const _targetKeyCol = new THREE.Color();
const _targetRimCol = new THREE.Color();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const RamenViewport: React.FC<RamenViewportProps> = ({
  lang,
  activeStation,
  bloomEnabled,
  rainEnabled,
  mood,
  hologramMode,
  dispensedDrinkEvent,
  onSelectStation,
  onUserOrbitStart,
  focusRequestToken,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const shopRef = useRef<RamenShopSceneHandle | null>(null);
  const [hoverTag, setHoverTag] = useState<HoverTag | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const langRef = useRef(lang);
  langRef.current = lang;

  const onSelectRef = useRef(onSelectStation);
  onSelectRef.current = onSelectStation;

  const onUserOrbitStartRef = useRef(onUserOrbitStart);
  onUserOrbitStartRef.current = onUserOrbitStart;

  const bloomEnabledRef = useRef(bloomEnabled);
  bloomEnabledRef.current = bloomEnabled;

  const rainEnabledRef = useRef(rainEnabled);
  rainEnabledRef.current = rainEnabled;

  const moodRef = useRef(mood);
  moodRef.current = mood;

  const transitionRef = useRef<{
    active: boolean;
    camPos: THREE.Vector3;
    lookAt: THREE.Vector3;
  }>({
    active: false,
    camPos: new THREE.Vector3(...CAMERA_PRESETS.overview.position),
    lookAt: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
  });

  useEffect(() => {
    const preset = CAMERA_PRESETS[activeStation];
    transitionRef.current.camPos.set(...preset.position);
    transitionRef.current.lookAt.set(...preset.target);
    transitionRef.current.active = true;
  }, [activeStation, focusRequestToken]);

  useEffect(() => {
    shopRef.current?.setLanguage(lang);
    setHoverTag((prev) =>
      prev ? { ...prev, label: CAMERA_PRESETS[prev.id].label[lang] } : null
    );
  }, [lang]);

  useEffect(() => {
    shopRef.current?.setHologramMode(hologramMode);
  }, [hologramMode]);

  useEffect(() => {
    if (dispensedDrinkEvent) {
      shopRef.current?.triggerDrinkDrop(dispensedDrinkEvent.color);
    }
  }, [dispensedDrinkEvent]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(MOOD_PALETTES.cyber.bg);
    scene.background = bgColor;
    const fog = new THREE.FogExp2(MOOD_PALETTES.cyber.bg, 0.03);
    scene.fog = fog;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.55;
    pmremGenerator.dispose();

    const getResponsiveFov = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      if (aspect < 0.75) return 58;
      if (aspect < 1.0) return 50;
      return 42;
    };

    const camera = new THREE.PerspectiveCamera(
      getResponsiveFov(width, height),
      width / height,
      0.1,
      100
    );
    // Slight opening sweep start offset
    camera.position.set(9.4, 6.2, 9.8);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = 0.18;
    controls.minDistance = 2.0;
    controls.maxDistance = 16.5;
    controls.enablePan = true;
    controls.panSpeed = 0.65;

    const cancelTransition = () => {
      transitionRef.current.active = false;
      onUserOrbitStartRef.current?.();
    };
    controls.addEventListener('start', cancelTransition);

    const hemiLight = new THREE.HemisphereLight(0x5271a8, 0x1c1420, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe0b8, 1.45);
    keyLight.position.set(7.5, 11.5, 8.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 30;
      const d = 6.5;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.95);
    rimLight.position.set(-8.0, 6.0, -7.5);
    scene.add(rimLight);

    const magentaFill = new THREE.DirectionalLight(0xff4d8d, 0.48);
    magentaFill.position.set(6.0, 3.0, -6.5);
    scene.add(magentaFill);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const shop = buildRamenShop(maxAniso, pixelRatio, langRef.current);
    shopRef.current = shop;
    scene.add(shop.root);

    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.18,
        0.26,
        1.05
      );
      composer.addPass(bloomPass);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let hoveredStation: StationId | null = null;
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;

    const updateMouseNDC = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickStation = (): StationId | null => {
      raycaster.setFromCamera(_mouse, camera);
      const hits = raycaster.intersectObjects(shop.hitboxes, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.stationId as StationId) ?? null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        setHoverTag(null);
        return;
      }
      const now = performance.now();
      if (now - lastHoverCheck < 40) return;
      lastHoverCheck = now;

      updateMouseNDC(e.clientX, e.clientY);
      const hitId = pickStation();
      hoveredStation = hitId;

      if (hitId) {
        renderer.domElement.style.cursor = 'pointer';
        const st = shop.stations.get(hitId);
        const preset = CAMERA_PRESETS[hitId];
        if (st && preset) {
          _projVec.copy(st.anchorWorld).project(camera);
          const rect = renderer.domElement.getBoundingClientRect();
          const sx = ((_projVec.x + 1) / 2) * rect.width;
          const sy = ((-_projVec.y + 1) / 2) * rect.height;
          setHoverTag({
            id: hitId,
            label: preset.label[langRef.current],
            jpLabel: preset.jpLabel,
            accent: preset.accent,
            x: sx,
            y: sy,
          });
        }
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoverTag(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;

      updateMouseNDC(e.clientX, e.clientY);
      const hitId = pickStation();
      if (hitId) {
        onSelectRef.current(hitId);
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.fov = getResponsiveFov(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
      bloomPass?.resolution.set(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.08);
      const elapsed = clock.elapsedTime;

      // Smoothly transition atmosphere mood lighting & fog
      const palette = MOOD_PALETTES[moodRef.current];
      _targetBgCol.setHex(palette.bg);
      _targetKeyCol.setHex(palette.keyColor);
      _targetRimCol.setHex(palette.rimColor);
      const moodFactor = 1 - Math.exp(-3.5 * delta);
      bgColor.lerp(_targetBgCol, moodFactor);
      fog.color.copy(bgColor);
      keyLight.color.lerp(_targetKeyCol, moodFactor);
      rimLight.color.lerp(_targetRimCol, moodFactor);
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, palette.keyIntensity, 3.5, delta);

      // Smooth damped camera preset transition
      if (transitionRef.current.active) {
        _targetCamPos.copy(transitionRef.current.camPos);
        _targetLookAt.copy(transitionRef.current.lookAt);

        const lambda = 4.6;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, lambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, lambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, lambda, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLookAt.x, lambda, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLookAt.y, lambda, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLookAt.z, lambda, delta);

        if (
          camera.position.distanceTo(_targetCamPos) < 0.03 &&
          controls.target.distanceTo(_targetLookAt) < 0.03
        ) {
          transitionRef.current.active = false;
        }
      }

      controls.update();
      shop.update(elapsed, delta, hoveredStation, rainEnabledRef.current);

      if (bloomPass) {
        bloomPass.enabled = bloomEnabledRef.current;
      }

      if (isSoftwareGl || !composer) {
        renderer.render(scene, camera);
      } else {
        composer.render();
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      shopRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', cancelTransition);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      shop.dispose();
      envTex.dispose();
      composer?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full" />

      {hoverTag && (
        <div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full pb-2 transition-opacity duration-150"
          style={{ left: `${hoverTag.x}px`, top: `${hoverTag.y}px` }}
        >
          <div className="rounded-lg border border-white/15 bg-[#0b0f1c]/95 px-3 py-1.5 shadow-lg">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: hoverTag.accent }}
              />
              <span className="font-display text-xs font-semibold text-white">
                {hoverTag.label}
              </span>
              <span className="font-mono-tech text-[11px] text-slate-400">
                {hoverTag.jpLabel}
              </span>
            </div>
          </div>
        </div>
      )}

      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0b0e17] p-6 text-center">
          <div className="max-w-md rounded-xl border border-white/10 bg-[#111827] p-6">
            <h2 className="font-display text-lg font-bold text-white">
              {UI_COPY.contextPausedTitle[lang]}
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              {UI_COPY.contextPausedBody[lang]}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
