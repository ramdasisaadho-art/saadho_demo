import { CAUSE_PHOTOS, SCENE_PHOTOS } from './photos.js';

/*
  The photographs one goes by, in their order, and what each says. All words are the page's own (given/words.js).

    key      its own
    gift     what the giving turns to as one looks at it: { cause, monthly }, as a button of the page has it
    photo    photos.js
    on       'wide' | 'narrow': only there (on a phone the first photograph is behind the page's name, and the next shows the meal itself)
    isLong   it says much: on a phone its photograph is over its words, and melts into the dark they stand on
    label, title, text, facts, quote, items [{ title, text }]
    button   { label, gift }: seen where the giving is fixed on something else
    more     { label, to }: leads away
*/
export function scenesOf({ hero, streams, winter, nitya, prayer }) {
  const slide = (key) => hero.slides.find((one) => one.key === key);
  const give = ({ buttons }) => ({ button: buttons[0], gift: buttons[0].gift });
  const meal = { ...give(slide('annadanam')), title: slide('annadanam').title, text: slide('annadanam').line };
  const [teachings, ashram] = streams.groups;
  return [
    { key: 'annadanam', on: 'wide', photo: CAUSE_PHOTOS.annadanam, ...meal },
    { key: 'meal', on: 'narrow', photo: SCENE_PHOTOS.meal, ...meal, isLong: true },
    ...(winter
      ? [
          { key: 'winter', ...give(slide('winter')), photo: CAUSE_PHOTOS.winter, label: winter.facts[0], title: slide('winter').title, text: `${slide('winter').line} ${slide('winter').last}.` },
          { key: 'packet', ...give(winter), photo: SCENE_PHOTOS.packet, label: winter.pill, title: winter.heading, text: winter.text, isLong: true, facts: winter.facts.slice(1), more: winter.buttons[1] },
        ]
      : []),
    { key: 'ashram', ...give(slide('ashram')), photo: CAUSE_PHOTOS.ashram, label: ashram.title, title: slide('ashram').title, text: slide('ashram').lineOr },
    { key: 'teachings', button: prayer.button, gift: prayer.button.gift, photo: CAUSE_PHOTOS.general, label: streams.eyebrow, title: teachings.title, items: teachings.items },
    { key: 'monthly', button: nitya.button, gift: nitya.button.gift, photo: SCENE_PHOTOS.monthly, label: nitya.eyebrow, title: nitya.heading, quote: nitya.quote, text: nitya.text },
  ];
}
