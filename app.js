/* JobRadar app: screens, storage, reading employers and AI calls. The logic lives in core.js and visa.js. */
(() => {
"use strict";
const J = self.JR, V = self.JRV, B = self.JR_BOARDS, { esc, DAY } = J;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CN = J.GEO, HOUR = 36e5, STALE = 3 * HOUR;

/* ───────── storage (IndexedDB, memory if blocked) ───────── */
const db = (() => {
  let p = null; const mem = new Map();
  const open = () => p || (p = new Promise((res) => { try { const r = indexedDB.open("jobradar", 1); r.onupgradeneeded = () => { r.result.createObjectStore("kv"); r.result.createObjectStore("boards"); }; r.onsuccess = () => res(r.result); r.onerror = r.onblocked = () => res(null); } catch { res(null); } }));
  const run = async (store, mode, f) => { const d = await open(); if (!d) return undefined; return new Promise((res, rej) => { const t = d.transaction(store, mode), q = f(t.objectStore(store)); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); }); };
  return {
    async get(k) { try { const v = await run("kv", "readonly", (s) => s.get(k)); return v === undefined ? mem.get(k) : v; } catch { return mem.get(k); } },
    async set(k, v) { mem.set(k, v); try { await run("kv", "readwrite", (s) => s.put(v, k)); return true; } catch { toast("Could not save. Storage may be full."); return false; } },
    async boards() { try { return (await run("boards", "readonly", (s) => s.getAll())) || []; } catch { return []; } },
    async putBoard(v) { try { await run("boards", "readwrite", (s) => s.put(v, v.key)); } catch {} },
    async drop(k) { mem.delete(k); try { await run("boards", "readwrite", (s) => s.delete(k)); await run("kv", "readwrite", (s) => s.delete(k)); } catch {} },
    async clear() { mem.clear(); try { await run("kv", "readwrite", (s) => s.clear()); await run("boards", "readwrite", (s) => s.clear()); } catch {} },
  };
})();

/* ───────── state ───────── */
const DEF = { q: "", country: "NL", days: 7, keep: 0, view: "sponsor", theme: "auto", remote: "any", similar: true, english: false, levels: [], need: "new", age: "a30", want: "", start: "One month after signing", qa: [], goal: 10, gem: "", adzId: "", adzKey: "", facts: [], custom: [], hidden: [], sure: [], active: "", mode: "ai" };
let cfg = { ...DEF }, resumes = [], tracked = {}, seen = {}, phone = null;   // phone: this device's alert keys
const boards = new Map();   // key -> {key, t, jobs, ids, err}
const texts = new Map();    // job id -> {desc, deadline, at}
const idx = {};             // country -> {at, got}: the list written by the scheduled job
let lists = {}, built = null;
let extra = [], extraFor = "", extraBusy = false, extraErr = [];
let tab = "jobs", stack = [], scan = null, loading = false;
const ui = { limit: 60, busy: {}, err: {}, msg: "note" };

let cfgT; const saveCfg = () => { infoC.clear(); clearTimeout(cfgT); cfgT = setTimeout(() => db.set("cfg", cfg), 150); };
const saveTracked = () => db.set("tracked", tracked), saveResumes = () => db.set("resumes", resumes);
const bkey = (b) => b.kind + ":" + b.slug, jkey = (j) => j.kind + ":" + j.slug;
const ccs = () => (cfg.country === "ALL" ? ["NL", "UK", "DE"] : [cfg.country]);
const hasResume = () => resumes.some((r) => r.text.trim());
const needsVisa = () => cfg.need !== "no";

/* ───────── small UI helpers ───────── */
const IC = { tune: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4", chev: "M9 6l6 6-6 6", down: "M6 9l6 6 6-6", back: "M15 5l-7 7 7 7", x: "M6 6l12 12M18 6L6 18", ext: "M14 4h6v6M20 4l-9 9M18 14v5H5V6h5", redo: "M20 11a8 8 0 1 0-2 6M20 5v6h-6", plus: "M12 5v14M5 12h14", save: "M7 4h10v16l-5-4-5 4z", ok: "M5 12l5 5L20 7", ask: "M12 7v6M12 16.6v.4M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", no: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.5 8.5l7 7M15.5 8.5l-7 7", jobs: "M4 8h16v11H4zM9 8V5h6v3M4 13h16", apps: "M4 6h16M4 12h16M4 18h10", you: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20a7.5 7.5 0 0 1 15 0", copy: "M9 9h11v11H9zM5 15H4V4h11v1" };
const ic = (n, s = 22, w = 2, cls = "", fill) => `<svg${cls ? ` class="${cls}"` : ""} width="${s}" height="${s}" viewBox="0 0 24 24" fill="${fill ? "currentColor" : "none"}" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
let toastT; function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2800); }
const ago = (t) => { const d = Math.floor((Date.now() - t) / DAY), h = Math.floor((Date.now() - t) / HOUR); return h < 1 ? "just now" : h < 24 ? h + (h === 1 ? " hour ago" : " hours ago") : d === 1 ? "yesterday" : d + " days ago"; };
const mins = (t) => { const m = Math.floor((Date.now() - t) / 6e4); return m < 1 ? "just now" : m < 60 ? m + " min ago" : ago(t); };
const day = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "long" });
const iso = (t) => { const d = new Date(t); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const midnight = (back = 0) => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime() - back * DAY; };
const n1 = (n, one, many) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many || one + "s"}`;
const opts = (l, v) => l.map(([k, n]) => `<option value="${esc(k)}"${String(k) === String(v) ? " selected" : ""}>${esc(n)}</option>`).join("");
const pill = (id, label, l, v) => `<label class="pill"><span>${esc(label)}</span>${ic("down", 16)}<select data-c="${id}" aria-label="${esc(label)}">${opts(l, v)}</select></label>`;
const seg = (act, l, v, style = "") => `<div class="seg" role="group"${style ? ` style="${style}"` : ""}>${l.map(([k, n]) => `<button type="button" data-a="${act}" data-v="${k}" aria-pressed="${String(k) === String(v)}">${n}</button>`).join("")}</div>`;
const sw = (k, n, d, v) => `<label class="sw"><span>${n}${d ? `<small>${d}</small>` : ""}</span><input type="checkbox" data-sw="${k}"${v ? " checked" : ""}></label>`;
const later = (() => { let t; return (f) => { clearTimeout(t); t = setTimeout(f, 200); }; })();
async function getJSON(u) { try { const r = await fetch(u, { cache: "no-cache" }); return r.ok ? await r.json() : null; } catch { return null; } }
function theme() {
  const d = cfg.theme === "auto" ? (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light") : cfg.theme;
  document.documentElement.dataset.t = d;
  $("meta[name=theme-color]").content = { light: "#F7F8F6", dark: "#161A19", black: "#000000" }[d];
}
matchMedia("(prefers-color-scheme:dark)").addEventListener("change", theme);

/* ───────── the list written by the scheduled job ───────── */
function merge(d, cc) {
  for (const key in d.b) {
    const x = d.b[key], bd = B.byKey.get(key); if (!bd || !x || !Array.isArray(x.j)) continue;
    const was = boards.get(key); if (was && !was.idx && was.t >= x.t) continue;            // this phone looked more recently
    if (was && was.idx && (was.idx[cc] || 0) >= x.t && !x.e) continue;
    const jobs = x.j.map((a) => { const id = bd.kind + "-" + J.hash(bd.slug + "|" + a[0]), t = texts.get(id), old = was && was.jobs.find((y) => y.id === id); return {
      id, kind: bd.kind, slug: bd.slug, ext: a[0], co: bd.name, title: String(a[1]), loc: String(a[2] || ""), cc: String(a[3]).split("").map((c) => ({ N: "NL", U: "UK", D: "DE" }[c])).filter(Boolean), remote: !!a[4], mode: a[5] || "", posted: a[6] * 1000, deadline: a[7] ? a[7] * 1000 : (t && t.deadline) || null, salary: a[8] || "", url: J.safeUrl(a[9]), desc: (t && t.desc) || (old && old.desc) || null, direct: true }; }).filter((j) => j.url && j.cc.length);
    const have = new Set(jobs.map((j) => j.id)), rest = was && was.idx ? was.jobs.filter((j) => !j.cc.includes(cc) && !have.has(j.id)) : [];
    boards.set(key, { key, t: x.t || 0, jobs: [...jobs, ...rest], ids: null, idx: { ...((was && was.idx) || {}), [cc]: x.t || 0 }, ...(x.e ? { err: x.e } : {}) });
  }
}
/* true when a recent list was found, so the phone does not have to read the employers itself */
async function loadIndex(force) {
  let ok = true;
  await Promise.all(ccs().map(async (cc) => {
    if (!force && idx[cc] && Date.now() - idx[cc].got < 10 * 6e4) return;
    const d = await getJSON(`data/jobs-${cc}.json`);
    if (d && d.v === 1 && d.b) { merge(d, cc); idx[cc] = { at: d.at, got: Date.now(), n: Object.values(d.b).filter((x) => !x.e).length, w: 1 }; } else if (!idx[cc]) idx[cc] = null;
  }));
  for (const cc of ccs()) if (!idx[cc] || Date.now() - idx[cc].at > 26 * HOUR) ok = false;
  return ok;
}
async function loadMeta() {
  const [l, b] = await Promise.all([getJSON("data/lists.json"), getJSON("data/build.json")]);
  if (l && l.NL) { lists = l; listV++; infoC.clear(); } built = b && b.at ? b : null;
}

/* ───────── reading employers from this phone ───────── */
const usable = (b) => { const a = J.ATS[b.kind]; return a && !a.server && !a.undated; };
const direct = () => { const c = ccs(), m = new Map(); for (const b of [...cfg.custom, ...B.list.filter((x) => x.core)]) if (usable(b) && b.cc.some((x) => c.includes(x)) && !m.has(bkey(b))) m.set(bkey(b), b); return [...m.values()]; };
async function readOne(b, signal) {
  const key = bkey(b), old = boards.get(key);
  try {
    const jobs = await J.readBoard(b, { signal });
    const prev = new Map((old ? old.jobs : []).map((j) => [j.id, j]));
    for (const j of jobs) { const p = prev.get(j.id) || texts.get(j.id); if (p && !j.desc && p.desc) { j.desc = p.desc; j.deadline = j.deadline || p.deadline; } }
    const rec = { key, t: Date.now(), jobs: [...jobs], ids: jobs.ids };
    boards.set(key, rec); db.putBoard(rec);
    let ch = false;
    for (const id in tracked) { const j = tracked[id].job; if (j.kind === b.kind && j.slug === b.slug) { const c = !jobs.ids.includes(String(j.ext)); if (!!j.closed !== c) { j.closed = c; ch = true; } } }
    if (ch) saveTracked();
  } catch (e) {
    if (e.kind === "cancel") throw e;
    boards.set(key, { ...(old || {}), key, t: old ? old.t : 0, jobs: old ? old.jobs : [], ids: old ? old.ids : [], err: e.kind === "gone" ? "Page not found" : e.message, tried: Date.now() });
  }
}
let scanCtl = null;
async function runScan(force) {
  if (!navigator.onLine) { await loadIndex(); drawJobs(); return; }        // the worker keeps the last list
  if (scanCtl) scanCtl.abort();
  const ctl = (scanCtl = new AbortController());
  loading = !boards.size; if (loading) drawJobs();
  const listed = await loadIndex(force); if (scanCtl !== ctl) return; loading = false;
  const now = Date.now(), near = new Set(force ? shown.map(jkey) : []), own = new Set(cfg.custom.map(bkey));
  /* with a recent list only a few are left to read here: employers he added, the ones on screen when he asks for a new check, and those the job got no answer from */
  const weak = (k) => { const r = boards.get(k); return !r || (r.err ? r.err !== "Page not found" : now - r.t > 26 * HOUR); };
  const all = listed ? [...new Map([...direct().filter((b) => own.has(bkey(b)) || weak(bkey(b))), ...B.list.filter((b) => near.has(bkey(b)) && usable(b))].map((b) => [bkey(b), b])).values()] : direct();
  const todo = all.filter((b) => { const r = boards.get(bkey(b)); return force || !r || (now - r.t > STALE && now - (r.tried || 0) > 10 * 6e4); });
  if (!todo.length) { scan = null; scanCtl = null; drawJobs(); if (tab === "apps") drawApps(); return; }
  scan = { done: 0, total: todo.length }; drawJobs();
  let last = 0;
  try {
    await J.pool(todo, 24, async (b) => {
      if (ctl.signal.aborted) return;
      await readOne(b, ctl.signal); if (scanCtl !== ctl) return;
      scan.done++;
      if (Date.now() - last > 600) { last = Date.now(); drawJobs(); }
    });
  } catch {}
  if (scanCtl !== ctl) return;
  scan = null; scanCtl = null; drawJobs(); if (tab === "apps") drawApps(); drawNav();
}
/* saved jobs that were not sent yet: are they still open? */
async function checkSaved() {
  const l = Object.values(tracked).filter((t) => t.st === "saved" && t.job.direct && !t.job.closed && Date.now() - (t.job.checked || 0) > 6 * HOUR).slice(0, 10);
  for (const t of l) { if (!navigator.onLine) return; await fill(t.job).catch(() => {}); }
  if (l.length && tab === "apps") drawApps();
}

/* ───────── official sponsor lists ───────── */
const shards = new Map(), looked = new Map(); let listV = 1;
/* a name on the official list, read from the copy that ships with the app. Null while loading. */
function look(name, cc) {
  const nk = V.nameKey(name), k = cc + "|" + nk; if (looked.has(k)) return looked.get(k);
  looked.set(k, null);
  find(name, cc).then((r) => { looked.set(k, r); if (r.exact || r.maybe.length) { listV++; infoC.clear(); later(() => { redraw(); const p = top(); if (p && ["job", "apply"].includes(p.p) && !/^(?:INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) drawPage(); }); } });
  return null;
}
let named = null; const byName = (n) => { if (!named) { named = new Map(); for (const b of B.list) { const k = V.nameKey(b.name), o = named.get(k); if (!o || (!o.reg.NL && b.reg.NL) || (!o.reg.UK && b.reg.UK)) named.set(k, b); } } return named.get(V.nameKey(n)) || null; };
/* what is known about an employer JobRadar reads: its name on the list, "" when it isn't on it, undefined when it has to be looked up */
function reviewed(b, cc) {
  if (!b) return undefined; const k = bkey(b), L = lists[cc] || {}, n = b.reg[cc];
  return L.add && L.add[k] ? L.add[k] : !n ? undefined : n === "-" || (L.off || []).includes(k) ? "" : n;
}
async function find(name, cc) {
  const s = cc.toLowerCase() + "/" + V.shard(V.nameKey(V.legalName(name, cc)));
  if (!shards.has(s)) shards.set(s, fetch(`data/${s}.txt`).then((r) => (r.ok ? r.text() : ""), () => "").then((t) => t.split("\n").filter(Boolean).map((l) => [V.nameKey(l), l])));
  const l = await shards.get(s); if (!l.length) { shards.delete(s); return { exact: "", maybe: [], none: 1 }; }
  const known = reviewed(byName(name), cc); return known === undefined ? V.matchName(name, l, cc) : { exact: known, maybe: [] };
}
function regOf(j, cc) {
  if (cc === "DE") return null;
  if (cfg.sure.includes(cc + "|" + V.nameKey(j.co))) return { name: j.co, mine: 1 };
  const b = B.byKey.get(jkey(j)) || byName(j.co), n = reviewed(b, cc); if (n !== undefined) return n ? { name: n } : null;
  const r = look(b ? b.name : j.co, cc); return !r ? null : r.exact ? { name: r.exact } : r.maybe.length && !b ? { maybe: r.maybe } : null;
}
const land = (j) => ccs().find((c) => j.cc.includes(c)) || j.cc[0] || ccs()[0];
const infoC = new Map();
/* everything the visa checks need to know about one job */
function info(j) {
  const cc = land(j), k = j.id + cc + (j.desc ? j.desc.length : 0); let r = infoC.get(k); if (r) return r;
  const words = j.desc ? V.visaWords(j.title, j.desc) : { v: "", q: "" }, sp = V.sponsor(cc, j.co, regOf(j, cc), words), pay = V.findPay(j), carry = sp.listed || words.v === "yes";
  r = { cc, words, sp, listed: sp.listed, pay, chk: V.payCheck(pay, cc, cfg.age, carry), ...J.language(j.desc || "", j.title) };
  infoC.set(k, r); return r;
}
const canHire = (j) => !needsVisa() || info(j).sp.ok;

/* ───────── picking the jobs ───────── */
const tmC = new Map(), wants = (j) => { const k = cfg.q + "|" + cfg.similar + "|" + j.title; let m = tmC.get(k); if (m === undefined) { m = J.titleMatch(cfg.q, j.title, cfg.similar); if (tmC.size > 20000) tmC.clear(); tmC.set(k, m); } return m; };
let known = null; const isKnown = (co) => { if (!known) { known = new Set(); for (const b of [...B.list, ...cfg.custom]) { known.add(J.coKey(b.name)); known.add(J.coKey(b.slug)); } } return known.has(J.coKey(co)); };
/* jobs that pass every rule, newest data only */
function results() {
  const c = ccs(), now = Date.now(), hid = new Set(cfg.hidden), out = []; let old = 0, ch = false;
  if (!J.roles(cfg.q).length) return { list: [], rest: 0, old: 0, more: [] };
  for (const r of boards.values()) {
    if (now - r.t > 2 * DAY) continue;             // not checked recently enough to call it open
    for (const j of r.jobs) {
      if (!j.cc.some((x) => c.includes(x)) || hid.has(j.id) || !wants(j)) continue;
      let why = J.staleReason(j, cfg.days, now);
      const s = seen[j.id];
      if (why === "too old" && cfg.keep && s && s.in && now - s.t < cfg.keep * DAY && !J.staleReason(j, 400, now)) why = "";
      if (why) { old++; continue; }
      if (!s) { seen[j.id] = { t: now, in: 1 }; ch = true; }
      if (V.fits(j, cfg, true)) out.push(j);
    }
  }
  if (ch) db.set("seen", seen);
  const dup = new Set(), all = out.filter((j) => { const k = J.coKey(j.co) + "|" + J.norm(j.title) + "|" + J.norm(j.loc); if (dup.has(k)) return false; dup.add(k); return true; });
  const list = cfg.view === "sponsor" ? all.filter(canHire) : all;
  const board = extraFor === J.norm(cfg.q) + cfg.country ? extra.filter((j) => !hid.has(j.id) && !isKnown(j.co) && !J.staleReason(j, cfg.days, now) && j.cc.some((x) => c.includes(x)) && wants(j) && V.fits(j, cfg, true)) : [], more = cfg.view === "all" ? board : board.filter(canHire);
  const by = (a, b) => groupOf(a) - groupOf(b) || pct(b) - pct(a) || b.posted - a.posted;
  return { list: list.sort(by), rest: all.length - list.length + board.length - more.length, more: more.sort(by), old };
}
const groupOf = (j) => (j.posted >= midnight(1) ? 0 : Date.now() - j.posted < 7 * DAY ? 1 : Date.now() - j.posted < 14 * DAY ? 2 : 3);
const GROUPS = ["New since yesterday", "Earlier this week", "Last week", "More than two weeks ago"];

/* ───────── matching, a few jobs at a time so scrolling stays smooth ───────── */
const scores = new Map(); let ver = 1, queue = [], working = false;
const picked = (j) => { const t = tracked[j.id]; return t && t.rid && resumes.some((r) => r.id === t.rid && r.text.trim()) ? t.rid : ""; };
const sk = (j) => j.id + "|" + ver + "|" + (j.desc ? j.desc.length : 0) + "|" + picked(j);
/* the one match number: your resume plus the skills you confirmed, against the posting */
function scoreJob(j) {
  const k = sk(j); if (scores.has(k)) return scores.get(k); if (!j.desc) return null;
  let best = null; const only = picked(j);
  for (const r of resumes) { if (!r.text.trim() || (only && r.id !== only)) continue; const s = { ...J.score(r.text + "\n" + cfg.facts.join("\n"), j), rid: r.id }; if (!best || (s.score ?? -1) > (best.score ?? -1)) best = s; }
  if (best) scores.set(k, best);
  return best;
}
const pct = (j) => { const s = scores.get(sk(j)); return s && s.score !== null ? s.score : -1; };
function enqueue(list) {
  queue = list.filter((j) => (j.desc ? hasResume() && !scores.has(sk(j)) : j.direct && !ui.err["d" + j.id])).slice(0, 120);
  if (working || !queue.length) return; working = true;
  const step = async () => {
    const chunk = queue.splice(0, 6); if (!chunk.length) { working = false; drawJobs(); return; }
    await Promise.all(chunk.map(async (j) => { if (!j.desc && j.direct) await fill(j).catch(() => { ui.err["d" + j.id] = 1; }); if (j.desc && hasResume()) scoreJob(j); }));
    if (tab === "jobs") for (const j of chunk) { const e = document.querySelector(`[data-p="${CSS.escape(j.id)}"]`); if (e) e.outerHTML = pc(j); }
    setTimeout(step, 0);
  };
  step();
}
/* fetch the full text of a role, which also shows whether it is still open */
async function fill(j) {
  try {
    const d = await J.openJob(j, {}), srv = (J.ATS[j.kind] || {}).server, r = boards.get(jkey(j));
    j.desc = (d.desc || "").slice(0, 12000) || j.desc || null; j.deadline = d.deadline || j.deadline || null; if (d.url) j.url = d.url; j.checked = srv && r ? r.t : Date.now(); j.closed = false;
    if (j.desc) { const t = { key: "txt:" + j.id, desc: j.desc, deadline: j.deadline, at: Date.now() }; texts.set(j.id, t); db.putBoard(t); }
    const o = r && r.jobs.find((x) => x.id === j.id); if (o && o !== j) Object.assign(o, { desc: j.desc, deadline: j.deadline, url: j.url, checked: j.checked });
    const t = tracked[j.id]; if (t && t.job !== j) Object.assign(t.job, { desc: j.desc, deadline: j.deadline, checked: j.checked, closed: false }); if (t) saveTracked();
  } catch (e) { if (e.kind === "gone") markClosed(j); throw e; }
}
function markClosed(j) {
  j.closed = true;
  const r = boards.get(jkey(j)); if (r) { r.jobs = r.jobs.filter((x) => x.id !== j.id); if (!r.idx) db.putBoard(r); }
  if (tracked[j.id]) { tracked[j.id].job.closed = true; saveTracked(); }
}

/* ───────── Jobs ───────── */
const DAYS = [[1, "1 day"], [3, "3 days"], [7, "7 days"], [14, "14 days"], [30, "30 days"]];
const COUNTRY = [["NL", "Netherlands"], ["UK", "UK"], ["DE", "Germany"], ["ALL", "All"]];
const where = () => ({ NL: "Netherlands", UK: "United Kingdom", DE: "Germany", ALL: "Netherlands, UK and Germany" }[cfg.country]);
/* the town that belongs to the country being looked at */
function place(j) {
  const cc = land(j), l = String(j.loc || "").split(/\s*[;|]\s*/).filter(Boolean), p = l.find((x) => J.countriesOf(x, false).includes(cc)) || l[0] || "", c = p.split(",")[0].trim();
  return [c, j.remote && !/remote/i.test(c) ? "remote" : ""].filter(Boolean).join(", ");
}
const pc = (j) => { const s = pct(j); return `<div class="pc" data-p="${esc(j.id)}">${s < 0 ? "" : `${s}%<small>match</small>`}</div>`; };
function jobRow(j) {
  const i = info(j), t = tracked[j.id], pay = V.payText(i.pay, i.cc), f = [], tick = (x) => `<span class="g">${ic("ok", 16, 2.6)}${x}</span>`;
  if (needsVisa()) f.push(i.words.v === "yes" ? tick("Offers a visa") : i.sp.ok ? tick("Sponsor") : i.words.v === "no" ? `<span class="r">${i.words.must ? "Wants a work permit" : "No visa sponsorship"}</span>` : `<span>Not on the sponsor list</span>`);
  if (pay) f.push(`<span>${esc(pay)}</span>`);
  if (pay && needsVisa() && i.chk && i.chk.s === "below") f.push(`<span class="w">Under the visa minimum</span>`);
  if (i.need) f.push(`<span class="w">${i.need} needed</span>`); else if (i.plus) f.push(`<span>${i.plus} is a bonus</span>`);
  if (!j.direct) f.push(`<span class="w">Date not confirmed</span>`);
  if (j.deadline && j.deadline - Date.now() < 21 * DAY) f.push(`<span class="w">Closes ${day(j.deadline)}</span>`);
  if (t) f.push(`<span class="g">${t.st === "saved" && Object.keys(t.docs || {}).length ? "Application started" : ST[t.st]}</span>`);
  const at = place(j);
  return `<button class="job${(top() || {}).id === j.id ? " sel" : ""}" data-a="open" data-id="${esc(j.id)}"><div><div class="t">${esc(j.title)}</div><div class="c">${esc(j.co)}${at ? ", " + esc(at) : ""}</div>${f.length ? `<div class="f">${f.join("")}</div>` : ""}</div>${hasResume() ? pc(j) : ""}</button>`;
}
let shown = [];
function jobsShell() {
  const v = $("#view");
  if (!J.roles(cfg.q).length) {
    v.innerHTML = `<div class="hd"><div><h1>What job are you after?</h1><p>JobRadar reads ${n1(B.list.length, "employer page")} directly, so you only see roles that are open now, and which of those employers can sponsor a visa.</p></div></div><form class="pad" id="sf"><label class="f" for="q">Job titles</label><input type="text" id="q" placeholder="UX Designer, Data Analyst" enterkeyhint="search" autocapitalize="words" autocorrect="off" spellcheck="false" maxlength="120"><p class="lab">Country</p>${seg("country", COUNTRY, cfg.country)}<p class="lab">Your age when you apply for a visa</p>${seg("age", AGES, cfg.age)}<p class="mut sm" style="margin-top:6px">It sets the lowest pay a job needs for your visa.</p><button class="btn p full" style="margin-top:18px">Find jobs</button></form>`;
    $("#sf").addEventListener("submit", (e) => { e.preventDefault(); setSearch($("#q").value); }); return;
  }
  v.innerHTML = `<div class="hd"><div data-a="search"><h1>${esc(J.roles(cfg.q).join(", "))}</h1><p>${where()}, last ${DAYS.find((d) => d[0] === cfg.days)[1].replace("1 day", "24 hours")}</p></div><button class="ib" data-a="search" aria-label="Change your search">${ic("tune", 24)}</button></div>${needsVisa() ? seg("view", [["sponsor", "Can sponsor"], ["all", "All jobs"]], cfg.view, "margin:0 20px 6px") : ""}<div id="list"></div>`;
  drawJobs();
}
function setSearch(q) { q = String(q).replace(/\s+/g, " ").trim(); if (!J.roles(q).length) return toast("Type a job title first"); cfg.q = q; ui.limit = 60; saveCfg(); go("jobs"); runScan(); }
function drawJobs() {
  const el = $("#list"); if (tab !== "jobs" || !el) return;
  const { list, rest, more, old } = results(); shown = [...list, ...more];
  let h = scan ? `<div class="bar" role="progressbar" aria-valuenow="${scan.done}" aria-valuemax="${scan.total}"><i style="width:${Math.round((100 * scan.done) / scan.total)}%"></i></div>` : "", g = -1;
  if (!navigator.onLine) h += `<div class="pad"><div class="note">You're offline. These were open when last checked.</div></div>`;
  if (!hasResume() && list.length) h += `<div class="pad"><div class="note ok">Add your resume to see how well you match each job.<br><button class="btn p" data-a="page" data-v="resumes">Add my resume</button></div></div>`;
  for (const j of list.slice(0, ui.limit)) { const k = groupOf(j); if (k !== g) { g = k; h += `<div class="sec">${GROUPS[k]}</div>`; } h += jobRow(j); }
  if (list.length > ui.limit) h += `<div class="pad"><button class="btn full" style="margin-top:14px" data-a="more">Show ${Math.min(60, list.length - ui.limit)} more</button></div>`;
  const wait = loading || (scan && !list.length);
  if (wait) h += `<div class="wait pad" style="padding:30px 20px"><div class="spin"></div><p>${scan ? `Checking ${scan.done} of ${scan.total} employers` : "Loading open jobs"}</p></div>`;
  else if (!list.length) {
    const next = DAYS.find((d) => d[0] > cfg.days);
    h += `<div class="emp"><h3>${rest ? "No sponsor has this open right now" : "Nothing open in this window"}</h3><p>${rest ? `${n1(rest, "job is", "jobs are")} open at employers who can't sponsor or aren't on the official list.` : old ? `${n1(old, "matching role")} left out for being older or past the deadline.` : "No employer on the list has this role open."}</p>${rest ? `<button class="btn p" data-a="view" data-v="all">Show all jobs</button> ` : ""}${next ? `<button class="btn" data-a="days" data-v="${next[0]}">Look back ${next[1]}</button>` : ""}</div>`;
  }
  if (!wait) h += tail(list, rest, more);
  el.innerHTML = h;
  enqueue([...list, ...more]);
}
function tail(list, rest, more) {
  const r = J.roles(cfg.q)[0] || "", q = encodeURIComponent(r), c = cfg.country === "ALL" ? "NL" : cfg.country, L = encodeURIComponent(CN[c]), d = cfg.days, fa = [1, 3, 7, 14].find((x) => d <= x);
  const links = [["LinkedIn", `https://www.linkedin.com/jobs/search/?keywords=${q}&location=${L}&f_TPR=r${d * 86400}&sortBy=DD`], ["Indeed", `https://${{ NL: "nl", UK: "uk", DE: "de" }[c]}.indeed.com/jobs?q=${q}&l=${L}&sort=date${fa ? "&fromage=" + fa : ""}`]];
  const at = ccs().map((x) => idx[x]).filter(Boolean), n = at.length ? Math.max(...at.map((x) => x.n)) : [...boards.values()].filter((x) => x.t && !x.err).length, t = at.length ? Math.min(...at.map((x) => x.at)) : Math.max(0, ...[...boards.values()].map((x) => x.t));
  let h = `<div class="pad">`;
  if (more.length) h += `</div><div class="sec">From job boards</div>${more.slice(0, 40).map(jobRow).join("")}<div class="pad">`;
  h += `<h3>Look in more places</h3><div class="row">${links.map(([a, u]) => `<a class="pill" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${a}${ic("ext", 16)}</a>`).join("")}${more.length || (extraFor === J.norm(cfg.q) + cfg.country && !extraBusy) ? "" : `<button class="pill" data-a="extra"${extraBusy ? " disabled" : ""}>${extraBusy ? "Checking" : "Job boards"}</button>`}<button class="pill" data-a="paste">${ic("plus", 16)}Add a job</button></div>`;
  if (extraFor === J.norm(cfg.q) + cfg.country && !more.length && !extraBusy) h += `<p class="mut sm" style="margin-top:8px">Job boards had nothing else${cfg.view === "sponsor" && needsVisa() ? " at employers who can sponsor" : ""}${extraErr.length ? `, and ${esc(J.joinList(extraErr))} did not answer` : ""}.</p>`;
  if (rest && list.length) h += `<p class="mut sm" style="margin-top:16px">${n1(rest, "more job is", "more jobs are")} open at employers who can't sponsor or aren't on the official list.</p>`;
  if (t) h += `<p class="mut sm" style="margin-top:16px">${n1(n, "employer")} checked ${mins(t)}. <button class="btn t in" data-a="page" data-v="employers">See which</button> or <button class="btn t in" data-a="rescan">check again</button></p>`;
  return h + "</div>";
}
function searchSheet() {
  sheet("Search", `<label class="f" for="q">Job titles, separated by commas</label><input type="text" id="q" value="${esc(cfg.q)}" enterkeyhint="search" autocapitalize="words" autocorrect="off" spellcheck="false" maxlength="120">
  <p class="lab">Country</p>${seg("country", COUNTRY, cfg.country)}<p class="lab">Published in the last</p>${seg("days", DAYS.map(([k, n]) => [k, n.replace(/ days$/, k === 30 ? " days" : "")]), cfg.days)}
  <p class="lab">Remote work</p>${seg("remote", [["any", "Any"], ["only", "Remote only"], ["none", "No remote"]], cfg.remote)}
  <p class="lab">Leave out</p><div class="chips">${[["intern", "Internships"], ["junior", "Junior"], ["mid", "Mid-level"], ["senior", "Senior"], ["lead", "Lead and above"]].map(([k, n]) => `<button class="chip" data-a="lvl" data-v="${k}" aria-pressed="${cfg.levels.includes(k)}">${n}</button>`).join("")}</div>
  <div style="margin-top:16px">${sw("similar", "Include similar titles", "UX Designer also finds Product Designer", cfg.similar)}${sw("english", "Only jobs that work in English", "Hides roles that need Dutch or German", cfg.english)}</div>
  <label class="f" for="kp">Keep jobs in the list</label><select class="box" id="kp" data-c="keep">${opts([[0, "Until they pass the date limit"], [7, "7 days after I first see them"], [14, "14 days after I first see them"], [30, "30 days after I first see them"]], cfg.keep)}</select><p class="mut sm" style="margin-top:6px">Closed roles always disappear.</p>
  ${cfg.hidden.length ? `<button class="btn o full" style="margin-top:14px" data-a="unhide">Bring back ${n1(cfg.hidden.length, "hidden job")}</button>` : ""}`, `<button class="btn p" data-a="search2">Show jobs</button>`);
  $("#q").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); A.search2(); } });
}
async function runExtra() {
  extraBusy = true; extraErr = []; drawJobs();
  const key = J.norm(cfg.q) + cfg.country, got = [], ids = ["arbeitnow", "remotive", "jobicy"];
  if (cfg.adzId && cfg.adzKey) ids.push("adzuna");
  await Promise.all(ids.map(async (id) => { try { for (const r of id === "arbeitnow" ? [cfg.q] : J.roles(cfg.q).slice(0, 3)) got.push(...(await J.readAggregator(id, r, ccs(), { days: cfg.days, adzId: cfg.adzId, adzKey: cfg.adzKey, jsonp }))); } catch { extraErr.push(J.AGG[id].label); } }));
  const m = new Map(); for (const j of got) { const k = J.coKey(j.co) + J.norm(j.title); if (!m.has(k)) m.set(k, j); }
  extra = [...m.values()]; extraFor = key; extraBusy = false; drawJobs();
}
/* Adzuna only answers script tags, so it runs in an isolated frame that cannot see this page or its data */
function jsonp(url) {
  return new Promise((res, rej) => {
    const f = document.createElement("iframe"), id = "a" + Math.random().toString(36).slice(2); f.hidden = true; f.setAttribute("sandbox", "allow-scripts");
    const end = () => { clearTimeout(t); removeEventListener("message", on); f.remove(); };
    const on = (e) => { if (e.source !== f.contentWindow || !e.data || e.data.id !== id) return; end(); e.data.d ? res(e.data.d) : rej(new J.SrcError("network", "No answer")); };
    const t = setTimeout(() => { end(); rej(new J.SrcError("timeout", "Timed out")); }, 20000); addEventListener("message", on);
    const u = JSON.stringify(url + "&callback=cb").replace(/</g, "\\u003c");
    f.srcdoc = `<script>function s(d){parent.postMessage({id:"${id}",d:d},"*")}function cb(d){s(d)}var x=document.createElement("script");x.onerror=function(){s(null)};x.src=${u};document.documentElement.appendChild(x)<\/script>`;
    document.body.appendChild(f);
  });
}

/* ───────── screens that open on top: a stack, one browser history entry each ───────── */
const ST = { saved: "Saved", applied: "Applied", interview: "Interview", offer: "Offer", rejected: "Rejected" };
const lookup = (id) => { if (tracked[id]) return tracked[id].job; const s = shown.find((j) => j.id === id); if (s) return s; for (const r of boards.values()) { const j = r.jobs.find((x) => x.id === id); if (j) return j; } return null; };
const top = () => stack[stack.length - 1] || null;
const cur = () => { const p = top(); return p && p.id ? (tracked[p.id] ? tracked[p.id].job : p.job) : null; };
let hist = 0, skip = 0, afterSkip = null, sheetOn = false, afterSheet = null;
const mark = () => { hist++; history.pushState({ i: hist }, ""); };
function push(p) { flushEdit(); stack.push(p); mark(); drawPage(true); }
function openJob(id, s) {
  const j = lookup(id); if (!j) return toast("That job is no longer listed");
  flushEdit(); const p = { p: "job", id, job: j }, deep = stack.length - 1, next = () => { if (s) push({ p: s, id, job: j }); };
  if (deep < 0) mark(); stack = [p]; drawPage(true); $$("#view .job").forEach((e) => e.classList.toggle("sel", e.dataset.id === id)); refresh(j);
  if (deep > 0) { skip++; afterSkip = next; history.go(-deep); } else next();          // on a wide screen another job can be picked while a deeper screen is open
}
/* check on the spot that a role is still open */
function refresh(j) {
  if (!j.direct || !navigator.onLine || Date.now() - (j.checked || 0) < 5 * 6e4) return;
  j.checking = true; j.nocheck = 0; const again = () => { j.checking = false; const p = top(); if (p && p.id === j.id && ["job", "match", "apply"].includes(p.p)) drawPage(); };
  if (top() && top().p === "job") drawPage();
  fill(j).then(again, (e) => { if (e.kind !== "gone") j.nocheck = 1; again(); if (e.kind === "gone") drawJobs(); });
}
const back = () => history.back();
addEventListener("popstate", (e) => {
  const i = (e.state && e.state.i) || 0;
  if (skip) { skip--; hist = i; const f = afterSkip; afterSkip = null; if (f) f(); return; }
  if (i > hist) { skip++; history.back(); return; }                 // forward has nothing to return to
  hist = i;
  if (sheetOn) { sheetOn = false; $("#sheet").innerHTML = ""; const f = afterSheet; afterSheet = null; if (f) f(); return; }
  if (stack.length) { flushEdit(); stack.pop(); drawPage(true); if (!stack.length) redraw(); }
});
function sheet(title, body, foot) {
  $("#sheet").innerHTML = `<div class="sheet" data-a="shade"><div role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="sh"><h2>${esc(title)}</h2><button class="ib" data-a="closeSheet" aria-label="Close">${ic("x")}</button></div><div class="sb">${body}</div>${foot ? `<div class="sft">${foot}</div>` : ""}</div></div>`;
  if (!sheetOn) { sheetOn = true; mark(); }
}
function closeSheet(f) { if (!sheetOn) return f && f(); afterSheet = f || null; back(); }

const PAGES = {};
/* draw the top screen; keeps the scroll position when it is the same one */
function drawPage(fresh) {
  const d = $("#detail"), p = top(); d.hidden = !p; $("#none").hidden = !!p;
  if (!p) { d.innerHTML = ""; return; }
  const old = $(".dbody", d), y = !fresh && old ? old.scrollTop : p.y || 0, o = PAGES[p.p](cur(), p) || {};
  d.innerHTML = `<div class="dbar${stack.length === 1 ? " one" : ""}"><button class="ib back" data-a="back" aria-label="Back">${ic("back", 24)}</button><i></i>${o.bar || ""}</div><div class="dbody"><h2>${esc(o.title)}</h2>${o.sub ? `<p class="sub">${o.sub}</p>` : ""}${o.body}</div>${o.foot ? `<div class="dfoot">${o.foot}</div>` : ""}`;
  if (o.after) o.after(d);
  $(".dbody", d).scrollTop = y;
}
document.addEventListener("scroll", (e) => { const p = top(); if (p && e.target.classList && e.target.classList.contains("dbody")) p.y = e.target.scrollTop; }, true);
const redraw = () => (tab === "jobs" ? drawJobs() : tab === "apps" ? drawApps() : drawYou());
const redrawAll = () => { redraw(); if (top()) drawPage(); };

/* ───────── job ───────── */
const li = (ok, t, d, more = "") => `<div class="li top">${ic(ok > 0 ? "ok" : ok < 0 ? "no" : "ask", 21, 2.3, ok > 0 ? "g" : ok < 0 ? "r" : "w")}<div><b>${esc(t)}</b><span>${d}${more}</span></div></div>`;
const out = (u, t) => ` <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
function openRow(j) {
  if (j.closed) return li(-1, "This role has closed", "The employer took it down");
  if (j.deadline && j.deadline < Date.now()) return li(-1, "The deadline has passed", `It was ${day(j.deadline)}`);
  if (j.kind === "own") return li(1, "Added by you", day(j.posted));
  if (!j.direct) return li(0, "Date not confirmed", `Listed on ${esc((J.AGG[j.kind] || {}).label || "a job board")} ${ago(j.posted)}. Boards often re-date old ads`);
  const c = j.checking ? "checking now" : j.checked ? "checked " + mins(j.checked) : j.nocheck ? "could not check just now" : "checked " + mins((boards.get(jkey(j)) || {}).t || j.posted);
  return li(1, j.deadline ? `Open until ${day(j.deadline)}` : "Still open", `Published ${day(j.posted)}, ${c}`);
}
function checks(j) {
  const i = info(j), r = i.sp.row, ready = !!j.desc; let h = "";
  if (needsVisa()) {
    h += li(r.ok, r.t, esc(r.d) + (r.link ? "." : ""), r.link ? out(r.link, "Official list") + `<br><button class="btn s" style="margin-top:8px" data-a="sure" data-v="${i.cc}">I found it on the list</button>` : r.mine ? ` <button class="btn t in" data-a="sure" data-v="${i.cc}">Undo</button>` : "");
    if (ready) { const c = i.chk; if (c) h += li(c.s === "meets" || c.s === "reach" ? 1 : c.s === "below" ? -1 : 0, c.t, esc(c.d)); const w = V.wordsRow(i.words); h += li(w.ok, w.t, esc(w.d)); }
  } else if (i.pay) h += li(1, V.payText(i.pay, i.cc), "Pay named in the posting");
  if (ready) h += i.need ? li(0, `Asks for ${i.need}`, "Or it is written in that language") : li(1, "Works in English", i.plus ? `${i.plus} is a bonus` : i.cc === "DE" ? "No German asked for" : i.cc === "UK" ? "No other language asked for" : "No Dutch asked for");
  return `<div class="box">${h}${openRow(j)}</div>`;
}
const descHtml = (t) => { let h = "", ul = false; for (const l of t.split("\n")) { const x = l.trim(); if (!x) continue; const b = /^[•*-]\s+/.test(x); if (b !== ul) { h += b ? "<ul>" : "</ul>"; ul = b; } h += b ? `<li>${esc(x.replace(/^[•*-]\s+/, ""))}</li>` : x.length < 70 && !/[.,;!]$/.test(x) ? `<h4>${esc(x)}</h4>` : `<p>${esc(x)}</p>`; } return h + (ul ? "</ul>" : ""); };
const noText = (j) => (j.checking ? `<div class="wait"><div class="spin"></div><p>Loading the job text</p></div>` : `<div class="note">The job text could not be loaded. Open the posting, copy its text and paste it here.<br><button class="btn" data-a="pasteText">Paste job text</button></div>`);
const matchRow = (j) => { const s = scoreJob(j); return !s ? "" : `<button class="li" data-a="to" data-v="match"><div><b>${s.score === null ? "Too short to compare" : s.score + "% match"}</b><span>${s.score === null ? "This posting names hardly any skills" : s.miss.length ? "Missing: " + esc(s.miss.slice(0, 3).join(", ")) : "Nothing important is missing"}</span></div>${ic("chev", 20)}</button>`; };
const statusLine = (t) => (t.st === "applied" ? `Applied ${ago(t.applied)}` : t.st === "interview" && t.meet ? `Interview ${day(t.meet)}` : ST[t.st]);
const appRow = (t) => `<button class="li" data-a="status"><div><b>${esc(statusLine(t))}</b><span>${t.st === "applied" && t.follow ? `Follow up on ${day(t.follow)}` : t.notes ? esc(t.notes.slice(0, 80)) : "Change status, dates or notes"}</span></div>${ic("chev", 20)}</button>`;
PAGES.job = (j) => {
  const t = tracked[j.id], ask = J.asks(j.desc), started = t && Object.keys(t.docs || {}).some((k) => /^cv/.test(k)), sent = t && t.st !== "saved", at = place(j);
  return { title: j.title, sub: [j.co, at].filter(Boolean).map(esc).join(", "),
    bar: `<button class="ib${t ? " on" : ""}" data-a="save" aria-label="${t ? "Saved" : "Save job"}">${ic("save", 23, 2, "", !!t)}</button>`,
    body: checks(j) + `<div class="box">${sent ? appRow(t) : ""}${j.desc ? (hasResume() ? matchRow(j) : `<button class="li" data-a="page" data-v="resumes"><div><b>See your match</b><span>Add your resume first</span></div>${ic("chev", 20)}</button>`) : ""}</div>`.replace(/^<div class="box"><\/div>$/, "") +
      (j.partial ? `<div class="note">This board only shares part of the text. Paste the full posting for a proper match.<br><button class="btn" data-a="pasteText">Paste full text</button></div>` : "") +
      (!j.desc ? noText(j) : ask.length ? `<h3>What they ask for</h3><div class="desc"><ul>${ask.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div><details><summary>Read the full posting</summary><div class="desc">${descHtml(j.desc)}</div></details>` : `<h3>The job</h3><div class="desc">${descHtml(j.desc)}</div>`) +
      `<div class="row s">${j.url ? `<a class="btn o" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer">Open posting${ic("ext", 18)}</a>` : ""}${sent || started ? "" : `<button class="btn o" data-a="hide">Not for me</button>`}</div>`,
    foot: j.closed ? "" : hasResume() ? `<button class="btn p" data-a="to" data-v="apply">${started ? "Open my application" : "Make my application"}</button>` : `<button class="btn p" data-a="page" data-v="resumes">Add my resume first</button>` };
};

/* ───────── match ───────── */
const rpick = (j) => { const v = resumes.filter((r) => r.text.trim()); if (v.length < 2) return ""; const r = resumeFor(j); return `<div class="row s">${pill("rid", "Using " + r.name, v.map((x) => [x.id, x.name]), r.id)}</div>`; };
const resumeFor = (j) => resumes.find((r) => r.id === (picked(j) || (scoreJob(j) || {}).rid)) || resumes.find((r) => r.id === cfg.active) || resumes[0];
PAGES.match = (j) => {
  const s = scoreJob(j), r = resumeFor(j); if (!j.desc || !s) return { title: "Match", sub: esc(j.title), body: noText(j) };
  if (s.score === null) return { title: "Too short to compare", sub: `${esc(j.title)}, ${esc(j.co)}`, body: `<div class="note">This posting names hardly any skills. Paste the full text if you have it.<br><button class="btn" data-a="pasteText">Paste job text</button></div>` };
  const mine = J.score(r.text, j), added = cfg.facts.filter((f) => !mine.have.includes(f) && s.have.includes(f)), miss = s.miss;
  return { title: `${s.score}% match`, sub: `${esc(j.title)}, ${esc(j.co)}`,
    body: `<div class="meter"><i style="width:${s.score}%"></i></div>${rpick(j)}${miss.length || added.length ? `<h3>Missing from your resume</h3><p class="mut">Tap what you could honestly talk about in an interview. It goes into your resume for this job and is remembered for the next ones.</p><div class="chips" style="margin-top:12px">${[...added, ...miss].map((t) => `<button class="chip" data-a="fact" data-v="${esc(t)}" aria-pressed="${cfg.facts.includes(t)}">${cfg.facts.includes(t) ? ic("ok", 16) : ""}${esc(t)}</button>`).join("")}</div>` : ""}<h3>Already there</h3><div class="chips">${mine.have.map((t) => `<span class="chip">${esc(t)}</span>`).join("") || `<span class="mut">None of the key terms yet.</span>`}</div><p class="mut sm" style="margin-top:18px">Compared with a built-in list of skills and tools. Employers don't publish how they score, so treat this as a guide.</p>` };
};

/* ───────── application: resume, letter, message ───────── */
const docs = (j) => (tracked[j.id] || {}).docs || {};
const cvKey = () => "cv" + (cfg.gem ? cfg.mode : "own");
const stamp = (r) => J.hash(r.text + "|" + cfg.facts.slice().sort().join("|"));
const itemsOf = (bl) => bl.filter((b) => b.id).map((b) => ({ id: b.id, text: b.x }));
const nWords = (t) => (t.match(/\S+/g) || []).length;
const bodyWords = (d) => nWords(itemsOf(d.blocks).map((x) => x.text).join(" "));
function track(j, st) {
  const t = tracked[j.id] || (tracked[j.id] = { job: { ...j, checking: false }, st: "saved", at: Date.now(), docs: {} });
  if (st) t.st = st; if (st === "applied" && !t.applied) { t.applied = Date.now(); t.follow = Date.now() + 7 * DAY; }
  saveTracked(); drawNav(); return t;
}
const nowScore = (j, d) => J.score(J.blocksText(d.blocks), j);
const repaint = (j, ...pages) => {
  const p = top(); if (p && p.id === j.id && pages.includes(p.p)) { const q = $("#aq"), v = q && q.value, f = q && document.activeElement === q; drawPage(); const n = $("#aq"); if (v && n) { n.value = v; if (f) n.focus(); } }
  if (tab === "apps") drawApps();
};
/* writes whatever is still missing, all at once */
async function prepare(j) {
  if (!j.desc || ui.busy["all" + j.id]) return; ui.busy["all" + j.id] = 1;
  try {
    const r = resumeFor(j); track(j);
    await Promise.all([docs(j)[cvKey()] || makeCv(j, r), docs(j).letter || makeLetter(j, r), docs(j).msg || makeMsg(j, r)]);
  } finally { delete ui.busy["all" + j.id]; repaint(j, "apply"); }
}
function stepRow(j, k, name, page, sub) {
  const x = (k === "cv" ? cvKey() : k) + j.id, b = ui.busy[x], e = ui.err[x];
  return `<button class="li" ${e && !b ? `data-a="retry" data-v="${k}"` : `data-a="to" data-v="${page}"`}><div><b>${name}</b><span${e && !b ? ' class="r"' : ""}>${esc(b && b !== 1 ? b : e && !b ? e : sub || "Waiting")}</span></div>${b ? `<div class="spin" style="flex:none"></div>` : e ? `<em>Try again</em>` : sub ? `<em>Ready</em>${ic("chev", 20)}` : ""}</button>`;
}
function answers(j) {
  const i = info(j), a = [];
  a.push(["Do you need a visa?", V.visaAnswer(i.cc, cfg, i.listed)]);
  if (cfg.start.trim()) a.push(["When can you start?", cfg.start.trim()]);
  a.push(["Salary", V.payAnswer(i.pay, i.cc, cfg, i.listed || i.words.v === "yes")]);
  for (const x of cfg.qa) if (x.a) a.push([x.q, x.a]);
  return a;
}
const ansRow = ([q, a]) => `<button class="li top" data-a="copyText" data-v="${esc(a)}" aria-label="Copy the answer to: ${esc(q)}"><div><b>${esc(q)}</b><span>${esc(a)}</span></div>${ic("copy", 21, 2, "g")}</button>`;
PAGES.apply = (j) => {
  if (!j.desc) return { title: "Your application", sub: `${esc(j.title)}, ${esc(j.co)}`, body: noText(j) };
  const D = docs(j), cv = D[cvKey()], s = scoreJob(j), t = tracked[j.id] || {}, sent = t.st && t.st !== "saved", i = info(j);
  const cvSub = cv ? (() => { const n = nowScore(j, cv).score, b = s && s.score; return n === null ? "Tailored to this job" : b === null || b === undefined || b === n ? `${n}% match` : `${b}% before, ${n}% now`; })() : "";
  const lSub = D.letter ? (() => { const x = J.writingCheck(itemsOf(D.letter.blocks), resumeFor(j).text).length; return `${bodyWords(D.letter)} words, ${x ? n1(x, "thing") + " to check" : "reads like you"}`; })() : "";
  const own = !cfg.gem, qa = D.answers || [], qb = ui.busy["ans" + j.id], qe = ui.err["ans" + j.id];
  return { title: "Your application", sub: `${esc(j.title)}, ${esc(j.co)}`,
    body: (needsVisa() && i.words.v === "no" ? `<div class="note">${i.words.must ? "The posting wants an existing work permit" : "The posting says they don't sponsor visas"}, so your chances are low here.</div>` : needsVisa() && i.chk && i.chk.s === "below" ? `<div class="note">Their pay ends under the visa minimum. Ask whether they can go to ${V.money(i.chk.need, V.RULES[i.cc].cur)} a ${V.RULES[i.cc].per} before you spend time on this.</div>` : "") +
      `<div class="box">${stepRow(j, "cv", "Resume", "cv", cvSub)}${stepRow(j, "letter", "Letter", "letter", lSub)}${stepRow(j, "msg", "Message to the recruiter", "msg", D.msg ? "Short note for LinkedIn or email" : "")}${sent ? `<button class="li" data-a="to" data-v="prep"><div><b>Interview prep</b><span>Likely questions and what to say</span></div>${ic("chev", 20)}</button>` : ""}</div>` +
      (own ? `<div class="note ok">These use your own words, reordered for this job. With a free Google Gemini key, JobRadar rewrites them for each job.<br><button class="btn" data-a="page" data-v="ai">Add a key</button></div>` : "") +
      `<h3>Answers for the form</h3><div class="box" style="margin-top:0">${answers(j).map(ansRow).join("")}${qa.map((x) => ansRow([x.q, x.a])).join("")}</div>` +
      (cfg.gem ? `<div class="sf" style="margin-top:10px"><input type="text" id="aq" placeholder="Paste another question" aria-label="Another question from the form"><button class="btn sq" data-a="answer" aria-label="Draft an answer"${qb ? " disabled" : ""}>${qb ? `<div class="spin"></div>` : ic("plus")}</button></div>${qe ? `<p class="sm r" style="margin-top:6px">${esc(qe)}</p>` : ""}` : "") +
      `<button class="btn t" data-a="page" data-v="answers">Change these answers</button>`,
    foot: sent ? `<button class="btn" data-a="status">${esc(statusLine(t))}</button>` : j.url ? `<a class="btn p" href="${esc(j.url)}" target="_blank" rel="noopener noreferrer" data-a="went">Open posting and apply${ic("ext", 20)}</a>` : `<button class="btn p" data-a="applied">I applied</button>` };
};
const again = (k) => `<button class="ib" data-a="redo" data-v="${k}" aria-label="Write it again">${ic("redo", 23)}</button>`;
const files = (k) => `<button class="btn p" data-a="word" data-v="${k}">Word</button><button class="btn" data-a="pdf" data-v="${k}">PDF</button><button class="btn" data-a="copyDoc" data-v="${k}">Copy</button>`;
/* shows how long a wait has lasted */
let waitFrom = 0; setInterval(() => { const e = $("#secs"); if (!e) { waitFrom = 0; return; } waitFrom = waitFrom || Date.now(); const n = Math.round((Date.now() - waitFrom) / 1000); if (n > 2) e.textContent = `${n} seconds`; }, 1000);
const waiting = (t) => `<div class="wait"><div class="spin"></div><div><p id="step">${esc(t)}</p><p class="mut sm" id="secs"></p></div></div>`, failed = (e, k) => `<div class="note">${esc(e)}<br><button class="btn" data-a="retry" data-v="${k}">Try again</button></div>`;
PAGES.cv = (j) => {
  const r = resumeFor(j), key = cvKey(), d = docs(j)[key], b = ui.busy[key + j.id], e = ui.err[key + j.id], tg = cfg.gem ? `<div style="margin-top:14px">${seg("mode", [["ai", "AI rewrite"], ["own", "My own words"]], cfg.mode)}</div>` : "";
  if (b) return { title: "Resume", sub: esc(j.co), body: tg + waiting(b === 1 ? "Working on it" : b) }; if (e) return { title: "Resume", sub: esc(j.co), body: tg + failed(e, "cv") };
  if (!d) { setTimeout(() => makeCv(j, r), 0); return { title: "Resume", sub: esc(j.co), body: tg + waiting("Working on it") }; }
  const s = nowScore(j, d), was = (scoreJob(j) || {}).score;
  return { title: "Resume", sub: s.score === null ? "Tailored to this job" : was === null || was === undefined || was === s.score ? `${s.score}% match` : `${was}% before, ${s.score}% now`, bar: again("cv"),
    body: tg + (s.score !== null && s.miss.length ? `<p style="margin-top:14px">Still missing: ${esc(s.miss.slice(0, 5).join(", "))}. <button class="btn t in" data-a="to" data-v="match">I have some of these</button></p>` : "") +
      (d.stamp && d.stamp !== stamp(r) ? `<div class="note">Your resume or skills changed since this was made.<br><button class="btn" data-a="redo" data-v="cv">Make it again</button></div>` : "") + ((d.notes || []).length ? `<div class="note">${d.notes.map(esc).join("<br>")}</div>` : "") +
      `<p class="mut sm" style="margin:14px 0 8px">Tap the page to edit it.</p><div class="paper" contenteditable="true" spellcheck="true" data-doc="${key}">${J.blocksHtml(d.blocks)}</div><div id="chk"></div>`,
    foot: files("cv"), after: () => cvStats(j, d, r) };
};
PAGES.letter = (j) => {
  const d = docs(j).letter, b = ui.busy["letter" + j.id], e = ui.err["letter" + j.id];
  if (b || !d) { if (!b && !e) setTimeout(() => makeLetter(j, resumeFor(j)), 0); return { title: "Letter", sub: esc(j.co), body: e && !b ? failed(e, "letter") : waiting("Writing your letter") }; }
  return { title: "Letter", sub: `${bodyWords(d)} words`, bar: again("letter"), body: `<p class="mut sm" style="margin:14px 0 8px">Tap the page to edit it.</p><div class="paper" contenteditable="true" spellcheck="true" data-doc="letter">${J.blocksHtml(d.blocks)}</div><div id="chk"></div>`, foot: files("letter"), after: () => letterStats(j, d, resumeFor(j)) };
};
/* message texts: edited ones win, otherwise they follow your settings and the application date */
function msgOf(j) {
  const m = docs(j).msg || {}, i = info(j), t = tracked[j.id] || {}, s = scoreJob(j), have = ((s && s.have) || []).filter((x) => J.skillsIn(x).length);
  const base = V.messages(j, resumeFor(j).text, i.cc, cfg, i.listed, have, t.applied); return { note: m.note || base.note, mail: m.mail || base.mail, follow: m.follow || base.follow };
}
PAGES.msg = (j) => {
  const b = ui.busy["msg" + j.id], e = ui.err["msg" + j.id], k = ui.msg, m = msgOf(j), subj = k === "follow" ? `My application for ${j.title}` : `${j.title} at ${j.co}`;
  return { title: "Message to the recruiter", sub: esc(j.co), bar: cfg.gem && k !== "follow" ? again("msg") : "",
    body: `<div style="margin-top:14px">${seg("msgTab", [["note", "Short note"], ["mail", "Email"], ["follow", "Follow-up"]], k)}</div>` + (b ? waiting("Writing your message") : `${e ? `<div class="note">${esc(e)}</div>` : ""}<textarea id="mt" rows="${k === "note" ? 6 : 13}" style="margin-top:12px" aria-label="Message">${esc(m[k])}</textarea><p class="mut sm" id="mc" style="margin-top:8px"></p>`),
    foot: b ? "" : `<button class="btn p" data-a="copyMsg">Copy</button>${k === "note" ? "" : `<a class="btn" id="ml" data-s="${esc(subj)}" href="#">Open in Mail</a>`}`,
    after: () => { const x = $("#mt"); if (!x) return; const n = () => { $("#mc").textContent = k === "note" ? `${x.value.length} of 200 characters, the limit for a LinkedIn invitation` : "Add the recruiter's name if you know it. That gets more replies."; $("#mc").className = "sm " + (k === "note" && x.value.length > 200 ? "r" : "mut"); const l = $("#ml"); if (l) l.href = `mailto:?subject=${encodeURIComponent(l.dataset.s)}&body=${encodeURIComponent(x.value)}`; }; n();
      x.addEventListener("input", () => { n(); const t = track(j); t.docs.msg = { ...(t.docs.msg || {}), [k]: x.value }; saveTracked(); }); } };
};
PAGES.prep = (j) => {
  const d = docs(j).prep, b = ui.busy["prep" + j.id], e = ui.err["prep" + j.id];
  if (!cfg.gem) return { title: "Interview prep", sub: esc(j.co), body: `<div class="note ok">Likely questions for this role, with what to say from your own experience. This needs a free Google Gemini key.<br><button class="btn" data-a="page" data-v="ai">Add a key</button></div>` };
  return { title: "Interview prep", sub: `${esc(j.title)}, ${esc(j.co)}`, bar: d && !b ? again("prep") : "",
    body: b ? waiting("Reading the job and your resume") : (e ? failed(e, "prep") : "") + (d ? `<h3>Likely questions</h3>${d.questions.map((q) => `<details class="box" style="margin-top:8px;padding:2px 14px"><summary>${esc(q.q)}</summary><p style="padding-bottom:12px">${esc(q.use)}</p></details>`).join("")}<h3>Ask them</h3><ul style="padding-left:20px">${d.ask.map((x) => `<li style="margin-bottom:6px">${esc(x)}</li>`).join("")}</ul>` : e ? "" : `<button class="btn p full" style="margin-top:18px" data-a="retry" data-v="prep">Prepare me for the interview</button>`) };
};

function cvStats(j, d, r) {
  const own = J.ownWords(itemsOf(d.blocks).map((x) => x.text).join(" "), r.text), iss = J.writingCheck(itemsOf(d.blocks), r.text), nc = J.newClaims(itemsOf(d.blocks).map((x) => x.text).join("\n"), r.text, cfg.facts);
  if (nc.length) iss.unshift({ id: "all", type: "claim", t: `Mentions ${J.joinList(nc)}, which your resume doesn't say in those words. Keep it only if it's true` });
  drawCheck(iss, own, nWords(J.blocksText(d.blocks)), d, "your own resume");
}
const letterStats = (j, d, r) => { const it = itemsOf(d.blocks); drawCheck(J.writingCheck(it, r.text), J.ownWords(it.map((x) => x.text).join(" "), r.text + " " + j.title + " " + (j.desc || "")), 0, d, "your resume and the posting"); };
function drawCheck(iss, own, w, d, src) {
  const e = $("#chk"); if (!e) return;
  const row = (ok, t) => `<li>${ic(ok ? "ok" : "ask", 18, 2, ok ? "g" : "w")}${t}</li>`, by = new Map(d.blocks.filter((b) => b.id).map((b) => [b.id, b.x]));
  e.innerHTML = `<h3>Does it read like you?</h3><ul class="ck box in" style="margin-top:0">${row(own >= 60, `${own}% of the wording comes from ${src}`)}${iss.length ? iss.map((i) => row(false, esc(i.t) + (by.get(i.id) ? `<br><span class="mut sm">${esc(by.get(i.id).slice(0, 70))}${by.get(i.id).length > 70 ? "..." : ""}</span>` : ""))).join("") : row(true, "No stock phrases or machine-like patterns found")}${w > 1000 ? row(false, `${w} words is long. Aim for two pages at most`) : ""}</ul><p class="mut sm" style="margin-top:8px">AI detectors are unreliable and can flag anyone's writing, so nobody can promise a pass. Changing a few lines yourself helps more than anything else.</p>`;
}
async function makeCv(j, r) {
  const mode = cfg.gem ? cfg.mode : "own", key = "cv" + mode, k = key + j.id; if (ui.busy[k]) return; delete ui.err[k];
  const say = (t) => { ui.busy[k] = t; if (cvKey() !== key) return; const s = top() && top().id === j.id && top().p === "cv" && $("#step"); if (s) s.textContent = t; else repaint(j, "cv", "apply"); };
  const st = stamp(r); ui.busy[k] = 1;
  try {
    if (mode === "own") track(j).docs[key] = { blocks: J.tailorOwn(r.text, j, cfg.facts.filter((f) => J.jobTerms(j).some((t) => t.term === f))), rid: r.id, stamp: st, notes: [] };
    else {
      const P = J.parseResume(r.text), ex = cfg.facts, terms = J.jobTerms(j).filter((t) => J.hasTerm(r.text + "\n" + ex.join("\n"), t.term)).map((t) => t.term), req = J.AI.resume(P, j, ex, terms);
      say("Rewriting it for this job"); let o = J.tidyAI(await gemini(req), P);
      const c = J.checkAI(o, r.text, ex);
      if (c.lost.length || c.hard.some((h) => h.k && h.k !== "summary")) {          // a job is wrong or missing: only then all of it again
        say("Putting your jobs right"); try { const o2 = J.tidyAI(await gemini({ prompt: req.prompt + "\n\nAn earlier attempt had these mistakes. Avoid them:\n" + c.prob.slice(0, 12).map((x) => "- " + x).join("\n"), schema: req.schema }), P), c2 = J.checkAI(o2, r.text, ex); if (c2.hard.length + c2.lost.length < c.hard.length + c.lost.length) o = o2; } catch {}
      }
      const weak = J.weakLines(o, r.text, ex); if (weak.length) { say(`Correcting ${n1(weak.length, "line")}`); try { o = J.applyFixes(o, (await gemini(J.AI.fixLines(weak))).lines, r.text, ex); } catch {} }
      track(j).docs[key] = { ...J.assembleAI(o, r.text, ex), rid: r.id, stamp: st };
    }
    saveTracked();
  } catch (e) { ui.err[k] = e.message || "Something went wrong"; }
  delete ui.busy[k]; if (cvKey() === key) repaint(j, "cv", "apply");
}
async function makeLetter(j, r) {
  const k = "letter" + j.id; if (ui.busy[k]) return; delete ui.err[k]; ui.busy[k] = "Writing it"; repaint(j, "letter", "apply");
  try {
    let bl; const P = J.parseResume(r.text);
    if (cfg.gem) {
      const dc = docs(j).cvai, req = J.AI.letter(P, j, cfg.facts, dc && J.blocksText(dc.blocks.filter((b) => b.t !== "h1" && b.t !== "contact")));
      let o = await gemini(req); const bad = (x) => (x.paragraphs || []).flatMap((t, i) => { const v = J.invented(t, r.text + "\n" + j.title + "\n" + j.desc, cfg.facts); return v.length ? [`Paragraph ${i + 1} mentions ${J.joinList(v)}, which is not in the resume or posting. Remove it.`] : []; });
      const its = (x) => (x.paragraphs || []).map((text, i) => ({ id: "s" + i, text })), pr = [...bad(o), ...J.writingCheck(its(o), r.text).map((x) => x.t)];
      if (pr.length) try { const o2 = await gemini({ prompt: J.AI.repair(o, pr).replace("rewritten resume", "cover letter"), schema: req.schema }); if (bad(o2).length <= bad(o).length && (o2.paragraphs || []).length) o = o2; } catch {}
      const left = bad(o); if (!(o.paragraphs || []).length) throw new Error("Gemini sent an empty letter. Try again."); bl = J.letterBlocks(P, j, o.paragraphs); if (left.length) toast("Check the letter: it may mention something not on your resume");
    } else bl = J.letterOwn(r.text, j);
    track(j).docs.letter = { blocks: bl, rid: r.id }; saveTracked();
  } catch (e) { ui.err[k] = e.message; }
  delete ui.busy[k]; repaint(j, "letter", "apply");
}
async function makeMsg(j, r) {
  const k = "msg" + j.id; if (ui.busy[k]) return; delete ui.err[k]; ui.busy[k] = "Writing it"; repaint(j, "msg", "apply"); let m = {};
  if (cfg.gem) try {
    const i = info(j), P = J.parseResume(r.text), visa = needsVisa() ? { NL: "I need visa sponsorship to work in the Netherlands", UK: "I need Skilled Worker sponsorship", DE: "I need an EU Blue Card" }[i.cc] + (i.listed && i.cc !== "DE" ? `, and ${j.co} is on the official sponsor list` : "") : "";
    const o = await gemini(J.AI.message(P, j, visa)), fine = (x) => x && !J.invented(x, r.text + "\n" + j.title + "\n" + j.desc + "\n" + visa, cfg.facts).length, note = J.plainPunct(o.note), mail = String(o.mail || "").split(/\n+/).map(J.plainPunct).filter(Boolean).join("\n\n");
    if (fine(note) && note.length <= 200) m.note = note; if (fine(mail)) m.mail = `Hi,\n\n${mail}\n\nKind regards,\n${P.name}`.trim();
  } catch (e) { if (docs(j).msg) ui.err[k] = e.message; }
  track(j).docs.msg = m; saveTracked(); delete ui.busy[k]; repaint(j, "msg", "apply");
}
async function makePrep(j) {
  const k = "prep" + j.id; if (ui.busy[k]) return; delete ui.err[k]; ui.busy[k] = 1; repaint(j, "prep");
  try { const o = await gemini(J.AI.prep(J.parseResume(resumeFor(j).text), j)); track(j).docs.prep = { questions: (o.questions || []).map((q) => ({ q: J.plainPunct(q.q), use: J.plainPunct(q.use) })), ask: (o.ask || []).map(J.plainPunct) }; saveTracked(); } catch (e) { ui.err[k] = e.message; }
  delete ui.busy[k]; repaint(j, "prep");
}

/* ───────── Gemini ───────── */
let models = null, asking = null, badModels = {}; const plain = new Set();
const GEM = "https://generativelanguage.googleapis.com/v1beta/";
async function gem(path, key, body) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), body ? 60000 : 15000); let r, d;
  try { r = await fetch(GEM + path, { method: body ? "POST" : "GET", headers: { "x-goog-api-key": key, ...(body ? { "Content-Type": "application/json" } : {}) }, body: body && JSON.stringify(body), signal: c.signal, credentials: "omit" }); d = await r.json().catch((e) => { if (c.signal.aborted) throw e; return {}; }); }
  catch { throw Object.assign(new Error(c.signal.aborted ? "Gemini took too long. Try again." : "Could not reach Gemini. Check your connection."), { code: 0 }); } finally { clearTimeout(t); }
  if (!r.ok) { const m = (d.error || {}).message || ""; throw Object.assign(new Error(/API key/i.test(m) || r.status === 401 || r.status === 403 ? "Google did not accept the Gemini key. Check it under You." : r.status === 429 ? "Gemini's free limit is used up for now. Wait a minute and try again, or use My own words." : `Gemini had a problem (${r.status}). Try again.`), { code: r.status, key: /API key/i.test(m) }); }
  return d;
}
async function gemini({ prompt, schema }) {
  if (!navigator.onLine) throw new Error("You're offline. The rewrite needs a connection.");
  if (!models) { asking = asking || gem("models?pageSize=1000", cfg.gem).then((d) => (models = J.pickModels(d.models))).finally(() => { asking = null; }); await asking; }
  const now = Date.now(); let last;
  const list = models.filter((m) => !(badModels[m] > now));
  for (const m of list.length ? list : models) {
    for (let i = 0; i < 2; i++) {
      if (last && Date.now() - now > 90000) throw last;
      const bare = plain.has(m);
      try {
        const d = await gem(`models/${m}:generateContent`, cfg.gem, { contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", responseSchema: schema, ...(bare ? {} : { thinkingConfig: J.thinking(m) }) } });
        const c = (d.candidates || [])[0], t = ((c && c.content && c.content.parts) || []).filter((x) => !x.thought).map((x) => x.text || "").join("");
        try { return JSON.parse(t.replace(/^```(?:json)?|```$/g, "").trim()); } catch { last = new Error("Gemini sent an unreadable answer. Try again."); continue; }
      } catch (e) { last = e; if (e.key || e.code === 401 || e.code === 403) throw e; if (e.code === 400 && !bare) { plain.add(m); continue; } badModels[m] = now + (e.code === 404 ? DAY : 6e4); break; }
    }
  }
  throw last;
}
/* ───────── editing and export ───────── */
function readPaper(el) {
  const bl = [], T = { H1: "h1", H2: "h2", H3: "h3", LI: "li" };
  const add = (n, t) => { const x = (n.innerText || n.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim(); if (x) bl.push({ t, x, ...(n.dataset && n.dataset.b ? { id: n.dataset.b } : {}) }); };
  for (const n of el.childNodes) {
    if (n.nodeType === 3) { if (n.textContent.trim()) bl.push({ t: "p", x: n.textContent.trim() }); }
    else if (n.nodeName === "UL" || n.nodeName === "OL") $$("li", n).forEach((l) => add(l, "li"));
    else if (n.nodeType === 1) add(n, T[n.nodeName] || (["headline", "contact", "meta"].includes(n.className) ? n.className : "p"));
  }
  let i = 0; const ids = new Set(); for (const b of bl) if (b.t === "li") { if (!b.id || ids.has(b.id)) b.id = "x" + i++; ids.add(b.id); if (!/^b/.test(b.id)) b.id = "b" + b.id; }
  return bl;
}
function flushEdit() {
  const e = $(".paper[data-doc]"), j = cur(); if (!e || !j || !e.dataset.dirty) return; delete e.dataset.dirty;
  const d = docs(j)[e.dataset.doc]; if (!d) return; d.blocks = readPaper(e); d.edited = true; saveTracked();
  const r = resumeFor(j); if (e.dataset.doc === "letter") letterStats(j, d, r); else cvStats(j, d, r);
}
const fname = (j, k) => { const n = J.parseResume((resumeFor(j) || { text: "" }).text).name || "My"; return `${n} ${k === "letter" ? "Cover letter" : "CV"} ${j.co}`.replace(/[^\p{L}\p{N} ._-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 90); };
async function give(blob, name) {
  const f = new File([blob], name, { type: blob.type });
  if (matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
const docOf = (k) => { flushEdit(); return docs(cur())[k === "letter" ? "letter" : cvKey()]; };
async function copy(t) { try { await navigator.clipboard.writeText(t); toast("Copied"); } catch { toast("Copy was blocked. Select the text instead."); } }

/* ───────── Applications ───────── */
const monday = () => midnight((new Date().getDay() + 6) % 7);
const co = (t) => esc(t.job.co);
/* what to do today, most pressing first */
function tasks() {
  const now = Date.now(), o = [];
  for (const t of Object.values(tracked)) {
    const j = t.job, made = Object.keys(t.docs || {}).some((k) => /^cv/.test(k)), soon = j.deadline && j.deadline > now ? j.deadline : 0;
    if (t.st === "interview") { if (t.meet && t.meet > now - DAY / 2 && t.meet - now < 8 * DAY) o.push([t.meet - 30 * DAY, t, `Prepare for ${co(t)}`, `Interview on ${day(t.meet)}`, "Prepare", "prep"]); }
    else if (t.st === "applied") { if (t.follow && t.follow < now) o.push([now - 1, t, `Follow up with ${co(t)}`, `Applied ${ago(t.applied)}`, "Write it", "follow"]); }
    else if (t.st === "saved" && !j.closed && !(j.deadline && j.deadline < now)) {
      if (made || t.opened) o.push([soon ? soon - 9 * DAY : now + 1, t, `Finish ${co(t)}`, soon ? `Closes ${day(soon)}` : esc(j.title), "Finish", "apply"]);
      else if ((soon && soon - now < 10 * DAY) || now - t.at > 20 * HOUR) o.push([soon ? soon - 5 * DAY : now + 2, t, `Apply to ${co(t)}`, soon ? `Closes ${day(soon)}` : `Saved ${ago(t.at)}`, "Start", "apply"]);
    }
  }
  return o.sort((a, b) => a[0] - b[0]);
}
const due = () => tasks().length;
function drawApps() {
  if (tab !== "apps") return;
  const l = Object.values(tracked), T = tasks(), sent = l.filter((t) => t.applied && t.applied >= monday()).length, goal = Math.max(1, +cfg.goal || 10), open = l.filter((t) => ["applied", "interview", "offer"].includes(t.st)), saved = l.filter((t) => t.st === "saved"), past = l.filter((t) => t.st === "rejected");
  const rank = (t) => ({ offer: 0, interview: 1, applied: 2 }[t.st]), row = (t) => { const j = t.job, g = t.st === "interview" || t.st === "offer"; return `<button class="job${(top() || {}).id === j.id ? " sel" : ""}" data-a="open" data-id="${esc(j.id)}"><div><div class="t">${esc(j.title)}</div><div class="c">${esc(j.co)}</div></div><div class="end${g ? " g" : ""}">${t.st === "saved" ? (j.closed ? `<span class="r">Closed</span>` : j.deadline ? `Closes<br>${day(j.deadline)}` : "Saved") : t.st === "rejected" ? "Rejected" : t.st === "applied" ? `Applied<br>${t.applied >= midnight(1) ? (t.applied >= midnight() ? "today" : "yesterday") : day(t.applied)}` : `${ST[t.st]}${t.meet && t.st === "interview" ? `<br>${day(t.meet)}` : ""}`}</div></button>`; };
  const n = ui.allTasks ? T.length : 4;
  $("#view").innerHTML = `<div class="hd" style="padding-bottom:0"><div><h1 style="font-size:26px">Applications</h1></div></div>` +
    (T.length ? `<div class="sec" style="padding-top:12px">Do today</div>${T.slice(0, n).map(([, t, a, b, btn, to]) => `<div class="job mid"><div><div class="t">${a}</div><div class="c">${b}</div></div><button class="btn s" data-a="task" data-id="${esc(t.job.id)}" data-v="${to}">${btn}</button></div>`).join("")}${T.length > n ? `<div class="pad"><button class="btn t" data-a="allTasks">Show ${T.length - n} more</button></div>` : ""}` : "") +
    `<button class="week" data-a="goal"><span><b>This week</b><span class="mut">${sent} of ${goal} sent</span></span><div class="meter"><i style="width:${Math.min(100, Math.round((100 * sent) / goal))}%"></i></div></button>` +
    (open.length ? `<div class="sec">In progress</div>${open.sort((a, b) => rank(a) - rank(b) || b.applied - a.applied).map(row).join("")}` : "") + (saved.length ? `<div class="sec">Saved</div>${saved.sort((a, b) => (a.job.closed ? 1 : 0) - (b.job.closed ? 1 : 0) || b.at - a.at).map(row).join("")}` : "") +
    (past.length ? `<details class="pad"><summary>${n1(past.length, "rejection")}</summary></details><div id="past" hidden>${past.map(row).join("")}</div>` : "") +
    (l.length ? "" : `<div class="emp"><h3>Nothing here yet</h3><p>Save a job or make an application and it shows up here, with what to do next.</p></div>`) + `<div class="pad"><button class="btn o full" style="margin-top:18px" data-a="paste">${ic("plus", 20)}Add a job yourself</button></div>`;
  const dt = $("#view details"); if (dt) dt.addEventListener("toggle", () => { $("#past").hidden = !dt.open; });
}
const calDate = (t) => (t.st === "applied" ? t.follow : t.st === "interview" ? t.meet : 0);
function statusSheet() {
  const j = cur(), t = tracked[j.id]; if (!t) return;
  sheet("Status", `<label class="f" for="st">Where it stands</label><select class="box" id="st" data-t="st">${opts(Object.entries(ST), t.st)}</select>
  ${t.st === "interview" ? `<label class="f" for="me">Interview on</label><input type="date" id="me" data-t="meet" value="${t.meet ? iso(t.meet) : ""}">` : ""}
  ${t.applied ? `<label class="f" for="ad">Applied on</label><input type="date" id="ad" data-t="applied" value="${iso(t.applied)}">` : ""}${t.st === "applied" ? `<label class="f" for="fo">Follow up on</label><input type="date" id="fo" data-t="follow" value="${t.follow ? iso(t.follow) : ""}">` : ""}
  <label class="f" for="no">Notes</label><textarea id="no" data-t="notes" rows="3" placeholder="Contact person, salary, next step">${esc(t.notes || "")}</textarea>
  <div class="row s"><button class="btn" id="cal" data-a="ics"${calDate(t) ? "" : " hidden"}>Add to calendar</button><button class="btn o bad" data-a="untrack">Remove</button></div>`, `<button class="btn p" data-a="closeSheet">Done</button>`);
}
/* back from the posting: was it sent? */
let went = "";
function askSent(id) {
  const t = tracked[id]; if (!t || t.st !== "saved" || sheetOn) return; went = ""; t.asked = Date.now(); saveTracked();
  sheet("Did you apply?", `<p class="sub" style="margin-top:0">${esc(t.job.title)}, ${esc(t.job.co)}</p>`, `<button class="btn" data-a="notYet">Not yet</button><button class="btn p" data-a="sent" data-id="${esc(id)}">Yes, I applied</button>`);
}

/* ───────── You ───────── */
const AGES = [["a30", "30 or older"], ["u30", "Under 30"], ["grad", "Recent graduate"]], NEED = [["new", "I need a new permit"], ["move", "I have one and need a new sponsor"], ["no", "I don't need sponsorship"]];
const alertsOn = () => !!(phone && built && built.alert && built.alert.id === phone.id), alertsOld = () => alertsOn() && phone.find && JSON.stringify(phone.find) !== JSON.stringify(finds());
function drawYou() {
  if (tab !== "you") return; const p = (top() || {}).p, rs = resumes.filter((r) => r.text.trim());
  const row = (k, t, d, warn) => `<button class="job mid${p === k ? " sel" : ""}" data-a="page" data-v="${k}"><div><div class="t">${t}</div><div class="c${warn ? " w" : ""}">${esc(d)}</div></div>${ic("chev", 20)}</button>`;
  $("#view").innerHTML = `<div class="hd" style="padding-bottom:6px"><div><h1 style="font-size:26px">You</h1></div></div>` +
    row("resumes", "Resume", rs.length ? rs.map((r) => r.name).join(", ") : "Add one to match and tailor", !rs.length) + row("visa", "Visa", needsVisa() ? `${cfg.need === "move" ? "New sponsor" : "New permit"}, ${AGES.find((a) => a[0] === cfg.age)[1].toLowerCase()}` : "No sponsorship needed") + row("answers", "Form answers", `Start date, salary${cfg.qa.length ? `, ${cfg.qa.length} more` : ""}`) +
    row("alerts", "Alerts", alertsOld() ? "Your search changed, update them" : alertsOn() ? "On, checked every two hours" : phone ? "One step left" : "Off", (phone && !alertsOn()) || alertsOld()) + row("ai", "AI rewriting", cfg.gem ? "On, with your Gemini key" : "Off, needs a free key") + row("employers", "Employers", `${n1(B.list.length, "page")} read${cfg.custom.length ? `, ${cfg.custom.length} added by you` : ""}`) + row("data", "Backup and data", "Everything stays on this device") +
    `<div class="pad"><h3>Theme</h3>${seg("theme", [["auto", "Auto"], ["light", "Light"], ["dark", "Dark"], ["black", "Black"]], cfg.theme)}</div>`;
}
let edT;
PAGES.resumes = () => {
  if (!resumes.length) resumes.push({ id: "r" + Date.now().toString(36), name: "My resume", text: "" });
  const r = resumes.find((x) => x.id === cfg.active) || resumes[0]; cfg.active = r.id;
  return { title: "Resume", sub: "Keep one for each kind of work. The best fit is picked for each job.",
    body: `<div class="row" style="margin-top:16px">${resumes.map((x) => `<button class="chip" data-a="rsel" data-v="${x.id}" aria-pressed="${x.id === r.id}">${esc(x.name)}</button>`).join("")}<button class="chip" data-a="radd">${ic("plus", 18)}Add</button></div>
    <div class="row" style="margin-top:12px"><label class="btn${r.text ? "" : " p"}" style="cursor:pointer">Import PDF or Word<input type="file" id="file" accept=".pdf,.docx,.txt,.md" hidden></label><button class="btn o" style="flex:none" data-a="rname">Rename</button>${resumes.length > 1 ? `<button class="btn o bad" style="flex:none" data-a="rdel">Delete</button>` : ""}</div>
    <a class="li box" style="margin-top:12px" href="resume/?id=${encodeURIComponent(r.id)}"><div><b>${r.text ? "Improve it" : "Build it"} step by step</b><span>Keywords for your role, help with every line, and a test of the finished file</span></div>${ic("chev", 20)}</a>
    <label class="f" for="rt">Or paste it here</label><textarea id="rt" rows="16" spellcheck="false" placeholder="Your name&#10;Job title&#10;Email, phone, city&#10;&#10;Summary&#10;...&#10;&#10;Experience&#10;Job title, Company&#10;2022 - 2024&#10;- What you did&#10;&#10;Skills&#10;Figma, SQL&#10;&#10;Education&#10;...">${esc(r.text)}</textarea><div id="rc"></div>
    <h3>Skills you confirmed</h3><p class="mut sm">Used when a job asks for them, even if they're not on your resume.</p><div class="chips" style="margin:10px 0">${cfg.facts.map((f) => `<button class="chip" data-a="fact" data-v="${esc(f)}" aria-label="Remove ${esc(f)}">${esc(f)}${ic("x", 16)}</button>`).join("")}</div><form class="sf" id="ff"><input type="text" id="fi" placeholder="Add a skill" maxlength="40" aria-label="Add a skill"><button class="btn sq" aria-label="Add">${ic("plus")}</button></form>`,
    after: () => {
      const keep = () => { ver++; scores.clear(); saveResumes(); };
      $("#rt").addEventListener("input", (e) => { r.text = e.target.value; clearTimeout(edT); edT = setTimeout(() => { keep(); check(r); }, 400); }); $("#rt").addEventListener("blur", () => { clearTimeout(edT); keep(); redraw(); });
      $("#file").addEventListener("change", (e) => e.target.files[0] && importFile(e.target.files[0], r));
      $("#ff").addEventListener("submit", (e) => { e.preventDefault(); const v = $("#fi").value.trim(); if (v && !cfg.facts.some((f) => J.norm(f) === J.norm(v))) setFacts([...cfg.facts, v]); drawPage(); });
      check(r);
    } };
};
function check(r) { const e = $("#rc"); if (!e) return; if (!r.text.trim()) { e.innerHTML = ""; return; } const c = J.resumeCheck(r.text), row = (ok, t) => `<li>${ic(ok ? "ok" : "ask", 18, 2, ok ? "g" : "w")}${t}</li>`; e.innerHTML = `<h3>Can a hiring system read it?</h3><ul class="ck box in" style="margin-top:0">${c.items.map((i) => row(i.ok, esc(i.t) + (i.ok ? "" : / section$/.test(i.t) ? ": not found. Put the heading on its own line" : /address|number$/.test(i.t) && !/bullets/.test(i.t) ? ": not found" : ""))).join("")}${row(c.roles, `${n1(c.roles, "job")} and ${n1(c.bullets, "bullet")} found`)}</ul>`; }
async function importFile(f, r) {
  toast("Reading " + f.name);
  try {
    let t = ""; const buf = await f.arrayBuffer();
    if (/\.docx$/i.test(f.name)) t = await J.readDocx(buf);
    else if (/\.pdf$/i.test(f.name)) {
      const L = await import("./lib/pdf.min.mjs"); L.GlobalWorkerOptions.workerSrc = "./lib/pdf.worker.min.mjs";
      const d = await L.getDocument({ data: buf, isEvalSupported: false }).promise;
      for (let i = 1; i <= d.numPages; i++) { let y = null, x = 0; for (const it of (await (await d.getPage(i)).getTextContent()).items) { if (it.str === undefined) continue; const ny = it.transform[5]; if (y !== null && Math.abs(ny - y) > 3 && !t.endsWith("\n")) t += Math.abs(ny - y) > it.height * 2.2 && it.height ? "\n\n" : "\n"; else if (y !== null && it.transform[4] - x > 1.5 && !/\s$/.test(t) && it.str.trim()) t += " "; t += it.str; if (it.str.trim()) { y = ny; x = it.transform[4] + it.width; } } t += "\n"; }
      t = J.tidyImport(t);
    } else t = new TextDecoder().decode(buf);
    if (t.replace(/\s/g, "").length < 80) throw new Error("No text found. If it's a scan, copy the text in by hand.");
    if (r.text.trim() && !confirm("Replace the text of “" + r.name + "”?")) return;
    r.text = t.trim(); if (r.name === "My resume") r.name = f.name.replace(/\.\w+$/, "").slice(0, 30); ver++; scores.clear(); await saveResumes(); if (top() && top().p === "resumes") drawPage(); redraw(); toast("Imported. Give it a quick read.");
  } catch (e) { toast(e.message || "Could not read that file"); }
}
function setFacts(f) { cfg.facts = f; ver++; scores.clear(); saveCfg(); }

PAGES.visa = () => {
  const R = V.RULES, l = (cc) => `${V.money(R[cc][cfg.age], R[cc].cur)}`, d = (cc) => (lists[cc] && lists[cc].date ? day(Date.parse(lists[cc].date)) + " " + lists[cc].date.slice(0, 4) : "not loaded");
  return { title: "Visa", sub: "Used to pick jobs, check pay and fill in forms. It stays on this device.",
    body: `<p class="lab">What do you need?</p><div class="box" style="margin-top:0">${NEED.map(([k, n]) => `<button class="li" data-a="need" data-v="${k}" aria-pressed="${cfg.need === k}"><div><b>${n}</b></div>${cfg.need === k ? ic("ok", 21, 2.4, "g") : ""}</button>`).join("")}</div>
    ${needsVisa() ? `<p class="lab">Your age when you apply for the visa</p>${seg("age", AGES, cfg.age)}
    <h3>What the job has to pay</h3><div class="box" style="margin-top:0"><div class="li"><div><b>Netherlands: ${l("NL")} a month</b><span>Gross, before holiday pay, from 1 January 2027. At an employer who isn't on the official list you need a Blue Card, from ${V.money(R.NL.blue)}.${out(R.NL.src, "IND")}</span></div></div><div class="li"><div><b>UK: ${l("UK")} a year</b><span>Or the going rate for the occupation, if that is higher.${out(R.UK.src, "GOV.UK")}</span></div></div><div class="li"><div><b>Germany: ${l("DE")} a year</b><span>EU Blue Card, expected amount for 2027. ${cfg.age === "grad" ? "" : `${V.money(R.DE.low)} is enough for IT and other shortage roles. `}Check it before you apply.${out(R.DE.src, "Make it in Germany")}</span></div></div></div>
    <p class="mut sm" style="margin-top:14px">Sponsor lists: Netherlands ${d("NL")}, UK ${d("UK")}. Being on a list means an employer can sponsor, not that they will for every role. This is general information, not legal advice.</p>` : ""}` };
};
PAGES.answers = () => {
  const cc = ccs()[0], a = V.askPay(null, cc, cfg, true);
  return { title: "Form answers", sub: "Ready to copy in every application.",
    body: `<label class="f" for="a1">When can you start?</label><input type="text" id="a1" data-k="start" value="${esc(cfg.start)}" maxlength="120"><label class="f" for="a2">Salary you want in the Netherlands, gross a month</label><input type="text" inputmode="numeric" id="a2" data-k="want" value="${esc(cfg.want)}" placeholder="Leave empty to use the job's own range" maxlength="7">
    <p class="sm ${a && a.raised ? "w" : "mut"}" style="margin-top:6px">${a && a.raised ? `That is under the visa minimum, so the form answer uses ${V.money(a.v, V.RULES[cc].cur)}.` : "Before holiday pay. The answer never goes under the visa minimum."}</p>
    <h3>Your own answers</h3><p class="mut sm">For questions that keep coming back, like notice period or your portfolio link.</p>${cfg.qa.map((x, i) => `<div class="box in" style="margin-top:10px"><input type="text" data-qa="${i}" data-f="q" value="${esc(x.q)}" placeholder="Question" aria-label="Question" maxlength="160"><textarea data-qa="${i}" data-f="a" rows="2" style="margin-top:8px" placeholder="Answer" aria-label="Answer">${esc(x.a)}</textarea><button class="btn t bad" data-a="qaDel" data-v="${i}">Remove</button></div>`).join("")}<button class="btn full" style="margin-top:12px" data-a="qaAdd">${ic("plus", 20)}Add an answer</button>` };
};
PAGES.ai = () => ({ title: "AI rewriting", sub: "Free with a Google Gemini key",
  body: `<p style="margin-top:14px">JobRadar then rewrites your resume, letter and message for every job, and drafts answers and interview prep.</p><p style="margin-top:10px">${out("https://aistudio.google.com/apikey", "Create a key")} and paste it here. Your name, email and phone are taken out before anything is sent to Google.</p><label class="f" for="gk">Gemini key</label><input type="password" id="gk" value="${esc(cfg.gem)}" autocomplete="off" autocapitalize="none" spellcheck="false"><p id="gs" class="sm" style="margin-top:8px"></p>`,
  foot: `<button class="btn p" data-a="saveKey">Save key</button>${cfg.gem ? `<button class="btn" data-a="dropKey">Remove</button>` : ""}` });

/* ───────── alerts on this device ───────── */
const canPush = () => "serviceWorker" in navigator && "PushManager" in self && "Notification" in self;
const apple = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const installed = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const finds = () => ({ q: cfg.q, cc: ccs(), similar: cfg.similar, sponsor: needsVisa(), english: cfg.english, levels: cfg.levels, remote: cfg.remote, days: cfg.days });
const b64 = (u) => btoa(String.fromCharCode(...u)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const code = () => { const u = new TextEncoder().encode(JSON.stringify({ v: 1, id: phone.id, url: location.origin + location.pathname.replace(/index\.html$/, ""), sub: phone.sub, key: phone.key, find: finds() })); let s = ""; for (const x of u) s += String.fromCharCode(x); return btoa(s); };
async function alertsStart() {
  try {
    if ((await Notification.requestPermission()) !== "granted") return toast("Notifications are blocked for JobRadar. Allow them in your phone's settings.");
    const reg = await navigator.serviceWorker.ready, old = await reg.pushManager.getSubscription(); if (old) await old.unsubscribe();
    const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]), raw = new Uint8Array(await crypto.subtle.exportKey("raw", k.publicKey)), jwk = await crypto.subtle.exportKey("jwk", k.privateKey);
    const s = (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw })).toJSON();
    phone = { id: b64(crypto.getRandomValues(new Uint8Array(6))), key: { pub: b64(raw), d: jwk.d }, sub: { endpoint: s.endpoint, keys: s.keys }, at: Date.now() }; await db.set("phone", phone); drawPage(); redraw();
  } catch (e) { toast("Alerts could not be switched on: " + (e.message || "unknown reason")); }
}
PAGES.alerts = () => {
  const repo = built && /^[\w.-]+\/[\w.-]+$/.test(built.repo || "") ? built.repo : "", gh = (p) => `https://github.com/${repo}/${p}`, S = (n, t, d, act = "") => `<div class="li top"><b style="flex:none;width:22px">${n}</b><div><b>${t}</b><span>${d}</span>${act}</div></div>`, sub = "New matching jobs, straight to your phone";
  const what = `<p class="mut sm" style="margin-top:14px">Alerts use your current search: ${esc(J.roles(cfg.q).join(", ") || "none yet")}, ${where()}${needsVisa() ? ", only employers who can sponsor" : ""}.</p>`;
  if (!J.roles(cfg.q).length) return { title: "Alerts", sub, body: `<div class="note">Search for a job title first. Alerts follow your search.</div>` };
  if (apple && !installed()) return { title: "Alerts", sub, body: `<div class="note">On an iPhone or iPad, alerts only work from the Home Screen. In Safari tap Share, then Add to Home Screen, and open JobRadar from there.</div>` };
  if (!canPush()) return { title: "Alerts", sub, body: `<div class="note">This browser can't receive alerts. Open JobRadar in Safari, Chrome, Edge or Firefox.</div>` };
  if (!phone) return { title: "Alerts", sub, body: `<p style="margin-top:14px">A free job on your own GitHub checks all employers every two hours from early morning to evening, and sends new matches to this device.</p>${what}`, foot: `<button class="btn p" data-a="alertsStart">Allow alerts on this device</button>` };
  const on = alertsOn(), old = alertsOld(), bad = on && built.alert.bad;
  const steps = `<div class="box">${S(1, "Copy your alert code", "It holds this device's address and your search, not your resume. Don't share it.", `<div class="row s"><button class="btn p" data-a="alertCode">Copy code</button></div>`)}${S(2, "Save it on GitHub", `Name: <b style="display:inline">JOBRADAR_ALERTS</b>. Secret: the code you copied.`, repo ? `<div class="row s"><a class="btn" href="${gh(on ? "settings/secrets/actions/JOBRADAR_ALERTS" : "settings/secrets/actions/new")}" target="_blank" rel="noopener noreferrer">GitHub${ic("ext", 18)}</a><button class="btn" data-a="copyText" data-v="JOBRADAR_ALERTS">Copy name</button></div>` : `<div class="code">gh secret set JOBRADAR_ALERTS</div>`)}${S(3, "Run it once", "Press Run workflow there. You get a message within a few minutes. After that it runs by itself.", repo ? `<div class="row s"><a class="btn" href="${gh("actions/workflows/jobradar.yml")}" target="_blank" rel="noopener noreferrer">Open the job${ic("ext", 18)}</a></div>` : `<div class="code">gh workflow run jobradar.yml</div>`)}</div>`;
  if (on && !old && !bad) return { title: "Alerts", sub: `On. Last check ${mins(built.at)}`, body: `<div class="box">${li(1, "This device gets alerts", built.alert.last ? `${n1(built.alert.sent, "message")} sent, the last one ${ago(built.alert.last)}` : "Nothing new to send so far")}${Date.now() - built.at > 30 * HOUR ? li(0, "The job has stopped", "GitHub pauses it after 60 days without changes. Open Actions and enable it again") : ""}</div>${what}<div class="row s">${repo ? `<a class="btn o" href="${gh("actions/workflows/jobradar.yml")}" target="_blank" rel="noopener noreferrer">See the runs${ic("ext", 18)}</a>` : ""}<button class="btn o bad" data-a="alertsStop">Turn off</button></div>` };
  return { title: "Alerts", sub: old ? "Your search changed. Save the new code to update them" : bad ? "The last message did not arrive. Set them up again" : "Three steps, once", body: steps + what + `<button class="btn t bad" data-a="alertsStop">Turn off</button>` };
};

PAGES.employers = () => {
  const c = ccs(), at = c.map((x) => idx[x]).filter(Boolean), all = at.length ? B.list.filter((b) => b.cc.some((x) => c.includes(x))) : direct(), err = (b) => (boards.get(bkey(b)) || {}).err, bad = all.filter((b) => err(b) && b.kind !== "wd"), wd = B.list.filter((b) => b.kind === "wd" && c.includes("NL") && (!at.length || err(b)));
  const names = (l) => [...new Set(l.map((b) => b.name))].sort((a, b) => a.localeCompare(b)), q = encodeURIComponent(J.roles(cfg.q)[0] || "");
  return { title: "Employers", sub: at.length ? `Read by your GitHub job ${mins(Math.min(...at.map((x) => x.at)))}` : "Read by this device",
    body: `<label class="f" for="cq">Is a company an official sponsor?</label><form class="sf" id="cf1"><input type="text" id="cq" placeholder="Company name" autocorrect="off" spellcheck="false" maxlength="80"><button class="btn sq" aria-label="Check">${ic("chev")}</button></form><div id="ca"></div>
    <label class="f" for="cu">Follow another employer</label><form class="sf" id="cf"><input type="text" id="cu" inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="jobs.ashbyhq.com/company"><button class="btn sq" aria-label="Add">${ic("plus")}</button></form><p class="mut sm" style="margin-top:6px">Careers links from Greenhouse, Ashby, Lever, Recruitee, SmartRecruiters, Personio, Workable, Teamtailor or Homerun.</p>${cfg.custom.length ? `<div class="chips" style="margin-top:10px">${cfg.custom.map((b) => `<button class="chip" data-a="delBoard" data-v="${esc(bkey(b))}" aria-label="Stop following ${esc(b.name)}">${esc(b.name)}${ic("x", 16)}</button>`).join("")}</div>` : ""}
    ${wd.length ? `<h3>Large sponsors to check yourself</h3><p class="mut sm">JobRadar can't read these ${at.length ? "at the moment" : "from this device"}. Each link opens their own search.</p><div class="chips" style="margin-top:10px">${wd.map((b) => { const [h, s] = b.slug.split("/"); return `<a class="pill" href="https://${esc(h)}.myworkdayjobs.com/${esc(s)}?q=${q}" target="_blank" rel="noopener noreferrer">${esc(b.name)}${ic("ext", 15)}</a>`; }).join("")}</div>` : ""}
    ${bad.length ? `<h3>No answer last time</h3><p class="mut">${esc(names(bad).join(", "))}</p>` : ""}<details style="margin-top:14px"><summary>All ${names(all).length} employers</summary><p class="mut">${esc(names(all).join(", "))}</p></details>
    <details><summary>Adzuna job board (optional)</summary><p class="mut sm">Adds more listings, with unconfirmed dates.${out("https://developer.adzuna.com/signup", "Get a free key")}</p><label class="f" for="ai">App ID</label><input type="text" id="ai" data-k="adzId" value="${esc(cfg.adzId)}" autocomplete="off" autocapitalize="none" spellcheck="false"><label class="f" for="ak">App key</label><input type="password" id="ak" data-k="adzKey" value="${esc(cfg.adzKey)}" autocomplete="off"></details>`,
    after: () => {
      $("#cf1").addEventListener("submit", async (e) => { e.preventDefault(); const v = $("#cq").value.trim(), el = $("#ca"); if (v.length < 2) return; const L = c.filter((x) => x !== "DE"); el.innerHTML = waiting("Looking it up"); const rows = []; for (const cc of L.length ? L : ["NL"]) { const r = await find(v, cc); rows.push(r.none ? li(0, `${CN[cc]}: the list could not be loaded`, "", out(V.RULES[cc].list, "Official list")) : r.exact ? li(1, `Yes, in ${V.LAND[cc]}`, `Listed as ${esc(r.exact)}`) : r.maybe.length ? li(0, `Maybe, in ${V.LAND[cc]}`, `Similar names: ${esc(r.maybe.join("; "))}`) : li(-1, `Not found, in ${V.LAND[cc]}`, "They may use another legal name.", out(V.RULES[cc].list, "Official list"))); } if ($("#ca") === el) el.innerHTML = `<div class="box" style="margin-top:10px">${rows.join("")}</div>`; });
      $("#cf").addEventListener("submit", async (e) => {
        e.preventDefault(); const b = J.boardFromUrl($("#cu").value.trim()); if (!b) return toast("That link isn't from a supported hiring system");
        b.name = B.nice(b.slug); b.cc = ["NL", "UK", "DE"]; const k = bkey(b); if (B.byKey.has(k) || cfg.custom.some((x) => bkey(x) === k)) return toast((B.byKey.get(k) || b).name + " is already on the list");
        toast("Checking " + b.name); await readOne(b); const r = boards.get(k); if (r.err) { boards.delete(k); return toast("No open hiring page found there"); }
        cfg.custom.push(b); known = null; saveCfg(); drawPage(); redraw(); toast(`Following ${b.name}. ${n1(r.ids.length, "open role")}`);
      });
    } };
};
PAGES.data = () => ({ title: "Backup and data", sub: "Your resumes, applications and settings are stored on this device only.",
  body: `<p style="margin-top:14px">Use a backup to move them between your phone and computer. It includes your resume but not your keys.</p><div class="row s"><button class="btn" data-a="backup">Save backup</button><label class="btn" style="cursor:pointer">Restore<input type="file" id="rs" accept=".json" hidden></label></div><button class="btn o bad full" style="margin-top:22px" data-a="wipe">Delete everything on this device</button>`,
  after: () => $("#rs").addEventListener("change", async (e) => { try { const d = JSON.parse(await e.target.files[0].text()); if (d.app !== "jobradar") throw 0; const keys = { gem: cfg.gem, adzId: cfg.adzId, adzKey: cfg.adzKey }, c = {}; for (const k in DEF) if (d.cfg && typeof d.cfg[k] === typeof DEF[k] && Array.isArray(d.cfg[k]) === Array.isArray(DEF[k])) c[k] = d.cfg[k]; cfg = sane({ ...DEF, ...c, ...keys }); resumes = (Array.isArray(d.resumes) ? d.resumes : []).filter((r) => r && typeof r.text === "string").map((r) => ({ id: String(r.id), name: String(r.name), text: r.text })); tracked = {}; for (const k in d.tracked || {}) { const t = d.tracked[k]; if (t && t.job && ST[t.st]) { t.job.url = J.safeUrl(t.job.url); if (!Array.isArray(t.job.cc)) t.job.cc = []; tracked[k] = { docs: {}, ...t }; } } if (d.builder && Array.isArray(d.builder.docs)) await db.set("builder", d.builder); await db.set("cfg", cfg); await saveResumes(); await saveTracked(); ver++; scores.clear(); known = null; theme(); go(tab); toast("Restored"); runScan(); } catch { toast("That is not a JobRadar backup"); } }) });

/* ───────── adding a job by hand ───────── */
function pasteJob() { sheet("Add a job", `<p class="mut">Copy the posting from LinkedIn, Indeed or a company site.</p><label class="f" for="pt">Job title</label><input type="text" id="pt" autocapitalize="words"><label class="f" for="pc">Company</label><input type="text" id="pc" autocapitalize="words"><label class="f" for="pw">Country</label><select class="box" id="pw">${opts([["NL", "Netherlands"], ["UK", "United Kingdom"], ["DE", "Germany"]], ccs()[0])}</select><label class="f" for="pu">Link (optional)</label><input type="url" id="pu" inputmode="url" autocapitalize="none"><label class="f" for="pd">Full job text</label><textarea id="pd" rows="8"></textarea>`, `<button class="btn p" data-a="pasteSave">Add and check</button>`); }

/* ───────── navigation and actions ───────── */
function drawNav() { const n = due(); $("#nav").innerHTML = [["jobs", "Jobs"], ["apps", "Applications"], ["you", "You"]].map(([k, l]) => `<button data-a="tab" data-v="${k}"${tab === k ? ' aria-current="page"' : ""}>${ic(k, 24)}${l}${k === "apps" && n ? `<b>${n}</b>` : ""}</button>`).join(""); }
function go(t) { tab = t; drawNav(); ({ jobs: jobsShell, apps: drawApps, you: drawYou })[t](); $("#view").scrollTop = 0; }
const press = (e) => { const g = e && e.closest(".seg,.box,.chips"); if (g) $$(`[data-a="${e.dataset.a}"]`, g).forEach((b) => b.setAttribute("aria-pressed", b === e)); };
const forget = (j, k) => { const t = tracked[j.id]; if (t && t.docs) delete t.docs[k]; };
const A = {
  tab(v) { go(v); }, open(v, e) { openJob(e.dataset.id); }, back, page(v) { if (top() && !top().id) { flushEdit(); stack[stack.length - 1] = { p: v }; drawPage(true); redraw(); } else { push({ p: v }); if (tab === "you") drawYou(); } }, more() { ui.limit += 60; drawJobs(); },
  to(v) { const j = cur(); if (!j) return; push({ p: v, id: j.id, job: j }); if (v === "apply") prepare(j); },
  task(v, e) { const id = e.dataset.id; if (v === "follow") ui.msg = "follow"; openJob(id, v === "follow" ? "msg" : v); if (v === "apply") prepare(tracked[id].job); }, allTasks() { ui.allTasks = 1; drawApps(); },
  search: searchSheet, search2() { const q = $("#q").value; if (!J.roles(q).length) return toast("Type a job title first"); closeSheet(() => setSearch(q)); }, rescan() { ui.err = {}; runScan(true); }, extra: runExtra, paste: pasteJob, closeSheet() { closeSheet(() => { if (tab === "jobs") jobsShell(); else redraw(); if (top()) drawPage(); }); },
  shade(v, e, ev) { if (ev.target === e) A.closeSheet(); },
  view(v) { cfg.view = v; ui.limit = 60; saveCfg(); jobsShell(); }, country(v, e) { cfg.country = v; saveCfg(); press(e); }, days(v, e) { cfg.days = +v; saveCfg(); if (sheetOn) press(e); else { jobsShell(); } }, remote(v, e) { cfg.remote = v; saveCfg(); press(e); }, lvl(v, e) { cfg.levels = cfg.levels.includes(v) ? cfg.levels.filter((x) => x !== v) : [...cfg.levels, v]; saveCfg(); e.setAttribute("aria-pressed", cfg.levels.includes(v)); },
  save() { const j = cur(), t = tracked[j.id]; if (t) { if (Object.keys(t.docs || {}).length || t.st !== "saved") return statusSheet(); delete tracked[j.id]; saveTracked(); toast("Removed"); } else { track(j); toast("Saved to Applications"); } drawNav(); drawPage(); redraw(); },
  went() { const j = cur(); track(j).opened = Date.now(); saveTracked(); went = j.id; }, applied() { const j = cur(); track(j, "applied"); drawPage(); redraw(); toast("Marked as applied"); },
  sent(v, e) { const id = e.dataset.id; closeSheet(() => { track(tracked[id].job, "applied"); toast(`Follow-up set for ${day(tracked[id].follow)}`); redrawAll(); }); }, notYet() { closeSheet(redrawAll); },
  status: statusSheet, untrack() { if (!confirm("Remove this job and its documents?")) return; const j = cur(); closeSheet(() => { delete tracked[j.id]; saveTracked(); drawNav(); if (stack.length) back(); redraw(); }); },
  sure(v) { const k = v + "|" + V.nameKey(cur().co); cfg.sure = cfg.sure.includes(k) ? cfg.sure.filter((x) => x !== k) : [...cfg.sure, k]; saveCfg(); redrawAll(); },
  hide() { cfg.hidden.push(cur().id); saveCfg(); back(); toast("Hidden"); }, unhide(v, e) { cfg.hidden = []; saveCfg(); e.remove(); },
  fact(v) { setFacts(cfg.facts.includes(v) ? cfg.facts.filter((f) => f !== v) : [...cfg.facts, v]); const j = cur(); if (j) scoreJob(j); drawPage(); redraw(); },
  mode(v) { flushEdit(); cfg.mode = v; saveCfg(); drawPage(); },
  retry(v) { const j = cur(), r = resumeFor(j); delete ui.err[v + j.id]; ({ cv: makeCv, letter: makeLetter, msg: makeMsg, prep: makePrep })[v](j, r); },
  redo(v) { const j = cur(), k = v === "cv" ? cvKey() : v, d = docs(j)[k]; flushEdit(); if (d && (d.edited || (v === "msg" && (d.note || d.mail))) && !confirm("Replace your version with a new one?")) return; const f = v === "msg" ? (docs(j).msg || {}).follow : ""; forget(j, k); A.retry(v); if (f) docs(j).msg = { ...(docs(j).msg || {}), follow: f }; },
  msgTab(v) { ui.msg = v; drawPage(); }, copyMsg() { copy($("#mt").value); },
  word(v) { const d = docOf(v), n = fname(cur(), v); d && give(new Blob([J.docx(d.blocks, n)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }), n + ".docx"); },
  pdf(v) { const d = docOf(v); if (!d) return; $("#print").innerHTML = J.blocksHtml(d.blocks); const t = document.title; document.title = fname(cur(), v); addEventListener("afterprint", () => { document.title = t; }, { once: true }); print(); },
  copyDoc(v) { const d = docOf(v); d && copy(J.blocksText(d.blocks)); }, copyText(v) { copy(v); },
  async answer() { const q = $("#aq").value.trim(), j = cur(), k = "ans" + j.id; if (q.length < 5) return toast("Paste the question first"); if (ui.busy[k]) return; delete ui.err[k]; ui.busy[k] = 1; drawPage(); try { const o = await gemini(J.AI.answer(J.parseResume(resumeFor(j).text), j, q)), d = track(j).docs; d.answers = [{ q, a: J.plainPunct(o.answer) }, ...(d.answers || [])].slice(0, 12); saveTracked(); } catch (e) { ui.err[k] = e.message; } delete ui.busy[k]; repaint(j, "apply"); },
  pasteText() { sheet("Paste job text", `<label class="f" for="pd">Full job text</label><textarea id="pd" rows="12"></textarea>`, `<button class="btn p" data-a="pasteTextSave">Use this text</button>`); },
  pasteTextSave() { const d = $("#pd").value.trim(), j = cur(); if (d.length < 80) return toast("Paste the whole description"); const t = track(j); Object.assign(t.job, { desc: d.slice(0, 12000), partial: false, checked: Date.now() }); infoC.clear(); saveTracked(); closeSheet(redrawAll); },
  pasteSave() { const t = $("#pt").value.trim(), c = $("#pc").value.trim(), d = $("#pd").value.trim(); if (!t || !c) return toast("Add the title and company"); if (d.length < 80) return toast("Paste the whole description"); const u = $("#pu").value.trim(), j = { id: "own-" + Date.now().toString(36), kind: "own", slug: "", co: c, title: t, loc: "", cc: [$("#pw").value], remote: false, mode: "", posted: Date.now(), deadline: J.findDeadline(d), salary: "", url: u ? J.safeUrl(/^https?:/i.test(u) ? u : "https://" + u) : "", desc: d.slice(0, 12000), direct: false }; track(j); closeSheet(() => { redraw(); openJob(j.id); }); },
  theme(v, e) { cfg.theme = v; theme(); saveCfg(); press(e); }, need(v) { cfg.need = v; saveCfg(); drawPage(); redraw(); }, age(v, e) { cfg.age = v; saveCfg(); press(e); if (top()) drawPage(); redraw(); },
  goal() { sheet("Weekly goal", `<label class="f" for="wg">Applications to send each week</label><input type="number" id="wg" min="1" max="99" inputmode="numeric" value="${+cfg.goal || 10}">`, `<button class="btn p" data-a="goal2">Save</button>`); }, goal2() { cfg.goal = Math.min(99, Math.max(1, Math.round(+$("#wg").value) || 10)); saveCfg(); closeSheet(redraw); },
  qaAdd() { cfg.qa.push({ q: "", a: "" }); saveCfg(); drawPage(); const l = $$('[data-f="q"]'); if (l.length) l[l.length - 1].focus(); }, qaDel(v) { cfg.qa.splice(+v, 1); saveCfg(); drawPage(); },
  async saveKey() { const k = $("#gk").value.trim(); if (k !== cfg.gem) { models = null; badModels = {}; ui.err = {}; } cfg.gem = k; saveCfg(); if (!k) return A.dropKey(); $("#gs").textContent = "Checking the key"; $("#gs").className = "sm"; try { models = J.pickModels((await gem("models?pageSize=1000", k)).models); toast("Key works. Using " + models[0].replace(/-/g, " ")); drawYou(); drawPage(); } catch (e) { const s = $("#gs"); if (s) { s.textContent = e.message; s.className = "sm r"; } } }, dropKey() { cfg.gem = ""; models = null; saveCfg(); drawPage(); redraw(); toast("Key removed"); },
  alertsStart, async alertCode() { await copy(code()); phone.find = finds(); db.set("phone", phone); }, async alertsStop() { if (!confirm("Turn off alerts on this device?")) return; try { const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch {} phone = null; await db.drop("phone"); drawPage(); redraw(); toast("Alerts are off. You can also delete the secret on GitHub."); },
  delBoard(v) { cfg.custom = cfg.custom.filter((b) => bkey(b) !== v); boards.delete(v); known = null; db.drop(v); saveCfg(); drawPage(); redraw(); },
  async backup() { const { gem, adzId, adzKey, ...c } = cfg, builder = await db.get("builder"); give(new Blob([JSON.stringify({ app: "jobradar", v: 1, at: new Date().toISOString(), cfg: c, resumes, tracked, builder })], { type: "application/json" }), `JobRadar backup ${iso(Date.now())}.json`); },
  async wipe() { if (!confirm("Delete your resumes, applications, keys and settings from this device? This can't be undone.")) return; if (scanCtl) scanCtl.abort(); clearTimeout(cfgT); try { const s = "serviceWorker" in navigator && (await navigator.serviceWorker.getRegistration()), p = s && (await s.pushManager.getSubscription()); if (p) await p.unsubscribe(); } catch {} await db.clear(); cfg = sane({ ...DEF }); resumes = []; tracked = {}; seen = {}; phone = null; boards.clear(); texts.clear(); scores.clear(); infoC.clear(); for (const k in idx) delete idx[k]; extra = []; extraFor = ""; try { for (const k of Object.keys(localStorage)) if (/^(jr2_|jr_)/.test(k)) localStorage.removeItem(k); } catch {} theme(); go("jobs"); if (stack.length) back(); toast("Everything was deleted"); },
  rsel(v) { cfg.active = v; saveCfg(); drawPage(); },
  radd() { const n = prompt("Name for this resume", "Data"); if (!n) return; const r = { id: "r" + Date.now().toString(36), name: n.slice(0, 30), text: "" }; resumes.push(r); cfg.active = r.id; saveCfg(); saveResumes(); drawPage(); redraw(); },
  rname() { const r = resumes.find((x) => x.id === cfg.active), n = prompt("Name", r.name); if (n) { r.name = n.slice(0, 30); saveResumes(); drawPage(); redraw(); } },
  rdel() { const r = resumes.find((x) => x.id === cfg.active); if (!confirm(`Delete “${r.name}”?`)) return; resumes = resumes.filter((x) => x !== r); cfg.active = resumes[0].id; ver++; scores.clear(); saveCfg(); saveResumes(); drawPage(); redraw(); },
  ics() { const j = cur(), t = tracked[j.id], iv = t.st === "interview", w = iv ? t.meet : t.follow, d = iso(w).replace(/-/g, ""), n = iso(w + DAY).replace(/-/g, ""), x = (s) => String(s).replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n"), name = (iv ? "Interview: " : "Follow up: ") + j.title + ", " + j.co; give(new Blob([["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//JobRadar//EN", "BEGIN:VEVENT", `UID:${j.id}-${t.st}@jobradar`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${n}`, `SUMMARY:${x(name)}`, `DESCRIPTION:${x(j.url || "")}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n")], { type: "text/calendar" }), (iv ? "Interview " : "Follow up ") + j.co.replace(/[^\w ]/g, "") + ".ics"); },
};
document.addEventListener("click", (ev) => { const e = ev.target.closest("[data-a]"); if (e && A[e.dataset.a]) A[e.dataset.a](e.dataset.v, e, ev); });
document.addEventListener("change", (ev) => {
  const e = ev.target, c = e.dataset.c, t = e.dataset.t, j = cur();
  if (c === "rid") { track(j).rid = e.value; saveTracked(); return redrawAll(); }
  if (c === "keep") { cfg.keep = +e.value; saveCfg(); return; }
  if (e.dataset.sw) { cfg[e.dataset.sw] = e.checked; saveCfg(); return; }
  if (e.dataset.k === "want") return drawPage();
  if (t && j && tracked[j.id]) { const x = tracked[j.id]; if (t === "st") { track(j, e.value); statusSheet(); } else if (t === "notes") x.notes = e.value; else x[t] = e.value ? Date.parse(e.value + "T09:00") : 0; const b = $("#cal"); if (b) b.hidden = !calDate(x); saveTracked(); drawNav(); }
});
document.addEventListener("input", (e) => {
  const x = e.target, d = x.dataset || {}, p = x.closest && x.closest(".paper[data-doc]"); if (p) p.dataset.dirty = 1;
  if (d.k) { cfg[d.k] = d.k === "want" ? x.value.replace(/[^\d]/g, "") : x.value.trim(); saveCfg(); } if (d.qa) { cfg.qa[+d.qa][d.f] = x.value; saveCfg(); }
  if (d.t === "notes" && cur() && tracked[cur().id]) tracked[cur().id].notes = x.value;
});
document.addEventListener("focusout", (e) => { if (e.target.closest && e.target.closest(".paper[data-doc]")) flushEdit(); });
document.addEventListener("paste", (e) => { if (e.target.closest && e.target.closest(".paper[data-doc]")) { e.preventDefault(); document.execCommand("insertText", false, (e.clipboardData || {}).getData ? e.clipboardData.getData("text/plain") : ""); } });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (sheetOn) A.closeSheet(); else if (stack.length) back(); } });
addEventListener("online", () => runScan()); addEventListener("offline", () => drawJobs());
/* the resume builder writes to the same storage: pick up what it sent */
async function freshResumes() { const l = (await db.get("resumes")) || []; if (JSON.stringify(l) === JSON.stringify(resumes)) return; resumes = l; ver++; scores.clear(); infoC.clear(); if (top() && top().p === "resumes") drawPage(); redraw(); }
try { new BroadcastChannel("jobradar").onmessage = (e) => { if (e.data === "resumes") freshResumes(); }; } catch {}
addEventListener("pageshow", (e) => { if (e.persisted) freshResumes(); });
let away = 0; document.addEventListener("visibilitychange", () => {
  if (document.hidden) { away = Date.now(); flushEdit(); return; }
  if (went && Date.now() - away > 3000) return askSent(went);
  if (Date.now() - away > 30 * 6e4 && J.roles(cfg.q).length) { loadMeta().then(() => runScan()); checkSaved(); }
});
/* a tapped alert opens its job */
async function fromAlert(u) {
  const q = new URL(u, location.href).searchParams, id = q.get("job"), b = B.byKey.get(q.get("at") || ""); if (!id) return;
  if (tab !== "jobs") go("jobs"); if (!lookup(id)) await loadIndex(true); if (!lookup(id) && b && usable(b)) { toast("Loading the job"); await readOne(b); }
  drawJobs(); closeSheet(() => openJob(id));
}
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", (e) => { if (e.data && e.data.open) fromAlert(e.data.open); });

/* settings that came from an older version or a backup */
function sane(c) {
  const o = { ...DEF, ...c }; for (const k in DEF) if (Array.isArray(DEF[k])) o[k] = Array.isArray(o[k]) ? [...o[k]] : [];
  if (!COUNTRY.some((x) => x[0] === o.country)) o.country = "NL"; if (!DAYS.some((x) => x[0] === +o.days)) o.days = 7; else o.days = +o.days; if (!AGES.some((x) => x[0] === o.age)) o.age = "a30"; if (!NEED.some((x) => x[0] === o.need)) o.need = "new"; if (!["sponsor", "all"].includes(o.view)) o.view = "sponsor"; o.qa = o.qa.filter((x) => x && typeof x.q === "string" && typeof x.a === "string"); delete o.sort; return o;
}
/* ───────── start ───────── */
(async () => {
  const s = await db.get("cfg"); if (s) cfg = sane(s); else cfg = sane({});
  resumes = (await db.get("resumes")) || []; tracked = (await db.get("tracked")) || {}; seen = (await db.get("seen")) || {}; phone = (await db.get("phone")) || null;
  if (!s) try { const L = (k) => localStorage.getItem(k) || "", o = JSON.parse(L("jr2_cfg") || "{}"); cfg.gem = L("jr_gem"); cfg.adzId = o.adzId || L("jr_azid"); cfg.adzKey = o.adzKey || L("jr_azkey"); if (o.q) cfg.q = o.q; const old = L("jr_res"); if (old && !resumes.length) { resumes = [{ id: "r1", name: "My resume", text: old }]; saveResumes(); } } catch {}
  for (const id in tracked) { const t = tracked[id]; t.docs = t.docs || {}; if (!Array.isArray(t.job.cc)) t.job.cc = []; t.job.checking = false; }
  const lim = Date.now() - 45 * DAY;
  for (const b of await db.boards()) if (/^txt:/.test(b.key)) { if (b.at < lim) db.drop(b.key); else texts.set(b.key.slice(4), b); } else if (Array.isArray(b.jobs)) boards.set(b.key, b);
  for (const k in seen) if (seen[k].t < lim) delete seen[k];
  hist = (history.state && history.state.i) || 0; const ask = location.search; if (ask) history.replaceState({ i: hist }, "", location.pathname);
  theme(); go("jobs");
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(() => {});
  loadMeta().then(() => { redraw(); });
  if (J.roles(cfg.q).length) { await runScan(); checkSaved(); }
  const sentId = new URLSearchParams(ask).get("resumes");
  if (/[?&]job=/.test(ask)) fromAlert(location.pathname + ask);
  else if (sentId && resumes.some((r) => r.id === sentId)) { cfg.active = sentId; saveCfg(); go("you"); push({ p: "resumes" }); toast("Your resume is in JobRadar. Open a job to tailor it."); }
  else { const t = Object.entries(tracked).find(([, t]) => t.st === "saved" && t.opened && Date.now() - t.opened < 2 * DAY && !(t.asked > t.opened)); if (t && !stack.length) askSent(t[0]); }
})();
})();
