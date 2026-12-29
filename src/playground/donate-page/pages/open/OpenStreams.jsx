import { arrives } from '#components/arrive/arrives.js';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { OpenButtons } from './OpenButtons.jsx';
import { OpenPhoto, Unscripted } from './OpenPhoto.jsx';
import { STREAMS } from './photos.js';
import './open-streams.css';

/** The two streams, as what opens (layer/OpenLayer.jsx). button: words.bar.button, under what each says;  onGift: OpenButtons */
export const streamsOf = ({ groups }, button, onGift) =>
  groups.map(({ title, items }, i) => ({
    key: `stream-${i}`,
    name: title,
    photo: STREAMS[i],
    gift: button.gift,
    body: (
      <>
        <dl className="dana-open-stream">
          {items.map((item) => (
            <div key={item.title}>
              <dt className="t-heading">{item.title}</dt>
              <dd className="t-body-s">{item.text}</dd>
            </div>
          ))}
        </dl>
        <OpenButtons buttons={[button]} onGift={onGift} />
      </>
    ),
  }));

/** Where an offering flows: two photographs, each of which opens to what it stands for. pages: streamsOf();  places, onOpen: OpenFirst */
export function OpenStreams({ words, pages, places, onOpen }) {
  return (
    <Section id="streams" column={false}>
      <SectionHead id="streams" className="dana-open-streams__head" eyebrow={words.eyebrow} title={words.heading} intro={words.intro} />
      <div className="dana-open-streams">
        {pages.map(({ key, name, photo, body }) => (
          <div key={key} ref={arrives}>
            <OpenPhoto className="dana-open-streams__photo" photo={photo} name={name} large ref={(el) => (places.current[key] = el)} onOpen={(e) => onOpen(key, e)} sizes="(min-width: 861px) 50vw, 100vw" />
            <Unscripted>{body}</Unscripted>
          </div>
        ))}
      </div>
    </Section>
  );
}
