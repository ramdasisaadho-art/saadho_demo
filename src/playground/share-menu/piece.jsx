import { useEffect, useRef, useState } from 'react';
import { parse } from 'yaml';
import talks from '/content/site/talks.yaml?raw';
import SharePanel from '#components/talks/SharePanel.jsx';
import { TalksContext } from '#components/talks/TalksContext.js';
import { TalkTool } from '#components/talks/TalkTool.jsx';

const words = parse(talks);
const context = { words, features: words.features };
const talk = { id: 'authenticity-leads-to-bliss', title: 'Authenticity leads to bliss' };

/** The button, opened or closed when the state asks for it. second: where the film is */
function Share({ isOpen, second, go }) {
  const root = useRef(null);
  const [button, setButton] = useState(null);
  useEffect(() => {
    if (isOpen) setButton(root.current.querySelector('.talk-tool'));
    else root.current.querySelector('.share-panel.is-open .share-panel__close')?.click();
  }, [isOpen]);
  return (
    <TalksContext.Provider value={context}>
      <div ref={root}>
        <TalkTool icon="share" onClick={() => go('open')}>{words.sharing.share}</TalkTool>
        {button && <SharePanel talk={talk} button={button} second={second} onEnd={() => { setButton(null); go('closed'); }} />}
      </div>
    </TalksContext.Provider>
  );
}

export default {
  title: 'Share menu',
  about: 'Where to share a talk: the button, opened. With no share sheet of the phone’s own.',
  group: 'Sharing',
  uses: '/talks/the-mask-has-become-your-identity',
  tile: { state: 'open', width: 420, height: 540, from: 240 },
  on: ['paper', 'sand'],
  states: { closed: { isOpen: false }, open: { isOpen: true }, 'open, further on': { isOpen: true, second: 754 } },
  ways: [['closed', 'open'], ['open', 'closed']],
  screen: true,
  draw: Share,
};
