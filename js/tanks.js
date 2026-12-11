// Kobling mellom Site Diary og tank-appen (tanks/index.html).
// Tank-appen lagrer alt i én post i sin egen database. Her leses den for å
// 1) synke tankdata mellom PC og iPhone (via de vanlige sendingene), og
// 2) lage en inspeksjon i dagboken for hver tankinspeksjon.
import * as db from './db.js';

const TANK_DB = 'tank-inspection-manager-v1';
const STAGES = ['Surface Prep', 'Stripe Coat', 'Full Coat', 'Final Inspection'];
const RESULT = { Accepted: 'accepted', 'Accepted with comments': 'comments', 'Not accepted': 'rejected' };

function openTankDb() {
  return new Promise((ok, no) => {
    // Samme oppsett som tank-appen, så databasen blir lik uansett hvem som åpner den først
    const r = indexedDB.open(TANK_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('state');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}

export async function readTankState() {
  const d = await openTankDb();
  try {
    return await new Promise((ok, no) => {
      const g = d.transaction('state').objectStore('state').get('main');
      g.onsuccess = () => ok(g.result || null);
      g.onerror = () => no(g.error);
    });
  } finally { d.close(); }
}

// Når tankdataene sist ble lagret – også i localStorage, så «usendt» kan sjekkes uten å lese alle dataene
const savedAt = () => { try { return Number(localStorage.getItem('tank-savedAt')) || 0; } catch { return 0; } };
const setSavedAt = (t) => { try { localStorage.setItem('tank-savedAt', String(t || 0)); } catch { /* ignorer */ } };

async function writeTankState(st) {
  const d = await openTankDb();
  try {
    await new Promise((ok, no) => {
      const tx = d.transaction('state', 'readwrite');
      tx.objectStore('state').put(st, 'main');
      tx.oncomplete = ok;
      tx.onerror = () => no(tx.error);
    });
  } finally { d.close(); }
  setSavedAt(st.savedAt);
  try { new BroadcastChannel('tank-state').postMessage('changed'); } catch { /* eldre nettleser */ }
}

/* ---------- Sammenslåing ---------- */

const byIdMerge = (a = [], b = [], pick) => {
  const m = new Map();
  for (const x of a) m.set(x.id, x);
  for (const y of b) { const x = m.get(y.id); m.set(y.id, x ? pick(x, y) : y); }
  return [...m.values()];
};

/**
 * Slår sammen lokal og innkommende tankdata. Inspeksjoner og punch-punkter slås sammen per id
 * (slettede inspeksjoner huskes i `deleted`); tanker, tegninger og navn tas fra den sist lagrede.
 * Returnerer { state, changed (lokalt endret), extra (lokalt har noe innkommende mangler) }.
 */
export function mergeTankState(a, b) {
  if (!b?.ships?.length) return { state: a, changed: false, extra: !!a?.ships?.length };
  if (!a?.ships?.length) return { state: { ...b, theme: a?.theme ?? b.theme }, changed: true, extra: false };
  const bNewer = (b.savedAt || 0) > (a.savedAt || 0);
  const deleted = [...new Set([...(a.deleted || []), ...(b.deleted || [])])];
  const gone = new Set(deleted);
  const ships = byIdMerge(a.ships, b.ships, (sa, sb) => {
    const base = structuredClone(bNewer ? sb : sa);
    base.tanks = byIdMerge(sa.tanks, sb.tanks, (x, y) => (bNewer ? y : x));
    base.records = {};
    for (const t of new Set([...Object.keys(sa.records || {}), ...Object.keys(sb.records || {})])) {
      // Inspeksjoner endres aldri etter lagring – bare legges til eller slettes
      const list = byIdMerge(sa.records?.[t], sb.records?.[t], (x) => x).filter((r) => !gone.has(r.id))
        .sort((x, y) => String(x.savedAt || '').localeCompare(String(y.savedAt || '')));
      if (list.length) base.records[t] = list;
    }
    base.punches = {};
    for (const t of new Set([...Object.keys(sa.punches || {}), ...Object.keys(sb.punches || {})])) {
      const stamp = (p) => p.updatedAt || 0;
      const list = byIdMerge(sa.punches?.[t], sb.punches?.[t], (x, y) => (stamp(y) > stamp(x) || (stamp(y) === stamp(x) && bNewer) ? y : x));
      if (list.length) base.punches[t] = list;
    }
    return base;
  });
  const merged = { ...(bNewer ? b : a), ships, deleted, theme: a.theme, selectedShip: a.selectedShip };
  const body = (s) => JSON.stringify({ ships: s.ships, deleted: [...(s.deleted || [])].sort() });
  const changed = body(merged) !== body(a);
  const extra = body(merged) !== body(b);
  merged.savedAt = extra ? Date.now() : Math.max(a.savedAt || 0, b.savedAt || 0);
  return { state: merged, changed, extra };
}

/** Slår innkommende tankdata inn i tank-databasen. Returnerer true hvis noe ble endret her. */
export async function applyTankState(incoming) {
  const local = await readTankState();
  const { state, changed, extra } = mergeTankState(local, incoming);
  if (changed || (state.savedAt || 0) !== (local?.savedAt || 0)) await writeTankState(state);
  // Har den andre siden alt vi har, er ingenting usendt
  if (!extra) await db.put('meta', { key: 'tanksSync', sentAt: state.savedAt || 0, confirmedAt: state.savedAt || 0 });
  return changed;
}

/* ---------- Sending fra iPhone ---------- */

const syncMeta = async () => (await db.get('meta', 'tanksSync')) || { sentAt: 0, confirmedAt: 0 };

/** 'unsent' | 'unconfirmed' | null */
export async function tankSendState() {
  const at = savedAt();
  if (!at) return null;
  const m = await syncMeta();
  if (at > m.sentAt) return 'unsent';
  if (at > m.confirmedAt) return 'unconfirmed';
  return null;
}

export async function markTanksSent(savedAt) {
  await db.put('meta', { ...(await syncMeta()), key: 'tanksSync', sentAt: savedAt });
}

/* ---------- Tankinspeksjoner som inspeksjoner i dagboken ---------- */

const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const p2 = (n) => String(n).padStart(2, '0');

/** Site Diary-skipet med samme navn (eller skrognummer) som tank-appens skip. */
export const diaryShipFor = (tankShip, ships) =>
  ships.find((x) => norm(x.name) === norm(tankShip.name) || (x.hull && norm(x.hull) === norm(tankShip.name))) || null;

export function tankEntry(shipId, tank, r) {
  const at = Date.parse(r.savedAt) || Date.parse(r.date) || 0;
  const d = new Date(at);
  const dft = r.dft?.readings?.length
    ? ` DFT: ${r.dft.readings.length} readings, min ${r.dft.min} / max ${r.dft.max} / avg ${r.dft.avg} µm${r.dft.spec != null ? ` (spec ${r.dft.spec} µm)` : ''}.` : '';
  const text = `Tank inspection – ${STAGES[r.stage] || 'Inspection'}, ${tank.name}.${r.comments ? ` ${r.comments}` : ''}${dft}`;
  const parties = String(r.people || '').split(/\s*(?:[,;/&+]|\band\b|\bog\b)\s*/i).map((x) => x.trim()).filter(Boolean);
  const e = {
    id: `tank-${r.id}`, shipId, date: r.date, time: `${p2(d.getHours())}:${p2(d.getMinutes())}`,
    company: '', text, location: { room: tank.name }, photoIds: [],
    inspection: { result: RESULT[r.status] || '', parties }, source: 'tanks',
  };
  // Lages likt på alle enheter, så de regnes som sendt (tankdataene synkes for seg)
  return { ...e, tankSig: JSON.stringify([shipId, e.date, e.time, text, e.location, e.inspection]), createdAt: at, updatedAt: at, sentAt: at, confirmedAt: at };
}

/**
 * Lager/oppdaterer dagbok-inspeksjoner fra tank-appen. Er en slik inspeksjon redigert i Site Diary,
 * røres den ikke før selve tankinspeksjonen endres. Returnerer { changed, unlinked: [skipsnavn] }.
 */
export async function syncTankEntries(settings) {
  const st = await readTankState().catch(() => null);
  if (!st?.ships?.length) return { changed: 0, unlinked: [] };
  // Data fra før synken fantes: gi dem et tidspunkt, så de sendes
  if (!st.savedAt) { st.savedAt = Date.now(); await writeTankState(st); }
  else if (st.savedAt !== savedAt()) setSavedAt(st.savedAt);
  let changed = 0;
  for (const id of st.deleted || []) {
    if (await db.get('entries', `tank-${id}`)) { await db.deleteEntry(`tank-${id}`); changed++; }
  }
  const unlinked = [];
  for (const s of st.ships) {
    const n = Object.values(s.records || {}).reduce((k, l) => k + l.length, 0);
    const sd = diaryShipFor(s, settings.ships);
    if (!sd) { if (n) unlinked.push(s.name); continue; }
    for (const t of s.tanks || []) {
      for (const r of s.records?.[t.id] || []) {
        if (!r.date) continue;
        const e = tankEntry(sd.id, t, r);
        const cur = await db.get('entries', e.id);
        if (cur?.tankSig === e.tankSig) continue;
        await db.put('entries', e);
        changed++;
      }
    }
  }
  return { changed, unlinked };
}
