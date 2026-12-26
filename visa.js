/* JobRadar visa rules: sponsor names, visa wording, pay check, form answers and messages.
   No DOM access, so the page, the scheduled job and the tests all use this file. */
(function (g) {
"use strict";
const J = typeof module !== "undefined" && typeof require === "function" ? require("./core.js") : g.JR;
const { norm } = J;

/* Gross amounts. Netherlands: a month, before holiday pay. United Kingdom and Germany: a year.
   Netherlands: published by the IND for 2027. Germany: expected 2027 amounts, the official notice was still due on 26 Dec 2026. */
const RULES = {
  NL: { cur: "€", per: "month", a30: 6168, u30: 4523, grad: 3241, blue: 6168, src: "https://ind.nl/en/required-amounts-income-requirements", list: "https://ind.nl/en/public-register-recognised-sponsors/public-register-work" },
  UK: { cur: "£", per: "year", a30: 41700, u30: 41700, grad: 33400, src: "https://www.gov.uk/skilled-worker-visa/your-job", list: "https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers" },
  DE: { cur: "€", per: "year", a30: 53100, u30: 53100, grad: 48109, low: 48109, src: "https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card" },
};
const need = (cc, age, listed) => { const r = RULES[cc]; return cc === "NL" && listed === false ? r.blue : r[age === "u30" || age === "grad" ? age : "a30"]; };
const money = (n, cur = "€") => cur + Math.round(n).toLocaleString("en-GB");

/* ───────── employer names ───────── */
const LEGAL = new Set("bv nv cv gmbh ltd limited inc llc llp lp plc sa se ag srl spa sas oy oyj ab as aps co corp corporation company cooperatief cooperatieve cooperatie ua vof stichting holding holdings group groep netherlands nederland uk gb the benelux europe europa emea international branch dutch and england united kingdom".split(" "));
/* the words of a company name that identify it, without legal forms and countries */
function nameWords(n) {
  const w = String(n || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\bt\/a\b.*$/, "").replace(/\(.*?\)/g, " ").replace(/&/g, " and ").replace(/[.'’"`]/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ");
  const k = w.filter((x) => !LEGAL.has(x)); return k.length ? k : w;
}
/* the same as one string, so "Adyen N.V." and "Adyen" compare equal */
const nameKey = (n) => nameWords(n).join("");
const shard = (k) => (/^[a-z0-9]/.test(k) ? k[0] : "_");
/* words that only say what a legal entity does: "Deloitte Consultative Services" is Deloitte */
const PLAIN = new Set("bank banking consultative consulting consultancy services service technology technologies tech software solutions systems digital data computing development center centre operations employment personeel personeels management global business european internationaal internationale interne diensten nv retail raw food foods supermarkt supermarkten airlines aviation electronics telecommunicatie telecom networks network sharing media enterprise sales trading trucks payments markets investment investments finance financial insurance verzekeringen health healthcare research innovation engineering studios studio labs lab office corporate shared support logistics distributie distribution com".split(" "));
/* well-known names that differ from the legal name on the Dutch list */
const BRAND = {};
for (const l of `miro=RealtimeBoard|takeaway,justeattakeaway,thuisbezorgd=Takeaway.com Group B.V.|bol=Bol.com B.V.|pwc=PricewaterhouseCoopers B.V.|bcg=The Boston Consulting Group B.V.|tudelft,delftuniversityoftechnology=Technische Universiteit Delft|tue,tueindhoven,eindhovenuniversityoftechnology=Technische Universiteit Eindhoven|uva,universityofamsterdam=Universiteit van Amsterdam|leidenuniversity=Universiteit Leiden|utrechtuniversity=Universiteit Utrecht|erasmusuniversity,erasmusuniversityrotterdam=Erasmus Universiteit Rotterdam|tno=Nederlandse Organisatie voor toegepast-natuurwetenschappelijk onderzoek TNO|klm,klmroyaldutchairlines=Koninklijke Luchtvaart Maatschappij N.V.|gasunie=N.V. Nederlandse Gasunie|royalhaskoningdhv,haskoningdhv=Haskoning Nederland B.V.|salesforce=SFDC Netherlands B.V.|tmobile=Odido Netherlands B.V.|rituals=Rituals Cosmetics Enterprise B.V.|mediamarkt,mediamarktsaturn=Media Markt - Saturn Holding Nederland B.V.|bijenkorf,debijenkorf=Magazijn "De Bijenkorf" B.V.|tcs=Tata Consultancy Services Netherlands B.V.|hcltech=HCL Technologies B.V.|volksbank,devolksbank=ASN Bank N.V.|dept,deptagency=Dept Design & Technology B.V.|topicus=Topicus.com Coöperatief U.A.|nn,nationalenederlanden=NN Personeel B.V.|kruidvat=A.S. Watson (Health & Beauty Continental Europe) B.V.|tennet=TenneT TSO|payu=MIH PayU B.V.|expedia=Expedia.nl. B.V.`.split("|")) { const [k, n] = l.split("="); for (const x of k.split(",")) BRAND[x] = n; }
/* the name to look for on a list */
const legalName = (name, cc) => (cc === "NL" && BRAND[nameKey(name)]) || name;
/* look a name up in rows of [name key, name]. A longer official name counts on the Dutch list when only plain words were added. */
function matchName(name, rows, cc) {
  const k = nameKey(legalName(name, cc)), near = []; if (k.length < 2) return { exact: "", maybe: [] };
  for (const [x, l] of rows) {
    if (x === k) return { exact: l, maybe: [] };
    if (!x.startsWith(k)) continue;
    const w = nameWords(l); let s = "", i = 0; while (i < w.length && s.length < k.length) s += w[i++];
    if (s === k) near.push([w.slice(i).every((y) => PLAIN.has(y)) ? 0 : 1, w.length, l]);
  }
  near.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (!near.length) {                                   // "Exact Software" may be "Exact B.V.": worth a look, not a yes
    const w = nameWords(name); while (w.length > 1 && PLAIN.has(w[w.length - 1])) w.pop();
    const s = w.join(""), r = s !== k && s.length > 3 ? rows.find((x) => x[0] === s) : null; if (r) near.push([1, 1, r[1]]);
  }
  return near.length && cc === "NL" && k.length > 2 && near[0][0] === 0 ? { exact: near[0][2], maybe: [] } : { exact: "", maybe: near.slice(0, 3).map((x) => x[2]) };
}
const findName = (name, lines, cc) => matchName(name, lines.filter(Boolean).map((l) => [nameKey(l), l]), cc);

/* ───────── what the posting says about visas ───────── */
const TOPIC = /\bsponsor|\bvisas?\b|permit\b|right[- ]to[- ]work|work authori[sz]ation|employment authori[sz]ation|authori[sz]ed to work|eligib\w+ to work|kennismigrant|skilled migrant|\bhsm\b|blue card|blaue karte|arbeitserlaubnis|aufenthaltstitel|werkvergunning|verblijfsvergunning|\b(?:30|27)\s?%|expat (?:ruling|scheme)|relocat|passport|citizenship/;
const IMM = /visa|permit|immigra|right[- ]to[- ]work|authori[sz]|migrant|h-?1-?b|\bhsm\b|blue card/;
const ABROAD = /\b(?:United States|U\.S\.A?\.?|USA|US|Canada|Canadian|Australia|Australian|Singapore|India)\b/, HOME = /\b(?:UK|United Kingdom|Britain|Netherlands|Dutch|Nederland|Germany|German|Europe|EU|EEA)\b/;
const NO1 = /\b(?:not|cannot|unable|never|no longer|neither|without|no|(?:is|are|do|does|wo|ca|can)n't)\b[^.]{0,90}\b(?:sponsor\w*|visa support)/;
const NO2 = /\bsponsor\w*\b[^.]{0,60}\b(?:not|isn't|cannot|can't|unavailable|no longer)\b/;
const NO3 = /\b(?:existing|permanent|unrestricted|indefinite|full|long-term|valid|already (?:have|hold|possess)|geldig\w*|gultig\w*|unbefristet\w*)\b[^.]{0,40}\b(?:right to work|(?:work|working|residence) permit|work authori[sz]ation|permission to work|work visa|werkvergunning|verblijfsvergunning|arbeitserlaubnis)/;
const NO4 = /(?:^|\b(?:have|hold|need|possess|with)\b[^.]{0,12})\W*(?:an? |valid |the )*(?:uk|dutch|eu|eea|european|german) (?:work(?:ing)? permit|work authori[sz]ation|passport|citizenship|nationality)/;
const HELPS = /\b(?:we|we'll|we'd|our team)\b[^.]{0,40}\b(?:help|arrange|sponsor|sort|take care|support|assist)/;
const YES = [
  /\b(?:visas?|(?:work|residence) permits?|kennismigrant\w*|skilled migrant|hsm|blue card|immigration)\b[^.]{0,40}\b(?:sponsor\w*|support|assistance|help|provided|covered|hulp|ondersteuning|unterstutz\w*)/,
  /\b(?:sponsor\w*|support\w*|help\w*|assist\w*|arrang\w*|provid\w*|offer\w*|cover\w*|hulp|ondersteun\w*|regelen|unterstutz\w*)\b[^.]{0,60}\b(?:visas?|(?:work|residence) permits?|kennismigrant\w*|skilled migrant|hsm|blue card)/,
  /\bget you a visa\b|\beligible for (?:visa )?sponsorship\b/,
];
const DUTY = /\b(?:administration|administer\w*|casework|cases|processes|checks|filings|documentation|compliance|payroll|counsel|you (?:prepare|manage|handle|take care|support|coordinate|are responsible)|experience (?:in|with|managing|handling|assisting|supporting)|knowledge of|responsible for)\b/;
const LATER = /future (?:opportunit|role|opening)|careers? (?:site|page)|keep an ey/;
const JUNIOR = /\bintern(?:ship)?s?\b|early careers|graduate (?:scheme|programme|program)|\bfellows?\b|placement/;
const HINT = /\b(?:30|27)\s?%[- ]?(?:tax |expat )?(?:ruling|regeling|facility|expat)|expat (?:ruling|scheme)|relocation (?:package|support|assistance|allowance|budget|costs?|help)|help you relocate|(?:support|help|assist)\w* (?:you )?(?:with )?(?:your )?relocat/;
const ASK = /right[- ]to[- ]work(?! check| process)|eligib\w+ to work|authori[sz]ed to work|work authori[sz]ation|(?:work|working) permit|werkvergunning|arbeitserlaubnis/;
/* v: yes = offers a visa, no = rules it out, hint = helps people move, ask = wants the right to work, "" = says nothing */
function visaWords(title, text) {
  const found = {}, keep = (k, s) => { if (!found[k]) found[k] = s; };
  const young = JUNIOR.test(norm(title)), hr = /\b(?:hr|people|talent|recruit\w*|payroll|mobility|immigration|legal|counsel|workplace|office manager|personeel\w*)\b/.test(norm(title));
  for (const raw of String(text || "").split(/\n+|(?<=[.!?])\s+(?=[^a-z])/)) {
    const s = norm(raw); if (s.length < 6 || !TOPIC.test(s)) continue;
    if (ABROAD.test(raw) && !HOME.test(raw)) continue;
    const q = raw.replace(/^[\s•*▶·-]+/, "").trim(), role = /\b(?:sponsor\w*) (?:this|for this|individuals|candidates|applicants)/.test(s);
    if ((NO1.test(s) || NO2.test(s)) && (IMM.test(s) || role || /without[^.]{0,30}sponsor/.test(s)) && !/every (?:role|candidate|position)/.test(s)) { if (young || !JUNIOR.test(s)) keep("no", q); continue; }
    if (YES.some((r) => r.test(s)) && !LATER.test(s) && !/\b(?:unable|cannot|not|(?:ca|do|does|wo)n't)\b[^.]{0,30}\bvisas?\b/.test(s)) { if (/\b(?:we|we'll|our|you'll (?:get|receive))\b/.test(s) && !/\byou(?:'ll)? (?:prepare|manage|handle|take|own)/.test(s) ? !(hr && DUTY.test(s)) : !DUTY.test(s) && !hr) { keep("yes", q); continue; } }
    if ((NO3.test(s) || NO4.test(s)) && !HELPS.test(s) && !/student visa/.test(s)) { if (young || !JUNIOR.test(s)) keep("must", q); continue; }
    if (HINT.test(s) && !/\b(?:no|not|n't|unable|without)\b/.test(s) && !hr && !DUTY.test(s)) { keep("hint", q); continue; }
    if (ASK.test(s) && !hr && !DUTY.test(s)) keep("ask", q);
  }
  for (const [k, v] of [["no", "no"], ["yes", "yes"], ["must", "no"], ["hint", "hint"], ["ask", "ask"]]) if (found[k]) return { v, must: k === "must", q: found[k].length > 230 ? found[k].slice(0, 227) + "..." : found[k] };
  return { v: "", q: "" };
}
/* the search filters, shared by the app and the alerts. With text = true the language rule is applied too. */
function fits(j, f, text) {
  if (f.remote === "only" && !j.remote) return false;
  if (f.remote === "none" && j.remote) return false;
  if ((f.levels || []).includes(J.levelOf(j.title))) return false;
  return !(text && f.english && J.languageNeed(j.desc || "", j.title));
}
/* a language named as a bonus rather than a must */
const languagePlus = (text) => J.language(text, "").plus;

/* ───────── pay ───────── */
const N = "(?:\\d{1,3}(?:[.,\\u00a0 ]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d{1,2})?)", C = "(?:€|£|eur\\b|gbp\\b|euros?\\b)", END = "(?:\\s?,\\s?-|,-|-(?=\\s?(?:en|tot|and|to)\\b))?";
const RANGE = new RegExp(`(${C})?\\s*(${N})\\s?(k\\b)?${END}\\s*(${C})?\\s*(?:-|–|—|to|tot|and|en|t/m|bis|und)\\s*(?:maximaal |max\\.? |up to )?(${C})?\\s*(${N})\\s?(k\\b)?${END}\\s*(${C})?`, "gi");
const ONE = new RegExp(`(?:(up to|tot|max(?:imaal|imum)?\\.?|bis zu)|(from|vanaf|starting (?:at|from)|starts? (?:at|from)|minimum|minimaal|ab))?\\s*(?:wel |een maximum van |±\\s?)?(?:(${C})\\s*(${N})\\s?(k\\b)?|(${N})\\s?(k\\b)?\\s*(${C}))`, "gi");
const PAYWORD = /salar|loon|compensation|\bpay\b|pay range|remuneration|\bgross\b|bruto|brutto|gehalt|vergutung|verdien|betalen je|earn/;
const NOTPAY = /budget|allowance|vergoeding|internship|\bstage|referral|discount|home office|equipment|training|learning|opleiding|development|well-?being|fund|raised|revenue|turnover|milli|miljoen|billion|\bbn\b|travel|reiskost|\bkm\b|kilomet|sport|\bgym\b|fiets|\bbike|lunch|insurance|laptop|netto|\bnet\b|transaction|customers|clients|deals?\b|capped|relocation|moving|sign-?on|equity|\brsu|commissie|vacatiegeld|prestatiebonus|bonuspoten/;
const num = (s, k) => { s = s.replace(/[\u00a0 ]/g, ""); const m = s.match(/^(\d{1,3}(?:[.,]\d{3})+)(?:[.,](\d{1,2}))?$/); const v = m ? +m[1].replace(/[.,]/g, "") : +s.replace(",", "."); return k ? v * 1000 : v; };
const perOf = (s) => (/per (?:4|vier|four) we|4-?week/.test(s) ? "4w" : /per (?:month|maand|monat)|a month|\/ ?(?:month|maand|mo\b)|monthly|maandsalaris|maandelijks|\bp\.?m\.?\b|im monat/.test(s) ? "month" : /per (?:year|annum|jaar|jahr)|a year|\/ ?(?:year|yr)|annual|yearly|jaarsalaris|\bp\.?a\.?\b|im jahr/.test(s) ? "year" : /per (?:hour|uur|stunde|day|dag)|an hour|\/ ?(?:hour|hr|uur|day)|hourly|daily/.test(s) ? "hour" : "");
/* pay named in a line of text: {min, max, per, cur, hol} or null */
function payIn(text, sure) {
  const s = norm(String(text).replace(/\u00a0/g, " ")).replace(/(?:holiday|vacation|vakantie)[ -]?(?:allowance|pay|geld|toeslag|bijslag)/g, "holidaypay"), got = [];
  const grab = (m, a, b, cur, dir) => {
    const at = m.index, end = at + m[0].length, before = s.slice(Math.max(0, at - 45), at), after = s.slice(end, end + 32);
    if (/^\s*(?:%|million|miljoen|mln|m\b|bn\b|billion|trillion|hours|uur\b|days|dagen|years|jaar\b)/.test(after)) return;
    if (!sure && (NOTPAY.test(before.slice(-34)) || NOTPAY.test(after.slice(0, 24).replace(/^[^a-z]*(?:gross|bruto)?/, "")))) return;
    if (!sure && !PAYWORD.test(s) && !/^[^a-z]*[€£][^a-z]*(?:eur|gbp)?\s*$/.test(s)) return;
    const top = Math.max(a, b); let per = perOf(s.slice(end, end + 45)) || perOf(before); if (!per) { per = perOf(s); if (per === "year" && top < 15000) per = "month"; }
    if (per === "month" && top > 25000) per = "year"; if (!per) per = top < 250 ? "hour" : top <= 25000 ? "month" : "year";
    if (per === "4w") { a = (a * 13) / 12; b = (b * 13) / 12; per = "month"; }
    if (per === "hour" || (per === "month" && (top < 1500 || top > 25000)) || (per === "year" && (top < 18000 || top > 400000))) return;
    if (a && b && (a > b || a < b / 5)) return;
    got.push({ min: dir === "max" ? 0 : a, max: dir === "min" ? 0 : b, per, cur });
  };
  const sign = (...x) => { const c = x.find(Boolean) || ""; return /£|gbp/.test(c) ? "£" : c ? "€" : ""; };
  let m; RANGE.lastIndex = 0;
  while ((m = RANGE.exec(s))) { const cur = sign(m[1], m[4], m[5], m[8]); if (!cur && !(m[7] && PAYWORD.test(s))) continue; const k = m[3] || (m[7] && +m[2].replace(",", ".") < 1000 ? "k" : ""); grab(m, num(m[2], k), num(m[6], m[7]), cur, ""); }
  if (!got.length) { ONE.lastIndex = 0; while ((m = ONE.exec(s))) { const v = num(m[4] || m[6], m[5] || m[7]); grab(m, v, v, sign(m[3], m[8]), m[1] ? "max" : m[2] ? "min" : ""); if (got.length) break; } }
  if (!got.length) return null;
  const same = got.filter((x) => x.per === got[0].per && x.cur === got[0].cur), many = same.length > 1 && /\b(?:junior|medior|senior|level|lead)\b/.test(s) ? same : [got[0]];
  const p = { ...got[0], min: Math.min(...many.map((x) => x.min)), max: Math.max(...many.map((x) => x.max)) };
  p.hol = /incl\w*\.?[^.]{0,60}holidaypay|holidaypay[^.]{0,20}incl/.test(s) ? (/13e maand|13th month|dertiende/.test(s) ? "13" : "in") : /excl\w*\.?[^.]{0,40}holidaypay|(?:plus|\+)[^.]{0,20}holidaypay/.test(s) ? "ex" : "";
  return p;
}
function findPay(j) {
  if (j.salary) { const p = payIn(j.salary, true); if (p) return { ...p, src: "listed" }; }
  let single = null, head = false;
  for (const l of String(j.desc || "").split("\n")) {
    const t = l.trim(); if (!t) continue;
    if (/\d/.test(t) && t.length < 700) { const p = payIn(t, head && t.length < 60); if (p) { if (p.min && p.max && p.min !== p.max) return { ...p, src: "text" }; single = single || { ...p, src: "text" }; } }
    head = t.length < 60 && /salar|pay range|compensation|salaris|gehalt/i.test(t);
  }
  return single;
}
function payText(p, cc) {
  if (!p) return ""; const c = p.cur || (cc === "UK" ? "£" : "€"), f = (n) => money(n, c), per = p.per === "month" ? " a month" : "";
  return (p.min && p.max && Math.round(p.min) !== Math.round(p.max) ? `${f(p.min)} to ${f(p.max)}` : p.max && !p.min ? "Up to " + f(p.max) : p.min && !p.max ? "From " + f(p.min) : f(p.max || p.min)) + per;
}
const WHO = { NL: { a30: "At 30 or older you need", u30: "Under 30 you need", grad: "With the graduate rule you need" }, UK: { a30: "You need", u30: "You need", grad: "As a new entrant you need" }, DE: { a30: "You need", u30: "You need", grad: "As a recent graduate you need" } };
/* can this pay carry a visa? s: meets, reach, below, start, none */
function payCheck(p, cc, age, listed) {
  const r = RULES[cc]; if (!r) return null;
  const n = need(cc, age, listed), who = cc === "NL" && listed === false ? "A Blue Card needs" : WHO[cc][age] || WHO[cc].a30, per = r.per === "month" ? "" : " a year", q = `${who} ${money(n, r.cur)}${per}`;
  const known = p && (!p.cur || p.cur === r.cur);
  if (!known) return { s: "none", need: n, t: "Pay isn't mentioned", d: q + (cc === "NL" ? " a month, before holiday pay" : "") };
  const conv = (v) => { if (!v) return 0; if (r.per === "month") return p.per === "month" ? v : v / (p.hol === "13" ? 13.96 : p.hol === "ex" ? 12 : 12.96); return p.per === "year" ? v : v * (cc === "NL" ? 12.96 : 12); };
  const lo = conv(p.min), hi = conv(p.max), f = (v) => money(r.per === "month" ? Math.floor(v) : v, r.cur), about = r.per === "month" && p.per === "year" ? "about " : "", mo = about ? " a month" : "";
  const from = `From ${about}${f(lo)}${mo}`, up = `Up to ${about}${f(hi)}${mo}`;
  if (lo >= n) return { s: "meets", need: n, t: "Pay meets the visa minimum", d: `${lo === hi ? (about ? "About " : "") + f(lo) + mo : from}. ${q}` };
  if (hi >= n) return { s: "reach", need: n, t: "Pay can reach the visa minimum", d: `${up}. ${q}` };
  if (!hi) return { s: "start", need: n, t: "Pay starts below the visa minimum", d: `${from}. ${q}` };
  if (r.low && hi >= r.low) return { s: "reach", need: r.low, t: "Pay can reach the visa minimum", d: `${up}. ${money(r.low, r.cur)} is enough if the job counts as IT or another shortage role` };
  return { s: "below", need: n, t: "Pay is below the visa minimum", d: `${up}. ${q}` };
}

/* ───────── one verdict per job ─────────
   reg: { name } when the employer is on the official list, { maybe: [] } when only similar names were found, null when it was not found */
const LISTS = { NL: "the immigration service's list", UK: "the Home Office list" };
function sponsor(cc, co, reg, words) {
  const said = words && words.v, as = reg && reg.name && nameKey(reg.name) !== nameKey(co) ? ` as ${reg.name}` : "";
  const listed = cc === "DE" ? true : !!(reg && reg.name);
  const ok = said === "no" ? false : listed || said === "yes";
  const row = cc === "DE" ? { ok: 1, t: "No sponsor licence needed", d: "Any employer in Germany can hire you on a Blue Card" }
    : listed ? { ok: 1, t: cc === "UK" ? "Licensed sponsor" : "Official sponsor", d: reg.mine ? "You found it on the official list" : `On ${LISTS[cc]}${as}`, mine: !!reg.mine }
    : reg && reg.maybe && reg.maybe.length ? { ok: 0, t: "Check the sponsor list", d: `Similar names on it: ${reg.maybe.join("; ")}`, link: RULES[cc].list }
    : cc === "NL" ? { ok: 0, t: "Not on the sponsor list", d: `Not found under this name. A Blue Card can still work from ${money(RULES.NL.blue)} a month`, link: RULES.NL.list }
    : { ok: said === "yes" ? 0 : -1, t: "Not on the sponsor list", d: "Not found under this name. Without a licence they can't sponsor you", link: RULES.UK.list };
  return { ok, listed, row };
}
const WORDS = { yes: [1, "They offer visa sponsorship"], no: [-1, "No visa sponsorship"], hint: [1, "They help people move here"], ask: [0, "Asks for the right to work"], "": [0, "Visas aren't mentioned"] };
function wordsRow(w) {
  const [ok, t] = WORDS[w.v];
  return { ok, t: w.must ? "Wants an existing work permit" : t, d: w.q ? `“${w.q}”` : "Raise it in the first call" };
}

/* ───────── answers for application forms ───────── */
const LAND = { NL: "the Netherlands", UK: "the UK", DE: "Germany" };
function visaAnswer(cc, c, listed) {
  if (c.need === "no") return `No. I can work in ${LAND[cc]} without sponsorship.`;
  if (cc === "UK") return listed ? "Yes. I need Skilled Worker sponsorship, and you're on the Home Office list of licensed sponsors." : "Yes. I need Skilled Worker sponsorship.";
  if (cc === "DE") return "Yes. I need an EU Blue Card. You don't need a sponsor licence for that, and I apply with the signed contract.";
  if (c.need === "move") return "Yes. I already live in the Netherlands as a highly skilled migrant, so I need an employer who is a recognised sponsor." + (listed ? " You are one, so you can take over my sponsorship." : "");
  return listed ? "Yes. You're a recognised sponsor, so you can apply for my permit directly. The IND aims to decide within two weeks." : `Yes. An EU Blue Card would work: you don't have to be a recognised sponsor for that, as long as the salary is at least ${money(RULES.NL.blue)} a month.`;
}
/* the amount to ask for: their range where it can carry the visa, never under the legal minimum */
function askPay(p, cc, c, listed) {
  const r = RULES[cc], top = p && p.max && p.per === "year" ? p.max : 0, n = c.need === "no" ? 0 : r.low && top >= r.low && top < r.a30 ? r.low : need(cc, c.age, listed), own = cc === "NL" ? +c.want || 0 : 0, step = r.per === "month" ? 50 : 500;
  let v = own;
  if (!v && p && (!p.cur || p.cur === r.cur)) { const k = r.per === p.per ? 1 : r.per === "month" ? 1 / 12.96 : 12, lo = (p.min || p.max) * k, hi = (p.max || p.min) * k; v = Math.min(hi, Math.max(n, lo + (hi - lo) * 0.6)); }
  v = Math.max(v, n); if (!v) return null;
  return { v: Math.ceil(v / step) * step, raised: !!own && own < n };
}
function payAnswer(p, cc, c, listed) { const a = askPay(p, cc, c, listed); return a ? `${money(a.v, RULES[cc].cur)} ${RULES[cc].per === "month" ? "gross a month, before holiday pay" : "gross a year"}` : "Open to discuss, in line with your range for this role"; }

/* ───────── messages ───────── */
const lcFirst = (s) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s), an = (w) => (/^(?:[aeio]|u(?!x\b|i\b|s|ni))/i.test(w) ? "an " : "a ") + w;
/* what the resume says about the person, for a plain introduction */
function intro(resume) {
  const P = J.parseResume(resume), r = P.sections.filter((s) => s.key === "experience").flatMap((s) => J.parseRoles(s.lines))[0], h = r ? r.head[0] || "" : "";
  const m = h.split(/\s*(?:,| at | \| | - | – | @ )\s*/), hl = P.headline.replace(/\s*[|/&]\s*/g, " and ").trim();
  return { name: P.name, first: P.name.split(/\s+/)[0] || "", what: hl || m[0] || "", at: m.length > 1 && m[1].length < 40 && !/\d{4}/.test(m[1]) ? m[1] : "" };
}
function messages(j, resume, cc, c, listed, have, applied) {
  const me = intro(resume), sk = have.slice(0, 2), visa = c.need === "no" ? "" : cc === "DE" ? "I need an EU Blue Card" : cc === "UK" ? "I need Skilled Worker sponsorship" : c.need === "move" ? "I need an employer who can take over my visa sponsorship" : "I need visa sponsorship";
  const who = me.what ? `I'm ${an(lcFirst(me.what))}${me.at ? `, most recently at ${me.at}` : ""}.` : "", know = cc === "NL" && listed ? `, and ${j.co} is a recognised sponsor` : cc === "UK" && listed ? `, and ${j.co} is a licensed sponsor` : "";
  const day = applied ? new Date(applied).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : "";
  let note = [`Hi, I ${applied ? "applied" : "am applying"} for your ${j.title} role.`, who, visa ? `${visa}. Is that possible for this one?` : "Could we talk?"].filter(Boolean).join(" ");
  if (note.length > 200) note = [`Hi, I ${applied ? "applied" : "am applying"} for your ${j.title} role.`, visa ? `${visa}. Is that possible for this one?` : "Could we talk?"].join(" ");
  const body = [`Hi,`, `I ${applied ? "applied" : "am applying"} for the ${j.title} role at ${j.co}. ${who}${sk.length ? ` My work covers ${J.joinList(sk.map((x) => (/^[A-Z][a-z-]+(?: [a-z]|$)/.test(x) && !/^(?:Figma|Python|Tableau|Excel|Looker|Miro|Jira|Sketch|Notion|React|Google|Dutch|German)/.test(x) ? lcFirst(x) : x)))}.` : ""}`.trim(),
    visa ? `One practical point: ${lcFirst(visa).replace(/^i /, "I ")}${know}. Is that possible for this role?` : "", "I can talk any day this week or next.", ["Kind regards,", me.name].filter(Boolean).join("\n")].filter(Boolean).join("\n\n");
  const follow = [`Hi,`, `I applied for the ${j.title} role${day ? ` on ${day}` : ""} and wanted to check where things stand. I'm still interested.`, "Is there anything else you need from me?", ["Kind regards,", me.name].filter(Boolean).join("\n")].join("\n\n");
  return { note, mail: body, follow };
}

const api = { RULES, need, money, nameKey, nameWords, legalName, shard, matchName, findName, visaWords, languagePlus, fits, payIn, findPay, payText, payCheck, sponsor, wordsRow, visaAnswer, askPay, payAnswer, messages, intro, LAND };
g.JRV = api;
if (typeof module !== "undefined") module.exports = api;
})(typeof self !== "undefined" ? self : globalThis);
