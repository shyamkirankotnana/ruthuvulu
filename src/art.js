const INK = '#170B26';
const S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

export const SKY = {
  vasanta: 'linear-gradient(180deg, #00C9A7 0%, #9CEFDF 48%, #FFE39A 100%)',
  grishma: 'linear-gradient(180deg, #FF7A1A 0%, #FFB35C 45%, #FFC93C 100%)',
  varsha: 'linear-gradient(180deg, #2B0F4C 0%, #5B2A86 30%, #3FA9F5 100%)',
  sharad: 'linear-gradient(180deg, #3FA9F5 0%, #9ED3FA 55%, #FFE39A 100%)',
  hemanta: 'linear-gradient(180deg, #FF3D81 0%, #FFB3CF 50%, #FFF3DC 100%)',
  shishira: 'linear-gradient(180deg, #170B26 0%, #2B0F4C 30%, #5B2A86 65%, #FF3D81 100%)',
  monsoon: 'linear-gradient(180deg, #2B0F4C 0%, #5B2A86 40%, #FF7A1A 100%)',
};

export const GLYPH = {
  vasanta: `<g ${S.replace('5', '3')}><circle cx="0" cy="-8" r="6" fill="#FFF3DC"/><circle cx="8" cy="-2" r="6" fill="#FFF3DC"/><circle cx="5" cy="8" r="6" fill="#FFF3DC"/><circle cx="-5" cy="8" r="6" fill="#FFF3DC"/><circle cx="-8" cy="-2" r="6" fill="#FFF3DC"/><circle r="4.5" fill="#FFC93C"/></g>`,
  grishma: `<g ${S.replace('5', '3')}><path d="M0-16v5M0 11v5M-16 0h5M11 0h5M-11-11l3.5 3.5M7.5 7.5 11 11M-11 11l3.5-3.5M7.5-7.5 11-11" fill="none"/><circle r="7.5" fill="#FFC93C"/></g>`,
  varsha: `<g ${S.replace('5', '3')}><path d="M-12 2h24a6 6 0 0 0-2-11.5 8.5 8.5 0 0 0-16-1.5 6.5 6.5 0 0 0-6 13z" fill="#FFF3DC"/><path d="M-6 8l-2 6M1 8l-2 6M8 8l-2 6" fill="none"/></g>`,
  sharad: `<g ${S.replace('5', '3')}><path d="M4-14a13 13 0 1 0 10 18A10 10 0 0 1 4-14z" fill="#FFF3DC"/><path d="M-10-12l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5z" fill="#FFC93C" stroke-width="2"/></g>`,
  hemanta: `<g ${S.replace('5', '3')}><path d="M0-15C6-6 10-1 10 5a10 10 0 0 1-20 0c0-6 4-11 10-20z" fill="#B5DCFB"/><path d="M-4 3a5 5 0 0 0 3 5" fill="none" stroke="#FFF3DC" stroke-width="2.5"/></g>`,
  shishira: `<g ${S.replace('5', '3')}><path d="M-12 12C-12-4-2-13 13-13 13 2 4 12-12 12z" fill="#FF7A1A"/><path d="M-12 12 6-6" fill="none"/></g>`,
};

export const ICON = {
  sky: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="11" cy="11" r="6" fill="#FFC93C" stroke="${INK}" stroke-width="2.5"/><path d="M7 25h17a5 5 0 0 0-1.5-9.7 6.5 6.5 0 0 0-12.4.6A4.6 4.6 0 0 0 7 25z" fill="#FFF3DC" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></svg>`,
  farm: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 29V14" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M16 16C16 9 11 5 4 5c0 7 5 11 12 11zM16 19c0-6 4-10 11-10 0 6-4 10-11 10z" fill="#00C9A7" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M6 29h20" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  cloud: `<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M8 26h30a8 8 0 0 0-2.5-15.5A11 11 0 0 0 14.8 12 7.4 7.4 0 0 0 8 26z" fill="#FFF3DC" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M15 31l-2 5M24 31l-2 5M33 31l-2 5" stroke="#3FA9F5" stroke-width="3" stroke-linecap="round"/></svg>`,
};

const CROP_ICONS = {
  grain: `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#FFC93C" stroke="${INK}" stroke-width="1.6"/><path d="M10 16V5M10 8 7 6M10 8l3-2M10 11 7 9M10 11l3-2M10 14l-3-2M10 14l3-2" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  pod: `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#00C9A7" stroke="${INK}" stroke-width="1.6"/><path d="M5 13c2-6 6-8 10-8-1 5-4 9-10 8z" fill="#FFF3DC" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9" cy="11" r="1.2" fill="${INK}"/><circle cx="12" cy="8.5" r="1.2" fill="${INK}"/></svg>`,
  boll: `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#3FA9F5" stroke="${INK}" stroke-width="1.6"/><circle cx="8" cy="9" r="3" fill="#FFF3DC" stroke="${INK}" stroke-width="1.4"/><circle cx="12" cy="9" r="3" fill="#FFF3DC" stroke="${INK}" stroke-width="1.4"/><circle cx="10" cy="12.5" r="3" fill="#FFF3DC" stroke="${INK}" stroke-width="1.4"/></svg>`,
  flower: `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#FF3D81" stroke="${INK}" stroke-width="1.6"/><circle cx="10" cy="10" r="4" fill="#FFC93C" stroke="${INK}" stroke-width="1.6"/></svg>`,
  fruit: `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#FF7A1A" stroke="${INK}" stroke-width="1.6"/><path d="M10 7c-3-2-6 0-5 4s3 5 5 4c2 1 4 0 5-4s-2-6-5-4zM10 7c0-2 1-3 2-3" fill="#FFF3DC" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/></svg>`,
};

export function cropIcon(name) {
  const n = name.toLowerCase();
  if (/cotton|jute/.test(n)) return CROP_ICONS.boll;
  if (/gram|pulse|lentil|soybean|groundnut/.test(n)) return CROP_ICONS.pod;
  if (/mustard|cumin/.test(n)) return CROP_ICONS.flower;
  if (/apple/.test(n)) return CROP_ICONS.fruit;
  return CROP_ICONS.grain;
}

const hills = (fill, fill2) => `
  <path d="M-50 640 C150 560 300 600 450 580 S800 540 950 590 1150 560 1300 600 V860 H-50Z" fill="${fill2}" ${S}/>
  <path d="M-50 700 C200 650 400 690 600 670 S950 640 1250 690 V860 H-50Z" fill="${fill}" ${S}/>`;

const cloud = (x, y, s, fill = '#FFF3DC') =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 60h120a18 18 0 0 0-6-35 26 26 0 0 0-48-10 20 20 0 0 0-34 12A17 17 0 0 0 0 60z" fill="${fill}" ${S}/>`;

const palm = (x, y, s, flip = false) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" fill="${INK}"><path d="M104 420c-6-90-4-180 10-262l10 2c-12 80-14 170-8 260z"/><path d="M118 160c-30-40-80-50-112-28 34-4 66 8 86 32-34-18-70-14-90 8 32-8 62 0 82 18-20 6-40 30-40 56 18-24 44-38 70-40zm0 0c20-46 64-70 100-58-34 4-62 22-76 50 30-24 66-28 90-10-32-4-60 6-80 28 26 0 50 18 60 42-22-20-50-30-76-30z"/></g>`;

function blossoms() {
  const pts = [[470, 300], [520, 250], [600, 230], [670, 270], [700, 340], [640, 360], [540, 350], [480, 380], [590, 300], [650, 310], [520, 300], [700, 400], [440, 340]];
  return pts.map(([x, y], i) => `<g class="blossom" style="animation-delay:-${(i % 5) * 0.6}s"><circle cx="${x}" cy="${y}" r="9" fill="${i % 2 ? '#FFF3DC' : '#FFE39A'}" stroke="${INK}" stroke-width="3"/><circle cx="${x + 12}" cy="${y + 6}" r="7" fill="#FFC93C" stroke="${INK}" stroke-width="3"/><circle cx="${x - 6}" cy="${y + 12}" r="6" fill="#FFF3DC" stroke="${INK}" stroke-width="3"/></g>`).join('');
}

const lamps = () =>
  [[420, 260, 1], [520, 140, 0.8], [660, 300, 1.1], [760, 180, 0.7], [300, 380, 0.9], [880, 360, 0.8], [600, 420, 0.7]]
    .map(([x, y, s]) => `<g class="lamp"><g transform="translate(${x} ${y}) scale(${s})"><circle cx="0" cy="10" r="34" fill="#FFC93C" opacity=".35"/><path d="M-16-20h32l8 42h-48z" fill="#FF7A1A" ${S.replace('5', '4')}/><path d="M-16-20h32" stroke="#FFC93C" stroke-width="4"/><path d="M-4 30h8" ${S.replace('5', '4')}/><circle cx="0" cy="8" r="6" fill="#FFF3DC"/></g></g>`)
    .join('');

const grass = () =>
  Array.from({ length: 26 }, (_, i) => {
    const x = 20 + i * 46;
    const h = 60 + ((i * 37) % 50);
    return `<path d="M${x} 800 q-6 -${h / 2} ${i % 2 ? 14 : -10} -${h}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M${x} 800 q-6 -${h / 2} ${i % 2 ? 14 : -10} -${h}" fill="none" stroke="#00C9A7" stroke-width="2.5" stroke-linecap="round"/><circle class="dew" cx="${x + (i % 2 ? 14 : -10)}" cy="${800 - h}" r="5" fill="#B5DCFB" stroke="${INK}" stroke-width="2"/>`;
  }).join('');

const stalks = () =>
  Array.from({ length: 30 }, (_, i) => {
    const x = 10 + i * 42;
    return `<path d="M${x} 800 V${690 - (i % 3) * 14} q14 6 18 26" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><ellipse cx="${x + 12}" cy="${704 - (i % 3) * 14}" rx="6" ry="12" fill="#FFC93C" stroke="${INK}" stroke-width="3" transform="rotate(30 ${x + 12} ${704 - (i % 3) * 14})"/>`;
  }).join('');

const stars = (n, seed = 1) =>
  Array.from({ length: n }, (_, i) => {
    const x = (i * 137 * seed) % 1200;
    const y = 30 + ((i * 89 * seed) % 300);
    return `<circle cx="${x}" cy="${y}" r="${i % 3 ? 2.5 : 4}" fill="#FFF3DC"/>`;
  }).join('');

const SCENES = {
  vasanta: () => `
    <circle cx="840" cy="150" r="56" fill="#FFC93C" ${S}/>
    ${cloud(200, 110, 1.2)}${cloud(880, 260, 0.9)}
    ${hills('#00A98C', '#7FE3D3')}
    <path d="M565 820 C560 660 575 520 600 420 L626 424 C612 520 604 660 615 820Z" fill="#7A3E1D" ${S}/>
    <path d="M600 470 L690 400 M596 520 L500 450" ${S} fill="none"/>
    <path d="M600 160c-120 0-200 70-200 160 0 70 60 110 130 110 30 20 110 24 150 0 80 0 130-50 130-110 0-90-90-160-210-160z" fill="#2FB37A" ${S}/>
    <path d="M470 260c30-40 80-60 130-60" fill="none" stroke="#9CEFDF" stroke-width="10" stroke-linecap="round"/>
    ${blossoms()}
    <g class="koel" transform="translate(760 395)">
      <path d="M-70 18 H70" ${S} fill="none"/>
      <path d="M-30 10c0-26 18-40 40-40 14 0 24 8 28 18l18 4-16 8c-6 14-22 22-42 22-16 0-28-4-36-12l-36 6 18-16z" fill="${INK}"/>
      <circle cx="28" cy="-14" r="5" fill="#FF3D81"/>
    </g>`,
  grishma: () => `
    <g class="sun-spin" transform="translate(600 300)"><g>${Array.from({ length: 16 }, (_, i) => `<path transform="rotate(${i * 22.5})" d="M-16 -200 L0 -280 L16 -200Z" fill="#FFE39A" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`).join('')}</g></g>
    <defs><clipPath id="gsun"><rect x="380" y="80" width="440" height="230"/><rect x="380" y="322" width="440" height="26"/><rect x="380" y="362" width="440" height="20"/><rect x="380" y="396" width="440" height="14"/><rect x="380" y="424" width="440" height="10"/><rect x="380" y="448" width="440" height="7"/><rect x="380" y="468" width="440" height="5"/></clipPath>
    <linearGradient id="gsunG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3DC"/><stop offset=".4" stop-color="#FFC93C"/><stop offset="1" stop-color="#FF3D81"/></linearGradient></defs>
    <circle cx="600" cy="300" r="180" fill="url(#gsunG)" clip-path="url(#gsun)"/>
    <circle cx="600" cy="300" r="180" fill="none" stroke="${INK}" stroke-width="5" clip-path="url(#gsun)"/>
    ${hills('#E8661A', '#FFB35C')}
    <path d="M200 760l40-30 30 20 40-40M820 750l30-40 40 20 30-30M480 780l50-20 20 20" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <g class="shimmer">${[560, 590, 620].map((y) => `<path d="M100 ${y} q50 -14 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0" fill="none" stroke="#FFF3DC" stroke-width="4" stroke-linecap="round" opacity=".7"/>`).join('')}</g>
    ${palm(60, 360, 1)}${palm(1150, 420, 0.8, true)}`,
  varsha: () => `
    <path d="M-50 620 C200 590 420 610 600 600 S980 580 1250 610 V860 H-50Z" fill="#1E8F5A" ${S}/>
    <path d="M-50 700 C220 680 420 700 640 690 S1000 670 1250 700 V860 H-50Z" fill="#2FB37A" ${S}/>
    ${Array.from({ length: 22 }, (_, i) => `<path d="M${20 + i * 56} ${640 + (i % 2) * 16} l-8 -26 M${20 + i * 56} ${640 + (i % 2) * 16} l8 -24" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`).join('')}
    ${[[330, 740, 110], [760, 760, 140], [560, 712, 70]].map(([x, y, rx]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.24}" fill="#3FA9F5" ${S.replace('5', '4')}/><ellipse class="ripple" cx="${x}" cy="${y}" rx="${rx * 0.5}" ry="${rx * 0.12}" fill="none" stroke="#FFF3DC" stroke-width="3"/><ellipse class="ripple r2" cx="${x - rx * 0.3}" cy="${y}" rx="${rx * 0.35}" ry="${rx * 0.09}" fill="none" stroke="#FFF3DC" stroke-width="3"/><ellipse class="ripple r3" cx="${x + rx * 0.35}" cy="${y + 2}" rx="${rx * 0.3}" ry="${rx * 0.08}" fill="none" stroke="#FFF3DC" stroke-width="3"/>`).join('')}
    ${cloud(-40, 60, 2.2, '#9ED3FA')}${cloud(380, 20, 2.6, '#B5DCFB')}${cloud(820, 70, 2.3, '#9ED3FA')}${cloud(220, 190, 1.6, '#FFF3DC')}${cloud(700, 210, 1.4, '#FFF3DC')}
    <path d="M610 330l-40 80h34l-24 70 70-100h-36l28-50z" fill="#FFC93C" ${S.replace('5', '4')}/>`,
  sharad: () => `
    ${stars(10, 3)}
    <circle cx="600" cy="190" r="110" fill="#FFF3DC" ${S}/>
    <circle cx="560" cy="160" r="18" fill="#F7E2BB" stroke="${INK}" stroke-width="3"/><circle cx="640" cy="230" r="24" fill="#F7E2BB" stroke="${INK}" stroke-width="3"/><circle cx="630" cy="150" r="10" fill="#F7E2BB" stroke="${INK}" stroke-width="3"/>
    ${lamps()}
    ${hills('#E8A21A', '#FFE39A')}
    ${stalks()}`,
  hemanta: () => `
    <circle cx="600" cy="600" r="160" fill="#FFC93C" ${S}/>
    <path d="M-50 600 C200 560 380 590 600 580 S980 560 1250 600 V860 H-50Z" fill="#FF9EC0" ${S}/>
    <path d="M-50 680 C220 650 420 680 640 670 S1000 650 1250 690 V860 H-50Z" fill="#7FE3D3" ${S}/>
    <rect class="mist" x="-200" y="520" width="900" height="50" rx="25" fill="#FFF3DC" opacity=".75"/>
    <rect class="mist m2" x="500" y="600" width="900" height="40" rx="20" fill="#FFF3DC" opacity=".7"/>
    <rect class="mist" x="-100" y="660" width="700" height="34" rx="17" fill="#FFF3DC" opacity=".6"/>
    ${cloud(160, 160, 1, '#FFF3DC')}${cloud(860, 120, 1.2, '#FFF3DC')}
    ${grass()}`,
  shishira: () => `
    ${stars(28, 1)}
    <path d="M630 80a70 70 0 1 0 60 110 56 56 0 0 1-60-110z" fill="#FFF3DC" ${S}/>
    ${hills('#2B0F4C', '#5B2A86')}
    <g fill="none" stroke="${INK}" stroke-linecap="round">
      <path d="M560 800 C560 650 570 520 590 400" stroke-width="34"/>
      <path d="M560 800 C560 650 570 520 590 400" stroke="#7A3E1D" stroke-width="22"/>
      <path d="M585 450 C520 400 470 360 440 280 M590 420 C650 360 700 330 760 300 M470 340 C430 330 400 310 380 280 M700 335 C720 290 740 260 780 240 M590 400 C595 330 610 280 600 220" stroke-width="12"/>
      <path d="M585 450 C520 400 470 360 440 280 M590 420 C650 360 700 330 760 300 M470 340 C430 330 400 310 380 280 M700 335 C720 290 740 260 780 240 M590 400 C595 330 610 280 600 220" stroke="#7A3E1D" stroke-width="6"/>
    </g>
    <path d="M760 300c10-20 34-22 40-8-14 2-24 10-40 8z" fill="#FF7A1A" ${S.replace('5', '3')}/>`,
  monsoon: () => `${stars(14, 2)}${cloud(-60, 80, 1.4, '#B5DCFB')}${cloud(980, 140, 1.2, '#B5DCFB')}`,
};

export function sceneArt(id) {
  return `<svg class="scene__art" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${SCENES[id]()}</svg>`;
}

export function leavesHtml(n = 14) {
  const colours = ['#FF7A1A', '#FFC93C', '#FF3D81'];
  return Array.from({ length: n }, (_, i) => {
    const left = (i * 71) % 100;
    const dur = 7 + (i % 5) * 1.6;
    const delay = -((i * 1.3) % dur);
    return `<svg class="leaf" style="left:${left}%;animation-duration:${dur}s;animation-delay:${delay}s" viewBox="-14 -14 28 28"><path d="M-12 12C-12-4-2-13 13-13 13 2 4 12-12 12z" fill="${colours[i % 3]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-12 12 6-6" stroke="${INK}" stroke-width="2.5"/></svg>`;
  }).join('');
}
