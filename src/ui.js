import { animate, utils } from 'animejs';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export function initSmoothScroll() {
  if (reduced) return null;
  const lenis = new Lenis({ autoRaf: false, lerp: 0.11, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function scrollToTarget(lenis, target, offset = 0) {
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
  else {
    const y = (typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY) + offset;
    window.scrollTo({ top: y, behavior: 'auto' });
  }
}

export function initSquash() {
  const SEL = '.btn, .chip, .legend button';
  const release = (el) => {
    el.classList.remove('is-pressed');
    if (!reduced) animate(el, { scale: [0.94, 1], duration: 650, ease: 'outElastic(1, .45)' });
  };
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest(SEL);
    if (!el || el.disabled) return;
    el.classList.add('is-pressed');
    if (!reduced) animate(el, { scale: 0.94, duration: 90, ease: 'outQuad' });
    const up = () => {
      release(el);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointerleave', up);
      el.removeEventListener('pointercancel', up);
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointerleave', up);
    el.addEventListener('pointercancel', up);
  });
}

let toastTimer;
export function toast(message, ms = 2600) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('is-on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), ms);
}

const CONFETTI_COLOURS = ['#FF3D81', '#FF7A1A', '#FFC93C', '#00C9A7', '#3FA9F5', '#FFF3DC'];
export function confetti(x = innerWidth / 2, y = innerHeight / 2, count = 70) {
  if (reduced) return;
  const box = document.getElementById('confetti');
  const bits = Array.from({ length: count }, (_, i) => {
    const b = document.createElement('i');
    b.style.background = CONFETTI_COLOURS[i % CONFETTI_COLOURS.length];
    b.style.left = `${x}px`;
    b.style.top = `${y}px`;
    if (i % 3 === 0) b.style.borderRadius = '50%';
    box.appendChild(b);
    return b;
  });
  animate(bits, {
    x: () => utils.random(-innerWidth * 0.45, innerWidth * 0.45),
    y: () => [utils.random(-innerHeight * 0.5, -innerHeight * 0.1), utils.random(innerHeight * 0.2, innerHeight * 0.6)],
    rotate: () => utils.random(-720, 720),
    scale: () => [0, utils.random(0.7, 1.4)],
    opacity: [{ to: 1, duration: 100 }, { to: 0, delay: 1300, duration: 400 }],
    duration: 1800,
    ease: 'outCubic',
    onComplete: () => bits.forEach((b) => b.remove()),
  });
}

export function countTo(el, value, duration = 1400) {
  if (reduced) {
    el.textContent = value;
    return;
  }
  const obj = { v: 0 };
  animate(obj, {
    v: value,
    duration,
    ease: 'outExpo',
    onUpdate: () => (el.textContent = Math.round(obj.v)),
  });
}

export function pop(el, from = 0.6) {
  if (reduced) return;
  animate(el, { scale: [from, 1], duration: 700, ease: 'outElastic(1, .5)' });
}

export function createAlbum(ritus) {
  const slots = document.getElementById('album-slots');
  const count = document.getElementById('album-count');
  const got = new Set();
  slots.innerHTML = ritus
    .map((r) => `<span class="slot" data-id="${esc(r.id)}" style="--slot-c:${esc(r.colour)}" title="${esc(r.en)}"><span lang="te">${esc(r.te.charAt(0))}</span></span>`)
    .join('');

  return function stamp(id) {
    if (got.has(id)) return;
    const ritu = ritus.find((r) => r.id === id);
    const slot = slots.querySelector(`[data-id="${id}"]`);
    if (!ritu || !slot) return;
    got.add(id);
    slot.classList.add('is-stamped');
    if (ritu.colour && luminance(ritu.colour) < 0.3) slot.style.color = 'var(--cream)';
    count.textContent = got.size;
    if (!reduced) animate(slot, { scale: [2.6, 1], rotate: [-25, 0], duration: 700, ease: 'outElastic(1, .55)' });
    if (got.size === ritus.length) {
      const r = slot.getBoundingClientRect();
      confetti(r.left + r.width / 2, r.top + r.height / 2, 90);
      toast('Album complete! All 6 ruthuvulu collected.', 3600);
    } else {
      toast(`Stamped: ${ritu.en}! ${got.size}/6 collected`);
    }
  };
}

export function luminance(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function textOn(hex) {
  return luminance(hex) < 0.3 ? '#FFF3DC' : '#170B26';
}

export function initReveals() {
  if (reduced) return;
  const items = gsap.utils.toArray('.reveal, .section-head');
  gsap.set(items, { opacity: 0, y: 32, scale: 0.95 });
  ScrollTrigger.batch(items, {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.8)', stagger: 0.09, overwrite: true }),
  });
}

export function initParallax() {
  if (reduced) return;
  gsap.utils.toArray('.parallax').forEach((el) => {
    const speed = Number(el.dataset.speed || 0.3);
    gsap.to(el, { yPercent: speed * 100, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
  });
}

export { gsap, ScrollTrigger };
