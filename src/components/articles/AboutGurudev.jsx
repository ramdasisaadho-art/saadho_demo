import { arrives } from '#components/arrive/arrives.js';
import { MoreLink } from '#components/MoreLink.jsx';
import { Photo } from '#components/Photo.jsx';
import { cx } from '#lib/cx.js';
import './about-gurudev.css';

/** The circle, in px, as about-gurudev.css has it. */
const CIRCLE = 88;

/**
 * Who Gurudev is, for someone who was sent an article by a friend: his face in a circle, one sentence, and one way on.
 * who: { photo, at, near, href, en, hi }, as lib/articles/articlePages.js gives it;  lang: the article's
 */
export function AboutGurudev({ who: { photo, at: [across, down], near, href, ...says }, lang }) {
  const shape = photo.width / photo.height;
  const words = says[lang];
  return (
    <div className="about-gurudev" ref={arrives} lang={lang} data-yields>
      <div className="about-gurudev__face" style={{ '--across': across, '--down': down, '--near': near, '--shape': shape, '--tint': photo.tint }}>
        <Photo photo={photo} sizes={`${Math.round(CIRCLE * near * shape)}px`} />
      </div>
      <p className={cx('about-gurudev__says t-body', lang === 'hi' && 't-hindi')}>{words.says}</p>
      <MoreLink className="about-gurudev__on" hint={words.hint} label={words.link} href={href} />
    </div>
  );
}
