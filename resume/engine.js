/* The document engine: resume data to Word, PDF and plain text, the read-back test and the writing check.
   Nothing here touches the page, so it can be tested with node. */
(function (g) {
"use strict";
const J = g.JR || require("../core.js"), K = g.JRK || require("./keywords.js"), norm = J.norm;
/* widths of the four built-in PDF fonts, characters 32 to 255 */
const W = {H: "278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584 0 556 0 222 556 333 1000 556 556 333 1000 667 333 1000 0 611 0 0 222 222 333 333 350 556 1000 333 1000 500 333 944 0 500 500 278 333 556 556 556 556 260 556 333 737 370 556 584 333 737 333 400 584 333 333 333 556 537 278 333 333 365 556 834 834 834 611 667 667 667 667 667 667 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 500 556 556 556 556 278 278 278 278 556 556 556 556 556 556 556 584 611 556 556 556 556 500 556 500", HB: "278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584 0 556 0 278 556 500 1000 556 556 333 1000 667 333 1000 0 611 0 0 278 278 500 500 350 556 1000 333 1000 556 333 944 0 500 556 278 333 556 556 556 556 280 556 333 737 370 556 584 333 737 333 400 584 333 333 333 611 556 278 333 333 365 556 834 834 834 611 722 722 722 722 722 722 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 556 556 556 556 556 278 278 278 278 611 611 611 611 611 611 611 584 611 611 611 611 611 556 611 556", T: "250 333 408 500 500 833 778 180 333 333 500 564 250 333 250 278 500 500 500 500 500 500 500 500 500 500 278 278 564 564 564 444 921 722 667 667 722 611 556 722 722 333 389 722 611 889 722 722 556 722 667 556 611 722 722 944 722 722 611 333 278 333 469 500 333 444 500 444 500 444 333 500 500 278 278 500 278 778 500 500 500 500 333 389 278 500 500 722 500 500 444 480 200 480 541 0 500 0 333 500 444 1000 500 500 333 1000 556 333 889 0 611 0 0 333 333 444 444 350 500 1000 333 980 389 333 722 0 444 500 250 333 500 500 500 500 200 500 333 760 276 500 564 333 760 333 400 564 300 300 333 500 453 250 333 300 310 500 750 750 750 444 722 722 722 722 722 722 889 667 611 611 611 611 333 333 333 333 722 722 722 722 722 722 722 564 722 722 722 722 722 722 556 500 444 444 444 444 444 444 667 444 444 444 444 444 278 278 278 278 500 500 500 500 500 500 500 564 500 500 500 500 500 500 500 500", TB: "250 333 555 500 500 1000 833 278 333 333 500 570 250 333 250 278 500 500 500 500 500 500 500 500 500 500 333 333 570 570 570 500 930 722 667 722 722 667 611 778 778 389 500 778 667 944 722 778 611 778 722 556 667 722 722 1000 722 722 667 333 278 333 581 500 333 500 556 444 556 444 333 500 556 278 333 556 278 833 556 500 556 556 444 389 333 556 500 722 500 500 444 394 220 394 520 0 500 0 333 500 500 1000 500 500 333 1000 556 333 1000 0 667 0 0 333 333 500 500 350 500 1000 333 1000 389 333 722 0 444 500 250 333 500 500 500 500 220 500 333 747 300 500 570 333 747 333 400 570 300 300 333 556 540 250 333 300 330 500 750 750 750 500 722 722 722 722 722 722 1000 722 667 667 667 667 389 389 389 389 722 722 778 778 778 778 778 570 778 722 722 722 722 722 611 556 500 500 500 500 500 500 722 444 444 444 444 444 278 278 278 278 500 556 500 500 500 500 500 570 500 556 556 556 556 500 556 500"};
for (const k in W) W[k] = W[k].split(" ").map(Number);
const CP = new Map("338:140 339:156 352:138 353:154 376:159 381:142 382:158 402:131 710:136 732:152 8211:150 8212:151 8216:145 8217:146 8218:130 8220:147 8221:148 8222:132 8224:134 8225:135 8226:149 8230:133 8240:137 8249:139 8250:155 8364:128 8482:153".split(" ").map((x) => x.split(":").map(Number)));

/* ───────── small text tools ───────── */
const t1 = (s) => String(s ?? "").replace(/\s+/g, " ").trim(), words = (s) => (String(s).match(/\S+/g) || []).length;
const lines = (s) => String(s || "").split("\n").map(t1).filter(Boolean);
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], MRE = { mrt: 2, maart: 2, mei: 4, okt: 9, "mär": 2, maerz: 2, "märz": 2, mai: 4, dez: 11, juni: 5, juli: 6 };
/* "03/2022", "2022-03", "march 2022", "2022" to "Mar 2022" */
function date(s) {
  const t = t1(s).toLowerCase().replace(/[.,]/g, " ").replace(/\s+/g, " ").trim(); if (!t) return "";
  if (/^(present|now|current|today|heden|heute|ongoing)$/.test(t)) return "Present";
  let m = t.match(/^(\d{1,2})[/\-. ]+((?:19|20)\d{2})$/) || (t.match(/^((?:19|20)\d{2})[/\-. ]+(\d{1,2})$/) || []).slice(0).reduce((a, x, i) => (i === 1 ? [a[0], a[1], x] : i === 2 ? [a[0], x, a[2]] : [x, "", ""]), null);
  if (m && +m[1] >= 1 && +m[1] <= 12) return `${MON[m[1] - 1]} ${m[2]}`;
  m = t.match(/^([a-zäé]{3,10})\s*'?((?:19|20)\d{2}|\d{2})$/); if (m) { const i = m[1] in MRE ? MRE[m[1]] : MON.findIndex((x) => m[1].startsWith(x.toLowerCase())); if (i >= 0) return `${MON[i]} ${m[2].length === 2 ? "20" + m[2] : m[2]}`; }
  m = t.match(/^((?:19|20)\d{2})$/); return m ? m[1] : t1(s);
}
const okDate = (s) => /^(Present|(?:[A-Z][a-z]{2} )?(?:19|20)\d{2})$/.test(s);
const when = (s) => { if (s === "Present") return 1e6; const m = String(s).match(/^(?:([A-Z][a-z]{2}) )?(\d{4})$/); return m ? +m[2] * 12 + (m[1] ? MON.indexOf(m[1]) : 0) : NaN; };
const span = (a, b) => [date(a), date(b)].filter(Boolean).join(" - ");
/* years worked, overlaps counted once */
function years(d, now = new Date()) {
  const n = now.getFullYear() * 12 + now.getMonth(), iv = d.jobs.map((j) => [when(date(j.from)), Math.min(j.now ? n : when(date(j.to)) || n, n)]).filter((x) => x[0] && x[1] >= x[0]).sort((a, b) => a[0] - b[0]);
  let tot = 0, end = 0; for (const [a, b] of iv) { const s = Math.max(a, end); if (b >= s) { tot += b - s + 1; end = b + 1; } } return tot / 12;
}

/* ───────── the resume itself ───────── */
const uid = () => Math.random().toString(36).slice(2, 9);
const EMPTY = () => ({ id: "b" + Date.now().toString(36) + uid().slice(0, 3), name: "My resume", role: "", occ: null, level: "mid", cc: "NL", ads: [], hide: [], look: "clean", eduFirst: false, contact: { name: "", email: "", phone: "", city: "", links: "" }, headline: "", summary: "", jobs: [], projects: [], skills: [], edu: [], certs: [], langs: [], more: [], sent: "", at: Date.now() });
const newJob = () => ({ id: uid(), title: "", org: "", place: "", from: "", to: "", now: false, bul: [] });
const arr = (x) => (Array.isArray(x) ? x : []), str = (x) => (typeof x === "string" ? x : typeof x === "number" ? String(x) : "");
/* anything read from storage or a backup is brought into shape first */
function sane(d) {
  const e = EMPTY(), o = { ...e }; if (!d || typeof d !== "object") return o;
  for (const k of ["id", "name", "role", "level", "cc", "look", "headline", "summary", "sent"]) if (typeof d[k] === "string") o[k] = d[k];
  o.occ = Number.isInteger(d.occ) ? d.occ : null; o.eduFirst = !!d.eduFirst; o.at = +d.at || Date.now(); o.hide = arr(d.hide).map(str).filter(Boolean);
  const c = d.contact || {}; for (const k in e.contact) o.contact[k] = str(c[k]);
  const job = (j) => ({ id: str(j.id) || uid(), title: str(j.title), org: str(j.org), place: str(j.place), from: str(j.from), to: str(j.to), now: !!j.now, bul: arr(j.bul).map(str) });
  o.jobs = arr(d.jobs).map(job); o.projects = arr(d.projects).map((j) => ({ id: str(j.id) || uid(), title: str(j.title), when: str(j.when), link: str(j.link), bul: arr(j.bul).map(str) }));
  o.skills = arr(d.skills).map((s) => ({ id: str(s.id) || uid(), g: str(s.g), items: str(s.items) })); o.edu = arr(d.edu).map((s) => ({ id: str(s.id) || uid(), what: str(s.what), where: str(s.where), when: str(s.when), note: str(s.note) }));
  o.certs = arr(d.certs).map((s) => ({ id: str(s.id) || uid(), name: str(s.name), when: str(s.when) })); o.langs = arr(d.langs).map((s) => ({ id: str(s.id) || uid(), l: str(s.l), v: str(s.v) })); o.more = arr(d.more).map((s) => ({ id: str(s.id) || uid(), h: str(s.h), text: str(s.text) }));
  o.ads = arr(d.ads).map((a) => ({ id: str(a.id) || uid(), t: str(a.t), text: str(a.text).slice(0, 9000) })).filter((a) => a.text);
  if (!["clean", "serif", "compact"].includes(o.look)) o.look = "clean"; if (!["entry", "mid", "senior", "lead"].includes(o.level)) o.level = "mid"; if (!["NL", "UK", "DE", "US", "EU"].includes(o.cc)) o.cc = "NL";
  return o;
}
const skillList = (d) => d.skills.flatMap((s) => s.items.split(/[,;\n]/).map(t1).filter(Boolean));
const bullets = (d) => [...d.jobs.flatMap((j, a) => j.bul.map((x, b) => ({ x: t1(x), a, b, k: "jobs", id: j.id }))), ...d.projects.flatMap((j, a) => j.bul.map((x, b) => ({ x: t1(x), a, b, k: "projects", id: j.id })))].filter((b) => b.x);
/* what shows a skill in use, against what only lists it */
const proofText = (d) => [d.summary, ...bullets(d).map((b) => b.x), ...d.jobs.map((j) => j.title), ...d.projects.map((p) => p.title)].join("\n");
const listText = (d) => [d.headline, skillList(d).join("\n"), ...d.certs.map((c) => c.name), ...d.edu.map((e) => e.what + " " + e.note), ...d.langs.map((l) => l.l), ...d.more.map((m) => m.text)].join("\n");
const status = (d, term, c) => (K.has((c && c.p) || proofText(d), term) ? "proof" : K.has((c && c.l) || listText(d), term) ? "list" : "no");

/* one list of blocks feeds the Word file, the PDF, the plain text and JobRadar */
function blocks(d) {
  const b = [{ t: "h1", x: t1(d.contact.name) || "Your name" }], c = d.contact, H = (x) => b.push({ t: "h2", x });
  if (t1(d.headline)) b.push({ t: "headline", x: t1(d.headline) });
  const con = [c.email, c.phone, c.city, ...c.links.split(/[\n,;]+/)].map(t1).filter(Boolean).map((x) => x.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")); if (con.length) b.push({ t: "contact", x: con.join(" | ") });
  if (t1(d.summary)) { H("Summary"); b.push({ t: "p", x: t1(d.summary), id: "s0" }); }
  const edu = () => { const l = d.edu.filter((e) => t1(e.what) || t1(e.where)); if (!l.length) return; H("Education"); for (const e of l) { b.push({ t: "h3", x: [e.what, e.where].map(t1).filter(Boolean).join(", ") }); if (t1(e.when)) b.push({ t: "meta", x: t1(e.when).split(/\s+-\s+|\s*–\s*/).map(date).join(" - ") }); if (t1(e.note)) b.push({ t: "p", x: t1(e.note) }); } };
  if (d.eduFirst) edu();
  const js = d.jobs.filter((j) => t1(j.title) || t1(j.org)); let n = 0;
  if (js.length) { H("Experience"); for (const j of js) { b.push({ t: "h3", x: [j.title, j.org].map(t1).filter(Boolean).join(", ") }); const m = [span(j.from, j.now ? "Present" : j.to), t1(j.place)].filter(Boolean).join(" | "); if (m) b.push({ t: "meta", x: m }); for (const x of j.bul) if (t1(x)) b.push({ t: "li", x: t1(x), id: "b" + n++ }); } }
  const ps = d.projects.filter((p) => t1(p.title)); if (ps.length) { H("Projects"); for (const p of ps) { b.push({ t: "h3", x: t1(p.title) }); const m = [t1(p.when), t1(p.link).replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")].filter(Boolean).join(" | "); if (m) b.push({ t: "meta", x: m }); for (const x of p.bul) if (t1(x)) b.push({ t: "li", x: t1(x), id: "b" + n++ }); } }
  const sk = d.skills.map((s) => ({ g: t1(s.g).replace(/:$/, ""), i: s.items.split(/[,;\n]/).map(t1).filter(Boolean) })).filter((s) => s.i.length);
  if (sk.length) { H("Skills"); for (const s of sk) b.push({ t: "p", x: (s.g ? s.g + ": " : "") + s.i.join(", "), bold: s.g ? s.g.length + 1 : 0 }); }
  if (!d.eduFirst) edu();
  const ce = d.certs.filter((x) => t1(x.name)); if (ce.length) { H("Certifications"); for (const x of ce) b.push({ t: "p", x: [x.name, date(x.when)].map(t1).filter(Boolean).join(", ") }); }
  const la = d.langs.filter((x) => t1(x.l)); if (la.length) { H("Languages"); b.push({ t: "p", x: la.map((x) => t1(x.l) + (t1(x.v) ? ` (${t1(x.v)})` : "")).join(", ") }); }
  for (const m of d.more) if (t1(m.h) && lines(m.text).length) { H(t1(m.h)); for (const l of lines(m.text)) b.push(J.isBul(l) ? { t: "li", x: J.unBul(l) } : { t: "p", x: l }); }
  return b;
}
const text = (d) => J.blocksText(blocks(d));

/* ───────── layout: the same lines go to the preview and the PDF ───────── */
const LOOK = {
  clean: { f: "H", css: "Helvetica,Arial,sans-serif", word: "Arial", s: 10.3, lh: 1.36, m: 51, gap: 1 },
  serif: { f: "T", css: "'Times New Roman',Times,serif", word: "Times New Roman", s: 11.2, lh: 1.3, m: 54, gap: 1 },
  compact: { f: "H", css: "Helvetica,Arial,sans-serif", word: "Arial", s: 10, lh: 1.25, m: 42, gap: 0.68 },
};
const code = (c) => { const n = c.codePointAt(0); return CP.get(n) || (n < 127 && n > 31) || (n > 159 && n < 256) ? CP.get(n) || n : 0; };
const SWAP = { "\u2010": "-", "\u2011": "-", "\u2212": "-", "\u00a0": " ", "\u2007": " ", "\u202f": " ", "\u200b": "", "\ufeff": "", "\u2192": "to", "ł": "l", "Ł": "L", "ı": "i", "đ": "d", "Đ": "D" };
/* characters the PDF fonts do not have are swapped for their closest plain letter */
function pdfText(s) { let o = ""; for (const c of String(s).normalize("NFC")) { if (code(c)) { o += c; continue; } const r = c in SWAP ? SWAP[c] : c.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); for (const x of r) o += code(x) ? x : ""; } return o.replace(/ {2,}/g, " "); }
const oddChars = (s) => [...new Set([...String(s).normalize("NFC")].filter((c) => !/\s/.test(c) && !code(c) && !(c in SWAP) && ![...c.normalize("NFD").replace(/[\u0300-\u036f]/g, "")].some(code)))];
const width = (s, f, z) => { let w = 0; for (const c of s) w += W[f][code(c) - 32] || 0; return (w * z) / 1000; };
function wrap(s, f, z, max) {
  const out = []; let l = "";
  for (let w of s.split(" ")) { while (width(w, f, z) > max) { let i = w.length - 1; while (i > 1 && width(w.slice(0, i), f, z) > max) i--; if (l) { out.push(l); l = ""; } out.push(w.slice(0, i)); w = w.slice(i); } const t = l ? l + " " + w : w; if (width(t, f, z) > max && l) { out.push(l); l = w; } else l = t; }
  if (l) out.push(l); return out;
}
/* a few lines on a last page are pulled back by using slightly less space, never smaller type */
/* the contact line breaks between items, not after a divider */
function wrapList(s, f, z, max) { const out = []; let l = ""; for (const p of s.split(" | ")) { const t = l ? l + " | " + p : p; if (l && width(t, f, z) > max) { out.push(l); l = p; } else l = t; } if (l) out.push(l); return out.flatMap((x) => wrap(x, f, z, max)); }
function layout(bl, look = "clean", cc = "NL") {
  const a = flow(bl, LOOK[look] || LOOK.clean, cc); if (a.n < 2 || a.last > 0.3 || look === "compact") return a;
  const L = LOOK[look] || LOOK.clean, b = flow(bl, { ...L, lh: L.lh - 0.1, gap: L.gap * 0.62, m: L.m - 5 }, cc); return b.n < a.n ? { ...b, tight: true } : a;
}
function flow(bl, L, cc) {
  const PW = cc === "US" ? 612 : 595.28, PH = cc === "US" ? 792 : 841.89, M = L.m, F = L.f, B = L.f + "B", s = L.s, max = PW - 2 * M, g = L.gap;
  const ST = { h1: [B, s * 1.95, 0, 2, "#111418"], headline: [F, s * 1.2, 1, 2, "#111418"], contact: [F, s * 0.95, 2, 4, "#3a4046"], h2: [B, s * 1.14, 13, 5, "#111418"], h3: [B, s * 1.02, 6.5, 0.5, "#111418"], meta: [F, s * 0.95, 0, 2.5, "#3a4046"], p: [F, s, 0, 3, "#1c2024"], li: [F, s, 0, 2.6, "#1c2024"] };
  const pages = [[]], rules = [[]]; let y = M, pg = 0; const next = () => { pages.push([]); rules.push([]); pg++; y = M; };
  const items = bl.map((b, i) => { const [f, z, pre, post, col] = ST[b.t], ind = b.t === "li" ? s * 1.15 : 0; return { b, f, z, col, ind, pre: (b.t === "h3" && i && bl[i - 1].t === "h2" ? 1.5 : pre) * g, post: post * g, lh: z * (b.t === "h1" ? 1.2 : L.lh), ls: b.t === "contact" ? wrapList(pdfText(b.x), f, z, max) : wrap(pdfText(b.x), f, z, max - ind) }; });
  const need = (i) => { const it = items[i]; let h = it.pre + it.ls.length * it.lh; if (/^h[23]$|^meta$/.test(it.b.t)) { h += it.post + (it.b.t === "h2" ? 4 : 0); if (items[i + 1]) h += /^h3$|^meta$/.test(items[i + 1].b.t) ? need(i + 1) : items[i + 1].pre + Math.min(2, items[i + 1].ls.length) * items[i + 1].lh; } else if (it.ls.length > 3) h = it.pre + 2 * it.lh; return h; };
  items.forEach((it, i) => {
    if (y > M) y += it.pre; if (y - (y > M ? it.pre : 0) + need(i) > PH - M && y > M) next();
    it.ls.forEach((l, k) => {
      if (y + it.lh > PH - M + 1) next();
      const base = y + it.z * 0.8 + (it.lh - it.z) / 2; let x = M + it.ind;
      if (it.b.t === "li" && !k) pages[pg].push({ x: M + s * 0.2, y: base, f: it.f, z: it.z, col: it.col, s: "•" });
      if (it.b.bold && !k) { const h = pdfText(it.b.x.slice(0, it.b.bold)), hb = l.slice(0, h.length); pages[pg].push({ x, y: base, f: B, z: it.z, col: it.col, s: hb + (l.length > h.length ? " " : "") }); x += width(hb + " ", B, it.z); const rest = l.slice(h.length + 1); if (rest) pages[pg].push({ x, y: base, f: it.f, z: it.z, col: it.col, s: rest, tail: 1 }); }
      else pages[pg].push({ x, y: base, f: it.f, z: it.z, col: it.col, s: l, id: it.b.id, link: it.b.t === "contact" || it.b.t === "meta" });
      y += it.lh;
    });
    if (it.b.t === "h2") { rules[pg].push({ x: M, y: y + 1.5, w: max }); y += 4; }
    y += it.post;
  });
  const fill = pages.length === 1 ? (y - M) / (PH - 2 * M) : 1, last = (y - M) / (PH - 2 * M);
  return { pages, rules, w: PW, h: PH, css: L.css, n: pages.length, fill, last };
}
/* links inside a printed line */
const LINK = /[\w.+-]+@[\w-]+\.[\w.-]+\w|(?:[a-z0-9-]+\.)+(?:com|online|io|dev|me|nl|net|design|co|org|eu|de|uk|app|ai|in)(?:\/[^\s|,]*)?/gi;
const linksIn = (it) => [...it.s.matchAll(LINK)].map((m) => ({ x: it.x + width(it.s.slice(0, m.index), it.f, it.z), w: width(m[0], it.f, it.z), u: /@/.test(m[0]) ? "mailto:" + m[0] : "https://" + m[0] }));
const xe = J.esc;
function svg(lay, i) {
  const P = lay.pages[i]; return `<svg class="page" viewBox="0 0 ${lay.w} ${lay.h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Page ${i + 1}"><rect width="100%" height="100%" fill="#fff"/><g font-family="${lay.css}">${P.map((t) => `<text x="${t.x.toFixed(1)}" y="${t.y.toFixed(1)}" font-size="${t.z.toFixed(2)}" fill="${t.col}"${/B$/.test(t.f) ? ' font-weight="700"' : ""}${t.s.length > 3 ? ` textLength="${width(t.s.trimEnd(), t.f, t.z).toFixed(1)}"` : ""}>${xe(t.s.trimEnd())}</text>`).join("")}</g>${lay.rules[i].map((r) => `<path d="M${r.x} ${r.y.toFixed(1)}h${r.w}" stroke="#8b9299" stroke-width=".6"/>`).join("")}</svg>`;
}
/* a plain PDF with real, selectable text in reading order, which is what hiring systems need */
function pdf(d) {
  const lay = layout(blocks(d), d.look, d.cc), fonts = ["H", "HB", "T", "TB"], base = { H: "Helvetica", HB: "Helvetica-Bold", T: "Times-Roman", TB: "Times-Bold" }, obj = [], add = (s) => obj.push(s);
  const ps = (s) => { let o = "("; for (const c of s) { const n = code(c); if (!n) continue; const x = String.fromCharCode(n); o += /[()\\]/.test(x) ? "\\" + x : n > 126 ? "\\" + n.toString(8).padStart(3, "0") : x; } return o + ")"; };
  const utf = (s) => "<FEFF" + [...Array(s.length)].map((_, i) => s.charCodeAt(i).toString(16).padStart(4, "0")).join("").toUpperCase() + ">";
  const N = lay.pages.length, first = 3 + fonts.length, r = (n) => n.toFixed(2);
  add(`<</Type/Catalog/Pages 2 0 R/Lang(en-${d.cc === "US" ? "US" : "GB"})/ViewerPreferences<</DisplayDocTitle true>>>>`);
  add(`<</Type/Pages/Count ${N}/Kids[${lay.pages.map((_, i) => `${first + i * 2} 0 R`).join(" ")}]>>`);
  for (const f of fonts) add(`<</Type/Font/Subtype/Type1/BaseFont/${base[f]}/Encoding/WinAnsiEncoding>>`);
  lay.pages.forEach((P, i) => {
    let c = "BT\n", x0 = 0, y0 = 0, cur = "";
    for (const t of P) { const st = `/${t.f} ${r(t.z)} Tf ${t.col.slice(1).match(/../g).map((h) => (parseInt(h, 16) / 255).toFixed(3)).join(" ")} rg`, x = t.x, y = lay.h - t.y; if (st !== cur) { c += st + "\n"; cur = st; } c += `${r(x - x0)} ${r(y - y0)} Td ${ps(t.s)} Tj\n`; x0 = +r(x0 + +r(x - x0)); y0 = +r(y0 + +r(y - y0)); }
    c += "ET\n0.545 0.573 0.6 RG 0.6 w\n" + lay.rules[i].map((q) => `${r(q.x)} ${r(lay.h - q.y)} m ${r(q.x + q.w)} ${r(lay.h - q.y)} l S\n`).join("");
    const an = P.filter((t) => t.link).flatMap((t) => linksIn(t).map((l) => `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${r(l.x)} ${r(lay.h - t.y - 3)} ${r(l.x + l.w)} ${r(lay.h - t.y + t.z)}]/A<</S/URI/URI${ps(l.u)}>>>>`));
    add(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${lay.w} ${lay.h}]/Resources<</Font<<${fonts.map((f, k) => `/${f} ${3 + k} 0 R`).join("")}>>>>/Contents ${first + i * 2 + 1} 0 R${an.length ? `/Annots[${an.join("")}]` : ""}>>`);
    add(`<</Length ${c.length}>>\nstream\n${c}endstream`);
  });
  const nm = t1(d.contact.name) || "Resume"; add(`<</Title${utf(nm + ", " + (d.cc === "US" ? "Resume" : "CV"))}/Author${utf(nm)}>>`);
  let o = "%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n"; const off = obj.map((s, i) => { const p = o.length; o += `${i + 1} 0 obj\n${s}\nendobj\n`; return p; }), at = o.length;
  o += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${off.map((p) => String(p).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<</Size ${obj.length + 1}/Root 1 0 R/Info ${obj.length} 0 R>>\nstartxref\n${at}\n%%EOF`;
  const u = new Uint8Array(o.length); for (let i = 0; i < o.length; i++) u[i] = o.charCodeAt(i); return u;
}
const word = (d) => { const L = LOOK[d.look] || LOOK.clean; return J.docx(blocks(d), `${t1(d.contact.name)}, ${d.cc === "US" ? "Resume" : "CV"}`, { font: L.word, size: L.s, tight: d.look === "compact" || !!layout(blocks(d), d.look, d.cc).tight, us: d.cc === "US" }); };
const fileName = (d, ext) => [d.contact.name, d.role || d.headline, d.cc === "US" ? "Resume" : "CV"].map((s) => t1(s).replace(/[^\p{L}\p{N} .-]+/gu, " ").replace(/\s+/g, " ").trim()).filter(Boolean).join(" ").replace(/ /g, "-").slice(0, 80) + "." + ext;

/* ───────── writing coach ───────── */
const VERBS = { made: "Built Created Designed Developed Launched Wrote Set~up Produced Installed Introduced", improved: "Cut Reduced Raised Shortened Improved Simplified Fixed Doubled Halved Replaced", led: "Led Managed Ran Trained Coached Hired Coordinated Supervised Organised Planned", found: "Analysed Researched Tested Measured Compared Mapped Found Audited Forecast Reviewed", helped: "Advised Supported Treated Taught Served Answered Solved Resolved Presented Explained", sold: "Sold Won Closed Negotiated Grew Renewed Bought Sourced Delivered Handled" };
for (const k in VERBS) VERBS[k] = VERBS[k].split(" ").map((v) => v.replace("~", " "));
const PAST = new Set("led ran built wrote cut won grew made taught set sold drew kept held found brought oversaw drove took gave met spoke shot sang chose began put sent spent rebuilt rewrote redrew forecast broke bought caught dealt fed fought got hit laid left lent lit paid read rode sought shut split stood swept thought threw told understood upheld wove saw co-led cofounded co-founded".split(" "));
const BASE = "lead run build write manage design develop create analyse analyze plan coordinate teach support train sell own advise maintain test research review deliver handle prepare supervise report treat serve drive cook clean install repair monitor organise organize negotiate present answer solve coach recruit audit forecast produce edit translate assist help conduct mentor draft map measure track set oversee keep make work operate process automate model".split(" ");
const isVerb = (w, now) => { const x = norm(w).replace(/[^a-z-]/g, ""); return PAST.has(x) || (/ed$/.test(x) && x.length > 3) || (now && BASE.includes(x)); };
function gerund(v) {
  const [a, ...r] = v.split(" "), x = a.toLowerCase(), G = { led: "leading", ran: "running", built: "building", wrote: "writing", cut: "cutting", won: "winning", grew: "growing", made: "making", taught: "teaching", set: "setting", sold: "selling", drew: "drawing", kept: "keeping", held: "holding", found: "finding", brought: "bringing", bought: "buying", forecast: "forecasting", oversaw: "overseeing", took: "taking", gave: "giving", met: "meeting", sent: "sending", rebuilt: "rebuilding", rewrote: "rewriting", chose: "choosing", put: "putting" };
  return [G[x] || (/ied$/.test(x) ? x.slice(0, -3) + "ying" : /ed$/.test(x) ? x.slice(0, -2) + "ing" : x + "ing"), ...r].join(" ");
}
const lo = (s) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s), up = (s) => s.charAt(0).toUpperCase() + s.slice(1), end = (s) => t1(s).replace(/[.,;:]+$/, "");
/* lines put together from the person's own answers. Nothing is added */
function compose({ verb, what, how, result }) {
  const v = up(t1(verb)), w = lo(end(what)), h = end(how), r = end(result), out = []; if (!v || !w) return out;
  const H = h ? " " + (/^(with|by|using|in|through|from|for|across|on|after|based|via|and)\b/i.test(h) ? lo(h) : "with " + h) : "", past = r && isVerb(r.split(" ")[0]);
  if (r) {
    if (past) { out.push(`${up(r)} by ${gerund(v)} ${w}${H}`); out.push(`${v} ${w}${H}, which ${lo(r)}`); out.push(`${v} ${w}${H} and ${lo(r)}`); }
    else { out.push(`${v} ${w}${H}: ${lo(r)}`); out.push(`${v} ${w}${H}. ${up(r)}`); }
  } else out.push(`${v} ${w}${H}`);
  return [...new Set(out)];
}
/* plain words for the ones that make text sound like a template */
const PLAIN = { leveraged: "used", leveraging: "using", leverage: "use", spearheaded: "led", spearheading: "leading", utilised: "used", utilized: "used", utilising: "using", utilizing: "using", utilise: "use", utilize: "use", orchestrated: "ran", orchestrating: "running", streamlined: "simplified", streamlining: "simplifying", streamline: "simplify", fostered: "built", fostering: "building", foster: "build", harnessed: "used", harnessing: "using", harness: "use", empowered: "helped", empowering: "helping", elevated: "raised", elevating: "raising", showcased: "showed", showcasing: "showing", underscored: "showed", robust: "reliable", seamless: "smooth", seamlessly: "smoothly", pivotal: "important", bespoke: "custom", "end-to-end": "full", "cutting-edge": "new", "state-of-the-art": "modern", innovative: "new", holistic: "complete", meticulous: "careful", meticulously: "carefully", revolutionized: "changed", revolutionised: "changed", transformative: "large", navigated: "handled", dynamic: "", passionate: "" };
const WEAK = [[/^(?:was |were |am |been )?responsible for (\w+ing)?\b/i, "Say what you did, not what your job was"], [/^(?:duties|tasks|responsibilities) (?:include|were)/i, "Say what you did, not what your job was"], [/^(?:helped|assisted)(?: with| in| to)?\b/i, "Name your own part: what did you do yourself?"], [/^(?:worked|working) (?:on|with|as|in)\b/i, "“Worked on” hides your part. Start with what you did"], [/^(?:involved in|participated in|contributed to|took part in|exposed to|familiar with)\b/i, "Name your own part: what did you do yourself?"]];
const VAGUE = /\b(various|several|multiple|numerous|many different|a (?:lot|number|variety) of|etc\.?|and so on|significantly|greatly|effectively|efficiently|successfully|excellent|strong communication|hard[- ]working|team player|go-getter|think outside|self[- ]starter|motivated|highly skilled|best practices?)\b/i;
/* words from the role itself ("landscape architect") are never flagged */
const allowed = (d, w) => { const p = K.family(d.role), t = norm([d.role, d.headline, ...skillList(d), ...(p ? p.skills : [])].join(" ")); return t.includes(norm(w)); };
function style(items, d) { return J.writingCheck(items, "").map((i) => (i.words ? { ...i, words: i.words.filter((w) => !allowed(d, w)) } : i)).filter((i) => !i.words || i.words.length).map((i) => (i.words ? { ...i, t: `Overused word: ${i.words.join(", ")}` } : i)); }
function fixWords(s, ws) { let o = s; for (const w of ws) { if (!(norm(w) in PLAIN)) continue; const r = PLAIN[norm(w)]; o = o.replace(new RegExp("\\b" + w.replace(/[-\s]/g, "[-\\s]") + "\\b", "gi"), (m) => (/^[A-Z]/.test(m) ? up(r) : r)); } o = t1(o).replace(/\ba (?=[aeio])/gi, (m) => m[0] + "n ").replace(/\ban (?=[bcdfgjklmnpqrstvwxyz])/gi, (m) => m[0] + " "); return up(o); }
/* what to change in one line: most useful first */
function coach(x, d, o = {}) {
  const s = t1(x), out = []; if (!s) return out; const n = words(s), f = s.split(" ")[0], num = /\d|\b(?:doubled|halved|tripled|two|three|four|five|six|seven|eight|nine|ten|twelve|dozen|hundred|thousand|million)\b/i.test(s);
  const w = WEAK.find(([re]) => re.test(s));
  if (w) { const m = s.match(/^(?:was |were )?responsible for (\w+ing) (.*)$/i), p = m && ungerund(m[1]); out.push({ k: "start", t: w[1], fix: p ? `${up(p)} ${m[2]}` : "" }); }
  else if (/^(i|my|we|our)\b/i.test(s)) out.push({ k: "i", t: "Leave out “I” and “my”. Start with the verb", fix: /^i (?:have |also )?(\w+)/i.test(s) && isVerb(s.replace(/^i (?:have |also )?/i, "").split(" ")[0]) ? up(s.replace(/^i (?:have |also )?/i, "")) : "" });
  else if (/ing$/i.test(f) && ungerund(f)) out.push({ k: "start", t: `Start with “${up(ungerund(f))}”, not “${f}”`, fix: up(ungerund(f)) + s.slice(f.length) });
  else if (!isVerb(f, o.now) && !/^\d/.test(f) && !(/ly$/.test(f) && isVerb(s.split(" ")[1] || "", o.now))) out.push({ k: "start", t: "Start with a verb: what did you do?" });
  for (const i of style([{ id: "x", text: s }], d)) { if (i.type === "word") { const fx = fixWords(s, i.words); out.push({ k: "word", t: `${i.words.map((q) => "“" + q + "”").join(", ")} reads like a template`, fix: fx !== s ? fx : "" }); } else if (i.type === "dash") out.push({ k: "dash", t: "Long dashes are a known sign of AI text", fix: J.plainPunct(s) }); else if (i.type === "pattern") out.push({ k: "pat", t: i.t }); }
  if (/,\s+(?:thereby |thus )?(ensuring|resulting in|leading to|enabling|driving|enhancing|allowing|contributing to|demonstrating|highlighting|facilitating)\b/i.test(s)) out.push({ k: "tail", t: "Ends in “, …ing”, a typical AI pattern. Say the result directly" });
  if (!num) out.push({ k: "num", t: "No number yet. How many, how much, how often?" });
  const v = s.match(VAGUE); if (v) out.push({ k: "vague", t: `“${v[0]}” is vague. Give the number or the example` });
  if (n > 32) out.push({ k: "long", t: `${n} words. Cut to 30 or fewer, or split it` }); else if (n < 6) out.push({ k: "short", t: "Very short. Add how you did it or what changed" });
  return out;
}
function ungerund(w) { const G = { managing: "managed", leading: "led", running: "ran", building: "built", writing: "wrote", making: "made", teaching: "taught", setting: "set", selling: "sold", overseeing: "oversaw", keeping: "kept", holding: "held", finding: "found", planning: "planned", controlling: "controlled", growing: "grew", driving: "drove", buying: "bought", cutting: "cut", giving: "gave", taking: "took", drawing: "drew", dealing: "dealt", meeting: "met", bringing: "brought", mapping: "mapped", shipping: "shipped", scheduling: "scheduled", handling: "handled" }, x = w.toLowerCase(); if (G[x]) return G[x]; if (!/^[a-z]{3,}ing$/.test(x) || /^(engineering|marketing|accounting|nursing|cleaning|training|testing|weekly|morning|evening|existing|incoming|outgoing|during|spring|building|programming|housing|banking|consulting)$/.test(x)) return /^(training|testing|cleaning)$/.test(x) ? x.slice(0, -3) + "ed" : ""; const r = x.slice(0, -3); return /y$/.test(r) && !/[aeiou]y$/.test(r) ? r.slice(0, -1) + "ied" : r + "ed"; }

/* a first summary, put together from what is already filled in */
function summaries(d, plan) {
  const y = years(d), role = t1(d.headline || d.role), out = []; if (!role) return out; const c = { p: proofText({ ...d, summary: "" }), l: "" };
  const top = [...new Set([...(plan ? plan.items.filter((x) => /top|core|tools/.test(x.g)).map((x) => x.term) : []), ...skillList(d)])].filter((t) => K.has(c.p, t)).filter((t) => !norm(role).includes(norm(t))).slice(0, 5), sk = J.joinList(top.slice(0, 4).map(low1)), orgs = [...new Set(d.jobs.map((j) => t1(j.org)).filter(Boolean))].slice(0, 2);
  const best = bullets(d).map((b) => b.x).filter((x) => /\d/.test(x) && words(x) <= 30).sort((a, b) => (b.match(/\d+\s?%|[€£$]\s?\d|from .*\d.* to /g) || []).length - (a.match(/\d+\s?%|[€£$]\s?\d|from .*\d.* to /g) || []).length)[0];
  const yr = y >= 1.5 ? `${Math.floor(y + 0.2)} years of experience` : "", B = best ? ` ${end(best)}.` : "";
  if (yr) out.push(`${role} with ${yr}${sk ? ` in ${sk}` : ""}.${orgs.length ? ` Worked at ${J.joinList(orgs)}.` : ""}${B}`);
  if (sk) out.push(`${role} who works with ${sk}.${B}${yr ? ` ${up(yr)}${orgs.length ? `, most recently at ${orgs[0]}` : ""}.` : ""}`);
  if (!out.length) out.push(`${role}.${B}`); return [...new Set(out)];
}
const low1 = (t) => (/^[A-Z][a-z]+(?: [a-z&-]+)*$/.test(t) && !/^(Python|Figma|Excel|Tableau|Agile|Scrum|Docker|Azure|Jira|Miro|Maze|Spark|Kafka|Looker|Snowflake|Databricks|Terraform|Dutch|English|German|Java|React|Git|Linux|Photoshop|Illustrator|Salesforce|Opera|Epic)\b/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);

/* ───────── the final test ───────── */
/* reads the finished files back the way a hiring system does, and compares */
const squash = (s) => norm(s).replace(/[^a-z0-9]+/g, " ").trim();
async function test(d, plan, readPdf) {
  const bl = blocks(d), want = squash(bl.map((b) => pdfText(b.x)).join(" ")).split(" "), out = [], add = (g, ok, t, how, go, soft) => out.push({ g, ok: !!ok, t, how, go, soft: !!soft });
  let txt = "", P = null; try { const f = word(d); txt = await J.readDocx(f.buffer.slice(f.byteOffset, f.byteOffset + f.byteLength)); P = J.parseResume(txt); } catch { P = null; }
  const c = d.contact, S = P ? P.sections : [], ex = S.filter((s) => s.key === "experience").flatMap((s) => J.parseRoles(s.lines)), js = d.jobs.filter((j) => t1(j.title) || t1(j.org)), bn = js.reduce((n, j) => n + j.bul.filter((x) => t1(x)).length, 0), keys = new Set(S.map((s) => s.key));
  const mail = /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(t1(c.email)), tel = /\+?\d[\d\s().-]{7,}/.test(c.phone);
  add("ats", P && t1(c.name) && P.name === t1(c.name) && mail && P.contact.includes(t1(c.email)) && tel && P.contact.includes(t1(c.phone)), "Name, email and phone are read correctly", !t1(c.name) ? "Add your name" : !mail ? "Add a valid email address" : !tel ? "Add a phone number, with country code" : "Your name should be on its own line", "contact");
  add("ats", t1(c.city), "City and country are there", "Recruiters filter on place. Add city and country, no street", "contact");
  add("ats", js.length && ex.length === js.length && ex.reduce((n, r) => n + r.bullets.length, 0) === bn && js.every((j) => t1(j.title) && t1(j.org) && j.bul.some((x) => t1(x))), js.length ? `All ${js.length} ${js.length === 1 ? "job" : "jobs"} and ${bn} bullets are found` : "Jobs are found", !js.length ? "Add at least one job" : js.some((j) => !t1(j.title) || !t1(j.org)) ? "Every job needs a title and an employer" : "Give every job at least one bullet, so systems can tell jobs apart", "jobs");
  const bad = js.filter((j) => !okDate(date(j.from)) || (!j.now && !okDate(date(j.to)))), wrong = js.filter((j) => !j.now && when(date(j.to)) < when(date(j.from)));
  const ends = js.map((j) => (j.now ? 1e6 : when(date(j.to)))), order = ends.every((e, i) => !i || !(e > ends[i - 1]));
  add("ats", js.length && !bad.length && !wrong.length && order, "Dates are complete and newest comes first", !js.length ? "Add at least one job" : bad.length ? `Dates missing or unclear at ${t1(bad[0].org) || t1(bad[0].title) || "a job"}. Write them as Mar 2022` : wrong.length ? `The end date is before the start date at ${t1(wrong[0].org)}` : "Put your latest job first", "jobs");
  add("ats", keys.has("experience") && keys.has("skills") && keys.has("education"), "Experience, skills and education have standard headings", "Add " + J.joinList([["experience", "experience"], ["skills", "skills"], ["education", "education"]].filter(([k]) => !keys.has(k)).map((x) => x[1])), !keys.has("skills") ? "skills" : !keys.has("education") ? "edu" : "jobs");
  const rw = K.plain(d.role).split(" ").filter((w) => w.length > 1); add("ats", rw.length && rw.every((w) => norm(d.headline).includes(w)), "The job title you want is under your name", d.role ? `Use “${t1(d.role)}” in your headline` : "Choose a job title first", d.role ? "summary" : "role");
  const main = plan ? plan.items.filter((x) => /top|core|tools/.test(x.g)).slice(0, 15) : [], cc = { p: proofText(d), l: listText(d) }, st = main.map((x) => status(d, x.term, cc)), hit = st.filter((s) => s !== "no").length, pr = st.filter((s) => s === "proof").length;
  if (main.length) { add("ats", hit / main.length >= 0.6, `${hit} of the ${main.length} main keywords are in it`, "Aim for 60%. Add only what you have really done", "keys"); if (hit) add("ats", pr / hit >= 0.5, `${pr} of those ${hit} are shown in your work, not just listed`, "Use the word in the bullet where you did it", "keys"); }
  let pt = null; if (readPdf) try { pt = await readPdf(pdf(d)); } catch { pt = null; }
  const dt = squash(pdfText(txt)), miss = want.filter((w) => w && !dt.includes(w)), pw = pt === null ? null : squash(pt.replace(/•/g, " ")).split(" ");
  add("ats", P && !miss.length && (pw === null || pw.join("") === want.join("")), pw === null ? "The Word file reads back word for word" : "The Word and PDF files read back word for word", "Some text did not survive. Remove unusual symbols", "more");
  if (pdfText(c.name) !== t1(c.name).normalize("NFC")) add("ats", false, `The PDF writes your name as ${pdfText(c.name)}`, "The Word file keeps the original letters. Use that one if it matters to you", "contact", true);
  const odd = oddChars(bl.map((b) => b.x).join(" ")); add("ats", !odd.length, "No symbols that systems can't read", `Remove ${odd.slice(0, 6).join(" ")}`, "jobs");
  const lay = layout(bl, d.look, d.cc), y = years(d), lim = y < 5 && (d.cc === "NL" || d.cc === "US") ? 1 : 2;
  add("ats", lay.n <= 2, `${lay.n} ${lay.n === 1 ? "page" : "pages"}`, "Cut to two pages. Shorten the oldest jobs first", "jobs"); if (lay.n === 2 && lim === 1) add("ats", false, "One page suits under 5 years of experience", "Try the compact style or cut older bullets", "finish", true); else if (lay.n === 2 && lay.last < 0.25) add("ats", false, "The second page is almost empty", "Trim a few lines to fit one page, or use the compact style", "finish", true);

  const bs = bullets(d), items = [...(t1(d.summary) ? [{ id: "s0", text: t1(d.summary) }] : []), ...bs.map((b, i) => ({ id: "b" + i, text: b.x }))], iss = style(items, d), at = (i) => (i.id === "s0" ? "summary" : bs[+i.id.slice(1)] ? bs[+i.id.slice(1)].k + ":" + bs[+i.id.slice(1)].id : "jobs"), of = (...k) => iss.filter((i) => k.includes(i.type));
  const H = (list, ok, how) => add("human", !list.length, ok, list.length ? how(list) : "", list.length ? at(list[0]) : "jobs"); if (!bs.length) return { items: out, text: txt, pages: lay.n, score: main.length ? hit / main.length : 0 };
  H(of("word"), "No template words", (l) => `${l.length} ${l.length === 1 ? "line has" : "lines have"} one: ${[...new Set(l.flatMap((i) => i.words))].slice(0, 4).join(", ")}`);
  H(of("dash", "pattern", "tail", "triad"), "No patterns that AI text is known for", (l) => l[0].t);
  H(of("repeat"), "Lines start in different ways", (l) => l[0].t); H(of("even"), "Short and long lines are mixed", (l) => l[0].t);
  const nn = bs.filter((b) => /\d/.test(b.x)).length; add("human", nn / bs.length >= 0.4, `${nn} of ${bs.length} bullets have a number of your own`, "Specific facts are what a template can't have. Aim for 4 in 10", "jobs");
  const wk = bs.filter((b) => coach(b.x, d, { now: b.k === "jobs" && d.jobs[b.a].now }).some((i) => /^(start|i)$/.test(i.k))); add("human", !wk.length, "Every bullet starts with what you did", `${wk.length} ${wk.length === 1 ? "bullet doesn't" : "bullets don't"} yet`, wk.length ? wk[0].k + ":" + wk[0].id : "jobs");
  const dup = bs.filter((b, i) => bs.findIndex((x) => squash(x.x) === squash(b.x)) !== i); if (dup.length) add("human", false, "No line appears twice", "The same bullet is used more than once", dup[0].k + ":" + dup[0].id);
  const all = items.map((i) => i.text).join(" "), ise = (all.match(/\b(?:analys|organis|optimis|prioritis|standardis|recognis|centralis|minimis|maximis)(?:e|ed|ing)\b|\bcolour|\bprogramme\b|\bbehaviour/gi) || []).length, ize = (all.match(/\b(?:analyz|organiz|optimiz|prioritiz|standardiz|recogniz|centraliz|minimiz|maximiz)(?:e|ed|ing)\b|\bcolor\b|\bbehavior/gi) || []).length;
  add("human", !(ise && ize), "One kind of English throughout", "British and American spelling are mixed", "jobs");
  return { items: out, text: txt, pages: lay.n, score: main.length ? hit / main.length : 0 };
}

/* ───────── importing an existing resume ───────── */
const D1 = "(?:(?:jan|feb|mar|mrt|apr|may|mei|jun|jul|aug|sep|oct|okt|nov|dec)[a-z]*\\.?[ ,]*'?|\\d{1,2}[/.-])?(?:19|20)\\d{2}", RANGE = new RegExp(`(${D1})\\s*(?:-|–|—|to|until|tot|bis)\\s*(${D1}|present|now|current|today|heden|heute|ongoing)`, "i"), ONE = new RegExp(D1, "i");
const TITLE = /design|analy|scien|engineer|develop|manage|research|consult|specialist|lead|architect|product|director|strateg|writer|market|owner|\bux\b|\bui\b|nurse|teacher|account|driver|cook|chef|officer|assistant|coordinat|administrat|technician|operator|therap|lawyer|mechanic|electric|worker|clerk|sales|executive|associate|agent|advis|planner|buyer|controller|audit|recruit|train|coach|editor|supervisor|intern|student|founder|freelanc|partner|head|chief|representative|programmer|doctor|pharmac|receptio|cashier|barista|waiter/i;
function splitHead(head) {
  let l = head.join(" | "), from = "", to = "", now = false; const m = l.match(RANGE);
  if (m) { from = date(m[1]); to = date(m[2]); if (to === "Present") { now = true; to = ""; } l = l.replace(m[0], " | "); } else { const o = l.match(ONE); if (o) { from = date(o[0]); l = l.replace(o[0], " | "); } }
  let p = l.replace(/\(\s*\|?\s*\)/g, " ").split(/\s*\|\s*|\s{2,}|\s+[–—·•]\s+|\s+-\s+|\s+(?:at|@|bij)\s+/).map((s) => t1(s).replace(/^[,()\s-]+|[,(\s-]+$/g, "")).filter((s) => /[a-z]/i.test(s));
  if (p.length < 3) p = p.flatMap((s) => (TITLE.test(s) || p.length === 1 ? s.split(/\s*,\s*/) : [s])).filter(Boolean);
  let i = p.findIndex((s) => TITLE.test(s)); if (i < 0) i = 0; const title = p.splice(i, 1)[0] || ""; let org = p.shift() || "", place = p.join(", ");
  const q = !place && org.match(/^(.+?),\s*([^,\d]+(?:, [^,\d]+)?)$/); if (q && !/\b(inc|ltd|llc|b\.?v|n\.?v|gmbh|ag|plc|co)\b/i.test(q[2])) { org = q[1]; place = q[2]; }
  return { title, org, place, from, to, now };
}
function fromText(raw, name) {
  const d = EMPTY(), P = J.parseResume(J.tidyImport(raw)), c = P.contact.split("|").map(t1).filter(Boolean); d.name = name || "My resume"; d.contact.name = P.name; d.headline = d.role = P.headline;
  const rest = []; for (const x of c) { const e = x.match(/[\w.+-]+@[\w-]+\.[\w.]+/); if (e) { d.contact.email = d.contact.email || e[0]; const r = t1(x.replace(e[0], "")); if (r.length > 3) rest.push(r); } else rest.push(x); }
  const links = []; for (const x of rest) { const t = x.match(/\+?\d[\d\s().-]{7,}\d/); if (t && !d.contact.phone) { d.contact.phone = t1(t[0]); const r = t1(x.replace(t[0], "").replace(/phone|tel|mobile|:/gi, "")); if (r.length > 3 && !/\d{4}/.test(r)) d.contact.city = d.contact.city || r; } else if (/https?:|www\.|linkedin|github|behance|dribbble|\.[a-z]{2,6}(?:\/|$)/i.test(x)) links.push(...x.split(/\s+/).filter((q) => /\./.test(q))); else d.contact.city = d.contact.city || x.replace(/^(?:address|location|city)\s*:\s*/i, ""); }
  d.contact.links = links.join("\n");
  for (const s of P.sections) {
    const ls = s.lines.map((x) => x.trimEnd()).filter((x) => x.trim());
    if (s.key === "summary") d.summary = t1([d.summary, ...ls.map(J.unBul)].join(" "));
    else if (s.key === "experience") for (const r of J.parseRoles(s.lines)) d.jobs.push({ ...newJob(), ...splitHead(r.head), bul: r.bullets.map(t1) });
    else if (s.key === "skills") for (const l of ls) { const x = J.unBul(l), m = x.match(/^([^:,]{2,30}):\s*(.+)$/); if (m) d.skills.push({ id: uid(), g: t1(m[1]), items: m[2].replace(/\s*[|•·;]\s*/g, ", ").replace(/\.$/, "") }); else { let q = d.skills.find((k) => !k.g); if (!q) d.skills.push((q = { id: uid(), g: "", items: "" })); q.items = [q.items, x.replace(/\s*[|•·;]\s*/g, ", ")].filter(Boolean).join(", "); } }
    else if (s.key === "education") { let cur = null; for (const l of ls) { const x = t1(J.unBul(l)), dt = x.match(RANGE) || x.match(ONE), bare = t1(x.replace(dt ? dt[0] : "", "").replace(/[|()–—]/g, " ")).replace(/^[,\s-]+|[,\s-]+$/g, ""); if (dt && bare.length < 3 && cur) { cur.when = cur.when || dt[0].replace(/\s*[–—]\s*/, " - "); continue; } if (!cur || (cur.what && (cur.when || J.isBul(l) || /bachelor|master|\bb\.?sc|\bm\.?sc|\bb\.?a\b|\bm\.?a\b|phd|diploma|degree|mba|b\.?tech/i.test(x)))) { cur = { id: uid(), what: "", where: "", when: "", note: "" }; d.edu.push(cur); } if (dt) cur.when = dt[0].replace(/\s*[–—]\s*/, " - "); if (!cur.what) { const p = bare.split(/\s{2,}|\s*,\s*|\s+at\s+|\s+-\s+/).filter(Boolean); cur.what = p.shift() || bare; cur.where = p.join(", "); } else if (!cur.where) cur.where = bare; else cur.note = t1(cur.note + " " + bare); } }
    else if (/^project|projects?$/i.test(s.title)) { const rs = J.parseRoles(s.lines); for (const r of rs) { const h = r.head.join(" | "), u = h.match(LINK), w = h.match(RANGE) || h.match(ONE); d.projects.push({ id: uid(), title: t1(h.replace(u ? u[0] : "", "").replace(w ? w[0] : "", "").replace(/[|\s]+$|^[|\s]+/g, "").replace(/\s*\|\s*\|?\s*/g, ", ")).replace(/,\s*$/, "") || "Project", when: w ? w[0].replace(/\s*[–—]\s*/, " - ") : "", link: u ? u[0] : "", bul: r.bullets.map(t1) }); } }
    else if (/certif|licen/i.test(s.title)) for (const l of ls) { const x = t1(J.unBul(l)), w = x.match(ONE); d.certs.push({ id: uid(), name: t1(x.replace(w ? w[0] : "", "").replace(/[(|,\s-]+\)?$/, "")), when: w ? date(w[0]) : "" }); }
    else if (/^language|^talen/i.test(s.title)) for (const x of ls.flatMap((l) => J.unBul(l).split(/\s*[,;|•·]\s*(?![^(]*\))/))) { const m = x.match(/^([^(:–-]+?)\s*[(:–-]\s*(.+?)\)?$/); if (t1(x)) d.langs.push({ id: uid(), l: t1(m ? m[1] : x), v: m ? t1(m[2]) : "" }); }
    else d.more.push({ id: uid(), h: s.title, text: ls.map((l) => (J.isBul(l) ? "- " + J.unBul(l) : t1(l))).join("\n") });
  }
  if (!d.role && d.jobs[0]) d.role = d.jobs[0].title; if (!d.headline) d.headline = d.role; d.role = t1(d.role.split(/\s*[|/•·]\s*/)[0]); return sane(d);
}
const api = { t1, words, date, okDate, years, uid, EMPTY, sane, newJob, blocks, text, layout, svg, pdf, word, fileName, coach, compose, summaries, test, fromText, status, proofText, listText, skillList, bullets, VERBS, pdfText, oddChars, LOOK };
g.JRB = api; if (typeof module !== "undefined") module.exports = api;
})(typeof self !== "undefined" ? self : globalThis);
