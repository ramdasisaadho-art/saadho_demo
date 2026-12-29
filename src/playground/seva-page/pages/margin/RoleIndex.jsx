import { useEffectEvent, useEffect, useLayoutEffect, useRef } from 'react';
import { cx } from '#lib/cx.js';
import { comesUp, ms, prefersReducedMotion, token } from '#lib/motion.js';
import { say } from '#lib/talks/tell.js';
import './role-index.css';

/**
 * What there is: each department with its number and, on a wide screen, the names of its roles, which stay beside them as one reads. A clay dot goes along with one from
 * name to name. On a narrow screen it is one line of departments under the header, which slides, and the dot goes along that; at its end stands the how manieth role this is.
 * Every name is a link, so it is its role's address.
 *
 * words:  the page's `roles`;  groups: useDepartments
 * chosen: of many, the department that is told, whose names alone stand here; null: all of them are;  turns: the one that is to come
 * at:     which role one is at, of all that are told, from 0;  all: how many there are of these
 */
export function RoleIndex({ words, groups, chosen, turns, at, all }) {
  const box = useRef(null);
  const line = useRef(null);
  const dot = useRef(null);
  const role = (chosen?.roles ?? groups.flatMap((group) => group.roles))[at];
  const here = chosen ?? groups.find((group) => group.roles.includes(role));
  const isTold = (group) => !chosen || group === chosen;

  const place = useEffectEvent((isStill) => {
    const names = line.current.querySelectorAll('[aria-current]');
    // The names aren't there on a narrow screen: then it is the department's
    const word = [...names].findLast((name) => name.offsetHeight);
    dot.current.classList.toggle('is-lit', Boolean(word));
    if (!word) {
      box.current.scrollTo({ left: 0, top: 0, behavior: 'instant' });
      return;
    }
    const around = line.current.getBoundingClientRect();
    const its = word.getBoundingClientRect();
    // Beside the first line of a long name
    const letters = document.createRange();
    letters.selectNodeContents(word);
    const [first] = letters.getClientRects();
    const wasOut = !dot.current.style.getPropertyValue('--dot-y');
    dot.current.toggleAttribute('data-still', isStill || wasOut);
    dot.current.style.setProperty('--dot-x', `${its.left - around.left}px`);
    dot.current.style.setProperty('--dot-y', `${first.top + first.height / 2 - around.top}px`);
    // Reduced motion: it is out, and lights up at the next one
    if (!isStill && prefersReducedMotion()) comesUp(dot.current);
    // What is read stays in sight, where not all of it fits
    const seen = box.current.getBoundingClientRect();
    const isOut = its.left < seen.left + 24 || its.right > seen.right - 32 || its.top < seen.top + 24 || its.bottom > seen.bottom - 24;
    if (isOut) box.current.scrollTo({ left: its.left - around.left - 24, top: its.top - around.top - seen.height / 2, behavior: isStill || prefersReducedMotion() ? 'instant' : 'smooth' });
  });

  useLayoutEffect(() => place(false), [role?.key, here?.id]);
  useEffect(() => {
    const sizes = new ResizeObserver(() => place(true));
    sizes.observe(box.current);
    return () => sizes.disconnect();
  }, []);

  // Another department's names have come: the departments glide to where they stand now, and the names come up by light
  const tops = useRef(null);
  useLayoutEffect(() => {
    const words = [...line.current.querySelectorAll('[data-department]')];
    const were = tops.current;
    tops.current = words.map((word) => word.offsetTop);
    if (!were || !chosen) return;
    words.forEach((word, i) => {
      const by = (were[i] - tops.current[i]) * token('--motion');
      if (by) word.animate({ transform: [`translateY(${by}px)`, 'none'] }, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') });
    });
    const names = line.current.querySelector(`#index-${chosen.id}`);
    if (names.offsetHeight) comesUp(names);
  }, [chosen]);

  return (
    <nav className="seva-margin-index" aria-label={words.filters.departments} data-turns={turns ? '' : undefined}>
      <div className="seva-margin-index__box no-bar" ref={box}>
        <div className="seva-margin-index__all" ref={line}>
          <ol className="seva-margin-index__departments">
            {groups.map((group) => (
              <li key={group.id}>
                <a className="seva-margin-index__department t-label" data-department href={`#${group.id}`} aria-current={(group === here && 'true') || undefined}>
                  {group.name} <span className="seva-margin-index__count">{group.roles.length}</span>
                </a>
                <ol className={cx('seva-margin-index__names t-body-s', !isTold(group) && 'is-away')} id={`index-${group.id}`}>
                  {group.roles.map((one) => (
                    <li key={one.key}>
                      <a className="seva-margin-index__name" href={`#${one.key}`} aria-current={(one === role && 'location') || undefined}>{one.title}</a>
                    </li>
                  ))}
                </ol>
              </li>
            ))}
          </ol>
          <span className="seva-margin-index__dot" ref={dot} aria-hidden="true" />
        </div>
      </div>
      <p className={cx('seva-margin-index__shown t-body-s', role && 'is-there')} aria-hidden="true">{say(words.list.shown, { n: at + 1 || 1, all })}</p>
    </nav>
  );
}
