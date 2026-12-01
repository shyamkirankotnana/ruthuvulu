import { gsap, ScrollTrigger, reduced, esc } from '@/ui.js';
import { createWheel, POINTER_SVG } from '@/wheel.js';
import { createMonsoon } from '@/monsoon.js';
import { SKY, ICON, sceneArt, leavesHtml } from '@/art.js';
import { fmtRange, rituSpan, yearFor, todayIST, currentRitu } from '@/data.js';

const yearLabel = (y) => `${y.en} ${y.start.slice(0, 4)}-${y.end.slice(2, 4)}`;

function sceneCard(ritu, i, total, year, isNow) {
  const span = rituSpan(year, ritu.id);
  const extra = span && span.months.length > 2 ? `<small>${span.months.length} lunar months this year (includes ${esc(span.months.find((m) => m.en.startsWith('Adhika'))?.en || 'an extra month')})</small>` : '';
  const months = ritu.months_te
    .map((te, k) => `<span class="month-pill" style="--rc:${esc(ritu.colour)}22"><span lang="te">${esc(te)}</span><span>${esc(ritu.months_en[k] || '')}</span></span>`)
    .join('');
  return `<div class="scene__card card">
    <div class="scene__tags"><span class="tag">Ritu ${i + 1} of ${total}</span>${isNow ? '<span class="tag tag--here">You are here</span>' : ''}</div>
    <h2 class="scene__te" lang="te">${esc(ritu.te)}</h2>
    <p class="scene__en">${esc(ritu.en)}<small>${esc(ritu.english)}</small></p>
    <div class="scene__months">${months}</div>
    <p class="scene__dates">${span ? esc(fmtRange(span.start, span.end)) : 'Not in this year'}<small>${esc(yearLabel(year))} (<span lang="te">${esc(year.te)}</span>)</small>${extra}</p>
    <div class="scene__line">${ICON.sky}<p><b>Sky</b>${esc(ritu.sky)}</p></div>
    <div class="scene__line">${ICON.farm}<p><b>Farm</b>${esc(ritu.farm)}</p></div>
    <div class="fests" aria-label="Festivals">${ritu.festivals.map((f) => `<span class="fest">${esc(f)}</span>`).join('')}</div>
  </div>`;
}

export function initStory(data, geo, { stamp, lenis }) {
  const section = document.getElementById('story');
  const stage = document.getElementById('story-stage');
  const today = todayIST();
  const year = yearFor(data, today);
  const nowId = currentRitu(data, today)?.ritu.id;
  const ritus = data.ritus;
  const monsoonAfter = Math.max(0, ritus.findIndex((r) => r.id === 'grishma'));

  const steps = [];
  ritus.forEach((r, i) => {
    steps.push({ type: 'ritu', ritu: r, index: i, len: 1 });
    if (i === monsoonAfter) steps.push({ type: 'monsoon', index: i + 0.5, len: 2.2 });
  });
  let acc = 0;
  steps.forEach((s) => {
    s.start = acc;
    acc += s.len;
  });
  const units = acc;

  stage.innerHTML =
    steps
      .map((s, k) => {
        if (s.type === 'monsoon') {
          return `<article class="scene scene--monsoon" data-step="${k}" style="--scene-sky:${SKY.monsoon}" aria-label="Monsoon race">${sceneArt('monsoon')}<div class="monsoon" id="monsoon-root"></div></article>`;
        }
        const r = s.ritu;
        const fx = r.id === 'shishira' ? leavesHtml(reduced ? 0 : 14) : r.id === 'varsha' ? '<canvas class="scene__rain"></canvas>' : '';
        return `<article class="scene scene--${esc(r.id)}" data-step="${k}" data-ritu="${esc(r.id)}" style="--scene-sky:${SKY[r.id] || r.colour}">
          ${sceneArt(r.id)}<div class="scene__fx">${fx}</div>${sceneCard(r, s.index, ritus.length, year, r.id === nowId)}</article>`;
      })
      .join('') +
    `<div class="mini-wheel" aria-hidden="true">${POINTER_SVG}<div class="wheel"></div></div>
     <p class="story__step" id="story-step"></p>
     <div class="story__bar"><i></i></div>`;

  const scenes = [...stage.querySelectorAll('.scene')];
  const mini = stage.querySelector('.mini-wheel');
  const wheel = createWheel(mini.querySelector('.wheel'), ritus);
  const stepLabel = document.getElementById('story-step');
  const bar = stage.querySelector('.story__bar i');
  const monsoon = createMonsoon(document.getElementById('monsoon-root'), data, geo);

  let rain = null;
  let rainLoading = null;
  const rainCanvas = stage.querySelector('.scene__rain');
  const loadRain = () => {
    if (reduced || !rainCanvas || rainLoading) return rainLoading;
    rainLoading = import('@/rain.js')
      .then(({ createRain }) => (rain = createRain(rainCanvas)))
      .catch(() => rainCanvas.remove());
    return rainLoading;
  };

  let active = -1;
  function activate(k) {
    if (k === active) return;
    active = k;
    const s = steps[k];
    scenes.forEach((el, j) => el.classList.toggle('is-active', j === k));
    wheel.rotateTo(s.index, { duration: 0.9 });
    mini.classList.toggle('is-hidden', s.type === 'monsoon');
    stepLabel.textContent = s.type === 'monsoon' ? 'Monsoon race' : `Season ${s.index + 1}/${ritus.length}`;
    if (s.type === 'ritu') stamp(s.ritu.id);
    if (k >= monsoonAfter) loadRain();
    const isVarsha = s.type === 'ritu' && s.ritu.id === 'varsha';
    if (isVarsha) loadRain()?.then(() => rain?.start());
    else rain?.stop();
  }

  let trigger = null;

  if (reduced) {
    section.classList.add('story--static');
    scenes.forEach((el) => el.classList.add('is-active'));
    monsoon.showAll();
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && e.target.dataset.ritu && stamp(e.target.dataset.ritu)),
      { threshold: 0.4 }
    );
    scenes.forEach((el) => io.observe(el));
  } else {
    activate(0);
    trigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${units * window.innerHeight}`,
      pin: true,
      scrub: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const u = Math.min(units - 0.0001, self.progress * units);
        const k = steps.findIndex((s) => u >= s.start && u < s.start + s.len);
        if (k >= 0) {
          if (self.isActive) activate(k);
          if (steps[k].type === 'monsoon') monsoon.scrub((u - steps[k].start) / steps[k].len);
        }
        gsap.set(bar, { scaleX: self.progress });
      },
    });
  }

  function goToRitu(i) {
    const k = steps.findIndex((s) => s.type === 'ritu' && s.index === i);
    if (k < 0) return;
    if (trigger) {
      const y = trigger.start + ((steps[k].start + 0.35) / units) * (trigger.end - trigger.start);
      if (lenis) lenis.scrollTo(y, { duration: 1.6 });
      else window.scrollTo({ top: y });
    } else {
      scenes[k].scrollIntoView();
    }
  }

  return { setLang: wheel.setLang, goToRitu };
}
