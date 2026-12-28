import React, { useEffect, useRef, useState } from 'react';
import { wetStreet } from '../three/wetStreet';
import { nightSky } from '../three/nightSky';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { PROJECTS, CAMERA_PRESETS, UI_COPY, type Language, type StationId } from '../data/portfolioData';
import type { RamenOrderEvent } from '../data/ramenOrderData';
import { buildRamenShop, type HologramMode, type RamenShopSceneHandle } from '../three/buildRamenShop';

export type AtmosphereMood = 'cyber' | 'izakaya' | 'vapor';

interface RamenViewportProps {
  seated: boolean;
  capture: React.RefObject<boolean>;
  onReady: (ready: boolean) => void;
  projectIndex: number;
  onProject: (index: number) => void;
  lang: Language;
  activeStation: StationId;
  bloomEnabled: boolean;
  rainEnabled: boolean;
  mood: AtmosphereMood;
  hologramMode: HologramMode;
  orderEvent: RamenOrderEvent | null;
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
const _targetBgCol = new THREE.Color();
const _targetKeyCol = new THREE.Color();
const _targetRimCol = new THREE.Color();

function detectSoftwareGl(): boolean | null {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return null;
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
  projectIndex,
  onProject,
  activeStation,
  bloomEnabled,
  rainEnabled,
  mood,
  hologramMode,
  orderEvent,
  dispensedDrinkEvent,
  onSelectStation,
  onUserOrbitStart,
  seated,
  focusRequestToken,
  capture,
  onReady,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const shopRef = useRef<RamenShopSceneHandle | null>(null);
  const [hoverTag, setHoverTag] = useState<HoverTag | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const orderEventRef = useRef(orderEvent);
  orderEventRef.current = orderEvent;

  const langRef = useRef(lang);
  langRef.current = lang;

  const onProjectRef = useRef(onProject);
  onProjectRef.current = onProject;
  useEffect(() => {
    shopRef.current?.selectProject(activeStation === 'projects' ? projectIndex : -1);
  }, [activeStation, projectIndex]);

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
    id: StationId;
    seated: boolean;
    start: number;
    active: boolean;
    camPos: THREE.Vector3;
    lookAt: THREE.Vector3;
  }>({
    id: 'overview',
    seated: false,
    start: 0,
    active: false,
    camPos: new THREE.Vector3(...CAMERA_PRESETS.overview.position),
    lookAt: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
  });

  useEffect(() => {
    const preset = CAMERA_PRESETS[activeStation];
    transitionRef.current.camPos.set(...preset.position);
    transitionRef.current.lookAt.set(...preset.target);
    transitionRef.current.seated = seated;
    if (seated) {
      transitionRef.current.camPos.set(0.14, 1.79, 2.37);
      transitionRef.current.lookAt.set(0.038, 1.47, 0.95);
    }
    transitionRef.current.id = activeStation;
    transitionRef.current.start = 0;
    transitionRef.current.active = true;
    mountRef.current?.querySelector('canvas')?.removeAttribute('data-view');
    setHoverTag(null);
    if (activeStation === 'projects' && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      shopRef.current?.highlightBoard();
  }, [activeStation, focusRequestToken, seated]);

  useEffect(() => {
    shopRef.current?.setLanguage(lang);
    setHoverTag((prev) => (prev ? { ...prev, label: CAMERA_PRESETS[prev.id].label[lang] } : null));
  }, [lang]);

  useEffect(() => {
    shopRef.current?.setHologramMode(hologramMode);
  }, [hologramMode]);

  useEffect(() => {
    if (orderEvent) shopRef.current?.serveRamen(orderEvent);
  }, [orderEvent]);

  useEffect(() => {
    if (dispensedDrinkEvent) {
      shopRef.current?.triggerDrinkDrop(dispensedDrinkEvent.color);
    }
  }, [dispensedDrinkEvent]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    if (isSoftwareGl === null) {
      setUnavailable(true);
      return;
    }
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, width < 768 ? 1.35 : 1.6);

    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setUnavailable(true);
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(pixelRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      onReady(false);
      setContextLost(true);
    };
    const onContextRestored = () => {
      onReady(true);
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
    const city = nightSky();
    scene.add(city);
    const tint = new THREE.Color();
    const room = new RoomEnvironment();
    const env = pmremGenerator.fromScene(room, 0.04);
    room.dispose();
    const envTex = env.texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.31;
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
      100,
    );
    camera.position.set(...CAMERA_PRESETS.overview.position);
    const from = camera.position.clone();
    const aim = new THREE.Vector3();
    const destination = new THREE.Vector3();
    let panel = 0,
      initialPanel = 0;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = 0.18;
    controls.minDistance = 2.0;
    controls.maxDistance = 25;
    controls.enablePan = true;
    controls.panSpeed = 0.65;

    const cancelTransition = () => {
      transitionRef.current.active = false;
      panel = transitionRef.current.id === 'overview' ? 0 : 1;
      onUserOrbitStartRef.current?.();
    };
    controls.addEventListener('start', cancelTransition);

    const hemiLight = new THREE.HemisphereLight(0x5271a8, 0x1c1420, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe0b8, 1.45);
    keyLight.position.set(7.5, 11.5, 8.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      // The sun and architecture stay fixed. Refresh moving shadows at 10 Hz.
      keyLight.shadow.autoUpdate = false;
      keyLight.shadow.needsUpdate = true;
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
    if (orderEventRef.current) shop.serveRamen(orderEventRef.current);
    scene.add(shop.root);
    const pavement = isSoftwareGl ? null : wetStreet();
    if (pavement) scene.add(pavement);

    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.18, 0.26, 1.05);
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);

    let hoveredStation: StationId | null = null;
    let pointerDownPos: { x: number; y: number; id: number } | null = null;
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
      pointerDownPos =
        e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointerDownPos && Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 6)
        pointerDownPos = null;
      if (e.pointerType === 'touch' || e.buttons) {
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
          const row = hitId === 'projects' ? shop.projectAt(raycaster) : undefined;
          const selected = row === undefined ? undefined : PROJECTS[row];
          setHoverTag({
            id: hitId,
            label: (selected?.title ?? preset.label)[langRef.current],
            jpLabel: selected ? selected.year : preset.jpLabel,
            accent: preset.accent,
            x: Math.max(145, Math.min(rect.width - 145, selected ? e.clientX : sx)),
            y: selected ? e.clientY - 10 : sy,
          });
        }
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoverTag(null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (pointerDownPos?.id !== e.pointerId) return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (dist > 6) return;

      updateMouseNDC(e.clientX, e.clientY);
      const hitId = pickStation();
      if (hitId) {
        if (hitId === 'projects') {
          const row = shop.projectAt(raycaster);
          if (row !== undefined) onProjectRef.current(row);
        }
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
      transitionRef.current.start = 0;
      transitionRef.current.active = true;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
      bloomPass?.resolution.set(w, h);
    };
    window.addEventListener('resize', onResize);

    const timer = new THREE.Timer();
    timer.connect(document);
    let frameId = 0;
    let disposed = false;
    let lastShadow = 0;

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
      if (document.hidden) {
        frameId = requestAnimationFrame(tick);
        return;
      }
      timer.update();
      const delta = Math.min(timer.getDelta(), 0.08);
      const elapsed = timer.getElapsed();
      if (!reduce.matches && elapsed - lastShadow > 0.099) {
        keyLight.shadow.needsUpdate = true;
        lastShadow = elapsed;
      }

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

      city.material.color.lerp(
        tint.setHex(
          moodRef.current === 'cyber' ? 0xc6ecff : moodRef.current === 'izakaya' ? 0xffae77 : 0xffaaff,
        ),
        moodFactor,
      );
      const move = transitionRef.current;
      if (move.active) {
        const now = performance.now();
        if (!move.start) {
          move.start = now;
          from.copy(camera.position);
          aim.copy(controls.target);
          initialPanel = panel;
        }
        const t = reduce.matches ? 1 : Math.min(1, (now - move.start) / 780);
        const ease = t * t * (3 - 2 * t);
        const overview = move.id === 'overview';
        const portrait = camera.aspect < 1 && (overview || container!.clientWidth < 768);
        destination.copy(move.camPos);
        if (move.seated) {
          if (portrait) destination.set(0.12, 2.15, 2.97);
        } else if (portrait) {
          if (overview) destination.set(4.9, 5.3, Math.max(10, 7.58 / camera.aspect));
          else
            destination
              .sub(move.lookAt)
              .multiplyScalar(Math.max(1, 0.9 / camera.aspect))
              .add(move.lookAt);
        } else if (!overview) {
          destination
            .sub(move.lookAt)
            .multiplyScalar(Math.max(move.id === 'projects' ? 1.23 : 1.05, 1.87 / camera.aspect))
            .add(move.lookAt);
        }
        camera.position.lerpVectors(from, destination, ease);
        controls.target.lerpVectors(aim, move.lookAt, ease);
        panel = THREE.MathUtils.lerp(initialPanel, overview ? 0 : 1, ease);
        move.active = t < 1;
      }
      const w = container!.clientWidth,
        h = container!.clientHeight;
      const sheet = w < 768 && h > w;
      const dx = sheet ? 0 : panel * Math.min(197, w * 0.195);
      const dy = sheet ? panel * h * 0.23 : h * 0.022;
      if (
        camera.view?.offsetX !== dx ||
        camera.view?.offsetY !== dy ||
        camera.view?.fullWidth !== w ||
        camera.view?.fullHeight !== h
      )
        camera.setViewOffset(w, h, dx, dy, w, h);
      controls.minDistance = move.seated || move.active ? 0.82 : 2;
      controls.update();
      shop.update(
        reduce.matches ? 0 : elapsed,
        reduce.matches ? 0 : delta,
        hoveredStation,
        rainEnabledRef.current && !reduce.matches,
      );

      if (bloomPass) {
        bloomPass.enabled = bloomEnabledRef.current;
      }

      if (pavement)
        pavement.visible = rainEnabledRef.current && w >= 768 && !move.seated && move.id === 'overview';
      if (isSoftwareGl || !composer) {
        renderer.render(scene, camera);
      } else {
        composer.render();
      }

      // Capture before the browser clears the drawing buffer, without preserving it on every frame.
      const currentView = move.seated ? 'counter' : move.id;
      if (!move.active && renderer.domElement.dataset.view !== currentView) {
        renderer.domElement.dataset.view = currentView;
      }
      if (capture.current) {
        capture.current = false;
        const fileName =
          'sezims-ramen-' + moodRef.current + '-' + (move.seated ? 'counter' : move.id) + '.png';
        renderer.domElement.toBlob((blob) => {
          if (!blob || disposed) return;
          const link = document.createElement('a');
          link.href = URL.createObjectURL(blob);
          link.download = fileName;
          link.click();
          window.setTimeout(() => URL.revokeObjectURL(link.href), 10000);
        }, 'image/png');
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    onReady(true);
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
      timer.dispose();
      pavement?.geometry.dispose();
      pavement?.dispose();
      shop.dispose();
      env.dispose();
      city.material.map?.dispose();
      city.material.dispose();
      city.geometry.dispose();
      keyLight.shadow.dispose();
      composer?.passes.forEach((pass) => pass.dispose());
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
              <span className="font-display text-xs font-semibold text-white">{hoverTag.label}</span>
              <span className="font-mono-tech text-[11px] text-slate-400">{hoverTag.jpLabel}</span>
            </div>
          </div>
        </div>
      )}

      {unavailable && (
        <div role="status" className="fallback">
          {lang === 'ru'
            ? '3D недоступно. Откройте проекты, статьи или информацию об авторе в меню.'
            : '3D is unavailable. Explore projects, articles and the author profile in the menu.'}
        </div>
      )}
      {contextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0b0e17] p-6 text-center">
          <div className="max-w-md rounded-xl border border-white/10 bg-[#111827] p-6">
            <h2 className="font-display text-lg font-bold text-white">
              {UI_COPY.contextPausedTitle[lang]}
            </h2>
            <p className="mt-2 text-sm text-slate-300">{UI_COPY.contextPausedBody[lang]}</p>
          </div>
        </div>
      )}
    </div>
  );
};
