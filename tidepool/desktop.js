/* Tidepool: windows, Dock, menus and settings. Your apps are in apps.js. */
(function () {
'use strict';

/* ---------- small helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const root = document.documentElement;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mixN = (a, b, t) => a + (b - a) * t;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const menuH = () => $('#menubar').offsetHeight;
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const k in props || {}) {
    const v = props[k];
    if (v == null || (v === false && !k.startsWith('aria-'))) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true && !k.startsWith('aria-') ? '' : v);
  }
  e.append(...kids.flat(Infinity).filter((k) => k != null && k !== false));
  return e;
}
function svg(markup) { const d = document.createElement('div'); d.innerHTML = markup; return d.firstElementChild; } // only for the fixed drawings below

// an icon standing on a small shadow, so that every app gets one without having it in the picture
const stand = (src, alt) => h('span', { class: 'pic ground' }, h('img', { src, alt: alt || '' }));

/* ---------- apps ---------- */
const SITE = window.SITE;
let APPS = window.APPS.slice();
const want = +new URLSearchParams(location.search).get('apps'); // ?apps=12 fills the Dock with copies, to see how it copes
if (want > APPS.length) for (let i = APPS.length; i < Math.min(want, 40); i++) { const a = window.APPS[i % window.APPS.length]; APPS.push({ ...a, id: a.id + '-' + i, name: a.name + ' ' + (i + 1) }); }

/* ---------- settings ---------- */
const FRESH = { accent: '#0fa5b4', skin: 'pinstripe', wall: 'stripes', wallColor: '#4a7fc4', size: 68, mag: 60, places: {} };
const KEY = 'tidepool';
let set = { ...FRESH, places: {} };
try {
  const old = JSON.parse(localStorage.getItem(KEY) || '{}');
  // the first version saved its defaults (Aqua on Swell) as if they had been chosen: let those follow the new ones
  if (!old.v) { if (old.accent === '#2f7de0') delete old.accent; if (old.wall === 'swell') delete old.wall; }
  const swapped = { graphite: 'lagoon', dunes: 'droplet', moonrise: 'shallows' }; // wallpapers that have been replaced
  if (swapped[old.wall]) old.wall = swapped[old.wall];
  set = { ...set, ...old };
} catch (e) { /* storage is off: defaults are fine */ }
let picture = '';
try { picture = localStorage.getItem(KEY + '-picture') || ''; } catch (e) { /* same */ }
const save = () => { try { const mine = { v: 2 }; // only what differs from the defaults
  for (const k in set) if (set[k] !== FRESH[k]) mine[k] = set[k];
  localStorage.setItem(KEY, JSON.stringify(mine)); } catch (e) { /* same */ } };

const rgb = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
const hex = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (x, y, t) => hex(rgb(x).map((v, i) => mixN(v, rgb(y)[i], t)));
const lum = (x) => rgb(x).map((v) => (v /= 255) <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);

function paint() {
  const a = set.accent, W = '#ffffff', K = '#000000';
  let deep = a;
  while (1.05 / (lum(deep) + .05) < 4.6) deep = mix(deep, K, .08); // white text on it stays readable
  const v = { '--a': a, '--a-hi': mix(a, W, .86), '--a-lo': mix(a, W, .56), '--a-mid': mix(a, W, .3), '--a-glow': mix(a, W, .78), '--a-edge': mix(a, K, .45), '--a-ink': mix(a, K, .8), '--sel1': deep, '--sel2': mix(deep, K, .22) };
  for (const k in v) root.style.setProperty(k, v[k]);
  root.dataset.skin = set.skin;
}

let shown = '';
function hang() {
  let bg = set.wallColor;
  const w = window.WALLPAPERS.find((x) => x.id === set.wall);
  if (w) bg = `url("${w.url}")`;
  else if (set.wall === 'picture' && picture) bg = `url("${picture}")`;
  if (bg === shown) return;
  shown = bg;
  const d = h('div');
  d.style[bg[0] === '#' ? 'backgroundColor' : 'backgroundImage'] = bg;
  const wall = $('#wall');
  wall.append(d);
  setTimeout(() => { while (wall.children.length > 1 && wall.firstChild !== d) wall.firstChild.remove(); }, 1000);
}

/* ---------- windows ---------- */
const wins = new Map(); // id -> { id, el, title, icon, mini }
let top = 10, active = null;

const area = () => ({ x: 0, y: menuH(), w: innerWidth, h: innerHeight - menuH() - dock.height() });
const place = (w) => ({ x: w.el.offsetLeft, y: w.el.offsetTop, w: w.el.offsetWidth, h: w.el.offsetHeight });
function put(w, r) { Object.assign(w.el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' }); }
function remember(w) { if (!w.zoomed) { set.places[w.id] = place(w); save(); } }

function focus(w) {
  if (active === w) return;
  if (active) active.el.classList.remove('on');
  active = w;
  if (w) { w.el.classList.add('on'); w.el.style.zIndex = ++top; }
  menubar();
}
function focusTop() {
  const next = [...wins.values()].filter((w) => !w.mini && !w.gone).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
  if (next) focus(next); else { if (active) active.el.classList.remove('on'); active = null; menubar(); }
  if (next) next.el.focus({ preventScroll: true });
}

function open(id, from) {
  let w = wins.get(id);
  if (w && w.busy) return;
  if (w) { if (w.mini) restore(w); else { focus(w); w.el.focus({ preventScroll: true }); } return; }
  const def = content(id);
  if (!def) return;
  const el = h('section', { class: 'win', tabindex: '-1', role: 'dialog', 'aria-label': def.title });
  w = { id, el, title: def.title, icon: def.icon, app: def.app };
  const light = (c, label, sign, run) => h('button', { type: 'button', class: c, 'aria-label': label, onclick: run },
    h('i', { 'aria-hidden': 'true' }, svg(`<svg viewBox="0 0 100 107"><path class="lo" d="${sign}"/><path d="${sign}"/></svg>`))); // same grid as icons/light-*.svg: the middle is 50 50
  const bar = h('div', { class: 'bar' },
    h('div', { class: 'lights' }, light('c', 'Close', 'M31.25 31.25L68.75 68.75M68.75 31.25L31.25 68.75', () => close(w)), light('n', 'Minimise', 'M28 50H72', () => minimise(w)), light('z', 'Zoom', 'M28 50H72M50 28V72', () => zoom(w))),
    h('span', {}, def.title));
  const grip = h('div', { class: 'grip' });
  el.append(bar, h('div', { class: 'body' }, def.body), grip);
  el.addEventListener('pointerdown', () => focus(w), true);
  el.addEventListener('focusin', () => focus(w));
  bar.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) minimise(w); });
  drag(bar, w, (s, dx, dy) => ({ ...s, x: clamp(s.x + dx, 90 - s.w, innerWidth - 90), y: clamp(s.y + dy, menuH(), innerHeight - 60) }));
  drag(grip, w, (s, dx, dy) => ({ ...s, w: clamp(s.w + dx, 280, innerWidth), h: clamp(s.h + dy, 180, innerHeight - menuH()) }));

  const a = area(), old = set.places[id], n = wins.size;
  const W = Math.min(def.w, a.w - 16), H = Math.min(def.h, a.h - 14);
  const r = old ? { w: Math.min(old.w, a.w), h: Math.min(old.h, a.h) } : { w: W, h: H };
  r.x = old ? clamp(old.x, 90 - r.w, a.w - 90) : clamp((a.w - W) / 2 + (n % 6) * 30 - (a.w > 1000 ? 50 : 0), 8, Math.max(8, a.w - W - 8));
  r.y = old ? clamp(old.y, a.y, innerHeight - 80) : clamp(a.y + (a.h - H) * .38 + (n % 6) * 26, a.y + 6, Math.max(a.y + 6, a.y + a.h - H - 6));
  put(w, r);
  wins.set(id, w);
  $('#desk').after(el);
  if (def.ready) { def.ready(w); el.classList.remove('glide'); }
  focus(w);
  el.focus({ preventScroll: true });
  dock.sync();
  const f = from || rectOf(id);
  if (f && !calm()) el.animate([
    { transform: `translate(${f.x + f.w / 2 - r.x - r.w / 2}px, ${f.y + f.h / 2 - r.y - r.h / 2}px) scale(${Math.max(.05, f.w / r.w)})`, opacity: 0 },
    { opacity: 1, offset: .4 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.25,1)' });
}
function rectOf(id) {
  const e = dock.pic(id) || $(`.icon[data-id="${CSS.escape(id)}"]`);
  if (!e) return null;
  const r = e.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
}
function close(w) {
  if (w.busy || w.gone) return;
  w.gone = true;
  wins.delete(w.id);
  const end = () => w.el.remove();
  if (calm()) end();
  else { w.el.style.pointerEvents = 'none'; w.el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.94)' }], { duration: 170, easing: 'ease-in', fill: 'forwards' }).onfinish = end; }
  dock.sync();
  if (active === w) focusTop();
}
function zoom(w) {
  if (w.busy) return;
  const a = area();
  w.el.classList.add('glide');
  if (w.zoomed) { put(w, w.zoomed); w.zoomed = null; }
  else { w.zoomed = place(w); put(w, { x: a.x + 4, y: a.y + 4, w: a.w - 8, h: a.h - 8 }); }
  setTimeout(() => w.el.classList.remove('glide'), 340);
}

/* drag with mouse, pen or finger; fn turns the start rectangle and the distance into a new one */
function drag(handle, w, fn) {
  handle.addEventListener('pointerdown', (e) => {
    if (e.button || w.busy || e.target.closest('button')) return;
    const s = place(w), sx = e.clientX, sy = e.clientY;
    let moved = false;
    handle.setPointerCapture(e.pointerId);
    const move = (ev) => {
      if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 3) return;
      if (!moved) { moved = true; w.el.classList.add('drag'); w.zoomed = null; }
      put(w, fn(s, ev.clientX - sx, ev.clientY - sy));
    };
    const stop = () => {
      ['pointermove', 'pointerup', 'pointercancel'].forEach((n, i) => handle.removeEventListener(n, i ? stop : move));
      w.el.classList.remove('drag');
      if (moved) remember(w);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', stop);
    handle.addEventListener('pointercancel', stop);
  });
}

/* ---------- the genie ---------- */
function minimise(w) {
  if (w.busy || w.mini) return;
  w.busy = true;
  const r = place(w);
  w.mini = true;
  if (active === w) focusTop();
  dock.sync();
  dock.settle(() => genie(w, r, false, () => { w.busy = false; }));
}
function restore(w) {
  if (w.busy) return;
  w.busy = true;
  const r = place2(w), t = rectOf('mini:' + w.id);
  genie(w, r, true, () => {
    w.busy = false; w.mini = false;
    w.el.style.visibility = '';
    focus(w);
    w.el.focus({ preventScroll: true });
    dock.sync();
  }, t);
}
const place2 = (w) => ({ x: parseFloat(w.el.style.left), y: parseFloat(w.el.style.top), w: parseFloat(w.el.style.width), h: parseFloat(w.el.style.height) });

function genie(w, r, back, done, t) {
  t = t || rectOf('mini:' + w.id);
  if (calm() || !t) { w.el.style.visibility = back ? '' : 'hidden'; done(); return; }
  const N = Math.min(90, Math.ceil(r.h / 7)), sh = r.h / N, stage = h('div', { class: 'genie', 'aria-hidden': 'true' });
  const scroll = $('.body', w.el).scrollTop;
  const strips = [];
  for (let i = 0; i < N; i++) {
    const c = w.el.cloneNode(true);
    c.style.visibility = ''; c.style.width = r.w + 'px'; c.style.height = r.h + 'px';
    c.style.setProperty('top', -i * sh + 'px', 'important');
    const s = h('div', { style: `width:${r.w}px;height:${sh + 1}px` }, c);
    stage.append(s);
    strips.push(s);
  }
  document.body.append(stage);
  if (scroll) strips.forEach((s) => { $('.body', s).scrollTop = scroll; });
  const goal = t.y + t.h, drop = goal - r.y;
  const ease = (x) => x * x * (3 - 2 * x);
  function frame(p) {
    const bend = ease(clamp(p / .42, 0, 1)), fall = Math.pow(clamp((p - .22) / .78, 0, 1), 1.7) * drop;
    // where the two sides of the funnel are at height y
    const side = (y) => {
      const k = ease(clamp((y - r.y) / (t.y - r.y || 1), 0, 1)) * bend;
      return [mixN(r.x, t.x, k), mixN(r.x + r.w, t.x + t.w, k)];
    };
    for (let i = 0; i < N; i++) {
      const y0 = Math.min(goal, r.y + i * sh + fall), y1 = Math.min(goal, r.y + (i + 1) * sh + fall);
      const [l, rr] = side(y0), [l1, r1] = side(y1), lean = (l1 + r1 - l - rr) / 2 / sh; // each strip leans along the curve, which hides the steps
      strips[i].style.transform = `matrix(${(rr - l) / r.w}, 0, ${lean}, ${Math.max(0, (y1 - y0) / sh)}, ${l}, ${y0})`;
      strips[i].style.opacity = y1 - y0 < .05 ? 0 : 1;
    }
  }
  frame(back ? 1 : 0);
  w.el.style.visibility = 'hidden';
  const T = 620;
  let start;
  requestAnimationFrame(function tick(now) {
    start = start || now;
    const p = clamp((now - start) / T, 0, 1);
    frame(back ? 1 - p : p);
    if (p < 1) return requestAnimationFrame(tick);
    done();
    stage.remove();
  });
}

/* ---------- dock ---------- */
const dock = (function () {
  const bar = $('#dock');
  let items = [], mouse = null, power = 0, running = false, wait = [], size = 60;
  const GAP = 8, PAD = 10;

  function item(id, name, icon, run) {
    const mini = id.startsWith('mini:');
    const pic = mini ? h('span', { class: 'pic' }, h('span', { class: 'tile' }, h('img', { src: icon, alt: '' }))) : stand(icon);
    const el = h('button', { type: 'button', class: 'di' + (mini ? ' mini' : ''), 'data-id': id, 'aria-label': (mini ? 'Bring back ' : '') + name }, pic, h('b', { 'aria-hidden': 'true' }, name));
    el.addEventListener('click', () => run(el));
    return { id, el, grow: 0, goal: 1, scale: 1 };
  }
  function launch(id) {
    return (el) => {
      if (!wins.has(id) && !calm()) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); setTimeout(() => el.classList.remove('hop'), 1260); setTimeout(() => open(id), 260); }
      else open(id);
    };
  }
  function sync() {
    const list = APPS.map((a) => [a.id, a.name, a.icon, launch(a.id)]);
    list.push(['settings', 'Settings', 'icons/settings.svg', launch('settings')], ['|']);
    for (const w of wins.values()) if (w.mini) list.push(['mini:' + w.id, w.title, w.icon, () => restore(w)]);
    list.push(['source', 'Source code on GitHub', 'icons/source.svg', () => { const a = h('a', { href: SITE.github, target: '_blank', rel: 'noopener' }); document.body.append(a); a.click(); a.remove(); }]);
    const had = new Map(items.map((i) => [i.id, i]));
    const next = list.map(([id, ...rest]) => {
      const old = had.get(id);
      had.delete(id);
      if (old) { old.goal = 1; return old; }
      return id === '|' ? { id, sep: true, el: h('span', { class: 'sep' }), grow: 1, goal: 1 } : item(id, ...rest);
    });
    // what has left the list shrinks away where it stood
    for (const gone of had.values()) { gone.goal = 0; next.splice(Math.min(items.indexOf(gone), next.length), 0, gone); }
    items = next;
    items.forEach((i, n) => { if (bar.children[n] !== i.el) bar.insertBefore(i.el, bar.children[n] || null); });
    for (const i of items) if (!i.sep) i.el.classList.toggle('run', wins.has(i.id));
    wake();
  }
  // icons get smaller when there are more of them than the screen has room for
  function fit() {
    const n = items.filter((i) => !i.sep && i.goal).length;
    return clamp((innerWidth - 16 - PAD * 2 - 19) / n - GAP, 18, set.size);
  }
  function layout() {
    const icons = items.filter((i) => !i.sep), big = 1 + set.mag / 100;
    size += (fit() - size) * .28;
    if (Math.abs(fit() - size) < .2) size = fit();
    const width = (i, s) => i.sep ? 17 : (size * s + GAP) * i.grow;
    const rest = PAD * 2 + items.reduce((sum, i) => sum + width(i, 1), 0);
    const left = (innerWidth - rest) / 2;
    let shift = 0, total = rest;
    if (power > .001 && mouse != null) {
      const reach = (size + GAP) * 2.6, mx = clamp(mouse, left, left + rest);
      let x = left + PAD;
      for (const i of items) {
        const wd = width(i, 1), d = Math.abs(mx - x - wd / 2);
        i.scale = i.sep ? 1 : 1 + (big - 1) * power * (d < reach ? (Math.cos(d / reach * Math.PI) + 1) / 2 : 0);
        x += wd;
      }
      // keep the point under the pointer still while everything around it grows
      let a = left + PAD, b = PAD, under = null;
      for (const i of items) {
        const wd = width(i, 1), wn = width(i, i.scale);
        if (under == null && mx <= a + wd) under = b + (wd ? clamp((mx - a) / wd, 0, 1) : 0) * wn;
        a += wd; b += wn;
      }
      total = b + PAD;
      if (under == null) under = b;
      shift = clamp(mx - under, Math.min(4, innerWidth - total - 4), Math.max(4, innerWidth - total - 4)) - (innerWidth - total) / 2;
    } else icons.forEach((i) => { i.scale = 1; });
    for (const i of icons) {
      const wd = size * i.scale * i.grow;
      i.el.style.width = wd + 'px';
      i.el.style.margin = `0 ${GAP / 2 * i.grow}px`;
      i.el.style.opacity = i.grow;
    }
    bar.style.height = size + 19 + 'px'; // the shelf keeps its height; magnified icons rise above it
    bar.style.transform = `translateX(${(innerWidth - total) / 2 + shift}px)`;
  }
  function tick() {
    let busy = false;
    const aim = mouse == null || !set.mag ? 0 : 1;
    const step = (v, g, k) => { if (Math.abs(g - v) < .004) return g; busy = true; return v + (g - v) * (calm() ? 1 : k); };
    power = step(power, aim, .24);
    for (const i of items) i.grow = step(i.grow, i.goal, .24);
    items = items.filter((i) => { if (i.goal || i.grow > .01) return true; i.el.remove(); return false; });
    if (Math.abs(fit() - size) >= .2) busy = true;
    layout();
    if (busy) return requestAnimationFrame(tick);
    running = false;
    wait.splice(0).forEach((f) => f());
  }
  function wake() { if (!running) { running = true; requestAnimationFrame(tick); } }

  bar.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { mouse = e.clientX; if (!running) layout(); wake(); } });
  bar.addEventListener('pointerleave', () => { mouse = null; wake(); });
  addEventListener('resize', wake);
  return {
    sync, wake,
    settle(f) { mouse = null; wait.push(f); wake(); },
    pic(id) { const i = items.find((x) => x.id === id); return i && !i.sep && i.grow > .2 ? $('.pic', i.el) : null; },
    height: () => fit() + 20
  };
})();

/* ---------- what is in the windows ---------- */
function content(id) {
  const a = APPS.find((x) => x.id === id);
  if (a) return { title: a.name, icon: a.icon, app: a, w: 780, h: 580, body: appBody(a) };
  if (id === 'settings') return { title: 'Settings', icon: 'icons/settings.svg', w: 600, h: 570, body: settingsBody() };
  if (id === 'readme') return { title: 'Read Me', icon: 'icons/readme.svg', w: 500, h: 420, body: h('div', { class: 'doc' }, h('h1', {}, 'Read Me'), SITE.readme.map((t) => h('p', {}, t)), h('p', {}, h('a', { href: SITE.github, target: '_blank', rel: 'noopener' }, SITE.github.replace('https://', '')))) };
  if (id === 'about') return { title: 'About This Mac', icon: 'icons/drop.svg', w: 300, h: 420, body: aboutBody(), ready: snug };
  return null;
}

/* About This Mac, more or less */
const VERSIONS = ['Version 10.2 and a half', 'Build 0C34N', 'Serial number: yes'];
const FACTS = () => [
  [['Memory', '2 GB, mostly of the summer of 2002'], ['Processor', '900 MHz PowerPuddle G4']],
  [['Startup disk', 'Slightly damp'], ['Graphics', 'Millions of colours, nearly all of them teal'], ['Display', innerWidth + ' × ' + innerHeight + ', water resistant']],
  [['Cooling', 'Yes, it is water'], ['Uptime', 'Since you got here'], ['Warranty', 'Evaporated'], ['Fish', '0 found (searching…)']]
];
const MORE = ['More Info…', 'Even More Info…', 'Less Info'];
function aboutBody() {
  let stage = 0, v = 0;
  const facts = h('dl', { 'aria-live': 'polite' }), more = h('button', { type: 'button', class: 'gel', onclick: () => { stage = (stage + 1) % 3; fill(); const w = wins.get('about'); if (w) snug(w); } });
  const fill = () => { facts.replaceChildren(...FACTS().slice(0, stage + 1).flat().map(([k, t]) => h('div', {}, h('dt', {}, k + ': '), h('dd', {}, t)))); more.textContent = MORE[stage]; };
  const version = h('button', { type: 'button', class: 'ver', title: 'Go on, click it', onclick: () => { v = (v + 1) % VERSIONS.length; version.textContent = VERSIONS[v]; } }, VERSIONS[0]);
  const drop = h('button', { type: 'button', class: 'blob', 'aria-label': 'Poke the drop', onclick: () => { drop.classList.remove('poked'); void drop.offsetWidth; drop.classList.add('poked'); } }, h('img', { src: 'icons/drop-large.svg', alt: '' }));
  fill();
  return h('div', { class: 'about' }, drop, h('h1', { class: 'mark', role: 'img', 'aria-label': 'Tidepool OS' }), version, facts, more,
    h('p', {}, '™ & © ' + SITE.owner + ', 1983–2002, then a long nap, then 2026. Not made by Apple, who used real computers.'));
}
// makes a window exactly as tall as what is in it
function snug(w) {
  const r = place(w), a = area(), H = Math.min($('.bar', w.el).offsetHeight + $('.body', w.el).firstChild.offsetHeight, a.h - 8);
  w.el.classList.add('glide');
  put(w, { ...r, h: H, y: Math.max(a.y, Math.min(r.y, a.y + a.h - H - 4)) });
  setTimeout(() => w.el.classList.remove('glide'), 340);
}

function tabset(list, cls) {
  const pane = h('div', { role: 'tabpanel' }), bar = h('div', { class: cls, role: 'tablist' });
  const show = (n) => { [...bar.children].forEach((b, i) => { b.setAttribute('aria-selected', i === n); b.tabIndex = i === n ? 0 : -1; }); pane.replaceChildren(list[n].body()); };
  list.forEach((t, n) => bar.append(h('button', { type: 'button', role: 'tab', onclick: () => show(n) }, t.icon ? svg(t.icon) : null, t.name)));
  bar.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { const n = ([...bar.children].indexOf(document.activeElement) + d + list.length) % list.length; show(n); bar.children[n].focus(); }
  });
  show(0);
  return { bar, pane, show };
}

function appBody(a) {
  const facts = [['Version', [a.version, a.date].filter(Boolean).join(', ')], ['Runs on', a.os], ['Processor', a.cpu], ['Size', a.size], ['Licence', a.licence]].filter((f) => f[1]);
  const tabs = [];
  if (facts.length) tabs.push({ name: 'Details', body: () => h('dl', {}, facts.map(([k, v]) => [h('dt', {}, k + ':'), h('dd', {}, v)])) });
  if (a.features && a.features.length) tabs.push({ name: 'What it does', body: () => h('ul', { class: 'ticks' }, a.features.map((f) => h('li', {}, h('span', {}, f)))) });
  if (a.screenshots && a.screenshots.length) tabs.push({ name: 'Pictures', body: () => h('div', { class: 'shots' }, a.screenshots.map((s, i) => h('img', { src: s, alt: a.name + ', picture ' + (i + 1), loading: 'lazy' })), a.shotsNote && h('p', { class: 'note' }, a.shotsNote)) });
  if (a.news && a.news.length) tabs.push({ name: 'Versions', body: () => h('dl', {}, a.news.map(([v, t]) => [h('dt', {}, v), h('dd', {}, t)])) });
  const t = tabs.length ? tabset(tabs, 'tabs') : null;
  if (t) t.pane.className = 'pane';
  const link = (url, text, cls) => url && h('a', { class: 'gel ' + cls, href: url, target: '_blank', rel: 'noopener' }, text);
  return h('div', { class: 'app' },
    h('div', { class: 'lead' }, stand(a.icon, a.name + ' icon'),
      h('div', {}, h('h1', {}, a.name), h('p', { class: 'tag' }, a.tagline), h('p', { class: 'text' }, a.text),
        h('div', { class: 'acts' }, link(a.download, 'Download', 'main'), link(a.github, 'View on GitHub', '')))),
    t && t.bar, t && t.pane,
    a.sample && h('p', { class: 'note' }, 'A made-up app, holding the place for a real one.'));
}

const COLOURS = [['Aqua', '#2f7de0'], ['Graphite', '#75828f'], ['Lagoon', '#0fa5b4'], ['Kiwi', '#6fae1c'], ['Tangerine', '#f4800e'], ['Raspberry', '#e0305f'], ['Plum', '#8450d8']];
const ART = {
  look: '<svg aria-hidden="true" viewBox="0 0 38 38"><defs><linearGradient id="pa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cdbb9a"/></linearGradient></defs><path d="M19 4C9 4 2 11 2 20s8 14 15 14c4 0 2-4 4-6s15 1 15-9S29 4 19 4z" fill="url(#pa)" stroke="#6b5a3c"/><circle cx="11" cy="14" r="3.4" fill="#e0305f"/><circle cx="19.500" cy="10" r="3.400" fill="#f4a00e"/><circle cx="28" cy="14" r="3.400" fill="#6fae1c"/><circle cx="9" cy="23" r="3.400" fill="#2f7de0"/></svg>',
  wall: '<svg aria-hidden="true" viewBox="0 0 38 38"><defs><linearGradient id="wa" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b4fa6"/><stop offset="1" stop-color="#a9d2f7"/></linearGradient></defs><path d="M3 5h32v23H3z" fill="#e8ebee" stroke="#5a6570"/><path d="M6 8h26v17H6z" fill="url(#wa)"/><path d="M6 20C15 10 21 24 32 11v4C21 27 15 15 6 24z" fill="#fff" opacity=".7"/><path d="M15 28h8l2 5H13z" fill="#b8c0c8" stroke="#5a6570"/></svg>',
  dock: '<svg aria-hidden="true" viewBox="0 0 38 38"><path d="M2 22h34v11H2z" fill="#dfe6ee" stroke="#5a6570"/><rect x="5" y="20" width="7" height="8" rx="1.500" fill="#e0305f"/><rect x="13.500" y="12" width="11" height="16" rx="2" fill="#2f7de0"/><path d="M13.500 14q0-2 2-2h7q2 0 2 2v4q-5 3-11 0z" fill="#fff" opacity=".5"/><rect x="26" y="20" width="7" height="8" rx="1.500" fill="#f4a00e"/></svg>'
};
let wallTab = () => {};
function settingsBody() {
  const change = (k, v) => { set[k] = v; save(); paint(); hang(); dock.wake(); };
  const press = (box, on) => [...box.children].forEach((b) => b.tagName === 'BUTTON' && b.setAttribute('aria-pressed', b === on));
  const slider = (label, k, min, max, unit, note) => {
    const out = h('output', {}, set[k] + unit), inp = h('input', { type: 'range', id: 'set-' + k, min, max, value: set[k], oninput: () => { out.textContent = inp.value + unit; change(k, +inp.value); } });
    return h('div', {}, h('div', { class: 'slide' }, h('label', { for: 'set-' + k }, label), inp, out), note && h('p', { class: 'hint' }, note));
  };
  const look = () => {
    const dots = h('div', { class: 'row' });
    COLOURS.forEach(([n, c]) => { const b = h('button', { type: 'button', class: 'dot', title: n, 'aria-label': n, 'aria-pressed': set.accent === c, onclick: () => { change('accent', c); press(dots, b); own.value = c; } }, h('i', { style: '--c:' + c })); dots.append(b); });
    const own = h('input', { type: 'color', id: 'set-accent', value: set.accent, oninput: () => { change('accent', own.value); press(dots, null); } });
    dots.append(h('label', { class: 'well', for: 'set-accent' }, own, 'Your own'));
    const skins = h('div', { class: 'skins' });
    [['pinstripe', 'Pinstripe', 'repeating-linear-gradient(#fff 0 2px,#e9edf1 2px 4px)'], ['metal', 'Brushed metal', 'repeating-linear-gradient(rgba(255,255,255,.3) 0 1px,rgba(0,0,0,.07) 1px 2px),linear-gradient(100deg,#c3c6c9,#e8eaeb 45%,#b8bbbe)'], ['midnight', 'Midnight', 'repeating-linear-gradient(#20252d 0 2px,#2a313b 2px 4px)']]
      .forEach(([k, n, bg]) => { const b = h('button', { type: 'button', 'aria-pressed': set.skin === k, onclick: () => { change('skin', k); press(skins, b); } }, h('i', { style: 'background:' + bg + ' padding-box' }), n); skins.append(b); });
    return h('div', { class: 'set' }, h('div', {}, h('h2', {}, 'Colour of buttons, menus and selections'), dots), h('div', {}, h('h2', {}, 'Windows'), skins),
      h('div', {}, h('button', { type: 'button', class: 'gel', onclick: () => { set = { ...FRESH, places: set.places }; save(); paint(); hang(); dock.wake(); t.show(0); } }, 'Back to the original look')));
  };
  const walls = () => {
    const box = h('div', { class: 'walls' });
    const add = (k, n, bg) => { const b = h('button', { type: 'button', 'aria-pressed': set.wall === k, onclick: () => { change('wall', k); press(box, b); } }, h('i'), n); b.firstChild.style.background = bg; box.append(b); return b; };
    window.WALLPAPERS.forEach((w) => add(w.id, w.name, `url("${w.url}") center / cover`));
    if (picture) add('picture', 'Your picture', `url("${picture}") center / cover`);
    const msg = h('p', { class: 'hint', 'aria-live': 'polite' }, 'Your picture stays in this browser. It is not uploaded anywhere.');
    const file = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: () => file.files[0] && load(file.files[0], (ok, kept) => {
      if (!ok) { msg.textContent = 'That file could not be read as a picture. Try a JPEG or a PNG.'; return; }
      change('wall', 'picture'); t.show(1);
      if (!kept) $('.hint', t.pane).textContent = 'The picture is up, but too big to be remembered until next time.';
    }) });
    const col = h('input', { type: 'color', id: 'set-wallColor', value: set.wallColor, oninput: () => { set.wall = 'colour'; change('wallColor', col.value); press(box, null); } });
    return h('div', { class: 'set' }, box, h('div', {}, h('div', { class: 'row', style: 'gap:14px' }, h('button', { type: 'button', class: 'gel', onclick: () => file.click() }, 'Choose a picture…'), h('label', { class: 'well', for: 'set-wallColor' }, col, 'Plain colour'), file), msg));
  };
  const dockPane = () => h('div', { class: 'set' }, slider('Icon size', 'size', 36, 96, ' px', 'The Dock gets wider with every app. When the screen runs out, the icons shrink to fit.'), slider('Magnification', 'mag', 0, 120, '%', 'How much an icon grows under the pointer.'));
  const t = tabset([{ name: 'Appearance', icon: ART.look, body: look }, { name: 'Wallpaper', icon: ART.wall, body: walls }, { name: 'Dock', icon: ART.dock, body: dockPane }], 'tools');
  wallTab = () => t.show(1);
  return h('div', {}, t.bar, t.pane);
}
function load(file, done) {
  const url = URL.createObjectURL(file), img = new Image();
  img.onerror = () => { URL.revokeObjectURL(url); done(false); };
  img.onload = () => {
    const k = Math.min(1, 2200 / Math.max(img.width, img.height)), c = h('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    picture = c.toDataURL('image/jpeg', .84);
    let kept = true;
    try { localStorage.setItem(KEY + '-picture', picture); } catch (e) { kept = false; }
    done(true, kept);
  };
  img.src = url;
}

/* ---------- desktop icons ---------- */
const desk = $('#desk');
function icons() {
  const list = APPS.map((a) => [a.id, a.name, a.icon]).concat([['readme', 'Read Me', 'icons/readme.svg']], (SITE.links || []).map((l) => ['link:' + l.url, l.name, l.icon, l.url]));
  desk.replaceChildren(...list.map(([id, name, icon, url]) => {
    const e = h('button', { type: 'button', class: 'icon', 'data-id': id, title: url }, stand(icon), h('span', { class: 'label' }, name));
    const start = () => { if (url) return go(url); const r = $('img', e).getBoundingClientRect(); open(id, { x: r.left, y: r.top, w: r.width, h: r.height }); };
    let touch = false, moved = false;
    e.addEventListener('click', (ev) => { if (!moved && (touch || ev.detail === 0)) start(); });
    e.addEventListener('dblclick', () => { if (!touch) start(); });
    e.addEventListener('pointerdown', (ev) => {
      if (ev.button) return;
      touch = ev.pointerType === 'touch'; moved = false;
      if (!e.classList.contains('sel')) select([e]);
      const group = [...desk.querySelectorAll('.icon.sel')].map((x) => [x, x.offsetLeft, x.offsetTop]), sx = ev.clientX, sy = ev.clientY;
      e.setPointerCapture(ev.pointerId);
      const move = (m) => {
        const dx = m.clientX - sx, dy = m.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        moved = true;
        group.forEach(([x, l, t]) => { x.style.left = clamp(l + dx, 0, desk.clientWidth - 104) + 'px'; x.style.top = clamp(t + dy, 0, desk.clientHeight - 100) + 'px'; });
      };
      const stop = () => {
        e.removeEventListener('pointermove', move); e.removeEventListener('pointerup', stop); e.removeEventListener('pointercancel', stop);
        if (moved) { group.forEach(([x]) => { set.places['icon:' + x.dataset.id] = { r: desk.clientWidth - x.offsetLeft, y: x.offsetTop }; }); save(); }
      };
      e.addEventListener('pointermove', move); e.addEventListener('pointerup', stop); e.addEventListener('pointercancel', stop);
    });
    return e;
  }));
  arrange();
}
function arrange() {
  const H = desk.clientHeight - dock.height() - 10, rows = Math.max(1, Math.floor(H / 112));
  [...desk.querySelectorAll('.icon')].forEach((e, i) => {
    const p = set.places['icon:' + e.dataset.id];
    e.style.left = clamp(desk.clientWidth - (p ? p.r : 118 + Math.floor(i / rows) * 108), 0, desk.clientWidth - 104) + 'px';
    e.style.top = clamp(p ? p.y : 12 + (i % rows) * 112, 0, Math.max(0, desk.clientHeight - 100)) + 'px';
  });
}
function select(list) { desk.querySelectorAll('.icon').forEach((e) => e.classList.toggle('sel', list.includes(e))); }
desk.addEventListener('pointerdown', (e) => {
  if (e.target !== desk || e.button) return;
  select([]);
  focus(null);
  if (e.pointerType !== 'mouse') return;
  const b = h('div', { id: 'band' }), sx = e.clientX, sy = e.clientY;
  desk.append(b);
  desk.setPointerCapture(e.pointerId);
  const move = (m) => {
    const l = Math.min(sx, m.clientX), t = Math.min(sy, m.clientY), r = Math.max(sx, m.clientX), q = Math.max(sy, m.clientY);
    b.style.cssText = `left:${l}px;top:${t}px;width:${r - l}px;height:${q - t}px`;
    select([...desk.querySelectorAll('.icon')].filter((x) => { const k = x.getBoundingClientRect(); return k.left < r && k.right > l && k.top < q && k.bottom > t; }));
  };
  const stop = () => { b.remove(); desk.removeEventListener('pointermove', move); desk.removeEventListener('pointerup', stop); desk.removeEventListener('pointercancel', stop); };
  desk.addEventListener('pointermove', move); desk.addEventListener('pointerup', stop); desk.addEventListener('pointercancel', stop);
});

/* ---------- menus ---------- */
const go = (url) => { const a = h('a', { href: url, target: '_blank', rel: 'noopener' }); document.body.append(a); a.click(); a.remove(); };
function tidy() {
  for (const k in set.places) if (k.startsWith('icon:')) delete set.places[k];
  save();
  arrange();
  const a = area();
  [...wins.values()].filter((w) => !w.mini && !w.busy).sort((x, y) => x.el.style.zIndex - y.el.style.zIndex).forEach((w, i) => {
    const r = place(w);
    w.el.classList.add('glide');
    put(w, { w: Math.min(r.w, a.w - 16), h: Math.min(r.h, a.h - 16), x: 8 + i * 34, y: a.y + 8 + i * 34 });
    setTimeout(() => { w.el.classList.remove('glide'); remember(w); }, 340);
  });
}
const wallpaper = () => { open('settings'); wallTab(); };
const entries = {
  drop: () => [['About This Mac', () => open('about')], '-', ['Settings…', () => open('settings')], ['Change wallpaper…', wallpaper], '-', ['Restart', () => location.reload()]],
  first: () => active && active.app
    ? [['Download ' + active.title, () => go(active.app.download), !active.app.download], ['View on GitHub', () => go(active.app.github), !active.app.github], '-', ['Close ' + active.title, () => close(active)]]
    : [['Read Me', () => open('readme')], ['Clean up', tidy], '-', [SITE.owner + ' on GitHub', () => go(SITE.github)]],
  Apps: () => APPS.map((a) => [a.name, () => open(a.id), false, a.icon]),
  Window: () => {
    const list = [...wins.values()];
    return [['Minimise', () => minimise(active), !active], ['Zoom', () => zoom(active), !active], ['Clean up', tidy], '-', ...(list.length ? list.map((w) => [w.title, () => open(w.id), false, w.icon]) : [['No open windows', null, true]])];
  }
};
let openMenu = null;
function build(list) {
  return h('div', { class: 'menu', role: 'menu' }, list.map((m) => m === '-' ? h('hr') : h('button', { type: 'button', role: 'menuitem', disabled: !!m[2], onclick: () => { shut(true); m[1](); } }, m[3] && h('img', { src: m[3], alt: '' }), m[0])));
}
function shut(fade) {
  if (!openMenu) return;
  const { menu, button } = openMenu;
  openMenu = null;
  if (button) button.setAttribute('aria-expanded', 'false');
  if (fade && !calm()) { menu.classList.add('bye'); setTimeout(() => menu.remove(), 190); } else menu.remove();
}
function pull(button, key) {
  shut();
  const menu = build(entries[key]());
  button.after(menu);
  button.setAttribute('aria-expanded', 'true');
  openMenu = { menu, button };
  const over = menu.getBoundingClientRect().right - innerWidth + 6;
  if (over > 0) menu.style.left = -over + 'px';
}
function menubar() {
  const bar = $('#menubar'), first = active ? active.title : SITE.name;
  if (bar.children.length) { $('.m:nth-child(2) > button', bar).textContent = first; return; }
  [['drop', null], ['first', first], ['Apps', 'Apps'], ['Window', 'Window']].forEach(([key, text]) => {
    const b = h('button', { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-label': text ? null : SITE.name + ' menu' }, text || h('img', { src: 'icons/drop.svg', alt: '' }));
    b.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); openMenu && openMenu.button === b ? shut() : pull(b, key); });
    b.addEventListener('click', (e) => { if (e.detail === 0) { pull(b, key); const f = $('button:not(:disabled)', openMenu.menu); f && f.focus(); } });
    b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && openMenu && openMenu.button && openMenu.button !== b) pull(b, key); });
    bar.append(h('div', { class: 'm' }, b));
  });
  const day = h('span', { class: 'day' }), time = h('span');
  bar.append(h('div', { id: 'clock' }, day, time));
  const tick = () => { const d = new Date(); day.textContent = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + '  '; time.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
  tick();
  setInterval(tick, 5000);
}
addEventListener('pointerdown', (e) => { if (openMenu && !e.target.closest('.menu, #menubar')) shut(true); }, true);
addEventListener('contextmenu', (e) => {
  if (e.target !== desk) return;
  e.preventDefault();
  shut();
  const menu = build([['Change wallpaper…', wallpaper], ['Settings…', () => open('settings')], '-', ['Clean up', tidy], ['About This Mac', () => open('about')]]);
  menu.classList.add('free');
  document.body.append(menu);
  menu.style.left = Math.min(e.clientX, innerWidth - menu.offsetWidth - 6) + 'px';
  menu.style.top = Math.min(e.clientY, innerHeight - menu.offsetHeight - 6) + 'px';
  openMenu = { menu, button: null };
});
addEventListener('keydown', (e) => {
  if (openMenu) {
    const list = [...openMenu.menu.querySelectorAll('button:not(:disabled)')], n = list.indexOf(document.activeElement);
    if (e.key === 'Escape') { const b = openMenu.button; shut(true); b && b.focus(); }
    else if (e.key === 'ArrowDown') list[(n + 1) % list.length].focus();
    else if (e.key === 'ArrowUp') list[(n - 1 + list.length) % list.length].focus();
    else return;
    e.preventDefault();
  } else if (e.key === 'Escape' && active) close(active);
});

/* ---------- start ---------- */
let W0 = innerWidth;
addEventListener('resize', () => {
  arrange();
  for (const w of wins.values()) {
    if (w.mini || w.busy) continue;
    const r = place(w), a = area();
    if (w.zoomed) put(w, { x: a.x + 4, y: a.y + 4, w: a.w - 8, h: a.h - 8 });
    else put(w, { w: Math.min(r.w, a.w), h: Math.min(r.h, innerHeight - a.y), x: clamp(r.x + (innerWidth - W0) / 2, 90 - r.w, innerWidth - 90), y: clamp(r.y, a.y, innerHeight - 60) });
  }
  W0 = innerWidth;
});
paint();
hang();
menubar();
dock.sync();
icons();
const asked = decodeURIComponent(location.hash.slice(1)); // …/tidepool/#loopce opens that app
const known = (id) => APPS.some((a) => a.id === id) || ['settings', 'readme', 'about'].includes(id);
if (known(asked)) setTimeout(() => open(asked), calm() ? 0 : 650); // without a name in the address, every window starts closed
addEventListener('hashchange', () => { const id = decodeURIComponent(location.hash.slice(1)); if (known(id)) open(id); });
})();
