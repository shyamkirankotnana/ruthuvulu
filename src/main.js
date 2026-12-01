import '@/styles/base.css';
import '@/styles/story.css';
import '@/styles/tools.css';
import { initSmoothScroll, initSquash, initReveals, initParallax, createAlbum, scrollToTarget, esc, ScrollTrigger } from '@/ui.js';
import { loadCalendar, loadGeo } from '@/data.js';
import { initHero } from '@/wheel.js';
import { initStory } from '@/story.js';
import { initExplore } from '@/map.js';
import { initTimeline } from '@/timeline.js';
import { initQuiz } from '@/quiz.js';

function initCredits(meta) {
  if (meta?.note) document.getElementById('credits-note').textContent = meta.note;
  const list = document.getElementById('credits-list');
  const safe = (u) => (/^https?:\/\//i.test(u) ? u : '#');
  list.innerHTML = (meta?.sources || [])
    .map((s) => `<li><a href="${esc(safe(s.url))}" target="_blank" rel="noopener noreferrer">${esc(s.what)}</a></li>`)
    .join('');
}

function initLangChips(onChange) {
  const chips = [...document.querySelectorAll('.chip[data-lang]')];
  chips.forEach((chip) =>
    chip.addEventListener('click', () => {
      chips.forEach((c) => {
        const on = c === chip;
        c.classList.toggle('is-on', on);
        c.setAttribute('aria-pressed', String(on));
      });
      onChange(chip.dataset.lang);
    })
  );
}

function showLoadError() {
  const msg = document.getElementById('out-of-range');
  msg.textContent = 'The season calendar could not load right now. Check your connection and refresh the page. The guide below still works.';
  msg.hidden = false;
  document.getElementById('now-en').textContent = 'Calendar data unavailable';
  ['story', 'explore', 'timeline', 'quiz'].forEach((id) => document.getElementById(id)?.setAttribute('hidden', ''));
}

async function main() {
  initSquash();
  const lenis = initSmoothScroll();

  document.querySelectorAll('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      scrollToTarget(lenis, target);
    })
  );

  let data, geo;
  try {
    [data, geo] = await Promise.all([loadCalendar(), loadGeo()]);
  } catch {
    showLoadError();
    return;
  }

  initCredits(data.meta);
  const stamp = createAlbum(data.ritus);
  let story = null;
  const hero = initHero(data, { onPick: (i) => story?.goToRitu(i) });
  story = initStory(data, geo, { stamp, lenis });
  initLangChips((lang) => {
    hero.wheel.setLang(lang);
    story.setLang(lang);
  });
  initExplore(data, geo, { lenis });
  initTimeline(data);
  initQuiz(data);
  initReveals();
  initParallax();

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

main();
