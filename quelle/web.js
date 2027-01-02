// Browser-Teil der Web-App: Speicher, Offline-Karten, COROS, Zwischenablage und Updates.
// Die Seite (app.js) schickt Mitteilungen über window.__post, hier werden sie erledigt.
(() => {
const VERSION = "%%VERSION%%", HIER = location.origin + location.pathname.replace(/[^/]*$/, ""), $ = i => document.getElementById(i);

// ---------------------------------------------------------------- Speicher im Browser
// daten: Optionen, COROS-Zugang und gemerkte Änderungen je Strecke; kacheln: Kartenteile für alle Routen gemeinsam; strecken: gespeicherte Routen mit ihren Kartenteilen
const FEST = /^(optionen|konto|anmeldung|offline|dropbox|dbschutz|dbxanmeldung|fahrten|teile|meldung|eingang|applink|tour_.*)$/; // feste Einträge in daten, alles andere sind Strecken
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
          dann(s("daten").get(id), g => { if (!g) return; const b = {}; for (const k of ["stand", "strecke", "log"]) if (k in g) b[k] = g[k]; s("daten").put(b, id); });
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
  window.gemerkt({ id, stand: g.stand || null, strecke: g.strecke || null, log: g.log || null, punkte: g.punkte || [], orte: g.orte || [], faehren: g.faehren || null, info: g.info || {}, wind: g.wind || null, belag: g.belag || null, mehr: g.mehr || [], alt: f ? !g.punkte : !g.zeit || Date.now() - g.zeit > 30 * 864e5 });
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
const gepackt = async b => typeof CompressionStream === "undefined" ? b : new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer());
const pruefwert = async t => zu64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))); // für die Anmeldung mit PKCE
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
  return o.authorization_endpoint + "?" + new URLSearchParams({ response_type: "code", client_id: client, redirect_uri: rueck, scope: UMFANG, code_challenge: await pruefwert(geheim), code_challenge_method: "S256", resource: mcp, state: marke });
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
// Fahrten für das eigene Tempo: Liste mit Gewicht, danach einzelne Aufzeichnungen als FIT-Datei
const klar = t => { t = t.trim(); if (t[0] === '"') try { return JSON.parse(t); } catch (e) {} return t; };
async function fahrten(o) {
  if (!konto) return o.tu === "liste" ? window.fahrtListe({ fehler: "COROS ist nicht verbunden." }) : window.fahrt({ id: o.id, netz: true });
  if (o.tu === "liste") {
    try {
      const u = await werkzeug("queryUserInfo", {}).catch(() => null), kg = u && !u.isError ? +(klar(texte(u)).match(/^\s*Weight:\s*([\d.]+)\s*kg/m) || [])[1] || 0 : 0; // sonst nichts aus dem Profil
      const e = await werkzeug("querySportRecords", { startDate: o.ab, endDate: new Date().toISOString().slice(0, 10).replace(/-/g, ""), sportTypeCodes: [200, 203, 204], limit: 400 }), t = klar(texte(e)), L = [];
      if (e.isError) throw Error("COROS meldet: " + t.slice(0, 160));
      for (const b of t.split(/\n(?=\d+\. )/)) {
        const k = b.match(/^\d+\. (.+?) [—–-] (\d{4}-\d\d-\d\d)/), g = r => (b.match(r) || [])[1] || "", ort = g(/Location: (.*)/), typ = +g(/SportType: (\d+)/), id = g(/LabelId: (\d+)/);
        if (!k || !id || /zwift|virtu|rouvy|mywhoosh|indoor|bkool|wahoo systm/i.test(k[1] + " " + ort)) continue;
        // Der Name sagt, welches Rad es war; sonst die Sportart
        const rad = /gravel/i.test(ort) ? "gravel" : /rennrad|road/i.test(ort) ? "rennrad" : /mtb|mountain/i.test(ort) ? "mtb" : typ === 203 ? "gravel" : typ === 204 ? "mtb" : "rennrad";
        L.push({ id, tag: k[2], rad, typ, km: +g(/Distance: ([\d.]+)/) || 0, v: +g(/Average Speed: ([\d.]+)/) || 0 });
      }
      window.fahrtListe({ kg, L });
    } catch (e) { window.fahrtListe({ fehler: e.netz ? "COROS ist gerade nicht erreichbar. Die App versucht es später noch einmal." : e.message }); }
    return;
  }
  try {
    const e = await werkzeug("downloadActivityFitFiles", { labelId: o.id, sportType: o.typ }), t = klar(texte(e)); let b = "";
    for (const c of e.content || []) if (c && c.resource && typeof c.resource.blob === "string") b = c.resource.blob;
    if (!b) return window.fahrt({ id: o.id, grenze: /limit|quota|exceed|too many/i.test(t) });
    window.fahrt({ id: o.id, b: Uint8Array.from(atob(b.replace(/\s/g, "")), c => c.charCodeAt(0)) });
  } catch (e) { window.fahrt({ id: o.id, netz: true }); }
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
  if (window.teilOrt(text)) return mitDatei(text, name);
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
  if (n && istGpx(t) && window.teilOrt(t)) await mitDatei(t, n); else if (n && istGpx(t)) { route = { text: t, name: n }; oeffne(); } else await ausText(t);
}

// ---------------------------------------------------------------- Dropbox: Anmeldung (PKCE), eigener Ordner, geteilte Links
const DBK = "8vqzjfz262liij2", DBR = "files.content.write files.content.read sharing.write sharing.read"; // öffentliche Kennung der App bei Dropbox
// dbs: Schlüssel aus dem Kennwort für die Sicherung. Der Browser gibt ihn nicht wieder heraus, das Kennwort selbst wird nicht gespeichert
let dbk = null, dbs = null, dbKette = Promise.resolve();
const dbSchutz = async k => { dbs = k; await ersetze("dbschutz", k || {}); }, dbNr = () => zufall(4).replace(/[^a-z0-9]/gi, "x").slice(0, 4).toLowerCase();
const dbMerke = async k => { dbk = k; await ersetze("dropbox", k || {}); };
const dbOffen = an => { try { if (an === undefined) return localStorage.getItem("gpx-finish-offen"); an ? localStorage.setItem("gpx-finish-offen", "1") : localStorage.removeItem("gpx-finish-offen"); } catch (e) {} };
const dbStand = o => window.dbx(Object.assign({ an: !!dbk, kw: !!dbs, mit: !dbs || dbs.mit !== false, auto: !dbk || dbk.auto !== false, zeit: (dbk && dbk.zeit) || 0, laeuft: false, wartet: false }, o));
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
  location.assign("https://www.dropbox.com/oauth2/authorize?" + new URLSearchParams({ response_type: "code", client_id: DBK, redirect_uri: HIER, code_challenge: await pruefwert(geheim), code_challenge_method: "S256", token_access_type: "offline", scope: DBR, state: marke, locale: "de" }));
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
    await dbMerke({ neu: j.refresh_token, zugang: j.access_token, bis: Date.now() + (Number(j.expires_in) || 14400) * 1000, auto: true, zeit: 0, nr: dbNr() });
    bleib();
  } catch (e) { fehler = e.message; }
  if (m.route) { route = m.route; oeffne(); }
  dbStand({ fehler });
  window.dbxZurueck(m.von);
  if (!fehler) { dropbox({ tu: "sichern" }); dropbox({ tu: "geteilt" }); }
}
const geraet = () => { const u = navigator.userAgent; return /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1) ? "iPad" : /Android/.test(u) ? "Android" : /Windows/.test(u) ? "PC" : /Macintosh/.test(u) ? "Mac" : "Computer"; };
// Aus dem Link von Dropbox wird ein Link auf diese App. Alles hinter # bleibt im Browser und geht nicht an GitHub
const TOUR = /^(scl\/fi\/[\w-]+|s\/[\w-]+|cf\/[\w-]{22})\/[^/?#\s]+$/;
function tourLink(url) {
  const u = new URL(url), p = u.pathname.slice(1).replace(/[()'!*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
  if (!/(^|\.)dropbox\.com$/.test(u.hostname) || !TOUR.test(p)) throw Error("Dropbox hat einen unerwarteten Link geschickt.");
  return HIER + "#tour=" + p + (u.searchParams.get("rlkey") ? "&k=" + u.searchParams.get("rlkey") : "");
}
// ort: Weg und Schlüssel eines geteilten Links, so wie er hinter #tour= steht
async function holeGeteiltes(ort, zeit) {
  const m = String(ort).match(/^([^&]+)(?:&k=([\w-]+))?$/);
  if (!m || !TOUR.test(m[1])) throw Error("Dieser Link ist unvollständig. Bitte um einen neuen.");
  if (m[1].startsWith("cf/")) return wolkeHol(m[1].split("/")[1], m[2] || "", zeit);
  let r;
  try { r = await dbHole("https://dl.dropboxusercontent.com/" + m[1] + (m[2] ? "?rlkey=" + m[2] : ""), {}, zeit); } catch (e) { const f = Error("Die geteilte Tour ließ sich nicht laden. Prüfe das Internet und öffne den Link noch einmal."); f.netz = true; throw f; }
  if (r.code === 429 || r.code >= 500) { const f = Error("Dropbox antwortet gerade nicht. Öffne den Link später noch einmal."); f.netz = true; throw f; }
  if (r.code !== 200) throw Error("Diese Tour wird nicht mehr geteilt.");
  return r.text;
}
// ---- Touren ohne Dropbox: verschlüsselt beim Vermittler, Weg "cf:" und Kennung. vs kennt nur der Absender, der Schlüssel k steht hinten im Link
const vermittler = async (m, zeit = 25) => {
  const c = new AbortController(), u = setTimeout(() => c.abort(), zeit * 1000); let r;
  try { r = await fetch(BOTE, { method: "POST", body: JSON.stringify(m), signal: c.signal }); if (r.status === 429 || r.status >= 500) throw 0; } catch (e) { const f = Error("Der Vermittler ist gerade nicht erreichbar. Versuch es später noch einmal."); f.netz = true; throw f; } finally { clearTimeout(u); }
  if (!r.ok) throw Error("Diese Tour ließ sich nicht verarbeiten."); return r.json();
};
const wolkeKey = async (k, i) => [await crypto.subtle.importKey("raw", await wfHash("vt" + k), "AES-GCM", false, ["encrypt", "decrypt"]), tenc(i)];
async function wolkeHol(i, k, zeit) {
  const o = await vermittler({ a: "thol", i }, zeit); if (!o.d) throw Error("Diese Tour wird nicht mehr geteilt.");
  try { const [key, additionalData] = await wolkeKey(k, i), b = aus64url(o.d), t = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12), additionalData }, key, b.slice(12))); return await (t[0] === 31 && t[1] === 139 ? new Response(new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip"))) : new Response(t)).text(); }
  catch (e) { throw Error("Dieser Link ist unvollständig. Bitte um einen neuen."); }
}
async function wolkeLeg(vs, gpx) {
  const i = await wfKurz("v" + vs), k = await wfKurz("vk" + vs), [key, additionalData] = await wolkeKey(k, i), iv = crypto.getRandomValues(new Uint8Array(12)), b = tenc(gpx);
  const z = await gepackt(b);
  const d = zu64url(klebe(iv, new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData }, key, z)))), zuGross = "Diese Tour hat zu viele Punkte. Zum Teilen braucht sie die Dropbox.";
  if (d.length > 1e6) throw Error(zuGross); const o = await vermittler({ a: "tsetz", v: vs, d }, 60);
  if (o.voll) throw Error("Heute gehen keine neuen Links mehr, 5 am Tag sind möglich. Mit Dropbox geht es sofort."); if (!o.gut) throw Error(zuGross);
  return { i, k, bis: o.bis };
}
async function wolke(o) {
  try {
    if (o.tu === "rest") { const r = await vermittler({ a: "trest" }, 8); return window.wolkeRest(r.rest); }
    if (o.tu === "teile") {
      const vs = zu64url(crypto.getRandomValues(new Uint8Array(17))).slice(0, 22), { i, k, bis } = await wolkeLeg(vs, o.gpx);
      await ersetze("tour_" + o.sid, route);
      return window.dbxLink({ name: o.titel, link: HIER + "#tour=cf/" + i + "/" + encodeURIComponent(o.name).replace(/[()'!*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase()) + "&k=" + k, url: "", pfad: "cf:" + i, sid: o.sid, sig: o.sig, rev: o.rev, vs, bis });
    }
    const vs = window.teilVs(o.pfad); if (!vs) return;
    if (o.tu === "ende") { await vermittler({ a: "tweg", v: vs }); return window.dbxEnde(o.pfad); }
    // Liegt dort ein neuerer Stand, wurde auf einem anderen eigenen Gerät weitergearbeitet
    let t = ""; try { t = await wolkeHol(o.pfad.slice(3), await wfKurz("vk" + vs)); } catch (e) { if (e.netz) throw e; }
    const rev = window.teilMetaRev(t); if (rev > window.teilRev(o.sid, rev)) return window.teilFremd(o.sid);
    if (o.tu === "aktual") { const { bis } = await wolkeLeg(vs, o.gpx); window.teilBis(o.sid, bis); window.teilAktuell(o.sid, o.sig, o.rev, o.cps); }
  } catch (e) {
    if (o.tu === "teile") window.dbxLink({ fehler: e.message }); else if (o.tu === "rest") window.wolkeRest(null); else if (o.tu === "ende" || o.tu === "aktual" && !e.netz) window.meldung({ text: e.message });
  }
}
// Auf iPhone und iPad gehen Links aus anderen Apps immer im Browser auf. Ist die abgelegte App eingerichtet, bekommt sie den Link als Meldung
const LINK = /^#(tour|zurueck)=[^\s"'<>]+$/, symbol = () => matchMedia("(display-mode:standalone)").matches || navigator.standalone === true;
let linkh = "";
async function anApp(h) {
  if (!BOTE || symbol() || !/iPhone|iPad/.test(geraet()) || !LINK.test(h)) return false;
  const a = (await lies("applink")).adr; if (!a) return false;
  const was = { v: 1, art: "link", sid: "link", h };
  try { if (/^#tour=/.test(h)) was.tour = decodeURIComponent(h.slice(6).split("&")[0].split("/").pop()).replace(/\.gpx$/i, "").slice(0, 60); else { const j = await packAus(h.slice(9)); was.name = String(j.name || "").slice(0, 30); was.von = String(j.sid || ""); } } catch (e) {}
  if (tenc(JSON.stringify(was)).length > 3900) return false;
  history.replaceState(history.state, "", HIER); window.geschickt({ laeuft: true });
  let c = [0]; try { c = await schicke((await baue([a], was)).P); } catch (e) {}
  if (c[0] >= 200 && c[0] < 300) { linkh = h; window.geschickt({}); return true; }
  window.geschickt(null);
  if (c[0] === 404 || c[0] === 410) { await merke("applink", { adr: null }); window.appLink(false); setTimeout(() => window.meldung({ text: "Die Verbindung zu deiner App gilt nicht mehr. Richte sie dort in den Optionen neu ein." }), 1500); }
  return false;
}
const linkOffen = h => geteilteTour(h).catch(e => $("start").hidden ? window.dbxLink({ fehler: e.message }) : meldeAblage(e));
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
// Eine verschickte Datei bringt die Adresse der Tour mit. Ist dort ein neuerer Stand, öffnet gleich der. Wird sie nicht mehr geteilt, ist es eine gewöhnliche GPX-Datei
async function mitDatei(text, name) {
  const ort = window.teilOrt(text); let t = "", weg = false;
  if (ort && TOUR.test(ort.split("&")[0])) { try { t = await holeGeteiltes(ort, 12); if (!istGpx(t)) weg = true; } catch (e) { weg = !e.netz; } } else weg = true;
  if (weg) { route = { text, name }; oeffne(); return; }
  const neu = window.teilMetaRev(t) > window.teilMetaRev(text);
  await zeigeGeteilt(neu ? t : text, name, ort);
  if (neu) window.teilStand();
}
async function oeffneEigene(sid) {
  let r = await lies("tour_" + sid);
  const pfad = window.teilPfad(sid);
  // Neuer Stand von einem anderen eigenen Gerät, oder die Tour wurde dort geteilt
  const vs = pfad.startsWith("cf:") && window.teilVs(pfad);
  if (vs || dbk && pfad && !pfad.startsWith("cf:")) try { const t = vs ? await wolkeHol(pfad.slice(3), await wfKurz("vk" + vs), 12) : await dbFrage("files/download", { path: pfad }, { laden: true }), rev = window.teilMetaRev(t); if (rev && (!r.text || rev > window.teilRev(sid, rev))) { r = { text: t, name: "Tour.gpx", o: { eigen: sid } }; await ersetze("tour_" + sid, r); } } catch (e) { if (!r.text) throw e; }
  if (!r.text) throw Error("Diese Tour liegt nicht mehr auf diesem Gerät. Öffne sie über COROS oder die GPX-Datei.");
  route = r; oeffne();
}
const packAus = async t => { const b = aus64url(t); return JSON.parse(await new Response(b[0] === 31 && b[1] === 139 ? new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip")) : b).text()); };
// Änderungen, die jemand als Link zurückschickt
async function rueckLink(t) {
  let j;
  try {
    j = await packAus(t);
  } catch (e) { throw Error("Dieser Link ist unvollständig. Bitte um einen neuen."); }
  const sid = window.teilRueck(j);
  if (!sid) throw Error("Diese Änderungen gehören zu einer Tour, die hier nicht geteilt wurde. Kopiere den Link, öffne GPX-Finish so wie beim Teilen und tippe auf „Zwischenablage“.");
  await oeffneEigene(sid);
}
// Vorschläge in der Dropbox eines anderen sind verschlüsselt, ältere noch nicht
const vorText = async p => { const t = await holeGeteiltes(p.ort); if (!p.pid || !p.wf) return t; let j; try { j = JSON.parse(t); } catch (e) { return t; } return j && typeof j.x === "string" ? JSON.stringify(await vorAuf(p.wf, "d" + p.sid, j.x)) : t; };
async function teil(o) {
  if (o.tu === "pruefe") { for (const p of o.L) try { window.teilNeu({ sid: p.sid, pid: p.pid, text: await vorText(p) }); } catch (e) {} return; }
  if (o.tu === "datei") return mitDatei(o.text, o.name).catch(e => $("start").hidden ? window.dbxLink({ fehler: e.message }) : meldeAblage(e));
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
const zugaenge = async () => { const k = await lies("konto"), d = dbk || await lies("dropbox"); return Object.assign({}, k.zugang ? { konto: k } : {}, d.neu ? { dropbox: { neu: d.neu, auto: d.auto !== false } } : {}); };
const sammle = async () => ({ optionen: await lies("optionen"), teile: await lies("teile"), fahrten: await lies("fahrten"), strecken: await fach("daten", "readonly", (s, g) => { const L = {}; g(L); s("daten").openCursor().onsuccess = e => { const c = e.target.result; if (!c) return; if (c.value && c.value.stand && !FEST.test(c.key)) L[c.key] = Object.assign({ stand: c.value.stand }, "strecke" in c.value ? { strecke: c.value.strecke } : {}); c.continue(); }; }) });
const dropbox = o => { if (o.tu === "offen") return dbOffen(true); dbKette = dbKette.then(() => dbTu(o)); return dbKette; };
async function dbTu(o) {
  try {
    if (o.tu === "verbinden") return await dbVerbinden(o.von);
    if (o.tu === "trennen") {
      const k = dbk; await dbMerke(null); await dbSchutz(null); dbOffen(false); dbStand({ fehler: "" });
      if (k) await dbHole("https://api.dropboxapi.com/2/auth/token/revoke", { method: "POST", headers: { Authorization: "Bearer " + k.zugang } }).catch(() => {});
      return;
    }
    if (!dbk) { if (o.tu === "teile") throw Error("Dropbox ist nicht verbunden. Das geht in den Optionen."); return; }
    if (o.tu === "auto") return await dbMerke(Object.assign({}, dbk, { auto: o.wert }));
    if (o.tu === "schutz") { await dbSchutz(o.schluessel ? { schluessel: o.schluessel, mit: o.mit !== false } : null); dbOffen(true); dbStand({}); o = { tu: "sichern" }; }
    if (o.tu === "mit") { if (!dbs) return; await dbSchutz(Object.assign({}, dbs, { mit: o.wert })); dbOffen(true); dbStand({}); o = { tu: "sichern" }; }
    if (o.tu === "sichern") {
      dbStand({ laeuft: true }); dbOffen(false);
      try {
        await kette; // erst alles Gemerkte schreiben
        const zeit = Date.now(), g = geraet(), daten = await sammle();
        // Mit Kennwort: dieselbe verschlüsselte Datei wie beim Herunterladen. Zugänge kommen nur dann hinein
        if (dbs) { daten.schutz = { mit: dbs.mit !== false }; if (dbs.mit !== false) Object.assign(daten, await zugaenge()); }
        // Jedes Gerät hat seine eigene Datei, so überschreibt keins das andere
        await dbFrage("files/upload", { path: "/Sicherung/" + g + " " + dbk.nr + ".json", mode: "overwrite", mute: true }, { inhalt: dbs ? await window.packeSicherung(daten, dbs.schluessel) : JSON.stringify({ art: "GPX-Finish Dropbox", v: 1, zeit, geraet: g, daten }) });
        await dbMerke(Object.assign({}, dbk, { zeit })); dbStand({ fehler: "" });
      } catch (e) { dbOffen(true); throw e; }
    } else if (o.tu === "sicherungen") {
      let r = { entries: [] };
      try { r = await dbFrage("files/list_folder", { path: "/Sicherung" }); } catch (e) { if (!/not_found/.test(e.was || "")) throw e; }
      window.dbxSicherungen(r.entries.filter(f => f[".tag"] === "file" && /\.json$/.test(f.name)).map(f => ({ pfad: f.path_lower, geraet: f.name.replace(/\.json$/, ""), t: Date.parse(f.server_modified) })).sort((a, b) => b.t - a.t));
    } else if (o.tu === "lade") {
      const j = dbJson(await dbFrage("files/download", { path: o.pfad }, { laden: true }));
      if (window.sicherungZu(j)) return;
      if (j.art !== "GPX-Finish Dropbox" || j.v !== 1 || !j.daten || typeof j.daten.optionen !== "object") throw Error("Diese Datei ist keine Sicherung von GPX-Finish.");
      post.push({ art: "zurueckspielen", daten: { optionen: j.daten.optionen, strecken: j.daten.strecken, teile: j.daten.teile, fahrten: j.daten.fahrten } });
    } else if (o.tu === "teile") {
      const f = await dbFrage("files/upload", { path: "/Geteilt/" + o.name, mode: "add", autorename: true, mute: true }, { inhalt: o.gpx });
      const l = await dbFrage("sharing/create_shared_link_with_settings", { path: f.path_lower, settings: { audience: "public", access: "viewer", allow_download: true } });
      await ersetze("tour_" + o.sid, route);
      window.dbxLink({ name: o.titel, link: tourLink(l.url), url: l.url, pfad: f.path_lower, sid: o.sid, sig: o.sig, rev: o.rev });
      await dbGeteilt();
    } else if (o.tu === "ende") {
      await dbFrage("sharing/revoke_shared_link", { url: o.url }).catch(e => { if (!/not_found|malformed/.test(e.was || "")) throw e; });
      await dbFrage("files/delete_v2", { path: o.pfad }).catch(e => { if (!/not_found/.test(e.was || "")) throw e; });
      window.dbxEnde(o.pfad);
      await dbGeteilt();
    } else if (o.tu === "stimmt") {
      if (await dbNeuer(o.sid, o.pfad)) window.teilFremd(o.sid);
    } else if (o.tu === "abgleich") await dbAbgleich();
    else if (o.tu === "aktual") {
      if (await dbNeuer(o.sid, o.pfad)) return window.teilFremd(o.sid);
      await dbFrage("files/upload", { path: o.pfad, mode: "overwrite", mute: true }, { inhalt: o.gpx });
      window.teilAktuell(o.sid, o.sig, o.rev, o.cps);
    } else if (o.tu === "zurueck") {
      const { kanal, pfad } = await dbVorschlag(o, JSON.stringify(o.paket));
      window.teilZurueck({ sid: o.sid, kanal, pfad, hand: o.hand });
    } else if (o.tu === "geteilt") await dbGeteilt();
  } catch (e) {
    if (o.tu === "zurueck") { window.teilZurueck({ sid: o.sid, fehler: e.message, hand: o.hand }); dbStand({}); }
    else if (/^(stimmt|abgleich)$/.test(o.tu)) dbStand(dbk ? {} : { fehler: e.message });
    else if (o.tu === "aktual") dbStand(e.netz ? {} : { fehler: e.message });
    else if (o.tu === "teile") { window.dbxLink({ fehler: e.message }); dbStand({}); }
    else if (o.tu === "geteilt" && e.netz) dbStand({});
    else dbStand({ fehler: e.message });
  }
}
// Liegt in der Dropbox ein neuerer Stand als der, den dieses Gerät zuletzt geladen oder veröffentlicht hat?
async function dbNeuer(sid, pfad) {
  let t; try { t = await dbFrage("files/download", { path: pfad }, { laden: true }); } catch (e) { if (/not_found/.test(e.was || "")) return false; throw e; }
  const rev = window.teilMetaRev(t);
  return rev > window.teilRev(sid, rev);
}
// Geteilte Touren und Adressen aller eigenen Geräte zusammenführen
async function dbAbgleich() {
  let alt = "{}"; try { alt = await dbFrage("files/download", { path: "/Teilen.json" }, { laden: true }); } catch (e) { if (!/not_found/.test(e.was || "")) throw e; }
  const j = dbJson(alt), G = Object.assign({}, j.geraete), tag = Math.floor(Date.now() / 864e5), m = await lies("meldung");
  for (const k in G) if (!G[k] || tag - G[k].tag > 120) delete G[k];
  if (m.id) { if (m.adr) G[m.id] = Object.assign({ tag }, m.adr); else delete G[m.id]; }
  const neu = JSON.stringify(window.teilMisch(j, G));
  if (neu !== alt) await dbFrage("files/upload", { path: "/Teilen.json", mode: "overwrite", mute: true }, { inhalt: neu });
  const L = Object.entries(G).sort(([a], [b]) => (b === m.id) - (a === m.id) || (a < b ? -1 : 1)).map(([, o]) => o), fuer = L.map(o => o.e).sort().join("\n");
  window.meldung({ L, laeuft: false }); const sauber = L.map(({ e, p, a, k, v }) => ({ e, p, a, k, v })).slice(0, 4);
  await merke("meldung", { alle: sauber });
  if (fuer === (m.letzte || "")) return;
  for (const [ordner, f] of [["/Geteilt", t => window.teilAdressen(t, sauber)], ["/Zurueck", t => { const r = dbJson(t); if (r.v !== 1 || !window.teilEigen(r)) return ""; if (m.adr) r.melde = [m.adr].map(({ e, p, a, k, v }) => ({ e, p, a, k, v })); else delete r.melde; return JSON.stringify(r); }]]) {
    let r = { entries: [] }; try { r = await dbFrage("files/list_folder", { path: ordner }); } catch (e) { if (!/not_found/.test(e.was || "")) throw e; }
    for (const d of r.entries) { const t = await dbFrage("files/download", { path: d.path_lower }, { laden: true }), n = f(t); if (n && n !== t) await dbFrage("files/upload", { path: d.path_lower, mode: "overwrite", mute: true }, { inhalt: n }); }
  }
  await merke("meldung", { letzte: fuer });
}
async function dbGeteilt() {
  const L = []; let c;
  do { const r = await dbFrage("sharing/list_shared_links", c ? { cursor: c } : {}); L.push(...(r.links || [])); c = r.has_more && r.cursor; } while (c && L.length < 500);
  dbStand({ geteilt: L.filter(l => /^\/geteilt\//.test(l.path_lower || "")).flatMap(l => { try { return [{ name: l.name.replace(/\.gpx$/i, ""), url: l.url, pfad: l.path_lower, link: tourLink(l.url), t: Date.parse(l.server_modified) || Date.now() }]; } catch (e) { return []; } }).sort((a, b) => b.t - a.t) });
}
// Was ohne Internet liegen blieb, geht hinaus, sobald es wieder da ist
const dbNachholen = () => { if (dbk && dbk.auto !== false && dbOffen()) dropbox({ tu: "sichern" }); };
addEventListener("online", dbNachholen);

// ---------------------------------------------------------------- Meldungen: Anmeldung am Gerät, Verschlüsseln nach RFC 8291 und Senden über den Vermittler (bote/vermittler.js)
const BOTE = "%%BOTE%%"; window.__bote = !!BOTE; window.__kontakt = %%KONTAKT%%;
const aus64url = t => Uint8Array.from(atob(t.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)), klebe = (...L) => { const r = new Uint8Array(L.reduce((s, b) => s + b.length, 0)); let i = 0; for (const b of L) { r.set(b, i); i += b.length; } return r; }, tenc = t => new TextEncoder().encode(t);
let RAUS = {};
async function verschluessle(a, text) {
  const ihr = aus64url(a.p), ich = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]), mein = new Uint8Array(await crypto.subtle.exportKey("raw", ich.publicKey));
  const geheim = await crypto.subtle.deriveBits({ name: "ECDH", public: await crypto.subtle.importKey("raw", ihr, { name: "ECDH", namedCurve: "P-256" }, false, []) }, ich.privateKey, 256);
  const hkdf = async (ikm, salt, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), n * 8));
  const ikm = await hkdf(geheim, aus64url(a.a), klebe(tenc("WebPush: info\0"), ihr, mein), 32), salz = crypto.getRandomValues(new Uint8Array(16));
  const k = await crypto.subtle.importKey("raw", await hkdf(ikm, salz, tenc("Content-Encoding: aes128gcm\0"), 16), "AES-GCM", false, ["encrypt"]), iv = await hkdf(ikm, salz, tenc("Content-Encoding: nonce\0"), 12);
  return klebe(salz, new Uint8Array([0, 0, 16, 0, 65]), mein, new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, klebe(tenc(text), new Uint8Array([2])))));
}
async function ausweis(a) {
  const v = aus64url(a.v), k = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", d: a.k, x: zu64url(v.slice(1, 33)), y: zu64url(v.slice(33, 65)) }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const t = zu64url(tenc(JSON.stringify({ typ: "JWT", alg: "ES256" }))) + "." + zu64url(tenc(JSON.stringify({ aud: new URL(a.e).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: HIER })));
  return "vapid t=" + t + "." + zu64url(new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, tenc(t)))) + ", k=" + a.v;
}
// ---------------------------------------------------------------- „Wer fährt mit?“: Name und Antwort liegen verschlüsselt beim Vermittler.
// os kennt nur der Absender, wf steht in der geteilten Tour, daraus entstehen Kennung (t) und Schlüssel. ws ist das Geheimnis der eigenen Antwort
const wfHash = async t => new Uint8Array(await crypto.subtle.digest("SHA-256", tenc(t))), wfKurz = async t => zu64url(await wfHash(t)).slice(0, 22);
window.geheimPaar = async () => { const os = zu64url(crypto.getRandomValues(new Uint8Array(16))).slice(0, 22); return { os, wf: await wfKurz("mk" + os), ws: await wfKurz("ws" + os) }; };
// Standorte stehen daneben: so entsteht aus ws und schreibt nur den eigenen Punkt, q sagt den anderen, zu wem er gehört.
// OwnTracks verschlüsselt selbst, wie crypto_secretbox aus libsodium (XSalsa20 mit Poly1305), mit einem Schlüssel aus 32 Zeichen
const ownKey = async wf => zu64url(await wfHash("ot" + wf)).slice(0, 32), ortSo = ws => wfKurz("so" + ws);
function ownAuf(kiste, text) {
  const wort = (b, i) => b[i] | b[i + 1] << 8 | b[i + 2] << 16 | b[i + 3] << 24, dreh = (x, n) => x << n | x >>> 32 - n, R = [[0, 4, 8, 12], [5, 9, 13, 1], [10, 14, 2, 6], [15, 3, 7, 11], [0, 1, 2, 3], [5, 6, 7, 4], [10, 11, 8, 9], [15, 12, 13, 14]];
  const block = (k, n, roh) => {
    const K = [0, 1, 2, 3, 4, 5, 6, 7].map(i => wort(k, 4 * i)), x = [0x61707865, K[0], K[1], K[2], K[3], 0x3320646e, ...n, 0x79622d32, K[4], K[5], K[6], K[7], 0x6b206574], j = x.slice();
    for (let i = 0; i < 10; i++) for (const [a, b, c, d] of R) { x[b] ^= dreh(x[a] + x[d] | 0, 7); x[c] ^= dreh(x[b] + x[a] | 0, 9); x[d] ^= dreh(x[c] + x[b] | 0, 13); x[a] ^= dreh(x[d] + x[c] | 0, 18); }
    return new Uint8Array(new Int32Array(roh ? [0, 5, 10, 15, 6, 7, 8, 9].map(i => x[i]) : x.map((v, i) => v + j[i] | 0)).buffer);
  };
  const b = Uint8Array.from(atob(kiste), c => c.charCodeAt(0)), k = new Uint8Array(32); k.set(tenc(text).slice(0, 32)); if (b.length < 41) return null;
  const k2 = block(k, [0, 4, 8, 12].map(i => wort(b, i)), true), strom = new Uint8Array(Math.ceil((b.length - 8) / 64) * 64), m = b.slice(40);
  for (let i = 0; i < strom.length / 64; i++) strom.set(block(k2, [wort(b, 16), wort(b, 20), i, 0]), i * 64);
  const Z = BigInt, zahl = L => Z("0x" + [...L].reverse().map(v => v.toString(16).padStart(2, "0")).join("")), p = (Z(1) << Z(130)) - Z(5), r = zahl(strom.slice(0, 16)) & Z("0x0ffffffc0ffffffc0ffffffc0fffffff"); let h = Z(0);
  for (let i = 0; i < m.length; i += 16) { const t = m.slice(i, i + 16); h = (h + zahl(t) + (Z(1) << Z(8 * t.length))) * r % p; }
  if ((h + zahl(strom.slice(16, 32)) & (Z(1) << Z(128)) - Z(1)) !== zahl(b.slice(24, 40))) return null;
  return new TextDecoder().decode(m.map((v, i) => v ^ strom[32 + i]));
}
// Der Link richtet OwnTracks ein: wohin, womit verschlüsselt, wie oft und bis wann. Danach schaltet der Vermittler das Senden dort wieder ab
window.ownLink = async ({ wf, ws, bis, kurz, ip }) => "owntracks:///config?inline=" + encodeURIComponent(btoa(JSON.stringify({ _type: "configuration", mode: 3, url: BOTE.replace(/\/$/, "") + "/o/" + await wfKurz("t" + wf) + "/" + await ortSo(ws) + "/" + Math.floor(bis / 1000).toString(36),
  username: "gpx", deviceId: "handy", tid: /^[a-z0-9]{2}$/i.test(kurz) ? kurz : "GF", encryptionKey: await ownKey(wf), monitoring: 1, locatorInterval: 300, locatorDisplacement: 500, cmd: true, remoteConfiguration: true, extendedData: false,
  ...(ip ? { auth: false, usePassword: false, allowRemoteLocation: false } : {}) })));
async function antwort(o) {
  const ruf = async m => {
    const c = new AbortController(), u = setTimeout(() => c.abort(), 20000);
    try { const r = await fetch(BOTE, { method: "POST", body: JSON.stringify(m), signal: c.signal, keepalive: m.a === "ort" || m.a === "setz" || m.a === "ortweg" }), j = await r.json().catch(() => ({})); if (!r.ok) { const f = Error(j.fehler || r.status); f.aus = j.fehler === "Keine Ablage" || r.status === 400 && m.a === "lies"; f.code = r.status; throw f; } return j; } finally { clearTimeout(u); }
  };
  const key = async wf => crypto.subtle.importKey("raw", await wfHash("k" + wf), "AES-GCM", false, ["encrypt", "decrypt"]);
  const zu = async (k, dazu, was) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return zu64url(klebe(iv, new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: tenc(dazu) }, k, tenc(JSON.stringify(was)))))); };
  const auf = async (k, dazu, d) => { const b = aus64url(d); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12), additionalData: tenc(dazu) }, k, b.slice(12)))); };
  // Ein Punkt aus der App (a) oder von OwnTracks (o). Selten schickt OwnTracks etwas anderes, dann bleibt es beim letzten Punkt, den die App schon kennt
  const punkt = async (x, q, d) => {
    if (d[0] === "a") { const { la, lo, z, g } = await auf(x.k, "o" + x.t + q, d.slice(1)); return { la, lo, z, g }; }
    const j = JSON.parse(ownAuf(d.slice(1), await ownKey(x.wf))); return j._type === "location" || j._type === "transition" ? { la: j.lat, lo: j.lon, z: j.tst * 1000, g: j.acc, own: 1 } : { own: 1 };
  };
  try {
    if (o.tu === "raus") {
      if (o.os) await ruf({ a: "ende", o: o.os }); else { const t = await wfKurz("t" + o.wf); await ruf({ a: "vweg", t, w: o.ws }).catch(e => { if (e.code !== 400 && e.code !== 503) throw e; }); await ruf({ a: "loesch", t, w: o.ws }); await ruf({ a: "ortweg", t, s: await ortSo(o.ws), e: o.e > 1 ? o.e : 0 }); }
      return window.antwortDa({ tu: "raus", k: o.k });
    }
    if (o.tu === "lies") {
      const M = await Promise.all(o.T.map(async x => ({ ...x, t: await wfKurz("t" + x.wf), k: await key(x.wf) }))), { L, O, h } = await ruf({ a: "lies", T: [...new Set(M.map(x => x.t))] }), aus = {}, orte = {};
      for (const x of M) {
        const ich = x.ws ? await wfKurz("p" + x.t + x.ws) : "", mq = x.ws ? await wfKurz("q" + x.t + await ortSo(x.ws)) : "", R = aus[x.sid] = [], P = orte[x.sid] = []; R.zahl = ((L || {})[x.t] || []).length;
        for (const { p, d } of (L || {})[x.t] || []) try { const j = await auf(x.k, x.t + p, d); R.push({ n: j.n, a: j.a, z: j.z, o: j.o, q: j.q, m: j.m, ich: p === ich }); } catch (e) {} // nicht mit dem Schlüssel dieser Tour geschrieben
        for (const { q, d } of (O || {})[x.t] || []) try { P.push({ ...await punkt(x, q, d), q, ich: q === mq }); } catch (e) {} // dito
      }
      return window.antwortDa({ tu: "lies", L: aus, O: O ? orte : null, h });
    }
    if (o.tu === "ort" || o.tu === "ortweg") {
      const t = await wfKurz("t" + o.wf), s = await ortSo(o.ws); if (o.tu === "ortweg") { await ruf({ a: "ortweg", t, s, e: o.e || 0 }); return window.antwortDa({ tu: "ortweg", sid: o.sid, e: o.e || 0 }); }
      const r = await ruf({ a: "ort", t, s, d: await zu(await key(o.wf), "o" + t + await wfKurz("q" + t + s), o.was) }); return window.antwortDa({ tu: "ort", sid: o.sid, z: o.was.z, was: o.was, q: r.q, voll: !!r.voll, pause: !!r.pause, weg: !!r.weg });
    }
    const t = await wfKurz("t" + o.wf), p = await wfKurz("p" + t + o.ws);
    if (o.tu === "loesch") { await ruf({ a: "loesch", t, w: o.ws }); return window.antwortDa({ tu: "loesch", sid: o.sid }); }
    const k = await key(o.wf), was = { ...o.was, q: await wfKurz("q" + t + await ortSo(o.ws)) }, setz = async x => ruf({ a: "setz", t, w: o.ws, d: await zu(k, t + p, x) });
    // Ein älterer Vermittler nimmt nur kurze Antworten an, dann geht die Adresse für Meldungen nicht mit
    let r; try { r = await setz(was); } catch (e) { if (e.code !== 400) throw e; const { n, a, z, o: von } = was; r = await setz({ n, a, z, ...(von ? { o: von } : {}) }); }
    window.antwortDa({ tu: "setz", sid: o.sid, z: o.was.z, adr: o.adr, voll: !!r.voll, weg: !!r.weg });
  } catch (e) { window.antwortDa({ tu: o.tu, sid: o.sid, k: o.k, fehler: String(e.message || e), aus: !!e.aus }); }
}
// ---- Vorschläge: mit verbundener Dropbox liegen sie dort, und zum Vermittler geht nur einmal der Verweis. Sonst liegt der Vorschlag selbst beim Vermittler. Beides ist verschlüsselt
const vorKey = async wf => crypto.subtle.importKey("raw", await wfHash("vo" + wf), "AES-GCM", false, ["encrypt", "decrypt"]);
const vorZu = async (wf, dazu, j) => { const iv = crypto.getRandomValues(new Uint8Array(12)), b = tenc(JSON.stringify(j)), z = await gepackt(b); return zu64url(klebe(iv, new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: tenc(dazu) }, await vorKey(wf), z)))); };
const vorAuf = async (wf, dazu, d) => { const b = aus64url(d); return packAus(zu64url(new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: b.slice(0, 12), additionalData: tenc(dazu) }, await vorKey(wf), b.slice(12))))); };
async function vorschlag(o) {
  if (o.tu === "lies") {
    try {
      const { V } = await vermittler({ a: "vlies", O: o.T.map(x => ({ o: x.os, ab: x.ab })) }), R = [];
      for (let i = 0; i < o.T.length; i++) { const x = o.T[i], t = await wfKurz("t" + x.wf); for (const { p, d, z } of V[i] || []) { let j = null; try { j = await vorAuf(x.wf, t + p, d); } catch (e) {} R.push({ sid: x.sid, p, z, j }); } } // j null: nicht mit dem Schlüssel dieser Tour geschrieben
      if (R.length) window.vorschlaege(R);
    } catch (e) {} // beim nächsten Nachsehen wieder
    return;
  }
  if (o.tu === "weg") { vermittler({ a: "vweg", o: o.os, p: o.p, z: o.z }).catch(() => {}); return; }
  let kanal = o.kanal, pfad = o.pfad, dbx = false;
  if (o.dropbox && dbk) try { ({ kanal, pfad } = await dbVorschlag(o, JSON.stringify({ v: 1, x: await vorZu(o.wf, "d" + o.sid, o.paket) }))); dbx = true; } catch (e) { kanal = o.kanal; dbStand({}); } // dann geht er ganz über den Vermittler
  const fertig = z => window.vorschlagDa({ sid: o.sid, t: o.paket.t, kanal, pfad, ...z });
  if (dbx && o.bekannt) return fertig({});
  try {
    const t = await wfKurz("t" + o.wf), p = await wfKurz("p" + t + o.ws), d = await vorZu(o.wf, t + p, dbx ? { ...o.paket, ops: [], kanal } : o.paket), r = d.length > 3e5 ? { gross: 1 } : await vermittler({ a: "vsetz", t, w: o.ws, d }, 60);
    fertig(r.gut ? {} : { fehler: r.weg ? "weg" : r.gross ? "gross" : "voll" });
  } catch (e) { fertig({ fehler: e.netz && navigator.onLine === false ? "netz" : "aus" }); }
}
async function dbVorschlag(o, inhalt) {
  const pfad = o.pfad || "/Zurueck/" + o.sid + (o.kanal ? "" : "-" + o.pid) + ".json"; // je Gerät eine eigene Datei, bis 0.1.3 eine gemeinsame
  await dbFrage("files/upload", { path: pfad, mode: "overwrite", mute: true }, { inhalt });
  let kanal = o.kanal;
  if (!kanal) {
    let u;
    try { u = (await dbFrage("sharing/create_shared_link_with_settings", { path: pfad, settings: { audience: "public", access: "viewer", allow_download: true } })).url; }
    catch (e) { if (!/shared_link_already_exists/.test(e.was || "")) throw e; u = ((await dbFrage("sharing/list_shared_links", { path: pfad, direct_only: true })).links[0] || {}).url; }
    kanal = tourLink(u).split("#tour=")[1];
  }
  return { kanal, pfad };
}
// Das Paket mit den Änderungen fährt gepackt mit, wenn es in die 4 KB einer Meldung passt. Sonst holt es der Empfänger über den Link
async function baue(an, was) {
  const w = Object.assign({}, was), pk = w.paket; delete w.paket; let text = JSON.stringify(w), mit = !pk;
  if (pk) for (const p of pk.kanal ? [pk, Object.assign({}, pk, { ops: [] })] : [pk]) {
    const b = tenc(JSON.stringify(p)), z = await gepackt(b);
    const t = JSON.stringify(Object.assign({ p: zu64url(z) }, w)); if (tenc(t).length <= 3900) { text = t; mit = true; break; }
  }
  const alle = an.slice(0, 100), L = await Promise.all(alle.map(async a => ({ an: a.e, von: await ausweis(a), was: zu64url(await verschluessle(a, text)), ttl: was.art === "wo" ? 900 : 1209600, thema: (was.sid + "-" + (was.pid || was.art) + (/^(dabei|raus)$/.test(was.art) ? "-d" : "")).slice(0, 32) })));
  const P = []; for (let i = 0; i < L.length; i += 10) P.push(JSON.stringify({ L: L.slice(i, i + 10) }));
  return { P, mit, e: alle.map(a => a.e) };
}
async function schicke(P) {
  const codes = [];
  for (const b of P) { const c = new AbortController(), u = setTimeout(() => c.abort(), 20000); try { const r = await fetch(BOTE, { method: "POST", body: b, signal: c.signal }); if (!r.ok) throw Error(r.status); codes.push(...(await r.json()).codes); } finally { clearTimeout(u); } }
  return codes;
}
async function anmelden(alt) {
  if (await Notification.requestPermission() !== "granted") throw Error("Benachrichtigungen sind für GPX-Finish gesperrt. Erlaube sie in den Einstellungen des " + (/iPhone|iPad/.test(geraet()) ? geraet() + "s unter „Mitteilungen“." : "Browsers."));
  const reg = await navigator.serviceWorker.ready; let v = alt && alt.v, k = alt && alt.k;
  if (!k) { const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]); v = zu64url(new Uint8Array(await crypto.subtle.exportKey("raw", p.publicKey))); k = (await crypto.subtle.exportKey("jwk", p.privateKey)).d; }
  const da = await reg.pushManager.getSubscription(); if (da) await da.unsubscribe();
  let s; try { s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: aus64url(v) }); } catch (e) { throw Error("Der Browser konnte dieses Gerät nicht anmelden. Prüfe das Internet und versuche es noch einmal."); }
  const j = s.toJSON(); return { e: s.endpoint, p: j.keys.p256dh.replace(/=+$/, ""), a: j.keys.auth.replace(/=+$/, ""), k, v };
}
const eigeneListe = async () => { const m = await lies("meldung"), L = (m.alle || []).filter(a => !m.adr || a.e !== m.adr.e); return m.adr ? [m.adr, ...L] : L; };
async function melden(o) {
  if (o.tu === "gesehen") { if (dienst && dienst.getNotifications) for (const n of await dienst.getNotifications()) if (n.data && n.data.sid === o.sid) n.close(); return; }
  if (o.tu === "doch nicht") { delete RAUS[o.sid]; return; }
  if (o.tu === "wo") { let codes = []; try { codes = await schicke((await baue(o.an, o.was)).P); } catch (e) {} window.woRaus({ ...o, codes }); return; }
  if (o.tu === "bereit") { RAUS[o.sid] = await baue(o.an, o.was); return; }
  if (o.tu === "sende") {
    delete RAUS[o.sid];
    try { const b = await baue(o.an, o.was); window.gemeldet({ sid: o.sid, t: o.was.t, codes: await schicke(b.P), e: b.e, paket: b.mit }); } catch (e) { window.gemeldet({ sid: o.sid, t: o.was.t, netz: true }); }
    return;
  }
  try {
    if (o.tu === "probe") {
      const m = await lies("meldung"), c = await schicke((await baue([m.adr], { v: 1, art: "probe", sid: "probe" })).P);
      window.meldung({ text: c[0] >= 200 && c[0] < 300 ? "Die Probemeldung ist unterwegs." : "Der Push-Dienst hat die Meldung nicht angenommen (Fehler " + c[0] + "). Schalte die Benachrichtigungen aus und wieder ein." });
    } else if (o.tu === "an") {
      const adr = await anmelden(), m = await lies("meldung"); bleib();
      await merke("meldung", { adr, aus: false, id: m.id || zufall(6) }); window.meldung({ an: true, aus: false, L: await eigeneListe(), dann: o.dann, text: o.dann ? "" : "Benachrichtigungen sind an." });
      dropbox({ tu: "abgleich" });
    } else if (o.tu === "aus") {
      const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s) await s.unsubscribe();
      const m = await lies("meldung"); await merke("meldung", { adr: null, aus: true, alle: (m.alle || []).filter(a => !m.adr || a.e !== m.adr.e) }); window.meldung({ an: false, aus: true, L: await eigeneListe() });
      dropbox({ tu: "abgleich" });
    } else if (o.tu === "koppeln") {
      const c = await schicke((await baue([o.adr], { v: 1, art: "gekoppelt", sid: "gekoppelt" })).P);
      if (c[0] >= 200 && c[0] < 300) { await merke("applink", { adr: o.adr }); bleib(); window.appLink(true); window.meldung({ text: "Eingerichtet. Deine App hat eine Meldung bekommen." }); }
      else window.meldung({ text: "Deine App ist so nicht erreichbar. Schalte dort die Benachrichtigungen aus und wieder ein, dann richte es neu ein." });
    } else if (o.tu === "entkoppeln") { await merke("applink", { adr: null }); window.appLink(false); }
  } catch (e) { if (o.tu === "koppeln") return window.meldung({ text: "Das hat nicht geklappt. Prüfe das Internet und richte es in der App noch einmal ein." }); window.meldung({ fehler: o.still ? "" : /^(Benachr|Der Browser)/.test(e.message) ? e.message : "Der Vermittler ist gerade nicht erreichbar. Prüfe das Internet." }); }
}
// Beim Verlassen gleich hinausschicken, was sonst nach zwei Minuten ginge. Danach zählt es als gemeldet
document.addEventListener("visibilitychange", () => { if (!document.hidden) return; for (const sid in RAUS) { const b = RAUS[sid]; if (b.P.every(t => navigator.sendBeacon(BOTE, t))) { delete RAUS[sid]; window.gemeldet({ sid, codes: [201], e: [] }); } } });
// Meldungen, die sw.js im Hintergrund abgelegt hat
async function holeEingang() {
  const L = await fach("daten", "readwrite", (s, g) => dann(s("daten").get("eingang"), v => { g((v && v.L) || []); s("daten").delete("eingang"); })).catch(() => []), R = [];
  for (const j of L) { if (j.art === "gekoppelt") { window.gekoppelt(); continue; } try { if (j.p) j.paket = await packAus(j.p); } catch (e) {} delete j.p; R.push(j); }
  if (R.length) window.eingang(R);
}
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e => { const d = e.data || {}; if (d.eingang) holeEingang(); if (typeof d.link === "string" && LINK.test(d.link)) { window.neuesWeg(); linkOffen(d.link); } if (d.meldung) holeEingang().then(() => window.meldungAuf(d.meldung)); if (d.wo) window.woAuf(d.wo); });
// Hat der Browser die Anmeldung verworfen oder erneuert, wird sie beim Start berichtigt
async function pruefeMeldung() {
  const m = await lies("meldung"); if (!BOTE || !m.adr || !("PushManager" in window)) return;
  if (Notification.permission !== "granted") { await merke("meldung", { adr: null }); window.meldung({ an: false, L: await eigeneListe() }); return dropbox({ tu: "abgleich" }); }
  const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (s && s.endpoint === m.adr.e) return;
  try { await merke("meldung", { adr: await anmelden(m.adr) }); window.meldung({ an: true, L: await eigeneListe() }); dropbox({ tu: "abgleich" }); } catch (e) {}
}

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

// ---------------------------------------------------------------- Aus einer Sicherung nur übernehmen, was die Form hat
const teileAus = (t, opt) => Object.entries(Object(t)).filter(([sid, r]) => /^[a-z0-9]{4,12}$/.test(sid) && r && r.sid === sid && (r.art === "von" ? typeof r.pfad === "string" : r.art === "mit" && typeof r.link === "string") && !Object((opt || {}).tweg)[sid]).map(([sid, { so, ow, ...r }]) => [sid, r]); // Wer sendet, gilt nur für das eine Gerät
const fahrtenAus = f => ({ kg: f && f.kg >= 25 && f.kg <= 250 ? f.kg : 0, L: (f && Array.isArray(f.L) ? f.L : []).filter(r => r && /^d?\d+$/.test(r.id) && /^\d{4}-\d\d-\d\d$/.test(r.tag) && /^(rennrad|gravel|mtb)$/.test(r.rad) && [r.km, r.v].every(Number.isFinite) && (!r.E || Object.entries(r.E).every(([k, e]) => /^[a-z0-9-]$/.test(k) && Array.isArray(e) && e.every(x => x === null || Number.isFinite(x))))).slice(0, 200) });
const WAR = {};
// ---------------------------------------------------------------- Mitteilungen der Seite
async function erledige(o) {
  if (o.art === "hole") await hole(o.id);
  else if (o.art === "log") await merke(o.id, { log: o.wert });
  else if (o.art === "stand") await merke(o.id, "strecke" in o ? { stand: o.wert, strecke: o.strecke } : { stand: o.wert });
  else if (o.art === "lege") await merke(o.id, Object.assign({ punkte: o.punkte, orte: o.orte, faehren: o.faehren || [], mehr: o.mehr || [] }, o.mehr ? {} : { zeit: Date.now() }));
  else if (o.art === "belag" || o.art === "wind" || o.art === "info") await merke(o.id, { [o.art]: o.wert });
  else if (o.art === "optionen") await merke("optionen", o.wert);
  else if (o.art === "offline") await offline(o);
  else if (o.art === "teile") await ersetze("teile", o.wert);
  else if (o.art === "fahrtsp") await ersetze("fahrten", o.wert);
  else if (o.art === "teil" && o.tu === "weg") { delete RAM["tour_" + o.sid]; await fach("daten", "readwrite", s => s("daten").delete("tour_" + o.sid)); }
  else if (o.art === "vergiss") { if (!FEST.test(o.id)) { delete RAM[o.id]; await fach("daten", "readwrite", s => s("daten").delete(o.id)); } }
  else if (o.art === "sichern") {
    window.sicherung(Object.assign(await sammle(), await zugaenge()));
  } else if (o.art === "zurueckspielen") {
    try {
      const { optionen, konto: k, strecken, dropbox: dz, schutz } = o.daten, S = Object.entries(strecken || {}).filter(([id, v]) => v && v.stand && !FEST.test(id));
      if (k) [k.mcp, k.token].forEach(vonCoros);
      const DN = dz && typeof dz.neu === "string" && dz.neu.length > 3 && dz.neu.length < 500 && !dbk ? { neu: dz.neu, zugang: "", bis: 0, auto: dz.auto !== false, zeit: 0, nr: dbNr() } : null;
      await fach("daten", "readwrite", s => {
        const d = s("daten");
        dann(d.get("optionen"), alt => d.put(Object.assign({}, optionen, alt && alt.pid ? { pid: alt.pid } : {}), "optionen")); if ("konto" in o.daten) { d.put(k || {}, "konto"); d.put({}, "anmeldung"); } // Sicherungen aus der Cloud enthalten keinen COROS-Zugang
        // Eine bestehende Verbindung zu Dropbox bleibt. Kam die Sicherung mit Kennwort aus der Dropbox, sichert dieses Gerät genauso weiter
        if (DN) d.put(DN, "dropbox"); if (schutz && o.schluessel && !dbs && (DN || dbk)) d.put({ schluessel: o.schluessel, mit: schutz.mit !== false }, "dbschutz");
        // Geteilte Touren und Fahrten kommen dazu; was hier schon liegt, bleibt
        const T = teileAus(o.daten.teile, optionen), F = fahrtenAus(o.daten.fahrten);
        if (T.length) dann(d.get("teile"), alt => d.put(Object.assign(Object.fromEntries(T), alt), "teile"));
        if (F.L.length) dann(d.get("fahrten"), alt => { const M = new Map(F.L.map(r => [r.id, r])); for (const r of (alt && alt.L) || []) if (r.E || !M.has(r.id)) M.set(r.id, r); d.put(Object.assign({}, F.kg ? { kg: F.kg } : {}, alt, { L: [...M.values()].sort((a, b) => a.tag < b.tag ? 1 : -1) }), "fahrten"); });
        for (const [id, v] of S) if (!FEST.test(id)) dann(d.get(id), alt => d.put(Object.assign({}, alt, { stand: v.stand, strecke: v.strecke || null }), id));
      });
      try { sessionStorage.setItem("gpx-finish-zurueck", S.length); } catch (e) {}
      location.reload();
    } catch (e) { window.sichFertig(-1); }
  }
}
// Alles auf einmal nachsehen, still: Was nicht klappt, bleibt einfach, wie es ist
async function frisch(o) {
  const J = [holeEingang(), teil({ tu: "pruefe", L: o.L }), o.T && o.T.length ? vorschlag({ tu: "lies", T: o.T }) : 0];
  if (dbk) J.push(dropbox({ tu: "abgleich" }));
  if (dienst) J.push(dienst.update());
  if (o.coros && konto) J.push(corosKette = corosKette.then(async () => { const l = await liste(); window.coros({ neu: true, routen: l.routen, weiter: l.weiter }); }).catch(() => {}));
  await Promise.allSettled(J); window.frisch?.();
}
const post = window.__post;
let kette = Promise.resolve(), corosKette = Promise.resolve(), ortKette = Promise.resolve();
// In der Liste steht nur, was noch nicht erledigt ist; daran sieht die Seite, ob der Speicher nachkommt
post.push = (...L) => {
  for (const o of L) {
    if (/^(optionen|stand|vergiss)$/.test(o.art)) window.geaendert?.();
    else if (/^(teile|fahrtsp)$/.test(o.art)) { const t = JSON.stringify(o.wert); if (t !== WAR[o.art]) { WAR[o.art] = t; window.geaendert?.(); } }
    if (o.art === "ablage") ausAblage();
    else if (o.art === "adresse") navigator.clipboard.writeText(adresse).catch(() => {});
    else if (o.art === "update") update();
    else if (o.art === "offen") route = { text: o.text, name: o.name };
    else if (o.art === "wolke" || o.art === "dropbox" && String(o.pfad || "").startsWith("cf:")) wolke(o);
    else if (o.art === "dropbox") dropbox(o);
    else if (o.art === "teil" && o.tu !== "weg") teil(o);
    else if (o.art === "linkhier") linkOffen(linkh);
    else if (o.art === "scan") { let f = 0; geteilteTour(o.h).catch(e => { f = 1; meldeAblage(e); }).finally(() => { if (!f) window.ablage({}); }); }
    else if (o.art === "vorschlag") { if (o.tu === "setz") dbKette = dbKette.then(() => vorschlag(o)); else vorschlag(o); }
    else if (o.art === "melden") melden(o).catch(() => {});
    else if (o.art === "frisch") frisch(o);
    else if (o.art === "antwort") { if (/^ort/.test(o.tu)) ortKette = ortKette.then(() => antwort(o)); else antwort(o); }
    else if (o.art === "coros") corosKette = corosKette.then(() => coros(o));
    else if (o.art === "fahrten") corosKette = corosKette.then(() => fahrten(o));
    else { Array.prototype.push.call(post, o); kette = kette.then(() => erledige(o)).catch(e => console.error(e)).finally(() => { const i = post.indexOf(o); if (i >= 0) post.splice(i, 1); }); }
  }
  return post.length;
};

// ---------------------------------------------------------------- Android: Die Zurück-Geste schließt erst die offene Seite und verlässt die App erst von der Startseite aus
if (/Android/.test(navigator.userAgent)) {
  const da = i => !$(i).hidden, tipp = q => { const b = document.querySelector(q); if (b) b.click(); return !!b; };
  const zurueck = () => da("scan") ? tipp("#scan [data-tu=scanzu]") : da("frage") ? tipp("#frage .knopf:last-child") : !$("wmenu").hidden ? tipp("#wetter") : da("recht") ? tipp("#recht [data-tu=rechtzu]") : da("optionen") ? tipp("#optionen [data-tu=optzu]") : da("verlauf") ? tipp("#verlauf [data-tu=verlaufzu]") : da("zeiten") ? tipp("#zeiten [data-tu=zeitzu]") : da("start") ? tipp("#start [data-tu=karte]") : da("liste") && !document.documentElement.classList.contains("weit") ? tipp("#liste [data-tu=karte]") : tipp("#blatt [data-tu=zu]") || tipp("#blatt [data-tu=start]");
  addEventListener("click", () => { if (!history.state || !history.state.app) history.pushState({ app: 1 }, ""); });
  addEventListener("popstate", () => { if (zurueck()) history.pushState({ app: 1 }, ""); });
}

// Geteilte Tour in der Adresszeile, nur im Browser. An history.state ist sie zu erkennen, damit Neuladen und Zurück sie nicht wie einen neuen Link öffnen
const eigen = () => !!(history.state && (history.state.tour || history.state.app));
let ortL = null, ortH = "";
window.ortZeig = ort => {
  if (symbol() || /^#(app|meldung|wo|zurueck)=/.test(location.hash)) return;
  const h = ort && TOUR.test(ort.split("&")[0]) ? "#tour=" + ort : ""; if (h === ortL && location.hash === ortH) return;
  history.replaceState(Object.assign({}, history.state, { tour: h ? 1 : 0 }), "", HIER + h); ortL = h; ortH = location.hash;
};

// ---------------------------------------------------------------- Start
let adresse = "";
(async () => {
  const q = Object.fromEntries(new URLSearchParams(location.search)), rueckkehr = (q.code || q.error) && q.state, geteilt = "geteilt" in q, tour = /^#(tour|zurueck)=/.test(location.hash) && !eigen() ? location.hash : "", auf = (location.hash.match(/^#meldung=([a-z0-9]{4,12})$/) || [])[1], wo = (location.hash.match(/^#wo=([a-z0-9]{4,12})$/) || [])[1];
  const kopp = (location.hash.match(/^#app=([\w-]{100,3000})$/) || [])[1];
  if (auf || wo || kopp || location.hash && eigen()) history.replaceState(history.state, "", HIER);
  if (location.search) { adresse = location.href; history.replaceState(history.state, "", HIER); }
  const [opt, k, m, off, dk, teile, ml, eigL, al, sz] = await Promise.all([lies("optionen"), lies("konto"), lies("anmeldung"), offStand().catch(() => ({ liste: [], gr: 0 })), lies("dropbox"), lies("teile"), lies("meldung"), eigeneListe(), lies("applink"), lies("dbschutz")]);
  dbs = sz.schluessel ? sz : null; konto = k.zugang ? k : null; dbk = dk.neu ? dk : null;
  fach("daten", "readwrite", s => s("daten").delete("cloud")).catch(() => {}); // Rest aus 0.1.1
  const anfang = { opt, coros: !!konto, offline: off.liste, offGr: off.gr, dropbox: { an: !!dbk, kw: !!dbs, mit: !dbs || dbs.mit !== false, auto: dk.auto !== false, zeit: dk.zeit || 0 }, teile, meldung: { an: !!ml.adr, aus: !!ml.aus, L: eigL }, version: VERSION };
  window.beginne({ ...anfang, safari: !konto && !!m.offen, datei: !!rueckkehr || geteilt || !!tour, still: !!auf || !!wo || !!kopp });
  window.appLink(!!al.adr); lies("fahrten").then(window.fahrtenDa);
  const ohne = () => window.beginne({ opt, coros: !!konto, offline: off.liste, offGr: off.gr, version: VERSION });
  if (rueckkehr && /^dbx-/.test(q.state)) await dbAbschliessen(q);
  else if (rueckkehr) {
    const zeig = o => { if (m.route) { route = m.route; oeffne(); } window.coros(Object.assign({ von: m.route || m.von !== "senden" ? m.von || "start" : "start" }, o)); };
    try { await abschliessen(q); zeig({ an: true, verbunden: true }); }
    catch (e) { zeig({ an: !!konto, verbunden: false, safari: true, adresse: e.fremd, fehler: e.message }); }
  } else if (tour) { if (!await anApp(tour)) await geteilteTour(tour).catch(e => { ohne(); meldeAblage(e); }); }
  else if (geteilt) await geteiltes().catch(e => { window.beginne(anfang); meldeAblage(e); });
  try { const n = sessionStorage.getItem("gpx-finish-zurueck"); if (n !== null) { sessionStorage.removeItem("gpx-finish-zurueck"); window.sichFertig(+n); } } catch (e) {}
  dbNachholen(); if (dbk && BOTE) dropbox({ tu: "abgleich" });
  holeEingang().then(() => { if (auf) window.meldungAuf(auf); if (wo) window.woAuf(wo); }); setTimeout(() => window.meldeNach(), 3000);
  const koppel = t => { if (/iPhone|iPad/.test(geraet()) && !symbol() && BOTE) window.koppelFrage(t); };
  if (kopp) koppel(kopp);
  addEventListener("hashchange", async () => { const h = location.hash, k = h.match(/^#app=([\w-]{100,3000})$/); if (k) { history.replaceState(history.state, "", HIER); koppel(k[1]); } else if (/^#(tour|zurueck)=/.test(h) && !eigen()) { window.geschickt(null); if (!await anApp(h)) linkOffen(h); } });
  if ("serviceWorker" in navigator) try { dienst = await navigator.serviceWorker.register("sw.js"); pruefeMeldung().catch(() => {}); } catch (e) {}
})();
})();
