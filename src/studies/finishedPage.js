import { findPlace, markPlace, onStudyPage, otherAddress } from './place.js';
import { playgroundOf } from '../playground/tools/places.js';
import { offersStudies, openPanel } from './panelState.js';
import { showPart } from './showPart.js';
import './tool.css';
import './tool-bar.css';

/*
  The way to the tools on the finished pages, where it is on their study pages (Study.jsx): Studies opens
  this page's study page at the same place, with its panel open; Playground, this page in the playground, which leads back
  to a part of it (showPart.js). Only while you work: astro.config.mjs puts this script on every page in `make dev`, so no page knows of it.
*/
if (!onStudyPage() && !window.location.pathname.startsWith('/playground') && offersStudies()) {
  // A page of no sections (one that isn't found) has no study page
  const hasStudy = document.querySelector('#main .page-part');
  const bar = document.createElement('div');
  bar.className = 'study-bar tool';
  bar.innerHTML = `<div class="study-bar__pill tool__glass">
    ${hasStudy ? '<button type="button" class="tool__press study-bar__studies t-meta">Studies</button>' : ''}
    <a class="tool__press t-meta" href="${playgroundOf(window.location.pathname)}">Playground</a>
  </div>`;
  showPart();
  if (hasStudy) {
    findPlace();
    bar.querySelector('button').addEventListener('click', () => {
      openPanel(true);
      const study = otherAddress();
      markPlace(study);
      window.location.assign(study);
    });
  }
  bar.querySelector('a').addEventListener('click', () => hasStudy && markPlace(window.location.href));
  document.body.append(bar);
}
