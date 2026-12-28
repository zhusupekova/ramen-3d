/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Soup } from 'lucide-react';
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
  } catch {
    // The browser language remains available when storage is blocked.
  }
  return typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('ru')
    ? 'ru'
    : 'en';
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [projectIndex, setProjectIndex] = useState(0);
  const [seated, setSeated] = useState(false);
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
    setSeated(false);
    setActiveStation(station);
    setFocusRequestToken((t) => t + 1);
  }, []);

  const handleResetOverview = useCallback(() => {
    ramenAudio.playCameraGlide();
    setTourActive(false);
    setSeated(false);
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
    if (!tourActive) {
      setSeated(false);
      setActiveStation('projects');
      setFocusRequestToken((t) => t + 1);
    }
    setTourActive(!tourActive);
  }, [tourActive]);

  useEffect(() => {
    if (!tourActive) return;
    const timer = window.setTimeout(() => {
      const next = TOUR_SEQUENCE[TOUR_SEQUENCE.indexOf(activeStation) + 1] ?? 'overview';
      ramenAudio.playCameraGlide();
      setActiveStation(next);
      setFocusRequestToken((t) => t + 1);
      if (next === 'overview') setTourActive(false);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [tourActive, activeStation]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.repeat ||
        (e.target as HTMLElement)?.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)
      )
        return;

      if (e.key === 'Escape' && (activeStation !== 'overview' || tourActive || seated)) {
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
    seated,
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

  const capture = React.useRef(false);
  const [canCapture, setCanCapture] = useState(false);
  const currentPreset = CAMERA_PRESETS[activeStation];

  return (
    <main
      data-station={activeStation}
      data-seated={seated}
      className="relative h-screen w-screen overflow-hidden bg-[#0b0e17]"
    >
      {/* Full-viewport 3D Three.js Ramen Shop Diorama */}
      <RamenViewport
        seated={seated}
        projectIndex={projectIndex}
        onProject={setProjectIndex}
        capture={capture}
        onReady={setCanCapture}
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

      <header className="mast">
        <div className="signature">
          <span className="seal">
            <Soup size={28} />
          </span>
          <div>
            <h1>{UI_COPY.brandName[lang]}</h1>
            <small>
              {UI_COPY.brandSub[lang]}　/　{lang === 'ru' ? 'Портфолио' : 'Portfolio'}
            </small>
          </div>
        </div>
        <div className="languages">
          {(['ru', 'en'] as const).map((code) => (
            <button key={code} aria-pressed={lang === code} onClick={() => handleSetLanguage(code)}>
              {code}
            </button>
          ))}
        </div>
      </header>
      {activeStation === 'overview' && (
        <div className="hint">
          {!seated && <span>{currentPreset.hint[lang]}</span>}
          <div className="view-actions">
            <button onClick={() => handleSelectStation('projects')}>
              {lang === 'ru' ? 'Смотреть проекты' : 'View projects'} ↗
            </button>
            {canCapture && (
              <button
                className="seat"
                aria-pressed={seated}
                onClick={() => {
                  setSeated(!seated);
                  setTourActive(false);
                  ramenAudio.playCameraGlide();
                }}
              >
                <Soup size={16} />
                {lang === 'ru'
                  ? seated
                    ? 'Общий план'
                    : 'За стойкой'
                  : seated
                    ? 'Full view'
                    : 'At the counter'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Station Interactive Drawer */}
      <StationModal
        projectIndex={projectIndex}
        onProject={setProjectIndex}
        onInteract={() => setTourActive(false)}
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
        onCapture={
          canCapture
            ? () => {
                capture.current = true;
              }
            : undefined
        }
        onResetOverview={handleResetOverview}
      />
    </main>
  );
}
