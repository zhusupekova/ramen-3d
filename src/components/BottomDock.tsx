import React from 'react';
import {
  Store,
  FolderOpen,
  UserRound,
  Orbit,
  Gamepad2,
  CupSoda,
  Newspaper,
  CodeXml,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Compass,
  Palette,
  Pause,
  RotateCcw,
  Camera,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CAMERA_PRESETS, UI_COPY, type Language, type StationId } from '../data/portfolioData';
import type { AtmosphereMood } from './RamenViewport';

interface BottomDockProps {
  lang: Language;
  activeStation: StationId;
  collapsed: boolean;
  audioOn: boolean;
  bloomOn: boolean;
  rainOn: boolean;
  tourActive: boolean;
  mood: AtmosphereMood;
  onSelectStation: (station: StationId) => void;
  onToggleCollapse: () => void;
  onToggleAudio: () => void;
  onToggleBloom: () => void;
  onToggleRain: () => void;
  onToggleTour: () => void;
  onCycleMood: () => void;
  onCapture?: () => void;
  onResetOverview: () => void;
}

const STATION_ORDER: StationId[] = [
  'overview',
  'projects',
  'about',
  'hologram',
  'arcade',
  'vending',
  'articles',
  'credits',
];

const icons = {
  overview: Store,
  projects: FolderOpen,
  about: UserRound,
  hologram: Orbit,
  arcade: Gamepad2,
  vending: CupSoda,
  articles: Newspaper,
  credits: CodeXml,
};

export const BottomDock: React.FC<BottomDockProps> = ({
  lang,
  activeStation,
  collapsed,
  audioOn,
  bloomOn,
  rainOn,
  tourActive,
  mood,
  onSelectStation,
  onToggleCollapse,
  onToggleAudio,
  onToggleBloom,
  onToggleRain,
  onToggleTour,
  onCycleMood,
  onResetOverview,
  onCapture,
}) => {
  const actions = [
    {
      icon: tourActive ? Pause : Compass,
      label: tourActive ? UI_COPY.tourStop : UI_COPY.tourStart,
      pressed: tourActive,
      run: onToggleTour,
    },
    { icon: Palette, label: UI_COPY.moods[mood], run: onCycleMood },
    { icon: CloudRain, label: UI_COPY.rain, pressed: rainOn, run: onToggleRain },
    {
      icon: audioOn ? Volume2 : VolumeX,
      label: audioOn ? UI_COPY.soundOn : UI_COPY.soundOff,
      pressed: audioOn,
      run: onToggleAudio,
    },
    { icon: Sparkles, label: UI_COPY.bloom, pressed: bloomOn, run: onToggleBloom },
    { icon: RotateCcw, label: UI_COPY.reset, run: onResetOverview },
    ...(onCapture
      ? [{ icon: Camera, label: { en: 'Save scene as PNG', ru: 'Сохранить кадр PNG' }, run: onCapture }]
      : []),
  ];
  return (
    <div className={collapsed ? 'dock folded' : 'dock'}>
      <button
        className="fold"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        aria-label={collapsed ? UI_COPY.showControls[lang] : UI_COPY.hideControls[lang]}
      >
        {collapsed ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>
      <nav hidden={collapsed} aria-label={lang === 'ru' ? 'Станции' : 'Stations'}>
        {STATION_ORDER.map((id) => {
          const Icon = icons[id];
          const preset = CAMERA_PRESETS[id];
          const isActive = activeStation === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectStation(id)}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={20} strokeWidth={1.7} />
              {preset.dockLabel[lang]}
            </button>
          );
        })}
      </nav>
      <div className="tools" hidden={collapsed}>
        {actions.map(({ icon: Icon, label, pressed, run }, index) => (
          <button
            key={index}
            type="button"
            aria-label={label[lang]}
            aria-pressed={pressed}
            onClick={run}
          >
            <Icon size={19} />
            <span>{label[lang]}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
