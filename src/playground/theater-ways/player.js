import { stillOf } from '#components/talks/TalkStill.jsx';
import { timeOf } from '#lib/talks/tell.js';

const safe = (words) => words.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

/**
 * What stands for YouTube's player here: a page of its own in a frame, as theirs is, that begins anew if the frame is ever moved to
 * another place in the document. It is silent: the talk's still, drawn slowly nearer while it plays. Held, it shows as much of its
 * own over the picture as theirs does. A press on it plays and holds, and nothing under it hears of that.
 * It is told { isPlaying, second }, and says 'turn' as it is pressed. Its colours are YouTube's, not the site's.
 */
export const playerOf = (talk) => `<!doctype html><meta charset="utf-8"><style>
html, body { margin: 0; height: 100%; overflow: hidden; background: #000; color: #fff; font: 500 14px/1.3 Roboto, Arial, sans-serif; cursor: pointer; user-select: none }
img { display: block; width: 100%; height: 100%; object-fit: cover; animation: near 30s ease-in-out infinite alternate }
@keyframes near { to { scale: 1.09 } }
.own { position: absolute; inset: 0; display: grid; grid-template-rows: auto 1fr auto auto; gap: 10px; padding: 14px 18px; background: linear-gradient(#000a, #0000 32% 55%, #000b); transition: opacity .25s }
.runs .own { opacity: 0 }
body:not(.runs) img { animation-play-state: paused }
.name { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 16px }
.sign { place-self: center; width: 0; border: solid transparent; border-width: 15px 0 15px 25px; border-left-color: #fff }
.way { height: 3px; background: #fff6 } .way i { display: block; height: 100%; background: #f03 }
.foot { display: flex; justify-content: space-between }
@media (prefers-reduced-motion: reduce) { img { animation: none } }
</style><body class="runs"><img src="${stillOf(talk)}" alt=""><div class="own"><span class="name">${safe(talk.title)}</span><span class="sign"></span><span class="way"><i></i></span><span class="foot"><span class="time"></span><span>More videos</span></span></div>
<script>
addEventListener('message', ({ source, data }) => {
  if (source !== parent || !data.told) return;
  document.body.classList.toggle('runs', data.isPlaying);
  document.querySelector('.way i').style.width = data.second / ${talk.seconds} * 100 + '%';
  document.querySelector('.time').textContent = data.time + ' / ${timeOf(talk.seconds)}';
});
addEventListener('click', () => parent.postMessage('turn', '*'));
</script>`;
