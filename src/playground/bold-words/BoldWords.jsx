import { useLayoutEffect } from 'react';
import '#components/articles/article-text.css';
import { BrushedWords } from '#components/brushed/BrushedWords.jsx';
import { cx } from '#lib/cx.js';
import './bold-words.css';

/* From “Profound Life Lessons I learnt from the Ocean”, with its two bold sentences, and from “चंचल मन को स्थिर कैसे करें?”, whose sentence
   in the middle was made bold for this: no Hindi article has one in its text yet */
const SAID = {
  en: (how) => (
    <>
      Waves rise and subside on their own, and though we can give many technical reasons for it, on the whole the waves continue to arise and
      crash. You cannot do anything about it. <Bold {...how}>You can either surf the wave or go under, but you cannot stop the waves.</Bold> They
      just come – it is a great law of the ocean to create waves, it is also a part of the never ending movement of life. So, don’t fight with
      the waves, don’t struggle, and don’t wish for the waves to end. Just surf, float and witness the rising and subsiding – all is happening
      on its own. You have nothing to do with it. Waves come, make huge noise, create countless bubbles and then, it crashes – disappears (as a
      wave but remains as water). <Bold {...how}>Wave– read as thought, water – read as life.</Bold>
    </>
  ),
  hi: (how) => (
    <>
      मन उपद्रव मचाता रहेगा, जो उसका स्वभाव है। कहने का भाव यह है कि <Bold {...how}>मन रूपी बंदर के गले में रस्सी है, और वह रस्सी आपके हाथ में है।</Bold>{' '}
      तो जहाँ-जहाँ वह बंदर जाएगा, उसके पीछे-पीछे आपको भी भागना पड़ेगा। तो क्यों न आप उस बंदर को एक जगह खड़ा रहना सिखाएँ, जिससे कि न उसे भागना पड़े और
      न ही आपको। और आप किसी पेड़ की छाँव में शांति से बैठकर शीतल पवन का आनंद ले पाओगे और अपनी साधना में लीन हो पाओगे।
    </>
  ),
};

const Bold = ({ brush, laid, children }) => (
  <strong>{brush ? <BrushedWords kind={brush} laid={laid}>{children}</BrushedWords> : children}</strong>
);

/**
 * A paragraph of an article as its page has it, and how what is bold in it is shown.
 * brush: one of BrushMarks' kinds; left out, it is bold;  laid: false: the brush hasn't come yet
 */
export function BoldWords({ brush, lang = 'en', laid }) {
  // In the colours of the articles' pages (content/pages/articles.mdx), unless the address asks for others
  useLayoutEffect(() => {
    document.documentElement.dataset.theme ??= 'dusk';
  }, []);
  return (
    <div className="bold-words">
      <div className={cx('article-text t-body', lang === 'hi' && 't-hindi')} lang={lang}>
        <p>{SAID[lang]({ brush, laid })}</p>
      </div>
    </div>
  );
}
