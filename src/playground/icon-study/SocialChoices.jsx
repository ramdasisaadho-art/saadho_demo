import { parse } from 'yaml';
import site from '/content/site/footer.yaml?raw';
import { Logo } from '#components/Logo.jsx';
import { BrandSign } from '#components/icons/BrandSign.jsx';
import { grounds, socialMarks } from '#studies/icons/socialMarks.js';
import { useDrawing } from './useDrawing.js';
import './social-choices.css';

const { social, quote } = parse(site);

const row = (id) => (
  <span className="social-choices__signs" data-style={id}>
    {social.map(({ key, label }) => id === 'site' ? <BrandSign key={key} name={key} /> : (
      <svg key={key} width="40" height="40" viewBox="0 0 40 40" role="img" aria-label={label}>
        {grounds[id].path && <path d={grounds[id].path} fill="var(--surround)" />}
        {grounds[id].light && <path d={grounds[id].light} fill="var(--study-gold)" />}
        <g transform={id === 'ink' ? 'translate(5 5) scale(.94)' : 'translate(8 8) scale(.75)'}>
          <path d={socialMarks[key].ink} fillRule="evenodd" fill="currentColor" />
          <path d={socialMarks[key].edge} fill="var(--study-gold)" />
        </g>
      </svg>
    ))}
  </span>
);

export function SocialChoices() {
  const [selected, choose] = useDrawing('style', grounds, 'circle');
  return (
    <div className="social-choices">
      <section aria-label="Footer icon styles">
        {Object.entries(grounds).map(([id, { name }]) => (
          <button key={id} className="social-choices__row t-body-s" aria-label={name} aria-pressed={id === selected} onClick={() => choose(id)}>
            {name}{row(id)}
          </button>
        ))}
      </section>
      <section className="social-choices__preview" aria-label="Footer preview">
        <Logo />
        <p className="t-statement-s">{quote}</p>
        {row(selected)}
      </section>
    </div>
  );
}
