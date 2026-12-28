import { findPlace, markPlace, onStudyPage, otherAddress } from './place.js';
import { offersStudies, openPanel } from './panelState.js';
import { showPart } from './showPart.js';
import { showWaits } from '../tasks/waits.js';
import { toolWays, WAITS_AT } from './toolWays.js';
import './tool.css';
import './tool-bar.css';

/*
  The way to the tools on the finished pages, where it is on their study pages (Study.jsx): Studies opens
  this page's study page at the same place, with its panel open; Playground, this page in the playground, which leads back
  to a part of it (showPart.js); Board and Tasks, with how many wait to be reviewed at Board. Only while you work: astro.config.mjs puts this script on every page in `make dev`, so no page knows of it.
*/
if (!onStudyPage() && !/^\/(playground|tasks|board)(\/|$)/.test(window.location.pathname) && offersStudies()) {
  // A page of no sections (one that isn't found) has no study page
  const hasStudy = document.querySelector('#main .page-part');
  const bar = document.createElement('div');
  bar.className = 'study-bar tool';
  bar.innerHTML = `<div class="study-bar__pill tool__glass">
    ${hasStudy ? '<button type="button" class="tool__press study-bar__studies t-meta">Studies</button>' : ''}
    ${toolWays(window.location.pathname).map(({ key, name, href }) => `<a class="tool__press t-meta${key === WAITS_AT ? ' study-bar__waits' : ''}" href="${href}">${name}</a>`).join('')}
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
  bar.addEventListener('click', (e) => hasStudy && e.target.closest('a') && markPlace(window.location.href));
  showWaits(bar.querySelector('.study-bar__waits'));
  document.body.append(bar);
}
