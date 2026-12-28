export type Language = 'en' | 'ru';

export type StationId =
  | 'overview'
  | 'projects'
  | 'about'
  | 'articles'
  | 'arcade'
  | 'vending'
  | 'credits'
  | 'hologram';

export interface Localized<T = string> {
  en: T;
  ru: T;
}

export interface CameraPreset {
  id: StationId;
  label: Localized;
  dockLabel: Localized;
  jpLabel: string;
  hint: Localized;
  accent: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const CAMERA_PRESETS: Record<StationId, CameraPreset> = {
  overview: {
    id: 'overview',
    label: { en: 'Shop Overview', ru: 'Общий вид' },
    dockLabel: { en: 'Overview', ru: 'Обзор' },
    jpLabel: '全体',
    hint: {
      en: 'Drag to orbit · Scroll to zoom · Click any neon prop',
      ru: 'Тяните для вращения · Колёсико — зум · Нажмите на объект',
    },
    accent: '#ff4d8d',
    position: [5.45, 4.35, 10.1],
    target: [0, 2.14, 0.25],
  },
  projects: {
    id: 'projects',
    label: { en: 'Projects Board', ru: 'Проекты' },
    dockLabel: { en: 'Projects', ru: 'Проекты' },
    jpLabel: '制作実績',
    hint: {
      en: "Sezim's Digital Menu · WebGL, UI & Creative Engineering",
      ru: 'Цифровое меню Сезим · WebGL, UI и 3D-разработка',
    },
    accent: '#22d3ee',
    position: [-0.35, 3.36, 4.4],
    target: [-0.35, 3.24, 1.91],
  },
  about: {
    id: 'about',
    label: { en: 'About Sezim', ru: 'О Сезим' },
    dockLabel: { en: 'About', ru: 'Обо мне' },
    jpLabel: '自己紹介',
    hint: {
      en: 'Counter Monitor · Profile, Stack & Contact',
      ru: 'Монитор у стойки · Биография, стек и контакты',
    },
    accent: '#f59e0b',
    position: [0.45, 1.95, 3.25],
    target: [0.95, 1.72, 0.72],
  },
  hologram: {
    id: 'hologram',
    label: { en: 'Hologram Dish', ru: 'Голограмма' },
    dockLabel: { en: 'Hologram', ru: 'Голограмма' },
    jpLabel: 'ホログラム',
    hint: {
      en: 'Rooftop Particle Dish · Interactive GLSL Point Cloud',
      ru: 'Проектор на крыше · Интерактивное облако частиц GLSL',
    },
    accent: '#38bdf8',
    position: [3.77, 5.25, 2.65],
    target: [1.47, 4.15, -0.55],
  },
  arcade: {
    id: 'arcade',
    label: { en: 'Arcade Cabinet', ru: 'Аркада' },
    dockLabel: { en: 'Arcade', ru: 'Аркада' },
    jpLabel: 'ゲーム機',
    hint: {
      en: 'Retro Cabinet · Playable Ramen Invaders & High Scores',
      ru: 'Игровой автомат · Рабочая мини-игра и рекорды',
    },
    accent: '#c084fc',
    position: [-1.55, 1.75, 3.55],
    target: [-2.82, 1.25, 1.15],
  },
  vending: {
    id: 'vending',
    label: { en: 'Vending Machine', ru: 'Автомат' },
    dockLabel: { en: 'Vending', ru: 'Автомат' },
    jpLabel: '自動販売機',
    hint: {
      en: 'Drink Dispenser · Interactive 3D Can Drop & Sound',
      ru: 'Автомат напитков · 3D-выдача баночки со звуком',
    },
    accent: '#34d399',
    position: [1.75, 1.55, 3.35],
    target: [2.85, 1.18, 0.72],
  },
  articles: {
    id: 'articles',
    label: { en: 'Articles & Notes', ru: 'Статьи' },
    dockLabel: { en: 'Articles', ru: 'Статьи' },
    jpLabel: '記事・ノート',
    hint: {
      en: 'Side Terminal · Engineering Case Studies & Breakdowns',
      ru: 'Боковой терминал · Заметки о разработке и графике',
    },
    accent: '#fb7185',
    position: [-0.65, 2.05, 3.15],
    target: [-1.58, 1.88, 1.12],
  },
  credits: {
    id: 'credits',
    label: { en: 'Credits & Tech', ru: 'О проекте' },
    dockLabel: { en: 'Credits', ru: 'Технологии' },
    jpLabel: 'クレジット',
    hint: {
      en: 'Retro CRT TV · Architecture, Shaders & Inspiration',
      ru: 'Ретро-телевизор · Архитектура, шейдеры и вдохновение',
    },
    accent: '#fbbf24',
    position: [0.88, 2.22, 2.85],
    target: [1.52, 2.02, 0.96],
  },
};

export interface ProjectItem {
  id: string;
  title: Localized;
  jpTitle: string;
  year: string;
  category: Localized;
  summary: Localized;
  highlights: Localized<string[]>;
  stack: string[];
  accent: string;
  metrics: Localized;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'sezims-ramen',
    title: {
      en: "Sezim's Ramen 3D Portfolio",
      ru: '3D-портфолио «Раменная Сезим»',
    },
    jpTitle: 'セジムのラーメン屋',
    year: '2026',
    category: { en: 'WebGL / Creative Dev', ru: 'WebGL / Креативная разработка' },
    summary: {
      en: 'An interactive cyberpunk ramen stand diorama crafted for Sezim, where visitors explore projects, articles, and playable easter eggs directly inside a real-time 3D scene.',
      ru: 'Интерактивная 3D-диорама киберпанк-раменной для портфолио Сезим: гости могут изучать проекты, статьи, заказывать напитки из автомата и играть в аркаду прямо внутри сцены.',
    },
    highlights: {
      en: [
        'Procedural multi-part 3D stall with animated Sezim preparing ramen, delivery moped, and waving Maneki-Neko',
        'Live bilingual EN / RU switching that updates both UI drawers and 3D signage textures',
        'Smooth exponentially damped camera choreography with raycasted hitboxes and guided tour mode',
      ],
      ru: [
        'Многосоставная 3D-сцена с Сезим за стойкой, мопедом доставки и машущим лапкой манэки-нэко',
        'Мгновенное переключение RU / EN с синхронным обновлением интерфейса и 3D-вывесок на сцене',
        'Плавные перелёты камеры с экспоненциальным затуханием, слоями рейкастинга и режимом авто-тура',
      ],
    },
    stack: ['Three.js', 'TypeScript', 'GLSL', 'React 19', 'Web Audio API'],
    accent: '#ff4d8d',
    metrics: {
      en: '60 FPS · Zero External Assets',
      ru: '60 FPS · 100% процедурная графика',
    },
  },
  {
    id: 'hologram-synth',
    title: {
      en: 'Neon Noodle Shader Lab',
      ru: 'Лаборатория GLSL-шейдеров',
    },
    jpTitle: 'シェーダー実験室',
    year: '2026',
    category: { en: 'Graphics / GLSL', ru: 'Графика / Шейдеры' },
    summary: {
      en: 'A real-time GPU particle & atmosphere pipeline powering vertex-sampled holograms, rising broth steam, rain streaks, and neon puddle ripples.',
      ru: 'GPU-система частиц и атмосферных эффектов в реальном времени: голограмма из 2 400 точек, поднимающийся пар, ночной дождь и рябь неоновых отражений в лужах.',
    },
    highlights: {
      en: [
        '2,400+ vertex-sampled hologram particles with live palette & speed uniforms',
        'Hardware-aware post-processing with calibrated UnrealBloomPass and software-GL fallback',
        'High-DPI procedural CanvasTexture generator for crisp EN / RU / JP signage and CRT scanlines',
      ],
      ru: [
        'Более 2 400 точек голограммы со сканирующей волной и переключением палитры на лету',
        'Калиброванный UnrealBloomPass без засвета текста и автоматическая адаптация под слабые GPU',
        'Высокочёткий процедурный генератор текстур для вывесок на русском, английском и японском',
      ],
    },
    stack: ['WebGL2', 'Custom GLSL', 'UnrealBloomPass', 'Canvas 2D'],
    accent: '#22d3ee',
    metrics: {
      en: '0 External Textures · 100% Code',
      ru: '0 внешних картинок · Всё в коде',
    },
  },
  {
    id: 'ramen-arcade',
    title: {
      en: 'Ramen Invaders CRT Engine',
      ru: 'Аркада Ramen Invaders CRT',
    },
    jpTitle: 'レトロアーケード',
    year: '2025',
    category: { en: 'Game Dev / Canvas', ru: 'Игры / Canvas 2D' },
    summary: {
      en: 'A playable retro arcade mini-game running live attract-mode animation on the 3D street cabinet and full keyboard/touch gameplay inside the drawer.',
      ru: 'Полноценная ретро-аркада с живой анимацией на экране 3D-автомата и управлением с клавиатуры или телефона, озвученная 8-битным синтезатором.',
    },
    highlights: {
      en: [
        '60Hz fixed-timestep arcade loop with escalating enemy ramen-bowl waves',
        'Synthesized Web Audio retro blips, wave chimes, and game-over SFX',
        'Persistent local high-score tracking across browser sessions',
      ],
      ru: [
        'Игровой цикл 60 Гц с нарастающей сложностью волн',
        'Процедурные чиптюн-эффекты выстрелов, побед и окончания игры на Web Audio API',
        'Сохранение личного рекорда в памяти браузера',
      ],
    },
    stack: ['HTML5 Canvas', 'Web Audio Synth', 'TypeScript', 'LocalStorage'],
    accent: '#c084fc',
    metrics: {
      en: 'Playable Inside 3D Cabinet',
      ru: 'Работает внутри 3D-автомата',
    },
  },
  {
    id: 'vending-telemetry',
    title: {
      en: 'Tokyo Cyber-Vending UI',
      ru: 'Интерактивный автомат напитков',
    },
    jpTitle: '自動販売機システム',
    year: '2025',
    category: { en: 'UI Systems / Interactive', ru: 'UI-системы / Интерактив' },
    summary: {
      en: 'Tactile Japanese drink dispenser experience combining physical 3D can-drop animation, synthesized solenoid clunks, and balanced dark-glass shelf lighting.',
      ru: 'Интерактивный японский автомат с прохладительными и горячими напитками: при выборе запускается 3D-анимация падения баночки и синтезированный звук выдачи.',
    },
    highlights: {
      en: [
        'High-contrast backlit dark-glass shelf showcase with readable price badges',
        'Synthesized mechanical drop thud paired with bright chime feedback',
        'Curated drink menu with flavor notes, temperature, and caffeine details',
      ],
      ru: [
        'Контрастная тёмная витрина с подсветкой полок, банками и ценниками в иенах',
        'Тактильный звук срабатывания механизма и звонок готовности',
        'Подробная карточка каждого напитка с описанием вкуса на русском и английском',
      ],
    },
    stack: ['React 19', 'Tailwind CSS', 'Web Audio API', 'Three.js'],
    accent: '#34d399',
    metrics: {
      en: '5 Interactive 3D Drinks',
      ru: '5 интерактивных 3D-напитков',
    },
  },
];

export interface ArticleItem {
  id: string;
  title: Localized;
  readTime: Localized;
  date: Localized;
  tag: Localized;
  excerpt: Localized;
  sections: { heading: Localized; body: Localized }[];
}

export const ARTICLES: ArticleItem[] = [
  {
    id: 'building-ramen-shop',
    title: {
      en: "Crafting Sezim's 3D Ramen Portfolio in Three.js",
      ru: 'Как устроено 3D-портфолио Сезим на Three.js',
    },
    readTime: { en: '5 min read', ru: '5 мин чтения' },
    date: { en: 'Dec 2026', ru: 'Дек 2026' },
    tag: { en: 'Case Study', ru: 'Кейс' },
    excerpt: {
      en: 'How a late-night cyberpunk ramen stand becomes a memorable interactive portfolio—with bilingual 3D signage, responsive framing, and smooth performance.',
      ru: 'Почему формат 3D-диорамы работает лучше обычного лендинга, и как устроены интерактивные станции, двуязычные вывески и мобильная адаптация.',
    },
    sections: [
      {
        heading: { en: 'Spatial Storytelling', ru: 'Пространственный сторителлинг' },
        body: {
          en: 'Instead of scrolling through static cards, visitors explore tangible physical objects—a neon menu board, a counter monitor, a street arcade cabinet, and a rooftop hologram. Every object opens a focused story without losing sight of the 3D world.',
          ru: 'Вместо бесконечной прокрутки статичных блоков гость исследует живые объекты: неоновое меню проектов, монитор у барной стойки, уличный игровой автомат и голограмму на крыше.',
        },
      },
      {
        heading: { en: 'Hitboxes & Camera Choreography', ru: 'Хитбоксы и плавная камера' },
        body: {
          en: 'Simplified invisible hitbox meshes live on a dedicated raycast layer so pointer hover and taps stay instant. Selecting any prop smoothly damps both camera position and OrbitControls target, immediately yielding if the visitor grabs the scene manually.',
          ru: 'Отдельный слой упрощённых невидимых хитбоксов делает клики и наведение мгновенными. При выборе станции камера плавно перелетает по экспоненциальному затуханию и сразу уступает управление при касании.',
        },
      },
      {
        heading: { en: 'Balancing Bloom & Crisp Typography', ru: 'Баланс неона и чёткости текста' },
        body: {
          en: 'Neon signs glow without washing out text by separating self-lit dark-albedo screen materials (0.85 intensity) from high-intensity neon tubes (>1.05 threshold) inside UnrealBloomPass.',
          ru: 'Чтобы текст на вывесках и автомате не слепил, экраны настроены ниже порога UnrealBloomPass (0.85), а мягкое свечение срабатывает только на неоновых трубках, лампах и голограмме.',
        },
      },
    ],
  },
  {
    id: 'particle-holograms',
    title: {
      en: 'Crafting the Rooftop Particle Hologram in GLSL',
      ru: 'Голограмма на крыше: облако частиц на GLSL',
    },
    readTime: { en: '4 min read', ru: '4 мин чтения' },
    date: { en: 'Nov 2026', ru: 'Ноя 2026' },
    tag: { en: 'Shaders', ru: 'Шейдеры' },
    excerpt: {
      en: 'Turning a 3D ceramic ramen bowl, noodles, and chopsticks into 2,400 shimmering hologram particles with custom vertex and fragment shaders.',
      ru: 'Как из математических кривых рождается парящая голограмма пиалы рамена, лапши и палочек из 2 400 светящихся частиц.',
    },
    sections: [
      {
        heading: { en: 'Procedural Point Sampling', ru: 'Процедурная генерация формы' },
        body: {
          en: 'Points are distributed across a parabolic bowl curve, swirling noodle coils, suspended chopsticks, and rising steam spirals into a single GPU buffer.',
          ru: 'Точки распределяются по параболе пиалы, спиралям лапши, палочкам и поднимающимся потокам пара внутри одного буфера геометрии.',
        },
      },
      {
        heading: { en: 'Scan Waves & Color Uniforms', ru: 'Волна сканирования и палитры' },
        body: {
          en: 'Custom shader uniforms let visitors switch between Cyber Pink, Gold Miso, and Neon Pulse moods in real time with zero geometry rebuilds.',
          ru: 'Шейдерные uniform-переменные позволяют переключать цветовую тему голограммы в реальном времени без пересчёта геометрии.',
        },
      },
    ],
  },
  {
    id: 'procedural-audio',
    title: {
      en: 'Zero-Asset Web Audio: Synthesizing a Rainy Night',
      ru: 'Звук без MP3: ночной Токио на Web Audio API',
    },
    readTime: { en: '4 min read', ru: '4 мин чтения' },
    date: { en: 'Oct 2026', ru: 'Окт 2026' },
    tag: { en: 'Audio', ru: 'Звук' },
    excerpt: {
      en: 'Generating warm lo-fi synth chords, rain ambience, arcade blips, and vending machine clunks purely with browser oscillators.',
      ru: 'Синтез мягких lo-fi аккордов, шума дождя, звуков аркады и щелчков торгового автомата средствами встроенного аудиодвижка браузера.',
    },
    sections: [
      {
        heading: { en: 'Pure Browser Synthesis', ru: 'Никаких внешних аудиофайлов' },
        body: {
          en: 'Filtered pink noise simulates night rain while detuned oscillators through a low-pass BiquadFilter weave calm lo-fi chords with zero network requests.',
          ru: 'Фильтрованный розовый шум создаёт атмосферу ночного дождя, а расстроенные осцилляторы через фильтр низких частот формируют тёплые lo-fi аккорды.',
        },
      },
      {
        heading: { en: 'Tactile Feedback', ru: 'Тактильный отклик' },
        body: {
          en: 'Every interactive station triggers its own micro-sound: camera glide tones, vending solenoid thuds, and retro square-wave arcade blips.',
          ru: 'Каждое действие сопровождается своим откликом — от мягкого свиста перелёта камеры до механического щелчка при выдаче баночки.',
        },
      },
    ],
  },
];

export interface VendingDrink {
  id: string;
  name: Localized;
  jpName: string;
  price: string;
  temp: 'COLD' | 'HOT';
  color: string;
  accent: string;
  flavor: Localized;
  caffeine: string;
}

export const VENDING_DRINKS: VendingDrink[] = [
  {
    id: 'yuzu-cyber',
    name: { en: 'Yuzu Cyber Fizz', ru: 'Юдзу Кибер-Сода' },
    jpName: 'ゆずサイバーソーダ',
    price: '¥150',
    temp: 'COLD',
    color: '#fbbf24',
    accent: '#fef08a',
    flavor: {
      en: 'Sparkling Japanese yuzu citrus with crisp ginger finish',
      ru: 'Игристый цитрус юдзу со свежей имбирной ноткой',
    },
    caffeine: '35mg',
  },
  {
    id: 'matcha-nitro',
    name: { en: 'Kyoto Matcha Nitro', ru: 'Нитро-Матча Киото' },
    jpName: '京都抹茶ニトロ',
    price: '¥220',
    temp: 'COLD',
    color: '#34d399',
    accent: '#a7f3d0',
    flavor: {
      en: 'Velvety ceremonial matcha infused with silky nitrogen',
      ru: 'Бархатистая церемониальная матча с мягкой азотной пеной',
    },
    caffeine: '110mg',
  },
  {
    id: 'neon-ramune',
    name: { en: 'Neon Berry Ramune', ru: 'Неон Рамунэ' },
    jpName: 'ネオンラムネ',
    price: '¥160',
    temp: 'COLD',
    color: '#38bdf8',
    accent: '#bae6fd',
    flavor: {
      en: 'Classic marble-seal soda with blue raspberry mist',
      ru: 'Классическая японская газировка со вкусом голубой малины',
    },
    caffeine: '0mg',
  },
  {
    id: 'sakura-cola',
    name: { en: 'Sakura Craft Cola', ru: 'Крафтовая Сакура-Кола' },
    jpName: '桜クラフトコーラ',
    price: '¥180',
    temp: 'COLD',
    color: '#fb7185',
    accent: '#fecdd3',
    flavor: {
      en: 'Spiced botanical cola with delicate cherry blossom',
      ru: 'Пряная ботаническая кола с тонким ароматом сакуры',
    },
    caffeine: '45mg',
  },
  {
    id: 'roasted-oolong',
    name: { en: 'Midnight Roasted Tea', ru: 'Ночной жареный улун' },
    jpName: '黒烏龍茶（温）',
    price: '¥140',
    temp: 'HOT',
    color: '#d97706',
    accent: '#fde68a',
    flavor: {
      en: 'Toasted dark oolong served piping hot for late coding',
      ru: 'Тёплый крепкий улун для уютной ночной разработки',
    },
    caffeine: '60mg',
  },
];

export const ABOUT_PROFILE = {
  name: { en: 'Sezim', ru: 'Сезим' },
  handle: 'Sezim',
  email: 'demo@example.com',
  role: {
    en: 'Creative Frontend & 3D Web Developer',
    ru: 'Креативный Frontend и 3D-разработчик',
  },
  location: {
    en: 'Interactive WebGL & Spatial UI',
    ru: 'WebGL-графика и интерактивный UI',
  },
  bio: {
    en: "Hi! I'm Sezim — I design and build expressive web experiences where modern React interfaces meet real-time 3D worlds, custom GLSL shaders, and tactile sound design.",
    ru: 'Привет! Я Сезим — создаю выразительные веб-проекты на стыке современного React-интерфейса, 3D-графики в реальном времени, GLSL-шейдеров и атмосферного звука.',
  },
  journey: [
    {
      period: { en: 'Focus · 3D Web', ru: 'Фокус · 3D-веб' },
      title: {
        en: 'Interactive Three.js & Spatial Experiences',
        ru: 'Интерактивные Three.js-сцены и диорамы',
      },
      detail: {
        en: 'Building responsive WebGL scenes, procedural geometries, lighting rigs, and smooth camera choreography.',
        ru: 'Создание адаптивных 3D-миров в браузере с процедурными моделями, светом и плавной режиссурой камеры.',
      },
    },
    {
      period: { en: 'Focus · Frontend', ru: 'Фокус · Frontend' },
      title: {
        en: 'TypeScript, React & Motion UI',
        ru: 'TypeScript, React и микро-анимации',
      },
      detail: {
        en: 'Crafting clean, bilingual, mobile-friendly interfaces that elevate 3D showcases without cluttering the viewport.',
        ru: 'Проектирование чистых двуязычных интерфейсов, удобных и на компьютере, и на смартфоне.',
      },
    },
    {
      period: { en: 'Focus · Audio & Shaders', ru: 'Фокус · Шейдеры и звук' },
      title: {
        en: 'GLSL Particles & Web Audio Synthesis',
        ru: 'GLSL-частицы и синтез звука в браузере',
      },
      detail: {
        en: 'Writing custom vertex/fragment shaders and procedural Web Audio soundscapes with zero heavy external files.',
        ru: 'Написание собственных шейдеров и процедурных звуковых эффектов без тяжёлых внешних медиафайлов.',
      },
    },
  ],
  skills: [
    'Three.js / WebGL',
    'GLSL Shaders',
    'React & TypeScript',
    'Tailwind CSS',
    'Canvas 2D',
    'Web Audio API',
  ],
};

export const CREDITS_LIST = [
  {
    title: {
      en: 'Concept & Visual Aesthetic',
      ru: 'Концепция и визуальный стиль',
    },
    detail: {
      en: "Personalized 3D cyberpunk ramen shop portfolio for Sezim, inspired by classic Tokyo night pixel-art dioramas and spatial web showcases.",
      ru: 'Персональное 3D-портфолио Сезим в духе ночной токийской раменной с неоновой эстетикой и вниманием к деталям.',
    },
  },
  {
    title: {
      en: '3D Engine & Post-Processing',
      ru: '3D-движок и постобработка',
    },
    detail: {
      en: 'Powered by Three.js WebGLRenderer, RoomEnvironment PMREM reflections, ACES Filmic Tone Mapping, and calibrated UnrealBloomPass.',
      ru: 'Построено на Three.js с отражениями RoomEnvironment, кинематографичным ACES Filmic Tone Mapping и откалиброванным свечением.',
    },
  },
  {
    title: {
      en: 'Procedural Assets & Shaders',
      ru: 'Процедурная графика и шейдеры',
    },
    detail: {
      en: '100% procedural geometries, dynamic EN/RU Canvas2D textures, animated Maneki-Neko & Sezim preparing ramen, plus GLSL rain, ripples, steam, and hologram.',
      ru: 'Вся 3D-геометрия, двуязычные вывески EN/RU, машущий манэки-нэко, Сезим за приготовлением рамена, дождь, лужи и голограмма создаются кодом.',
    },
  },
  {
    title: {
      en: 'Sound Design',
      ru: 'Звуковое оформление',
    },
    detail: {
      en: 'Real-time Web Audio API lo-fi ambient chords, rainy street atmosphere, and interactive tactile UI & arcade sound effects.',
      ru: 'Генерация lo-fi аккордов, шума дождя и откликов всех интерактивных станций в реальном времени через Web Audio API.',
    },
  },
];

export const UI_COPY = {
  brandName: { en: "Sezim's Ramen", ru: 'Раменная Сезим' },
  brandSub: { en: 'セジム', ru: 'セジム' },
  mobileHint: {
    en: 'Tap any neon prop · Drag to orbit',
    ru: 'Нажмите на объект · Вращайте сцену',
  },
  keysHintSuffix: { en: 'Keys 1–8', ru: 'Клавиши 1–8' },
  stationTag: { en: 'Interactive Station', ru: 'Интерактивная станция' },
  backToShop: { en: 'Back to Shop', ru: 'К раменной' },
  backShort: { en: 'Shop', ru: 'Назад' },
  hideControls: { en: 'Hide Controls', ru: 'Скрыть панель' },
  showControls: { en: 'Show Controls', ru: 'Показать панель' },
  tourStart: { en: 'Tour', ru: 'Авто-тур' },
  tourStop: { en: 'Tour On', ru: 'Стоп тур' },
  rain: { en: 'Rain', ru: 'Дождь' },
  soundOn: { en: 'Sound On', ru: 'Звук вкл' },
  soundOff: { en: 'Sound', ru: 'Звук' },
  bloom: { en: 'Bloom', ru: 'Свечение' },
  reset: { en: 'Reset', ru: 'Сброс' },
  moods: {
    cyber: { en: 'Cyber Night', ru: 'Кибер-ночь' },
    izakaya: { en: 'Warm Izakaya', ru: 'Тёплая Изакая' },
    vapor: { en: 'Vapor Dusk', ru: 'Сиреневый закат' },
  },
  projectsHighlights: { en: 'Key Engineering Highlights', ru: 'Ключевые особенности' },
  stackLabel: { en: 'Stack', ru: 'Стек' },
  journeyTitle: { en: 'Focus & Craft', ru: 'Направления и опыт' },
  skillsTitle: { en: 'Core Capabilities', ru: 'Технологии и навыки' },
  contactTitle: { en: 'Direct Contact', ru: 'Связаться с Сезим' },
  copyEmail: { en: 'Copy Email', ru: 'Скопировать Email' },
  copiedEmail: { en: 'Copied!', ru: 'Скопировано!' },
  arcadePlayTab: { en: 'Play Ramen Invaders', ru: 'Играть в аркаду' },
  arcadeInfoTab: { en: 'Cabinet Tech Specs', ru: 'Устройство автомата' },
  arcadeInfoBody: {
    en: "Built into the street corner beside Sezim's ramen counter, the 3D cabinet renders a live attract-mode animation directly on its CRT screen while letting visitors step up and play.",
    ru: 'Уличный игровой автомат рядом со стойкой Сезим транслирует живую заставку прямо на 3D-экран и позволяет сыграть в полноценную аркаду с сохранением рекордов.',
  },
  arcadeSpecs: {
    en: [
      'DISPLAY: Procedural Canvas2D CRT + Scanlines',
      'AUDIO: Web Audio Square-Wave Chiptune Synth',
      'STORAGE: Persistent LocalStorage High Score',
    ],
    ru: [
      'ЭКРАН: Процедурный CRT-дисплей Canvas2D + сканлайны',
      'ЗВУК: 8-битный синтезатор на Web Audio API',
      'ПАМЯТЬ: Сохранение лучшего счёта в браузере',
    ],
  },
  arcadeScore: { en: 'SCORE', ru: 'СЧЁТ' },
  arcadeHiScore: { en: 'HI-SCORE', ru: 'РЕКОРД' },
  arcadeGameOver: { en: 'GAME OVER', ru: 'ИГРА ОКОНЧЕНА' },
  arcadeReadyHint: {
    en: 'Arrow keys / A-D to move · Space to fire chopsticks',
    ru: 'Стрелки / A-D — движение · Пробел — выстрел',
  },
  arcadeFinalScore: { en: 'Final Score', ru: 'Итоговый счёт' },
  arcadeInsertCoin: { en: 'Insert Coin & Start', ru: 'Бросить монетку и начать' },
  arcadePlayAgain: { en: 'Play Again', ru: 'Сыграть ещё' },
  arcadeLeft: { en: 'Left', ru: 'Влево' },
  arcadeFire: { en: 'Fire', ru: 'Огонь' },
  arcadeRight: { en: 'Right', ru: 'Вправо' },
  vendingIntro: {
    en: 'Select any chilled or hot cyber-beverage to dispense a glowing 3D can into the pickup tray with synthesized audio.',
    ru: 'Выберите любой холодный или горячий напиток — 3D-баночка эффектно выпадет в лоток автомата со звуковым откликом.',
  },
  vendingDispensed: {
    en: 'Dispensed in 3D Pickup Tray · Ready to Enjoy',
    ru: 'Выдано в лоток 3D-автомата · Приятного аппетита',
  },
  holoBadge: {
    en: '2,400 Vertex-Sampled Particles · Custom GLSL Shader',
    ru: '2 400 частиц · Пользовательский GLSL-шейдер',
  },
  holoTitle: {
    en: 'Rooftop Holographic Ramen Dish',
    ru: 'Голографическая пиала рамена на крыше',
  },
  holoDesc: {
    en: 'Switch the live rooftop projector shader palette below to see the 3D particle bowl react immediately.',
    ru: 'Переключайте палитру голографического проектора ниже — 3D-частицы на крыше реагируют мгновенно.',
  },
  holoModes: {
    cyber: { en: 'Cyber Pink', ru: 'Неон Розовый' },
    miso: { en: 'Gold Miso', ru: 'Золотой Мисо' },
    matrix: { en: 'Neon Pulse', ru: 'Кибер Импульс' },
  },
  holoCompositionTitle: { en: 'Particle Composition', ru: 'Состав облака частиц' },
  holoCompositionLines: {
    en: [
      '1,350 points · Parabolic bowl silhouette',
      '500 points · Swirling noodle & broth coils',
      '300 points · Suspended chopsticks',
      '250 points · Rising spiral steam wisps',
    ],
    ru: [
      '1 350 точек · Силуэт керамической пиалы',
      '500 точек · Завитки лапши и бульона',
      '300 точек · Парящие палочки',
      '250 точек · Спиральные струйки пара',
    ],
  },
  holoCta: { en: 'View Shader Projects', ru: 'Смотреть проекты' },
  creditsIntro: {
    en: "An interactive Three.js portfolio built for Sezim — combining procedural 3D art, GLSL shaders, bilingual UX, and procedural audio.",
    ru: 'Интерактивное 3D-портфолио для Сезим: процедурная графика Three.js, шейдеры GLSL, двуязычный интерфейс и живой звук.',
  },
  contextPausedTitle: { en: '3D Viewport Paused', ru: '3D-сцена приостановлена' },
  contextPausedBody: {
    en: "The graphics context was temporarily suspended. Reloading or resuming will restore Sezim's Ramen shop.",
    ru: 'Графический контекст был временно приостановлен. Обновите страницу, чтобы вернуть раменную Сезим.',
  },
} as const;
