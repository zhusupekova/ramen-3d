/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { RamenViewport, type AtmosphereMood } from './components/RamenViewport';
import { StationModal } from './components/StationModal';
import { BottomDock } from './components/BottomDock';
import { CAMERA_PRESETS, UI_COPY, type Language, type StationId } from './data/portfolioData';
import { ramenAudio } from './audio/ramenAudio';
import type { HologramMode } from './three/buildRamenShop';

const KEY_STATIONS: StationId[] = [
  'overview',
  'projects',
  'about',
  'hologram',
  'arcade',
  'vending',
  'articles',
  'credits',
];

const TOUR_SEQUENCE: StationId[] = [
  'projects',
  'about',
  'hologram',
  'arcade',
  'vending',
  'articles',
  'credits',
  'overview',
];

const MOOD_CYCLE: AtmosphereMood[] = ['cyber', 'izakaya', 'vapor'];
const LANG_STORAGE_KEY = 'sezims_ramen_lang';

function getInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'ru' || saved === 'en') return saved;
    if (typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('ru')) {
      return 'ru';
    }
  } catch {
    // ignore storage/navigator errors
  }
  return 'en';
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [activeStation, setActiveStation] = useState<StationId>('overview');
  const [focusRequestToken, setFocusRequestToken] = useState(0);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [bloomOn, setBloomOn] = useState(true);
  const [rainOn, setRainOn] = useState(true);
  const [tourActive, setTourActive] = useState(false);
  const [mood, setMood] = useState<AtmosphereMood>('cyber');
  const [hologramMode, setHologramMode] = useState<HologramMode>('cyber');
  const [dispensedDrinkEvent, setDispensedDrinkEvent] = useState<{
    color: string;
    token: number;
  } | null>(null);

  const handleSetLanguage = useCallback((nextLang: Language) => {
    ramenAudio.playNeonClick();
    setLang(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const handleSelectStation = useCallback((station: StationId) => {
    ramenAudio.playCameraGlide();
    setTourActive(false);
    setActiveStation(station);
    setFocusRequestToken((t) => t + 1);
  }, []);

  const handleResetOverview = useCallback(() => {
    ramenAudio.playCameraGlide();
    setTourActive(false);
    setActiveStation('overview');
    setFocusRequestToken((t) => t + 1);
  }, []);

  const handleToggleAudio = useCallback(() => {
    const active = ramenAudio.toggleAudio();
    setAudioOn(active);
  }, []);

  const handleCycleMood = useCallback(() => {
    ramenAudio.playNeonClick();
    setMood((prev) => MOOD_CYCLE[(MOOD_CYCLE.indexOf(prev) + 1) % MOOD_CYCLE.length]);
  }, []);

  const handleDispenseDrink = useCallback((color: string) => {
    setDispensedDrinkEvent((prev) => ({ color, token: (prev?.token ?? 0) + 1 }));
  }, []);

  const handleToggleTour = useCallback(() => {
    ramenAudio.playNeonClick();
    setTourActive((prev) => {
      const next = !prev;
      if (next) {
        setActiveStation('projects');
        setFocusRequestToken((t) => t + 1);
      }
      return next;
    });
  }, []);

  // Guided camera tour cycle
  useEffect(() => {
    if (!tourActive) return;
    const timer = window.setInterval(() => {
      setActiveStation((prev) => {
        const idx = TOUR_SEQUENCE.indexOf(prev);
        const nextStation = TOUR_SEQUENCE[(idx + 1) % TOUR_SEQUENCE.length];
        ramenAudio.playCameraGlide();
        setFocusRequestToken((t) => t + 1);
        return nextStation;
      });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [tourActive]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (e.key === 'Escape' && (activeStation !== 'overview' || tourActive)) {
        handleResetOverview();
      } else if ((e.key === 'h' || e.key === 'H') && !e.metaKey && !e.ctrlKey) {
        setDockCollapsed((prev) => !prev);
      } else if ((e.key === 'l' || e.key === 'L') && !e.metaKey && !e.ctrlKey) {
        handleSetLanguage(lang === 'en' ? 'ru' : 'en');
      } else if ((e.key === 't' || e.key === 'T') && !e.metaKey && !e.ctrlKey) {
        handleToggleTour();
      } else if (/^[1-8]$/.test(e.key) && !e.metaKey && !e.ctrlKey) {
        const idx = Number(e.key) - 1;
        if (KEY_STATIONS[idx]) {
          handleSelectStation(KEY_STATIONS[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeStation,
    handleResetOverview,
    handleSelectStation,
    handleSetLanguage,
    handleToggleTour,
    lang,
    tourActive,
  ]);

  useEffect(() => {
    return () => {
      ramenAudio.dispose();
    };
  }, []);

  const currentPreset = CAMERA_PRESETS[activeStation];

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0b0e17]">
      {/* Full-viewport 3D Three.js Ramen Shop Diorama */}
      <RamenViewport
        lang={lang}
        activeStation={activeStation}
        bloomEnabled={bloomOn}
        rainEnabled={rainOn}
        mood={mood}
        hologramMode={hologramMode}
        dispensedDrinkEvent={dispensedDrinkEvent}
        onSelectStation={handleSelectStation}
        onUserOrbitStart={() => setTourActive(false)}
        focusRequestToken={focusRequestToken}
      />

      {/* Minimal Top-Left Brand Badge + Instant RU / EN Language Switcher */}
      <header className="pointer-events-none fixed left-3 top-3 z-20 max-w-[calc(100vw-1.5rem)] md:left-5 md:top-4 md:max-w-[calc(100vw-2.5rem)]">
        <div className="pointer-events-auto inline-flex items-center gap-3 rounded-xl border border-white/12 bg-[#0c111e]/90 px-3 py-2 shadow-lg md:px-4 md:py-2.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-sm font-bold tracking-tight text-white whitespace-nowrap md:text-lg">
                {UI_COPY.brandName[lang]}
              </h1>
              <span className="font-mono-tech text-[11px] text-pink-300 whitespace-nowrap md:text-xs">
                {UI_COPY.brandSub[lang]}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-300 truncate md:text-xs">
              <span className="hidden md:inline">
                {currentPreset.hint[lang]} · {UI_COPY.keysHintSuffix[lang]}
              </span>
              <span className="md:hidden">{UI_COPY.mobileHint[lang]}</span>
            </p>
          </div>

          {/* Language Switcher (RU / EN) */}
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center rounded-lg border border-white/10 bg-white/5 p-0.5 shrink-0"
          >
            {(['ru', 'en'] as const).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => handleSetLanguage(code)}
                  className={`min-h-[30px] rounded-md px-2 py-1 font-mono-tech text-[11px] font-semibold uppercase transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-pink-500 text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {code}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Station Interactive Drawer */}
      <StationModal
        lang={lang}
        activeStation={activeStation}
        hologramMode={hologramMode}
        onChangeHologramMode={setHologramMode}
        onDispenseDrink={handleDispenseDrink}
        onClose={handleResetOverview}
        onSelectStation={handleSelectStation}
      />

      {/* Unified Collapsible Bottom Control Dock */}
      <BottomDock
        lang={lang}
        activeStation={activeStation}
        collapsed={dockCollapsed}
        audioOn={audioOn}
        bloomOn={bloomOn}
        rainOn={rainOn}
        tourActive={tourActive}
        mood={mood}
        onSelectStation={handleSelectStation}
        onToggleCollapse={() => setDockCollapsed((c) => !c)}
        onToggleAudio={handleToggleAudio}
        onToggleBloom={() => setBloomOn((b) => !b)}
        onToggleRain={() => {
          ramenAudio.playNeonClick();
          setRainOn((r) => !r);
        }}
        onToggleTour={handleToggleTour}
        onCycleMood={handleCycleMood}
        onResetOverview={handleResetOverview}
      />
    </main>
  );
}
