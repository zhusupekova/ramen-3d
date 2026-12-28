export type RamenBrothId = 'shoyu' | 'miso' | 'spicy';
export type RamenToppingId = 'egg' | 'chashu' | 'nori';

export interface RamenOrderSelection {
  broth: RamenBrothId;
  toppings: RamenToppingId[];
}

export interface RamenOrderEvent extends RamenOrderSelection {
  token: number;
}

export const RAMEN_BROTHS: {
  id: RamenBrothId;
  name: { en: string; ru: string };
  detail: { en: string; ru: string };
  tint: number;
}[] = [
  {
    id: 'shoyu',
    name: { en: 'Shoyu', ru: 'Сёю' },
    detail: { en: 'Savory soy', ru: 'Насыщенный соевый' },
    tint: 0xffffff,
  },
  {
    id: 'miso',
    name: { en: 'Miso', ru: 'Мисо' },
    detail: { en: 'Toasty and mellow', ru: 'Мягкий, с ореховыми нотами' },
    tint: 0xffd291,
  },
  {
    id: 'spicy',
    name: { en: 'Spicy miso', ru: 'Острое мисо' },
    detail: { en: 'A little heat', ru: 'Согревающая острота' },
    tint: 0xff7960,
  },
];

export const RAMEN_TOPPINGS: {
  id: RamenToppingId;
  name: { en: string; ru: string };
}[] = [
  { id: 'egg', name: { en: 'Soft egg', ru: 'Яйцо' } },
  { id: 'chashu', name: { en: 'Chashu', ru: 'Тясю' } },
  { id: 'nori', name: { en: 'Nori', ru: 'Нори' } },
];
