import * as THREE from 'three';
import type { Language } from '../data/portfolioData';

function configureColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeat?: [number, number]
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.needsUpdate = true;
  return tex;
}

export function drawMainNeonSign(canvas: HTMLCanvasElement, lang: Language = 'en'): void {
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Dark brushed signboard backing
  ctx.fillStyle = '#090d18';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal louvers
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 2;
  for (let y = 12; y < canvas.height; y += 14) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Outer neon border
  ctx.strokeStyle = '#ff3b82';
  ctx.lineWidth = 10;
  ctx.shadowColor = '#ff3b82';
  ctx.shadowBlur = 22;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  // Inner cyan accent border
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 4;
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 14;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Stylized ramen bowl icon on left
  ctx.save();
  ctx.translate(165, 200);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 7;
  ctx.shadowColor = '#fbbf24';
  ctx.shadowBlur = 20;
  ctx.beginPath();
  ctx.arc(0, 12, 68, 0, Math.PI);
  ctx.closePath();
  ctx.stroke();

  // Chopsticks
  ctx.beginPath();
  ctx.moveTo(-62, -16);
  ctx.lineTo(72, -32);
  ctx.moveTo(-58, -30);
  ctx.lineTo(74, -52);
  ctx.stroke();

  // Steam curves
  ctx.strokeStyle = '#22d3ee';
  ctx.shadowColor = '#22d3ee';
  ctx.lineWidth = 5;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 26, -34);
    ctx.bezierCurveTo(i * 26 - 14, -62, i * 26 + 14, -84, i * 26, -110);
    ctx.stroke();
  }
  ctx.restore();

  // Japanese katakana: ラーメン
  ctx.fillStyle = '#fff1f7';
  ctx.shadowColor = '#ff3b82';
  ctx.shadowBlur = 10;
  ctx.font = '800 104px "Manrope", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('ラーメン', 295, 134);

  // Subtitle: SEZIM'S RAMEN / РАМЕННАЯ СЕЗИМ
  ctx.fillStyle = '#a5f3fc';
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 8;
  ctx.font = '800 42px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'ru' ? 'РАМЕННАЯ СЕЗИМ' : "SEZIM'S RAMEN", 302, 240);

  // Subtag
  ctx.fillStyle = '#fde68a';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 6;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(
    lang === 'ru' ? 'НОЧНОЙ ТОКИО · 3D ПОРТФОЛИО · 24Ч' : 'TOKYO NIGHT · 3D PORTFOLIO · OPEN 24H',
    304,
    302
  );
  ctx.restore();
}

export function createMainNeonSignTexture(
  anisotropy: number,
  lang: Language = 'en'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  drawMainNeonSign(canvas, lang);
  return configureColorTexture(canvas, anisotropy);
}

export function createVerticalKanjiSignTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0c1220';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 8;
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 20;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  const chars = ['豚', '骨', '拉', '麺'];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 112px "Manrope", sans-serif';

  chars.forEach((ch, i) => {
    const isPink = i % 2 === 1;
    ctx.fillStyle = isPink ? '#ffe4f0' : '#cffafe';
    ctx.shadowColor = isPink ? '#ff3b82' : '#22d3ee';
    ctx.shadowBlur = 10;
    ctx.fillText(ch, canvas.width / 2, 130 + i * 165);
  });

  return configureColorTexture(canvas, anisotropy);
}

export const boardRows = { top:152, pitch:112, height:92, count:4 };
export function drawProjectsBoard(canvas: HTMLCanvasElement, lang: Language = 'en', selected = -1): void {
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Deep terminal navy
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle grid
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Header bar
  ctx.fillStyle = 'rgba(34, 211, 238, 0.14)';
  ctx.fillRect(28, 28, canvas.width - 56, 86);
  ctx.strokeStyle = '#22d3ee';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, canvas.width - 56, 86);

  ctx.fillStyle = '#67e8f9';
  ctx.shadowColor = '#22d3ee';
  ctx.shadowBlur = 6;
  ctx.font = '700 40px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'ru' ? 'ПРОЕКТЫ // 制作実績' : 'PROJECTS // 制作実績', 54, 84);

  ctx.fillStyle = '#ff4d8d';
  ctx.shadowColor = '#ff4d8d';
  ctx.shadowBlur = 4;
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(lang === 'ru' ? '[ ВЫБЕРИТЕ ПРОЕКТ ]' : '[ SELECT PROJECT ]', canvas.width - 54, 82);
  ctx.textAlign = 'left';

  const items =
    lang === 'ru'
      ? [
          { num: '01', name: 'ПОРТФОЛИО СЕЗИМ 3D', tag: 'THREE.JS · GLSL', color: '#ff4d8d' },
          { num: '02', name: 'ШЕЙДЕРЫ И ГОЛОГРАММА', tag: 'WEBGL2 · ЧАСТИЦЫ', color: '#22d3ee' },
          { num: '03', name: 'АРКАДА RAMEN INVADERS', tag: 'CANVAS · ЗВУК', color: '#c084fc' },
          { num: '04', name: 'КИБЕР-АВТОМАТ ТОКИО', tag: 'REACT · СИНТЕЗ', color: '#34d399' },
        ]
      : [
          { num: '01', name: "SEZIM'S RAMEN 3D", tag: 'THREE.JS · GLSL', color: '#ff4d8d' },
          { num: '02', name: 'NEON SHADER LAB', tag: 'WEBGL2 · PARTICLES', color: '#22d3ee' },
          { num: '03', name: 'RAMEN INVADERS CRT', tag: 'CANVAS · AUDIO', color: '#c084fc' },
          { num: '04', name: 'CYBER VENDING UI', tag: 'REACT · SYNTH', color: '#34d399' },
        ];

  items.forEach((item, idx) => {
    const y = boardRows.top + idx * boardRows.pitch;
    ctx.shadowBlur = 0;
    ctx.fillStyle = idx === selected ? item.color+'52' : 'rgba(15, 23, 42, 0.86)';
    ctx.fillRect(36, y, canvas.width - 72, boardRows.height);
    if (idx === selected) {
      ctx.fillStyle = item.color;
      ctx.fillRect(36,y,12,boardRows.height);
    }
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(36, y, canvas.width - 72, boardRows.height);

    ctx.fillStyle = item.color;
    ctx.shadowColor = item.color;
    ctx.shadowBlur = 8;
    ctx.font = '700 34px "JetBrains Mono", monospace';
    ctx.fillText(item.num, 64, y + 57);

    ctx.fillStyle = '#f8fafc';
    ctx.shadowBlur = 0;
    ctx.font = '700 32px "Manrope", sans-serif';
    ctx.fillText(item.name, 144, y + 56);

    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(item.tag, canvas.width - 60, y + 55);
    ctx.textAlign = 'left';
  });
  ctx.restore();
}

export function createProjectsBoardTexture(
  anisotropy: number,
  lang: Language = 'en'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  drawProjectsBoard(canvas, lang);
  return configureColorTexture(canvas, anisotropy);
}

export function drawAboutScreen(canvas: HTMLCanvasElement, lang: Language = 'en'): void {
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0e131f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 6;
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 6;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fde68a';
  ctx.font = '700 36px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'ru' ? 'О СЕЗИМ // 自己紹介' : 'ABOUT SEZIM // 自己紹介', 40, 80);

  // Stylized avatar card
  ctx.fillStyle = '#172033';
  ctx.fillRect(42, 118, 172, 198);
  ctx.strokeStyle = '#ff4d8d';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 118, 172, 198);

  // Stylized creative silhouette emblem
  ctx.fillStyle = '#ff4d8d';
  ctx.beginPath();
  ctx.arc(128, 184, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(128, 294, 56, Math.PI, 0);
  ctx.fill();

  // Bio text lines
  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 36px "Manrope", sans-serif';
  ctx.fillText(lang === 'ru' ? 'Сезим' : 'Sezim', 240, 160);

  ctx.fillStyle = '#fbbf24';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'ru' ? 'КРЕАТИВНЫЙ РАЗРАБОТЧИК' : 'CREATIVE DEVELOPER', 240, 200);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 21px "Plus Jakarta Sans", "Manrope", sans-serif';
  ctx.fillText('Three.js · React · GLSL', 240, 248);
  ctx.fillText(lang === 'ru' ? '3D-сайты и WebGL-сцены' : '3D Web & Interactive UI', 240, 284);

  ctx.fillStyle = 'rgba(245, 158, 11, 0.16)';
  ctx.fillRect(42, 352, canvas.width - 84, 108);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 352, canvas.width - 84, 108);

  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'center';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText(
    lang === 'ru' ? 'НАЖМИТЕ ДЛЯ БИО И КОНТАКТОВ' : 'CLICK SCREEN FOR BIO & CONTACT',
    canvas.width / 2,
    415
  );
  ctx.restore();
}

export function createAboutScreenTexture(
  anisotropy: number,
  lang: Language = 'en'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 512;
  drawAboutScreen(canvas, lang);
  return configureColorTexture(canvas, anisotropy);
}

export function drawArticlesTerminal(canvas: HTMLCanvasElement, lang: Language = 'en'): void {
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#120b18';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#fb7185';
  ctx.lineWidth = 6;
  ctx.shadowColor = '#fb7185';
  ctx.shadowBlur = 14;
  ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);

  ctx.fillStyle = '#ffe4e6';
  ctx.font = '700 38px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'ru' ? 'СТАТЬИ' : 'ARTICLES', 40, 76);

  ctx.fillStyle = '#fb7185';
  ctx.font = '600 22px "Manrope", sans-serif';
  ctx.fillText(lang === 'ru' ? 'Заметки о разработке · 技術ノート' : '記事・技術ノート', 40, 114);

  const lines =
    lang === 'ru'
      ? [
          '01. 3D-портфолио Сезим',
          '02. Голограмма на GLSL',
          '03. Звук без MP3 (Web Audio)',
        ]
      : [
          "01. Crafting Sezim's 3D Shop",
          '02. Particle Hologram GLSL',
          '03. Procedural Web Audio',
        ];
  ctx.shadowBlur = 0;
  lines.forEach((line, i) => {
    const y = 165 + i * 96;
    ctx.fillStyle = 'rgba(251, 113, 133, 0.12)';
    ctx.fillRect(36, y, canvas.width - 72, 74);
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, y, canvas.width - 72, 74);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 22px "Plus Jakarta Sans", "Manrope", sans-serif';
    ctx.fillText(line, 52, y + 45);
  });
  ctx.restore();
}

export function createArticlesTerminalTexture(
  anisotropy: number,
  lang: Language = 'en'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  drawArticlesTerminal(canvas, lang);
  return configureColorTexture(canvas, anisotropy);
}

export function createCreditsTvTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#071319';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let y = 0; y < canvas.height; y += 6) {
    ctx.fillRect(0, y, canvas.width, 2);
  }

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  ctx.fillStyle = '#fde68a';
  ctx.font = '700 44px "JetBrains Mono", monospace';
  ctx.fillText('SEZIM 3D', 142, 110);

  return configureColorTexture(canvas, anisotropy);
}

export function drawArcadeMarquee(canvas: HTMLCanvasElement, lang: Language = 'en'): void {
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#581c87');
  grad.addColorStop(0.5, '#be185d');
  grad.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  ctx.fillStyle = '#fef08a';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 16;
  ctx.textAlign = 'center';
  ctx.font = '800 48px "Manrope", sans-serif';
  ctx.fillText('RAMEN INVADERS', canvas.width / 2, 92);

  ctx.fillStyle = '#67e8f9';
  ctx.shadowColor = '#22d3ee';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(
    lang === 'ru' ? 'ИГРАТЬ · НАЖМИ НА АВТОМАТ' : 'INSERT COIN · PLAYABLE',
    canvas.width / 2,
    144
  );
  ctx.restore();
}

export function createArcadeMarqueeTexture(
  anisotropy: number,
  lang: Language = 'en'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  drawArcadeMarquee(canvas, lang);
  return configureColorTexture(canvas, anisotropy);
}

export function createArcadeScreenCanvas(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  drawArcadeAttractFrame(ctx, 0, canvas.width, canvas.height, 'en');
  texture.needsUpdate = true;
  return { canvas, ctx, texture };
}

export function drawArcadeAttractFrame(
  ctx: CanvasRenderingContext2D,
  time: number,
  w: number,
  h: number,
  lang: Language = 'en'
): void {
  ctx.fillStyle = '#070412';
  ctx.fillRect(0, 0, w, h);

  // Stars
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  for (let i = 0; i < 18; i++) {
    const sx = (i * 53) % w;
    const sy = ((i * 71 + time * 42) % (h - 24));
    ctx.fillRect(sx, sy, 2, 2);
  }

  // Falling ramen bowls / pixel invaders
  for (let i = 0; i < 5; i++) {
    const x = 34 + i * 46 + Math.sin(time * 2.2 + i) * 10;
    const y = 52 + ((time * 34 + i * 38) % 120);
    ctx.fillStyle = i % 2 === 0 ? '#ff4d8d' : '#fbbf24';
    ctx.fillRect(x - 10, y - 6, 20, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 6, y - 10, 12, 4);
  }

  // Player paddle/ship
  const px = w / 2 + Math.sin(time * 2.5) * 72;
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(px - 18, h - 38, 36, 10);
  ctx.fillStyle = '#a5f3fc';
  ctx.fillRect(px - 4, h - 46, 8, 8);

  // Laser shot
  const ly = h - 54 - ((time * 180) % 140);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(px - 2, ly, 4, 12);

  // Title banner
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 17px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(lang === 'ru' ? 'НАЖМИ ИГРАТЬ' : 'PRESS TO PLAY', w / 2, 28);

  // Scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  for (let y = 0; y < h; y += 4) {
    ctx.fillRect(0, y, w, 1);
  }
}

export function drawVendingDisplay(canvas: HTMLCanvasElement, lang: Language = 'en'): void {
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0c1220';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Upper backlit dark-glass drink showcase window
  const winGrad = ctx.createLinearGradient(0, 30, 0, 450);
  winGrad.addColorStop(0, '#132038');
  winGrad.addColorStop(1, '#0b1324');
  ctx.fillStyle = winGrad;
  ctx.fillRect(28, 30, canvas.width - 56, 420);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 30, canvas.width - 56, 420);

  const rowColors = [
    ['#fbbf24', '#f59e0b', '#34d399', '#10b981', '#38bdf8', '#0ea5e9'],
    ['#fb7185', '#f43f5e', '#c084fc', '#a855f7', '#fbbf24', '#38bdf8'],
    ['#34d399', '#22d3ee', '#f97316', '#f43f5e', '#3b82f6', '#eab308'],
  ];

  rowColors.forEach((row, rIdx) => {
    const shelfY = 62 + rIdx * 126;
    ctx.fillStyle = 'rgba(125, 211, 252, 0.16)';
    ctx.fillRect(36, shelfY - 6, canvas.width - 72, 6);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(36, shelfY + 82, canvas.width - 72, 12);

    row.forEach((col, cIdx) => {
      const cx = 52 + cIdx * 70;
      ctx.fillStyle = col;
      ctx.fillRect(cx, shelfY + 12, 44, 68);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(cx + 2, shelfY + 10, 40, 5);
      ctx.fillRect(cx + 2, shelfY + 76, 40, 4);
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.fillRect(cx + 7, shelfY + 18, 8, 54);

      const soldOut = cIdx === 4 && rIdx === 2;
      ctx.fillStyle = soldOut ? '#dc2626' : '#0369a1';
      ctx.fillRect(cx, shelfY + 96, 44, 18);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(soldOut ? '売切' : '¥150', cx + 22, shelfY + 109);
    });
  });

  ctx.textAlign = 'left';

  // Lower illuminated brand poster panel
  const grad = ctx.createLinearGradient(28, 476, canvas.width - 28, 612);
  grad.addColorStop(0, '#0f3d5e');
  grad.addColorStop(1, '#065f46');
  ctx.fillStyle = grad;
  ctx.fillRect(28, 476, canvas.width - 56, 136);
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 476, canvas.width - 56, 136);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 38px "Manrope", sans-serif';
  ctx.fillText(lang === 'ru' ? 'КИБЕР НАПИТКИ' : 'CYBER DRINKS', 48, 536);

  ctx.fillStyle = '#a7f3d0';
  ctx.font = '700 19px "JetBrains Mono", monospace';
  ctx.fillText(
    lang === 'ru' ? '自動販売機 · ВЫБРАТЬ НАПИТОК' : '自動販売機 · TAP TO DISPENSE',
    48,
    578
  );

  // Dispenser flap slot
  ctx.fillStyle = '#020617';
  ctx.fillRect(46, 640, canvas.width - 92, 92);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 640, canvas.width - 92, 92);
  ctx.restore();
}

export function createVendingDisplayTexture(
  anisotropy: number,
  lang: Language = 'en'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  drawVendingDisplay(canvas, lang);
  return configureColorTexture(canvas, anisotropy);
}

export function createNorenTexture(anisotropy: number, kanji: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#9f1239';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  for (let y = 0; y < canvas.height; y += 6) {
    ctx.fillRect(0, y, canvas.width, 2);
  }

  ctx.strokeStyle = '#fff1f2';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2 + 12, 74, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#fff1f2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 84px "Manrope", sans-serif';
  ctx.fillText(kanji, canvas.width / 2, canvas.height / 2 + 14);

  return configureColorTexture(canvas, anisotropy);
}

export function createLanternTexture(anisotropy: number, kanji: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#dc2626');
  grad.addColorStop(0.5, '#f97316');
  grad.addColorStop(1, '#dc2626');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(69, 10, 10, 0.55)';
  ctx.lineWidth = 4;
  for (let y = 16; y < canvas.height; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  ctx.fillStyle = '#1c0a00';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 108px "Manrope", sans-serif';
  ctx.fillText(kanji, canvas.width / 2, canvas.height / 2);

  return configureColorTexture(canvas, anisotropy);
}

export function createKitchenTileTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cols = 8;
  const rows = 16;
  const w = canvas.width / cols;
  const h = canvas.height / rows;

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : w / 2;
    for (let c = -1; c <= cols; c++) {
      const shade = 26 + ((r * 7 + c * 13) % 12);
      ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 20})`;
      ctx.fillRect(c * w + offset + 2, r * h + 2, w - 4, h - 4);
    }
  }

  return configureColorTexture(canvas, anisotropy, [2, 1.5]);
}

export function createSidewalkTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#191f2e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(8, 10, 18, 0.7)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const alpha = Math.random() * 0.08;
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.fillRect(x, y, 2, 2);
  }

  return configureColorTexture(canvas, anisotropy, [4, 4]);
}

export function createWoodCounterTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grain=ctx.createImageData(512,256);
  for(let y=0;y<256;y++)for(let x=0;x<512;x++){
    const u=x*Math.PI/256;
    const knot=Math.hypot((x-215)*.37,(y-126));
    const v=y+2.8*Math.sin(u+.039*y)+1.3*Math.sin(3*u-.05*y)+11*Math.exp(-knot*knot/400);
    const line=Math.sin(v*2.8+.7*Math.sin(v*3.5));
    const value=9*Math.sin(v*.314)+5*Math.sin(v*1.1)+8*line+9*(Math.random()-.5)-27*Math.exp(-knot*knot/34);
    const i=4*(y*512+x);
    grain.data[i]=139+value;grain.data[i+1]=76+.72*value;grain.data[i+2]=41+.48*value;grain.data[i+3]=255;
  }
  ctx.putImageData(grain,0,0);
  return configureColorTexture(canvas, anisotropy, [2, 1]);
}

export function drawOpenSign(canvas: HTMLCanvasElement, lang: Language = 'en'): void {
  const ctx = canvas.getContext('2d')!;
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0c0a18';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#ff4d8d';
  ctx.lineWidth = 6;
  ctx.shadowColor = '#ff4d8d';
  ctx.shadowBlur = 12;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

  ctx.fillStyle = '#ffe4f2';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 44px "Manrope", sans-serif';
  ctx.fillText('営業中', canvas.width / 2, 48);

  ctx.fillStyle = '#67e8f9';
  ctx.shadowColor = '#22d3ee';
  ctx.font = '700 20px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'ru' ? 'ОТКРЫТО 24Ч' : 'OPEN 24H', canvas.width / 2, 94);
  ctx.restore();
}

export function createOpenSignTexture(
  anisotropy: number,
  lang: Language = 'en'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  drawOpenSign(canvas, lang);
  return configureColorTexture(canvas, anisotropy);
}

export function createPosterWallTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#9f1239';
  ctx.fillRect(16, 16, canvas.width - 32, 76);

  ctx.fillStyle = '#fffbeb';
  ctx.textAlign = 'center';
  ctx.font = '800 34px "Manrope", sans-serif';
  ctx.fillText('特製豚骨', canvas.width / 2, 66);

  ctx.fillStyle = '#1e293b';
  ctx.font = '700 26px "Manrope", sans-serif';
  ctx.fillText('TONKOTSU', canvas.width / 2, 146);
  ctx.fillText('SHOYU', canvas.width / 2, 206);
  ctx.fillText('MISO', canvas.width / 2, 266);

  ctx.fillStyle = '#b91c1c';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.fillText('¥980', canvas.width / 2, 336);

  return configureColorTexture(canvas, anisotropy);
}

export function createCreditsTvCanvas(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  drawCreditsTvFrame(ctx, 0, canvas.width, canvas.height, 'en');
  texture.needsUpdate = true;
  return { canvas, ctx, texture };
}

export function drawCreditsTvFrame(
  ctx: CanvasRenderingContext2D,
  time: number,
  w: number,
  h: number,
  lang: Language = 'en'
): void {
  ctx.fillStyle = '#061218';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  for (let i = 0; i < 12; i++) {
    const barH = 12 + Math.abs(Math.sin(time * 3.5 + i * 0.7)) * 28;
    ctx.fillStyle = i % 2 === 0 ? '#22d3ee' : '#ff4d8d';
    ctx.fillRect(26 + i * 17, h - 22 - barH, 11, barH);
  }

  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'center';
  ctx.font = '700 26px "JetBrains Mono", monospace';
  ctx.fillText(lang === 'ru' ? 'SEZIM · О СЦЕНЕ' : 'SEZIM · CREDITS', w / 2, 52);

  ctx.fillStyle = '#a5f3fc';
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText(
    lang === 'ru' ? 'THREE.JS · GLSL · ЗВУК' : 'THREE.JS · GLSL · WEB AUDIO',
    w / 2,
    84
  );

  ctx.fillStyle = '#fbcfe8';
  ctx.fillText(lang === 'ru' ? '[ НАЖМИТЕ НА ТВ ]' : '[ CLICK TV ]', w / 2, 112);

  const scanY = (time * 48) % h;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(0, scanY, w, 8);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(3, 6, 14, 0.72)');
  grad.addColorStop(0.55, 'rgba(3, 6, 14, 0.32)');
  grad.addColorStop(1, 'rgba(3, 6, 14, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Small enamel badge shared by both sides of the delivery case.
export function deliveryBadge() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffead0';
  ctx.fillRect(0,0,256,256);
  ctx.fillStyle = '#c83226';
  ctx.beginPath();
  ctx.arc(128,123,104,0,Math.PI*2);
  ctx.fill();
  ctx.fillStyle=ctx.strokeStyle='#fff1ce';
  ctx.lineWidth=9;
  ctx.lineCap='round';
  for (const x of [96,128,160]) {
    ctx.beginPath();
    ctx.moveTo(x,100);
    ctx.bezierCurveTo(x+20,81,x-19,77,x,55);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(128,120,78,57,0,0,Math.PI);
  ctx.fill();
  ctx.fillRect(98,181,60,10);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}
