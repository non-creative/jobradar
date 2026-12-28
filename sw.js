/* Keeps the app itself available offline and shows job alerts. Job sites and AI calls are never touched.
   Raise VERSION after changing any file so installed copies update. */
const VERSION = "jobradar-6";
const SHELL = ["./", "index.html", "app.js", "core.js", "visa.js", "boards.js", "data/lists.json", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "resume/", "resume/app.js", "resume/engine.js", "resume/keywords.js", "resume/tips.js"];
const home = (u) => (u.pathname.includes("/resume/") ? "resume/" : "./");   // which of the two screens a page load is for
self.addEventListener("install", (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith("jobradar-") && x !== VERSION).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), hit = await c.match(r.mode === "navigate" ? home(u) : r, { ignoreSearch: true });
    /* the PDF reader never changes; everything else is checked on the network first */
    if (hit && (u.pathname.includes("/lib/") || u.pathname.endsWith("/resume/roles.json"))) return hit;
    const net = fetch(r, r.mode === "navigate" ? {} : { cache: "no-cache" }).then((x) => { if (x.ok) c.put(r.mode === "navigate" ? home(u) : r, x.clone()); return x; });
    if (!hit) return net.catch(async () => (r.mode === "navigate" && ((await c.match(home(u))) || (await c.match("./")) || (await c.match("index.html")))) || Response.error());
    e.waitUntil(net.catch(() => {}));                                    // a slow answer still refreshes the copy for next time
    return Promise.race([net, new Promise((_, no) => setTimeout(() => no(new Error("slow")), 4000))]).catch(() => hit);
  })());
});
self.addEventListener("push", (e) => {
  let n = {}; try { n = e.data.json().notification || {}; } catch {}
  e.waitUntil(self.registration.showNotification(n.title || "JobRadar", { body: n.body || "Open the app to see new jobs.", icon: "icon-192.png", badge: "icon-192.png", tag: n.tag || undefined, data: { url: n.navigate || "./" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close(); const url = new URL((e.notification.data || {}).url || "./", self.registration.scope); if (!url.href.startsWith(self.registration.scope)) return;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((l) => { const w = l.find((x) => x.url.startsWith(self.registration.scope)); if (!w) return self.clients.openWindow(url.href); w.postMessage({ open: url.href }); return w.focus(); }));
});
