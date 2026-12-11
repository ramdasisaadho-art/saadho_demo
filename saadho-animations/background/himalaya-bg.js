/*!
 * Himalaya background: a quiet, layered mountain backdrop that drifts as the page scrolls
 * and turns to dusk as the footer arrives, so the page ends on the footer as the nearest range.
 * Saadho. Vanilla JS, no dependencies.
 *
 * Drop-in:   <script src="himalaya-bg.js" defer></script>
 *            Mounts itself behind the page and finds the footer: an element with
 *            data-hbg-footer, otherwise the last <footer> on the page.
 *
 * Manual:    <script src="himalaya-bg.js" data-manual defer></script>
 *            const bg = HimalayaBg.mount(document.body, { intensity: 0.6 });
 *            bg.setIntensity(1);  bg.refresh();  bg.destroy();
 *
 * Options:   intensity    0 to 2     scroll movement (default .6 = subtle, 0 = still)
 *            footer       selector, element or false   (default: [data-hbg-footer] or last <footer>)
 *            footerColor  '#2D221C'  only if the footer's background can't be read from CSS
 *            veil         0 to 1     mid-page softening of the scene for reading (default .35)
 *            smooth       0 to 1     how quickly the scene catches up with the scroll (default .12)
 *            seed         integer    varies the small ridge and cloud details (default 7)
 *
 * Page needs: keep the page colour on <html>/<body> (the scene sits at z-index -1), and leave
 * about max(70px, 10vw) of space above the footer: its ridge edge is drawn there.
 * With prefers-reduced-motion (or intensity 0) nothing moves; the dusk colour change still follows the scroll.
 */
(function () {
  'use strict';

  var VW = 1600, VH = 900;           // artwork coordinate space (16:9)
  var uidCounter = 0;

  /* ----------------------------------------------------------------- palettes */
  // Day is the resting look. Dusk is the same geometry in evening light; it fades in as the
  // footer approaches so the page ends on a dark foreground range (the footer itself).
  var DAY = {
    snow: '#FFFDF8', snowCap: '#FFFEFA', snowShade: '#DFE2E1', rockStreak: '#DCDCD7', rock: '#E7E5E0', rockLow: '#EFEBE3',
    haze: '#F0ECE4', hazeLow: '#F6F1E7', mist: '#FAF1DF',
    ridgeMid: '#DADDD8', ridgeMid2: '#E2E3DC', ridgeMidL: '#DFE0DA', ridgeMidL2: '#EBE9E0',
    ridgeNear: '#D3D8D4', ridgeNear2: '#DDDFD8', ridgeNearL: '#D8DBD4', ridgeNearL2: '#E6E5DC',
    cloudLight: '#FDF9F1', cloudShade: '#F5E9D6', cloudWarm: '#F7EAD5', cloudSky: '#FAF0E1', wisp: '#FFFBF3'
  };
  var DUSK = {
    snow: '#F8E0CF', snowCap: '#FBE4D4', snowShade: '#CDB9B9', rockStreak: '#C9B3AD', rock: '#D2BEB3', rockLow: '#DBC4B5',
    haze: '#D9C0B2', hazeLow: '#E2C7B4', mist: '#E9CDB6',
    ridgeMid: '#AB988E', ridgeMid2: '#BAA599', ridgeMidL: '#B6A297', ridgeMidL2: '#CFB5A4',
    ridgeNear: '#87736A', ridgeNear2: '#A08A7E', ridgeNearL: '#907B71', ridgeNearL2: '#B39A8B',
    cloudLight: '#F3D8C4', cloudShade: '#DFBEA8', cloudWarm: '#ECCFBA', cloudSky: '#F1D9C7', wisp: '#F6DFCD'
  };
  var SKY = { top: '#FAF5EC', mid: '#FAF2E3', low: '#FAF0DD', mist: '#FAF1DF' };
  var FOOTER_FALLBACK = '#2D221C';

  /* --------------------------------------------------------- seeded randomness */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function makeNoise(rand) {
    var n = 512, v = new Float32Array(n);
    for (var i = 0; i < n; i++) v[i] = rand() * 2 - 1;
    return function (x) {
      var i0 = Math.floor(x), f = x - i0, u = f * f * (3 - 2 * f);
      var a = v[((i0 % n) + n) % n], b = v[(((i0 + 1) % n) + n) % n];
      return a + (b - a) * u;
    };
  }
  function fbm(noise, x, oct, gain) {
    var s = 0, amp = 1, f = 1, t = 0;
    for (var o = 0; o < oct; o++) { s += amp * noise(x * f + o * 31.7); t += amp; amp *= gain; f *= 2.07; }
    return s / t;
  }

  /* ------------------------------------------------------------ geometry utils */
  var f1 = function (n) { return Math.round(n * 10) / 10; };
  function pts2d(pts) {
    var s = '';
    for (var i = 0; i < pts.length; i++) s += (i ? 'L' : 'M') + f1(pts[i][0]) + ',' + f1(pts[i][1]);
    return s;
  }
  function closedDown(pts, bottom) {
    var b = bottom == null ? VH + 400 : bottom;
    return 'M' + f1(pts[0][0]) + ',' + b + 'L' + pts2d(pts).slice(1) + 'L' + f1(pts[pts.length - 1][0]) + ',' + b + 'Z';
  }

  // A mountain silhouette: the lowest envelope of concave "cones", roughened with fractal noise.
  function ridge(o) {
    var pts = [], step = o.step || 3;
    for (var x = -160; x <= VW + 160; x += step) {
      var y = Infinity, near = Infinity;
      for (var i = 0; i < o.peaks.length; i++) {
        var p = o.peaks[i], d = x - p.x, ad = Math.abs(d), s = d < 0 ? p.l : p.r, k = p.k || 900;
        var py = p.y + s * ad / (1 + ad / k);
        if (py < y) y = py;
        if (ad < near) near = ad;
      }
      var damp = o.calm ? Math.min(1, 0.2 + near / o.calm) : 1;
      y += o.amp * damp * fbm(o.noise, x * o.freq, o.oct || 5, o.gain || 0.5);
      pts.push([x, y]);
    }
    return pts;
  }
  function apexIndex(pts, x, win) {
    var best = -1, by = Infinity;
    for (var i = 0; i < pts.length; i++) {
      if (Math.abs(pts[i][0] - x) <= win && pts[i][1] < by) { by = pts[i][1]; best = i; }
    }
    return best;
  }
  // A facet hanging off a spur line: one crisp edge (the spur) and one soft swelling edge.
  // side -1 puts the facet left of the spur, +1 right of it. Used for rock shade and snow runnels.
  function facet(x, y, len, lean, w0, side, rand, noise) {
    var spur = [], edge = [], n = Math.max(5, Math.round(len / 4)), cx = x, cy = y, ph = rand() * 100;
    for (var i = 0; i <= n; i++) {
      var t = i / n, w = w0 * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.75)), 0.9) * (0.75 + 0.25 * noise(ph + i * 0.6));
      spur.push([cx, cy]); edge.push([cx + side * w, cy + w * 0.25]);
      cy += len / n;
      cx += lean * (len / n) + noise(ph + i * 0.35) * 1.3;
    }
    return pts2d(spur.concat(edge.reverse())) + 'Z';
  }

  /* --------------------------------------------------------------- the layers */
  function snowRange(C, u, rand, noise, noise2, seed0) {
    var P = [
      { x: 1129, y: 407, l: .50, r: .46, face: 165, spanL: 250, spanR: 230, lean: .16, major: 1 },
      { x: 1380, y: 452, l: .44, r: .40, face: 120, spanL: 140, spanR: 170, lean: .10, major: 1 },
      { x: 1572, y: 496, l: .42, r: .32, face: 80, spanL: 110, spanR: 90, lean: .08 },
      { x: 992, y: 466, l: .50, r: .60, face: 70, spanL: 120, spanR: 40, lean: .20 },
      { x: 675, y: 492, l: .47, r: .44, face: 120, spanL: 170, spanR: 175, lean: .14, major: 1 },
      { x: 852, y: 528, l: .55, r: .50, face: 50, spanL: 70, spanR: 50, lean: .12 },
      { x: 412, y: 530, l: .45, r: .42, face: 95, spanL: 150, spanR: 160, lean: .12, major: 1 },
      { x: 210, y: 560, l: .40, r: .42, face: 60, spanL: 110, spanR: 110, lean: .10 },
      { x: 12, y: 578, l: .30, r: .36, face: 40, spanL: 80, spanR: 90, lean: .10 }
    ];
    var sil = ridge({ peaks: P, noise: noise, amp: 11, freq: 0.0105, oct: 6, gain: 0.56, calm: 55 });
    var silD = closedDown(sil), out = [];
    out.push('<defs>' +
      // body: snow along the high crests, pale rock lower down, dissolving into mist
      '<linearGradient id="' + u + 'rg" gradientUnits="userSpaceOnUse" x1="0" y1="400" x2="0" y2="900">' +
      '<stop offset="0" stop-color="' + C.snow + '"/><stop offset=".16" stop-color="' + C.snow + '"/>' +
      '<stop offset=".38" stop-color="' + C.rock + '"/><stop offset=".62" stop-color="' + C.rockLow + '"/>' +
      '<stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      // the mist the range stands in: everything below the crests fades into it
      '<linearGradient id="' + u + 'mi" gradientUnits="userSpaceOnUse" x1="0" y1="520" x2="0" y2="730">' +
      '<stop offset="0" stop-color="' + C.mist + '" stop-opacity="0"/><stop offset=".5" stop-color="' + C.mist + '" stop-opacity=".6"/>' +
      '<stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'hz" gradientUnits="userSpaceOnUse" x1="0" y1="585" x2="0" y2="760">' +
      '<stop offset="0" stop-color="' + C.haze + '"/><stop offset=".55" stop-color="' + C.hazeLow + '"/>' +
      '<stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '<clipPath id="' + u + 'sil"><path d="' + silD + '"/></clipPath>' +
      '</defs>');
    out.push('<path d="' + silD + '" fill="url(#' + u + 'rg)"/>');

    // Light comes from the upper right: every peak gets a softly shaded left face, cut by a jagged spine.
    var shades = '';
    for (var i = 0; i < P.length; i++) {
      var p = P[i], ai = apexIndex(sil, p.x, 18);
      if (ai < 0) continue;
      var A = sil[ai], spine = [[A[0], A[1]]], x = A[0], y = A[1];
      while (y < A[1] + p.face) {
        y += 4;
        x += p.lean * 4 + noise2(y * 0.045 + i * 13) * 3.2 + (rand() - 0.5) * 1.8;
        spine.push([x, y]);
      }
      var left = [], maxY = A[1], j = ai;
      while (j > 0 && sil[j][0] > A[0] - p.spanL) {
        j--;
        if (sil[j][1] > maxY) maxY = sil[j][1];
        if (sil[j][1] < maxY - 7) break;
        left.push(sil[j]);
      }
      if (left.length < 3) continue;
      var E = left[left.length - 1], S = spine[spine.length - 1], bottom = [];
      for (var k = 1; k < 8; k++) {
        var t = k / 8;
        bottom.push([E[0] + (S[0] - E[0]) * t + noise(k * .7 + i) * 6, E[1] + (S[1] - E[1]) * t + 6 + noise2(k + i * 3) * 8]);
      }
      var gid = u + 'sh' + i, depth = Math.max(p.face, E[1] - A[1]) * 1.15;
      out.push('<linearGradient id="' + gid + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + f1(A[1]) + '" x2="0" y2="' + f1(A[1] + depth) + '">' +
        '<stop offset="0" stop-color="' + C.snowShade + '" stop-opacity=".75"/>' +
        '<stop offset=".55" stop-color="' + C.snowShade + '" stop-opacity=".4"/>' +
        '<stop offset="1" stop-color="' + C.snowShade + '" stop-opacity="0"/></linearGradient>');
      shades += '<path d="' + pts2d([A].concat(left, bottom, spine.slice().reverse())) + 'Z" fill="url(#' + gid + ')"/>';
    }

    // Snow the way it really lies: streaks running down from the crests along spurs and gullies.
    // On the bright faces, rock ribs show through near the top; on the shaded faces, lit snow spurs
    // catch the light. Streaks thin out with depth and the mist swallows the rest.
    var sr = rng(seed0 * 31 + 5), snowSt = '', rockSt = '';
    for (var q = 0; q < P.length; q++) {
      var pk = P[q], qi = apexIndex(sil, pk.x, 18);
      if (qi < 0) continue;
      var top = sil[qi], reach = pk.face * 1.25, count = pk.major ? 40 : 14;
      for (var c = 0; c < count; c++) {
        var side = sr() < 0.55 ? 1 : -1, span = side > 0 ? pk.spanR : pk.spanL;
        var x0 = top[0] + side * (4 + Math.pow(sr(), 0.85) * span * 0.85);
        var idx = Math.round((x0 + 160) / 3);
        if (idx < 4 || idx >= sil.length - 4) continue;
        // follow the slope the streak actually sits on, so neighbouring faces never cross-hatch
        var fall = sil[idx + 4][1] - sil[idx - 4][1];
        if (Math.abs(fall) < 3) continue;
        var dir = fall > 0 ? 1 : -1;
        var y0 = sil[idx][1] + 1 + sr() * Math.min(30, reach * 0.3), rel = (y0 - top[1]) / reach;
        if (rel > 1) continue;
        var len = (12 + sr() * 50) * (pk.major ? 1 : 0.6) * (1 - rel * 0.5);
        var lean = dir * (0.55 + sr() * 0.45), w = 1.5 + sr() * (pk.major ? 5 : 3);
        // stop short of the saddle below, where the neighbouring face's streaks come in the other way
        var sd = idx;
        while (sd + dir > 0 && sd + dir < sil.length && sil[sd + dir][1] >= sil[sd][1] - 1) sd += dir;
        len = Math.min(len, 0.6 * Math.abs(sil[sd][0] - x0) / Math.abs(lean));
        if (len < 8) continue;
        if (sr() < (dir > 0 ? 0.7 - rel * 0.5 : 0.2)) rockSt += '<path d="' + facet(x0, y0, len, lean, w, -1, sr, noise) + '"/>';
        else snowSt += '<path d="' + facet(x0, y0, len, lean, w, 1, sr, noise2) + '"/>';
      }
    }
    out.push('<g clip-path="url(#' + u + 'sil)"><g>' + shades + '</g>' +
      '<g fill="' + C.rockStreak + '" opacity=".55">' + rockSt + '</g>' +
      '<g fill="' + C.snowCap + '" opacity=".7">' + snowSt + '</g>' +
      '<rect x="-200" y="520" width="2000" height="520" fill="url(#' + u + 'mi)"/></g>');

    // pale haze ridges in front of the range
    var haze = ridge({
      peaks: [{ x: 70, y: 600, l: .2, r: .28 }, { x: 330, y: 640, l: .3, r: .3 }, { x: 1290, y: 628, l: .35, r: .3 }, { x: 1700, y: 600, l: .3, r: .3 }],
      noise: noise2, amp: 7, freq: .02, oct: 5, gain: .5
    });
    out.push('<path d="' + closedDown(haze) + '" fill="url(#' + u + 'hz)" opacity=".85"/>');
    return out.join('');
  }

  function cloudBank(C, u, name, rand, o) {
    // Puffs whose tops trace a dome; each puff has a lit top and a faintly warm underside.
    var body = '', light = '', x = o.x0;
    while (x < o.x1) {
      var t = (x - o.x0) / (o.x1 - o.x0);
      var env = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, t))), o.shape || 0.75);
      var r = o.h * (0.22 + 0.42 * env) * (0.75 + 0.5 * rand());
      var top = o.base - o.h * env * (0.72 + 0.28 * rand());
      var cy = Math.max(top + r, o.base - r * 0.2);
      if (cy - r > top + o.h * 0.25) cy = top + r;
      body += '<circle cx="' + f1(x) + '" cy="' + f1(cy) + '" r="' + f1(r) + '"/>';
      light += '<circle cx="' + f1(x - r * 0.07) + '" cy="' + f1(cy - r * 0.09) + '" r="' + f1(r * 0.9) + '"/>';
      x += r * (0.55 + rand() * 0.45);
    }
    var fade = o.fade == null ? 70 : o.fade, m = '';
    if (fade) {
      m = '<linearGradient id="' + u + name + 'fg" gradientUnits="userSpaceOnUse" x1="0" y1="' + f1(o.base - o.h * 0.35) + '" x2="0" y2="' + f1(o.base + fade) + '">' +
        '<stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
        '<mask id="' + u + name + 'm" maskUnits="userSpaceOnUse" x="-400" y="-400" width="' + (VW + 800) + '" height="' + (VH + 800) + '">' +
        '<rect x="-400" y="-400" width="' + (VW + 800) + '" height="' + (VH + 800) + '" fill="url(#' + u + name + 'fg)"/></mask>';
    }
    var base = '<ellipse cx="' + f1((o.x0 + o.x1) / 2) + '" cy="' + f1(o.base + o.h * 0.15) + '" rx="' + f1((o.x1 - o.x0) / 2 + 10) + '" ry="' + f1(o.h * 0.42) + '"/>';
    return m + '<g opacity="' + (o.opacity || 1) + '"' + (fade ? ' mask="url(#' + u + name + 'm)"' : '') + ' filter="url(#' + u + 'soft)">' +
      '<g fill="' + (o.shade || C.cloudShade) + '">' + body + base + '</g>' +
      '<g fill="' + (o.light || C.cloudLight) + '">' + light + '</g></g>';
  }
  // A soft band of haze: a few overlapping ellipses, heavily blurred so no edge survives.
  function haze(C, x, y, w, op) {
    var e = function (cx, cy, rx, ry) { return '<ellipse cx="' + f1(cx) + '" cy="' + f1(cy) + '" rx="' + f1(rx) + '" ry="' + ry + '"/>'; };
    return '<g opacity="' + op + '" fill="' + C.wisp + '">' + e(x, y, w * .5, 10) + e(x - w * .2, y + 8, w * .3, 8) + e(x + w * .24, y - 6, w * .24, 7) + '</g>';
  }
  var softFilter = function (u, sd) {
    return '<filter id="' + u + 'soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="' + (sd || 1.1) + '"/></filter>';
  };

  function skyClouds(C, u, rand) {
    return '<defs>' + softFilter(u, 2.4) + '<filter id="' + u + 'wb" x="-20%" y="-300%" width="140%" height="700%"><feGaussianBlur stdDeviation="9"/></filter></defs>' +
      cloudBank(C, u, 'cl', rand, { x0: -90, x1: 290, base: 540, h: 210, opacity: .6, shade: C.cloudSky, fade: 90 }) +
      cloudBank(C, u, 'cr', rand, { x0: 1390, x1: 1720, base: 410, h: 190, opacity: .55, shade: C.cloudSky, fade: 110 }) +
      '<g filter="url(#' + u + 'wb)">' +
      haze(C, 410, 466, 420, .5) + haze(C, 1250, 336, 520, .45) +
      '</g>';
  }

  function midRidges(C, u, noise, noise2) {
    var center = ridge({
      peaks: [{ x: 896, y: 538, l: .46, r: .44, k: 1100 }, { x: 640, y: 655, l: .5, r: .4 }, { x: 1180, y: 640, l: .4, r: .5 }],
      noise: noise, amp: 7, freq: .016, oct: 5, gain: .5, calm: 40
    });
    var left = ridge({
      peaks: [{ x: -30, y: 640, l: .1, r: .3 }, { x: 170, y: 652, l: .2, r: .4, k: 1400 }],
      noise: noise2, amp: 6, freq: .022, oct: 5, gain: .5
    });
    return '<defs>' +
      '<linearGradient id="' + u + 'mg" gradientUnits="userSpaceOnUse" x1="0" y1="535" x2="0" y2="760">' +
      '<stop offset="0" stop-color="' + C.ridgeMid + '"/><stop offset=".4" stop-color="' + C.ridgeMid2 + '"/><stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'lg" gradientUnits="userSpaceOnUse" x1="0" y1="640" x2="0" y2="860">' +
      '<stop offset="0" stop-color="' + C.ridgeMidL + '"/><stop offset=".55" stop-color="' + C.ridgeMidL2 + '"/><stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '</defs>' +
      '<path d="' + closedDown(left) + '" fill="url(#' + u + 'lg)"/>' +
      '<path d="' + closedDown(center) + '" fill="url(#' + u + 'mg)"/>';
  }
  function valleyClouds(C, u, rand) {
    return '<defs>' + softFilter(u, 1.2) + '</defs>' +
      cloudBank(C, u, 'cv', rand, { x0: 540, x1: 1330, base: 790, h: 120, opacity: .95, fade: 80 });
  }

  function nearRidges(C, u, noise, noise2) {
    var left = ridge({
      peaks: [{ x: -60, y: 640, l: .1, r: .42, k: 1600 }, { x: 118, y: 630, l: .15, r: .42, k: 1600 }, { x: 420, y: 742, l: .35, r: .42 }],
      noise: noise, amp: 6, freq: .03, oct: 5, gain: .5
    });
    var right = ridge({
      peaks: [{ x: 1660, y: 548, l: .38, r: .2, k: 1500 }, { x: 1430, y: 650, l: .46, r: .3 }],
      noise: noise2, amp: 7, freq: .026, oct: 5, gain: .5, calm: 30
    });
    return '<defs>' +
      '<linearGradient id="' + u + 'ng" gradientUnits="userSpaceOnUse" x1="0" y1="550" x2="0" y2="830">' +
      '<stop offset="0" stop-color="' + C.ridgeNear + '"/><stop offset=".45" stop-color="' + C.ridgeNear2 + '"/><stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '<linearGradient id="' + u + 'nl" gradientUnits="userSpaceOnUse" x1="0" y1="650" x2="0" y2="870">' +
      '<stop offset="0" stop-color="' + C.ridgeNearL + '"/><stop offset=".5" stop-color="' + C.ridgeNearL2 + '"/><stop offset="1" stop-color="' + C.mist + '"/></linearGradient>' +
      '</defs>' +
      '<path d="' + closedDown(right) + '" fill="url(#' + u + 'ng)"/>' +
      '<path d="' + closedDown(left) + '" fill="url(#' + u + 'nl)"/>';
  }

  function foreClouds(C, u, rand) {
    return '<defs>' + softFilter(u, 1.3) + '</defs>' +
      cloudBank(C, u, 'fl', rand, { x0: -140, x1: 520, base: 920, h: 150, opacity: .85, fade: 0 }) +
      cloudBank(C, u, 'fr', rand, { x0: 1330, x1: 1760, base: 860, h: 190, opacity: .85, fade: 0, shape: .6 }) +
      cloudBank(C, u, 'fc', rand, { x0: 760, x1: 1300, base: 945, h: 95, opacity: .8, fade: 0 });
  }

  /* ------------------------------------------------- footer crown (near range) */
  // Three ridges drawn in the footer's own colour family, sitting on the footer's top edge.
  // The back ridges rise into place as the footer arrives, the same parallax the scene uses.
  function crownSvgs(seed, back, mid, front) {
    var n1 = makeNoise(rng(seed * 17 + 3)), n2 = makeNoise(rng(seed * 19 + 11)), n3 = makeNoise(rng(seed * 23 + 7));
    var svg = function (pts, fill) {
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 160" preserveAspectRatio="xMidYMax slice" focusable="false">' +
        '<path d="' + closedDown(pts, 400) + '" fill="' + fill + '"/></svg>';
    };
    return [
      svg(ridge({ peaks: [{ x: 160, y: 46, l: .36, r: .42 }, { x: 610, y: 66, l: .4, r: .36 }, { x: 1060, y: 34, l: .42, r: .4 }, { x: 1470, y: 58, l: .4, r: .4 }],
        noise: n1, amp: 7, freq: .02, oct: 5, gain: .5, calm: 25 }), back),
      svg(ridge({ peaks: [{ x: -20, y: 82, l: .2, r: .26 }, { x: 400, y: 74, l: .3, r: .3 }, { x: 860, y: 94, l: .3, r: .3 }, { x: 1290, y: 70, l: .3, r: .26 }, { x: 1720, y: 84, l: .3, r: .3 }],
        noise: n2, amp: 5, freq: .03, oct: 5, gain: .5 }), mid),
      svg(ridge({ peaks: [{ x: 190, y: 114, l: .15, r: .18 }, { x: 740, y: 120, l: .17, r: .16 }, { x: 1150, y: 106, l: .17, r: .18 }, { x: 1580, y: 116, l: .16, r: .16 }],
        noise: n3, amp: 3.5, freq: .045, oct: 5, gain: .5 }), front)
    ];
  }
  function parseRGB(c) {
    var m = /rgba?\(([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?/.exec(c || '');
    if (!m || (m[4] != null && +m[4] === 0)) return null;
    return [+m[1], +m[2], +m[3]];
  }
  function hexRGB(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mix(a, b, t) {
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * t) + ',' + Math.round(a[1] + (b[1] - a[1]) * t) + ',' + Math.round(a[2] + (b[2] - a[2]) * t) + ')';
  }

  /* ------------------------------------------------------------------- styles */
  var GRAIN = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .42 0 0 0 0 .34 0 0 0 0 .26 0 0 0 .55 -.18'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

  // Only transform and opacity ever change after mount, and only on elements that have their
  // own compositor layer, so scrolling never repaints the artwork.
  var CSS =
    '.hbg{position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;z-index:-1;overflow:hidden;pointer-events:none;contain:strict;' +
    'background:radial-gradient(60% 45% at 70% 52%,rgba(255,251,243,.85),rgba(255,251,243,0) 70%),' +
    'linear-gradient(180deg,' + SKY.top + ' 0%,' + SKY.mid + ' 45%,' + SKY.low + ' 75%,' + SKY.mist + ' 100%)}' +
    '.hbg__dusksky{position:absolute;inset:0;opacity:0;will-change:opacity;' +
    'background:radial-gradient(60% 45% at 70% 40%,rgba(255,212,172,.8),rgba(255,212,172,0) 72%),' +
    'linear-gradient(180deg,#F7EBDF 0%,#F5E0CD 38%,#F0D0B7 62%,#E9C6AC 100%)}' +
    '.hbg__scene{position:absolute;bottom:0;--w:max(100%,150vh);width:var(--w);aspect-ratio:16/9;' +
    'left:clamp(calc(100% - var(--w)),calc(50% - .66 * var(--w)),0px)}' +
    '.hbg__layer{position:absolute;will-change:transform}' +
    '.hbg__layer>svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden}' +
    '.hbg__layer>svg+svg{opacity:0;will-change:opacity}' +
    '.hbg__veil{position:absolute;inset:0;opacity:0;will-change:opacity;' +
    'background:linear-gradient(180deg,rgba(250,245,236,.35),rgba(250,243,230,.9))}' +
    '.hbg__grain{position:absolute;inset:0;background-image:' + GRAIN + ';opacity:.28}' +
    '.hbg-crown{position:absolute;left:0;right:0;bottom:calc(100% - 1px);aspect-ratio:10/1;min-height:70px;overflow:hidden;pointer-events:none}' +
    '.hbg-crown>svg{position:absolute;left:0;top:0;width:100%;height:100%}' +
    '.hbg-crown>svg:not(:last-child){will-change:transform}';

  function injectCSS() {
    if (document.getElementById('hbg-style')) return;
    var s = document.createElement('style');
    s.id = 'hbg-style';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var smoothstep = function (v) { return v * v * (3 - 2 * v); };

  /* -------------------------------------------------------------------- mount */
  function mount(target, opts) {
    opts = opts || {};
    target = target || document.body;
    injectCSS();
    var seed = opts.seed == null ? 7 : opts.seed;
    var u = 'hbg' + (++uidCounter) + '-';

    // Both passes replay the same random sequence, so day and dusk share identical geometry.
    function paint(C, tag) {
      var rand = rng(seed), noise = makeNoise(rng(seed * 7 + 1)), noise2 = makeNoise(rng(seed * 13 + 5)), v = u + tag;
      return [
        skyClouds(C, v + 's', rand),
        snowRange(C, v + 'r', rand, noise, noise2, seed),
        midRidges(C, v + 'm', noise2, noise),
        valleyClouds(C, v + 'v', rand),
        nearRidges(C, v + 'n', noise, noise2),
        foreClouds(C, v + 'f', rand)
      ];
    }
    var day = paint(DAY, 'a'), dusk = paint(DUSK, 'b');

    // Each layer is cropped to the band it occupies (y0..y1, plus a small side margin for the
    // cloud drift), so the GPU holds small textures instead of the artwork's full overspill.
    // dx/dy: how far the layer travels over the whole page, in vw/vh (before intensity).
    // lift: share of the footer's travel the layer follows once the footer is on screen, so
    // the peaks rise behind the footer's ridge like a far range behind a near one.
    // mx: side margin (artwork units) the layer keeps for its horizontal drift.
    var spec = [
      { y0: 170, y1: 660, dx: 6, dy: 1.2, lift: .32, mx: 300 },            // sky clouds
      { y0: 370, y1: 1000, dx: 0, dy: 2.2, lift: .48, dusk: 1 },           // snow range
      { y0: 500, y1: 1000, dx: 0, dy: 5.5, lift: .52, dusk: 1 },           // middle ridges
      { y0: 640, y1: 900, dx: -5, dy: 7, lift: .54, dusk: 1, mx: 300 },    // valley clouds
      { y0: 520, y1: 1000, dx: 0, dy: 10, lift: .56, dusk: 1 },            // near ridges
      { y0: 600, y1: 1010, dx: -9, dy: 15, lift: .6, dusk: 1, mx: 300 }    // foreground clouds
    ];

    var root = document.createElement('div');
    root.className = 'hbg';
    root.setAttribute('aria-hidden', 'true');
    var html = '<div class="hbg__dusksky"></div><div class="hbg__scene">';
    spec.forEach(function (L, i) {
      var MX = L.mx || 60, h = L.y1 - L.y0, open = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (-MX) + ' ' + L.y0 + ' ' + (VW + 2 * MX) + ' ' + h + '" preserveAspectRatio="xMidYMin meet" focusable="false">';
      html += '<div class="hbg__layer" style="left:' + (-MX / VW * 100) + '%;width:' + ((VW + 2 * MX) / VW * 100) + '%;top:' + (L.y0 / VH * 100) + '%;height:' + (h / VH * 100) + '%">' +
        open + day[i] + '</svg>' + (L.dusk ? open + dusk[i] + '</svg>' : '') + '</div>';
    });
    html += '</div><div class="hbg__veil"></div><div class="hbg__grain"></div>';
    root.innerHTML = html;
    target.insertBefore(root, target.firstChild);

    var layerEls = root.querySelectorAll('.hbg__layer');
    var duskEls = [root.querySelector('.hbg__dusksky')].concat([].slice.call(root.querySelectorAll('.hbg__layer>svg+svg')));
    var veilEl = root.querySelector('.hbg__veil');

    /* footer: give it a ridge edge in its own colour and let dusk build as it arrives */
    var footer = opts.footer === false ? null :
      (typeof opts.footer === 'string' ? document.querySelector(opts.footer) : opts.footer) ||
      document.querySelector('[data-hbg-footer]') || [].slice.call(document.querySelectorAll('footer')).pop() || null;
    var crown = null, crownEls = [], footerPosSet = false;
    if (footer) {
      var cs = getComputedStyle(footer);
      var fc = parseRGB(opts.footerColor ? '' : cs.backgroundColor) || hexRGB(opts.footerColor || FOOTER_FALLBACK);
      var duskRidge = hexRGB(DUSK.ridgeNear);
      if (cs.position === 'static') { footer.style.position = 'relative'; footerPosSet = true; }
      crown = document.createElement('div');
      crown.className = 'hbg-crown';
      crown.setAttribute('aria-hidden', 'true');
      crown.innerHTML = crownSvgs(seed, mix(fc, duskRidge, .5), mix(fc, duskRidge, .24), mix(fc, fc, 0)).join('');
      footer.insertBefore(crown, footer.firstChild);
      crownEls = [].slice.call(crown.children, 0, 2);
    }

    /* scroll engine */
    var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var smooth = opts.smooth || 0.12;
    var intensity = opts.intensity == null ? 0.6 : opts.intensity;
    var veil = opts.veil == null ? 0.35 : opts.veil;
    var LEAD = 0.3;                         // dusk starts this many viewports before the footer edge shows
    var vh = 0, vw = 0, smax = 0, fTop = 0, crownH = 0;
    var s = 0, sm = 0, raf = 0, last = 0;

    function measure() {
      var se = document.scrollingElement || document.documentElement;
      vh = window.innerHeight;
      vw = se.clientWidth || window.innerWidth;
      smax = Math.max(0, se.scrollHeight - vh);
      if (footer) {
        fTop = footer.getBoundingClientRect().top + (window.scrollY || se.scrollTop);
        crownH = crown.offsetHeight;
      }
    }
    function readScroll() {
      var y = window.scrollY || (document.scrollingElement || document.documentElement).scrollTop;
      return y < 0 ? 0 : y > smax ? smax : y;   // ignore rubber-band overscroll
    }
    function apply(pos) {
      var p = smax > 0 ? clamp01(pos / smax) : 0;
      var still = reduce.matches || intensity === 0;
      var move = still ? 0 : p * intensity;
      // how much of the viewport the footer (with its ridge) covers right now
      var cover = footer && !still ? Math.min(vh, Math.max(0, vh - (fTop - crownH - pos))) : 0;
      for (var i = 0; i < layerEls.length; i++) {
        var L = spec[i];
        layerEls[i].style.transform = 'translate3d(' + (L.dx * vw / 100 * move).toFixed(2) + 'px,' +
          (L.dy * vh / 100 * move - L.lift * cover).toFixed(2) + 'px,0)';
      }
      var d = 0;
      if (footer) {
        var s1 = Math.min(smax, fTop), s0 = fTop - crownH - vh * (1 + LEAD);
        d = smoothstep(clamp01((pos - s0) / Math.max(1, s1 - s0)));
        for (var c = 0; c < crownEls.length; c++) {
          var off = still ? 0 : (1 - d) * crownH * (c ? 0.14 : 0.3);
          crownEls[c].style.transform = 'translate3d(0,' + off.toFixed(2) + 'px,0)';
        }
      }
      var o = d.toFixed(3);
      for (var j = 0; j < duskEls.length; j++) duskEls[j].style.opacity = o;
      veilEl.style.opacity = (p * veil * (1 - d)).toFixed(3);
    }
    function frame(now) {
      var dt = last ? Math.min(50, now - last) : 16.67;
      last = now;
      sm += (s - sm) * (1 - Math.pow(1 - smooth, dt / 16.67));
      if (Math.abs(s - sm) < 0.25) sm = s;
      apply(sm);
      if (sm !== s) raf = requestAnimationFrame(frame);
      else { raf = 0; last = 0; }
    }
    function onScroll() {
      s = readScroll();
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function onResize() { measure(); onScroll(); }
    function snap() { measure(); s = sm = readScroll(); apply(sm); }   // jump straight to the current scroll

    snap();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    var ro = window.ResizeObserver ? new ResizeObserver(onResize) : null;   // page or footer changed size
    if (ro) { ro.observe(document.documentElement); if (footer) ro.observe(footer); }
    if (reduce.addEventListener) reduce.addEventListener('change', onResize);

    return {
      el: root,
      setIntensity: function (k) { intensity = k; apply(sm); },
      refresh: snap,
      destroy: function () {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        if (ro) ro.disconnect();
        if (reduce.removeEventListener) reduce.removeEventListener('change', onResize);
        if (raf) cancelAnimationFrame(raf);
        if (crown) crown.remove();
        if (footerPosSet) footer.style.position = '';
        root.remove();
      }
    };
  }

  window.HimalayaBg = { mount: mount };

  var script = document.currentScript;
  if (script && !script.hasAttribute('data-manual')) {
    var go = function () { window.himalayaBg = mount(document.body); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
    else go();
  }
})();
