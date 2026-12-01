const SOURCES = {
  calendar: ['../assets/ritu-calendar.json', 'https://cdn.jsdelivr.net/gh/shyamkirankotnana/shyamkotnana.com@main/tools/assets/ritu-calendar.json'],
  geo: ['../assets/india-states.geojson', 'https://cdn.jsdelivr.net/gh/shyamkirankotnana/shyamkotnana.com@main/tools/assets/india-states.geojson'],
};

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

async function fetchFirst(urls, check) {
  let lastError;
  for (const url of urls) {
    try {
      const res = await fetch(new URL(url, location.href), { cache: 'force-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (!check(json)) throw new Error('Unexpected data shape');
      return json;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

export function loadCalendar() {
  return fetchFirst(SOURCES.calendar, (d) => Array.isArray(d?.ritus) && d.ritus.length === 6 && Array.isArray(d.years) && Array.isArray(d.regions) && Array.isArray(d.monsoon?.stations));
}

export function loadGeo() {
  return fetchFirst(SOURCES.geo, (g) => g?.type === 'FeatureCollection' && Array.isArray(g.features));
}

export function todayIST() {
  const override = new URLSearchParams(location.search).get('date');
  if (override && /^\d{4}-\d{2}-\d{2}$/.test(override)) return override;
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

const toUTC = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

export function daysBetween(a, b) {
  return Math.round((toUTC(b) - toUTC(a)) / 86400000);
}

export function fmtDate(iso, withYear = true) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}${withYear ? ` ${y}` : ''}`;
}

export function fmtRange(start, end) {
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${fmtDate(start, !sameYear)} – ${fmtDate(end)}`;
}

export function fmtMMDD(mmdd) {
  const [m, d] = mmdd.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

export function coverage(data) {
  return { start: data.years[0].start, end: data.years[data.years.length - 1].end };
}

export function rituById(data, id) {
  return data.ritus.find((r) => r.id === id);
}

export function rituIndex(data, id) {
  return data.ritus.findIndex((r) => r.id === id);
}

export function findMonth(data, iso) {
  for (const year of data.years) {
    for (const month of year.months) {
      if (month.start <= iso && iso <= month.end) return { year, month };
    }
  }
  return null;
}

export function rituSpan(year, rituId) {
  const months = year.months.filter((m) => m.ritu === rituId);
  if (!months.length) return null;
  return { start: months[0].start, end: months[months.length - 1].end, months };
}

export function currentRitu(data, iso = todayIST()) {
  const hit = findMonth(data, iso);
  if (!hit) return null;
  const ritu = rituById(data, hit.month.ritu);
  return { ritu, index: rituIndex(data, ritu.id), year: hit.year, month: hit.month, span: rituSpan(hit.year, ritu.id) };
}

export function daysLeft(data, iso = todayIST()) {
  const cur = currentRitu(data, iso);
  if (!cur) return null;
  return daysBetween(iso, cur.span.end) + 1;
}

export function yearFor(data, iso = todayIST()) {
  return findMonth(data, iso)?.year ?? (iso < data.years[0].start ? data.years[0] : data.years[data.years.length - 1]);
}

export function rituName(ritu, lang) {
  if (lang === 'en') return ritu.en;
  return ritu[lang] || ritu.te;
}

function parseWindow(text) {
  const parts = text.split('-').map((p) => MONTHS.indexOf(p.trim()));
  if (parts.some((p) => p < 0)) return [];
  const [a, b = a] = parts;
  const out = [];
  for (let m = a; ; m = (m + 1) % 12) {
    out.push(m);
    if (m === b) break;
  }
  return out;
}

export function seasonMonths(season) {
  const sow = parseWindow(season.sow);
  const harvest = parseWindow(season.harvest);
  const grow = [];
  if (sow.length && harvest.length) {
    for (let m = (sow[sow.length - 1] + 1) % 12; m !== harvest[0]; m = (m + 1) % 12) {
      if (sow.includes(m)) break;
      grow.push(m);
    }
  }
  const status = Array.from({ length: 12 }, (_, m) => (harvest.includes(m) ? 'harvest' : sow.includes(m) ? 'sow' : grow.includes(m) ? 'grow' : 'off'));
  return { sow, harvest, grow, status };
}

function seasonLabel(season) {
  const crops = season.crops.slice(0, 2).map((c) => c.toLowerCase()).join(' and ');
  return `${season.name} (${crops})`;
}

export function monthStatus(region, iso = todayIST()) {
  const month = Number(iso.slice(5, 7)) - 1;
  const items = region.seasons.map((season) => {
    const { status, sow, harvest } = seasonMonths(season);
    const state = status[month];
    let text;
    if (state === 'sow') text = `${seasonLabel(season)} is being sown`;
    else if (state === 'grow') text = `${seasonLabel(season)} is growing`;
    else if (state === 'harvest') text = `${seasonLabel(season)} harvest is on`;
    else {
      const sinceHarvest = (month - harvest[harvest.length - 1] + 12) % 12;
      const untilSow = (sow[0] - month + 12) % 12;
      text = sinceHarvest <= untilSow ? `${seasonLabel(season)} harvest is done` : `${seasonLabel(season)} sowing starts in ${MONTHS_LONG[sow[0]]}`;
    }
    return { season, state, text };
  });
  return { month, monthName: MONTHS_LONG[month], items, sentence: `Right now (${MONTHS_LONG[month]}): ${items.map((i) => i.text).join('; ')}.` };
}

export function sortedOnsets(data) {
  return [...data.monsoon.stations].sort((a, b) => a.onset.localeCompare(b.onset));
}
