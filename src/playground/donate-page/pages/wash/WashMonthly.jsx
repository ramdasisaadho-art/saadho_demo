import { arrives } from '#components/arrive/arrives.js';
import { Button } from '#components/Button.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Photo } from '#components/Photo.jsx';
import { Quote } from '#components/Quote.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import { picture } from './pictures.js';
import './wash-monthly.css';

export function WashMonthly({ nitya, offer, actionRef }) {
  return (
    <section className="wash-monthly" aria-labelledby="wash-monthly-title">
      <Photo className="wash-monthly__water" photo={picture('seva-sea')} sizes="100vw" />
      <div className="container wash-monthly__pair">
        <div className="wash-monthly__scene" ref={arrives}>
          <Photo className="wash-monthly__photo" photo={picture('receiving', '58% 30%')} sizes="(max-width: 800px) 100vw, 42vw" />
          <Quote className="wash-monthly__quote" quote={nitya.quote.text} name={nitya.quote.name} marks sign="brush" size="m" />
        </div>
        <div className="wash-monthly__text" ref={arrives}>
          <SectionHead className="wash-monthly__head" id="wash-monthly" title={nitya.heading} eyebrow={nitya.eyebrow} intro={nitya.text} />
          <Button ref={actionRef} iconAfter={<ArrowIcon />} aria-haspopup="dialog" onClick={(e) => offer(nitya.button, e)}>{nitya.button.label}</Button>
        </div>
      </div>
    </section>
  );
}
