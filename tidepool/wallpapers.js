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

    // one drop, and the rings it leaves
    drop: ([a, b, c, d]) => {
      let s = '';
      for (let i = 13; i > 0; i--) {
        const r = 34 + i * 46 + i * i * 3.4, o = Math.max(.1, .95 - i * .066), w = 5 + i * 1.7;
        s += `<ellipse cx="800" cy="650" rx="${r | 0}" ry="${r * .3 | 0}" stroke="${a}" stroke-width="${(w * 1.5).toFixed(1)}" opacity="${(o * .5).toFixed(2)}"/>` +
          `<ellipse cx="800" cy="${(650 - w * .7).toFixed(1)}" rx="${r | 0}" ry="${r * .3 | 0}" stroke="url(#ri)" stroke-width="${(w * .7).toFixed(1)}" opacity="${o.toFixed(2)}"/>`;
      }
      return svg(grad('bg', [[0, a], [.28, b], [.52, c], [.8, b], [1, a]], 'x1="0" y1="0" x2="0" y2="1"') +
        grad('ri', [[0, '#fff', .15], [.35, d], [.5, '#fff'], [.65, d], [1, '#fff', .15]], 'x1="0" y1="0" x2="1" y2="0"') +
        grad('dr', [[0, d], [.45, b], [1, a]], 'x1="0" y1="0" x2="0" y2="1"') + grad('hi', [[0, '#fff', .95], [1, '#fff', .05]], 'x1="0" y1="0" x2="0" y2="1"') +
        `<radialGradient id="su"><stop offset="0" stop-color="${d}" stop-opacity=".95"/><stop offset="1" stop-color="${d}" stop-opacity="0"/></radialGradient>` +
        `<radialGradient id="gl" cx=".5" cy=".92" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="${d}" stop-opacity="0"/></radialGradient>`,
      `<path fill="url(#bg)" d="M0 0h1600v1000H0z"/><ellipse cx="800" cy="450" rx="900" ry="230" fill="url(#su)" opacity=".75"/><g fill="none">${s}</g>
       <ellipse cx="800" cy="650" rx="46" ry="13" fill="${a}" opacity=".55"/><ellipse cx="800" cy="647" rx="30" ry="7" fill="#fff" opacity=".7"/>
       <g transform="translate(800 330)"><path id="d" fill="url(#dr)" stroke="${a}" stroke-width="2" d="M0-130C14-66 66-28 66 30A66 64 0 0 1-66 30C-66-28-14-66 0-130z"/><path fill="url(#gl)" d="M0-130C14-66 66-28 66 30A66 64 0 0 1-66 30C-66-28-14-66 0-130z"/><path fill="url(#hi)" d="M-3-96C-14-50-50-24-52 20-40 0-22-8-6-12-16-40-10-70-3-96z"/><ellipse cx="30" cy="38" rx="10" ry="17" transform="rotate(24 30 38)" fill="#fff" opacity=".75"/></g>`);
    },

    // sunlight on the bottom of shallow water: a net of light between rounded cells
    shallows: ([a, b, c, d]) => {
      const r = dice(4711), S = 118, C = 16, R = 11, pts = [];
      for (let y = 0; y < R; y++) for (let x = 0; x < C; x++) pts.push([(x - .5 + r() * .92) * S, (y - .5 + r() * .92) * S]);
      const cells = (grow, dx, dy) => pts.map(([px, py], n) => {
        let poly = [[px - 200, py - 200], [px + 200, py - 200], [px + 200, py + 200], [px - 200, py + 200]];
        pts.forEach(([qx, qy], m) => {
          if (m === n || Math.hypot(qx - px, qy - py) > 400) return;
          const mx = (px + qx) / 2, my = (py + qy) / 2, side = (v) => (v[0] - mx) * (qx - px) + (v[1] - my) * (qy - py), out = [];
          poly.forEach((v, i) => {
            const w = poly[(i + 1) % poly.length], sv = side(v), sw = side(w);
            if (sv <= 0) out.push(v);
            if (sv * sw < 0) { const t = sv / (sv - sw); out.push([v[0] + (w[0] - v[0]) * t, v[1] + (w[1] - v[1]) * t]); }
          });
          poly = out;
        });
        if (poly.length < 3) return '';
        const p = poly.map(([x, y]) => [px + (x - px) * grow + dx, py + (y - py) * grow + dy]), mid = (i) => { const u = p[i % p.length], v = p[(i + 1) % p.length]; return ((u[0] + v[0]) / 2).toFixed(0) + ' ' + ((u[1] + v[1]) / 2).toFixed(0); };
        return 'M' + mid(0) + p.map((_, i) => { const q = p[(i + 1) % p.length]; return 'Q' + q[0].toFixed(0) + ' ' + q[1].toFixed(0) + ' ' + mid(i + 1); }).join('') + 'z';
      }).join('');
      return svg(grad('bg', [[0, d], [1, c]], 'x1="0" y1="0" x2="1" y2="1"') + '<linearGradient id="ce" gradientUnits="userSpaceOnUse" x1="200" y1="0" x2="1300" y2="1000">' + `<stop offset="0" stop-color="${c}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>` +
        `<radialGradient id="su" cx=".22" cy=".12" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>` +
        grad('dp', [[.3, a, 0], [1, a, .75]]),
      `<path fill="url(#ce)" d="M0 0h1600v1000H0z"/><path fill="${d}" opacity=".3" fill-rule="evenodd" d="M0 0h1600v1000H0z${cells(.9, 26, 34)}"/><path fill="#fff" opacity=".3" fill-rule="evenodd" d="M0 0h1600v1000H0z${cells(.93, 0, 0)}"/><path fill="#fff" opacity=".6" fill-rule="evenodd" d="M0 0h1600v1000H0z${cells(1, 0, 0)}"/><path fill="url(#dp)" d="M0 0h1600v1000H0z"/><path fill="url(#su)" d="M0 0h1600v1000H0z"/>`);
    },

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

    stripes: ([a, b]) => svg(
      grad('bg', [[0, a], [1, b]], 'x1="0" y1="0" x2="0" y2="1"') +
      '<pattern id="p" width="8" height="8" patternUnits="userSpaceOnUse"><path fill="#fff" opacity=".13" d="M0 0h8v4H0z"/></pattern>' +
      '<radialGradient id="v" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      // the vignette: nothing in the middle, 10% black in the corners
      '<radialGradient id="vi" r=".71"><stop offset=".35" stop-opacity="0"/><stop offset=".7" stop-opacity=".035"/><stop offset="1" stop-opacity=".1"/></radialGradient>',
      '<path fill="url(#bg)" d="M0 0h1600v1000H0z"/><path fill="url(#v)" d="M0 0h1600v1000H0z"/><path fill="url(#p)" d="M0 0h1600v1000H0z"/><path fill="url(#vi)" d="M0 0h1600v1000H0z"/>')
  };

  window.WALLPAPERS = [
    { id: 'swell', name: 'Swell', kind: 'swoosh', c: ['#1b4fa6', '#4a8ddd', '#a9d2f7', '#dff1ff'] },
    { id: 'dusk', name: 'Dusk', kind: 'swoosh', c: ['#4a1f7a', '#c2478c', '#ffb27a', '#ffe9c2'] },
    { id: 'kelp', name: 'Kelp', kind: 'swoosh', c: ['#0c5a4c', '#36a27a', '#c4ecaa', '#f2ffe0'] },
    { id: 'lagoon', name: 'Lagoon', kind: 'swoosh', c: ['#075b6b', '#12a3b2', '#a3e8e6', '#e6fffb'] },
    { id: 'bubbles', name: 'Bubbles', kind: 'bubbles', c: ['#0b5fb0', '#19a7c9', '#a5f0e6'] },
    { id: 'droplet', name: 'Droplet', kind: 'drop', c: ['#06566a', '#0fa5b4', '#7fdbe0', '#dcfbf8'] },
    { id: 'shallows', name: 'Shallows', kind: 'shallows', c: ['#06647a', '#0fa5b4', '#5fd3d6', '#d8fff6'] },
    { id: 'stripes', name: 'Pinstripe', kind: 'stripes', c: ['#0a7f8d', '#45bfca'] }
  ].map((w) => ({ ...w, url: 'data:image/svg+xml,' + encodeURIComponent(draw[w.kind](w.c)) }));
})();
