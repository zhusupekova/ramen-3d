import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  CloudRain,
  Compass,
  Palette,
  Pause,
  RotateCcw,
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
}) => {
  return (
    <div
      className={`fixed bottom-2.5 left-1/2 z-30 -translate-x-1/2 w-[calc(100vw-1rem)] max-w-[96vw] md:bottom-4 md:w-auto transition-transform duration-300 ease-out ${
        collapsed ? 'translate-y-[calc(100%-30px)]' : 'translate-y-0'
      }`}
    >
      {/* Collapse / Expand Tab */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#0c111e]/92 px-3 py-1 text-[11px] font-medium text-slate-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          {collapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>{UI_COPY.showControls[lang]}</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>{UI_COPY.hideControls[lang]}</span>
            </>
          )}
        </button>
      </div>

      {/* Main Horizontal Dock */}
      <div className="no-scrollbar flex flex-nowrap items-center justify-start gap-1.5 overflow-x-auto rounded-xl border border-white/15 bg-[#0c111e]/92 px-2 py-1.5 shadow-2xl md:flex-wrap md:justify-center md:overflow-visible md:px-2.5 md:py-2">
        <div className="flex flex-nowrap items-center gap-1 md:flex-wrap md:justify-center">
          {STATION_ORDER.map((id) => {
            const preset = CAMERA_PRESETS[id];
            const isActive = activeStation === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectStation(id)}
                className={`min-h-[38px] rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer md:min-h-0 ${
                  isActive
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {preset.dockLabel[lang]}
              </button>
            );
          })}
        </div>

        <div className="mx-1 h-5 w-px shrink-0 bg-white/15" />

        {/* Utility Actions */}
        <div className="flex flex-nowrap items-center gap-1">
          <button
            type="button"
            onClick={onToggleTour}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer md:min-h-0 ${
              tourActive
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10 hover:text-white'
            }`}
          >
            {tourActive ? <Pause className="h-3.5 w-3.5" /> : <Compass className="h-3.5 w-3.5 text-emerald-300" />}
            <span>{tourActive ? UI_COPY.tourStop[lang] : UI_COPY.tourStart[lang]}</span>
          </button>

          <button
            type="button"
            onClick={onCycleMood}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0 cursor-pointer md:min-h-0"
          >
            <Palette className="h-3.5 w-3.5 text-amber-300" />
            <span>{UI_COPY.moods[mood][lang]}</span>
          </button>

          <button
            type="button"
            onClick={onToggleRain}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer md:min-h-0 ${
              rainOn
                ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                : 'border-white/10 bg-white/5 text-slate-300 hover:text-white'
            }`}
          >
            <CloudRain className="h-3.5 w-3.5" />
            <span>{UI_COPY.rain[lang]}</span>
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={audioOn ? UI_COPY.soundOn[lang] : UI_COPY.soundOff[lang]}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer md:min-h-0 ${
              audioOn
                ? 'border-pink-400/50 bg-pink-500/15 text-pink-200'
                : 'border-white/10 bg-white/5 text-slate-300 hover:text-white'
            }`}
          >
            {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
            <span>{audioOn ? UI_COPY.soundOn[lang] : UI_COPY.soundOff[lang]}</span>
          </button>

          <button
            type="button"
            onClick={onToggleBloom}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer md:min-h-0 ${
              bloomOn
                ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200'
                : 'border-white/10 bg-white/5 text-slate-300 hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{UI_COPY.bloom[lang]}</span>
          </button>

          <button
            type="button"
            onClick={onResetOverview}
            aria-label={UI_COPY.reset[lang]}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap shrink-0 cursor-pointer md:min-h-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{UI_COPY.reset[lang]}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
