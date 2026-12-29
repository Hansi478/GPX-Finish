// Browser-Teil der Web-App: Speicher, Offline-Karten, COROS, Zwischenablage und Updates.
// Die Seite schickt dieselben Mitteilungen wie an Scriptable (siehe huelle.js), hier werden sie im Browser erledigt.
(() => {
const VERSION = "%%VERSION%%", HIER = location.origin + location.pathname.replace(/[^/]*$/, ""), $ = i => document.getElementById(i);

// ---------------------------------------------------------------- Speicher im Browser
// daten: Optionen, COROS-Zugang und gemerkte Änderungen je Strecke; kacheln: Kartenteile für alle Routen gemeinsam; strecken: gespeicherte Routen mit ihren Kartenteilen
const FEST = /^(optionen|konto|anmeldung|offline|dropbox|dbxanmeldung|teile|tour_.*)$/; // feste Einträge in daten, alles andere sind Strecken
const FAECHER = ["daten", "kacheln", "strecken"], RAM = {};
let db = null;
const auf = () => db || (db = new Promise((gut, schlecht) => {
  const r = indexedDB.open("GPX-Finish", 1);
  r.onupgradeneeded = () => { for (const f of FAECHER) r.result.createObjectStore(f); };
  r.onerror = () => schlecht(r.error);
  r.onsuccess = () => { const d = r.result; d.onclose = () => { db = null; }; d.onversionchange = () => { d.close(); db = null; }; gut(d); };
}));
// f arbeitet in einer Transaktion und meldet sein Ergebnis mit g. Safari verliert die Verbindung im Hintergrund manchmal, darum ein zweiter Versuch
async function fach(namen, art, f) {
  for (let i = 0; ; i++) try {
    const d = await auf();
    return await new Promise((gut, schlecht) => {
      const t = d.transaction(namen, art);
      let e;
      t.oncomplete = () => gut(e);
      t.onerror = t.onabort = () => schlecht(t.error || Error("Speicher"));
      f(n => t.objectStore(n), v => { e = v; });
    });
  } catch (e) { db = null; if (i) throw e; }
}
const dann = (r, f) => { r.onsuccess = () => f(r.result); };
// Lässt der Browser nichts speichern, bleiben die Daten wenigstens bis zum Schließen
const lies = id => fach("daten", "readonly", (s, g) => dann(s("daten").get(id), g)).then(v => Object.assign({}, v, RAM[id]), () => RAM[id] || {});
const merke = (id, neu) => fach("daten", "readwrite", s => dann(s("daten").get(id), v => s("daten").put(Object.assign({}, v, neu), id))).catch(() => { RAM[id] = Object.assign({}, RAM[id], neu); });
const ersetze = (id, wert) => { delete RAM[id]; return fach("daten", "readwrite", s => s("daten").put(wert, id)).catch(() => { RAM[id] = wert; }); };
const bleib = () => { try { navigator.storage.persist().catch(() => {}); } catch (e) {} };

let route = null; // { text, name, o }: die offene Route, so wie sie hereinkam
const oeffne = () => window.oeffne(route.text, route.name, route.o || {});

// ---------------------------------------------------------------- Offline-Karten
const alleStrecken = () => fach("strecken", "readonly", (s, g) => { const L = {}; s("strecken").openCursor().onsuccess = e => { const c = e.target.result; if (!c) return g(L); L[c.key] = c.value.K; c.continue(); }; });
async function offStand() {
  const O = await lies("offline"), S = await alleStrecken().catch(() => ({})), alle = {};
  let gr = 0;
  const liste = Object.entries(O).filter(([id]) => S[id]).map(([id, o]) => {
    let g = o.plus || 0;
    for (const k in S[id]) { g += S[id][k]; alle[k] = S[id][k]; }
    gr += o.plus || 0;
    return { id, name: o.name, km: o.km, groesse: g, weite: o.weite, t: o.t };
  }).sort((a, b) => b.t - a.t);
  for (const k in alle) gr += alle[k];
  return { liste, gr, alle };
}
// Kartenteile löschen, die keine gespeicherte Route mehr braucht
async function offRaeume() {
  const { alle } = await offStand();
  await fach("kacheln", "readwrite", s => { s("kacheln").openKeyCursor().onsuccess = e => { const c = e.target.result; if (!c) return; if (!(c.key in alle)) s("kacheln").delete(c.key); c.continue(); }; }).catch(() => {});
}
let offRoute = null, offNeu = {};
async function offline(o) {
  try {
    if (o.tu === "anfang") {
      bleib(); offRoute = route; offNeu = {};
      await offRaeume();
      const { liste, alle } = await offStand();
      window.offVorhanden(o.id, liste.some(r => r.id === o.id) ? [] : Object.keys(alle));
    } else if (o.tu === "teil") {
      await fach("kacheln", "readwrite", s => { for (const [k, b] of o.L) if (/^\d+_\d+_\d+$/.test(k)) { s("kacheln").put(b, k); offNeu[k] = b.length; } });
    } else if (o.tu === "abbruch") await offRaeume();
    else if (o.tu === "fertig") {
      const { alle } = await offStand(), da = new Set(await fach("kacheln", "readonly", (s, g) => dann(s("kacheln").getAllKeys(), g))), K = {};
      for (const k of o.K) { if (!da.has(k)) throw Error("Teil fehlt"); K[k] = offNeu[k] || alle[k] || 0; }
      await fach("strecken", "readwrite", s => s("strecken").put({ route: offRoute, K }, o.id));
      await merke("offline", { [o.id]: o.info });
      await offRaeume();
    } else if (o.tu === "weg" || o.tu === "alles") {
      const O = await lies("offline"), weg = o.tu === "alles" ? Object.keys(O) : [o.id];
      for (const id of weg) delete O[id];
      await ersetze("offline", O);
      await fach(["strecken", "daten"], "readwrite", s => {
        for (const id of weg) {
          s("strecken").delete(id);
          // Punkte und Öffnungszeiten mit löschen, eigene Checkpoints und Umwege bleiben
          dann(s("daten").get(id), g => { if (!g) return; const b = {}; for (const k of ["stand", "strecke"]) if (k in g) b[k] = g[k]; s("daten").put(b, id); });
        }
      });
      await offRaeume();
    } else if (o.tu === "oeffne") {
      route = (await fach("strecken", "readonly", (s, g) => dann(s("strecken").get(o.id), g))).route;
      oeffne();
      return;
    }
    if (o.tu === "fertig" || o.tu === "weg" || o.tu === "alles") { const s = await offStand(); window.offListe(s.liste, s.gr); }
  } catch (e) {
    if (o.tu === "oeffne") window.coros({ fehler: "Die gespeicherte Route ließ sich nicht öffnen." });
    else if (o.tu !== "abbruch") { await offRaeume().catch(() => {}); window.offFehler("Das Speichern hat nicht geklappt. Ist noch Platz frei?"); }
  }
}
// Gemerkte Änderungen und Kartenteile einer Strecke, die gerade geöffnet wurde
async function hole(id) {
  const g = await lies(id), f = (await lies("offline"))[id];
  const teile = async () => {
    const K = Object.keys((await fach("strecken", "readonly", (s, g) => dann(s("strecken").get(id), g)).catch(() => null) || {}).K || {});
    for (let i = 0; i < K.length; i += 60) window.offKacheln(id, await fach("kacheln", "readonly", (s, g) => { const L = []; g(L); for (const k of K.slice(i, i + 60)) dann(s("kacheln").get(k), b => { if (b) L.push([k.replace(/_/g, "/"), b]); }); }));
  };
  // Gespeicherte Punkte sofort zeigen, die Karte kommt Paket für Paket nach
  const sofort = f && (g.punkte || []).length && g.faehren;
  if (f && !sofort) await teile();
  window.gemerkt({ id, stand: g.stand || null, strecke: g.strecke || null, punkte: g.punkte || [], orte: g.orte || [], faehren: g.faehren || null, info: g.info || {}, wind: g.wind || null, belag: g.belag || null, mehr: g.mehr || [], alt: f ? !g.punkte : !g.zeit || Date.now() - g.zeit > 30 * 864e5 });
  if (sofort) { await teile(); window.offDa(); }
}

// ---------------------------------------------------------------- COROS: Anmeldung und Zugriff nach der Entwickler-Anleitung von COROS
const START = "https://mcp.coros.com", ERSATZ = "http://127.0.0.1:43123/callback", UMFANG = "openid offline_access mcp.tools";
let konto = null, bereit = false, nr = 0, zuletzt = [];
const merkeKonto = async k => { konto = k; bereit = false; await ersetze("konto", k || {}); };
const vonCoros = u => { if (!/^https:\/\/([\w-]+\.)*coros\.com(\/|$)/.test(String(u))) throw Error("COROS hat eine unerwartete Adresse genannt."); return String(u); };
async function anfrage(url, { form, json, kopf = {}, zeit = 60 } = {}) {
  const c = new AbortController(), uhr = setTimeout(() => c.abort(), zeit * 1000), o = { headers: Object.assign({ Accept: "application/json" }, kopf), signal: c.signal, cache: "no-store" };
  if (form) { o.method = "POST"; o.body = new URLSearchParams(form); }
  if (json) { o.method = "POST"; o.headers["Content-Type"] = "application/json"; o.body = JSON.stringify(json); }
  try { const r = await fetch(url, o); return { code: r.status, text: await r.text() }; }
  catch (e) { const f = Error("COROS ist gerade nicht erreichbar. Prüfe das Internet und versuche es noch einmal."); f.netz = true; throw f; }
  finally { clearTimeout(uhr); }
}
// Antwort als JSON, auch wenn sie als Ereignisstrom kommt
function lesen(t) {
  t = String(t || "").trim();
  if (/^[{[]/.test(t)) { try { return JSON.parse(t); } catch (e) { return {}; } }
  const L = [];
  for (const block of t.split(/\r?\n\r?\n/)) {
    const d = block.split(/\r?\n/).filter(z => z.startsWith("data:")).map(z => z.slice(5).replace(/^ /, "")).join("\n");
    if (d) try { L.push(JSON.parse(d)); } catch (e) {}
  }
  return L.reverse().find(j => j && (j.result || j.error)) || {};
}
const zu64url = b => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""), zufall = n => zu64url(crypto.getRandomValues(new Uint8Array(n)));
// Bereitet die Anmeldung vor. rueck: Adresse, zu der COROS danach zurückleitet. Nennt die Anmeldeseite, oder nichts, wenn COROS diese Adresse nicht annimmt
async function vorbereiten(rueck, von) {
  const q = lesen((await anfrage(START + "/.well-known/oauth-protected-resource/mcp")).text), wer = String((q.authorization_servers || [])[0] || "").replace(/\/$/, "");
  const o = lesen((await anfrage(vonCoros(wer) + "/.well-known/oauth-authorization-server")).text), mcp = vonCoros(q.resource);
  [o.authorization_endpoint, o.token_endpoint, o.registration_endpoint].forEach(vonCoros);
  const e = await anfrage(o.registration_endpoint, { json: { client_name: "GPX-Finish", redirect_uris: [rueck], grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], scope: UMFANG, token_endpoint_auth_method: "none" } }), client = lesen(e.text).client_id;
  if (!client) { if (e.code >= 500 || e.code === 429) throw Error("COROS antwortet gerade nicht (Fehler " + e.code + ")."); return null; }
  const geheim = zufall(48), marke = zufall(24);
  // Die offene Route mit merken: Die Seite lädt nach der Anmeldung neu
  await ersetze("anmeldung", { offen: Date.now(), client, geheim, marke, rueck, von, mcp, token: o.token_endpoint, widerruf: o.revocation_endpoint, route });
  return o.authorization_endpoint + "?" + new URLSearchParams({ response_type: "code", client_id: client, redirect_uri: rueck, scope: UMFANG, code_challenge: zu64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(geheim)))), code_challenge_method: "S256", resource: mcp, state: marke });
}
// Zweiter Teil der Anmeldung. a: was COROS an die Adresse gehängt hat
async function abschliessen(a) {
  const m = await lies("anmeldung");
  if (a.error || !a.code) throw Error("Die Anmeldung bei COROS wurde nicht abgeschlossen.");
  if (!m.marke || a.state !== m.marke) { const f = Error("Diese Anmeldung wurde in einem anderen Fenster begonnen. Kopiere die Adresse und füge sie dort in den Optionen ein."); f.fremd = true; throw f; }
  const t = await anfrage(m.token, { form: { grant_type: "authorization_code", client_id: m.client, code: a.code, redirect_uri: m.rueck, code_verifier: m.geheim } }), j = lesen(t.text);
  if (t.code !== 200 || !j.access_token) throw Error("COROS hat die Anmeldung nicht bestätigt (Fehler " + t.code + "). Versuche es noch einmal.");
  await merkeKonto({ client: m.client, mcp: m.mcp, token: m.token, widerruf: m.widerruf, zugang: j.access_token, neu: j.refresh_token || "", bis: Date.now() + (Number(j.expires_in) || 3600) * 1000 });
  await ersetze("anmeldung", {});
  bleib();
  return m;
}
async function erneuere() {
  const r = await anfrage(konto.token, { form: { grant_type: "refresh_token", client_id: konto.client, refresh_token: konto.neu } }), j = lesen(r.text);
  if (r.code === 200 && j.access_token) await merkeKonto(Object.assign({}, konto, { zugang: j.access_token, neu: j.refresh_token || konto.neu, bis: Date.now() + (Number(j.expires_in) || 3600) * 1000 }));
  else if (r.code === 400 || r.code === 401) { await merkeKonto(null); throw Error("Die Anmeldung bei COROS ist abgelaufen. Verbinde die App noch einmal."); }
  else throw Error("COROS antwortet gerade nicht (Fehler " + r.code + ").");
}
async function frage(method, params) {
  if (konto.bis - Date.now() < 300000) await erneuere();
  for (let i = 0; ; i++) {
    const r = await anfrage(konto.mcp, { json: { jsonrpc: "2.0", id: ++nr, method, params }, kopf: { Authorization: "Bearer " + konto.zugang, Accept: "application/json, text/event-stream" }, zeit: 90 });
    if (r.code === 401 && !i) { await erneuere(); continue; }
    if (r.code === 429) throw Error("COROS bremst gerade. Warte ein paar Minuten und versuche es noch einmal.");
    if (r.code !== 200) throw Error("COROS antwortet gerade nicht (Fehler " + r.code + ").");
    const j = lesen(r.text);
    if (j.error) throw Error("COROS meldet: " + String(j.error.message || "").slice(0, 160));
    if (!j.result) throw Error("COROS hat eine unerwartete Antwort geschickt.");
    return j.result;
  }
}
async function werkzeug(name, args) {
  if (!bereit) { await frage("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "GPX-Finish", version: VERSION } }); bereit = true; }
  return frage("tools/call", { name, arguments: args });
}
const texte = e => (e.content || []).filter(c => c && c.type === "text").map(c => c.text).join("\n");
async function liste(weiter) {
  const e = await werkzeug("queryRoutes", weiter ? { cursor: String(weiter) } : {}), t = texte(e), routen = [];
  if (e.isError) throw Error("COROS meldet: " + t.slice(0, 160));
  for (const z of t.split("\n")) {
    const m = z.match(/^\s*\d+[.)]\s+(.*) [—–-] ([^,—–]+), ([\d.,]+) km\b.*?(\d{4}-\d\d-\d\d).*?\bid:?\s*(\d+)/i);
    if (m) routen.push({ name: m[1].trim(), sport: m[2].trim(), km: parseFloat(m[3].replace(/,/g, "")), tag: m[4], id: m[5] });
  }
  if (!routen.length && /\d{12,}/.test(t)) throw Error("COROS schickt die Liste in einer neuen Form. Nimm so lange die GPX-Datei und sag mir Bescheid.");
  const w = (t.match(/next cursor:?\s*[`"']?([\w-]+)/i) || [])[1];
  zuletzt = zuletzt.concat(routen);
  return { routen, weiter: w && !/^(none|null|n|-)$/i.test(w) ? w : null };
}
// Die GPX steckt je nach Antwort als Text, als Base64 oder hinter einem Link
const istGpx = s => /<([\w-]+:)?gpx[\s>]/.test(s || "");
async function holeRoute(id) {
  const e = await werkzeug("queryRoutes", { routeId: String(id) }), links = [];
  let g = "";
  const sieh = v => {
    if (g || v == null) return;
    if (typeof v === "object") { Object.values(v).forEach(sieh); return; }
    if (typeof v !== "string") return;
    if (istGpx(v)) g = v;
    else if (v.length > 300 && /^[A-Za-z0-9+/=\s]+$/.test(v)) { try { const s = new TextDecoder().decode(Uint8Array.from(atob(v.replace(/\s/g, "")), c => c.charCodeAt(0))); if (istGpx(s)) g = s; } catch (x) {} }
    else for (const m of v.replace(/\\\//g, "/").matchAll(/https:\/\/[^\s"'<>()\]}\\]+/g)) links.push(m[0]);
  };
  sieh(e.content); sieh(e.structuredContent);
  for (const u of links.slice(0, 3)) if (!g) try { const r = await anfrage(u, { zeit: 90, kopf: { Accept: "*/*" } }); if (istGpx(r.text)) g = r.text; } catch (x) {}
  if (!g) throw Error(e.isError ? "COROS meldet: " + texte(e).slice(0, 160) : "COROS hat zu dieser Route keine GPX-Datei geschickt.");
  const a = g.search(/<\?xml|<([\w-]+:)?gpx[\s>]/), z = g.search(/<\/([\w-]+:)?gpx>/);
  return z > 0 ? g.slice(a, z) + g.slice(z).match(/^<\/([\w-]+:)?gpx>/)[0] : g.slice(a);
}
// Legt immer eine neue Route an, vorhandene bleiben unberührt
async function sendeRoute(o) {
  let e;
  try { e = await werkzeug("uploadRouteFile", { fileName: o.name, fileContent: o.gpx, routeType: o.typ === 2 ? 2 : 1, routeName: String(o.titel).slice(0, 95) }); }
  catch (x) { if (x.netz) throw Error("COROS hat nicht rechtzeitig geantwortet. Sieh erst in der COROS-App nach, ob die Route schon da ist, bevor du sie noch einmal sendest."); throw x; }
  const t = texte(e);
  if (/already|duplicate/i.test(t) && !/\baccepted\b|success/i.test(t)) throw Error("Genau diese Route liegt schon in COROS. Ändere etwas daran oder lösche dort die alte.");
  if (e.isError || (/reject|fail|not accepted|exceed|too large|already|duplicate/i.test(t) && !/\baccepted\b|success/i.test(t))) throw Error("COROS nimmt die Route nicht an: " + t.slice(0, 200));
}
async function coros(o) {
  const anm = /^(verbinden|safari|einfuegen)$/.test(o.tu);
  try {
    if (o.tu === "trennen") {
      const k = konto; await merkeKonto(null); zuletzt = [];
      if (k && k.widerruf && k.neu) await anfrage(vonCoros(k.widerruf), { form: { token: k.neu, token_type_hint: "refresh_token", client_id: k.client } }).catch(() => {});
      return;
    }
    if (o.tu === "verbinden") {
      const u = await vorbereiten(HIER, o.von);
      if (u) { location.assign(u); return; }
      o.tu = "safari"; // COROS nimmt unsere Adresse nicht an: gleich den Ersatzweg zeigen
    }
    if (o.tu === "safari") {
      const u = await vorbereiten(ERSATZ, o.von);
      if (!u) throw Error("COROS hat die App nicht angenommen.");
      window.coros({ an: false, verbunden: false, safari: true, weg2: u, von: o.von });
      return;
    }
    if (o.tu === "einfuegen") {
      const i = o.text.indexOf("?"), m = await abschliessen(Object.fromEntries(new URLSearchParams(i < 0 ? "" : o.text.slice(i + 1).split("#")[0])));
      window.coros({ an: true, verbunden: true, von: o.von || m.von });
      return;
    }
    if (!konto) throw Error("COROS ist nicht verbunden. Das geht in den Optionen.");
    if (o.tu === "hole") {
      const text = await holeRoute(o.id), z = zuletzt.find(r => r.id === o.id) || {};
      route = { text, name: (z.name || "Route") + ".gpx", o: { name: z.name, sport: z.sport, cid: o.id } };
      oeffne();
    } else if (o.tu === "sende") { await sendeRoute(o); window.coros({ an: true, gesendet: true }); }
    else { const l = await liste(o.weiter); window.coros({ an: true, neu: !o.weiter, routen: l.routen, weiter: l.weiter }); }
  } catch (e) {
    const f = { an: !!konto, safari: !konto, fehler: String((e && e.message) || e) };
    if (anm) Object.assign(f, { verbunden: false, von: o.von }); else if (o.tu === "sende") f.bei = "sende";
    window.coros(f);
  }
}

// ---------------------------------------------------------------- Zwischenablage und geteilte Dateien: GPX-Text oder Link auf eine GPX-Datei
async function ausText(t) {
  t = String(t || "").trim();
  const eigen = t.match(/#(tour|zurueck)=[^\s"'<>]+/);
  if (eigen && t.includes(HIER.replace(/^https?:/, ""))) return geteilteTour(eigen[0]);
  let text = t, name = "Route.gpx";
  if (!istGpx(t)) {
    const u = (t.match(/https:\/\/[^\s"'<>]+/i) || [])[0], selbst = "Lade die GPX-Datei herunter und öffne sie über „GPX-Datei“.";
    if (!u) throw Error(/^http:/i.test(t) ? "Dieser Link ist nicht verschlüsselt (http). " + selbst : "In der Zwischenablage ist keine Route. Kopiere den Inhalt einer GPX-Datei oder einen Link auf eine GPX-Datei.");
    if (/^https:\/\/([\w-]+\.)*komoot\.\w+\//i.test(u)) throw Error("Komoot gibt Touren nicht über einen Link heraus. Öffne sie über COROS oder exportiere sie in Komoot als GPX-Datei.");
    let r;
    try { r = await fetch(u); text = await r.text(); } catch (e) { throw Error("Diese Seite lässt sich nicht direkt laden. " + selbst); }
    if (!r.ok) throw Error("Unter dem Link gibt es keine Datei (Fehler " + r.status + ").");
    if (!istGpx(text)) throw Error("Der Link führt nicht direkt zu einer GPX-Datei. " + selbst);
    const n = u.split(/[?#]/)[0].split("/").pop();
    if (/\.gpx$/i.test(n)) try { name = decodeURIComponent(n); } catch (e) { name = n; }
  }
  route = { text, name, o: { ablage: true } };
  oeffne();
}
const meldeAblage = e => window.ablage({ fehler: String((e && e.message) || e) });
// Muss direkt beim Antippen lesen, sonst erlaubt der Browser es nicht
function ausAblage() {
  let p;
  try { p = navigator.clipboard.readText(); } catch (e) { p = Promise.reject(e); }
  p.then(ausText, () => { throw Error("Die Zwischenablage ist gesperrt. Erlaube das Einsetzen oder öffne die Datei über „GPX-Datei“."); }).catch(meldeAblage);
}
// Android: Das Teilen-Menü legt die Datei über sw.js im Zwischenspeicher ab
async function geteiltes() {
  const c = await caches.open("gpx-finish-geteilt"), r = await c.match("datei");
  await c.delete("datei");
  if (!r) throw Error("Die geteilte Datei kam nicht an. Öffne sie über „GPX-Datei“.");
  const t = await r.text(), n = decodeURIComponent(r.headers.get("x-name") || "");
  if (n && istGpx(t)) { route = { text: t, name: n }; oeffne(); } else await ausText(t);
}

// ---------------------------------------------------------------- Dropbox: Anmeldung (PKCE), eigener Ordner, geteilte Links
const DBK = "8vqzjfz262liij2", DBR = "files.content.write files.content.read sharing.write sharing.read"; // öffentliche Kennung der App bei Dropbox
let dbk = null, dbKette = Promise.resolve();
const dbMerke = async k => { dbk = k; await ersetze("dropbox", k || {}); };
const dbOffen = an => { try { if (an === undefined) return localStorage.getItem("gpx-finish-offen"); an ? localStorage.setItem("gpx-finish-offen", "1") : localStorage.removeItem("gpx-finish-offen"); } catch (e) {} };
const dbStand = o => window.dbx(Object.assign({ an: !!dbk, auto: !dbk || dbk.auto !== false, zeit: (dbk && dbk.zeit) || 0, laeuft: false, wartet: false }, o));
async function dbHole(url, o, zeit = 60) {
  const c = new AbortController(), uhr = setTimeout(() => c.abort(), zeit * 1000);
  try { const r = await fetch(url, Object.assign({ signal: c.signal, cache: "no-store" }, o)); return { code: r.status, text: await r.text(), warte: +r.headers.get("Retry-After") || 0 }; }
  catch (e) { const f = Error("Dropbox ist gerade nicht erreichbar. Prüfe das Internet."); f.netz = true; throw f; }
  finally { clearTimeout(uhr); }
}
const dbJson = t => { try { return JSON.parse(t); } catch (e) { return {}; } };
const dbToken = f => dbHole("https://api.dropboxapi.com/oauth2/token", { method: "POST", body: new URLSearchParams(Object.assign({ client_id: DBK }, f)) });
async function dbNeu() {
  const r = await dbToken({ grant_type: "refresh_token", refresh_token: dbk.neu }), j = dbJson(r.text);
  if (r.code === 200 && j.access_token) return dbMerke(Object.assign({}, dbk, { zugang: j.access_token, bis: Date.now() + (Number(j.expires_in) || 14400) * 1000 }));
  if (r.code === 400 || r.code === 401) { await dbMerke(null); throw Error("Die Anmeldung bei Dropbox ist abgelaufen. Verbinde die App noch einmal."); }
  throw Error("Dropbox antwortet gerade nicht (Fehler " + r.code + ").");
}
// weg: Befehl, arg: Angaben, inhalt: Dateiinhalt zum Hochladen, laden: Antwort ist eine Datei
async function dbFrage(weg, arg, { inhalt, laden } = {}) {
  if (dbk.bis - Date.now() < 300000) await dbNeu();
  for (let i = 0; ; i++) {
    const datei = laden || inhalt !== undefined, h = { Authorization: "Bearer " + dbk.zugang };
    if (datei) h["Dropbox-API-Arg"] = JSON.stringify(arg).replace(/[\u007f-\uffff]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
    if (!laden) h["Content-Type"] = datei ? "application/octet-stream" : "application/json";
    const r = await dbHole("https://" + (datei ? "content" : "api") + ".dropboxapi.com/2/" + weg, { method: "POST", headers: h, body: laden ? undefined : datei ? inhalt : JSON.stringify(arg) });
    if (r.code === 200) return laden ? r.text : dbJson(r.text);
    const was = String(dbJson(r.text).error_summary || r.text);
    if (/missing_scope/.test(was)) throw Error("Der App fehlt bei Dropbox eine Erlaubnis. Schalte sie dort unter „Permissions“ ein und verbinde die App neu.");
    if (r.code === 401 && !i) { await dbNeu(); continue; }
    if (r.code === 429 && i < 2) { await new Promise(g => setTimeout(g, Math.min(20, r.warte || 2) * 1000)); continue; }
    if (/insufficient_space/.test(was)) throw Error("Deine Dropbox ist voll.");
    const f = Error(r.code === 409 ? "Dropbox meldet: " + was.slice(0, 120) : "Dropbox antwortet gerade nicht (Fehler " + r.code + ")."); f.was = was; throw f;
  }
}
async function dbVerbinden(von) {
  const geheim = zufall(48), marke = "dbx-" + zufall(24);
  await ersetze("dbxanmeldung", { geheim, marke, von, route });
  location.assign("https://www.dropbox.com/oauth2/authorize?" + new URLSearchParams({ response_type: "code", client_id: DBK, redirect_uri: HIER, code_challenge: zu64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(geheim)))), code_challenge_method: "S256", token_access_type: "offline", scope: DBR, state: marke, locale: "de" }));
}
async function dbAbschliessen(a) {
  const m = await lies("dbxanmeldung");
  await ersetze("dbxanmeldung", {});
  let fehler = "";
  try {
    if (a.error || !a.code) throw Error("Die Anmeldung bei Dropbox wurde nicht abgeschlossen.");
    if (!m.marke || a.state !== m.marke) throw Error("Diese Anmeldung wurde in einem anderen Fenster begonnen. Verbinde die App noch einmal.");
    const t = await dbToken({ grant_type: "authorization_code", code: a.code, redirect_uri: HIER, code_verifier: m.geheim }), j = dbJson(t.text);
    if (t.code !== 200 || !j.access_token || !j.refresh_token) throw Error("Dropbox hat die Anmeldung nicht bestätigt (Fehler " + t.code + "). Versuche es noch einmal.");
    await dbMerke({ neu: j.refresh_token, zugang: j.access_token, bis: Date.now() + (Number(j.expires_in) || 14400) * 1000, auto: true, zeit: 0, nr: zufall(4).replace(/[^a-z0-9]/gi, "x").slice(0, 4).toLowerCase() });
    bleib();
  } catch (e) { fehler = e.message; }
  if (m.route) { route = m.route; oeffne(); }
  dbStand({ fehler });
  window.dbxZurueck(m.von);
  if (!fehler) { dropbox({ tu: "sichern" }); dropbox({ tu: "geteilt" }); }
}
const geraet = () => { const u = navigator.userAgent; return /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? "iPad" : /Android/.test(u) ? "Android" : /Windows/.test(u) ? "PC" : /Macintosh/.test(u) ? "Mac" : "Computer"; };
// Aus dem Link von Dropbox wird ein Link auf diese App. Alles hinter # bleibt im Browser und geht nicht an GitHub
const TOUR = /^(scl\/fi\/[\w-]+|s\/[\w-]+)\/[^/?#\s]+$/;
function tourLink(url) {
  const u = new URL(url), p = u.pathname.slice(1).replace(/[()'!*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
  if (!/(^|\.)dropbox\.com$/.test(u.hostname) || !TOUR.test(p)) throw Error("Dropbox hat einen unerwarteten Link geschickt.");
  return HIER + "#tour=" + p + (u.searchParams.get("rlkey") ? "&k=" + u.searchParams.get("rlkey") : "");
}
// ort: Weg und Schlüssel eines geteilten Links, so wie er hinter #tour= steht
async function holeGeteiltes(ort) {
  const m = String(ort).match(/^([^&]+)(?:&k=([\w-]+))?$/);
  if (!m || !TOUR.test(m[1])) throw Error("Dieser Link ist unvollständig. Bitte um einen neuen.");
  let r;
  try { r = await dbHole("https://dl.dropboxusercontent.com/" + m[1] + (m[2] ? "?rlkey=" + m[2] : ""), {}); } catch (e) { const f = Error("Die geteilte Tour ließ sich nicht laden. Prüfe das Internet und öffne den Link noch einmal."); f.netz = true; throw f; }
  if (r.code === 429 || r.code >= 500) { const f = Error("Dropbox antwortet gerade nicht. Öffne den Link später noch einmal."); f.netz = true; throw f; }
  if (r.code !== 200) throw Error("Diese Tour wird nicht mehr geteilt.");
  return r.text;
}
async function geteilteTour(h) {
  history.replaceState(history.state, "", HIER);
  if (/^#zurueck=/.test(h)) return rueckLink(h.slice(9));
  const ort = h.replace(/^#tour=/, ""), text = await holeGeteiltes(ort);
  if (!istGpx(text)) throw Error("Diese Tour wird nicht mehr geteilt.");
  let name = "Tour.gpx";
  try { name = decodeURIComponent(ort.split("&")[0].split("/").pop()); } catch (e) {}
  await zeigeGeteilt(text, name, ort);
}
async function zeigeGeteilt(text, name, ort) {
  const sid = window.teilOffen(text, ort);
  if (sid === "von") { const m = text.match(/<!--gpx-finish:([A-Za-z0-9+/=]+)-->/); return oeffneEigene(JSON.parse(atob(m[1]).replace(/[^\x20-\x7e]/g, "")).sid); }
  route = { text, name, o: { ablage: true, mitdir: true, sid } };
  if (sid) await ersetze("tour_" + sid, route);
  oeffne();
}
async function oeffneEigene(sid) {
  const r = await lies("tour_" + sid);
  if (!r.text) throw Error("Diese Tour liegt nicht mehr auf diesem Gerät. Öffne sie über COROS oder die GPX-Datei.");
  route = r; oeffne();
}
// Änderungen, die jemand als Link zurückschickt
async function rueckLink(t) {
  let j;
  try {
    const b = Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
    j = JSON.parse(await new Response(b[0] === 31 && b[1] === 139 ? new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip")) : b).text());
  } catch (e) { throw Error("Dieser Link ist unvollständig. Bitte um einen neuen."); }
  const sid = window.teilRueck(j);
  if (!sid) throw Error("Diese Änderungen gehören zu einer Tour, die hier nicht geteilt wurde. Kopiere den Link, öffne GPX-Finish so wie beim Teilen und tippe auf „Zwischenablage“.");
  await oeffneEigene(sid);
}
async function teil(o) {
  if (o.tu === "pruefe") { for (const p of o.L) try { window.teilNeu({ sid: p.sid, pid: p.pid, text: await holeGeteiltes(p.ort) }); } catch (e) {} return; }
  try {
    await kette;
    if (!o.link) return await oeffneEigene(o.sid);
    try { const t = await holeGeteiltes(o.link); if (!istGpx(t)) throw Error("Diese Tour wird nicht mehr geteilt."); await zeigeGeteilt(t, "Tour.gpx", o.link); }
    catch (e) {
      // Ohne Internet gilt der zuletzt geladene Stand
      const r = await lies("tour_" + o.sid);
      if (!r.text) throw e;
      route = r; oeffne(); window.teilFehler(e.netz ? "Kein Internet, das ist der zuletzt geladene Stand." : e.message + " Das ist der letzte Stand.");
    }
  } catch (e) { window.teilFehler(e.message); }
}
const sammle = async () => ({ optionen: await lies("optionen"), strecken: await fach("daten", "readonly", (s, g) => { const L = {}; g(L); s("daten").openCursor().onsuccess = e => { const c = e.target.result; if (!c) return; if (c.value && c.value.stand) L[c.key] = Object.assign({ stand: c.value.stand }, "strecke" in c.value ? { strecke: c.value.strecke } : {}); c.continue(); }; }) });
const dropbox = o => { if (o.tu === "offen") return dbOffen(true); dbKette = dbKette.then(() => dbTu(o)); return dbKette; };
async function dbTu(o) {
  try {
    if (o.tu === "verbinden") return await dbVerbinden(o.von);
    if (o.tu === "trennen") {
      const k = dbk; await dbMerke(null); dbOffen(false); dbStand({ fehler: "" });
      if (k) await dbHole("https://api.dropboxapi.com/2/auth/token/revoke", { method: "POST", headers: { Authorization: "Bearer " + k.zugang } }).catch(() => {});
      return;
    }
    if (!dbk) { if (o.tu === "teile") throw Error("Dropbox ist nicht verbunden. Das geht in den Optionen."); return; }
    if (o.tu === "auto") return await dbMerke(Object.assign({}, dbk, { auto: o.wert }));
    if (o.tu === "sichern") {
      dbStand({ laeuft: true }); dbOffen(false);
      try {
        await kette; // erst alles Gemerkte schreiben
        const zeit = Date.now(), g = geraet();
        // Jedes Gerät hat seine eigene Datei, so überschreibt keins das andere
        await dbFrage("files/upload", { path: "/Sicherung/" + g + " " + dbk.nr + ".json", mode: "overwrite", mute: true }, { inhalt: JSON.stringify({ art: "GPX-Finish Dropbox", v: 1, zeit, geraet: g, daten: await sammle() }) });
        await dbMerke(Object.assign({}, dbk, { zeit })); dbStand({ fehler: "" });
      } catch (e) { dbOffen(true); throw e; }
    } else if (o.tu === "sicherungen") {
      let r = { entries: [] };
      try { r = await dbFrage("files/list_folder", { path: "/Sicherung" }); } catch (e) { if (!/not_found/.test(e.was || "")) throw e; }
      window.dbxSicherungen(r.entries.filter(f => f[".tag"] === "file" && /\.json$/.test(f.name)).map(f => ({ pfad: f.path_lower, geraet: f.name.replace(/\.json$/, ""), t: Date.parse(f.server_modified) })).sort((a, b) => b.t - a.t));
    } else if (o.tu === "lade") {
      const j = dbJson(await dbFrage("files/download", { path: o.pfad }, { laden: true }));
      if (j.art !== "GPX-Finish Dropbox" || j.v !== 1 || !j.daten || typeof j.daten.optionen !== "object") throw Error("Diese Datei ist keine Sicherung von GPX-Finish.");
      post.push({ art: "zurueckspielen", daten: { optionen: j.daten.optionen, strecken: j.daten.strecken } });
    } else if (o.tu === "teile") {
      const f = await dbFrage("files/upload", { path: "/Geteilt/" + o.name, mode: "add", autorename: true, mute: true }, { inhalt: o.gpx });
      const l = await dbFrage("sharing/create_shared_link_with_settings", { path: f.path_lower, settings: { audience: "public", access: "viewer", allow_download: true } });
      await ersetze("tour_" + o.sid, route);
      window.dbxLink({ name: o.titel, link: tourLink(l.url), url: l.url, pfad: f.path_lower, sid: o.sid, sig: o.sig });
      await dbGeteilt();
    } else if (o.tu === "ende") {
      await dbFrage("sharing/revoke_shared_link", { url: o.url }).catch(e => { if (!/not_found|malformed/.test(e.was || "")) throw e; });
      await dbFrage("files/delete_v2", { path: o.pfad }).catch(e => { if (!/not_found/.test(e.was || "")) throw e; });
      window.dbxEnde(o.pfad);
      await dbGeteilt();
    } else if (o.tu === "aktual") {
      await dbFrage("files/upload", { path: o.pfad, mode: "overwrite", mute: true }, { inhalt: o.gpx });
      window.teilAktuell(o.sid, o.sig);
    } else if (o.tu === "zurueck") {
      const pfad = "/Zurueck/" + o.sid + ".json";
      await dbFrage("files/upload", { path: pfad, mode: "overwrite", mute: true }, { inhalt: JSON.stringify(o.paket) });
      let kanal = o.kanal;
      if (!kanal) {
        let u;
        try { u = (await dbFrage("sharing/create_shared_link_with_settings", { path: pfad, settings: { audience: "public", access: "viewer", allow_download: true } })).url; }
        catch (e) { if (!/shared_link_already_exists/.test(e.was || "")) throw e; u = ((await dbFrage("sharing/list_shared_links", { path: pfad, direct_only: true })).links[0] || {}).url; }
        kanal = tourLink(u).split("#tour=")[1];
      }
      window.teilZurueck({ sid: o.sid, kanal, hand: o.hand });
    } else if (o.tu === "geteilt") await dbGeteilt();
  } catch (e) {
    if (o.tu === "zurueck") { window.teilZurueck({ sid: o.sid, fehler: e.message, hand: o.hand }); dbStand({}); }
    else if (o.tu === "aktual") dbStand(e.netz ? {} : { fehler: e.message });
    else if (o.tu === "teile") { window.dbxLink({ fehler: e.message }); dbStand({}); }
    else if (o.tu === "geteilt" && e.netz) dbStand({});
    else dbStand({ fehler: e.message });
  }
}
async function dbGeteilt() {
  const L = []; let c;
  do { const r = await dbFrage("sharing/list_shared_links", c ? { cursor: c } : {}); L.push(...(r.links || [])); c = r.has_more && r.cursor; } while (c && L.length < 500);
  dbStand({ geteilt: L.filter(l => /^\/geteilt\//.test(l.path_lower || "")).flatMap(l => { try { return [{ name: l.name.replace(/\.gpx$/i, ""), url: l.url, pfad: l.path_lower, link: tourLink(l.url), t: Date.parse(l.server_modified) || Date.now() }]; } catch (e) { return []; } }).sort((a, b) => b.t - a.t) });
}
// Was ohne Internet liegen blieb, geht hinaus, sobald es wieder da ist
const dbNachholen = () => { if (dbk && dbk.auto !== false && dbOffen()) dropbox({ tu: "sichern" }); };
addEventListener("online", dbNachholen);

// ---------------------------------------------------------------- Updates: sw.js lädt neue Fassungen, sie gelten ab dem nächsten Start
let dienst = null, geladen = null;
const meldeNeu = o => window.update(Object.assign({ stand: "geladen" }, geladen, o));
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => {
  if (!e.data || !e.data.version || e.data.version === VERSION) return;
  geladen = { version: String(e.data.version), neu: String(e.data.neu || "") };
  meldeNeu({ frisch: true });
});
async function update() {
  if (geladen) return meldeNeu();
  try {
    if (!dienst) throw Error("Dienst");
    await dienst.update();
    if (geladen) return;
    const n = dienst.installing;
    if (!n) return window.update({ stand: "aktuell" });
    window.update({ stand: "laedt" });
    n.addEventListener("statechange", () => { if (n.state === "redundant" && !geladen) window.update({ stand: "fehler" }); });
  } catch (e) { window.update({ stand: "fehler" }); }
}

// ---------------------------------------------------------------- Mitteilungen der Seite
async function erledige(o) {
  if (o.art === "hole") await hole(o.id);
  else if (o.art === "stand") await merke(o.id, "strecke" in o ? { stand: o.wert, strecke: o.strecke } : { stand: o.wert });
  else if (o.art === "lege") await merke(o.id, Object.assign({ punkte: o.punkte, orte: o.orte, faehren: o.faehren || [], mehr: o.mehr || [] }, o.mehr ? {} : { zeit: Date.now() }));
  else if (o.art === "belag" || o.art === "wind" || o.art === "info") await merke(o.id, { [o.art]: o.wert });
  else if (o.art === "optionen") await merke("optionen", o.wert);
  else if (o.art === "offline") await offline(o);
  else if (o.art === "teile") await ersetze("teile", o.wert);
  else if (o.art === "teil" && o.tu === "weg") { delete RAM["tour_" + o.sid]; await fach("daten", "readwrite", s => s("daten").delete("tour_" + o.sid)); }
  else if (o.art === "vergiss") { if (!FEST.test(o.id)) { delete RAM[o.id]; await fach("daten", "readwrite", s => s("daten").delete(o.id)); } }
  else if (o.art === "sichern") {
const k = await lies("konto"), { optionen, strecken } = await sammle();
    window.sicherung({ optionen, konto: k.zugang ? k : null, strecken });
  } else if (o.art === "zurueckspielen") {
    try {
      const { optionen, konto: k, strecken } = o.daten, S = Object.entries(strecken || {}).filter(([, v]) => v && v.stand);
      if (k) [k.mcp, k.token].forEach(vonCoros);
      await fach("daten", "readwrite", s => {
        const d = s("daten");
        d.put(Object(optionen), "optionen"); if ("konto" in o.daten) { d.put(k || {}, "konto"); d.put({}, "anmeldung"); } // Sicherungen aus der Cloud enthalten keinen COROS-Zugang
        for (const [id, v] of S) if (!FEST.test(id)) dann(d.get(id), alt => d.put(Object.assign({}, alt, { stand: v.stand, strecke: v.strecke || null }), id));
      });
      try { sessionStorage.setItem("gpx-finish-zurueck", S.length); } catch (e) {}
      location.reload();
    } catch (e) { window.sichFertig(-1); }
  }
}
const post = window.__post;
let kette = Promise.resolve(), corosKette = Promise.resolve();
// In der Liste steht nur, was noch nicht erledigt ist; daran sieht die Seite, ob der Speicher nachkommt
post.push = (...L) => {
  for (const o of L) {
    if (/^(optionen|stand|vergiss)$/.test(o.art)) window.geaendert?.();
    if (o.art === "ablage") ausAblage();
    else if (o.art === "adresse") navigator.clipboard.writeText(adresse).catch(() => {});
    else if (o.art === "update") update();
    else if (o.art === "offen") route = { text: o.text, name: o.name };
    else if (o.art === "dropbox") dropbox(o);
    else if (o.art === "teil" && o.tu !== "weg") teil(o);
    else if (o.art === "coros") corosKette = corosKette.then(() => coros(o));
    else { Array.prototype.push.call(post, o); kette = kette.then(() => erledige(o)).catch(e => console.error(e)).finally(() => { const i = post.indexOf(o); if (i >= 0) post.splice(i, 1); }); }
  }
  return post.length;
};

// ---------------------------------------------------------------- Android: Die Zurück-Geste schließt erst die offene Seite und verlässt die App erst von der Startseite aus
if (/Android/.test(navigator.userAgent)) {
  const da = i => !$(i).hidden, tipp = q => { const b = document.querySelector(q); if (b) b.click(); return !!b; };
  const zurueck = () => da("frage") ? tipp("#frage .knopf:last-child") : !$("wmenu").hidden ? tipp("#wetter") : da("optionen") ? tipp("#optionen [data-tu=optzu]") : da("zeiten") ? tipp("#zeiten [data-tu=zeitzu]") : da("start") ? tipp("#start [data-tu=karte]") : da("liste") && !document.documentElement.classList.contains("weit") ? tipp("#liste [data-tu=karte]") : tipp("#blatt [data-tu=zu]") || tipp("#blatt [data-tu=start]");
  addEventListener("click", () => { if (!history.state) history.pushState({ app: 1 }, ""); });
  addEventListener("popstate", () => { if (zurueck()) history.pushState({ app: 1 }, ""); });
}

// ---------------------------------------------------------------- Start
let adresse = "";
(async () => {
  const q = Object.fromEntries(new URLSearchParams(location.search)), rueckkehr = (q.code || q.error) && q.state, geteilt = "geteilt" in q, tour = /^#(tour|zurueck)=/.test(location.hash) ? location.hash : "";
  if (location.search) { adresse = location.href; history.replaceState(history.state, "", HIER); }
  const [opt, k, m, off, dk, teile] = await Promise.all([lies("optionen"), lies("konto"), lies("anmeldung"), offStand().catch(() => ({ liste: [], gr: 0 })), lies("dropbox"), lies("teile")]);
  konto = k.zugang ? k : null; dbk = dk.neu ? dk : null;
  fach("daten", "readwrite", s => s("daten").delete("cloud")).catch(() => {}); // Rest aus 0.1.1
  window.beginne({ opt, coros: !!konto, safari: !konto && !!m.offen, offline: off.liste, offGr: off.gr, dropbox: { an: !!dbk, auto: dk.auto !== false, zeit: dk.zeit || 0 }, teile, version: VERSION, datei: !!rueckkehr || geteilt || !!tour });
  const ohne = () => window.beginne({ opt, coros: !!konto, offline: off.liste, offGr: off.gr, version: VERSION });
  if (rueckkehr && /^dbx-/.test(q.state)) await dbAbschliessen(q);
  else if (rueckkehr) {
    const zeig = o => { if (m.route) { route = m.route; oeffne(); } window.coros(Object.assign({ von: m.route || m.von !== "senden" ? m.von || "start" : "start" }, o)); };
    try { await abschliessen(q); zeig({ an: true, verbunden: true }); }
    catch (e) { zeig({ an: !!konto, verbunden: false, safari: true, adresse: e.fremd, fehler: e.message }); }
  } else if (tour) await geteilteTour(tour).catch(e => { ohne(); meldeAblage(e); });
  else if (geteilt) await geteiltes().catch(e => { window.beginne({ opt, coros: !!konto, offline: off.liste, offGr: off.gr, dropbox: { an: !!dbk, auto: dk.auto !== false, zeit: dk.zeit || 0 }, teile, version: VERSION }); meldeAblage(e); });
  try { const n = sessionStorage.getItem("gpx-finish-zurueck"); if (n !== null) { sessionStorage.removeItem("gpx-finish-zurueck"); window.sichFertig(+n); } } catch (e) {}
  dbNachholen();
  addEventListener("hashchange", () => { if (/^#(tour|zurueck)=/.test(location.hash)) geteilteTour(location.hash).catch(e => $("start").hidden ? window.dbxLink({ fehler: e.message }) : meldeAblage(e)); });
  if ("serviceWorker" in navigator) try { dienst = await navigator.serviceWorker.register("sw.js"); } catch (e) {}
})();
})();
