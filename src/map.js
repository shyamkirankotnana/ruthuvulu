import { geoMercator, geoPath, geoCentroid, geoDistance } from 'd3-geo';
import { animate } from 'animejs';
import { reduced, esc, pop, scrollToTarget, toast } from '@/ui.js';
import { ICON, cropIcon } from '@/art.js';
import { MONTHS, fmtMMDD, monthStatus, seasonMonths, todayIST } from '@/data.js';

const NS = 'http://www.w3.org/2000/svg';
export const MAP_W = 600;
export const MAP_H = 680;

const REGION_COLOURS = ['#FF7A1A', '#FF3D81', '#00C9A7', '#FFC93C', '#3FA9F5', '#FFB57A', '#7FE3D3', '#FF9EC0', '#9ED3FA', '#FFE08A', '#C9A6E8', '#5FD08E'];

export function drawIndia(container, geo, { fill = () => '#FFE39A', label = 'Map of India' } = {}) {
  const projection = geoMercator().fitExtent([[8, 8], [MAP_W - 14, MAP_H - 14]], geo);
  const path = geoPath(projection);
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${MAP_W} ${MAP_H}`);
  svg.setAttribute('role', 'group');
  svg.setAttribute('aria-label', label);

  const shadow = document.createElementNS(NS, 'g');
  shadow.setAttribute('class', 'map-shadow');
  shadow.setAttribute('transform', 'translate(5 5)');
  shadow.setAttribute('aria-hidden', 'true');
  const states = document.createElementNS(NS, 'g');
  const byName = new Map();

  for (const f of geo.features) {
    const d = path(f);
    if (!d) continue;
    const s = document.createElementNS(NS, 'path');
    s.setAttribute('d', d);
    shadow.appendChild(s);
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('class', 'state');
    p.setAttribute('fill', fill(f));
    p.dataset.name = f.properties.name;
    states.appendChild(p);
    byName.set(f.properties.name, { el: p, feature: f });
  }
  svg.append(shadow, states);
  container.replaceChildren(svg);
  return { svg, projection, byName, states };
}

function nearestStation(stations, feature) {
  const c = geoCentroid(feature);
  const dist = (s) => geoDistance(c, [s.lng, s.lat]);
  const same = stations.filter((s) => s.state === feature.properties.name);
  const pool = same.length ? same : stations;
  return pool.reduce((best, s) => (dist(s) < dist(best) ? s : best), pool[0]);
}

function seasonBlock(season, month) {
  const { status } = seasonMonths(season);
  const cells = status.map((st, m) => `<span class="${st}${m === month ? ' now' : ''}" title="${MONTHS[m]}: ${st === 'off' ? 'off season' : st === 'grow' ? 'growing' : st}">${MONTHS[m].charAt(0)}</span>`).join('');
  return `<div class="season-block">
    <h4>${esc(season.name)}${season.te ? `<span lang="te">${esc(season.te)}</span>` : ''}<small>sow ${esc(season.sow)} · harvest ${esc(season.harvest)}</small></h4>
    <div class="mbar" role="img" aria-label="${esc(season.name)}: sown ${esc(season.sow)}, harvested ${esc(season.harvest)}">${cells}</div>
    <div class="crops">${season.crops.map((c) => `<span class="crop">${cropIcon(c)}${esc(c)}</span>`).join('')}</div>
  </div>`;
}

function regionCardHtml(region, stateName, station, today) {
  const status = monthStatus(region, today);
  const wd = station.withdrawal ? fmtMMDD(station.withdrawal) : null;
  return `<span class="sticker state-name tilt-l">${esc(stateName)}</span>
    <h3>${esc(region.name)}</h3>
    <p class="now-line"><b>Live from the fields</b>${esc(status.sentence)}</p>
    ${region.seasons.map((s) => seasonBlock(s, status.month)).join('')}
    <div class="bar-key"><span><i style="background:var(--lagoon)"></i>Sow</span><span><i style="background:var(--mango)"></i>Growing</span><span><i style="background:var(--sunset)"></i>Harvest</span><span><i style="background:var(--cream-deep)"></i>Off season</span></div>
    <div class="station-box">${ICON.cloud}<p><b>Nearest monsoon station: ${esc(station.city)}</b> (${esc(station.state)})<br/>Normal onset <b>${esc(fmtMMDD(station.onset))}</b> · ${wd ? `withdrawal <b>${esc(wd)}</b>` : 'no withdrawal date: the northeast monsoon takes over'}</p></div>
    ${region.note ? `<p class="region-note">${esc(region.note)}</p>` : ''}`;
}

export function initExplore(data, geo, { lenis }) {
  const today = todayIST();
  const regionOf = new Map();
  const colourOf = new Map();
  data.regions.forEach((r, i) => {
    colourOf.set(r.id, REGION_COLOURS[i % REGION_COLOURS.length]);
    r.states.forEach((s) => regionOf.set(s, r));
  });

  const box = document.getElementById('explore-map');
  const card = document.getElementById('region-card');
  const select = document.getElementById('state-select');
  const legend = document.getElementById('region-legend');
  const { byName, states } = drawIndia(box, geo, {
    fill: (f) => colourOf.get(regionOf.get(f.properties.name)?.id) || '#F7E2BB',
    label: 'Crop map of India. Choose a state.',
  });

  select.insertAdjacentHTML(
    'beforeend',
    data.regions
      .map((r) => `<optgroup label="${esc(r.name)}">${r.states.filter((s) => byName.has(s)).map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('')}</optgroup>`)
      .join('')
  );
  legend.innerHTML = data.regions.map((r) => `<button type="button" data-state="${esc(r.states[0])}" style="--c:${colourOf.get(r.id)}"><i></i>${esc(r.name)}</button>`).join('');

  let picked = null;
  const tapped = new Set();

  function choose(name, { fromMap = false } = {}) {
    const hit = byName.get(name);
    const region = regionOf.get(name);
    if (!hit || !region) {
      if (hit) toast(`No crop calendar for ${name} in this data yet.`);
      return;
    }
    states.querySelectorAll('.is-picked, .is-region').forEach((p) => p.classList.remove('is-picked', 'is-region'));
    region.states.forEach((s) => byName.get(s)?.el.classList.add('is-region'));
    hit.el.classList.add('is-picked');
    states.appendChild(hit.el);
    if (!reduced) animate(hit.el, { scale: [1.45, 1], duration: 900, ease: 'outElastic(1, .4)' });
    picked = name;
    select.value = name;

    const station = nearestStation(data.monsoon.stations, hit.feature);
    card.innerHTML = regionCardHtml(region, name, station, today);
    pop(card, 0.92);
    tapped.add(region.id);
    if (tapped.size === 3) toast('Crop explorer: 3 regions checked. Keep going!');
    if (tapped.size === data.regions.length) toast(`All ${data.regions.length} regions explored. Farm boss!`, 3400);
    if (fromMap && window.innerWidth < 900) scrollToTarget(lenis, card, -80);
  }

  states.addEventListener('click', (e) => {
    const p = e.target.closest('.state');
    if (p) choose(p.dataset.name, { fromMap: true });
  });
  states.querySelectorAll('.state').forEach((p) => {
    p.setAttribute('tabindex', '0');
    p.setAttribute('role', 'button');
    p.setAttribute('aria-label', `${p.dataset.name}${regionOf.has(p.dataset.name) ? `, ${regionOf.get(p.dataset.name).name}` : ''}`);
    p.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        choose(p.dataset.name);
      }
    });
  });
  select.addEventListener('change', () => select.value && choose(select.value));
  legend.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) choose(b.dataset.state);
  });

  return { choose, get picked() { return picked; } };
}
