import React, { useState } from 'react';
import { X, ArrowLeft, Sparkles, Check, Copy, Mail } from 'lucide-react';
import {
  ABOUT_PROFILE,
  ARTICLES,
  CAMERA_PRESETS,
  CREDITS_LIST,
  PROJECTS,
  UI_COPY,
  VENDING_DRINKS,
  type Language,
  type StationId,
  type VendingDrink,
} from '../data/portfolioData';
import { ramenAudio } from '../audio/ramenAudio';
import { PlayableArcade } from './PlayableArcade';
import type { HologramMode } from '../three/buildRamenShop';

interface StationModalProps {
  projectIndex: number;
  onProject: (index: number) => void;
  lang: Language;
  activeStation: StationId;
  hologramMode: HologramMode;
  onChangeHologramMode: (mode: HologramMode) => void;
  onDispenseDrink: (color: string) => void;
  onInteract: () => void;
  onClose: () => void;
  onSelectStation: (station: StationId) => void;
}

export const StationModal: React.FC<StationModalProps> = ({
  lang,
  projectIndex,
  onProject,
  activeStation,
  hologramMode,
  onChangeHologramMode,
  onDispenseDrink,
  onInteract,
  onClose,
  onSelectStation,
}) => {

  const [selectedArticleId, setSelectedArticleId] = useState<string>(ARTICLES[0].id);
  const [dispensedDrink, setDispensedDrink] = useState<VendingDrink | null>(null);
  const [arcadeTab, setArcadeTab] = useState<'play' | 'info'>('play');
  const [emailCopied, setEmailCopied] = useState(false);

  const copyTimer = React.useRef<number | undefined>(undefined);
  React.useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  const panel = React.useRef<HTMLElement>(null);
  const open = activeStation !== 'overview';
  React.useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    return () => {
      if (previous?.isConnected && previous !== document.body) previous.focus();
      else document.querySelector<HTMLButtonElement>('nav button')?.focus();
    };
  }, [open]);
  React.useEffect(() => {
    panel.current?.querySelector('button')?.focus({preventScroll:true});
    panel.current?.querySelector('.ramen-scroll')?.scrollTo(0,0);
  }, [activeStation]);

  React.useEffect(() => {
    if (activeStation !== 'projects') return;
    const scroll = panel.current?.querySelector('.ramen-scroll');
    const details = scroll?.querySelector('h3');
    if (scroll && details && matchMedia('(max-width: 767px)').matches) {
      const offset = details.getBoundingClientRect().top - scroll.getBoundingClientRect().top;
      scroll.scrollTop += offset - 42;
    }
  }, [projectIndex]);

  if (activeStation === 'overview') return null;

  const preset = CAMERA_PRESETS[activeStation];
  const activeProject = PROJECTS[projectIndex] ?? PROJECTS[0];
  const activeArticle = ARTICLES.find((a) => a.id === selectedArticleId) ?? ARTICLES[0];

  const handleDispense = (drink: VendingDrink) => {
    ramenAudio.playVendingDispense();
    setDispensedDrink(drink);
    onDispenseDrink(drink.color);
  };

  const handleCopyEmail = async () => {
    ramenAudio.playNeonClick();
    try {
      await navigator.clipboard.writeText(ABOUT_PROFILE.email);
      setEmailCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      setEmailCopied(false);
      window.prompt(lang === 'ru' ? 'Скопируйте адрес' : 'Copy email', ABOUT_PROFILE.email);
    }
  };

  return (
    <aside ref={panel} onPointerDown={onInteract} onKeyDown={onInteract}
      aria-label={preset.label[lang]}
      className="fixed inset-x-2 bottom-[74px] z-30 flex max-h-[50vh] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0c111e]/95 shadow-2xl md:inset-x-auto md:right-4 md:top-4 md:bottom-24 md:max-h-none md:w-[min(440px,calc(100vw-2rem))] md:rounded-xl"
    >
      {/* Mobile Sheet Handle */}
      <div className="flex justify-center pt-2 md:hidden">
        <div className="h-1 w-10 rounded-full bg-white/20" />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 md:px-5 md:py-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[11px] font-mono-tech text-slate-400 md:text-xs">
            <span>{preset.jpLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{UI_COPY.stationTag[lang]}</span>
          </div>
          <h2 className="font-display text-lg font-bold text-white truncate md:text-xl">
            {preset.label[lang]}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{UI_COPY.backToShop[lang]}</span>
          <span className="sm:hidden">{UI_COPY.backShort[lang]}</span>
          <X className="h-3.5 w-3.5 text-slate-400" />
        </button>
      </div>

      {/* Body */}
      <div className="ramen-scroll flex-1 overflow-y-auto px-4 py-3.5 space-y-4 md:px-5 md:py-4 md:space-y-5">
        {activeStation === 'projects' && (
          <>
            <div className="grid grid-cols-2 gap-2">
              {PROJECTS.map((proj,index) => {
                const isActive = proj.id === activeProject.id;
                return (
                  <button
                    key={proj.id} aria-pressed={isActive}
                    type="button"
                    onClick={() => {
                      ramenAudio.playNeonClick();
                      onProject(index);
                    }}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'border-cyan-400/60 bg-cyan-500/10 text-white'
                        : 'border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <p className="font-display text-sm font-semibold">{proj.title[lang]}</p>
                    <p className="mt-0.5 font-mono-tech text-[11px] text-slate-400 truncate">
                      {proj.category[lang]} · {proj.year}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="space-y-4 border-t border-white/10 pt-4">
              <div>
                <div className="text-xs font-mono-tech text-cyan-300">
                  {activeProject.jpTitle} · {activeProject.metrics[lang]}
                </div>
                <h3 aria-live="polite" className="mt-1 font-display text-lg font-bold text-white">
                  {activeProject.title[lang]}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {activeProject.summary[lang]}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-400">
                  {UI_COPY.projectsHighlights[lang]}
                </h4>
                <ul className="space-y-2 text-sm text-slate-200">
                  {activeProject.highlights[lang].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-white/10 pt-3">
                <p className="text-xs text-slate-400">
                  {UI_COPY.stackLabel[lang]}: {activeProject.stack.join(' · ')}
                </p>
              </div>
            </div>
          </>
        )}

        {activeStation === 'about' && (
          <div className="space-y-5">
            <div>
              <div className="text-xs font-mono-tech text-amber-300">
                {ABOUT_PROFILE.location[lang]} · {ABOUT_PROFILE.role[lang]}
              </div>
              <h3 className="mt-1 font-display text-2xl font-bold text-white">
                {ABOUT_PROFILE.name[lang]}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                {ABOUT_PROFILE.bio[lang]}
              </p>
            </div>

            {/* Direct Contact */}
            <div className="rounded-lg border border-amber-400/30 bg-amber-500/5 p-3.5">
              <div className="text-xs font-semibold text-amber-300">
                {UI_COPY.contactTitle[lang]}
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <a
                  href={`mailto:${ABOUT_PROFILE.email}`}
                  className="inline-flex min-w-0 items-center gap-2 text-xs font-mono-tech text-slate-200 hover:text-white truncate"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <span className="truncate">{ABOUT_PROFILE.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 rounded-md border border-amber-400/40 bg-amber-500/15 px-2.5 py-1.5 text-xs font-medium text-amber-200 transition-colors hover:bg-amber-500/25 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {emailCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-300" />
                      <span>{UI_COPY.copiedEmail[lang]}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>{UI_COPY.copyEmail[lang]}</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-3 border-t border-white/10 pt-4">
              <h4 className="text-xs font-semibold text-slate-400">
                {UI_COPY.journeyTitle[lang]}
              </h4>
              <div className="space-y-3">
                {ABOUT_PROFILE.journey.map((step) => (
                  <div
                    key={step.period.en}
                    className="rounded-lg border border-white/10 bg-white/[0.02] p-3"
                  >
                    <div className="font-mono-tech text-xs text-amber-300">
                      {step.period[lang]}
                    </div>
                    <div className="mt-0.5 font-display text-sm font-semibold text-white">
                      {step.title[lang]}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {step.detail[lang]}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-4">
              <h4 className="text-xs font-semibold text-slate-400">
                {UI_COPY.skillsTitle[lang]}
              </h4>
              <p className="mt-2 text-sm text-slate-200">
                {ABOUT_PROFILE.skills.join(' · ')}
              </p>
            </div>
          </div>
        )}

        {activeStation === 'articles' && (
          <div className="space-y-4">
            <div className="space-y-2">
              {ARTICLES.map((art) => {
                const isActive = art.id === activeArticle.id;
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => {
                      ramenAudio.playNeonClick();
                      setSelectedArticleId(art.id);
                    }}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'border-rose-400/60 bg-rose-500/10 text-white'
                        : 'border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="text-xs font-mono-tech text-rose-300">
                      {art.tag[lang]} · {art.date[lang]} · {art.readTime[lang]}
                    </div>
                    <div className="mt-0.5 font-display text-sm font-semibold">
                      {art.title[lang]}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="space-y-4 border-t border-white/10 pt-4">
              <h3 className="font-display text-lg font-bold text-white">
                {activeArticle.title[lang]}
              </h3>
              <p className="text-sm leading-relaxed text-slate-300">
                {activeArticle.excerpt[lang]}
              </p>
              {activeArticle.sections.map((sec) => (
                <div key={sec.heading.en} className="space-y-1">
                  <h4 className="font-display text-sm font-semibold text-rose-200">
                    {sec.heading[lang]}
                  </h4>
                  <p className="text-sm leading-relaxed text-slate-300">{sec.body[lang]}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeStation === 'arcade' && (
          <div className="space-y-4">
            <div className="flex items-center gap-1 rounded-lg bg-white/5 p-1">
              <button
                type="button"
                onClick={() => setArcadeTab('play')}
                className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  arcadeTab === 'play'
                    ? 'bg-purple-500 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {UI_COPY.arcadePlayTab[lang]}
              </button>
              <button
                type="button"
                onClick={() => setArcadeTab('info')}
                className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  arcadeTab === 'info'
                    ? 'bg-purple-500 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {UI_COPY.arcadeInfoTab[lang]}
              </button>
            </div>

            {arcadeTab === 'play' ? (
              <PlayableArcade lang={lang} />
            ) : (
              <div className="space-y-3 text-sm text-slate-300">
                <p>{UI_COPY.arcadeInfoBody[lang]}</p>
                <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3 space-y-1.5 text-xs font-mono-tech text-slate-300">
                  {UI_COPY.arcadeSpecs[lang].map((line) => (
                    <div key={line}>{line}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeStation === 'vending' && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">{UI_COPY.vendingIntro[lang]}</p>

            <div className="space-y-2">
              {VENDING_DRINKS.map((drink) => (
                <button
                  key={drink.id}
                  type="button"
                  onClick={() => handleDispense(drink)}
                  className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-3 text-left transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/10 cursor-pointer"
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-sm shrink-0"
                        style={{ backgroundColor: drink.color }}
                      />
                      <span className="font-display text-sm font-semibold text-white truncate">
                        {drink.name[lang]}
                      </span>
                      <span className="font-mono-tech text-[11px] text-slate-400">
                        {drink.jpName}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{drink.flavor[lang]}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono-tech text-sm font-semibold text-emerald-300">
                      {drink.price}
                    </div>
                    <div className="font-mono-tech text-[10px] text-slate-400">
                      {drink.temp} · {drink.caffeine}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            {dispensedDrink && (
              <div className="rounded-lg border border-emerald-400/40 bg-emerald-500/10 p-3.5">
                <div className="text-xs font-mono-tech text-emerald-300">
                  {UI_COPY.vendingDispensed[lang]}
                </div>
                <div className="mt-1 font-display text-base font-bold text-white">
                  {dispensedDrink.name[lang]} ({dispensedDrink.jpName})
                </div>
                <p className="mt-0.5 text-xs text-slate-200">{dispensedDrink.flavor[lang]}</p>
              </div>
            )}
          </div>
        )}

        {activeStation === 'hologram' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono-tech text-sky-300">
              <Sparkles className="h-4 w-4" />
              <span>{UI_COPY.holoBadge[lang]}</span>
            </div>
            <h3 className="font-display text-lg font-bold text-white">
              {UI_COPY.holoTitle[lang]}
            </h3>
            <p className="text-sm leading-relaxed text-slate-300">{UI_COPY.holoDesc[lang]}</p>

            {/* Live Hologram Mode Switcher */}
            <div className="grid grid-cols-3 gap-2">
              {(['cyber', 'miso', 'matrix'] as const).map((modeId) => (
                <button
                  key={modeId}
                  type="button"
                  onClick={() => {
                    ramenAudio.playNeonClick();
                    onChangeHologramMode(modeId);
                  }}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    hologramMode === modeId
                      ? 'border-sky-400 bg-sky-500/20 text-white'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:text-white'
                  }`}
                >
                  {UI_COPY.holoModes[modeId][lang]}
                </button>
              ))}
            </div>

            <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3.5 space-y-2 text-xs text-slate-300">
              <div className="font-semibold text-white">{UI_COPY.holoCompositionTitle[lang]}</div>
              {UI_COPY.holoCompositionLines[lang].map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onSelectStation('projects')}
              className="w-full rounded-lg bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-sky-400 cursor-pointer"
            >
              {UI_COPY.holoCta[lang]}
            </button>
          </div>
        )}

        {activeStation === 'credits' && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">{UI_COPY.creditsIntro[lang]}</p>
            <div className="space-y-3">
              {CREDITS_LIST.map((item) => (
                <div
                  key={item.title.en}
                  className="rounded-lg border border-white/10 bg-white/[0.02] p-3.5"
                >
                  <div className="font-display text-sm font-semibold text-amber-300">
                    {item.title[lang]}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {item.detail[lang]}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
