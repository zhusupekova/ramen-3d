import {createSezim} from './sezim';
import { shopDetails } from './shopDetails';
import { arcadeSign } from './arcadeSign';
import { streetLight, paperGlow } from './streetLight';
import * as THREE from 'three';
import type { Language, StationId } from '../data/portfolioData';
import { RAMEN_BROTHS, type RamenOrderSelection, type RamenToppingId } from '../data/ramenOrderData';
import {
  boardRows, createAboutScreenTexture,
  createArcadeMarqueeTexture,
  createArcadeScreenCanvas,
  createArticlesTerminalTexture,
  createContactShadowTexture,
  createCreditsTvCanvas,
  createKitchenTileTexture,
  createLanternTexture,
  createMainNeonSignTexture,
  createNorenTexture,
  createOpenSignTexture,
  createPosterWallTexture,
  createProjectsBoardTexture,
  deliveryBadge,
  createSidewalkTexture,
  createVendingDisplayTexture,
  createVerticalKanjiSignTexture,
  createWoodCounterTexture,
  drawAboutScreen,
  drawArcadeAttractFrame,
  drawArcadeMarquee,
  drawArticlesTerminal,
  drawCreditsTvFrame,
  drawMainNeonSign,
  drawOpenSign,
  drawProjectsBoard,
  drawVendingDisplay,
} from './proceduralTextures';
import {
  createHologramShaderMaterial,
  createPuddleRippleMaterial,
  createRainShaderMaterial,
  createSteamShaderMaterial,
} from './shaders';

export type HologramMode = 'cyber' | 'miso' | 'matrix';

export interface InteractiveStation {
  id: StationId;
  hitbox: THREE.Mesh;
  anchorWorld: THREE.Vector3;
  highlightMaterials: THREE.MeshStandardMaterial[];
  baseEmissives: number[];
}

export interface RamenShopSceneHandle {
  root: THREE.Group;
  hitboxes: THREE.Mesh[];
  stations: Map<StationId, InteractiveStation>;
  setHologramMode: (mode: HologramMode) => void;
  setLanguage: (lang: Language) => void;
  serveRamen: (order: RamenOrderSelection) => void;
  triggerDrinkDrop: (colorHex: string) => void;
  projectAt: (ray:THREE.Raycaster) => number | undefined;
  selectProject: (index:number) => void;
  highlightBoard: () => void;
  update: (
    elapsed: number,
    delta: number,
    hoveredStation: StationId | null,
    rainEnabled: boolean
  ) => void;
  dispose: () => void;
}

const RAYCAST_LAYER = 1;

export function buildRamenShop(
  maxAnisotropy: number,
  pixelRatio: number,
  initialLang: Language = 'en'
): RamenShopSceneHandle {
  let currentLang: Language = initialLang;
  const root = new THREE.Group();
  const hitboxes: THREE.Mesh[] = [];
  const stations = new Map<StationId, InteractiveStation>();
  const disposables: Array<{ dispose: () => void }> = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Shared PBR Materials
  const darkSteelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x161c2a,
      roughness: 0.48,
      metalness: 0.72,
    })
  );
  const charcoalWallMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1f293d,
      roughness: 0.78,
      metalness: 0.18,
    })
  );
  const corrugatedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x263147,
      roughness: 0.52,
      metalness: 0.55,
    })
  );
  const woodFrameMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x5c3621,
      roughness: 0.72,
      metalness: 0.05,
    })
  );
  const chromeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xdbe4f0,
      roughness: 0.16,
      metalness: 0.94,
    })
  );
  const stainlessMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.28,
      metalness: 0.85,
    })
  );
  const crimsonVinylMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.34,
      metalness: 0.08,
    })
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd99b38,
      roughness: 0.26,
      metalness: 0.88,
    })
  );

  // Textures
  const sidewalkTex = track(createSidewalkTexture(maxAnisotropy));
  const kitchenTileTex = track(createKitchenTileTexture(maxAnisotropy));
  const woodCounterTex = track(createWoodCounterTexture(maxAnisotropy));
  const mainSignTex = track(createMainNeonSignTexture(maxAnisotropy, currentLang));
  const kanjiSignTex = track(createVerticalKanjiSignTexture(maxAnisotropy));
  const projectsTex = track(createProjectsBoardTexture(maxAnisotropy, currentLang));
  const aboutTex = track(createAboutScreenTexture(maxAnisotropy, currentLang));
  const articlesTex = track(createArticlesTerminalTexture(maxAnisotropy, currentLang));
  const openSignTex = track(createOpenSignTexture(maxAnisotropy, currentLang));
  const posterTex = track(createPosterWallTexture(maxAnisotropy));
  const arcadeMarqueeTex = track(createArcadeMarqueeTexture(maxAnisotropy, currentLang));
  const vendingTex = track(createVendingDisplayTexture(maxAnisotropy, currentLang));
  const contactShadowTex = track(createContactShadowTexture());
  const arcadeScreen = createArcadeScreenCanvas();
  track(arcadeScreen.texture);
  const creditsTv = createCreditsTvCanvas();
  track(creditsTv.texture);

  // Helper to register an interactive hitbox
  const registerStation = (
    id: StationId,
    size: [number, number, number],
    worldPos: [number, number, number],
    rotationY = 0,
    highlightMaterials: THREE.MeshStandardMaterial[] = []
  ) => {
    const geo = track(new THREE.BoxGeometry(size[0], size[1], size[2]));
    const mat = track(
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const hitbox = new THREE.Mesh(geo, mat);
    hitbox.position.set(worldPos[0], worldPos[1], worldPos[2]);
    hitbox.rotation.y = rotationY;
    hitbox.layers.set(RAYCAST_LAYER);
    hitbox.userData.stationId = id;
    root.add(hitbox);
    hitboxes.push(hitbox);

    stations.set(id, {
      id,
      hitbox,
      anchorWorld: new THREE.Vector3(worldPos[0], worldPos[1] + size[1] * 0.52, worldPos[2]),
      highlightMaterials,
      baseEmissives: highlightMaterials.map((m) => m.emissiveIntensity),
    });
  };

  // =========================================================================
  // 1. GROUND DIORAMA BASE (Sidewalk, Curb, Street, Animated Puddles, Props)
  // =========================================================================
  const groundGroup = new THREE.Group();
  root.add(groundGroup);

  const sidewalkMat = track(
    new THREE.MeshStandardMaterial({
      map: sidewalkTex,
      roughness: 0.42,
      metalness: 0.24,
    })
  );
  const sidewalkSlab = new THREE.Mesh(
    track(new THREE.BoxGeometry(9.2, 0.36, 7.4)),
    sidewalkMat
  );
  sidewalkSlab.position.set(0, -0.18, 0.25);
  sidewalkSlab.receiveShadow = true;
  groundGroup.add(sidewalkSlab);

  const roadMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f131d,
      roughness: 0.54,
      metalness: 0.22,
    })
  );
  const roadBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(11.6, 0.26, 9.8)),
    roadMat
  );
  roadBase.position.set(0.3, -0.25, 0.6);
  roadBase.receiveShadow = true;
  groundGroup.add(roadBase);

  const curbMat = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82, metalness: 0.08 })
  );
  const frontCurb = new THREE.Mesh(track(new THREE.BoxGeometry(9.28, 0.12, 0.24)), curbMat);
  frontCurb.position.set(0, -0.05, 3.95);
  frontCurb.receiveShadow = true;
  groundGroup.add(frontCurb);

  // Animated rain-ripple puddles catching neon reflections
  const puddleRippleMat = track(createPuddleRippleMaterial());
  const puddle1 = new THREE.Mesh(track(new THREE.PlaneGeometry(2.1, 1.4)), puddleRippleMat);
  puddle1.rotation.x = -Math.PI / 2;
  puddle1.position.set(-1.3, 0.008, 2.75);
  groundGroup.add(puddle1);

  const puddle2 = new THREE.Mesh(track(new THREE.PlaneGeometry(1.7, 1.2)), puddleRippleMat);
  puddle2.rotation.x = -Math.PI / 2;
  puddle2.position.set(2.1, 0.008, 2.55);
  groundGroup.add(puddle2);

  // Soft radial contact shadow grounding planes beneath street props
  const contactShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.65,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const addContactShadow = (x: number, z: number, sx: number, sz: number, rotY = 0) => {
    const plane = new THREE.Mesh(track(new THREE.PlaneGeometry(sx, sz)), contactShadowMat);
    plane.rotation.x = -Math.PI / 2;
    plane.rotation.z = rotY;
    plane.position.set(x, 0.012, z);
    groundGroup.add(plane);
  };
  addContactShadow(0, -0.4, 4.5, 3.6);
  addContactShadow(-2.82, 1.15, 1.35, 1.35, 0.38);
  addContactShadow(2.85, 0.72, 1.55, 1.25, -0.34);
  addContactShadow(3.2, 2.42, 0.9, 1.65, -0.78);
  [-0.95, 0.0, 0.95].forEach((sx) => addContactShadow(sx, 1.62, 0.56, 0.56));

  const reflections = track(new THREE.MeshBasicMaterial({
    map:track(streetLight()), transparent:true, blending:THREE.AdditiveBlending,
    opacity:.68, depthWrite:false, toneMapped:false
  }));
  const lightPool = new THREE.Mesh(track(new THREE.PlaneGeometry(8.6,2.62)),reflections);
  lightPool.rotation.x=-Math.PI/2;
  lightPool.position.set(0,.005,2.48);
  groundGroup.add(lightPool);

  const trayShade = track(new THREE.PlaneGeometry(1,1));
  for(const [x,z,w,d] of [[.05,.98,.52,.46],[.46,.98,.34,.25],[-.32,.96,.31,.22],[-.666,1.012,.28,.24],[1.349,1.012,.28,.24]]){
    const shade = new THREE.Mesh(trayShade,contactShadowMat);
    shade.position.set(x,x===.05?1.129:1.122,z);
    shade.rotation.x=-Math.PI/2;
    shade.scale.set(w,d,1);
    root.add(shade);
  }
  // Manhole cover
  const manhole = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.42, 0.42, 0.025, 20)),
    darkSteelMat
  );
  manhole.position.set(1.2, 0.012, 4.55);
  manhole.receiveShadow = true;
  groundGroup.add(manhole);

  // Traffic cone on front-left curb
  const coneGroup = new THREE.Group();
  coneGroup.position.set(-3.75, 0, 3.25);
  const orangeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45, metalness: 0.05 })
  );
  const whiteReflectMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.1 })
  );
  const coneBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.04, 0.38)), orangeMat);
  coneBase.position.y = 0.02;
  coneBase.castShadow = true;
  const coneBody = new THREE.Mesh(track(new THREE.ConeGeometry(0.14, 0.56, 16)), orangeMat);
  coneBody.position.y = 0.3;
  coneBody.castShadow = true;
  const coneBand = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.078, 0.105, 0.12, 16)),
    whiteReflectMat
  );
  coneBand.position.y = 0.31;
  coneGroup.add(coneBase, coneBody, coneBand);
  groundGroup.add(coneGroup);

  // Stacked milk crates + street trash bin
  const crateMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.58, metalness: 0.1 })
  );
  const crateGeo = track(new THREE.BoxGeometry(0.42, 0.3, 0.42));
  const crate1 = new THREE.Mesh(crateGeo, crateMat);
  crate1.position.set(-2.05, 0.15, 0.45);
  crate1.rotation.y = 0.12;
  crate1.castShadow = true;
  crate1.receiveShadow = true;
  const crate2 = new THREE.Mesh(crateGeo, crateMat);
  crate2.position.set(-2.02, 0.45, 0.47);
  crate2.rotation.y = -0.18;
  crate2.castShadow = true;
  crate2.receiveShadow = true;
  groundGroup.add(crate1, crate2);

  // Trash bin beside vending machine
  const binGroup = new THREE.Group();
  binGroup.position.set(3.75, 0, 0.45);
  const binBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.22, 0.19, 0.72, 16)),
    stainlessMat
  );
  binBody.position.y = 0.36;
  binBody.castShadow = true;
  const binLid = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.23, 0.23, 0.08, 16)),
    darkSteelMat
  );
  binLid.position.y = 0.74;
  binGroup.add(binBody, binLid);
  groundGroup.add(binGroup);

  // =========================================================================
  // 2. RETRO JAPANESE DELIVERY MOPED / SCOOTER (Front-Right Sidewalk)
  // =========================================================================
  const scooterGroup = new THREE.Group();
  scooterGroup.position.set(3.2, 0, 2.42);
  scooterGroup.rotation.y = -0.78;
  root.add(scooterGroup);

  const tireMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.86, metalness: 0.05 })
  );
  const scooterPaintMat = track(
    new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.24, metalness: 0.45 })
  );

  const wheelGeo = track(new THREE.TorusGeometry(0.18, 0.065, 10, 20));
  const frontWheel = new THREE.Mesh(wheelGeo, tireMat);
  frontWheel.rotation.y = Math.PI / 2;
  frontWheel.position.set(0, 0.24, 0.52);
  frontWheel.castShadow = true;

  const rearWheel = new THREE.Mesh(wheelGeo, tireMat);
  rearWheel.rotation.y = Math.PI / 2;
  rearWheel.position.set(0, 0.24, -0.48);
  rearWheel.castShadow = true;

  const scooterDeck = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.32, 0.12, 0.96)),
    scooterPaintMat
  );
  scooterDeck.position.set(0, 0.34, 0.02);
  scooterDeck.castShadow = true;

  const frontShield = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.34, 0.62, 0.16)),
    scooterPaintMat
  );
  frontShield.position.set(0, 0.62, 0.44);
  frontShield.rotation.x = -0.22;
  frontShield.castShadow = true;

  const handlebar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 10)),
    chromeMat
  );
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 0.96, 0.38);

  const headlight = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.075, 12, 12)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xfef9c3,
        emissive: 0xfef08a,
        emissiveIntensity: 2.2,
      })
    )
  );
  headlight.position.set(0, 0.82, 0.52);

  const seat = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.28, 0.12, 0.44)),
    crimsonVinylMat
  );
  seat.position.set(0, 0.64, -0.14);
  seat.castShadow = true;

  // Rear ramen delivery cargo box
  const cargoBox = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.42, 0.36, 0.42)),
    [crimsonVinylMat]
  );
  cargoBox.position.set(0, 0.78, -0.52);
  cargoBox.castShadow = true;
  const badgeMat = track(new THREE.MeshStandardMaterial({map:track(deliveryBadge()),roughness:.5}));
  cargoBox.material = [badgeMat,badgeMat,crimsonVinylMat,chromeMat,badgeMat,badgeMat];
  const lid = new THREE.Mesh(track(new THREE.BoxGeometry(.446,.052,.446)),crimsonVinylMat);
  lid.position.y=.176;
  cargoBox.add(lid);
  const tailLight = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.16, 0.06, 0.04)),
    track(new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.0 }))
  );
  tailLight.position.set(0, 0.56, -0.72);

  scooterGroup.add(
    frontWheel,
    rearWheel,
    scooterDeck,
    frontShield,
    handlebar,
    headlight,
    seat,
    cargoBox,
    tailLight
  );

  // =========================================================================
  // 3. MAIN RAMEN SHOP STRUCTURE, KITCHEN & ARTICULATED CYBER-CHEF
  // =========================================================================
  const shopGroup = new THREE.Group();
  root.add(shopGroup);

  const shopFloor = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.8, 0.12, 3.0)),
    darkSteelMat
  );
  shopFloor.position.set(0, 0.06, -0.45);
  shopFloor.receiveShadow = true;
  shopFloor.castShadow = true;
  shopGroup.add(shopFloor);

  const kitchenWallMat = track(
    new THREE.MeshStandardMaterial({
      map: kitchenTileTex,
      roughness: 0.38,
      metalness: 0.12,
    })
  );
  const backWall = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.8, 2.85, 0.16)),
    kitchenWallMat
  );
  backWall.position.set(0, 1.54, -1.87);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  shopGroup.add(backWall);

  const leftWall = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.16, 2.85, 3.0)),
    corrugatedMat
  );
  leftWall.position.set(-1.82, 1.54, -0.45);
  leftWall.castShadow = true;
  leftWall.receiveShadow = true;
  shopGroup.add(leftWall);

  const rightWall = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.16, 2.85, 3.0)),
    corrugatedMat
  );
  rightWall.position.set(1.82, 1.54, -0.45);
  rightWall.castShadow = true;
  rightWall.receiveShadow = true;
  shopGroup.add(rightWall);

  // Menu poster on outer right wall
  const posterMat = track(
    new THREE.MeshStandardMaterial({ map: posterTex, roughness: 0.55 })
  );
  const sidePoster = new THREE.Mesh(track(new THREE.PlaneGeometry(0.68, 1.02)), posterMat);
  sidePoster.rotation.y = Math.PI / 2;
  sidePoster.position.set(1.908, 1.48, 0.25);
  shopGroup.add(sidePoster);

  const counterFrontBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.52, 0.98, 0.42)),
    charcoalWallMat
  );
  counterFrontBase.position.set(0, 0.55, 0.85);
  counterFrontBase.castShadow = true;
  counterFrontBase.receiveShadow = true;
  shopGroup.add(counterFrontBase);
  const slats = track(new THREE.InstancedMesh(
    track(new THREE.BoxGeometry(.069,.86,.038)),woodFrameMat,36));
  const matrix = new THREE.Matrix4();
  for(let i=0;i<36;i++) slats.setMatrixAt(i,matrix.makeTranslation((i-17.5)*.096,.54,1.072));
  shopGroup.add(slats);
  const edge = new THREE.Mesh(track(new THREE.BoxGeometry(3.69,.018,.016)),brassMat);
  edge.position.set(0,1.059,1.325);
  shopGroup.add(edge);

  const pillarGeo = track(new THREE.BoxGeometry(0.16, 2.85, 0.16));
  const leftPillar = new THREE.Mesh(pillarGeo, woodFrameMat);
  leftPillar.position.set(-1.76, 1.54, 0.98);
  leftPillar.castShadow = true;
  const rightPillar = new THREE.Mesh(pillarGeo, woodFrameMat);
  rightPillar.position.set(1.76, 1.54, 0.98);
  rightPillar.castShadow = true;
  shopGroup.add(leftPillar, rightPillar);

  const counterTopMat = track(
    new THREE.MeshStandardMaterial({
      map: woodCounterTex,
      bumpMap:woodCounterTex, bumpScale:.013,
      roughness: 0.42,
      metalness: 0.08,
    })
  );
  const counterTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.72, 0.09, 0.72)),
    counterTopMat
  );
  counterTop.position.set(0, 1.075, 0.96);
  counterTop.castShadow = true;
  counterTop.receiveShadow = true;
  shopGroup.add(counterTop);

  // Small neon OPEN 24H sign on counter front
  const openSignMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x050508,
      emissiveMap: openSignTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
      roughness: 0.35,
    })
  );
  const openSign = new THREE.Mesh(track(new THREE.PlaneGeometry(0.68, 0.34)), openSignMat);
  openSign.position.set(-1.22, 0.62, 1.106);
  shopGroup.add(openSign);

  // Countertop Condiment Bottles (Soy Sauce, Chili Oil) & Chopstick Box
  const soyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25, metalness: 0.1 })
  );
  const chiliMat = track(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.22, metalness: 0.08 })
  );
  const soyBottle = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.032, 0.038, 0.14, 12)),
    soyMat
  );
  soyBottle.position.set(-0.36, 1.19, 0.92);
  const chiliBottle = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.028, 0.034, 0.12, 12)),
    chiliMat
  );
  chiliBottle.position.set(-0.26, 1.18, 0.96);
  const chopstickBox = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.24, 0.055, 0.08)),
    woodFrameMat
  );
  chopstickBox.position.set(-0.42, 1.15, 1.06);
  shopGroup.add(soyBottle, chiliBottle, chopstickBox);

  const footBar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.025, 0.025, 3.3, 12)),
    brassMat
  );
  footBar.rotation.z = Math.PI / 2;
  footBar.position.set(0, 0.22, 1.24);
  shopGroup.add(footBar);

  // Kitchen Stainless Counter, Stove & Boiling Stockpot
  const kitchenCounter = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.25, 0.92, 0.72)),
    stainlessMat
  );
  kitchenCounter.position.set(0, 0.58, -1.4);
  kitchenCounter.castShadow = true;
  kitchenCounter.receiveShadow = true;
  shopGroup.add(kitchenCounter);

  const hood = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.4, 0.42, 0.82)),
    stainlessMat
  );
  hood.position.set(0, 2.38, -1.38);
  hood.castShadow = true;
  shopGroup.add(hood);

  const potProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.26, 0),
    new THREE.Vector2(0.28, 0.42),
    new THREE.Vector2(0.3, 0.44),
    new THREE.Vector2(0.26, 0.44),
    new THREE.Vector2(0.25, 0.04),
    new THREE.Vector2(0, 0.04),
  ];
  const stockPot = new THREE.Mesh(
    track(new THREE.LatheGeometry(potProfile, 24)),
    stainlessMat
  );
  stockPot.position.set(-0.45, 1.04, -1.38);
  stockPot.castShadow = true;
  shopGroup.add(stockPot);

  // Stacked Ceramic Ramen Bowls & Bamboo Steamer on Kitchen Counter
  const kitchenCeramicMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.22, metalness: 0.05 })
  );
  for (let bIdx = 0; bIdx < 3; bIdx++) {
    const stackedBowl = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.14, 0.08, 0.09, 16)),
      kitchenCeramicMat
    );
    stackedBowl.position.set(0.85, 1.08 + bIdx * 0.065, -1.36);
    stackedBowl.castShadow = true;
    shopGroup.add(stackedBowl);
  }
  const bambooMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc89b62, roughness: 0.72, metalness: 0.05 })
  );
  const bambooSteamer = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.18, 0.18, 0.22, 18)),
    bambooMat
  );
  bambooSteamer.position.set(0.32, 1.15, -1.38);
  bambooSteamer.castShadow = true;
  shopGroup.add(bambooSteamer);

  const chef = track(createSezim(shopGroup));
  // Warm interior pendant lamps
  const pendantMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xff9f43,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    })
  );
  [-0.8, 0.8].forEach((px) => {
    const shade = new THREE.Mesh(
      track(new THREE.ConeGeometry(0.18, 0.16, 16)),
      darkSteelMat
    );
    shade.position.set(px, 2.52, 0.1);
    const bulb = new THREE.Mesh(track(new THREE.SphereGeometry(0.06, 12, 12)), pendantMat);
    bulb.position.set(px, 2.44, 0.1);
    shopGroup.add(shade, bulb);
  });

  // Roof Slab & Slanted Awning Overhang
  const roofMain = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.1, 0.24, 3.35)),
    darkSteelMat
  );
  roofMain.position.set(0, 2.98, -0.35);
  roofMain.castShadow = true;
  roofMain.receiveShadow = true;
  shopGroup.add(roofMain);

  const awning = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.2, 0.12, 1.28)),
    corrugatedMat
  );
  awning.position.set(0, 2.74, 1.48);
  awning.rotation.x = 0.24;
  awning.castShadow = true;
  awning.receiveShadow = true;
  shopGroup.add(awning);

  // Rooftop Water Tank & Exhaust Chimney
  const tankGroup = new THREE.Group();
  tankGroup.position.set(-1.18, 3.1, -1.05);
  root.add(tankGroup);

  const tankBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.42, 0.42, 0.92, 20)),
    stainlessMat
  );
  tankBody.position.y = 0.82;
  tankBody.castShadow = true;
  const tankCap = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.44, 0.2, 20)),
    darkSteelMat
  );
  tankCap.position.y = 1.38;
  for (let li = 0; li < 4; li++) {
    const a = (li * Math.PI) / 2 + Math.PI / 4;
    const leg = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.025, 0.025, 0.44, 8)),
      darkSteelMat
    );
    leg.position.set(Math.cos(a) * 0.28, 0.22, Math.sin(a) * 0.28);
    tankGroup.add(leg);
  }
  tankGroup.add(tankBody, tankCap);

  // Exhaust vent chimney on roof
  const chimney = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.14, 0.16, 0.72, 14)),
    stainlessMat
  );
  chimney.position.set(-0.25, 3.45, -1.35);
  chimney.castShadow = true;
  root.add(chimney);

  // Glowing Neon Roof Trim Tubes
  const cyanNeonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      emissive: 0x22d3ee,
      emissiveIntensity: 1.65,
      roughness: 0.15,
    })
  );
  const pinkNeonMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfbcfe8,
      emissive: 0xff3b82,
      emissiveIntensity: 1.65,
      roughness: 0.15,
    })
  );
  const awningTrim = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.22, 0.045, 0.05)),
    pinkNeonMat
  );
  awningTrim.position.set(0, 2.57, 2.08);
  shopGroup.add(awningTrim);

  const roofTrim = new THREE.Mesh(
    track(new THREE.BoxGeometry(4.12, 0.045, 0.05)),
    cyanNeonMat
  );
  roofTrim.position.set(0, 3.09, 1.32);
  shopGroup.add(roofTrim);

  // =========================================================================
  // 4. BAR STOOLS & HERO RAMEN BOWL ON COUNTER
  // =========================================================================
  const stoolPositions = [-0.95, 0.0, 0.95];
  stoolPositions.forEach((sx) => {
    const stool = new THREE.Group();
    stool.position.set(sx, 0, 1.62);

    const baseDisc = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.18, 0.22, 0.035, 20)),
      chromeMat
    );
    baseDisc.position.y = 0.0175;
    baseDisc.castShadow = true;

    const stem = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.03, 0.03, 0.64, 14)),
      chromeMat
    );
    stem.position.y = 0.34;
    stem.castShadow = true;

    const footRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.16, 0.014, 10, 24)),
      chromeMat
    );
    footRing.rotation.x = Math.PI / 2;
    footRing.position.y = 0.24;

    const cushion = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.21, 0.2, 0.09, 24)),
      crimsonVinylMat
    );
    cushion.position.y = 0.69;
    cushion.castShadow = true;
    cushion.receiveShadow = true;

    const cushionTrim = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.205, 0.012, 8, 24)),
      chromeMat
    );
    cushionTrim.rotation.x = Math.PI / 2;
    cushionTrim.position.y = 0.66;

    stool.add(baseDisc, stem, footRing, cushion, cushionTrim);
    shopGroup.add(stool);
  });

  // Hero Ceramic Ramen Bowl on Counter
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(0.05, 1.12, 0.98);
  const bowlProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.11, 0),
    new THREE.Vector2(0.12, 0.03),
    new THREE.Vector2(0.22, 0.14),
    new THREE.Vector2(0.24, 0.19),
    new THREE.Vector2(0.22, 0.19),
    new THREE.Vector2(0.19, 0.12),
    new THREE.Vector2(0.08, 0.04),
    new THREE.Vector2(0, 0.04),
  ];
  const ceramicMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffedd3, roughness: 0.18, metalness: 0.06 })
  );
  const bowlMesh = new THREE.Mesh(track(new THREE.LatheGeometry(bowlProfile, 28)), ceramicMat);
  bowlMesh.castShadow = true;
  bowlGroup.add(bowlMesh);

  // Fine oil beads break up the highlights across the broth.
  const soupCanvas=document.createElement('canvas');
  soupCanvas.width=soupCanvas.height=256;
  const soup=soupCanvas.getContext('2d')!;
  soup.fillStyle='#a64109';soup.fillRect(0,0,256,256);
  for(let i=0;i<420;i++){
    const r=.55+Math.random()**3*5;
    soup.beginPath();soup.arc(Math.random()*256,Math.random()*256,r,0,Math.PI*2);
    soup.fillStyle=i%3?'#ffb32d9f':'#de5718a0';soup.fill();
    soup.lineWidth=.65;soup.strokeStyle='#ffe6a59f';soup.stroke();
  }
  const brothMap=track(new THREE.CanvasTexture(soupCanvas));
  brothMap.colorSpace=THREE.SRGBColorSpace;
  const brothMat = track(
    new THREE.MeshStandardMaterial({
      map:brothMap, bumpMap:brothMap, bumpScale:.004,
      emissive: 0x78350f,
      emissiveIntensity: 0.35,
      roughness: 0.12,
      metalness: 0.1,
    })
  );
  const broth = new THREE.Mesh(track(new THREE.CircleGeometry(0.2, 24)), brothMat);
  broth.rotation.x = -Math.PI / 2;
  broth.position.y = 0.155;
  bowlGroup.add(broth);

  const eggWhite = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.048, 14, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.3 }))
  );
  eggWhite.scale.set(1.2, 0.45, 0.9);
  eggWhite.position.set(0.07, 0.162, 0.03);

  const eggYolk = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.028, 12, 10)),
    track(new THREE.MeshStandardMaterial({ color: 0xf76a06, roughness: 0.31 }))
  );
  eggYolk.scale.set(1.13, .67, 1.13);
  eggYolk.position.set(0.07, 0.179, 0.03);

  const chashu = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.055, 0.055, 0.015, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.55 }))
  );
  chashu.position.set(-0.07, 0.165, -0.02);

  const nori = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.08, 0.11, 0.008)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 }))
  );
  nori.position.set(0, 0.2, -0.14);
  nori.rotation.x = -0.25;

  bowlGroup.add(eggWhite,eggYolk,chashu,nori);
  shopGroup.add(bowlGroup);
  const bowlToppings: Record<RamenToppingId, THREE.Object3D[]> = {
    egg: [eggWhite, eggYolk],
    chashu: [chashu],
    nori: [nori],
  };

  // Under-counter warm LED accent strip
  const underCounterLed = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.5, 0.025, 0.03)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xfde68a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.4,
      })
    )
  );
  underCounterLed.position.set(0, 1.015, 1.31);
  shopGroup.add(underCounterLed);

  // Composite 8-part Waving Maneki-Neko (Lucky Cat) seated on counter right
  const nekoGroup = new THREE.Group();
  nekoGroup.position.set(0.46, 1.12, 0.98);
  nekoGroup.rotation.y = -0.25;
  shopGroup.add(nekoGroup);

  const nekoPorcelainMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.06 })
  );
  const nekoBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.062, 0.082, 0.14, 16)),
    nekoPorcelainMat
  );
  nekoBody.position.y = 0.07;
  nekoBody.castShadow = true;

  const nekoHead = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.068, 16, 14)),
    nekoPorcelainMat
  );
  nekoHead.position.y = 0.175;
  nekoHead.castShadow = true;

  const earGeo = track(new THREE.ConeGeometry(0.024, 0.044, 4));
  const nekoEarL = new THREE.Mesh(earGeo, nekoPorcelainMat);
  nekoEarL.position.set(-0.04, 0.235, 0);
  nekoEarL.rotation.z = 0.28;
  const nekoEarR = new THREE.Mesh(earGeo, nekoPorcelainMat);
  nekoEarR.position.set(0.04, 0.235, 0);
  nekoEarR.rotation.z = -0.28;

  const nekoCollar = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.056, 0.011, 8, 18)),
    crimsonVinylMat
  );
  nekoCollar.rotation.x = Math.PI / 2;
  nekoCollar.position.y = 0.125;

  const nekoBell = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.016, 10, 10)),
    brassMat
  );
  nekoBell.position.set(0, 0.115, 0.062);

  const nekoKoban = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.044, 0.056, 0.012)),
    brassMat
  );
  nekoKoban.position.set(0, 0.055, 0.072);

  const nekoPawPivot = new THREE.Group();
  nekoPawPivot.position.set(0.068, 0.115, 0.02);
  const nekoPaw = new THREE.Mesh(
    track(new THREE.CapsuleGeometry(0.018, 0.065, 6, 10)),
    nekoPorcelainMat
  );
  nekoPaw.position.set(0.01, 0.04, 0.01);
  nekoPaw.rotation.z = -0.2;
  nekoPawPivot.add(nekoPaw);

  nekoGroup.add(
    nekoBody,
    nekoHead,
    nekoEarL,
    nekoEarR,
    nekoCollar,
    nekoBell,
    nekoKoban,
    nekoPawPivot
  );

  // Rising GLSL Steam Particles above Counter Bowl, Kitchen Pot & Roof Chimney
  const steamMat = track(createSteamShaderMaterial());
  const createSteamPoints = (count: number, radius: number) => {
    const geo = track(new THREE.BufferGeometry());
    const pos = new Float32Array(count * 3);
    const off = new Float32Array(count);
    const rad = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * radius * 0.5;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = (Math.random() - 0.5) * radius * 0.5;
      off[i] = Math.random();
      rad[i] = radius;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('aOffset', new THREE.BufferAttribute(off, 1));
    geo.setAttribute('aRadius', new THREE.BufferAttribute(rad, 1));
    return new THREE.Points(geo, steamMat);
  };

  const bowlSteam = createSteamPoints(42, 0.09);
  bowlSteam.position.set(0.05, 1.3, 0.98);
  shopGroup.add(bowlSteam);
  let orderPulse = 0;

  const potSteam = createSteamPoints(32, 0.18);
  potSteam.position.set(-0.45, 1.48, -1.38);
  shopGroup.add(potSteam);

  const chimneySteam = createSteamPoints(28, 0.16);
  chimneySteam.position.set(-0.25, 3.82, -1.35);
  root.add(chimneySteam);

  // =========================================================================
  // 5. HANGING NOREN CURTAINS & PAPER LANTERNS
  // =========================================================================
  const norenPanels: THREE.Mesh[] = [];
  const norenKanji = ['ら', 'ー', 'め', 'ん'];
  norenKanji.forEach((k, idx) => {
    const tex = track(createNorenTexture(maxAnisotropy, k));
    const mat = track(
      new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.85,
        side: THREE.DoubleSide,
      })
    );
    const cloth = track(new THREE.PlaneGeometry(.59,.62,28,5));
    const vertices = cloth.attributes.position;
    for(let i=0;i<vertices.count;i++){
      const x=vertices.getX(i), drop=.31-vertices.getY(i);
      vertices.setZ(i, (.014+.018*drop)*Math.sin(33*x+idx)+.008*Math.sin(61*x));
      vertices.setY(i,vertices.getY(i)+drop*.018*Math.cos(34*x+idx));
    }
    cloth.computeVertexNormals();
    const panel = new THREE.Mesh(cloth,mat);
    panel.scale.y=.66;
    panel.position.set(-0.98 + idx * 0.64, 2.32, 1.18);
    panel.castShadow = true;
    norenPanels.push(panel);
    shopGroup.add(panel);
  });

  const lanterns: THREE.Group[] = [];
  const glowMaterial=track(new THREE.SpriteMaterial({
    map:track(paperGlow()),color:0xff6924,opacity:.38,
    blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false
  }));
  track(shopDetails(shopGroup,glowMaterial));
  const lanternData = [
    { x: -1.55, kanji: '麺' },
    { x: 1.55, kanji: '味' },
  ];
  lanternData.forEach((ld) => {
    const lg = new THREE.Group();
    lg.position.set(ld.x*1.068, 2.45, 1.72);

    const cord = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.01, 0.01, 0.24, 8)),
      darkSteelMat
    );
    cord.position.y = -0.12;

    const lTex = track(createLanternTexture(maxAnisotropy, ld.kanji));
    const lMat = track(
      new THREE.MeshStandardMaterial({
        map: lTex,
        emissiveMap: lTex,
        emissive: 0xff5a1f,
        emissiveIntensity: 1.45,
        roughness: 0.6,
      })
    );
    const body = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 18, 16)), lMat);
    body.scale.set(0.85, 1.22, 0.85);
    body.position.y = -0.44;

    const capTop = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.11, 0.13, 0.05, 16)),
      darkSteelMat
    );
    capTop.position.y = -0.2;
    const capBot = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.12, 0.1, 0.05, 16)),
      darkSteelMat
    );
    capBot.position.y = -0.68;

    const halo=new THREE.Sprite(glowMaterial);
    halo.position.copy(body.position);
    halo.scale.set(1.24,1.38,1);
    lg.add(cord, body, capTop, capBot,halo);
    lanterns.push(lg);
    shopGroup.add(lg);
  });

  // =========================================================================
  // Warm bulbs along the eaves, with just one draw call for the row.
  const bulbs = track(new THREE.InstancedMesh(track(new THREE.SphereGeometry(.033,10,7)),
    track(new THREE.MeshBasicMaterial({color:0xffcd83,toneMapped:false})),17));
  for(let i=0;i<17;i++) bulbs.setMatrixAt(i,matrix.makeTranslation((i-8)*.23,2.5,2.045));
  shopGroup.add(bulbs);

  // 6. NEON SIGNS & INTERACTIVE DIGITAL DISPLAYS
  // =========================================================================
  const mainSignGroup = new THREE.Group();
  mainSignGroup.position.set(-0.55, 4.35, 0.72);
  const mainSignBacking = new THREE.Mesh(
    track(new THREE.BoxGeometry(3.26, 1.24, 0.16)),
    darkSteelMat
  );
  mainSignBacking.castShadow = true;
  const mainSignFaceMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x050508,
      emissiveMap: mainSignTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.88,
      roughness: 0.35,
    })
  );
  const mainSignFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(3.16, 1.14)),
    mainSignFaceMat
  );
  mainSignFace.position.z = 0.085;
  const strutGeo = track(new THREE.CylinderGeometry(0.035, 0.035, 0.9, 10));
  const strut1 = new THREE.Mesh(strutGeo, darkSteelMat);
  strut1.position.set(-1.1, -0.94, 0);
  const strut2 = new THREE.Mesh(strutGeo, darkSteelMat);
  strut2.position.set(1.1, -0.94, 0);
  mainSignGroup.add(mainSignBacking, mainSignFace, strut1, strut2);
  shopGroup.add(mainSignGroup);

  const bladeSignGroup = new THREE.Group();
  bladeSignGroup.position.set(2.14, 3.17, 1.02);
  bladeSignGroup.rotation.y = -.58;
  const bladeBacking = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.12, 1.72, 0.56)),
    darkSteelMat
  );
  const bladeFaceMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x050508,
      emissiveMap: kanjiSignTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.88,
      roughness: 0.35,
    })
  );
  const bladeFaceRight = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.5, 1.62)),
    bladeFaceMat
  );
  bladeFaceRight.rotation.y = Math.PI / 2;
  bladeFaceRight.position.x = 0.065;
  const bladeFaceLeft = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.5, 1.62)),
    bladeFaceMat
  );
  bladeFaceLeft.rotation.y = -Math.PI / 2;
  bladeFaceLeft.position.x = -0.065;
  const bladeMount = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.32, 0.08, 0.08)),
    darkSteelMat
  );
  bladeMount.position.set(-0.2, 0.45, 0);
  bladeSignGroup.add(bladeBacking, bladeFaceRight, bladeFaceLeft, bladeMount);
  shopGroup.add(bladeSignGroup);

  // STATION 1: PROJECTS BOARD
  const projectsMonitorGroup = new THREE.Group();
  projectsMonitorGroup.position.set(-0.35, 3.24, 1.91);
  projectsMonitorGroup.rotation.x = -0.05;
  const projFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.92, 1.16, 0.12)),
    darkSteelMat
  );
  projFrame.castShadow = true;
  const projScreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x050508,
      emissiveMap: projectsTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
      roughness: 0.35,
    })
  );
  const projScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.8, 1.04)),
    projScreenMat
  );
  projScreen.position.z = 0.065;
  projScreen.layers.enable(RAYCAST_LAYER);
  projectsMonitorGroup.add(projFrame, projScreen);
  shopGroup.add(projectsMonitorGroup);
  const glint = new THREE.Mesh(track(new THREE.PlaneGeometry(.32,.024)),
    track(new THREE.MeshBasicMaterial({color:0xffce83, transparent:true, depthWrite:false})));
  projectsMonitorGroup.add(glint);
  glint.visible = false;
  let sweep = 1;

  registerStation('projects', [2.05, 1.28, 0.45], [-0.35, 3.24, 1.91], 0, [projScreenMat]);

  // STATION 2: ABOUT ME SCREEN
  const aboutGroup = new THREE.Group();
  aboutGroup.position.set(1.02, 1.72, 0.72);
  aboutGroup.rotation.y = -0.22;
  const aboutFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.92, 0.74, 0.08)),
    darkSteelMat
  );
  aboutFrame.castShadow = true;
  const aboutScreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x050508,
      emissiveMap: aboutTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
      roughness: 0.35,
    })
  );
  const aboutScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.84, 0.66)),
    aboutScreenMat
  );
  aboutScreen.position.z = 0.045;
  const aboutStand = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.03, 0.04, 0.28, 10)),
    darkSteelMat
  );
  aboutStand.position.y = -0.45;
  aboutGroup.add(aboutFrame, aboutScreen, aboutStand);
  shopGroup.add(aboutGroup);

  registerStation('about', [1.1, 0.9, 0.45], [1.02, 1.72, 0.72], -0.22, [aboutScreenMat]);

  // STATION 3: ARTICLES TERMINAL
  const articlesGroup = new THREE.Group();
  articlesGroup.position.set(-1.58, 1.88, 1.12);
  articlesGroup.rotation.y = 0.35;
  const artFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.76, 0.76, 0.09)),
    darkSteelMat
  );
  artFrame.castShadow = true;
  const artScreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x050508,
      emissiveMap: articlesTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
      roughness: 0.35,
    })
  );
  const artScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.68, 0.68)),
    artScreenMat
  );
  artScreen.position.z = 0.05;
  articlesGroup.add(artFrame, artScreen);
  shopGroup.add(articlesGroup);

  registerStation('articles', [0.95, 0.95, 0.45], [-1.58, 1.88, 1.12], 0.35, [artScreenMat]);

  // STATION 4: LIVE ANIMATED RETRO CRT TV (CREDITS)
  const tvGroup = new THREE.Group();
  tvGroup.position.set(1.52, 2.02, 0.96);
  tvGroup.rotation.y = -0.28;
  const tvBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.56, 0.44, 0.46)),
    track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.35 }))
  );
  tvBody.castShadow = true;
  const tvScreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x050508,
      emissiveMap: creditsTv.texture,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
      roughness: 0.35,
    })
  );
  const tvScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.46, 0.34)), tvScreenMat);
  tvScreen.position.z = 0.235;
  const ant1 = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.007, 0.007, 0.38, 6)),
    chromeMat
  );
  ant1.position.set(-0.08, 0.36, -0.05);
  ant1.rotation.z = 0.42;
  const ant2 = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.007, 0.007, 0.38, 6)),
    chromeMat
  );
  ant2.position.set(0.08, 0.36, -0.05);
  ant2.rotation.z = -0.42;
  tvGroup.add(tvBody, tvScreen, ant1, ant2);
  shopGroup.add(tvGroup);

  registerStation('credits', [0.75, 0.72, 0.62], [1.52, 2.02, 0.96], -0.28, [tvScreenMat]);

  // =========================================================================
  // 7. ROOFTOP HOLOGRAM DISH & PARTICLE RAMEN BOWL
  // =========================================================================
  const holoGroup = new THREE.Group();
  holoGroup.position.set(1.47, 3.12, -0.55);
  root.add(holoGroup);

  const dishProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.32, 0),
    new THREE.Vector2(0.28, 0.16),
    new THREE.Vector2(0.58, 0.34),
    new THREE.Vector2(0.54, 0.36),
    new THREE.Vector2(0.18, 0.18),
    new THREE.Vector2(0, 0.16),
  ];
  const dishMesh = new THREE.Mesh(track(new THREE.LatheGeometry(dishProfile, 28)), darkSteelMat);
  dishMesh.castShadow = true;
  holoGroup.add(dishMesh);

  const emitterRingMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    })
  );
  const emitterRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.45, 0.02, 10, 32)),
    emitterRingMat
  );
  emitterRing.rotation.x = Math.PI / 2;
  emitterRing.position.y = 0.32;
  holoGroup.add(emitterRing);

  const holoBowlGroup = new THREE.Group();
  holoBowlGroup.position.set(0, 1.05, 0);
  holoGroup.add(holoBowlGroup);

  const holoCount = 2400;
  const holoPos = new Float32Array(holoCount * 3);
  const holoScale = new Float32Array(holoCount);
  const holoPhase = new Float32Array(holoCount);
  const holoColor = new Float32Array(holoCount * 3);
  const holoGroupAttr = new Float32Array(holoCount);

  const cyanCol = new THREE.Color(0x38bdf8);
  const pinkCol = new THREE.Color(0xff4d8d);
  const goldCol = new THREE.Color(0xfbbf24);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < holoCount; i++) {
    let x = 0;
    let y = 0;
    let z = 0;
    let groupMix = 0;

    if (i < 1350) {
      const t = Math.random();
      const angle = Math.random() * Math.PI * 2;
      const r = 0.18 + t * 0.56;
      const height = Math.pow(t, 1.45) * 0.52 - 0.22;
      x = Math.cos(angle) * r;
      y = height;
      z = Math.sin(angle) * r;
      groupMix = t * 0.65;
      tmpCol.copy(cyanCol).lerp(pinkCol, groupMix);
    } else if (i < 1850) {
      const angle = Math.random() * Math.PI * 6;
      const r = 0.12 + Math.random() * 0.42;
      x = Math.cos(angle) * r;
      y = 0.22 + Math.sin(angle * 3) * 0.05;
      z = Math.sin(angle) * r;
      groupMix = 0.85;
      tmpCol.copy(goldCol);
    } else if (i < 2150) {
      const pairIdx = i % 2;
      const s = Math.random();
      x = -0.35 + s * 1.1;
      y = 0.36 + s * 0.18 + pairIdx * 0.05;
      z = -0.06 + pairIdx * 0.09 + s * 0.08;
      groupMix = 1.0;
      tmpCol.copy(pinkCol);
    } else {
      const s = Math.random();
      const angle = s * 10.0 + (i % 3) * 2.1;
      const r = 0.1 + s * 0.25;
      x = Math.cos(angle) * r;
      y = 0.35 + s * 0.72;
      z = Math.sin(angle) * r;
      groupMix = 0.2;
      tmpCol.copy(cyanCol);
    }

    holoPos[i * 3] = x;
    holoPos[i * 3 + 1] = y;
    holoPos[i * 3 + 2] = z;
    holoScale[i] = 0.7 + Math.random() * 0.9;
    holoPhase[i] = Math.random() * Math.PI * 2;
    holoGroupAttr[i] = groupMix;
    holoColor[i * 3] = tmpCol.r;
    holoColor[i * 3 + 1] = tmpCol.g;
    holoColor[i * 3 + 2] = tmpCol.b;
  }

  const holoGeo = track(new THREE.BufferGeometry());
  holoGeo.setAttribute('position', new THREE.BufferAttribute(holoPos, 3));
  holoGeo.setAttribute('aScale', new THREE.BufferAttribute(holoScale, 1));
  holoGeo.setAttribute('aPhase', new THREE.BufferAttribute(holoPhase, 1));
  holoGeo.setAttribute('aColor', new THREE.BufferAttribute(holoColor, 3));
  holoGeo.setAttribute('aGroup', new THREE.BufferAttribute(holoGroupAttr, 1));

  const holoShaderMat = track(createHologramShaderMaterial());
  holoShaderMat.uniforms.uPixelRatio.value = pixelRatio;
  const holoPoints = new THREE.Points(holoGeo, holoShaderMat);
  holoBowlGroup.add(holoPoints);

  registerStation('hologram', [1.55, 1.85, 1.55], [1.47, 4.1, -0.55], 0, [emitterRingMat]);

  // =========================================================================
  // 8. RETRO ARCADE MACHINE (Left Sidewalk)
  // =========================================================================
  const arcadeGroup = new THREE.Group();
  arcadeGroup.position.set(-2.82, 0, 1.15);
  arcadeGroup.rotation.y = 0.38;
  root.add(arcadeGroup);

  const arcadeBodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.42, metalness: 0.35 })
  );
  const arcadeAccentMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      emissive: 0xa855f7,
      emissiveIntensity: 1.5,
      roughness: 0.25,
    })
  );

  const arcBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.92, 0.96, 0.88)),
    arcadeBodyMat
  );
  arcBase.position.y = 0.48;
  arcBase.castShadow = true;
  arcBase.receiveShadow = true;

  const arcDeck = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.96, 0.14, 0.42)),
    darkSteelMat
  );
  arcDeck.position.set(0, 0.98, 0.28);
  arcDeck.rotation.x = 0.16;
  arcDeck.castShadow = true;

  const joyStickShaft = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.014, 0.014, 0.11, 10)),
    chromeMat
  );
  joyStickShaft.position.set(-0.24, 1.09, 0.3);
  const joyBall = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.036, 12, 12)),
    crimsonVinylMat
  );
  joyBall.position.set(-0.24, 1.15, 0.3);

  const btnColors = [0x22d3ee, 0xff4d8d, 0xfacc15, 0x34d399];
  btnColors.forEach((col, bi) => {
    const btn = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.026, 0.028, 0.025, 12)),
      track(
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.8,
          roughness: 0.25,
        })
      )
    );
    btn.position.set(0.05 + (bi % 2) * 0.09, 1.04, 0.26 + Math.floor(bi / 2) * 0.09);
    arcadeGroup.add(btn);
  });

  const arcUpper = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.92, 1.02, 0.72)),
    arcadeBodyMat
  );
  arcUpper.position.set(0, 1.46, -0.06);
  arcUpper.castShadow = true;

  const arcScreenMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x050508,
      emissiveMap: arcadeScreen.texture,
      emissive: 0xffffff,
      emissiveIntensity: 0.86,
      roughness: 0.35,
    })
  );
  const arcScreenMesh = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.72, 0.56)),
    arcScreenMat
  );
  arcScreenMesh.position.set(0, 1.38, 0.305);
  arcScreenMesh.rotation.x = -0.18;

  const arcMarqueeBox = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.92, 0.28, 0.76)),
    darkSteelMat
  );
  arcMarqueeBox.position.set(0, 1.98, 0.02);
  arcMarqueeBox.castShadow = true;

  const arcMarqueeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x050508,
      emissiveMap: arcadeMarqueeTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
      roughness: 0.35,
    })
  );
  const arcMarqueeFace = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.84, 0.24)),
    arcMarqueeMat
  );
  arcMarqueeFace.position.set(0, 1.98, 0.405);

  const arcTrimL = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 1.95, 0.03)), arcadeAccentMat);
  arcTrimL.position.set(-0.465, 1.02, 0.3);
  const arcTrimR = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 1.95, 0.03)), arcadeAccentMat);
  arcTrimR.position.set(0.465, 1.02, 0.3);

  const coinDoor = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.38, 0.03)), darkSteelMat);
  coinDoor.position.set(0, 0.45, 0.45);

  arcadeGroup.add(
    arcBase,
    arcDeck,
    joyStickShaft,
    joyBall,
    arcUpper,
    arcScreenMesh,
    arcMarqueeBox,
    arcMarqueeFace,
    arcTrimL,
    arcTrimR,
    coinDoor
  );

  registerStation('arcade', [1.15, 2.25, 1.15], [-2.82, 1.12, 1.15], 0.38, [
    arcScreenMat,
    arcMarqueeMat,
  ]);

  // =========================================================================
  // 9. JAPANESE DRINK VENDING MACHINE + 3D DISPENSED CAN ANIMATION
  // =========================================================================
  const vendGroup = new THREE.Group();
  vendGroup.position.set(2.85, 0, 0.72);
  vendGroup.rotation.y = -0.34;
  root.add(vendGroup);

  const vendBodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x215461, roughness: 0.32, metalness: 0.45 })
  );
  const vendCabinet = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.18, 2.24, 0.88)),
    vendBodyMat
  );
  // Recessed side grille with enamel trim on the street-facing side.
  const slot = track(new THREE.BoxGeometry(.015,.022,.55));
  for (let i=0; i<9; i++) {
    const vent = new THREE.Mesh(slot, darkSteelMat);
    vent.position.set(.59,-.92+i*.053,0);
    vendCabinet.add(vent);
  }
  const stripe = new THREE.Mesh(track(new THREE.BoxGeometry(.016, .034, .86)), brassMat);
  stripe.position.set(.59,.84,0);
  vendCabinet.add(stripe);
  vendCabinet.position.y = 1.12;
  vendCabinet.castShadow = true;
  vendCabinet.receiveShadow = true;

  const vendTrimFrame = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.22, 2.28, 0.08)),
    darkSteelMat
  );
  vendTrimFrame.position.set(0, 1.12, 0.42);

  const vendFrontMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x050508,
      emissiveMap: vendingTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.85,
      roughness: 0.35,
    })
  );
  const vendFront = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.08, 2.12)),
    vendFrontMat
  );
  vendFront.position.set(0, 1.12, 0.465);

  const vendSideAccent = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.03, 2.1, 0.04)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 1.8,
      })
    )
  );
  vendSideAccent.position.set(-0.6, 1.12, 0.43);

  // Physical 3D dispensed drink can inside the pickup slot
  const droppedCanMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x34d399,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.65,
    })
  );
  const droppedCan = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 14)),
    droppedCanMat
  );
  droppedCan.rotation.z = Math.PI / 2;
  droppedCan.position.set(0, 0.24, 0.48);
  droppedCan.visible = false;

  vendGroup.add(vendCabinet, vendTrimFrame, vendFront, vendSideAccent, droppedCan);

  registerStation('vending', [1.35, 2.38, 1.1], [2.85, 1.15, 0.72], -0.34, [vendFrontMat]);

  // =========================================================================
  // 10. SPINNING AC UNITS, UTILITY POLE, STRING LIGHTS & RAIN PARTICLES
  // =========================================================================
  const acFans: THREE.Group[] = [];
  const acConfigs = [
    { pos: [-1.96, 1.85, -0.75] as [number, number, number], rotY: -Math.PI / 2 },
    { pos: [1.96, 1.85, -0.85] as [number, number, number], rotY: Math.PI / 2 },
  ];

  acConfigs.forEach((cfg) => {
    const ac = new THREE.Group();
    ac.position.set(...cfg.pos);
    ac.rotation.y = cfg.rotY;

    const acBox = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.68, 0.52, 0.34)),
      track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.55, metalness: 0.35 }))
    );
    acBox.castShadow = true;

    const fanShroud = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.19, 0.19, 0.04, 18)),
      darkSteelMat
    );
    fanShroud.rotation.x = Math.PI / 2;
    fanShroud.position.set(-0.1, 0, 0.16);

    const blades = new THREE.Group();
    blades.position.set(-0.1, 0, 0.175);
    const bladeGeo = track(new THREE.BoxGeometry(0.28, 0.055, 0.012));
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(bladeGeo, chromeMat);
      blade.rotation.z = (b * Math.PI) / 3;
      blades.add(blade);
    }

    ac.add(acBox, fanShroud, blades);
    acFans.push(blades);
    root.add(ac);
  });

  const marquee=track(arcadeSign());
  root.add(marquee.group);
  marquee.panel.layers.enable(RAYCAST_LAYER);
  marquee.panel.userData.stationId='arcade';
  hitboxes.push(marquee.panel);

  // Back-Left Utility Power Pole + Streetlamp + String Fairy Lights
  const poleGroup = new THREE.Group();
  poleGroup.position.set(-3.45, 0, -2.05);
  root.add(poleGroup);

  const poleShaft = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.11, 0.14, 5.4, 14)),
    darkSteelMat
  );
  poleShaft.position.y = 2.7;
  poleShaft.castShadow = true;

  const transformer = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.22, 0.22, 0.58, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5, metalness: 0.6 }))
  );
  transformer.position.set(0.22, 3.65, 0);
  transformer.castShadow = true;

  const crossArm = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.95, 0.08, 0.08)),
    darkSteelMat
  );
  crossArm.position.set(0, 4.75, 0);

  const lampArm = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.85, 0.05, 0.05)),
    darkSteelMat
  );
  lampArm.position.set(0.45, 4.35, 0.25);
  lampArm.rotation.y = -0.45;
  const lampHead = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.28, 0.08, 0.18)),
    darkSteelMat
  );
  lampHead.position.set(0.8, 4.33, 0.45);
  const lampGlow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.22, 0.14)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        emissive: 0x7dd3fc,
        emissiveIntensity: 2.5,
      })
    )
  );
  lampGlow.rotation.x = Math.PI / 2;
  lampGlow.position.set(0.8, 4.285, 0.45);

  poleGroup.add(poleShaft, transformer, crossArm, lampArm, lampHead, lampGlow);

  const wireMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7, metalness: 0.3 })
  );
  const fairyBulbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 2.3,
    })
  );
  const fairyBulbGeo = track(new THREE.SphereGeometry(0.042, 8, 8));

  [0, 0.25].forEach((offset, wIdx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.45 + offset, 4.75, -2.05),
      new THREE.Vector3(-2.45 + offset * 0.5, 3.68, -1.45),
      new THREE.Vector3(-1.65, 3.05, -0.85 + offset),
    ]);
    const wire = new THREE.Mesh(
      track(new THREE.TubeGeometry(curve, 20, 0.015, 6, false)),
      wireMat
    );
    root.add(wire);

    // Hang warm Izakaya string bulbs along the front cable
    if (wIdx === 1) {
      for (let bi = 1; bi <= 5; bi++) {
        const pt = curve.getPoint(bi / 6);
        const bulb = new THREE.Mesh(fairyBulbGeo, fairyBulbMat);
        bulb.position.set(pt.x, pt.y - 0.05, pt.z);
        root.add(bulb);
      }
    }
  });

  // Cyber-Night Falling Rain Particles (700 streaks)
  const rainCount = 700;
  const rainPos = new Float32Array(rainCount * 3);
  const rainSpeed = new Float32Array(rainCount);
  const rainPhase = new Float32Array(rainCount);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * 11.5;
    rainPos[i * 3 + 1] = Math.random() * 7.5;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * 9.5;
    rainSpeed[i] = 5.2 + Math.random() * 2.8;
    rainPhase[i] = Math.random();
  }
  const rainGeo = track(new THREE.BufferGeometry());
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  rainGeo.setAttribute('aSpeed', new THREE.BufferAttribute(rainSpeed, 1));
  rainGeo.setAttribute('aPhase', new THREE.BufferAttribute(rainPhase, 1));

  const rainMat = track(createRainShaderMaterial());
  const rainPoints = new THREE.Points(rainGeo, rainMat);
  rainPoints.frustumCulled = false;
  root.add(rainPoints);

  // Floating warm ambient neon fireflies around shop & rooftop hologram
  const fireflyCount = 42;
  const fireflyPos = new Float32Array(fireflyCount * 3);
  const fireflyBase: Array<{ x: number; y: number; z: number; phase: number; speed: number }> = [];
  for (let i = 0; i < fireflyCount; i++) {
    const bx = (Math.random() - 0.5) * 7.6;
    const by = 0.5 + Math.random() * 4.4;
    const bz = Math.abs(bx)<2.1 ? 2.26+Math.random()*.92 : -1.8 + Math.random() * 4.8;
    fireflyPos[i * 3] = bx;
    fireflyPos[i * 3 + 1] = by;
    fireflyPos[i * 3 + 2] = bz;
    fireflyBase.push({
      x: bx,
      y: by,
      z: bz,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 0.8,
    });
  }
  const fireflyGeo = track(new THREE.BufferGeometry());
  fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
  const fireflyMat = track(
    new THREE.PointsMaterial({
      color: 0xfde68a,
      map:glowMaterial.map,
      size: 0.078,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const fireflyPoints = new THREE.Points(fireflyGeo, fireflyMat);
  root.add(fireflyPoints);

  // =========================================================================
  // 11. LIGHTS ATTACHED TO SHOP
  // =========================================================================
  const kitchenLight = new THREE.PointLight(0xffaa62, 1.65, 6.4, 1.6);
  kitchenLight.position.set(0, 2.25, -0.4);
  shopGroup.add(kitchenLight);

  const counterGlow = new THREE.PointLight(0xffd8b3, .93, 4.2, 1.8);
  counterGlow.position.set(-0.49, 2.17, 1.64);
  shopGroup.add(counterGlow);

  const vendGlow = new THREE.PointLight(0x34d399, 1.15, 3.6, 1.8);
  vendGlow.position.set(2.55, 0.9, 1.65);
  root.add(vendGlow);

  const arcadeGlow = new THREE.PointLight(0xc084fc, 1.25, 3.8, 1.8);
  arcadeGlow.position.set(-2.55, 1.2, 1.95);
  root.add(arcadeGlow);

  // =========================================================================
  // INTERACTIVE METHODS, UPDATE & DISPOSE
  // =========================================================================
  const setHologramMode = (mode: HologramMode) => {
    if (mode === 'cyber') {
      holoShaderMat.uniforms.uTintA.value.set(0x38bdf8);
      holoShaderMat.uniforms.uTintB.value.set(0xff4d8d);
      holoShaderMat.uniforms.uSpeed.value = 1.0;
      emitterRingMat.color.set(0x38bdf8);
      emitterRingMat.emissive.set(0x0ea5e9);
    } else if (mode === 'miso') {
      holoShaderMat.uniforms.uTintA.value.set(0xfbbf24);
      holoShaderMat.uniforms.uTintB.value.set(0xf97316);
      holoShaderMat.uniforms.uSpeed.value = 0.85;
      emitterRingMat.color.set(0xfbbf24);
      emitterRingMat.emissive.set(0xf59e0b);
    } else {
      holoShaderMat.uniforms.uTintA.value.set(0x34d399);
      holoShaderMat.uniforms.uTintB.value.set(0x22d3ee);
      holoShaderMat.uniforms.uSpeed.value = 1.45;
      emitterRingMat.color.set(0x34d399);
      emitterRingMat.emissive.set(0x10b981);
    }
  };

  let drinkDropTimer = 0;
  const triggerDrinkDrop = (colorHex: string) => {
    droppedCanMat.color.set(colorHex);
    droppedCanMat.emissive.set(colorHex);
    droppedCan.visible = true;
    drinkDropTimer = 1.2;
  };

  let selected = -1;
  const redrawBoard = () => {
    drawProjectsBoard(projectsTex.image as HTMLCanvasElement, currentLang, selected);
    projectsTex.needsUpdate = true;
  };
  let lastScreenDraw = -1;

  const setLanguage = (lang: Language) => {
    currentLang = lang;
    drawMainNeonSign(mainSignTex.image as HTMLCanvasElement, lang);
    mainSignTex.needsUpdate = true;

    redrawBoard();

    drawAboutScreen(aboutTex.image as HTMLCanvasElement, lang);
    aboutTex.needsUpdate = true;

    drawArticlesTerminal(articlesTex.image as HTMLCanvasElement, lang);
    articlesTex.needsUpdate = true;

    drawOpenSign(openSignTex.image as HTMLCanvasElement, lang);
    openSignTex.needsUpdate = true;

    drawArcadeMarquee(arcadeMarqueeTex.image as HTMLCanvasElement, lang);
    arcadeMarqueeTex.needsUpdate = true;

    drawVendingDisplay(vendingTex.image as HTMLCanvasElement, lang);
    vendingTex.needsUpdate = true;

    lastScreenDraw = -1;
  };

  const serveRamen = (order: RamenOrderSelection) => {
    const broth = RAMEN_BROTHS.find((option) => option.id === order.broth);
    if (broth) brothMat.color.setHex(broth.tint);
    const selectedToppings = new Set(order.toppings);
    for (const id of ['egg', 'chashu', 'nori'] as const) {
      bowlToppings[id].forEach((object) => {
        object.visible = selectedToppings.has(id);
      });
    }
    orderPulse = 1;
  };

  const update = (
    elapsed: number,
    delta: number,
    hoveredStation: StationId | null,
    rainEnabled: boolean
  ) => {
    if (!delta) sweep = 1;
    sweep = Math.min(1,sweep + delta / .85);
    glint.visible = sweep < 1;
    glint.position.set((sweep-.5)*1.6,.55,.068);
    glint.material.opacity = Math.sin(sweep*Math.PI);
    chef.update(elapsed);
    orderPulse = Math.max(0, orderPulse - delta / 1.25);
    const serveScale = orderPulse > 0 ? Math.sin((1 - orderPulse) * Math.PI) * 0.085 : 0;
    bowlGroup.scale.setScalar(1 + serveScale);
    bowlSteam.scale.setScalar(1 + serveScale * 1.5);
    // Subtle variations from the warm lamps, independent of frame rate.
    counterGlow.intensity = .93 + .019*Math.sin(elapsed*1.38) + .008*Math.sin(elapsed*4.7);
    kitchenLight.intensity = 1.65 + .055*Math.sin(elapsed*1.86);
    // Rotate rooftop hologram bowl smoothly
    holoBowlGroup.rotation.y += delta * 0.52 * holoShaderMat.uniforms.uSpeed.value;
    holoShaderMat.uniforms.uTime.value = elapsed;
    const targetHoloHover = hoveredStation === 'hologram' ? 1 : 0;
    holoShaderMat.uniforms.uHover.value = THREE.MathUtils.damp(
      holoShaderMat.uniforms.uHover.value,
      targetHoloHover,
      8,
      delta
    );

    // Rising steam particles
    steamMat.uniforms.uTime.value = elapsed;

    // Lucky Maneki-Neko beckoning paw wave
    nekoPawPivot.rotation.x = Math.sin(elapsed * 4.2) * 0.42 - 0.15;

    // Ambient night fireflies drift
    const ffAttr = fireflyGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < fireflyCount; i++) {
      const fb = fireflyBase[i];
      ffAttr.setXYZ(
        i,
        fb.x + Math.sin(elapsed * fb.speed + fb.phase) * 0.18,
        fb.y + Math.cos(elapsed * fb.speed * 1.2 + fb.phase) * 0.14,
        fb.z + Math.sin(elapsed * fb.speed * 0.9 + fb.phase * 1.3) * 0.18
      );
    }
    ffAttr.needsUpdate = true;

    // Rain & wet puddle ripples
    reflections.opacity=THREE.MathUtils.damp(reflections.opacity,rainEnabled ? .42 : .10,5,delta || 1);
    rainPoints.visible = rainEnabled;
    rainMat.uniforms.uTime.value = elapsed;
    puddleRippleMat.uniforms.uTime.value = elapsed;
    puddleRippleMat.uniforms.uIntensity.value = THREE.MathUtils.damp(
      puddleRippleMat.uniforms.uIntensity.value,
      rainEnabled ? 1.0 : 0.15,
      5,
      delta
    );

    // Dispensed drink can drop bounce animation
    if (!delta && drinkDropTimer > 0) drinkDropTimer = .0001;
    if (drinkDropTimer > 0) {
      drinkDropTimer = Math.max(0, drinkDropTimer - delta);
      const t = 1 - drinkDropTimer / 1.2;
      const bounce = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) * 0.12;
      droppedCan.position.y = 0.24 + bounce;
      droppedCan.position.z = 0.48 + Math.min(t * 0.14, 0.08);
    }

    // Spin AC fans
    acFans.forEach((fan, idx) => {
      fan.rotation.z -= delta * (8.5 + idx * 1.4);
    });

    // Gently sway noren curtains & lanterns
    norenPanels.forEach((panel, i) => {
      panel.rotation.x = Math.sin(elapsed * 1.9 + i * 0.7) * 0.06 + 0.04;
    });
    lanterns.forEach((l, i) => {
      l.rotation.z = Math.sin(elapsed * 1.6 + i * 1.5) * 0.045;
      l.rotation.x = Math.cos(elapsed * 1.3 + i) * 0.03;
    });

    // Update live Arcade & Credits CRT screens (~15fps)
    if (elapsed - lastScreenDraw > .10 || elapsed < lastScreenDraw) {
      lastScreenDraw = elapsed;
      drawArcadeAttractFrame(
        arcadeScreen.ctx,
        elapsed,
        arcadeScreen.canvas.width,
        arcadeScreen.canvas.height,
        currentLang
      );
      arcadeScreen.texture.needsUpdate = true;

      drawCreditsTvFrame(
        creditsTv.ctx,
        elapsed,
        creditsTv.canvas.width,
        creditsTv.canvas.height,
        currentLang
      );
      creditsTv.texture.needsUpdate = true;
    }

    // Emissive hover highlight
    stations.forEach((st, id) => {
      const isHovered = hoveredStation === id;
      st.highlightMaterials.forEach((mat, i) => {
        const target = st.baseEmissives[i] * (isHovered ? 1.45 : 1.0);
        mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, target, 10, delta);
      });
    });
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    root,
    hitboxes,
    stations,
    setHologramMode,
    setLanguage,
    serveRamen,
    triggerDrinkDrop,
    update,
    projectAt(ray) {
      const uv = ray.intersectObject(projScreen,false)[0]?.uv;
      if (!uv || uv.x < .035 || uv.x > .965) return;
      const y = (1-uv.y)*projectsTex.image.height - boardRows.top;
      const index = Math.floor(y/boardRows.pitch);
      if (index>=0 && index<boardRows.count && y%boardRows.pitch<boardRows.height) return index;
    },
    selectProject(index) {
      if (index === selected) return;
      selected = index;
      redrawBoard();
    },
    highlightBoard: () => { sweep = 0; },
    dispose,
  };
}
