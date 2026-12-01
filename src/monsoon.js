import { animate } from 'animejs';
import { reduced, esc } from '@/ui.js';
import { drawIndia } from '@/map.js';
import { fmtMMDD } from '@/data.js';

const NS = 'http://www.w3.org/2000/svg';
const MODES = {
  onset: { from: '05-25', to: '07-15', ms: 7000 },
  withdrawal: { from: '09-15', to: '10-15', ms: 5000 },
};

const toDay = (mmdd) => {
  const [m, d] = mmdd.split('-').map(Number);
  return Date.UTC(2026, m - 1, d) / 86400000;
};
const fromDay = (n) => new Date(n * 86400000).toISOString().slice(5, 10);

const CLOUD = `<path class="cloud" d="M-16 6h32a8 8 0 0 0-3-15.4A11 11 0 0 0 -7-8a7.5 7.5 0 0 0-9 14z" fill="#FFF3DC" stroke="#170B26" stroke-width="3" stroke-linejoin="round"/>
  <g class="drops" stroke="#3FA9F5" stroke-width="3" stroke-linecap="round"><path d="M-8 11l-2 5M0 11l-2 5M8 11l-2 5"/></g>`;

export function createMonsoon(root, data, geo) {
  const stations = data.monsoon.stations;
  root.innerHTML = `
    <div class="monsoon__panel card">
      <div class="monsoon__top">
        <h2 class="monsoon__title">Monsoon race<small>Normal dates the rain reaches each city</small></h2>
        <p class="monsoon__date" aria-live="off" id="monsoon-date">${fmtMMDD(MODES.onset.from)}</p>
      </div>
      <div class="monsoon__btns">
        <button type="button" class="btn btn--primary" data-mode="onset">Play the monsoon</button>
        <button type="button" class="btn btn--mango" data-mode="withdrawal">Play withdrawal</button>
      </div>
      <p class="monsoon__score" aria-live="polite"></p>
      <ol class="monsoon__ticker" aria-label="Latest cities"></ol>
    </div>
    <div class="monsoon__map"><p class="monsoon__latest sticker tilt-l"></p></div>`;

  const mapBox = root.querySelector('.monsoon__map');
  const latest = root.querySelector('.monsoon__latest');
  const dateEl = root.querySelector('.monsoon__date');
  const score = root.querySelector('.monsoon__score');
  const ticker = root.querySelector('.monsoon__ticker');
  const buttons = [...root.querySelectorAll('[data-mode]')];

  const { svg, projection } = drawIndia(mapBox, geo, { fill: () => '#FFE39A', label: 'Map of India with monsoon stations' });
  mapBox.appendChild(latest);
  const splashLayer = document.createElementNS(NS, 'g');
  const stationLayer = document.createElementNS(NS, 'g');
  svg.append(splashLayer, stationLayer);

  const items = [...stations]
    .sort((a, b) => b.lat - a.lat)
    .map((s) => {
      const [x, y] = projection([s.lng, s.lat]);
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'station');
      g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      const anchor = x > 420 ? 'end' : 'start';
      const dx = anchor === 'end' ? -18 : 18;
      g.innerHTML = `${CLOUD}<text class="lbl" x="${dx}" y="4" text-anchor="${anchor}" fill="#170B26"></text>`;
      stationLayer.appendChild(g);
      return { s, g, x, y, lbl: g.querySelector('.lbl'), state: '' };
    });

  let mode = '';
  let day = -1;
  let playing = null;

  function splash(it) {
    if (reduced) return;
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('class', 'splash');
    c.setAttribute('cx', it.x);
    c.setAttribute('cy', it.y);
    c.setAttribute('r', 4);
    splashLayer.appendChild(c);
    animate(c, { r: [4, 34], opacity: [1, 0], duration: 900, ease: 'outQuad', onComplete: () => c.remove() });
    animate(it.g.querySelector('.cloud'), { scale: [1.6, 1], duration: 700, ease: 'outElastic(1, .5)' });
  }

  function pushTicker(text, dry) {
    ticker.insertAdjacentHTML('afterbegin', `<li class="${dry ? 'dry' : ''}">${text}</li>`);
    while (ticker.children.length > 5) ticker.lastElementChild.remove();
  }

  function setMode(next) {
    if (next === mode) return;
    mode = next;
    day = -1;
    ticker.innerHTML = '';
    latest.textContent = '';
    items.forEach((it) => {
      it.state = '';
      it.g.setAttribute('class', 'station');
      it.lbl.textContent =
        next === 'onset' ? `${it.s.city} ${fmtMMDD(it.s.onset)}` : it.s.withdrawal ? `${it.s.city} ${fmtMMDD(it.s.withdrawal)}` : `${it.s.city}: NE monsoon`;
    });
  }

  function render(d, { animateIn = true } = {}) {
    const { from } = MODES[mode];
    const cur = fromDay(toDay(from) + d);
    const forward = d > day;
    day = d;
    dateEl.textContent = fmtMMDD(cur);
    let wet = 0;
    let fresh = null;
    items.forEach((it) => {
      let next;
      if (mode === 'onset') next = it.s.onset <= cur ? 'is-wet' : '';
      else if (!it.s.withdrawal) next = 'is-ne';
      else next = it.s.withdrawal <= cur ? 'is-dry' : 'is-wet';
      if (next === 'is-wet' || next === 'is-ne') wet++;
      if (next !== it.state) {
        const changedToEvent = mode === 'onset' ? next === 'is-wet' : next === 'is-dry';
        it.state = next;
        it.g.setAttribute('class', `station ${next}`);
        if (changedToEvent && forward) {
          fresh = it;
          if (animateIn) splash(it);
          const when = fmtMMDD(mode === 'onset' ? it.s.onset : it.s.withdrawal);
          pushTicker(`<span>${esc(it.s.city)}</span><span>${esc(when)}</span>`, mode !== 'onset');
        }
      }
    });
    if (fresh) {
      latest.textContent = mode === 'onset' ? `Splash! Rain reaches ${fresh.s.city} on ${fmtMMDD(fresh.s.onset)}` : `Rain says bye to ${fresh.s.city} on ${fmtMMDD(fresh.s.withdrawal)}`;
    }
    const total = items.length;
    score.textContent =
      mode === 'onset' ? `${wet} of ${total} cities have the monsoon` : `${total - wet} of ${total} cities: monsoon has left (green clouds switch to the northeast monsoon)`;
  }

  const span = (m) => toDay(MODES[m].to) - toDay(MODES[m].from);

  function play(m) {
    playing?.pause();
    setMode(m);
    buttons.forEach((b) => b.classList.toggle('is-active', b.dataset.mode === m));
    const total = span(m);
    if (reduced) {
      render(total, { animateIn: false });
      return;
    }
    const obj = { d: 0 };
    render(0);
    playing = animate(obj, {
      d: total,
      duration: MODES[m].ms,
      ease: 'linear',
      onUpdate: () => {
        const d = Math.round(obj.d);
        if (d !== day) render(d);
      },
      onComplete: () => {
        playing = null;
        buttons.forEach((b) => b.classList.remove('is-active'));
      },
    });
  }

  buttons.forEach((b) => b.addEventListener('click', () => play(b.dataset.mode)));

  setMode('onset');
  render(0, { animateIn: false });

  return {
    scrub(p) {
      if (playing) return;
      setMode('onset');
      const d = Math.round(Math.max(0, Math.min(1, p / 0.85)) * span('onset'));
      if (d !== day) render(d);
    },
    showAll() {
      setMode('onset');
      render(span('onset'), { animateIn: false });
    },
  };
}
