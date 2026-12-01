import { gsap, reduced, esc, luminance } from '@/ui.js';
import { daysBetween, fmtDate, fmtRange, rituById, todayIST } from '@/data.js';

function bands(data, year) {
  const out = [];
  for (const m of year.months) {
    const last = out[out.length - 1];
    if (last && last.ritu.id === m.ritu) last.months.push(m);
    else out.push({ ritu: rituById(data, m.ritu), months: [m] });
  }
  return out;
}

function monthHtml(m, today) {
  const isToday = m.start <= today && today <= m.end;
  const cls = ['tl-month', m.en.startsWith('Adhika') && 'is-adhika', isToday && 'is-today', m.end < today && 'is-past'].filter(Boolean).join(' ');
  let flag = '';
  if (isToday) {
    const len = daysBetween(m.start, m.end) + 1;
    const pct = ((daysBetween(m.start, today) + 0.5) / len) * 100;
    flag = `<span class="tl-flag" style="left:${pct.toFixed(1)}%"><span>TODAY</span><i></i></span>`;
  }
  return `<div class="${cls}"${isToday ? ` aria-current="date" aria-label="Today, ${esc(fmtDate(today))}, is in ${esc(m.en)}"` : ''}>
    ${flag}<div class="te" lang="te">${esc(m.te)}</div><div class="en">${esc(m.en)}</div><div class="dt">${esc(fmtRange(m.start, m.end))}</div></div>`;
}

export function initTimeline(data) {
  const strip = document.getElementById('tl-strip');
  const notes = document.getElementById('tl-notes');
  const today = todayIST();

  strip.innerHTML = data.years
    .map(
      (y) => `<div class="tl-year">
      <div class="tl-year__head"><h3>${esc(y.en)} ${esc(y.start.slice(0, 4))}-${esc(y.end.slice(2, 4))}</h3><span lang="te">${esc(y.te)}</span><small>${esc(fmtRange(y.start, y.end))}</small></div>
      <div class="tl-bands">${bands(data, y)
        .map(
          (b) => `<div class="tl-band${luminance(b.ritu.colour) < 0.3 ? ' dark-band' : ''}" style="--rc:${esc(b.ritu.colour)}">
            <div class="tl-band__name"><span class="rn" lang="te">${esc(b.ritu.te)}</span><span class="rn latin">${esc(b.ritu.en)}</span><small>${esc(b.ritu.english)}</small></div>
            <div class="tl-months">${b.months.map((m) => monthHtml(m, today)).join('')}</div>
          </div>`
        )
        .join('')}</div>
    </div>`
    )
    .join('');

  notes.innerHTML = data.years
    .filter((y) => y.note)
    .map((y) => `<p class="tl-note"><b>${esc(y.en)} (<span lang="te">${esc(y.te)}</span>)</b>${esc(y.note)}</p>`)
    .join('');

  const todayEl = strip.querySelector('.is-today');
  const scrollToX = (x) => {
    const left = Math.max(0, Math.min(x, strip.scrollWidth - strip.clientWidth));
    if (reduced) strip.scrollLeft = left;
    else gsap.to(strip, { scrollLeft: left, duration: 0.8, ease: 'power3.out', overwrite: true });
  };
  const jumpToday = () => {
    if (!todayEl) return;
    const r = todayEl.getBoundingClientRect();
    const s = strip.getBoundingClientRect();
    scrollToX(strip.scrollLeft + r.left - s.left - s.width / 2 + r.width / 2);
  };

  document.getElementById('tl-prev').addEventListener('click', () => scrollToX(strip.scrollLeft - strip.clientWidth * 0.8));
  document.getElementById('tl-next').addEventListener('click', () => scrollToX(strip.scrollLeft + strip.clientWidth * 0.8));
  const todayBtn = document.getElementById('tl-today');
  if (todayEl) todayBtn.addEventListener('click', jumpToday);
  else todayBtn.hidden = true;

  let drag = null;
  strip.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { x: e.clientX, left: strip.scrollLeft, moved: false };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) > 4) {
      drag.moved = true;
      strip.classList.add('is-dragging');
      gsap.killTweensOf(strip);
    }
    if (drag.moved) strip.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', () => {
    drag = null;
    strip.classList.remove('is-dragging');
  });
  strip.addEventListener(
    'wheel',
    (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation();
    },
    { passive: true }
  );

  if (todayEl) {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        jumpToday();
      },
      { threshold: 0.3 }
    );
    io.observe(strip);
  }
}
