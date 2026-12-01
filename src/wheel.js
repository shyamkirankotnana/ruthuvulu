import { gsap, reduced, esc, textOn, countTo, pop } from '@/ui.js';
import { GLYPH } from '@/art.js';
import { currentRitu, coverage, daysLeft, fmtDate, fmtRange, findMonth, rituById, todayIST } from '@/data.js';

const R = 190;
const pt = (r, deg) => {
  const a = (deg * Math.PI) / 180;
  return `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
};

export const POINTER_SVG = `<svg class="wheel-pointer" viewBox="0 0 60 70" aria-hidden="true"><path d="M30 66 6 18a26 26 0 1 1 48 0z" fill="#FF3D81" stroke="#170B26" stroke-width="5" stroke-linejoin="round"/><circle cx="30" cy="24" r="8" fill="#FFF3DC" stroke="#170B26" stroke-width="4"/></svg>`;

function labelSvg(ritu, lang, fill) {
  if (lang === 'en') {
    return `<text class="lbl-en" y="-122" text-anchor="middle" fill="${fill}" font-size="${ritu.en.length > 7 ? 16 : 19}">${esc(ritu.en.toUpperCase())}</text>
      <text y="-100" text-anchor="middle" fill="${fill}" font-size="12" font-family="Space Grotesk, sans-serif">${esc(ritu.english)}</text>`;
  }
  const words = (ritu[lang] || ritu.te).split(' ');
  const cls = lang === 'te' ? 'lbl-te' : 'lbl-x';
  if (words.length === 1) return `<text class="${cls}" y="-110" text-anchor="middle" fill="${fill}" font-size="24">${esc(words[0])}</text>`;
  return `<text class="${cls}" y="-122" text-anchor="middle" fill="${fill}" font-size="28">${esc(words[0])}</text>
    <text class="${cls}" y="-94" text-anchor="middle" fill="${fill}" font-size="16">${esc(words.slice(1).join(' '))}</text>`;
}

export function createWheel(container, ritus, { lang = 'te', onPick } = {}) {
  const segs = ritus
    .map((r, i) => {
      const a = i * 60;
      const fill = textOn(r.colour);
      return `<g class="seg" data-i="${i}" role="button" tabindex="-1" aria-label="${esc(r.en)}">
        <path d="M0 0 L${pt(R, a - 30)} A${R} ${R} 0 0 1 ${pt(R, a + 30)} Z" fill="${esc(r.colour)}" stroke="#170B26" stroke-width="5" stroke-linejoin="round"/>
        <path d="M${pt(172, a - 24)} A172 172 0 0 1 ${pt(172, a - 6)}" fill="none" stroke="#FFF3DC" stroke-width="7" stroke-linecap="round" opacity=".45"/>
        <g transform="rotate(${a})">
          <g transform="translate(0 -158)">${GLYPH[r.id] || ''}</g>
          <g class="lbl" data-fill="${fill}">${labelSvg(r, lang, fill)}</g>
        </g>
      </g>`;
    })
    .join('');
  const bulbs = Array.from({ length: 12 }, (_, i) => `<circle class="bulb" cx="${pt(201, i * 30 + 30).split(' ')[0]}" cy="${pt(201, i * 30 + 30).split(' ')[1]}" r="6" fill="${i % 2 ? '#FFC93C' : '#FFF3DC'}" stroke="#170B26" stroke-width="3"/>`).join('');

  container.innerHTML = `<svg viewBox="-220 -220 448 448" aria-hidden="true">
    <circle cx="8" cy="8" r="${R + 18}" fill="#170B26"/>
    <circle r="${R + 18}" fill="#2B0F4C" stroke="#170B26" stroke-width="5"/>
    <g class="wheel__rotor">${segs}${bulbs}</g>
    <circle r="50" fill="#FFF3DC" stroke="#170B26" stroke-width="5"/>
    <circle r="50" fill="none" stroke="#FFC93C" stroke-width="8" stroke-dasharray="6 10"/>
    <circle r="16" fill="#FF3D81" stroke="#170B26" stroke-width="5"/>
  </svg>`;

  const rotor = container.querySelector('.wheel__rotor');
  const pointer = container.parentElement.querySelector('.wheel-pointer');
  let angle = 0;
  let lastSeg = 0;
  gsap.set(rotor, { svgOrigin: '0 0', rotation: 0 });

  const tick = () => {
    const seg = Math.round(-gsap.getProperty(rotor, 'rotation') / 60);
    if (seg !== lastSeg && pointer) {
      lastSeg = seg;
      gsap.fromTo(pointer, { rotation: -14 }, { rotation: 0, duration: 0.25, ease: 'back.out(3)', transformOrigin: '50% 30%', overwrite: true });
    }
  };

  function rotateTo(index, { duration = 0.9, spins = 0, ease = 'back.out(1.4)' } = {}) {
    const base = -index * 60;
    let target = base + Math.round((angle - base) / 360) * 360;
    target -= spins * 360;
    angle = target;
    if (reduced || duration === 0) {
      gsap.set(rotor, { rotation: target });
      return;
    }
    gsap.to(rotor, { rotation: target, duration, ease, overwrite: true, onUpdate: tick });
  }

  function setLang(next) {
    container.querySelectorAll('.seg').forEach((g) => {
      const r = ritus[Number(g.dataset.i)];
      const lbl = g.querySelector('.lbl');
      lbl.innerHTML = labelSvg(r, next, lbl.dataset.fill);
    });
  }

  if (onPick) {
    container.querySelectorAll('.seg').forEach((g) => g.addEventListener('click', () => onPick(Number(g.dataset.i))));
  }

  return { rotateTo, setLang };
}

export function initHero(data, { onPick }) {
  const today = todayIST();
  const cur = currentRitu(data, today);
  const wheel = createWheel(document.getElementById('hero-wheel'), data.ritus, { onPick });
  const $ = (id) => document.getElementById(id);

  if (!cur) {
    const { start, end } = coverage(data);
    $('now-te').textContent = 'ఋతువులు';
    $('now-en').textContent = 'Outside the calendar';
    const msg = $('out-of-range');
    msg.textContent = `This tool's data covers ${fmtDate(start)} to ${fmtDate(end)}. Today (${fmtDate(today)}) is outside it.`;
    msg.hidden = false;
    wheel.rotateTo(0, { duration: reduced ? 0 : 3, spins: 3, ease: 'power4.out' });
    return { wheel, current: null };
  }

  const { ritu, month, span, index } = cur;
  $('now-te').textContent = `ఇప్పుడు ${ritu.te}`;
  $('now-en').textContent = `Now: ${ritu.en} (${ritu.english.toLowerCase()})`;
  $('now-month').textContent = `${month.te} · ${month.en}`;
  $('now-range').textContent = fmtRange(month.start, month.end);
  $('now-meta').hidden = false;

  const left = daysLeft(data, today);
  const days = $('days-left');
  days.hidden = false;
  $('days-label').textContent = left === 1 ? 'day left in this ritu. Last day!' : 'days left in this ritu';
  days.setAttribute('aria-label', `${left} ${left === 1 ? 'day' : 'days'} left in ${ritu.en}, which ends on ${fmtDate(span.end)}`);

  const nextDay = new Date(`${span.end}T00:00:00Z`);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  const next = findMonth(data, nextDay.toISOString().slice(0, 10));
  if (next) {
    const p = document.createElement('p');
    p.className = 'hint';
    p.style.marginTop = '12px';
    const nr = rituById(data, next.month.ritu);
    p.innerHTML = `Up next: <span lang="te">${esc(nr.te)}</span> (${esc(nr.en)}) from ${esc(fmtDate(next.month.start))}`;
    days.after(p);
  }

  const startSpin = () => {
    wheel.rotateTo(index, { duration: 3.4, spins: 3, ease: 'power4.out' });
    gsap.delayedCall(reduced ? 0 : 2.6, () => {
      countTo($('days-num'), left, 1400);
      pop(days, 0.7);
    });
  };
  if (reduced) {
    wheel.rotateTo(index, { duration: 0 });
    $('days-num').textContent = left;
  } else {
    gsap.from('.wheel-wrap', { scale: 0.4, rotation: -30, opacity: 0, duration: 0.9, ease: 'back.out(1.6)' });
    gsap.from(['#now-te', '#now-en', '#now-meta'], { y: 30, opacity: 0, duration: 0.7, stagger: 0.12, delay: 0.3, ease: 'back.out(2)' });
    startSpin();
  }

  return { wheel, current: cur };
}
