import { useMemo, useState } from 'react';
import { parse } from 'yaml';
import talksWords from '/content/site/talks.yaml?raw';
import { TalksContext } from '#components/talks/TalksContext.js';
import { useMediaQuery } from '#lib/hooks.js';
import { FindsRoom } from '#studies/talks/found/FindsRoom.jsx';
import { FindsStage } from '#studies/talks/found/FindsStage.jsx';
import { FindsPaper } from './FindsPaper.jsx';
import { FindsThread } from './FindsThread.jsx';
import data from './finds.json';
import './found-beyond.css';

const { features, first: _, ...words } = parse(talksWords);
const countOf = Object.fromEntries(Object.values(data.answers).flatMap(({ subjects }) => subjects.map(({ key, count }) => [key, count])));
const context = {
  words,
  // Nothing is kept on this device from here
  features: { ...features, resume: false },
  subject: (key) => ({ key, ...data.subjects[key], count: countOf[key], link: { href: `/study/talks?tag=${key}` } }),
};

/** An answer of the search, from finds.json (make-finds.mjs), as useFound gives it. */
const answerTo = (asked, only) => {
  const { list, total, ...rest } = data.answers[asked];
  const wrap = ({ id, places }) => {
    const { questions, summary } = data.talks[id];
    return {
      id,
      text: { questions, summary },
      places: places.map(({ reads, ...place }) => (reads ? { ...place, ...reads[0], read: async (n = 0) => reads[n] } : place)),
    };
  };
  const some = (only ? list.filter(({ id }) => only.includes(id)) : list).map(wrap);
  return { asked, total: only ? some.length : total, kept: some, ...rest };
};

/** One design with one answer: it asks for more as it would on the page, as far as there is any here. */
const shown = (Finds) =>
  function Shown({ asked, only }) {
    const isWide = useMediaQuery('(min-width: 1024px)');
    const [more, setMore] = useState(0);
    const most = Finds.few(isWide) + more;
    const { kept, ...answer } = useMemo(() => answerTo(asked, only), [asked, only]);
    return (
      <TalksContext.Provider value={context}>
        <div className="found-beyond container">
          <p className="found-beyond__asked t-title-s">“{asked}”</p>
          <Finds
            answer={{ ...answer, list: kept.slice(0, most) }}
            talk={(id) => data.talks[id]}
            most={most}
            showMore={(next) => setMore(next - Finds.few(isWide))}
            within={null}
          />
        </div>
      </TalksContext.Provider>
    );
  };

export default {
  part: ['talks/found'],
  tab: 'In more room',
  names: {
    room: 'Lights go down, video comes near',
    stage: 'List left, one talk right',
    paper: 'On a sheet under the video',
    thread: 'Finds large, beside the video',
  },
  notes: {
    room: 'A calm wall of videos, with the words that were found on each. Press one: everything round it goes dark and it comes near.',
    stage: 'What was found is a list at the left, one talk is large at the right. You can go through many without losing the list; on a phone there is only the list.',
    paper: 'Under each video hangs a slip of paper with the words that were found. Press it and it grows into a sheet, with every place in the talk.',
    thread: 'The words that were found are larger than the title: you read why it was found first, and what it is second. Only what is below moves as it opens.',
  },
  tile: { width: 1130, height: 660 },
  uses: { room: '/study/talks?found=room', stage: '/study/talks?found=stage' },
  on: ['paper'],
  states: {
    bakti: { asked: 'bakti' },
    anger: { asked: 'anger' },
    fear: { asked: 'fear' },
    'क्रोध': { asked: 'क्रोध' },
    'who am i': { asked: 'who am i' },
    camel: { asked: 'camel' },
    'one talk': { asked: 'anger', only: ['why-doesnt-my-anger-settle'] },
  },
  wide: 'page',
  screen: true,
  versions: { paper: shown(FindsPaper), thread: shown(FindsThread), stage: shown(FindsStage), room: shown(FindsRoom) },
};
