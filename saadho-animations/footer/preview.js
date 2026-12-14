/* Prototype: the painted footer's other grounds, to compare with the sand. Load it right after the footer.
   ?foot=meadow  grass over the sand, and a moss footer
   ?foot=paper   the painting as painted, on bare paper, with no strokes added */
(function () {
  var ground = new URLSearchParams(location.search).get('foot');
  if (ground !== 'meadow' && ground !== 'paper') return;
  var foot = document.querySelector('.foot'), swap = function (img, from, to) { img.src = img.src.replace(from, to); };
  foot.classList.add('foot--' + ground);
  swap(foot.querySelector('.foot__scene'), 'footer-painting.svg', 'footer-painting-' + ground + '.svg');
  if (ground === 'meadow') swap(foot.querySelector('.foot__logo'), 'saadho-logo.svg', 'saadho-logo-white.svg');
})();
