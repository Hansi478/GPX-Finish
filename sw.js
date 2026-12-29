// Lädt die Web-App ohne Internet und holt neue Fassungen. Eine neue Fassung wird erst übernommen, wenn sie vollständig da ist
const V = "0.1.1", NEU = "Gepäck für jedes Rad einzeln, Routen aus der App löschen, Sicherung in deine Cloud und Strecken teilen. Behoben: Wetter und Wind laden jetzt auch bei Touren über 270 km.", FACH = "gpx-finish-" + V, TEILE = ["manifest.webmanifest", "logo/app-180.png", "logo/app-192.png", "logo/app-512.png", "logo/app-rund-512.png"], GRUND = new URL("./", self.location).href;
self.addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(FACH), hole = async p => { const r = await fetch(p, { cache: "reload" }); if (!r.ok) throw Error(p + " " + r.status); return r; };
  const seite = await (await hole("./?v=" + V)).text();
  if (!seite.includes('<meta name="version" content="' + V + '">')) throw Error("GitHub liefert noch die alte Fassung");
  await Promise.all(TEILE.map(async p => c.put(p, await hole(p))));
  await c.put("./", new Response(seite, { headers: { "content-type": "text/html; charset=utf-8" } }));
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("gpx-finish-") && k !== FACH && k !== "gpx-finish-geteilt") await caches.delete(k);
  await self.clients.claim();
  for (const f of await self.clients.matchAll({ type: "window" })) f.postMessage({ version: V, neu: NEU });
})()));
// Android: Eine GPX-Datei kommt aus dem Teilen-Menü. Ablegen und die App öffnen, web.js holt sie dort ab
async function geteilt(r) {
  try {
    const f = await r.formData(), d = f.getAll("datei").find(x => x && x.size), c = await caches.open("gpx-finish-geteilt");
    const t = d ? await d.text() : [f.get("link"), f.get("text")].filter(Boolean).join("\n");
    await c.put("datei", new Response(t, { headers: { "x-name": encodeURIComponent(d ? d.name || "Route.gpx" : "") } }));
  } catch (e) {}
  return Response.redirect("./?geteilt=1", 303);
}
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (!u.href.startsWith(GRUND)) return;
  if (r.method === "POST" && u.pathname.endsWith("/teilen")) return e.respondWith(geteilt(r));
  if (r.method !== "GET") return;
  e.respondWith((async () => (await caches.match(r.mode === "navigate" ? GRUND : r, { ignoreSearch: true, cacheName: FACH })) || fetch(r))());
});
