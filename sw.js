// Lädt die Web-App ohne Internet und holt neue Fassungen. Eine neue Fassung wird erst übernommen, wenn sie vollständig da ist
const V = "0.1.14", NEU = "Mitfahrer auf der Karte: Bei geteilten Touren kannst du deinen Standort senden. Alle, die diese Tour haben, sehen dich mit Namen und Uhrzeit auf der Karte und unterwegs, wie weit du vor oder hinter ihnen bist. Die App sendet einmal oder alle 5 Minuten, solange sie offen ist. Mit der kostenlosen App OwnTracks geht es auch mit gesperrtem Handy. „Wo seid ihr?“ fragt die anderen nach ihrem Standort. Gespeichert wird nur der letzte Punkt, verschlüsselt und höchstens 24 Stunden.", FACH = "gpx-finish-" + V, TEILE = ["manifest.webmanifest", "logo/app-180.png", "logo/app-192.png", "logo/app-512.png", "logo/app-melde-96.png", "logo/app-rund-512.png"], GRUND = new URL("./", self.location).href;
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
  if (r.method !== "GET" || u.pathname.endsWith(".pdf")) return;
  e.respondWith((async () => (await caches.match(r.mode === "navigate" ? GRUND : r, { ignoreSearch: true, cacheName: FACH })) || fetch(r))());
});
// ---- Meldungen: anzeigen, für die App ablegen, Zahl am Symbol setzen
const speicher = (art, f) => new Promise((gut, schlecht) => {
  const r = indexedDB.open("GPX-Finish", 1);
  r.onupgradeneeded = () => { for (const n of ["daten", "kacheln", "strecken"]) r.result.createObjectStore(n); };
  r.onerror = () => schlecht(r.error);
  r.onsuccess = () => { const t = r.result.transaction("daten", art); let e; t.oncomplete = () => { r.result.close(); gut(e); }; t.onerror = () => schlecht(t.error); f(t.objectStore("daten"), v => { e = v; }); };
});
const kurz = (s, n) => typeof s === "string" ? s.replace(/\s+/g, " ").slice(0, n) : "";
const neues = r => r.art === "mit" ? !!r.neuerStand : (r.partner || []).some(p => p.neu && p.neu.t > Math.max(p.t || 0, p.gesehen || 0) && p.neu.ops.length);
async function zeige(j) {
  let titel = "GPX-Finish", text = "Bei einer geteilten Tour gibt es etwas Neues.", sid = "";
  if (j.art === "link" && j.v === 1 && /^#(tour|zurueck)=[^\s"'<>]+$/.test(j.h)) {
    let T = {}; try { T = await speicher("readonly", (s, g) => { s.get("teile").onsuccess = q => g(q.target.result || {}); }); } catch (e) {}
    const wer = kurz(j.name, 30), tour = kurz(j.tour, 60) || kurz((T[j.von] || {}).name, 60);
    return self.registration.showNotification(j.h.startsWith("#tour") ? "Geteilte Tour" : "Änderungen" + (wer ? " von " + wer : ""), { body: (tour ? tour + ". " : "") + "Antippen zum Öffnen.", tag: "link", renotify: true, icon: "logo/app-192.png", badge: "logo/app-melde-96.png", lang: "de", data: { link: j.h } });
  }
  if (j.art === "wo" && j.v === 1 && /^[a-z0-9]{4,12}$/.test(j.sid)) {
    let T = {}; try { T = await speicher("readonly", (s, g) => { s.get("teile").onsuccess = q => g(q.target.result || {}); }); } catch (e) {}
    return self.registration.showNotification((kurz(j.name, 30) || "Jemand") + " fragt: Wo bist du?", { body: (kurz((T[j.sid] || {}).name, 60) || kurz(j.tour, 60) || "Geteilte Tour") + ". Antippen, um deinen Standort zu senden.", tag: "wo" + j.sid, renotify: true, icon: "logo/app-192.png", badge: "logo/app-melde-96.png", lang: "de", data: { wo: j.sid } });
  }
  if (j.art === "gekoppelt" && j.v === 1) { titel = "Links sind eingerichtet"; text = "Links zu Touren kommen jetzt als Meldung in diese App."; try { await speicher("readwrite", (s, g) => { s.get("eingang").onsuccess = e => { s.put({ L: [...((e.target.result || {}).L || []), { art: "gekoppelt" }].slice(-50) }, "eingang"); g(); }; }); } catch (e) {} }
  else if (j.art === "probe") text = "Die Benachrichtigungen funktionieren.";
  else if (j.v === 1 && /^[a-z0-9]{4,12}$/.test(j.sid) && /^(rueck|dabei|raus|neu)$/.test(j.art)) {
    sid = j.sid;
    let T = {}; try { T = await speicher("readwrite", (s, g) => { s.get("eingang").onsuccess = e => { const L = ((e.target.result || {}).L || []).filter(o => o.sid !== j.sid || o.art !== j.art || o.pid !== j.pid); s.put({ L: [...L, j].slice(-50) }, "eingang"); s.get("teile").onsuccess = q => g({ T: q.target.result || {}, L: [...L, j] }); }; }); } catch (e) {}
    const r = (T.T || {})[sid], tour = kurz(r && r.name, 60) || kurz(j.tour, 60) || "Geteilte Tour", wer = kurz(j.name, 30) || "Jemand", was = kurz(j.kurz, 160), n = +j.n || 0;
    if (j.art === "neu") { titel = tour + " hat einen neuen Stand"; text = was || "Die Tour wurde geändert."; }
    else if (j.art === "dabei") { titel = wer + " ist jetzt dabei"; text = tour + ": " + wer + " bekommt Bescheid, wenn du etwas änderst."; }
    else if (j.art === "raus") { titel = wer + " bekommt keinen Bescheid mehr"; text = tour + ": " + wer + " hat das ausgeschaltet."; }
    else { titel = wer + (n > 1 ? " hat " + n + " Dinge geändert" : n ? " hat etwas geändert" : " hat Änderungen zurückgenommen"); text = tour + (was ? ": " + was : ""); }
    const S = new Set(Object.values(T.T || {}).filter(neues).map(o => o.sid)); for (const o of T.L || [j]) if (!/^(dabei|raus)$/.test(o.art) && (o.art === "neu" || o.n)) S.add(o.sid);
    if (S.size && self.navigator.setAppBadge) try { await self.navigator.setAppBadge(S.size); } catch (e) {}
  }
  await self.registration.showNotification(titel, { body: text, tag: (sid || "probe") + (j.pid || "") + (/^(dabei|raus)$/.test(j.art) ? "-d" : ""), icon: "logo/app-192.png", badge: "logo/app-melde-96.png", lang: "de", data: { sid } });
  for (const f of await self.clients.matchAll({ type: "window" })) f.postMessage({ eingang: true });
}
self.addEventListener("push", e => { let j = {}; try { j = Object(e.data.json()); } catch (x) {} e.waitUntil(zeige(j)); });
self.addEventListener("notificationclick", e => {
  e.notification.close(); const { sid, link, wo } = e.notification.data || {};
  e.waitUntil((async () => {
    for (const f of await self.clients.matchAll({ type: "window", includeUncontrolled: true })) if (f.url.startsWith(GRUND)) { try { await f.focus(); } catch (x) {} if (link) f.postMessage({ link }); else if (wo) f.postMessage({ wo }); else if (sid) f.postMessage({ meldung: sid }); return; }
    await self.clients.openWindow(GRUND + (link ? link : wo ? "#wo=" + wo : sid ? "#meldung=" + sid : ""));
  })());
});
