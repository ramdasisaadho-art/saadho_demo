import { cx } from '#lib/cx.js';
import { SaveTalk } from '../SaveTalk.jsx';
import { TalkTool } from '../TalkTool.jsx';
import { useTalksContext } from '../TalksContext.js';
import './talk-tools.css';

/**
 * What one can do with a talk, or an article: Save and Share, those of them that are switched on.
 * talk;  share(button): opens the ways to share it;  nearShare(): someone may be about to
 * bare: the signs alone, their words read aloud; "narrow": only on a narrow phone
 * Saves: what puts it by; an article is kept with the articles (components/articles/ArticleTools.jsx)
 */
export function TalkTools({ talk, share, nearShare, bare = false, Saves = SaveTalk, className }) {
  const { words, features } = useTalksContext();
  return (
    <div className={cx('talk-tools t-meta', className)}>
      {features.save && <Saves talk={talk} bare={bare} />}
      {features.share && (
        <TalkTool icon="share" bare={bare} aria-label={bare ? words.sharing.share : undefined} aria-expanded={false} onPointerEnter={nearShare} onFocus={nearShare} onClick={(e) => share(e.currentTarget)}>
          {bare !== true && words.sharing.share}
        </TalkTool>
      )}
    </div>
  );
}
