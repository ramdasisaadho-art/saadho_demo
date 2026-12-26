import { useEffect, useRef } from 'react';
import { parse } from 'yaml';
import ask from '/content/forms/ask.yaml?raw';
import join from '/content/forms/join.yaml?raw';
import sharedWords from '/content/forms/shared.yaml?raw';
// Here from the start, where a page fetches them: a way is played from the first press
import '#forms/AskPanel.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import '#forms/JoinPanel.jsx';

const { kind: _, ...shared } = parse(sharedWords);
const formOf = (name, file) => {
  const { kind, ...words } = parse(file);
  return { name, kind, words, shared };
};

/** A form's button, pressed (or its sheet closed) when the state asks for it. */
const drawn = (form, label) => function Sheet({ isOpen, go }) {
  const root = useRef(null);
  const isUp = useRef(false);
  useEffect(() => {
    if (isOpen !== isUp.current) (isOpen ? root.current.querySelector('.btn') : document.querySelector('.hp[open] .hp__close'))?.click();
  }, [isOpen]);
  const turned = (up) => {
    isUp.current = up;
    go(up ? 'open' : 'closed');
  };
  return <div ref={root}><FormButton form={form} label={label} onActiveChange={turned} /></div>;
};

export default {
  title: 'A form’s sheet',
  about: 'A form’s sheet, unfolding from its button and folding back into it.',
  group: 'Movement',
  size: 'big',
  uses: { ask: '/satsang', join: '/satsang' },
  tile: { state: 'open', width: 640, height: 480 },
  on: ['paper', 'sand', 'night'],
  states: { closed: { isOpen: false }, open: { isOpen: true } },
  ways: [['closed', 'open'], ['open', 'closed']],
  screen: true,
  versions: { ask: drawn(formOf('ask', ask), 'Ask Gurudev'), join: drawn(formOf('join', join), 'Join the Satsang') },
};
