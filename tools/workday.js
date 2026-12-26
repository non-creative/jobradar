/* Reads public Workday career sites for the scheduled job. A web page is not allowed to read them, a server is.
   If a site answers with a security check, it is left alone and reported as not readable. */
"use strict";
const J = require("../core.js");
const DAY = J.DAY, HEAD = { Accept: "application/json", "Content-Type": "application/json", "Accept-Language": "en-US" };
const LANDS = { NL: /^(?:the )?netherlands$|^nederland$/i, UK: /^united kingdom(?: of great britain.*)?$|^great britain$/i, DE: /^germany$|^deutschland$/i };
const FIRST = /\b(design\w*|ux|ui|data|analy\w*|research\w*|product|insights?|scien\w*|front.?end|bi)\b/i;

async function ask(url, body) {
  return J.paced("wd", async () => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 25000);
    try {
      const r = await fetch(url, { method: body ? "POST" : "GET", headers: HEAD, body: body && JSON.stringify(body), signal: c.signal });
      if (r.status === 404) throw new J.SrcError("gone", "Not found");
      if (!r.ok) throw new J.SrcError("http", "Answer " + r.status);
      return await r.json();
    } catch (e) { throw e instanceof J.SrcError ? e : new J.SrcError("network", c.signal.aborted ? "Timed out" : "No usable answer"); } finally { clearTimeout(t); }
  });
}
const parts = (slug) => { const [host, site] = slug.split("/"); return { api: `https://${host}.myworkdayjobs.com/wday/cxs/${host.split(".")[0]}/${site}`, web: `https://${host}.myworkdayjobs.com/${site}` }; };
const flat = (f) => (f || []).flatMap((x) => { const v = (x.values || []).filter(Boolean), inner = v.filter((y) => y.facetParameter); return inner.length ? flat(inner) : x.facetParameter ? [{ id: x.facetParameter, values: v }] : []; });
/* which filter value stands for a country on this site */
function landFilter(facets, cc) {
  const all = flat(facets), hit = (f) => f.values.filter((v) => LANDS[cc].test(String(v.descriptor || "").trim()));
  const f = all.filter((x) => hit(x).length).sort((a, b) => /country/i.test(b.id) - /country/i.test(a.id))[0];
  if (f) return { [f.id]: hit(f).map((v) => v.id) };
  const l = all.find((x) => x.id === "locations"), v = l ? l.values.filter((x) => J.countriesOf(String(x.descriptor || ""), false).includes(cc)).slice(0, 40) : [];
  return v.length ? { locations: v.map((x) => x.id) } : null;
}
/* "Posted 3 Days Ago" to a day; 0 when it is a month or more */
function posted(s, now) { const t = String(s || "").toLowerCase(); if (/30\+/.test(t)) return 0; if (/today/.test(t)) return now; if (/yesterday/.test(t)) return now - DAY; const m = t.match(/(\d+)\s+days?/); return m ? now - m[1] * DAY : 0; }

async function readList(b, ccs, now = Date.now()) {
  const { api, web } = parts(b.slug), start = await ask(api + "/jobs", { appliedFacets: {}, limit: 20, offset: 0, searchText: "" }), jobs = new Map();
  for (const cc of ccs) {
    const filter = landFilter(start.facets, cc); if (!filter) continue;
    for (let off = 0; off < 200; off += 20) {
      const d = await ask(api + "/jobs", { appliedFacets: filter, limit: 20, offset: off, searchText: "" }), rows = d.jobPostings || []; let recent = 0;
      for (const r of rows) {
        const t = posted(r.postedOn, now); if (!t || !r.externalPath || !r.title) continue; recent++;
        const was = jobs.get(r.externalPath); if (was) { if (!was.cc.includes(cc)) was.cc.push(cc); continue; }
        jobs.set(r.externalPath, { ext: r.externalPath, title: J.line(r.title), loc: /^\d+ locations?$/i.test(r.locationsText || "") ? J.GEO[cc] : J.line(r.locationsText) || J.GEO[cc], cc: [cc], remote: /\bremote\b/i.test((r.remoteType || "") + " " + (r.locationsText || "")), mode: "", posted: t, deadline: null, salary: "", url: web + r.externalPath });
      }
      if (rows.length < 20 || !recent) break;
    }
  }
  return [...jobs.values()];
}
async function readText(b, j) {
  const d = ((await ask(parts(b.slug).api + j.ext)) || {}).jobPostingInfo || {}, at = [d.location, ...(d.additionalLocations || [])].filter(Boolean).map(J.line);
  return { d: J.toText(d.jobDescription).slice(0, 12000), l: at.slice(0, 4).join("; "), p: Date.parse(d.startDate) || 0 };
}
module.exports = { readList, readText, landFilter, posted, FIRST, parts };
