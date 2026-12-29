import { arrives } from '#components/arrive/arrives.js';
import { MoreLink } from '#components/MoreLink.jsx';
import { isPlainClick } from '#lib/links.js';
import { BesideFacts, BesideTag } from './BesideFacts.jsx';
import './beside-row.css';

/** A role as a line of its place's list. All of it can be pressed: the link, which is the role's address, lies over it. read(key): opens it here */
export const BesideRow = ({ role, words: { card }, read }) => (
  <li className="seva-beside-row" data-row={role.key} ref={arrives}>
    <article className="seva-beside-row__in">
      <h4 className="seva-beside-row__name t-heading" data-name="">{role.title}</h4>
      <p className="seva-beside-row__line t-body">{role.line}</p>
      <BesideFacts role={role} className="seva-beside-row__facts" />
      <p className="seva-beside-row__foot">
        <MoreLink
          className="seva-beside-row__way"
          href={`#${role.key}`}
          label={<span>{card.button}<span className="visually-hidden">: {role.title}</span></span>}
          onClick={(e) => {
            if (!isPlainClick(e)) return;
            e.preventDefault();
            read(role.key);
          }}
        />
        <BesideTag role={role} words={card} />
      </p>
    </article>
  </li>
);
