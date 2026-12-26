/* Wallpapers are small drawings made here from a few colours. Add a row to WALLPAPERS to add one. */
(function () {
  const grad = (id, stops, dir = 'x1="0" y1="0" x2="1" y2="1"') =>
    `<linearGradient id="${id}" ${dir}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  const svg = (defs, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" width="1600" height="1000" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${body}</svg>`;

  // a fixed sequence, so a wallpaper looks the same on every visit
  const dice = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const draw = {
    swoosh: ([a, b, c, d]) => svg(
      grad('bg', [[0, a], [.5, b], [1, c]]) + grad('dk', [[0, a, .8], [1, b, 0]]) +
      grad('lt', [[0, '#fff', .04], [.6, '#fff', .6], [1, '#fff', .08]], 'x1="0" y1="0" x2="1" y2="0"') +
      grad('gl', [[0, d, .9], [1, c, 0]], 'x1="0" y1="1" x2="1" y2="0"'),
      `<path fill="url(#bg)" d="M0 0h1600v1000H0z"/>
       <path fill="url(#dk)" d="M-40 700C330 370 700 860 1640 100V-20H-40z"/>
       <path fill="url(#lt)" d="M-40 730C330 390 700 880 1640 110V240C800 890 420 480-40 860z"/>
       <path fill="url(#gl)" d="M-40 1020C380 640 880 1020 1640 430V1020z"/>
       <path fill="#fff" opacity=".36" d="M-40 890C380 570 880 980 1640 340V374C880 1012 400 614-40 948z"/>
       <path fill="#fff" opacity=".14" d="M-40 420C300 180 700 560 1640-60V-20C740 620 330 250-40 520z"/>
       <path fill="none" stroke="#fff" stroke-width="2" opacity=".6" d="M-40 640C300 340 680 800 1640 50M-40 660C320 350 700 830 1640 70"/>`),

    dunes: ([a, b, c, d]) => svg(
      grad('sky', [[0, a], [.7, b]], 'x1="0" y1="0" x2="0" y2="1"') + grad('d1', [[0, b], [1, c]], 'x1="0" y1="0" x2="0" y2="1"') +
      grad('d2', [[0, c], [1, d]], 'x1="0" y1="0" x2="1" y2="1"') + grad('d3', [[0, '#fff', .55], [1, '#fff', 0]], 'x1="0" y1="0" x2="0" y2="1"'),
      `<path fill="url(#sky)" d="M0 0h1600v1000H0z"/><circle cx="1180" cy="300" r="120" fill="#fff" opacity=".85"/><circle cx="1180" cy="300" r="190" fill="#fff" opacity=".16"/>
       <path fill="url(#d1)" d="M0 560C300 440 520 480 760 570S1300 640 1600 470V1000H0z"/><path fill="url(#d3)" d="M0 560C300 440 520 480 760 570 560 540 300 520 0 700z"/>
       <path fill="url(#d2)" d="M0 760C380 640 640 880 960 760S1400 600 1600 660V1000H0z"/><path fill="url(#d3)" opacity=".7" d="M960 760C1200 660 1400 600 1600 660V760C1380 690 1160 740 960 760z"/>
       <path fill="${d}" d="M0 900C420 820 820 1000 1600 850V1000H0z"/>`),

    bubbles: ([a, b, c]) => {
      const r = dice(77);
      let s = '';
      for (let i = 0; i < 46; i++) {
        const R = 14 + r() * r() * 150, x = r() * 1600, y = r() * 1000;
        s += `<g transform="translate(${x | 0} ${y | 0}) scale(${(R / 100).toFixed(2)})"><circle r="100" fill="url(#bu)"/><circle r="99" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/><ellipse cy="-52" rx="62" ry="34" fill="url(#hi)"/></g>`;
      }
      return svg(grad('bg', [[0, a], [.6, b], [1, c]], 'x1="0" y1="0" x2="0" y2="1"') +
        `<radialGradient id="bu" cx=".5" cy=".95" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".55" stop-color="${c}" stop-opacity=".25"/><stop offset="1" stop-color="${a}" stop-opacity=".35"/></radialGradient>` +
        grad('hi', [[0, '#fff', .9], [1, '#fff', .05]], 'x1="0" y1="0" x2="0" y2="1"'),
      `<path fill="url(#bg)" d="M0 0h1600v1000H0z"/>${s}`);
    },

    night: ([a, b, c, d]) => {
      const r = dice(2001);
      let s = '';
      for (let i = 0; i < 150; i++) s += `<circle cx="${r() * 1600 | 0}" cy="${r() * 620 | 0}" r="${(.6 + r() * 1.7).toFixed(1)}" fill="#fff" opacity="${(.3 + r() * .7).toFixed(2)}"/>`;
      let w = '';
      for (let i = 0; i < 30; i++) { const y = 690 + i * i * .36, l = 60 + r() * 130 + i * 5; w += `<rect x="${(1090 - l / 2 + r() * 70 - 35) | 0}" y="${y | 0}" width="${l | 0}" height="${3 + i / 7 | 0}" rx="2" fill="#fff" opacity="${(.65 - i * .017).toFixed(2)}"/>`; }
      return svg(grad('bg', [[0, a], [.55, b], [.68, c]], 'x1="0" y1="0" x2="0" y2="1"') + grad('se', [[0, c], [.35, b], [1, a]], 'x1="0" y1="0" x2="0" y2="1"') +
        `<radialGradient id="mo"><stop offset="0" stop-color="${d}" stop-opacity=".8"/><stop offset="1" stop-color="${d}" stop-opacity="0"/></radialGradient>`,
      `<path fill="url(#bg)" d="M0 0h1600v1000H0z"/>${s}<circle cx="1090" cy="330" r="330" fill="url(#mo)" opacity=".5"/><circle cx="1090" cy="330" r="82" fill="#fffbe8"/><circle cx="1066" cy="312" r="15" fill="#e6dfc4" opacity=".7"/><circle cx="1112" cy="352" r="22" fill="#e6dfc4" opacity=".6"/><circle cx="1100" cy="296" r="9" fill="#e6dfc4" opacity=".6"/>
       <path fill="url(#se)" d="M0 680h1600v320H0z"/>${w}<path fill="${a}" d="M0 680C130 610 240 640 330 660S520 610 640 680z"/><path fill="${a}" opacity=".75" d="M1280 680C1370 636 1480 620 1600 640V680z"/>`);
    },

    stripes: ([a, b]) => svg(
      grad('bg', [[0, a], [1, b]], 'x1="0" y1="0" x2="0" y2="1"') +
      '<pattern id="p" width="8" height="8" patternUnits="userSpaceOnUse"><path fill="#fff" opacity=".13" d="M0 0h8v4H0z"/></pattern>' +
      '<radialGradient id="v" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>',
      '<path fill="url(#bg)" d="M0 0h1600v1000H0z"/><path fill="url(#v)" d="M0 0h1600v1000H0z"/><path fill="url(#p)" d="M0 0h1600v1000H0z"/>')
  };

  window.WALLPAPERS = [
    { id: 'swell', name: 'Swell', kind: 'swoosh', c: ['#1b4fa6', '#4a8ddd', '#a9d2f7', '#dff1ff'] },
    { id: 'dusk', name: 'Dusk', kind: 'swoosh', c: ['#4a1f7a', '#c2478c', '#ffb27a', '#ffe9c2'] },
    { id: 'kelp', name: 'Kelp', kind: 'swoosh', c: ['#0c5a4c', '#36a27a', '#c4ecaa', '#f2ffe0'] },
    { id: 'graphite', name: 'Graphite', kind: 'swoosh', c: ['#3c444e', '#7d8792', '#c6ced6', '#f2f5f8'] },
    { id: 'bubbles', name: 'Bubbles', kind: 'bubbles', c: ['#0b5fb0', '#19a7c9', '#a5f0e6'] },
    { id: 'dunes', name: 'Dunes', kind: 'dunes', c: ['#6fb4e0', '#fbe3b8', '#e3a45c', '#a65a2c'] },
    { id: 'moonrise', name: 'Moonrise', kind: 'night', c: ['#071336', '#1c3f86', '#6f8fd0', '#b9cdfb'] },
    { id: 'stripes', name: 'Pinstripe', kind: 'stripes', c: ['#5d86bd', '#8fb2dc'] }
  ].map((w) => ({ ...w, url: 'data:image/svg+xml,' + encodeURIComponent(draw[w.kind](w.c)) }));
})();
