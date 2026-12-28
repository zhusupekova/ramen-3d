import { ArrowUpRight, Soup } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FC } from 'react';
import type { Language } from '../data/portfolioData';

interface OpeningExperienceProps {
  lang: Language;
  onChangeLanguage: (lang: Language) => void;
  onStart: () => void;
}

export const OpeningExperience: FC<OpeningExperienceProps> = ({
  lang,
  onChangeLanguage,
  onStart,
}) => {
  const [leaving, setLeaving] = useState(false);
  const startTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(startTimer.current), []);

  const handleStart = () => {
    if (leaving) return;
    setLeaving(true);
    const delay = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 520;
    startTimer.current = window.setTimeout(onStart, delay);
  };

  return (
  <section className={`opening-experience${leaving ? ' is-exiting' : ''}`} aria-label={lang === 'ru' ? 'Добро пожаловать' : 'Welcome'}>
    <header className="opening-header">
      <div className="opening-signature">
        <span className="opening-seal" aria-hidden="true">
          <Soup size={20} />
        </span>
        <span>SEZIM'S RAMEN</span>
      </div>
      <div className="mast-actions">
        <div className="languages" aria-label={lang === 'ru' ? 'Язык' : 'Language'}>
          {(['ru', 'en'] as const).map((code) => (
            <button
              key={code}
              type="button"
              aria-pressed={lang === code}
              onClick={() => onChangeLanguage(code)}
            >
              {code}
            </button>
          ))}
        </div>
      </div>
    </header>

    <div className="opening-copy">
      <h1 className="opening-title">
        {lang === 'ru' ? (
          <>
            Рамен
            <br />
            Сезим
          </>
        ) : (
          <>
            Sezim's
            <br />
            Ramen
          </>
        )}
      </h1>
      <p className="opening-description">
        {lang === 'ru'
          ? 'Портфолио, в которое можно войти. Исследуйте мир и закажите свою чашу.'
          : 'A portfolio you can step inside. Explore the shop, then build a bowl.'}
      </p>
      <button type="button" className="opening-start" onClick={handleStart} disabled={leaving}>
        <span>{lang === 'ru' ? 'НАЧАТЬ' : 'START'}</span>
        <ArrowUpRight size={18} aria-hidden="true" />
      </button>
      <p className="opening-caption">
        {lang === 'ru' ? 'ИНТЕРАКТИВНОЕ 3D-ПОРТФОЛИО' : 'AN INTERACTIVE 3D PORTFOLIO'}
        <span aria-hidden="true"> · </span>
        RU / EN
      </p>
    </div>

    <div className="opening-side-note" aria-hidden="true">
      ラーメン
    </div>
  </section>
    );
};
