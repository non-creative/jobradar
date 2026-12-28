/* The scheduled job. It runs on GitHub, not on your phone.
   build: refresh the official sponsor lists, read every employer, write the site to _site
   send:  push new matching jobs to your phone
   Its log is public, so it prints counts only: never your search, your alert code or a job title. */
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, ".."), CACHE = process.env.JR_CACHE || path.join(ROOT, ".cache"), SITE = process.env.JR_SITE || path.join(ROOT, "_site");
const J = require("../core.js"), V = require("../visa.js"), B = require("../boards.js"), W = require("./workday.js"), { push } = require("./push.js");
const DAY = J.DAY, HOUR = 36e5, CCS = ["NL", "UK", "DE"], AGENT = { "User-Agent": "Mozilla/5.0 (compatible; JobRadar/1.0; personal job search)" };
{ const plain = globalThis.fetch; globalThis.fetch = (u, o = {}) => plain(u, { ...o, headers: { ...AGENT, ...(o.headers || {}) } }); }
const read = (f, or) => { try { return JSON.parse(fs.readFileSync(path.join(CACHE, f), "utf8")); } catch { return or; } };
const write = (f, v) => { const p = path.join(CACHE, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(v)); };
const say = (...a) => console.log(...a), key = (b) => b.kind + ":" + b.slug, sleep = (n) => new Promise((r) => setTimeout(r, n));

/* ───────── official sponsor lists ───────── */
async function page(url, ms = 90000) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), ms);
  try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error("answer " + r.status); return await r.text(); } finally { clearTimeout(t); }
}
function parseDutch(html) {
  const names = [...html.matchAll(/<tr[^>]*>\s*<t[hd][^>]*>([\s\S]*?)<\/t[hd]>\s*<td[^>]*>[^<]{0,40}<\/td>/g)].map((m) => J.line(m[1])), m = html.replace(/<[^>]+>/g, " ").match(/last updated on\s+(\d{1,2} \w+ \d{4})/i);
  return { names, date: m ? new Date(Date.parse(m[1] + " UTC")).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10) };
}
function csv(t) { const out = []; let r = [], f = "", q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ",") { r.push(f); f = ""; } else if (c === "\n") { r.push(f.replace(/\r$/, "")); out.push(r); r = []; f = ""; } else f += c; } if (f || r.length) { r.push(f); out.push(r); } return out; }
function parseBritish(text) {
  const rows = csv(text.replace(/^\ufeff/, "")), h = rows[0].map((x) => x.trim().toLowerCase()), at = (re) => h.findIndex((x) => re.test(x)), n = at(/organi[sz]ation/), r = at(/rating/), k = at(/^route/);
  if (n < 0 || r < 0 || k < 0) throw new Error("unknown columns");
  return rows.slice(1).filter((x) => x.length > k && /^skilled worker$/i.test(x[k].trim()) && /\(A/.test(x[r])).map((x) => x[n].replace(/\s+/g, " ").trim()).filter(Boolean);
}
const LISTS = {
  NL: { min: 10000, async get() { return parseDutch(await page(V.RULES.NL.list)); } },
  UK: { min: 80000, async get() {
    const d = JSON.parse(await page("https://www.gov.uk/api/content/government/publications/register-of-licensed-sponsors-workers")), u = ((d.details || {}).attachments || []).map((a) => a.url).find((x) => /\.csv$/i.test(x || ""));
    if (!/^https:\/\/assets\.publishing\.service\.gov\.uk\//.test(u || "")) throw new Error("no file");
    return { names: parseBritish(await page(u, 180000)), date: (u.match(/\d{4}-\d{2}-\d{2}/) || [new Date().toISOString().slice(0, 10)])[0] };
  } },
};
async function lists() {
  const meta = read("lists.json", {}), shipped = JSON.parse(fs.readFileSync(path.join(ROOT, "data/lists.json"), "utf8")), out = {};
  for (const cc of ["NL", "UK"]) {
    let names = read(`names-${cc}.json`, null), m = meta[cc];
    if (!names || !m || Date.now() - m.at > 20 * HOUR) try {
      const got = await LISTS[cc].get(), uniq = [...new Set(got.names)]; if (uniq.length < LISTS[cc].min) throw new Error(`only ${uniq.length} names`);
      names = uniq; m = { date: got.date, at: Date.now() }; write(`names-${cc}.json`, names); say(`${cc} sponsor list: ${names.length} names, ${m.date}`);
    } catch (e) { say(`::warning::${cc} sponsor list not refreshed (${e.message}). Using the one from ${(m || shipped[cc]).date}.`); }
    if (!names) { const dir = path.join(ROOT, "data", cc.toLowerCase()); names = fs.readdirSync(dir).flatMap((f) => fs.readFileSync(path.join(dir, f), "utf8").split("\n")).filter(Boolean); m = { date: shipped[cc].date, at: 0 }; }
    meta[cc] = m; out[cc] = { ...matchList(cc, names), date: m.date, n: names.length, names };
  }
  write("lists.json", meta); return out;
}
/* off: employers no longer on the list. add: employers found by an exact name, only where they hire */
function matchList(cc, names) {
  const set = new Set(names), by = new Map(), off = [], add = {};
  for (const n of names) { const k = V.nameKey(n); if (k.length > 2 && !by.has(k)) by.set(k, n); }
  for (const b of B.list) { const n = b.reg[cc]; if (n === "-" || (n && set.has(n)) || (!n && !b.cc.includes(cc))) continue; const hit = by.get(V.nameKey(n || b.name)); if (hit) add[key(b)] = hit; else if (n) off.push(key(b)); }
  return { off, add };
}
function writeLists(L) {
  const meta = {};
  for (const cc of ["NL", "UK"]) {
    const dir = path.join(SITE, "data", cc.toLowerCase()), m = {}; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    for (const n of L[cc].names) { const k = V.nameKey(n); if (k.length > 1) (m[V.shard(k)] = m[V.shard(k)] || []).push(n); }
    for (const s in m) fs.writeFileSync(path.join(dir, s + ".txt"), m[s].sort().join("\n") + "\n");
    meta[cc] = { date: L[cc].date, n: L[cc].n, off: L[cc].off, add: L[cc].add };
  }
  fs.writeFileSync(path.join(SITE, "data/lists.json"), JSON.stringify(meta));
}
const regOf = (L, b, cc) => { const l = L[cc]; if (!l || !b) return null; if (l.add[key(b)]) return { name: l.add[key(b)] }; const n = b.reg[cc]; return !n || n === "-" || l.off.includes(key(b)) ? null : { name: n }; };

/* ───────── reading employers ───────── */
async function boards(old, state) {
  const now = Date.now(), out = {}, first = (b, ext) => { const k = key(b), f = state.first[k] || (state.first[k] = { t: now, m: {} }); if (!f.m[ext]) f.m[ext] = f.t === now ? 1 : now; return f.m[ext] === 1 ? 0 : f.m[ext]; };
  const web = B.list.filter((b) => b.kind !== "wd"), wd = B.list.filter((b) => b.kind === "wd"), stop = now + 12 * 6e4, miss = {}; let bad = 0;
  const keep = (b, e) => { const was = old[key(b)]; bad++; out[key(b)] = was && e !== "Page not found" && now - was.t < 2 * DAY ? { ...was, e } : { t: 0, n: 0, j: [], e }; };
  /* one queue per hiring system. A system that keeps refusing is left alone for this run */
  await Promise.all([...new Set(web.map((b) => b.kind))].map((kind) => J.pool(web.filter((b) => b.kind === kind), J.PACE[kind][0], async (b) => {
    const k = key(b), was = old[k]; let why = "No answer";
    if (was && was.big && now - was.t < 11 * HOUR) { out[k] = was; return; }           // very large pages twice a day
    for (let i = 0; i < 3; i++) {
      if ((miss[kind] || 0) >= 12 || Date.now() > stop) break;
      try {
        const jobs = await J.readBoard(b, { first, ms: b.slug === "dpgmedia" || (was && was.big) ? 90000 : 30000 }), size = jobs.reduce((n, j) => n + (j.desc || "").length, 0); miss[kind] = 0;
        out[k] = { t: Date.now(), n: jobs.ids.length, big: b.slug === "dpgmedia" || size > 3e6 ? 1 : 0, j: [...jobs] };
        if (state.first[k]) { const ids = new Set(jobs.ids); for (const e in state.first[k].m) if (!ids.has(e)) delete state.first[k].m[e]; }
        return;
      } catch (e) { if (e.kind === "gone") { miss[kind] = 0; return keep(b, "Page not found"); } miss[kind] = (miss[kind] || 0) + 1; why = e.message; if (i < 2) await sleep(2500 * (i + 1)); }
    }
    keep(b, why);
  })));
  say(`Employers read: ${web.length - bad} of ${web.length}`);
  let ok = 0; const texts = read("texts.json", {}), need = [], stopW = Date.now() + 6 * 6e4;
  await J.pool(wd, 8, async (b) => {
    const k = key(b), was = old[k];
    try { if (Date.now() > stopW) throw new Error("Not reached in time"); const j = await W.readList(b, CCS, now); ok++; out[k] = { t: Date.now(), n: j.length, j }; } catch (e) { out[k] = was && was.t && now - was.t < 2 * DAY ? { ...was, e: e.message } : { t: 0, n: 0, j: [], e: e.message }; }
    const have = texts[k] || {}, keep = {}; for (const j of out[k].j) { if (have[j.ext]) keep[j.ext] = have[j.ext]; else need.push([b, j]); } texts[k] = keep;
  });
  need.sort((a, z) => rank(z[1]) - rank(a[1])); let got = 0; const until = Date.now() + 5 * 6e4;
  await J.pool(need.slice(0, 600), 8, async ([b, j]) => { if (Date.now() > until) return; try { texts[key(b)][j.ext] = await W.readText(b, j); got++; } catch {} });
  for (const b of wd) for (const j of out[key(b)].j) { const x = texts[key(b)][j.ext]; if (x) { j.desc = x.d; if (x.l) j.loc = x.l; if (x.p && x.p < now + DAY && now - x.p < 60 * DAY) j.posted = x.p; } Object.assign(j, { id: "wd-" + J.hash(b.slug + "|" + j.ext), kind: "wd", slug: b.slug, co: b.name, direct: true }); }
  write("texts.json", texts); say(`Workday employers read: ${ok} of ${wd.length}, ${got} new texts`);
  return { out, texts };
}
const rank = (j) => (W.FIRST.test(j.title) ? 4 : 0) + (j.cc.includes("NL") ? 2 : 0) + (Date.now() - j.posted < 8 * DAY ? 1 : 0);
/* one small file per country: titles, places, dates and links, no descriptions */
function writeIndex(res, texts) {
  const now = Date.now(), S = (t) => Math.round((t || 0) / 1000); fs.mkdirSync(path.join(SITE, "data/wd"), { recursive: true });
  for (const cc of CCS) {
    const b = {};
    for (const bd of B.list) { const k = key(bd), r = res[k]; if (!r) continue; const j = r.j.filter((x) => x.cc.includes(cc) && now - x.posted < J.KEEP_DAYS * DAY); if (!j.length && !bd.cc.includes(cc)) continue;
      b[k] = { t: r.t, ...(r.e ? { e: r.e } : {}), j: j.map((x) => [x.ext, x.title, x.loc, x.cc.map((c) => c[0]).join(""), x.remote ? 1 : 0, x.mode || "", S(x.posted), S(x.deadline), x.salary || "", x.url]) }; }
    fs.writeFileSync(path.join(SITE, `data/jobs-${cc}.json`), JSON.stringify({ v: 1, at: now, b })); say(`${cc}: ${Object.values(b).reduce((n, x) => n + x.j.length, 0)} roles from the last month`);
  }
  for (const b of B.list) if (b.kind === "wd") { const t = texts[key(b)] || {}, o = {}; for (const e in t) o[e] = t[e].d; if (Object.keys(o).length) fs.writeFileSync(path.join(SITE, "data/wd", J.hash(b.slug) + ".json"), JSON.stringify(o)); }
}

/* which keywords the open roles ask for, for the resume builder. Titles and keywords only */
function writeAds(res) {
  const K = require("../resume/keywords.js"); K.setData(JSON.parse(fs.readFileSync(path.join(ROOT, "resume/roles.json"), "utf8")));
  const now = Date.now(), all = Object.values(res).flatMap((r) => r.j || []);
  for (const cc of CCS) { const f = K.adsFile(all.filter((j) => j.cc.includes(cc) && now - j.posted < J.KEEP_DAYS * DAY)); fs.writeFileSync(path.join(SITE, `data/ads-${cc}.json`), JSON.stringify(f)); say(`${cc}: keywords read from ${f.ads.length} roles`); }
}

/* ───────── alerts ───────── */
function alertCode(strict) {
  const s = (process.env.JOBRADAR_ALERTS || "").trim(); if (!s) return null;
  try { const c = JSON.parse(s[0] === "{" ? s : Buffer.from(s, "base64").toString("utf8")); if (!c.id || !c.sub || !c.sub.keys || !c.key || !c.find || !J.roles(c.find.q).length) throw 0; return c; } catch { say("::error::The alert code is incomplete. Copy it again from JobRadar, You, Alerts."); if (strict) process.exitCode = 1; return null; }
}
/* jobs the phone has not been told about. Everything found the first time counts as known. */
async function matches(c, res, L, state) {
  const f = c.find, now = Date.now(), fresh = state.alert && state.alert.id === c.id ? state.alert : { id: c.id, seen: {}, sent: 0 }, known = !!fresh.on, out = []; state.alert = fresh;
  for (const b of B.list) for (const j of (res[key(b)] || { j: [] }).j) {
    const cc = f.cc.find((x) => j.cc.includes(x)); if (!cc || !J.titleMatch(f.q, j.title, f.similar) || J.staleReason(j, Math.min(f.days || 7, 7), now) || !V.fits(j, f)) continue;
    const id = j.id, dup = J.coKey(j.co) + "|" + J.norm(j.title); if (fresh.seen[id] || fresh.seen[dup]) { fresh.seen[id] = fresh.seen[id] || now; continue; }
    if (!j.desc) try { Object.assign(j, await (b.kind === "wd" ? {} : J.openJob(j, { ms: 60000 }))); } catch (e) { if (e.kind === "gone") continue; }
    fresh.seen[id] = fresh.seen[dup] = now;
    const w = V.visaWords(j.title, j.desc), sp = V.sponsor(cc, j.co, regOf(L, b, cc), w); if (f.sponsor && !sp.ok) continue; if (!V.fits(j, f, true)) continue;
    const p = V.findPay(j); out.push({ id, k: key(b), t: j.title, co: j.co, loc: (j.loc || "").split(";")[0], s: w.v === "yes" ? "Offers a visa" : sp.ok ? "Can sponsor" : "", pay: V.payText(p, cc), at: j.posted });
  }
  for (const k in fresh.seen) if (now - fresh.seen[k] > 45 * DAY) delete fresh.seen[k];
  fresh.on = 1; fresh.at = now; return { known, list: out.sort((a, b) => b.at - a.at) };
}
const link = (c, j) => c.url + (j ? `?job=${encodeURIComponent(j.id)}&at=${encodeURIComponent(j.k)}` : "");
function notes({ known, list }, c) {
  const names = (l) => l.slice(0, 3).map((j) => `${j.t}, ${j.co}`).join("\n") + (l.length > 3 ? `\nand ${l.length - 3} more` : "");
  if (!known) return [{ title: "Alerts are on", body: list.length ? `${list.length} open ${list.length === 1 ? "job matches" : "jobs match"} right now. New ones will show up here.` : "Nothing open matches right now. New jobs will show up here.", navigate: link(c), tag: "hello" }];
  if (list.length > 3) return [{ title: `${list.length} new jobs`, body: names(list), navigate: link(c), tag: "new" }];
  return list.map((j) => ({ title: j.t, body: [[j.co, j.loc].filter(Boolean).join(", "), [j.s, j.pay].filter(Boolean).join(". ")].filter(Boolean).join("\n"), navigate: link(c, j), tag: j.id }));
}

/* ───────── the two steps ───────── */
const FILES = ["index.html", "app.js", "core.js", "visa.js", "boards.js", "sw.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "lib", "resume"];
async function build() {
  fs.rmSync(SITE, { recursive: true, force: true });
  for (const f of [...FILES, "data"]) if (fs.existsSync(path.join(ROOT, f))) fs.cpSync(path.join(ROOT, f), path.join(SITE, f), { recursive: true });
  const repo = process.env.GITHUB_REPOSITORY || "", stamp = (alert) => fs.writeFileSync(path.join(SITE, "data/build.json"), JSON.stringify({ at: Date.now(), repo, alert })); stamp(null);   // the app itself is ready from here on
  const state = read("state.json", { first: {} }), c = alertCode(), L = await lists(); writeLists(L);
  const old = read("boards.json", {}), { out, texts } = await boards(old, state); writeIndex(out, texts);
  try { writeAds(out); } catch (e) { say(`::warning::The keywords for the resume builder were not updated: ${e.message}`); }
  const left = read("outbox.json", []).filter((n) => Date.now() - (n.at || 0) < DAY);      // written by an earlier run that could not send them
  write("outbox.json", c ? [...left, ...notes(await matches(c, out, L, state), c).map((n) => ({ ...n, at: Date.now() }))].slice(-8) : []);
  for (const k in out) for (const j of out[k].j) delete j.desc; write("boards.json", out);
  const a = state.alert; stamp(c && a ? { id: c.id, sent: a.sent || 0, last: a.last || 0, bad: a.bad || "" } : null);
  write("state.json", state);
}
async function send() {
  const c = alertCode(true), box = read("outbox.json", []), state = read("state.json", { first: {} }), a = state.alert; if (!c) return say("Alerts are not set up."); if (!a) return;
  let ok = 0, bad = ""; const left = [];
  for (const n of box) { const { at, ...note } = n; try { const s = await push(c, note); if (s >= 200 && s < 300) { ok++; continue; } bad = s === 404 || s === 410 ? "ended" : "refused"; } catch { bad = "unreachable"; } if (bad !== "ended") left.push(n); }
  if (ok) { a.sent = (a.sent || 0) + ok; a.last = Date.now(); a.bad = ""; } else if (bad) a.bad = bad; write("outbox.json", left); say(`Alerts sent: ${ok} of ${box.length}`);
  if (bad && !ok && a.told !== bad) { a.told = bad; process.exitCode = 1; say(bad === "ended" ? "::error::Your phone no longer accepts these alerts. Open JobRadar, You, Alerts and set them up again." : "::error::The push service did not take the alert."); }
  if (ok) a.told = ""; write("state.json", state);
}
module.exports = { parseDutch, parseBritish, matchList, notes, matches, regOf, build, send, writeAds };
if (require.main === module) {
  const step = { build, send }[process.argv[2]];
  if (!step) { say("Use: node tools/update.js build | send"); process.exitCode = 1; }
  else step().catch((e) => { if (process.argv[2] === "build" && fs.existsSync(path.join(SITE, "data/build.json"))) say(`::warning::The job lists were not updated: ${e.message}. The app itself is still published.`); else { say("::error::" + e.message); process.exitCode = 1; } });
}
