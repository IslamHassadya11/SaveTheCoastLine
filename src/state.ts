// Single app state with change subscriptions; persisted in the URL hash so views can be shared.
import type { ScenarioId } from './science';
import { slrScenario, slrWarming, warmingFromBudget, commitment2000y, SURGES, SCENARIOS } from './science';

export type Driver = 'scenario' | 'warming' | 'budget' | 'manual';
export type View = '2d' | '3d' | 'photo';
export type Panel = null | 'place' | 'emissions' | 'act' | 'data' | 'research' | 'learn' | 'about';

export interface State {
  lang: 'en' | 'he';
  driver: Driver;
  scenario: ScenarioId;
  q: number;            // quantile index 0..4 (2 = median)
  year: number;
  budget: number;       // GtCO2 emitted from 2025 on
  warm: number;         // chosen global warming level, C above 1850-1900
  longTerm: boolean;    // show 2000-year committed rise instead of a year
  manual: number;       // m
  surge: (typeof SURGES)[number]['id'];
  compare: boolean;     // show coast saved: SSP1-1.9 vs SSP5-8.5
  view: View;
  basemap: 'map' | 'sat';
  site: string;
  panel: Panel;
  buildings: boolean;
  hotspots: boolean;       // danger & underwater-heritage markers
  datacentres: boolean;    // data-centre layer
  style: 'real' | 'illus' | 'classic'; // real elevation flooding, or illustration with shoreline erosion
}

export const state: State = {
  lang: 'en', driver: 'scenario', scenario: 'ssp245', q: 2, year: 2100, budget: 2300, warm: 2.7, longTerm: false,
  manual: 1, surge: 'calm', compare: false, view: '2d', basemap: 'map', site: 'haifa_bay', panel: null,
  buildings: true, style: 'real', hotspots: true, datacentres: true,
};

type Fn = (s: State, changed: Set<keyof State>) => void;
const subs: Fn[] = [];
export function subscribe(fn: Fn) { subs.push(fn); }

let pending = new Set<keyof State>(); let scheduled = false;
export function set(patch: Partial<State>) {
  for (const k of Object.keys(patch) as (keyof State)[]) {
    if ((state as any)[k] !== (patch as any)[k]) { (state as any)[k] = (patch as any)[k]; pending.add(k); }
  }
  if (!scheduled && pending.size) {
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false; const ch = pending; pending = new Set();
      for (const f of subs) f(state, ch);
      writeHash();
    });
  }
}

export function surgeM() { return SURGES.find((s) => s.id === state.surge)!.m; }

/** Mean sea level rise (m) the map should show, before storms. */
export function baseLevel(s: State = state): number {
  if (s.driver === 'manual') return s.manual;
  if (s.driver === 'warming') return s.longTerm ? commitment2000y(s.warm).mid : slrWarming(s.warm, s.year, s.q);
  if (s.driver === 'budget') {
    const t = warmingFromBudget(s.budget);
    return s.longTerm ? commitment2000y(t).mid : slrWarming(t, s.year, s.q);
  }
  if (s.longTerm) return commitment2000y(SCENARIOS.find((x) => x.id === s.scenario)!.warm2100).mid;
  return slrScenario(s.scenario, s.year, s.q);
}
export function level(): number { return baseLevel() + surgeM(); }

/** Levels for the "coast we can save" comparison. */
export function compareLevels(): { low: number; high: number } {
  const sg = surgeM();
  if (state.longTerm) return { low: commitment2000y(1.4).mid + sg, high: commitment2000y(4.4).mid + sg };
  return { low: slrScenario('ssp119', state.year, state.q) + sg, high: slrScenario('ssp585', state.year, state.q) + sg };
}

// ---- URL hash ----
/** True when the page was opened from a link that already carries a view (so no welcome screen). */
export let cameWithLink = false;
const KEYS: (keyof State)[] = ['lang', 'driver', 'scenario', 'q', 'year', 'budget', 'warm', 'longTerm', 'manual', 'surge', 'compare', 'view', 'basemap', 'site', 'style'];
function writeHash() {
  const p = new URLSearchParams();
  for (const k of KEYS) p.set(k, String(state[k]));
  history.replaceState(null, '', '#' + p.toString());
}
export function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  cameWithLink = [...p.keys()].length > 0;
  for (const k of KEYS) {
    const v = p.get(k); if (v == null) continue;
    const cur = state[k];
    (state as any)[k] = typeof cur === 'number' ? Number(v) : typeof cur === 'boolean' ? v === 'true' : v;
  }
  if (state.view === 'photo') state.view = '3d'; // photoreal needs an explicit click (API key)
  // a hand-edited or old link must not leave the app in an impossible state
  if (!['scenario', 'warming', 'budget', 'manual'].includes(state.driver)) state.driver = 'scenario';
  if (!SCENARIOS.some((x) => x.id === state.scenario)) state.scenario = 'ssp245';
  if (!['en', 'he'].includes(state.lang)) state.lang = 'en';
  const num = (v: number, lo: number, hi: number, d: number) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d);
  state.year = Math.round(num(state.year, 1850, 2150, 2100));
  state.q = Math.round(num(state.q, 0, 4, 2));
  state.budget = num(state.budget, 0, 6500, 2300);
  state.warm = num(state.warm, 1.5, 5, 2.7);
  state.manual = num(state.manual, 0, 20, 1);
  if (!SURGES.some((x) => x.id === state.surge)) state.surge = 'calm';
  if (!['real', 'illus', 'classic'].includes(state.style)) state.style = 'real';
  if (!['2d', '3d'].includes(state.view)) state.view = '2d';
  if (!['map', 'sat'].includes(state.basemap)) state.basemap = 'map';
  try { const l = localStorage.getItem('rt-lang'); if (!p.get('lang') && (l === 'he' || l === 'en')) state.lang = l; } catch { /* storage blocked */ }
}
