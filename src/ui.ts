// All on-screen UI: top bar, place bar, control dock, side drawer panels, popup text, search, story mode.
import { state, set, subscribe, level, baseLevel, surgeM, compareLevels, cameWithLink, type Panel, type State } from './state';
import { t, fmt, meters, deg, ltr, siteName, siteTag, big, type Key } from './i18n';
import { icon } from './icons';
import {
  SCENARIOS, SURGES, QUANTILES, slrScenario, slrWarming, warmingFromBudget, budgetForWarming, commitment2000y,
  ANNUAL_EMISSIONS, actionTonnes, consequences, type ActionInput, type Transit, type ScenarioId,
  YEAR_MIN, YEAR_MAX, NOW, co2At, tempAt, seaAt, isPast, SEA_RECORD_START, lastMeasured, history, preindustrialCO2,
} from './science';
import { reached, landPerMetre } from './stats';
import { lineChart } from './charts';
import type { Site, Climate } from './data';
import type { FloodGrid } from './flood';
import * as M from './map';
import { startOrbit, startDrone, stopFlight, onFlightChange, flightMode } from './fly';
import type { FlightState } from './plane';
// three.js + the plane load only when someone flies
let baseBeforeClassic: State['basemap'] = 'map';
let P: typeof import('./plane') | null = null;
const flying = () => !!P && P.flying();
import { relabelHotspots, refreshHotspotPopup, applyHotspots, REPORTS, HOTSPOTS, openHotspotById, closeSheet } from './hotspots';
import { CATS, poiCount, applyPois, relabelPois } from './poi';
import { visible as lv, saveVisible } from './layerstate';
import { renderLearn, initLearn } from './learn';
import { SDGS, RESEARCH, dcSummary, startChecking, setDataCentresVisible, relabelDataCentres } from './research';

let sites: Site[]; let climate: Climate; let grid: FloodGrid;
const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const site = () => sites.find((s) => s.id === state.site) ?? sites[0];
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

export function initUI(s: Site[], c: Climate, g: FloodGrid, hooks: { onPhoto: () => void; onLeavePhoto: () => void }) {
  sites = s; climate = c; grid = g; photoHooks = hooks;
  initLearn(s);
  renderAll();
  bindGlobal();
  subscribe(onChange);
  M.onPointInfo((ll, which) => pointInfo(ll.lng, ll.lat, which));
  initSwipe();
  onFlightChange(() => renderPlacebar());
  if (!cameWithLink && !seenWelcome()) setTimeout(openWelcome, 500);
}
let photoHooks: { onPhoto: () => void; onLeavePhoto: () => void };

function renderAll() {
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'he' ? 'rtl' : 'ltr';
  document.title = `${t('title')} - ${t('subtitle')}`;
  renderTop(); renderPlacebar(); renderDock(); renderRail(); renderLegend(); renderDrawer(); updateLive();
}

// ---------------- change handling ----------------
let floodQueued = false;
function onChange(s: State, ch: Set<keyof State>) {
  if (ch.has('lang')) {
    try { localStorage.setItem('rt-lang', s.lang); } catch { /* ignore */ }
    renderAll(); M.applyLanguage(); relabelHotspots(); relabelDataCentres(); relabelPois(); return;
  }
  if (ch.has('driver') || ch.has('longTerm') || ch.has('scenario') || ch.has('q') || ch.has('surge') || ch.has('compare') || ch.has('style')) renderDock();
  if (ch.has('driver') || ch.has('longTerm') || ch.has('compare')) stopPlay();
  if (ch.has('compare')) { M.setCompare(state.compare, $('#map2')); $('#swipe').hidden = !state.compare; }
  if (ch.has('view')) {
    renderTop();
    if (state.view === '3d' && !M.is3D()) {
      const far = M.map.getZoom() < 12 && !ch.has('site');
      M.enter3D(!far && !ch.has('site'));
      if (far) M.flyToSite(site());
    } else if (state.view === '2d' && M.is3D()) M.enter2D();
  }
  if (ch.has('site')) { renderPlacebar(); M.highlightMarker(); M.flyToSite(site()); }
  if (ch.has('panel')) renderDrawer();
  else if (state.panel && [...ch].some((k) => ['scenario', 'year', 'budget', 'warm', 'driver', 'q', 'manual', 'surge', 'longTerm', 'compare', 'site', 'style'].includes(k))) refreshDrawer();
  if (ch.has('basemap')) M.applyBasemap();
  if (ch.has('buildings')) M.setBuildingsVisible(state.buildings);
  if (ch.has('compare') || ch.has('style') || ch.has('basemap')) renderLegend();
  if (!floodQueued) {
    floodQueued = true;
    requestAnimationFrame(() => { floodQueued = false; M.updateFlood(); M.refreshPopup(); refreshHotspotPopup(); levelListeners.forEach((f) => f()); });
  }
  updateLive();
}
const levelListeners: (() => void)[] = [];
export function onLevelChange(fn: () => void) { levelListeners.push(fn); }

// ---------------- top bar ----------------
function renderTop() {
  $('#top').innerHTML = `
    <div class="brand">
      <div class="logo">${icon('wave', 22)}</div>
      <div class="brand-text"><h1>${t('title')}</h1><p>${t('subtitle')}</p></div>
    </div>
    <div class="seg views" role="tablist">
      ${(['2d', '3d', 'photo'] as const).map((v) => `<button role="tab" aria-selected="${state.view === v}" data-view="${v}" class="${state.view === v ? 'on' : ''}">${t(('view_' + v) as Key)}</button>`).join('')}
    </div>
    <div class="tools">
      <button class="tbtn" data-act="search" title="${t('search')}">${icon('search')}<span>${t('search')}</span></button>
      <button class="tbtn" data-act="tour" title="${t('tour')}">${icon('plane')}<span>${flightMode() === 'tour' ? t('tour_stop') : t('tour')}</span></button>
      <button class="tbtn" data-act="present" title="${t('present')}">${icon('present')}<span>${t('present')}</span></button>
      <a class="tbtn" href="./classic/" title="${t('classic_hint')}">${icon('globe')}<span>${t('classic')}</span></a>
      <button class="tbtn icon-only" data-act="layers" title="${t('layers')}">${icon('layers')}</button>
      <button class="tbtn lang" data-act="lang">${t('lang_switch')}</button>
      <button class="tbtn icon-only" data-act="about" title="${t('about')}">${icon('info')}</button>
    </div>`;
}

function renderPlacebar() {
  const s = site(); const fm = flightMode();
  $('#placebar').innerHTML = `
    <button class="pb-arrow" data-act="prev" aria-label="previous">${icon(state.lang === 'he' ? 'chev_r' : 'chev_l')}</button>
    <button class="pb-site" data-act="places">${icon('pin', 16)}<span class="pb-name">${esc(siteName(s))}</span><span class="pb-tag">${esc(siteTag(s))}</span>${icon('chev_d', 16)}</button>
    <button class="pb-arrow" data-act="next" aria-label="next">${icon(state.lang === 'he' ? 'chev_l' : 'chev_r')}</button>
    <span class="pb-sep"></span>
    <button class="pb-btn ${fm === 'orbit' ? 'on' : ''}" data-act="orbit">${icon('orbit', 16)}<span>${t('orbit')}</span></button>
    <button class="pb-btn ${fm === 'drone' ? 'on' : ''}" data-act="drone">${icon('drone', 16)}<span>${t('drone')}</span></button>
    <button class="pb-btn plane-btn ${flying() && tourKind === 'free' ? 'on' : ''}" data-act="plane">${icon('plane', 16)}<span>${t('fly_plane')}</span></button>
    <button class="pb-btn ${flying() && tourKind === 'train' ? 'on' : ''}" data-act="train">${icon('train', 16)}<span>${t('ride_train')}</span></button>
    ${fm === 'drone' ? `<div class="drone-help">${t('drone_help')}</div>` : ''}`;
  const tb = document.querySelector('[data-act="tour"] span'); if (tb) tb.textContent = fm === 'tour' ? t('tour_stop') : t('tour');
}

// ---------------- dock ----------------
function renderDock() {
  const d = state.driver;
  const yearRow = state.longTerm
    ? `<div class="time long"><span class="long-label">${t('in_2000y')}</span></div>`
    : `<div class="time">
        <button class="play" data-act="play" aria-label="${t('play')}">${icon(playing ? 'pause' : 'play', 16)}</button>
        <div class="yr-wrap">
          <input type="range" id="year" min="${YEAR_MIN}" max="${YEAR_MAX}" step="1" value="${state.year}" aria-label="${t('year')}">
          <div class="yr-ticks">${[1850, 1900, 1950, NOW, 2050, 2100, 2150].map((y, i) => `<button type="button" tabindex="-1" class="${y === NOW ? 'now' : i % 2 ? 'minor' : ''}" data-year="${y}" style="--x:${((y - YEAR_MIN) / (YEAR_MAX - YEAR_MIN)) * 100}%">${y === NOW ? t('today') : y}</button>`).join('')}</div>
        </div>
        <output id="yearv">${state.year}</output>
      </div>
      <div class="era" id="era"></div>`;
  let body = '';
  if (d === 'scenario') {
    body = `<div class="chips scen">${SCENARIOS.map((s) => `
      <button class="chip ${state.scenario === s.id ? 'on' : ''}" data-scen="${s.id}" title="${s.id === 'ssp585_low' ? t('ssp585_low_note') : ''}">
        <i style="background:${s.color}"></i><b>${s.short}</b><span>${t(s.id as Key)}</span></button>`).join('')}</div>
`;
  } else if (d === 'warming') {
    const marks: [number, Key][] = [[1.5, 'mark_15'], [2, 'mark_2'], [2.7, 'mark_now'], [4.4, 'mark_fossil']];
    body = `<div class="budget">
        <div class="row between"><label for="warm">${t('warm_label')}</label><output id="warmv"></output></div>
        <input type="range" id="warm" min="1.5" max="5" step="0.1" value="${state.warm}" class="heat">
        <div class="marks">${marks.map(([v, k]) => `<button data-warm="${v}" class="${v === 1.5 ? 'edge' : ''}" style="--x:${((v - 1.5) / 3.5) * 100}%">${t(k)}</button>`).join('')}</div>
        <div class="row between sub"><span id="warmnow"></span><span id="warmper"></span></div>
      </div>`;
  } else if (d === 'budget') {
    const marks = [{ k: 'mark_15', v: budgetForWarming(1.5) }, { k: 'mark_2', v: budgetForWarming(2) }, { k: 'mark_now', v: budgetForWarming(2.7) }, { k: 'mark_fossil', v: budgetForWarming(4.4) }];
    body = `<div class="budget">
        <div class="row between"><label for="budget">${t('budget_label')}</label><output id="budgetv"></output></div>
        <input type="range" id="budget" min="0" max="6500" step="10" value="${state.budget}" class="eco">
        <div class="marks">${marks.map((m) => `<button data-budget="${Math.round(m.v)}" style="--x:${(Math.max(0, m.v) / 6500) * 100}%">${t(m.k as Key)}</button>`).join('')}</div>
        <div class="row between sub"><span id="budgetyears"></span><span id="budgetwarm"></span></div>
      </div>`;
  } else {
    body = `<div class="budget">
        <div class="row between"><label for="manual">${t('manual_label')}</label><output id="manualv"></output></div>
        <input type="range" id="manual" min="0" max="20" step="0.05" value="${state.manual}">
        <div class="ticks"><span>0</span><span>5</span><span>10</span><span>15</span><span>20 m</span></div>
      </div>`;
  }
  $('#dock').innerHTML = `
    <div class="dock-head">
      <div class="readout">
        <div class="lbl">${t('sea_level')}</div>
        <div class="big" id="lvl"></div>
        <div class="sub" id="lvlsub"></div>
      </div>
      <div class="stats" id="stats"></div>
      <button class="collapse" data-act="collapse" aria-label="collapse">${icon('chev_d', 18)}</button>
    </div>
    <div class="dock-body">
      ${yearRow}
      <div class="row-split">
        <div class="drivers seg">${(['scenario', 'warming', 'budget', 'manual'] as const).map((k) => `<button data-driver="${k}" class="${d === k ? 'on' : ''}">${t(('driver_' + k) as Key)}</button>`).join('')}</div>
        <div class="seg small style-seg" title="${t('style_note')}">${(['real', 'illus', 'classic'] as const).map((k) => `<button data-style="${k}" class="${state.style === k ? 'on' : ''}">${t(('style_' + k) as Key)}</button>`).join('')}</div>
        ${d !== 'manual' ? `<button class="cmp-btn ${state.compare ? 'on' : ''}" data-act="compare">${icon('swap', 16)}<span>${t('compare')}</span></button>` : ''}
      </div>
      ${state.style !== 'real' ? `<p class="style-note">${t(state.style === 'classic' ? 'style_classic_note' : 'style_illus_note')}</p>` : ''}
      <div class="driver-body">${body}</div>
      <details class="opts" ${optsOpen ? 'open' : ''}>
        <summary><span>${t('more_opts')}</span><span class="opt-sum">${optSummary()}</span>${icon('chev_d', 16)}</summary>
        <div class="opt"><label>${t('storm')}</label>
          <div class="seg small">${SURGES.map((s) => `<button data-surge="${s.id}" class="${state.surge === s.id ? 'on' : ''}" title="${t('surge_note')}">${t(('surge_' + s.id) as Key)}${s.m ? ` <small>+${fmt(s.m, 2)}</small>` : ''}</button>`).join('')}</div></div>
        <div class="opt-row">
          ${d !== 'manual' ? `<div class="opt"><label>${t('horizon')}</label><div class="seg small"><button data-long="0" class="${!state.longTerm ? 'on' : ''}">${t('h_year')}</button><button data-long="1" class="${state.longTerm ? 'on' : ''}">${t('h_long')}</button></div></div>` : ''}
          ${d !== 'manual' ? `<div class="opt"><label>${t('range')}</label><div class="seg small">${QUANTILES.map((_, i) => `<button data-q="${i}" class="${state.q === i ? 'on' : ''}">${t(('q' + i) as Key)}</button>`).join('')}</div></div>` : ''}
        </div>
      </details>
    </div>`;
  $('#dock').querySelector('details')!.addEventListener('toggle', (e) => { optsOpen = (e.target as HTMLDetailsElement).open; });
  $('#dock').classList.toggle('collapsed', dockCollapsed);
}
let dockCollapsed = window.innerWidth < 700;
let optsOpen = false;
function optSummary() {
  const parts = [t(('surge_' + state.surge) as Key)];
  if (state.driver !== 'manual') parts.push(state.longTerm ? t('h_long') : t('h_year'));
  if (state.driver !== 'manual' && state.q !== 2) parts.push(t(('q' + state.q) as Key));
  return parts.join(' · ');
}

function renderRail() {
  const items: [Panel, string, Key][] = [['place', 'place', 'tab_place'], ['emissions', 'factory', 'tab_emissions'], ['act', 'leaf', 'tab_act'], ['data', 'chart', 'tab_data'], ['research', 'book', 'tab_research'], ['learn', 'school', 'tab_learn']];
  $('#rail').innerHTML = items.map(([p, ic, k]) => `<button data-panel="${p}" class="${state.panel === p ? 'on' : ''}">${icon(ic, 20)}<span>${t(k)}</span></button>`).join('');
}

function renderLegend() {
  const sat = state.basemap === 'sat';
  if (state.style === 'classic') {
    $('#legend').innerHTML = `
      <div class="lg-row"><i class="lg-sw classic"></i><span>${t('legend_new_sea')}</span></div>
      <div class="lg-row"><i class="lg-sw foam"></i><span>${t('legend_edge')}</span></div>
      <div class="lg-row"><i class="lg-line amber"></i><span>${t('legend_today')}</span></div>
      <div class="lg-row"><i class="lg-sw bld"></i><span>${t('legend_bld')}</span></div>
      <div class="lg-note">${t('legend_classic')}</div>`;
    return;
  }
  $('#legend').innerHTML = `
    <div class="lg-row"><i class="lg-sw sea ${sat ? 'sat' : ''}"></i><span>${t('legend_new_sea')}</span></div>
    <div class="lg-row"><i class="lg-line ${sat ? 'sat' : ''}"></i><span>${t('legend_today')}</span></div>
    <div class="lg-row"><i class="lg-sw bld"></i><span>${t('legend_bld')}</span></div>
    ${state.style === 'illus' ? `<div class="lg-note">${t('legend_illus')}</div>` : ''}`;
}

/** Text that changes continuously with sliders (no re-render). */
function updateLive() {
  const L = level(), base = baseLevel(), sg = surgeM();
  const cmp = state.compare ? compareLevels() : null;
  const lv = $('#lvl'); if (!lv) return;
  const past = pastYear();
  lv.textContent = (past && state.year < SEA_RECORD_START() ? '≈ ' : '') + meters(L);
  const sub = [t(past ? 'vs_base_past' : 'vs_base')];
  if (sg) sub.push(t('incl_storm', { m: meters(sg, 2) }));
  if (past) sub.unshift(String(state.year));
  else if (state.driver === 'scenario' && !state.longTerm && !cmp) sub.unshift(`${SCENARIOS.find((s) => s.id === state.scenario)!.short} · ${state.year}`);
  else if (state.driver === 'warming' && !state.longTerm && !cmp) sub.unshift(`${deg(state.warm)} · ${state.year}`);
  if (state.longTerm) sub.unshift(t('in_2000y'));
  $('#lvlsub').textContent = sub.join(' · ');
  void base;
  const era = $('#era'); if (era) era.innerHTML = eraHtml();
  document.querySelectorAll<HTMLElement>('.yr-ticks button').forEach((b) => b.classList.toggle('on', Number(b.dataset.year) === state.year));
  const il = state.style !== 'real';
  const km2 = state.lang === 'he' ? 'קמ״ר' : 'km²', km = state.lang === 'he' ? 'ק״מ' : 'km';
  const amounts = (l: number) => ({ land: reached('__all', 'land_m2', l, il) / 1e6, bld: reached('__all', 'buildings', l, il), road: reached('__all', 'road_m', l, il) / 1000 });
  if (cmp) {
    const a = amounts(cmp.low), b = amounts(cmp.high);
    const saved = { land: b.land - a.land, bld: b.bld - a.bld, road: b.road - a.road };
    $('#stats').innerHTML = `
      <div class="stat saved"><div class="v">${fmt(saved.land, saved.land < 10 ? 1 : 0)} <small>${km2}</small></div><div class="l">${t('saved_land')}</div></div>
      <div class="stat saved"><div class="v">${fmt(Math.round(saved.bld))}</div><div class="l">${t('saved_bld')}</div></div>
      <div class="stat saved"><div class="v">${fmt(saved.road, saved.road < 10 ? 1 : 0)} <small>${km}</small></div><div class="l">${t('saved_road')}</div></div>
      <div class="scope">${t('saved_scope')}</div>`;
    $('#lvl').innerHTML = `<span class="cmp-l">${meters(cmp.low)}</span> <span class="vs">${t('vs')} ${meters(cmp.high)}</span>`;
    updateSwipeLabels(cmp);
  } else {
    const a = amounts(L);
    $('#stats').innerHTML = `
      <div class="stat"><div class="v">${fmt(a.land, a.land < 10 ? 1 : 0)} <small>${km2}</small></div><div class="l">${t('land')}</div></div>
      <div class="stat"><div class="v">${fmt(Math.round(a.bld))}</div><div class="l">${t('buildings')}</div></div>
      <div class="stat"><div class="v">${fmt(a.road, a.road < 10 ? 1 : 0)} <small>${km}</small></div><div class="l">${t('roads')}</div></div>
      <div class="scope">${t('whole_coast')}${il ? ' · ' + t(('style_' + state.style) as Key) : ''}</div>`;
  }
  const yv = $('#yearv'); if (yv) yv.textContent = String(state.year);
  const yr = $<HTMLInputElement>('#year'); if (yr && Number(yr.value) !== state.year) yr.value = String(state.year);
  if (state.driver === 'budget') {
    const w = warmingFromBudget(state.budget);
    $('#budgetv').textContent = `${fmt(state.budget)} GtCO₂`;
    $('#budgetwarm').innerHTML = `${t('budget_warm')}: <b>${deg(w)}</b>`;
    $('#budgetyears').textContent = t('budget_years', { n: fmt(state.budget / ANNUAL_EMISSIONS), r: fmt(ANNUAL_EMISSIONS, 0) });
    const b = $<HTMLInputElement>('#budget'); if (b && Number(b.value) !== state.budget) b.value = String(state.budget);
  }
  if (state.driver === 'warming') {
    $('#warmv').textContent = deg(state.warm);
    const last = lastMeasured().temp;
    $('#warmnow').textContent = t('warm_now', { v: deg(tempAt(last) ?? 0), y: last });
    $('#warmper').textContent = t('warm_per', { n: fmt(((slrWarming(5, 2100) - slrWarming(1.5, 2100)) / 3.5) * 100) });
    const b = $<HTMLInputElement>('#warm'); if (b && Number(b.value) !== state.warm) b.value = String(state.warm);
  }
  if (state.driver === 'manual') {
    $('#manualv').textContent = meters(state.manual);
    const b = $<HTMLInputElement>('#manual'); if (b && Number(b.value) !== state.manual) b.value = String(state.manual);
  }
}

// ---------------- play ----------------
let playing = false, playTimer = 0;
function stopPlay() { if (playing) togglePlay(); }
/** The chosen year lies in the measured past (no projection involved). */
function pastYear() { return state.driver !== 'manual' && !state.longTerm && !state.compare && isPast(state.year); }
/** Warming the chosen future leads to (C above 1850-1900). */
function pathWarming() {
  return state.driver === 'warming' ? state.warm : state.driver === 'budget' ? warmingFromBudget(state.budget) : SCENARIOS.find((s) => s.id === state.scenario)!.warm2100;
}
/** The strip under the year slider: what was measured in a past year, or where the chosen future leads. */
function eraHtml(): string {
  if (state.longTerm || state.driver === 'manual') return '';
  const y = state.year, last = lastMeasured();
  const chip = (k: string, v: string, cls = '') => `<span class="era-chip ${cls}"><small>${k}</small><b>${v}</b></span>`;
  if (y <= last.temp) {
    const c = co2At(y), w = tempAt(y);
    return `<span class="era-tag past">${t('era_measured')}</span>` +
      (c != null ? chip('CO₂', ltr(`${fmt(c)} ppm`)) : '') +
      (w != null ? chip(t('era_warming'), deg(w), w >= 0.5 ? 'warm' : '') : '') +
      (seaAt(y) == null ? `<span class="era-note">${t('era_nosea', { y: SEA_RECORD_START() })}</span>` : '');
  }
  return `<span class="era-tag future">${t('era_projected')}</span>` +
    chip(t('era_now', { y: last.temp }), `${ltr(`${fmt(co2At(last.co2) ?? 0)} ppm`)} · ${deg(tempAt(last.temp) ?? 0)}`) +
    chip(t('era_path'), deg(pathWarming()), 'warm');
}
function togglePlay() {
  playing = !playing;
  if (playing) {
    if (state.year >= YEAR_MAX) set({ year: YEAR_MIN });
    let last = performance.now();
    const step = (ts: number) => {
      if (!playing) return;
      if (ts - last > 45) { last = ts; if (state.year >= YEAR_MAX) { togglePlay(); return; } set({ year: state.year + 1 }); }
      playTimer = requestAnimationFrame(step);
    };
    playTimer = requestAnimationFrame(step);
  } else cancelAnimationFrame(playTimer);
  const b = $('[data-act="play"]'); if (b) b.innerHTML = icon(playing ? 'pause' : 'play', 16);
}

// ---------------- drawer ----------------
function renderDrawer() {
  renderRail();
  const dr = $('#drawer');
  document.body.classList.toggle('drawer-open', !!state.panel && state.panel !== 'about');
  if (!state.panel || state.panel === 'about') {
    dr.hidden = true;
    if (state.panel === 'about') openAbout();
    return;
  }
  dr.hidden = false;
  const tabs: [Panel, Key][] = [['place', 'tab_place'], ['emissions', 'tab_emissions'], ['act', 'tab_act'], ['data', 'tab_data'], ['research', 'tab_research'], ['learn', 'tab_learn']];
  dr.innerHTML = `
    <div class="dr-tabs">${tabs.map(([p, k]) => `<button data-panel="${p}" class="${state.panel === p ? 'on' : ''}">${t(k)}</button>`).join('')}
      <button class="dr-close" data-panel="" aria-label="${t('close')}">${icon('close')}</button></div>
    <div class="dr-body" id="drbody"></div>`;
  refreshDrawer(true);
}

function refreshDrawer(full = false) {
  const body = $('#drbody'); if (!body) return;
  const p = state.panel;
  if (p === 'place') renderPlace(body);
  else if (p === 'emissions') renderEmissions(body, full);
  else if (p === 'act') { if (full || !body.querySelector('.act')) renderAct(body); else updateAct(); }
  else if (p === 'data') renderData(body);
  else if (p === 'research') renderResearch(body);
  else if (p === 'learn') { if (full || !body.querySelector('.learn-tabs')) renderLearn(body); }
}

// ----- place panel -----
function renderPlace(body: HTMLElement) {
  const s = site();
  const cmp = state.compare ? compareLevels() : null;
  const L = cmp ? cmp.low : level();
  const km = state.lang === 'he' ? 'ק״מ' : 'km';
  const ha = state.lang === 'he' ? 'דונם' : 'ha';
  const landHa = (v: number) => state.lang === 'he' ? v / 1000 : v / 1e4; // dunam or hectare
  const r = (k: 'buildings' | 'land_m2' | 'road_m', l: number) => reached(s.id, k, l, state.style !== 'real');
  const rows = [
    { id: 'ssp119' as ScenarioId }, { id: 'ssp245' as ScenarioId }, { id: 'ssp585' as ScenarioId }, { id: 'ssp585_low' as ScenarioId },
  ];
  const sg = surgeM();
  body.innerHTML = `
    <h2>${esc(siteName(s))}</h2><p class="muted">${esc(siteTag(s))}</p>
    <div class="btnrow"><button class="btn" data-act="orbit">${icon('orbit', 16)} ${t('orbit')}</button><button class="btn" data-act="drone">${icon('drone', 16)} ${t('drone')}</button></div>
    <div class="cards3">
      <div class="card"><div class="v">${fmt(landHa(r('land_m2', L)), 0)} <small>${ha}</small></div><div class="l">${t('land')}</div></div>
      <div class="card"><div class="v">${fmt(Math.round(r('buildings', L)))}</div><div class="l">${t('buildings')}</div></div>
      <div class="card"><div class="v">${fmt(r('road_m', L) / 1000, 1)} <small>${km}</small></div><div class="l">${t('roads')}</div></div>
    </div>
    <p class="muted small">${t('at_level')}: ${meters(L)}</p>
    <h3>${t('exposure_title')}</h3>
    <div id="expchart"></div>
    <h3>${t('when_floods')}</h3>
    <table class="tbl"><thead><tr><th></th><th>2050</th><th>2100</th><th>2150</th></tr></thead><tbody>
      ${rows.map(({ id }) => {
        const sc = SCENARIOS.find((x) => x.id === id)!;
        return `<tr><td><i class="dotc" style="background:${sc.color}"></i>${sc.short}</td>${[2050, 2100, 2150].map((y) => {
          const l = slrScenario(id, y, state.q) + sg;
          return `<td><b>${meters(l, 2)}</b><br><span class="muted">${fmt(Math.round(r('buildings', l)))} ${t('bld_short')}</span></td>`;
        }).join('')}</tr>`;
      }).join('')}
    </tbody></table>
    <p class="muted small">${t('click_hint')}</p>`;
  const maxL = Math.max(6, Math.ceil(L + 1));
  const pts: [number, number][] = [];
  for (let l = 0; l <= maxL; l += maxL / 120) pts.push([l, r('buildings', l)]);
  const ymax = niceMax(Math.max(10, pts[pts.length - 1][1]));
  lineChart($('#expchart'), {
    series: [{ label: t('exposure_y'), color: '#3987e5', points: pts, area: true, endLabel: false }],
    x: [0, maxL], y: [0, ymax], xTicks: ticks(0, maxL, 6), yTicks: ticks(0, ymax, 4),
    xFmt: (v) => `${fmt(v)} m`, yFmt: (v) => compact(v),
    vline: { x: Math.min(maxL, L), label: meters(L, 1) },
    tip: (x) => `<b>${meters(x, 1)}</b><br>${fmt(Math.round(r('buildings', x)))} ${t('bld_short')} · ${fmt(landHa(r('land_m2', x)), 0)} ${ha}`,
  });
}

// ----- emissions panel -----
function renderEmissions(body: HTMLElement, full: boolean) {
  const gt = state.driver === 'budget' ? state.budget : budgetForWarming(pathWarming());
  const w = warmingFromBudget(gt);
  const s2100 = slrWarming(w, 2100, 2), lo = slrWarming(w, 2100, 1), hi = slrWarming(w, 2100, 3);
  const lt = commitment2000y(w);
  const left = budgetForWarming(1.5);
  if (full || !body.querySelector('.chain')) {
    body.innerHTML = `
      <h2>${t('tab_emissions')}</h2><p class="muted">${t('em_intro')}</p>
      <div class="budget panel-budget">
        <input type="range" id="budget2" min="0" max="6500" step="10" value="${Math.round(gt)}" class="eco" aria-label="${t('budget_label')}">
      </div>
      <div class="chain" id="chain"></div>
      <div class="callout"><b>${t('em_budget_left')}: ${ltr(`≈ ${fmt(left)} GtCO₂`)}</b><br>${t('em_budget_gone', { n: fmt(left / ANNUAL_EMISSIONS) })}</div>
      <h3>${t('em_chart')}</h3><div id="emchart"></div>
      <p class="muted small">${t('em_long_note')}</p>`;
    const pts: [number, number][] = [], band: [number, number, number][] = [];
    for (let x = 1.5; x <= 5.001; x += 0.05) { pts.push([x, slrWarming(x, 2100, 2)]); band.push([x, slrWarming(x, 2100, 1), slrWarming(x, 2100, 3)]); }
    lineChart($('#emchart'), {
      series: [{ label: t('median'), color: '#3987e5', points: pts, band, endLabel: true }],
      x: [1.5, 5], y: [0, 1.2], xTicks: [2, 3, 4, 5], yTicks: [0, 0.4, 0.8, 1.2],
      xFmt: (v) => `${fmt(v, v % 1 ? 1 : 0)} °C`, yFmt: (v) => `${fmt(v, 1)} m`,
      vline: { x: Math.max(1.5, Math.min(5, w)), label: `+${fmt(w, 1)} °C` },
      // (chart text is always left-to-right)
      tip: (x) => `<b>+${fmt(x, 1)} °C</b><br>${t('median')}: ${meters(slrWarming(x, 2100, 2))}<br>${t('likely')}: ${meters(slrWarming(x, 2100, 1))} – ${meters(slrWarming(x, 2100, 3))}`,
    });
  }
  $('#chain').innerHTML = `
    <div class="link"><span class="k">${t('em_step1')}</span><span class="val">${ltr(`${fmt(Math.max(0, gt))} GtCO₂`)}</span></div>
    <div class="arrow">↓</div>
    <div class="link"><span class="k">${t('em_step2')}</span><span class="val warm">${deg(w)}</span></div>
    <div class="arrow">↓</div>
    <div class="link"><span class="k">${t('em_step3')}</span><span class="val">${meters(s2100)} <small>(${meters(lo)} – ${meters(hi)})</small></span></div>
    <div class="arrow">↓</div>
    <div class="link big"><span class="k">${t('em_step4')}</span><span class="val danger">${meters(lt.mid, 1)} <small>(${fmt(lt.lo, 0)}–${fmt(lt.hi, 0)} m${lt.interpolated ? '*' : ''})</small></span></div>`;
  const b2 = $<HTMLInputElement>('#budget2'); if (b2 && document.activeElement !== b2) b2.value = String(Math.round(gt));
}

// ----- act panel -----
const act: ActionInput & { who: string } = {
  commuteKm: 30, commuteDays: 4, transit: 'train', flightsShort: 1, flightsLong: 0, plantDays: 3, energyPct: 30, years: 10, people: 30, who: 'seminar',
};
const WHO: Record<string, number> = { me: 1, seminar: 30, uni: 30000, israel: 10_000_000, world: 8_200_000_000 };
function renderAct(body: HTMLElement) {
  const slider = (id: keyof ActionInput, min: number, max: number, step: number, label: string, unit = '') =>
    `<div class="sl"><div class="row between"><label for="a-${id}">${label}</label><output id="o-${id}">${fmt(act[id] as number)}${unit}</output></div>
     <input type="range" class="eco" id="a-${id}" data-a="${id}" min="${min}" max="${max}" step="${step}" value="${act[id]}"></div>`;
  body.innerHTML = `<div class="act">
    <h2>${t('tab_act')}</h2><p class="muted">${t('act_intro')}</p>
    <h3>${t('act_who')}</h3>
    <div class="seg small wrap">${Object.keys(WHO).map((k) => `<button data-who="${k}" class="${act.who === k ? 'on' : ''}">${t(('who_' + k) as Key)}</button>`).join('')}</div>
    <div class="row people"><input type="number" id="a-people" min="1" value="${act.people}"><span>${t('people')}</span><span class="muted">·</span><span>${t('act_years')}</span><input type="number" id="a-years" min="1" max="80" value="${act.years}"><span>${t('years')}</span></div>
    <div class="lever"><h4>🚆 ${t('act_commute')}</h4>
      ${slider('commuteKm', 0, 120, 5, t('act_km'), ' km')}
      ${slider('commuteDays', 0, 7, 1, t('act_days'))}
      <div class="seg small wrap">${(['train', 'lightrail', 'bus', 'bike', 'ebike'] as Transit[]).map((m) => `<button data-transit="${m}" class="${act.transit === m ? 'on' : ''}">${t(('t_' + m) as Key)}</button>`).join('')}</div></div>
    <div class="lever"><h4>✈️ ${t('act_flights')}</h4>${slider('flightsShort', 0, 6, 1, t('act_short'))}${slider('flightsLong', 0, 4, 1, t('act_long'))}</div>
    <div class="lever"><h4>🥗 ${t('act_diet')}</h4>${slider('plantDays', 0, 7, 1, t('act_plant'))}</div>
    <div class="lever"><h4>☀️ ${t('act_energy')}</h4>${slider('energyPct', 0, 100, 5, t('act_energy_pct'), '%')}</div>
    <div id="actres"></div></div>`;
  updateAct();
}
function updateAct() {
  const r = actionTonnes(act);
  const slr2100PerC = (slrWarming(3, 2100) - slrWarming(2, 2100));
  const L = Math.max(1, baseLevel());
  const c = consequences(r.total, slr2100PerC, landPerMetre(state.longTerm ? L : 3));
  for (const k of ['commuteKm', 'commuteDays', 'flightsShort', 'flightsLong', 'plantDays', 'energyPct'] as const) {
    const o = document.getElementById('o-' + k); if (o) o.textContent = fmt(act[k]) + (k === 'commuteKm' ? ' km' : k === 'energyPct' ? '%' : '');
  }
  const parts = r.parts, sum = Math.max(1e-9, parts.commute + parts.flights + parts.diet + parts.energy);
  const bar = (['commute', 'flights', 'diet', 'energy'] as const).map((k, i) => `<i style="width:${(parts[k] / sum) * 100}%;background:${['#3987e5', '#d95926', '#199e70', '#c98500'][i]}" title="${t(('part_' + k) as Key)}: ${fmt(parts[k], 2)} t"></i>`).join('');
  const tons = r.total;
  const area = c.coastM2;
  $('#actres').innerHTML = `
    <div class="result-hero">
      <div class="k">${t('res_co2')}</div>
      <div class="v">${big(tons)} <small>t CO₂</small></div>
      <div class="muted">${fmt(r.perPersonYear, 2)} t ${t('res_peryear')} · ${t('res_vs')}</div>
    </div>
    <div class="stackbar">${bar}</div>
    <div class="legend-inline">${(['commute', 'flights', 'diet', 'energy'] as const).map((k, i) => `<span><i style="background:${['#3987e5', '#d95926', '#199e70', '#c98500'][i]}"></i>${t(('part_' + k) as Key)} ${fmt(parts[k], 2)} t</span>`).join('')}</div>
    <div class="cards2">
      <div class="card"><div class="v">${big(c.seaIce)} m²</div><div class="l">${t('res_ice')}</div></div>
      <div class="card"><div class="v">${big(c.waterLong)} m³</div><div class="l">${t('res_water')}</div><div class="muted small">${t('res_pools', { n: big(c.waterLong / 2500) })}</div></div>
      <div class="card"><div class="v">${big(area)} m²</div><div class="l">${t('res_coast')}</div></div>
      <div class="card"><div class="v">${big(c.warming)} °C</div><div class="l">${t('res_warming')}</div></div>
    </div>
    <p class="callout">${t('res_honest')}</p>`;
}

// ----- data panel -----
function renderData(body: HTMLElement) {
  const g = climate.tide_gauge.data['1797'];
  const co2 = climate.co2;
  const hs = history();
  const hy = [hs.start, Math.max(lastMeasured().co2, lastMeasured().temp)] as [number, number];
  const seaFirst = hs.gmsl.m[0], seaLast = hs.gmsl.m[hs.gmsl.m.length - 1];
  const co2First = hs.co2.ppm[0], co2Last = hs.co2.ppm[hs.co2.ppm.length - 1];
  body.innerHTML = `
    <h2>${t('tab_data')}</h2>
    <h3>${t('hist_title')}</h3>
    <p class="muted small">${t('hist_intro')}</p>
    <div class="cards3 hist-cards">
      <div class="card"><div class="v">${ltr(`${fmt(co2First)} → ${fmt(co2Last)}`)}</div><div class="l">${t('hist_card_co2', { p: fmt((co2Last / co2First - 1) * 100) })}</div></div>
      <div class="card"><div class="v warm">${deg(tempAt(lastMeasured().temp) ?? 0)}</div><div class="l">${t('hist_card_temp', { y: lastMeasured().temp })}</div></div>
      <div class="card"><div class="v sea">${ltr(`+${fmt((seaLast - seaFirst) * 100)} cm`)}</div><div class="l">${t('hist_card_sea', { y: SEA_RECORD_START() })}</div></div>
    </div>
    <h4 class="hist-h">${t('hist_co2')}</h4><div id="hco2"></div><p class="muted small">${t('hist_co2_note', { v: fmt(preindustrialCO2()) })}</p>
    <h4 class="hist-h">${t('hist_temp')}</h4><div id="htemp"></div><p class="muted small">${t('hist_temp_note')}</p>
    <h4 class="hist-h">${t('hist_sea')}</h4><div id="hsea"></div><p class="muted small">${t('hist_sea_note', { y: SEA_RECORD_START() })}</p>
    <button class="btn" data-act="watch">${icon('play', 16)} ${t('btn_watch')}</button>
    <h3>${t('data_gauge')}</h3>
    <div id="gchart"></div>
    <p class="muted small">${t('data_trend', { r: fmt(g.trend_mm_yr, 1) })}</p>
    <h3>${t('data_co2')}</h3>
    <div id="cchart"></div>
    <p class="muted small">${t('data_latest', { ppm: fmt(co2.latest.ppm, 1), m: co2.latest.month, y: co2.latest.year })}</p>
    <h3>${t('reports')}</h3><ul class="sources">${REPORTS.map((r) => `<li><a href="${r.u}" target="_blank" rel="noopener">${esc(r.t)} ↗</a></li>`).join('')}</ul>
    <h3>${t('data_sources')}</h3><ul class="sources">${t('sources_list')}</ul>`;
  const mark = !state.longTerm && state.driver !== 'manual' && state.year >= hy[0] && state.year <= hy[1] ? { x: state.year, label: String(state.year) } : undefined;
  const xT = [1850, 1900, 1950, 2000];
  const at = (ys: number[], vs: number[], x: number) => { const i = ys.indexOf(Math.round(x)); return i < 0 ? null : vs[i]; };
  lineChart($('#hco2'), {
    series: [{ label: 'CO₂', color: '#d95926', points: hs.co2.years.map((y, i) => [y, hs.co2.ppm[i]] as [number, number]), area: true, endLabel: false }],
    x: hy, y: [260, 440], xTicks: xT, yTicks: [260, 320, 380, 440], height: 150, xFmt: String, yFmt: (v) => `${v}`,
    hline: { y: preindustrialCO2(), label: '' }, vline: mark,
    tip: (x) => { const v = at(hs.co2.years, hs.co2.ppm, x); return `<b>${Math.round(x)}</b>` + (v != null ? `<br>${fmt(v, 1)} ppm` : ''); },
  });
  lineChart($('#htemp'), {
    series: [{ label: '°C', color: '#f59e0b', points: hs.temp.years.map((y, i) => [y, hs.temp.c[i]] as [number, number]), endLabel: false }],
    x: hy, y: [-0.5, 2], xTicks: xT, yTicks: [-0.5, 0, 0.5, 1, 1.5, 2], height: 150, xFmt: String, yFmt: (v) => `${v > 0 ? '+' : ''}${fmt(v, 1)}°`,
    hline: { y: 1.5, label: '1.5 °C' }, vline: mark,
    tip: (x) => { const v = at(hs.temp.years, hs.temp.c, x); return `<b>${Math.round(x)}</b>` + (v != null ? `<br>${v >= 0 ? '+' : '−'}${fmt(Math.abs(v), 2)} °C` : ''); },
  });
  lineChart($('#hsea'), {
    series: [{ label: 'cm', color: '#3987e5', points: hs.gmsl.years.map((y, i) => [y, hs.gmsl.m[i] * 100] as [number, number]), area: false, endLabel: false }],
    x: hy, y: [-25, 10], xTicks: xT, yTicks: [-20, -10, 0, 10], height: 150, xFmt: String, yFmt: (v) => `${v > 0 ? '+' : ''}${v} cm`,
    hline: { y: 0, label: '' }, vline: mark,
    tip: (x) => { const v = at(hs.gmsl.years, hs.gmsl.m, x); return `<b>${Math.round(x)}</b>` + (v != null ? `<br>${v >= 0 ? '+' : '−'}${fmt(Math.abs(v) * 100, 1)} cm` : `<br>${t('era_nosea', { y: SEA_RECORD_START() })}`); },
  });
  const yrs: number[] = []; for (let y = 2020; y <= 2150; y += 5) yrs.push(y);
  const show: ScenarioId[] = ['ssp119', 'ssp245', 'ssp585'];
  const colors: Record<string, string> = { ssp119: '#3987e5', ssp245: '#c98500', ssp585: '#d55181' };
  const sel = state.scenario;
  const series = show.map((id) => ({
    label: SCENARIOS.find((s) => s.id === id)!.short, color: colors[id],
    points: yrs.map((y) => [y, slrScenario(id, y, 2)] as [number, number]),
    band: id === sel ? yrs.map((y) => [y, slrScenario(id, y, 1), slrScenario(id, y, 3)] as [number, number, number]) : undefined,
  }));
  if (!show.includes(sel)) series.push({
    label: SCENARIOS.find((s) => s.id === sel)!.short, color: '#e8eef5',
    points: yrs.map((y) => [y, slrScenario(sel, y, 2)] as [number, number]),
    band: yrs.map((y) => [y, slrScenario(sel, y, 1), slrScenario(sel, y, 3)] as [number, number, number]),
  });
  series.push({ label: t('observed'), color: '#e8eef5', points: g.years.map((y, i) => [y, g.m[i]] as [number, number]), dots: true } as any);
  const ymax = sel === 'ssp585_low' ? 3 : 2;
  lineChart($('#gchart'), {
    series, x: [1995, 2150], y: [-0.1, ymax], xTicks: [2000, 2050, 2100, 2150], yTicks: ticks(0, ymax, 4),
    xFmt: String, yFmt: (v) => `${fmt(v, 1)} m`, vline: { x: 2026, label: '2026' },
    tip: (x) => {
      const y = Math.round(x);
      const obs = g.years.indexOf(y);
      return `<b>${y}</b>` + (obs >= 0 ? `<br>${t('observed')}: ${meters(g.m[obs])}` : '') +
        (y >= 2020 ? show.map((id) => `<br><i class="dotc" style="background:${colors[id]}"></i>${SCENARIOS.find((s) => s.id === id)!.short}: ${meters(slrScenario(id, y, 2))}`).join('') : '');
    },
  });
  const cy = Object.keys(co2.annual).map(Number).sort((a, b) => a - b);
  lineChart($('#cchart'), {
    series: [{ label: 'CO₂', color: '#d95926', points: cy.map((y) => [y, co2.annual[y]] as [number, number]), endLabel: false }],
    x: [cy[0], cy[cy.length - 1]], y: [300, 440], xTicks: [1960, 1980, 2000, 2020], yTicks: [300, 340, 380, 420],
    xFmt: String, yFmt: (v) => `${v}`, hline: { y: 280, label: '' },
    tip: (x) => { const y = Math.round(x); return co2.annual[y] ? `<b>${y}</b><br>${fmt(co2.annual[y], 1)} ppm` : `<b>${y}</b>`; },
  });
}

function ticks(a: number, b: number, n: number) { const s = (b - a) / n; return Array.from({ length: n + 1 }, (_, i) => +(a + s * i).toFixed(2)); }
function niceMax(v: number) { const p = 10 ** Math.floor(Math.log10(v)); const m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }
function compact(v: number) { return v >= 1000 ? fmt(v / 1000, v % 1000 ? 1 : 0) + 'k' : fmt(v); }

// ---------------- point info (map click) ----------------
export function pointInfo(lon: number, lat: number, which: 'main' | 'other' = 'main'): string {
  const c = grid.sample(lon, lat);
  if (!c) return `<div class="pi"><p>${t('pop_high')}</p></div>`;
  if (c.sea) return `<div class="pi"><p>${t('pop_sea')}</p></div>`;
  const cmp = state.compare ? compareLevels() : null;
  const L = cmp ? (which === 'main' ? cmp.low : cmp.high) : level();
  const il = state.style === 'illus';
  const reach = il ? c.fillIllus : c.fill;
  const basin = c.fill - c.ground > 0.3;
  const flooded = reach < L;
  const sg = surgeM();
  const first = (id: ScenarioId) => {
    for (let y = 2020; y <= 2150; y++) if (slrScenario(id, y, state.q) + sg > reach) return String(y);
    return t('never');
  };
  return `<div class="pi">
    ${cmp ? `<div class="pi-sub">${which === 'main' ? t('swipe_low') : t('swipe_high')}</div>` : ''}
    <div class="pi-row"><span>${t('pop_ground')}</span><b>${meters(c.ground, 1)}</b></div>
    <div class="pi-row"><span>${t('pop_reach')}</span><b>${meters(Math.max(0, c.fill), 1)}</b></div>
    ${il ? `<div class="pi-row"><span>${t('pop_erosion')}</span><b>${meters(Math.max(0, c.fillIllus), 1)}</b></div><p class="muted small">${t('pop_dist', { m: fmt(c.dist), r: fmt(c.retreat) })}</p>` : ''}
    ${basin ? `<p class="muted small">${t('pop_basin')}</p>` : ''}
    <p class="${flooded ? 'pi-wet' : 'pi-dry'}">${flooded ? (c.fill < L ? t('pop_flooded', { d: meters(L - c.ground, 1).replace('+', '') }) : t('pop_eroded')) : t('pop_dry')}</p>
    <div class="pi-sub">${t('pop_year')}${sg ? ` (${t('incl_storm', { m: meters(sg, 2) })})` : ''}</div>
    ${(['ssp119', 'ssp245', 'ssp585', 'ssp585_low'] as ScenarioId[]).map((id) => {
      const sc = SCENARIOS.find((x) => x.id === id)!;
      return `<div class="pi-row"><span><i class="dotc" style="background:${sc.color}"></i>${sc.short}</span><b>${first(id)}</b></div>`;
    }).join('')}
  </div>`;
}

// ---------------- swipe comparison ----------------
function initSwipe() {
  const sw = $('#swipe'), m2 = $('#map2');
  let x = window.innerWidth / 2;
  const place = (nx: number) => {
    x = Math.max(40, Math.min(window.innerWidth - 40, nx));
    sw.style.left = x + 'px';
    m2.style.clipPath = `inset(0 0 0 ${x}px)`;
  };
  place(x);
  const handle = sw.querySelector('.sw-handle') as HTMLElement;
  handle.addEventListener('pointerdown', (e) => {
    handle.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => place(ev.clientX);
    const up = () => { handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', up); };
    handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', up);
  });
  window.addEventListener('resize', () => place(Math.min(x, window.innerWidth - 40)));
  sw.hidden = !state.compare;
  if (state.compare) M.setCompare(true, m2);
}
function updateSwipeLabels(cmp: { low: number; high: number }) {
  const lo = $('#swipe .sw-lo'), hi = $('#swipe .sw-hi');
  if (!lo) return;
  const when = state.longTerm ? t('h_long') : String(state.year);
  lo.innerHTML = `<b>${t('swipe_low')}</b><span>${meters(cmp.low)} · ${when}</span>`;
  hi.innerHTML = `<b>${t('swipe_high')}</b><span>${meters(cmp.high)} · ${when}</span>`;
}

// ---------------- search ----------------
let searchTimer = 0;
function openSearch() {
  const box = $('#searchbox');
  box.hidden = !box.hidden;
  if (box.hidden) return;
  box.innerHTML = `<input id="q" type="search" placeholder="${t('search_ph')}" autocomplete="off"><ul id="qres"></ul>`;
  const inp = $<HTMLInputElement>('#q'); inp.focus();
  inp.addEventListener('input', () => {
    clearTimeout(searchTimer);
    const q = inp.value.trim();
    // local site names first
    const local = sites.filter((s) => (s.en + ' ' + s.he).toLowerCase().includes(q.toLowerCase())).slice(0, 4);
    const show = (rows: { name: string; sub: string; lon: number; lat: number; site?: string }[]) => {
      $('#qres').innerHTML = rows.length ? rows.map((r, i) => `<li><button data-i="${i}"><b>${esc(r.name)}</b><span>${esc(r.sub)}</span></button></li>`).join('') : `<li class="muted">${t('search_none')}</li>`;
      $('#qres').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
        const r = rows[Number(b.dataset.i)];
        box.hidden = true;
        if (r.site) set({ site: r.site });
        else { M.map.flyTo({ center: [r.lon, r.lat], zoom: 16, duration: 2500 }); M.map.once('moveend', () => M.showPointInfo([r.lon, r.lat])); }
      }));
    };
    const lrows = local.map((s) => ({ name: siteName(s), sub: siteTag(s), lon: s.lon, lat: s.lat, site: s.id }));
    show(lrows);
    if (q.length < 3) return;
    searchTimer = window.setTimeout(async () => {
      try {
        const u = `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=6&bbox=34.2,31.4,35.5,33.3${state.lang === 'en' ? '&lang=en' : ''}`;
        const r = await (await fetch(u)).json();
        const rows = (r.features ?? []).map((f: any) => ({
          name: f.properties.name ?? f.properties.street ?? '?',
          sub: [f.properties.street, f.properties.housenumber, f.properties.city].filter(Boolean).join(' '),
          lon: f.geometry.coordinates[0], lat: f.geometry.coordinates[1],
        }));
        show([...lrows, ...rows]);
      } catch { /* offline: keep local results */ }
    }, 350);
  });
  inp.addEventListener('keydown', (e) => { if (e.key === 'Escape') box.hidden = true; });
}

function openPlaces() {
  const box = $('#places');
  box.hidden = !box.hidden;
  if (box.hidden) return;
  box.innerHTML = `<ul>${sites.map((s) => `<li><button data-site="${s.id}" class="${s.id === state.site ? 'on' : ''}"><b>${esc(siteName(s))}</b><span>${esc(siteTag(s))}</span><em>${fmt(Math.round(reached(s.id, 'buildings', Math.max(level(), 0.01), state.style !== 'real')))} ${t('bld_short')}</em></button></li>`).join('')}</ul>`;
}

function openLayers() {
  const box = $('#layerbox');
  box.hidden = !box.hidden;
  if (box.hidden) return;
  const H = state.lang === 'he';
  const row = (id: string, ic: string, color: string, label: string, count?: number) => `
    <label class="ly-row"><span class="ly-ic" style="--c:${color}">${ic}</span><span class="ly-name">${label}${count != null ? ` <small>${count}</small>` : ''}</span>
      <span class="toggle"><input type="checkbox" data-layer="${id}" ${(id === 'bld' ? state.buildings : lv[id]) ? 'checked' : ''}><span class="sw"></span></span></label>`;
  const nRisk = HOTSPOTS.filter((h) => h.kind === 'risk').length, nSea = HOTSPOTS.length - nRisk;
  box.innerHTML = `
    <div class="ly-head"><b>${t('layers')}</b><div class="seg small"><button data-base="map" class="${state.basemap === 'map' ? 'on' : ''}">${t('base_map')}</button><button data-base="sat" class="${state.basemap === 'sat' ? 'on' : ''}">${t('base_sat')}</button></div></div>
    <div class="ly-sec"><h4>${t('ly_base')}</h4>
      ${row('bld', '▥', '#94a3b8', t('show_buildings'))}${row('coast', '┄', '#163a63', t('legend_today'))}${row('pins', '●', '#38bdf8', t('ly_pins'))}</div>
    <div class="ly-sec"><h4>${t('ly_sea')}</h4>
      ${row('risk', '!', '#e11d48', t('ly_risk'), nRisk)}${row('sea', '⚓', '#0e7490', t('ly_underwater'), nSea)}</div>
    <div class="ly-sec"><h4>${t('ly_infra')}</h4>
      ${row('dc', '▦', '#10b981', t('show_dc'), 9)}${CATS.filter((c) => c.id !== 'emitters' && c.id !== 'nature').map((c) => row(c.id, c.icon, c.color, H ? c.he : c.en, poiCount(c.id))).join('')}</div>
    <div class="ly-sec"><h4>${t('ly_pollution')}</h4>${row('emitters', '☁', '#7c3aed', H ? CATS[0].he : CATS[0].en, poiCount('emitters'))}</div>
    <div class="ly-sec"><h4>${t('ly_nature')}</h4>${row('nature', '🌲', '#16a34a', H ? CATS[4].he : CATS[4].en, poiCount('nature'))}</div>
    <div class="ly-foot"><button class="linkbtn" data-act="ly-all">${t('ly_all')}</button><button class="linkbtn" data-act="ly-none">${t('ly_none')}</button></div>
    <div class="btnrow"><button class="btn" data-act="share">${icon('link', 16)} ${t('share')}</button><button class="btn" data-act="shot">${icon('camera', 16)} ${t('shot')}</button></div>`;
}

function openAbout() {
  modal(`<h2>${t('about')}</h2>${t('about_body')}<p><button class="btn" data-act="welcome">${t('welcome_again')}</button></p><h3>${t('data_sources')}</h3><ul class="sources">${t('sources_list')}</ul>`, () => set({ panel: null }));
}

export function modal(html: string, onClose?: () => void) {
  const m = $('#modal');
  m.hidden = false;
  m.innerHTML = `<div class="modal-card" role="dialog" aria-modal="true"><button class="dr-close" data-close aria-label="${t('close')}">${icon('close')}</button>${html}</div>`;
  const close = () => { m.hidden = true; m.innerHTML = ''; onClose?.(); };
  m.onclick = (e) => { if (e.target === m || (e.target as HTMLElement).closest('[data-close]')) close(); };
  return { el: m.firstElementChild as HTMLElement, close };
}

export function toast(msg: string) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2600);
}

// ---------------- welcome ----------------
const WELCOME_KEY = 'rt-welcome';
function seenWelcome() { try { return localStorage.getItem(WELCOME_KEY) === '1'; } catch { return false; } }
/** Run the whole record and projection, 1850 -> 2150, on the current scenario. */
function watch300() {
  stopPlay();
  if (document.body.classList.contains('presenting')) present(false);
  const drawerOnPhone = window.innerWidth <= 760;
  set({ year: YEAR_MIN, longTerm: false, compare: false, surge: 'calm', ...(state.driver === 'manual' ? { driver: 'scenario' as const } : {}), ...(drawerOnPhone ? { panel: null } : {}) });
  dockCollapsed = false; $('#dock').classList.remove('collapsed');
  setTimeout(() => { if (!playing) togglePlay(); }, 350);
}
function openWelcome() {
  const step = (ic: string, h: Key, b: Key) => `<li><span class="w-ic">${icon(ic, 20)}</span><div><b>${t(h)}</b><p>${t(b)}</p></div></li>`;
  const m = modal(`<div class="welcome">
      <div class="w-logo">${icon('wave', 26)}</div>
      <h2>${t('title')}</h2>
      <p class="w-lead">${t('welcome_lead')}</p>
      <ol class="w-steps">${step('play', 'w1_t', 'w1_b')}${step('factory', 'w2_t', 'w2_b')}${step('leaf', 'w3_t', 'w3_b')}</ol>
      <div class="btnrow w-btns"><button class="btn primary" data-w="watch">${icon('play', 16)} ${t('btn_watch')}</button><button class="btn" data-w="story">${icon('present', 16)} ${t('btn_story')}</button><button class="btn ghost" data-w="explore">${t('btn_explore')}</button></div>
      <p class="muted small">${t('welcome_note')}</p>
    </div>`, () => { try { localStorage.setItem(WELCOME_KEY, '1'); } catch { /* ignore */ } });
  m.el.querySelectorAll<HTMLButtonElement>('[data-w]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const w = b.dataset.w; m.close();
    if (w === 'watch') watch300(); else if (w === 'story') present(true);
  }));
}

// ---------------- story / present mode ----------------
interface Step { t: Key; b: Key; site?: string; cam?: { center: [number, number]; zoom: number; pitch: number; bearing: number }; patch: Partial<State>; panel?: Panel }
const STEPS: Step[] = [
  { t: 's0_t', b: 's0_b', cam: { center: [34.86, 32.35], zoom: 8.3, pitch: 0, bearing: 0 }, patch: { driver: 'scenario', scenario: 'ssp245', year: 1880, compare: false, surge: 'calm', longTerm: false, view: '2d', q: 2 } },
  { t: 's1_t', b: 's1_b', cam: { center: [34.86, 32.35], zoom: 8.3, pitch: 0, bearing: 0 }, patch: { driver: 'scenario', scenario: 'ssp245', year: 2026, compare: false, surge: 'calm', longTerm: false, view: '2d' } },
  { t: 's2_t', b: 's2_b', site: 'hadera', patch: { year: 2026, view: '3d' } },
  { t: 's3_t', b: 's3_b', site: 'tel_aviv', patch: { year: 2050, scenario: 'ssp245', surge: 'tide' } },
  { t: 's4_t', b: 's4_b', site: 'akko', patch: { year: 2100, compare: true, surge: 'winter' } },
  { t: 's5_t', b: 's5_b', site: 'haifa_bay', patch: { compare: false, scenario: 'ssp245', year: 2100, surge: 'extreme' } },
  { t: 's6_t', b: 's6_b', site: 'jaffa', patch: { scenario: 'ssp585_low', q: 3, year: 2150, surge: 'calm' } },
  { t: 's7_t', b: 's7_b', site: 'zevulun', patch: { driver: 'budget', budget: Math.round(budgetForWarming(2.7)), longTerm: true, q: 2 } },
  { t: 's8_t', b: 's8_b', site: 'haifa_bay', patch: { driver: 'scenario', compare: true, longTerm: true }, panel: 'act' },
];
let stepI = -1;
function present(on: boolean) {
  document.body.classList.toggle('presenting', on);
  if (!on) { $('#story').hidden = true; stepI = -1; return; }
  set({ panel: null }); stopFlight(); stopPlay();
  goStep(0);
}
function goStep(i: number) {
  if (i < 0 || i >= STEPS.length) { present(false); if (i >= STEPS.length) set({ panel: 'act' }); return; }
  stepI = i; const s = STEPS[i];
  const moveSite = s.site && s.site !== state.site;
  set({ ...s.patch, ...(moveSite ? { site: s.site } : {}) });
  setTimeout(() => {
    if (s.cam) M.map.flyTo({ ...s.cam, duration: 2600 });
    else if (s.site && !moveSite) M.flyToSite(site());
  }, 40);
  const st = $('#story'); st.hidden = false;
  st.innerHTML = `
    <div class="st-dots">${STEPS.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
    <h2>${t(s.t)}</h2><p>${t(s.b)}</p>
    <div class="st-level" id="stlevel"></div>
    <div class="btnrow"><button class="btn ghost" data-story="exit">${t('story_exit')}</button><span class="grow"></span>
      ${i > 0 ? `<button class="btn" data-story="prev">${t('story_prev')}</button>` : ''}
      <button class="btn primary" data-story="next">${t('story_next')}</button></div>`;
  setTimeout(() => { const el = $('#stlevel'); if (el) el.innerHTML = `${t('sea_level')}: <b>${$('#lvl')?.innerHTML ?? ''}</b>`; }, 50);
}

// ---------------- events ----------------
function bindGlobal() {
  document.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest('button,[data-panel]') as HTMLElement | null;
    if (!el) return;
    const d = el.dataset;
    if (d.view) {
      const v = d.view as State['view'];
      if (v === 'photo') { photoHooks.onPhoto(); return; }
      if (state.view === 'photo') photoHooks.onLeavePhoto();
      set({ view: v });
      return;
    }
    if (d.panel !== undefined) { const p = (d.panel || null) as Panel; set({ panel: state.panel === p ? null : p }); return; }
    if (d.style) {
      const entering = d.style === 'classic' && state.style !== 'classic';
      const leaving = d.style !== 'classic' && state.style === 'classic';
      // Classic uses satellite; going back restores the map the user had before
      if (entering) baseBeforeClassic = state.basemap;
      set({ style: d.style as State['style'], ...(entering ? { basemap: 'sat' as const } : leaving ? { basemap: baseBeforeClassic } : {}) });
      // the classic coastline is drawn at regional scale (like the original lab), so step back a little
      if (entering && M.map.getZoom() > 12.6) setTimeout(() => M.map.easeTo({ zoom: 12.4, duration: 1200 }), 60);
      return;
    }
    if (d.scen) { set({ scenario: d.scen as ScenarioId, driver: 'scenario' }); return; }
    if (d.year) { stopPlay(); set({ year: Number(d.year) }); return; }
    if (d.warm) { set({ warm: Number(d.warm), driver: 'warming' }); return; }
    if (d.q) { set({ q: Number(d.q) }); return; }
    if (d.driver) { set({ driver: d.driver as State['driver'], ...(d.driver === 'manual' ? { manual: Math.max(0, Math.round(baseLevel() * 20) / 20), longTerm: false } : {}) }); return; }
    if (d.surge) { set({ surge: d.surge as State['surge'] }); return; }
    if (d.long) { set({ longTerm: d.long === '1' }); return; }
    if (d.budget) { set({ budget: Number(d.budget) }); return; }
    if (d.base) { set({ basemap: d.base as State['basemap'] }); $('#layerbox').querySelectorAll('[data-base]').forEach((b) => b.classList.toggle('on', (b as HTMLElement).dataset.base === d.base)); return; }
    if (d.site) { set({ site: d.site }); $('#places').hidden = true; return; }
    if (d.who) { act.who = d.who; act.people = WHO[d.who]; renderAct($('#drbody')); return; }
    if (d.transit) { act.transit = d.transit as Transit; el.parentElement!.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === el)); updateAct(); return; }
    if (d.story) { if (d.story === 'next') goStep(stepI + 1); else if (d.story === 'prev') goStep(stepI - 1); else present(false); return; }
    switch (d.act) {
      case 'lang': set({ lang: state.lang === 'he' ? 'en' : 'he' }); break;
      case 'search': openSearch(); break;
      case 'places': openPlaces(); break;
      case 'layers': openLayers(); break;
      case 'about': set({ panel: 'about' }); break;
      case 'present': present(true); break;
      case 'tour':
        if (flying()) endPlane(); else beginPlane('tour');
        break;
      case 'train':
        if (flying()) endPlane(); else beginPlane('train');
        break;
      case 'auto-pause': if (P?.autoState()) { const a = P.autoState()!; P.pauseAuto(!a.paused); clearTimeout(autoTimer); updAutoBtn(); } break;
      case 'auto-next': clearTimeout(autoTimer); closeSheet(); P?.resumeAuto(); updAutoBtn(); break;
      case 'orbit':
        if (state.view === 'photo') { import('./photoreal').then((P) => P.photoOrbit(!P.photoOrbiting())); break; }
        if (flightMode() === 'orbit') stopFlight();
        else { if (state.view === '2d') { set({ view: '3d' }); M.enter3D(false); } startOrbit(site()); }
        break;
      case 'plane':
        if (flying()) endPlane(); else beginPlane();
        break;
      case 'plane-exit': endPlane(); break;
      case 'ly-all': case 'ly-none': {
        const on = d.act === 'ly-all';
        $('#layerbox').querySelectorAll<HTMLInputElement>('input[data-layer]').forEach((i) => { if (i.dataset.layer !== 'bld') { i.checked = on; setLayer(i.dataset.layer!, on); } });
        break;
      }
      case 'dc-check': startChecking(); set({ panel: null }); toast(t('dc_click')); break;
      case 'sdg-open': if (el.dataset.p) set({ panel: el.dataset.p as Panel }); break;
      case 'plane-cam': P?.toggleCamera(); break;
      case 'drone':
        if (flightMode() === 'drone') stopFlight();
        else { if (state.view === '2d') { set({ view: '3d' }); M.enter3D(false); } startDrone(); }
        break;
      case 'prev': case 'next': {
        const i = sites.findIndex((s) => s.id === state.site);
        const n = (i + (d.act === 'next' ? 1 : -1) + sites.length) % sites.length;
        set({ site: sites[n].id }); break;
      }
      case 'play': togglePlay(); break;
      case 'watch': watch300(); break;
      case 'welcome': openWelcome(); break;
      case 'compare': set({ compare: !state.compare }); break;
      case 'collapse': dockCollapsed = !dockCollapsed; $('#dock').classList.toggle('collapsed', dockCollapsed); break;
      case 'share': navigator.clipboard?.writeText(location.href).then(() => toast(t('copied'))).catch(() => toast(location.href)); break;
      case 'shot': {
        M.snapshot().then((url) => {
          const a = document.createElement('a');
          a.download = `save-the-coast-line-${state.site}-${state.year}.png`;
          a.href = url; a.click();
        });
        break;
      }
    }
  });
  document.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.id === 'year') { stopPlay(); set({ year: Number(el.value) }); }
    else if (el.id === 'warm') set({ warm: Number(el.value) });
    else if (el.id === 'budget' || el.id === 'budget2') set({ budget: Number(el.value), driver: 'budget' });
    else if (el.id === 'manual') set({ manual: Number(el.value) });
    else if (el.id === 'bld') set({ buildings: el.checked });
    else if (el.dataset.layer) setLayer(el.dataset.layer, el.checked);
    else if (el.dataset.a) { (act as any)[el.dataset.a] = Number(el.value); updateAct(); }
    else if (el.id === 'a-people') { act.people = Math.max(1, Number(el.value) || 1); act.who = ''; updateAct(); }
    else if (el.id === 'a-years') { act.years = Math.max(1, Number(el.value) || 1); updateAct(); }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).closest('input,textarea')) return;
    if (document.body.classList.contains('presenting')) {
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); goStep(stepI + 1); }
      if (e.key === 'ArrowLeft') goStep(stepI - 1);
      if (e.key === 'Escape') present(false);
    } else if (flying()) {
      if (e.key === 'Escape') endPlane();
      if (e.key === ',' || e.key === '.') nudgeTime(e.key === '.' ? 1 : -1);
    } else if (e.key === 'Escape') {
      for (const id of ['#searchbox', '#places', '#layerbox']) $(id).hidden = true;
      if (state.panel) set({ panel: null });
    }
  });
  // close popovers when clicking elsewhere
  document.addEventListener('pointerdown', (e) => {
    const tgt = e.target as HTMLElement;
    for (const [box, btn] of [['#searchbox', 'search'], ['#places', 'places'], ['#layerbox', 'layers']] as const) {
      if (!$(box).hidden && !tgt.closest(box) && !tgt.closest(`[data-act="${btn}"]`)) $(box).hidden = true;
    }
  });
}


// ---------------- the University of Haifa plane ----------------
function nudgeTime(dir: number) {
  if (state.driver === 'manual') set({ manual: Math.max(0, Math.min(20, Math.round((state.manual + dir * 0.5) * 10) / 10)) });
  else if (!state.longTerm) set({ year: Math.max(YEAR_MIN, Math.min(YEAR_MAX, state.year + dir * 5)) });
}
let tourKind: 'free' | 'tour' | 'train' = 'free';
let autoTimer = 0;
let rail: { path: [number, number][]; stations: { en: string; he: string; lat: number; lon: number; i: number }[]; fill: Float32Array } | null = null;
function updAutoBtn() {
  const b = document.querySelector('[data-act="auto-pause"]'); const a = P?.autoState();
  if (b && a) b.textContent = a.paused ? t('tour_go') : t('tour_pause');
}
/** Coast tour path: just offshore of every place, north to south, densified. */
function coastPath(): [number, number][] {
  const pts = sites.map((s) => [s.lon - 0.012, s.lat] as [number, number]);
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 10; k++) {
    const f = k / 10; out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}
async function loadRail() {
  const r = rail ?? await (await fetch(import.meta.env.BASE_URL + 'data/rail.json')).json();   // flood levels recomputed each ride (view may change)
  const fill = new Float32Array(r.path.length);
  r.path.forEach(([lon, lat]: [number, number], i: number) => {
    const c = grid.sample(lon, lat);
    fill[i] = !c ? 99 : c.sea ? 0 : state.style === 'real' ? c.fill : c.fillIllus;
  });
  rail = { path: r.path, stations: r.stations, fill };
  return rail;
}
function railStrip() {
  if (!rail) return '';
  const n = rail.fill.length, step = Math.max(1, Math.floor(n / 240));
  const col = (f: number) => (f < 1 ? '#e11d48' : f < 2 ? '#f97316' : f < 5 ? '#facc15' : f < 10 ? '#a3e635' : '#334155');
  let segs = '';
  for (let i = 0; i < n; i += step) { let m = 99; for (let j = i; j < Math.min(n, i + step); j++) m = Math.min(m, rail.fill[j]); segs += `<i style="background:${col(m)}"></i>`; }
  const ticks = rail.stations.map((s) => `<b style="left:${(s.i / (n - 1)) * 100}%" title="${esc(state.lang === 'he' ? s.he : s.en)}"></b>`).join('');
  return `<div class="rail-strip"><div class="rs-bar">${segs}</div>${ticks}<span class="rs-pos" id="rs-pos"></span></div>
    <div class="legend-inline rs-leg"><span><i style="background:#e11d48"></i>${t('rs_l1')}</span><span><i style="background:#f97316"></i>1–2 m</span><span><i style="background:#facc15"></i>2–5 m</span><span><i style="background:#a3e635"></i>5–10 m</span><span><i style="background:#334155"></i>${t('rs_safe')}</span></div>`;
}
function stationCard(k: number) {
  if (!rail) return;
  const st = rail.stations[k], H = state.lang === 'he';
  let m = 99; const span = 12;
  for (let j = Math.max(0, st.i - span); j <= Math.min(rail.fill.length - 1, st.i + span); j++) m = Math.min(m, rail.fill[j]);
  const L = level();
  const near = HOTSPOTS.filter((h) => h.kind === 'risk').map((h) => ({ h, d: Math.hypot((h.lon - st.lon) * 94000, (h.lat - st.lat) * 110540) })).sort((a, b) => a.d - b.d)[0];
  const status = m >= 22 ? t('st_safe') : m < L ? t('st_under', { m: meters(L - m, 1).replace('+', '') }) : t('st_reach', { m: meters(Math.max(0, m), 1) });
  $('#tr-stop').innerHTML = `<div class="tr-name">${icon('train', 16)} ${esc(H ? st.he : st.en)}</div>
    <div class="tr-status ${m < L ? 'wet' : m < 5 ? 'warn' : 'ok'}">${status}</div>
    ${near && near.d < 6000 ? `<button class="btn" data-hs="${near.h.id}">${t('st_evidence', { p: H ? near.h.he : near.h.en })}</button>` : ''}`;
  $('#tr-stop').querySelector<HTMLButtonElement>('[data-hs]')?.addEventListener('click', (e) => { P?.pauseAuto(true); clearTimeout(autoTimer); updAutoBtn(); openHotspotById((e.currentTarget as HTMLElement).dataset.hs!); });
}
async function beginPlane(kind: 'free' | 'tour' | 'train' = 'free') {
  stopFlight();
  P ??= await import('./plane');
  if (state.view === 'photo') return;
  if (state.view === '2d') { M.enter3D(false); set({ view: '3d' }); }
  set({ panel: null });
  tourKind = kind;
  document.body.classList.add('flying');
  document.body.classList.toggle('auto-tour', kind !== 'free');
  if (kind === 'train') await loadRail();
  const hud = $('#flight');
  hud.hidden = false;
  const title = kind === 'train' ? `${icon('train', 16)} ${t('tr_title')}` : kind === 'tour' ? `${icon('plane', 16)} ${t('tour_title')}` : `${icon('plane', 16)} ${t('fl_title')}`;
  hud.innerHTML = `
    <div class="fl-top"><b>${title}</b><span class="grow"></span>
      ${kind !== 'free' ? `<button class="btn" data-act="auto-pause">${t('tour_pause')}</button><button class="btn" data-act="auto-next">${t('tour_next')}</button>` : ''}
      <button class="btn" data-act="plane-cam">${t('fl_cam')}</button><button class="btn primary" data-act="plane-exit">${kind === 'free' ? t('fl_exit') : t('tour_exit')}</button></div>
    ${kind === 'train' ? `<div id="tr-stop" class="tr-stop"></div>${railStrip()}` : ''}
    <div class="fl-stats">
      <div><span>${t('fl_speed')}</span><b id="fl-v"></b></div><div><span>${t('fl_alt')}</span><b id="fl-alt"></b></div>
      <div><span>${t('fl_hdg')}</span><b id="fl-hdg"></b></div><div><span>${t('fl_thr')}</span><i class="fl-thr"><i id="fl-thr"></i></i></div></div>
    <div class="fl-time">${state.driver === 'manual'
      ? `<span>${t('manual_label')}</span><input type="range" id="fl-time" min="0" max="20" step="0.1" value="${state.manual}">`
      : state.longTerm ? `<span>${t('in_2000y')}</span>`
      : `<span>${t('year')}</span><input type="range" id="fl-time" min="${YEAR_MIN}" max="${YEAR_MAX}" step="1" value="${state.year}">`}<output id="fl-timev"></output></div>
    <div class="fl-below" id="fl-below"></div>
    ${kind === 'free' ? `<div class="fl-help">${t('fl_help')}</div>` : ''}`;
  hud.querySelector<HTMLInputElement>('#fl-time')?.addEventListener('input', (e) => {
    const v = Number((e.target as HTMLInputElement).value);
    set(state.driver === 'manual' ? { manual: v } : { year: v });
  });
  const tc = $('#fl-touch'); tc.hidden = kind !== 'free';
  tc.innerHTML = `<div class="fl-pad">
      <button data-t="pitch:1" aria-label="climb">▲</button><button data-t="roll:-1" aria-label="left">◀</button>
      <button data-t="roll:1" aria-label="right">▶</button><button data-t="pitch:-1" aria-label="descend">▼</button></div>
    <div class="fl-thrpad"><button data-t="thr:1" aria-label="faster">+</button><button data-t="thr:-1" aria-label="slower">−</button></div>`;
  tc.querySelectorAll<HTMLButtonElement>('button[data-t]').forEach((b) => {
    const [k, v] = b.dataset.t!.split(':');
    const on = (e: Event) => { e.preventDefault(); P?.setTouch({ [k]: Number(v) } as any); };
    const off = () => P?.setTouch({ [k]: 0 } as any);
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off);
  });
  if (kind === 'free') { P.startPlane(grid, site(), onPlane); renderPlacebar(); return; }
  if (kind === 'tour') {
    const path = coastPath();
    // pause at every danger / underwater marker within 3 km of the route
    const marks = HOTSPOTS.map((h) => {
      let best = 1e9, bi = 0;
      path.forEach(([x, y], i) => { const d = Math.hypot((x - h.lon) * 94000, (y - h.lat) * 110540); if (d < best) { best = d; bi = i; } });
      return { h, i: bi, d: best };
    }).filter((m) => m.d < 3000).sort((a, b) => a.i - b.i);
    const uniq = marks.filter((m, j) => j === 0 || m.i !== marks[j - 1].i);
    P.startPlane(grid, site(), onPlane, { vehicle: 'plane', auto: {
      path, speed: 1100, agl: 320, stops: uniq.map((m) => m.i),
      onStop: (k) => { openHotspotById(uniq[k].h.id); updAutoBtn(); autoTimer = window.setTimeout(() => { closeSheet(); P?.resumeAuto(); updAutoBtn(); }, 4500); },
      onEnd: () => { toast(t('tour_done')); updAutoBtn(); },
    } });
  } else {
    const r = rail!;
    P.startPlane(grid, site(), onPlane, { vehicle: 'train', auto: {
      path: r.path, speed: 650, stops: r.stations.map((s) => s.i),
      onStop: (k) => { stationCard(k); updAutoBtn(); autoTimer = window.setTimeout(() => { P?.resumeAuto(); updAutoBtn(); }, 7000); },
      onEnd: () => { toast(t('tr_done')); updAutoBtn(); },
    } });
    stationCard(0);
  }
  renderPlacebar();
}
function endPlane() {
  P?.stopPlane();
  clearTimeout(autoTimer); closeSheet(); tourKind = 'free';
  document.body.classList.remove('flying', 'auto-tour');
  $('#flight').hidden = true; $('#fl-touch').hidden = true;
  renderPlacebar();
}
let lastHud = 0;
function onPlane(s: FlightState, info: { crashed: boolean }) {
  const now = performance.now();
  if (now - lastHud < 120) return;
  lastHud = now;
  const he = state.lang === 'he';
  $('#fl-v').textContent = `${fmt(s.v * 3.6)} ${he ? 'קמ״ש' : 'km/h'}`;
  $('#fl-alt').textContent = `${fmt(Math.max(0, s.alt - s.floor))} ${he ? 'מ׳' : 'm'}`;
  $('#fl-hdg').textContent = `${fmt(s.hdg)}°`;
  $<HTMLElement>('#fl-thr').style.width = `${Math.round(s.throttle * 100)}%`;
  // what is below the plane right now
  const near = sites.reduce((a, b) => (Math.hypot(b.lat - s.lat, (b.lon - s.lon) * 0.84) < Math.hypot(a.lat - s.lat, (a.lon - s.lon) * 0.84) ? b : a));
  const c = grid.sample(s.lon, s.lat), L = level();
  let below: string;
  if (info.crashed) below = `<span class="fl-crash">${t('fl_crash')}</span>`;
  else if (!c) below = t('fl_high');
  else if (c.sea) below = t('fl_sea');
  else {
    const reach = state.style === 'real' ? c.fill : c.fillIllus;
    below = reach < L ? `<span class="fl-wet">${t('fl_wet', { d: meters(Math.max(0.1, L - c.ground), 1).replace('+', '') })}</span>`
      : `<span class="fl-dry">${t('fl_dry', { d: meters(Math.max(0, c.ground - L), 1).replace('+', '') })}</span>`;
  }
  const pos = document.getElementById('rs-pos'); const as = P?.autoState();
  if (pos && as) pos.style.left = `${(as.s / as.len) * 100}%`;
  const ft = document.getElementById('fl-time') as HTMLInputElement | null;
  if (ft && document.activeElement !== ft) ft.value = String(state.driver === 'manual' ? state.manual : state.year);
  const fv = document.getElementById('fl-timev'); if (fv) fv.textContent = state.driver === 'manual' ? meters(state.manual, 1) : state.longTerm ? '' : String(state.year);
  $('#fl-below').innerHTML = `<span class="fl-near">${icon('pin', 14)} ${esc(siteName(near))}</span> · ${below} · <span class="muted">${t('sea_level')} ${meters(L)}${state.driver !== 'manual' && !state.longTerm ? ` · ${state.year}` : ''}</span>`;
}


// ---------------- research & SDGs ----------------
function renderResearch(body: HTMLElement) {
  const H = state.lang === 'he';
  const dcs = dcSummary();
  const badge = (g: string) => `<i class="dc-dot ${g}"></i>`;
  body.innerHTML = `
    <h2>${t('tab_research')}</h2><p class="muted">${t('rs_intro')}</p>
    <h3>${t('rs_sdgs')}</h3>
    <div class="sdgs">${SDGS.map((g) => `<div class="sdg">
      <a class="sdg-n" style="background:${g.color}" href="${g.link}" target="_blank" rel="noopener" title="UN SDG ${g.n}">${g.n}</a>
      <div><b>${H ? g.he : g.en}</b><p>${H ? g.dhe : g.den}</p>
      <div class="sdg-links"><a href="${g.link}" target="_blank" rel="noopener">${t('rs_un')} ↗</a>${g.panel ? `<button class="linkbtn" data-act="sdg-open" data-p="${g.panel}">${t('rs_see')} →</button>` : ''}</div></div></div>`).join('')}</div>
    <h3>${t('rs_dc')}</h3>
    <p class="muted small">${t('rs_dc_intro')}</p>
    <button class="btn primary" data-act="dc-check">${t('dc_check')}</button>
    <table class="tbl dc-tbl"><thead><tr><th>${t('rs_site')}</th><th>${t('rs_status')}</th><th>${t('rs_risk')}</th></tr></thead><tbody>
      ${dcs.map(({ d, v }) => `<tr><td>${esc(H ? d.he : d.en)}<br><span class="muted">${esc(d.who)}</span></td><td>${d.status === 'planned' ? t('rs_planned') : t('rs_existing')}</td>
        <td>${badge(v.grade)}${t(('rs_' + v.grade) as Key)}</td></tr>`).join('')}
    </tbody></table>
    <p class="muted small">${t('rs_dc_note')}</p>
    ${RESEARCH.map((g) => `<h3>${H ? g.group[1] : g.group[0]}</h3><ul class="sources research">${g.items.map((it) => `<li><a href="${it.u}" target="_blank" rel="noopener">${esc(it.t)} ↗</a><br><span class="muted">${H ? it.note[1] : it.note[0]}</span></li>`).join('')}</ul>`).join('')}`;
}


// ---------------- layer switches ----------------
function setLayer(id: string, on: boolean) {
  if (id === 'bld') { set({ buildings: on }); return; }
  lv[id] = on; saveVisible();
  if (id === 'risk' || id === 'sea') applyHotspots();
  else if (id === 'dc') setDataCentresVisible(on);
  else if (id === 'pins' || id === 'coast') M.applyMapLayers();
  else applyPois();
}
