import { Check, Soup, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FC, FormEvent } from 'react';
import type { Language } from '../data/portfolioData';
import {
  RAMEN_BROTHS,
  RAMEN_TOPPINGS,
  type RamenOrderSelection,
  type RamenToppingId,
} from '../data/ramenOrderData';

interface RamenOrderPanelProps {
  lang: Language;
  onClose: () => void;
  onPlaceOrder: (order: RamenOrderSelection) => void;
}

export const RamenOrderPanel: FC<RamenOrderPanelProps> = ({
  lang,
  onClose,
  onPlaceOrder,
}) => {
  const panelRef = useRef<HTMLElement>(null);
  const [broth, setBroth] = useState<RamenOrderSelection['broth']>('shoyu');
  const [toppings, setToppings] = useState<RamenToppingId[]>(['egg', 'chashu', 'nori']);
  const [submitted, setSubmitted] = useState<RamenOrderSelection | null>(null);
  const ru = lang === 'ru';

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.querySelector<HTMLButtonElement>('.broth-option')?.focus();
    return () => {
      if (previous?.isConnected) previous.focus();
    };
  }, []);

  const toggleTopping = (topping: RamenToppingId) => {
    setToppings((selected) =>
      selected.includes(topping)
        ? selected.filter((item) => item !== topping)
        : [...selected, topping],
    );
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const order = { broth, toppings };
    onPlaceOrder(order);
    setSubmitted(order);
  };

  return (
    <aside ref={panelRef} className="ramen-order-panel" aria-label={ru ? 'Заказ рамена' : 'Ramen order'}>
      <div className="order-panel-header">
        <div>
          <p className="order-kicker">{ru ? 'ОКНО КУХНИ · ДЕМО-ЗАКАЗ' : 'KITCHEN WINDOW · DEMO ORDER'}</p>
          <h2>{ru ? 'Соберите свою чашу' : 'Build your bowl'}</h2>
        </div>
        <button
          type="button"
          className="order-close"
          aria-label={ru ? 'Закрыть заказ' : 'Close order'}
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </div>

      {submitted ? (
        <div className="order-confirmation" role="status" aria-live="polite">
          <span className="order-confirmation-mark" aria-hidden="true">
            <Check size={23} />
          </span>
          <h3>{ru ? 'Заказ передан на кухню' : 'Order sent to the kitchen'}</h3>
          <p>
            {ru
              ? 'Сезим готовит выбранный рамен. Посмотрите на чашу у стойки.'
              : "Sezim is preparing your ramen. Take a look at the bowl at the counter."}
          </p>
          <button type="button" className="order-another" onClick={() => setSubmitted(null)}>
            {ru ? 'СОБРАТЬ ЕЩЁ ОДНУ ЧАШУ' : 'BUILD ANOTHER BOWL'}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="order-form">
          <p className="order-intro">
            {ru
              ? 'Выберите бульон и добавки — они появятся в 3D-чаше.'
              : 'Choose a broth and toppings; they will appear in the 3D bowl.'}
          </p>

          <fieldset className="order-fieldset">
            <legend>{ru ? 'БУЛЬОН' : 'BROTH'}</legend>
            <div className="broth-options">
              {RAMEN_BROTHS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className="broth-option"
                  aria-pressed={broth === option.id}
                  onClick={() => setBroth(option.id)}
                >
                  <span className="broth-swatch" style={{ backgroundColor: `#${option.tint.toString(16)}` }} />
                  <span>
                    <strong>{option.name[lang]}</strong>
                    <small>{option.detail[lang]}</small>
                  </span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="order-fieldset">
            <legend>{ru ? 'ДОБАВКИ' : 'TOPPINGS'}</legend>
            <div className="topping-options">
              {RAMEN_TOPPINGS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="topping-option"
                  aria-pressed={toppings.includes(item.id)}
                  onClick={() => toggleTopping(item.id)}
                >
                  <span className="topping-check" aria-hidden="true">
                    {toppings.includes(item.id) && <Check size={12} />}
                  </span>
                  {item.name[lang]}
                </button>
              ))}
            </div>
          </fieldset>

          <button type="submit" className="order-submit">
            <Soup size={17} aria-hidden="true" />
            {ru ? 'ПЕРЕДАТЬ НА КУХНЮ' : 'SEND TO THE KITCHEN'}
          </button>
          <p className="order-footnote">
            {ru ? 'Интерактивный заказ · без оплаты и доставки' : 'Interactive order · no payment or delivery'}
          </p>
        </form>
      )}
    </aside>
  );
};
