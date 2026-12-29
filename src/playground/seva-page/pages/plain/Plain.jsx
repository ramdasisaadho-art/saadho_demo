import { Button } from '#components/Button.jsx';
import { FormButton } from '#forms/FormButton.jsx';
import Video from '../../given/Video.jsx';
import './plain.css';

/** Everything the ground holds, bare and in order: to see that it holds. Deleted once the pages are made. */
export default function Plain({ words, roles, applyTo }) {
  const { hero, why, transforms, sadhana, ways, roles: open, closing } = words;
  const departments = [...new Set(roles.map((role) => role.department))];
  return (
    <main className="seva-plain container">
      <section className="seva-plain__part">
        <p className="t-label">{hero.eyebrow}</p>
        <h1 className="t-display">{hero.heading}</h1>
        <p className="t-lede">{hero.line}</p>
        <Button href={hero.button.to}>{hero.button.label}</Button>
      </section>

      <section className="seva-plain__part">
        <h2 className="t-title">{why.heading}</h2>
        <p className="t-body">{why.text}</p>
      </section>

      <section className="seva-plain__part">
        <p className="t-label">{transforms.eyebrow}</p>
        <h2 className="t-title">{transforms.heading}</h2>
        <p className="t-lede">{transforms.intro}</p>
        <ul className="seva-plain__list">
          {transforms.items.map(({ title, text }) => (
            <li key={title}>
              <h3 className="t-heading">{title}</h3>
              <p className="t-body">{text}</p>
            </li>
          ))}
        </ul>
        <p className="t-label">
          {transforms.video.watch}: <a href={transforms.video.href}>{transforms.video.title}</a>
        </p>
        <div className="seva-plain__video">
          <Video />
        </div>
      </section>

      <section className="seva-plain__part">
        <p className="t-label">{sadhana.eyebrow}</p>
        <h2 className="t-title">{sadhana.heading}</h2>
        <p className="t-body">{sadhana.text}</p>
      </section>

      <section className="seva-plain__part">
        <p className="t-label">{ways.eyebrow}</p>
        <h2 className="t-title">{ways.heading}</h2>
        <p className="t-lede">{ways.intro}</p>
        <ul className="seva-plain__list">
          {ways.items.map(({ title, gloss, text, link }) => (
            <li key={title}>
              <h3 className="t-heading">{title}</h3>
              <p className="t-heading-s">{gloss}</p>
              <p className="t-body">
                {text} {link && <a href={link.href}>{link.label}</a>}
              </p>
            </li>
          ))}
        </ul>
        <Button href={ways.button.to}>{ways.button.label}</Button>
      </section>

      <section className="seva-plain__part" id="roles">
        <p className="t-label">{open.eyebrow}</p>
        <h2 className="t-title">{open.heading}</h2>
        <p className="t-lede">{open.intro}</p>
        <p className="t-body-s">
          {open.filters.all} · {open.filters.departments}: {departments.join(' · ')}
        </p>
        <ul className="seva-plain__roles">
          {roles.map((role) => (
            <li key={role.key} className="seva-plain__role">
              <p className="t-label">{role.department}</p>
              <h3 className="t-heading">{role.title}</h3>
              <p className="t-body-s">
                {role.stipend === undefined ? '' : `${role.stipend ? open.card.stipend : open.card.free} · `}
                {role.time} · {open.where[role.where]} · {role.place}
              </p>
              <p className="t-body">{role.line}</p>
              <p className="t-body">{role.intro}</p>
              <h4 className="t-heading-s">{open.detail.role}</h4>
              <ul className="t-body">
                {role.does.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <h4 className="t-heading-s">{open.detail.requirements}</h4>
              <ul className="t-body">
                {role.requirements.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <FormButton form={applyTo(role)} label={open.detail.apply} />
            </li>
          ))}
        </ul>
      </section>

      <section className="seva-plain__part">
        <h2 className="t-title">{closing.heading}</h2>
        <p className="t-body">{closing.line}</p>
        <Button href={closing.button.to}>{closing.button.label}</Button>
      </section>
    </main>
  );
}
