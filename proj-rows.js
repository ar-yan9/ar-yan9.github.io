/* Projects section preview: two auto-scrolling rows of the same cards.
   Builds on top of projects.js (which creates the cards). If this file does not
   run, or throws, the bento grid from projects.css stays exactly as it is. */
(() => {
'use strict';
const wall = document.querySelector('.project-wall');
if (!wall) return;
const cards = [...wall.children].filter(c => c.classList.contains('project-frame-card'));
if (cards.length < 3) return;

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 520px)');
const wrap = wall.parentElement;
const speed = () => (narrow.matches ? 24 : innerWidth <= 900 ? 38 : 52); /* px per second */

function cloneCopy(copy) {
  const c = copy.cloneNode(true);
  c.classList.add('proj-clone');
  c.setAttribute('aria-hidden', 'true');
  c.querySelectorAll('button,a').forEach(el => { el.tabIndex = -1; });
  c.querySelectorAll('.project-cover').forEach(cv => cv.classList.add('is-live'));
  return c;
}

let rows = [];
try {
  const first = cards[0];
  first.classList.add('proj-featured');
  const sets = [[], []];
  cards.forEach((c, i) => sets[i % 2].push(c));

  rows = sets.map((set, ri) => {
    const row = document.createElement('div');
    row.className = 'proj-row';
    row.dataset.dir = ri ? 'right' : 'left';
    const track = document.createElement('div');
    track.className = 'proj-track';
    row.append(track);
    wall.append(row);
    const copy = document.createElement('div');
    copy.className = 'proj-copy';
    set.forEach(c => copy.append(c));
    track.append(copy);
    return { track, copy };
  });
  wall.classList.add('proj-rows');
} catch (e) {
  wall.classList.remove('proj-rows');
  return;
}

function contentWidth() {
  const cs = getComputedStyle(wrap);
  return Math.max(240, wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
}

function layout() {
  const w = contentWidth();
  const gap = narrow.matches ? 20 : 30;
  const cardW = narrow.matches ? w : Math.round((w - gap) / 2);
  wall.style.setProperty('--proj-gap', gap + 'px');
  wall.style.setProperty('--proj-card-w', cardW + 'px');
  wall.style.setProperty('--proj-featured-w', Math.round(w) + 'px');

  rows.forEach(({ track, copy }) => {
    const copyW = copy.getBoundingClientRect().width || 1;
    /* even number of copies: the loop shifts exactly half the track, so every
       copy must be equal and the remaining half has to cover the viewport. */
    let n = 2;
    while ((n / 2) * copyW < innerWidth) n += 2;
    while (track.children.length < n) track.append(cloneCopy(copy));
    while (track.children.length > n) track.lastElementChild.remove();
    const dur = ((n / 2) * copyW) / speed();
    track.style.setProperty('--proj-dur', Math.max(10, dur).toFixed(2) + 's');
  });
}

layout();
addEventListener('load', layout);
let t;
addEventListener('resize', () => { clearTimeout(t); t = setTimeout(layout, 180); });
})();
