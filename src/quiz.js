import { esc, pop, toast, confetti } from '@/ui.js';
import { fmtDate, fmtMMDD, rituSpan, sortedOnsets } from '@/data.js';

const URL_SHARE = 'https://shyamkotnana.com/tools/ruthuvulu/';
const TITLES = ['Rain rookie', 'Rain rookie', 'Season spotter', 'Season spotter', 'Ritu ranger', 'Ritu ranger', 'Ritu master'];

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function pickOthers(pool, answer, n = 3) {
  return shuffle(pool.filter((x) => x !== answer)).slice(0, n);
}

function buildQuestions(data) {
  const qs = [];
  const ritus = data.ritus;
  const rituNames = ritus.map((r) => r.en);

  const sank = ritus.find((r) => r.festivals.some((f) => /sankranti/i.test(f)));
  if (sank) qs.push({ q: 'Sankranti falls in which ritu?', answer: sank.en, options: [sank.en, ...pickOthers(rituNames, sank.en)], why: `Sankranti is a ${sank.en} (${sank.english.toLowerCase()}) festival, in the months ${sank.months_en.join(' and ')}.` });

  const onsets = sortedOnsets(data);
  const first = onsets[0];
  const last = onsets[onsets.length - 1];
  const cityPool = onsets.map((s) => s.city);
  qs.push({ q: 'Which city normally gets the monsoon first?', answer: first.city, options: [first.city, ...pickOthers(cityPool.slice(Math.floor(cityPool.length / 2)), first.city)], why: `${first.city} (${first.state}) gets the southwest monsoon around ${fmtMMDD(first.onset)}.` });

  const yas = data.regions.flatMap((r) => r.seasons).find((s) => /yasangi/i.test(s.name));
  if (yas) {
    const answer = yas.name.split('/').pop().trim();
    const opts = ['Kharif', 'Rabi', 'Zaid'];
    if (!opts.includes(answer)) opts[0] = answer;
    qs.push({ q: 'In Telangana, Yasangi is which crop season?', answer, options: opts, why: `Yasangi is the ${answer} season: sown ${yas.sow}, harvested ${yas.harvest}.` });
  }

  const shr = ritus.find((r) => r.months_en.includes('Shravana'));
  if (shr) qs.push({ q: 'Shravana masam belongs to which ritu?', answer: shr.en, options: [shr.en, ...pickOthers(rituNames, shr.en)], why: `${shr.en} (${shr.english.toLowerCase()}) is made of ${shr.months_en.join(' and ')}.` });

  qs.push({ q: 'Which city is the last to get the monsoon?', answer: last.city, options: [last.city, ...pickOthers(cityPool.slice(0, Math.ceil(cityPool.length / 2)), last.city)], why: `${last.city} waits until about ${fmtMMDD(last.onset)}${last.withdrawal ? ` and the rain leaves again by ${fmtMMDD(last.withdrawal)}` : ''}.` });

  const y2 = data.years.find((y) => y.start.startsWith('2027'));
  const span = y2 && rituSpan(y2, 'vasanta');
  if (span) {
    const answer = fmtDate(span.start);
    const pool = [...data.years.flatMap((y) => y.months.map((m) => m.start))].filter((d) => d >= '2027-01-01' && d <= '2027-06-30').map((d) => fmtDate(d));
    qs.push({ q: `When does Vasanta ritu start in ${y2.en} (2027)?`, answer, options: [answer, ...pickOthers(pool, answer)], why: `${y2.en} begins with Chaitra on ${answer}, which is Ugadi and the first day of Vasanta.` });
  }

  return qs.slice(0, 6).map((q) => ({ ...q, options: shuffle(q.options) }));
}

export function initQuiz(data) {
  const box = document.getElementById('quiz-box');
  let qs, i, score, streak, best;

  function start() {
    qs = buildQuestions(data);
    i = 0;
    score = 0;
    streak = 0;
    best = 0;
    render();
  }

  const dots = () =>
    qs.map((q, k) => `<i class="${q.result === true ? 'ok' : q.result === false ? 'no' : k === i ? 'cur' : ''}"></i>`).join('');

  function render() {
    const q = qs[i];
    box.innerHTML = `<div class="quiz__top">
        <span class="pill">Question ${i + 1} of ${qs.length}</span>
        <div class="quiz__dots" aria-hidden="true">${dots()}</div>
        ${streak >= 2 ? `<span class="streak">${streak} in a row</span>` : ''}
      </div>
      <h3 class="quiz__q">${esc(q.q)}</h3>
      <div class="quiz__opts">${q.options.map((o) => `<button type="button" class="btn" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
      <div class="quiz__feedback" aria-live="polite"></div>`;
    box.querySelectorAll('.quiz__opts .btn').forEach((b) => b.addEventListener('click', () => answer(b)));
  }

  function answer(btn) {
    const q = qs[i];
    const ok = btn.dataset.o === q.answer;
    q.result = ok;
    if (ok) {
      score++;
      streak++;
      best = Math.max(best, streak);
    } else streak = 0;
    box.querySelectorAll('.quiz__opts .btn').forEach((b) => {
      b.disabled = true;
      if (b.dataset.o === q.answer) b.classList.add('ok');
      else if (b === btn) b.classList.add('no');
    });
    box.querySelector('.quiz__dots').innerHTML = dots();
    const fb = box.querySelector('.quiz__feedback');
    const lastQ = i === qs.length - 1;
    fb.innerHTML = `<p class="bubble${ok ? '' : ' no'}"><b>${ok ? 'Correct!' : `Not quite. It's ${esc(q.answer)}.`}</b> ${esc(q.why)}</p>
      <button type="button" class="btn btn--primary btn--small">${lastQ ? 'See my badge' : 'Next question'}</button>`;
    pop(fb.querySelector('.bubble'), 0.7);
    if (ok) {
      const r = btn.getBoundingClientRect();
      confetti(r.left + r.width / 2, r.top, 24);
    }
    const next = fb.querySelector('.btn');
    next.addEventListener('click', () => {
      i++;
      if (i < qs.length) render();
      else result();
    });
    next.focus({ preventScroll: true });
  }

  function result() {
    const title = TITLES[Math.round((score / qs.length) * 6)];
    const share = `I scored ${score}/${qs.length} on the RUTHUVULU ritu quiz and earned "${title}". India's 6 seasons, monsoon and crop calendar: ${URL_SHARE}`;
    box.innerHTML = `<div class="quiz__result">
      <div class="badge" role="img" aria-label="Score ${score} out of ${qs.length}: ${esc(title)}"><div class="badge__inner"><span class="badge__score">${score}/${qs.length}</span><span class="badge__title">${esc(title)}</span></div></div>
      <p>${best >= 3 ? `Best streak: ${best} in a row. ` : ''}${score === qs.length ? 'Perfect score!' : 'Scroll up, explore a little more and try again.'}</p>
      <div class="btns"><button type="button" class="btn btn--mango" data-act="copy">Copy my score</button><button type="button" class="btn" data-act="again">Play again</button></div>
    </div>`;
    const badge = box.querySelector('.badge');
    pop(badge, 0.3);
    if (score === qs.length) {
      const r = badge.getBoundingClientRect();
      confetti(r.left + r.width / 2, r.top + r.height / 2, 90);
    }
    box.querySelector('[data-act="again"]').addEventListener('click', start);
    box.querySelector('[data-act="copy"]').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(share);
        toast('Score copied. Paste it anywhere to share!');
      } catch {
        window.prompt('Copy your score:', share);
      }
    });
  }

  start();
}
