// GPX-Finish: lädt eine Route aus COROS oder einer GPX-Datei, zeigt sie auf der Karte,
// pflegt ihre Checkpoints und gibt sie als neue Route an COROS oder das Teilen-Menü weiter.
// Vorhandene Routen und Dateien werden nur gelesen. Karte und Punkte: OpenStreetMap. Umwege: BRouter.
const HTML = %%HTML%%;
const SEITE = "https://gpx-finish.invalid/";
const VERSION = "%%VERSION%%";
const BILD = "%%BILD%%"; // Logo als PNG
// Als Widget zeigt das Skript nur das Logo und fasst weder Daten noch Netz an
const imWidget = typeof config !== "undefined" && !!config.runsInWidget;

// ---------------------------------------------------------------- Ablage auf dem iPhone
const fm = FileManager.local();
let ordner = fm.joinPath(fm.libraryDirectory(), "GPX-Finish");
// Daten aus der Zeit vor der Umbenennung einmalig übernehmen; klappt das nicht, am alten Ort weiterarbeiten
const FRUEHER = "DURA Karte", ordnerAlt = fm.joinPath(fm.libraryDirectory(), FRUEHER);
if (!imWidget && !fm.fileExists(ordner) && fm.fileExists(ordnerAlt)) try { fm.move(ordnerAlt, ordner); } catch (e) { ordner = ordnerAlt; }
if (!imWidget && !fm.fileExists(ordner)) fm.createDirectory(ordner, true);
const pfad = id => fm.joinPath(ordner, String(id).replace(/[^\w-]/g, "") + ".json");
function lies(id) { try { return JSON.parse(fm.readString(pfad(id))) || {}; } catch (e) { return {}; } }
function merke(id, neu) { try { fm.writeString(pfad(id), JSON.stringify(Object.assign(lies(id), neu))); } catch (e) {} }

// Dateien im Ordner, die keine Strecke sind
const SONST = /^(optionen|offline|anmeldung|konto)$/;

const uhren = new Set();
const warte = ms => new Promise(r => { const u = Timer.schedule(ms, false, () => { uhren.delete(u); r(); }); uhren.add(u); });
// Bricht ab, wenn ein Aufruf nie antwortet
const mitFrist = (p, ms) => new Promise((gut, schlecht) => {
  const u = Timer.schedule(ms, false, () => { uhren.delete(u); schlecht(Error("Zeit abgelaufen")); }), ab = f => v => { u.invalidate(); uhren.delete(u); f(v); };
  uhren.add(u); p.then(ab(gut), ab(schlecht));
});
async function hinweis(titel, text) {
  const a = new Alert();
  a.title = titel; a.message = text; a.addAction("OK");
  await a.presentAlert();
}

// ---------------------------------------------------------------- Das Fenster mit der App
const web = imWidget ? null : new WebView();
let offen = true, fremd = true, route = null, ergebnis = null, ortAn = false, ortLaeuft = false;
// Befehle an die Seite laufen immer nacheinander und nie auf der Anmeldeseite von COROS
let kette = Promise.resolve();
const js = code => { const r = kette.then(() => { if (fremd) throw Error("andere Seite"); return mitFrist(web.evaluateJavaScript(code), 20000); }); kette = r.catch(() => {}); return r; };
const ruf = (name, ...w) => js(name + "(" + w.map(x => JSON.stringify(x)).join(",") + ");0");
async function zeige() {
  fremd = true;
  await kette;
  for (let i = 0; i < 8; i++) {
    try { await mitFrist(web.loadHTML(HTML, SEITE), 6000); } catch (e) {}
    // Erst weiter, wenn wirklich die eigene Seite im Fenster steht
    try { if (await mitFrist(web.evaluateJavaScript("typeof window.beginne"), 3000) === "function") break; } catch (e) {}
    await warte(300 + 200 * i);
  }
  fremd = false;
  await js("window.__huelle=1;0");
  await ruf("beginne", { opt: lies("optionen"), coros: !!konto, safari: !konto && !!lies("anmeldung").offen, datei: !!route, offline: offStand().liste, offGr: offStand().gr, version: VERSION });
  if (route) await ruf("oeffne", route.text, route.name, route.o || {});
}

// ---------------------------------------------------------------- Position
async function ortung() {
  if (ortLaeuft) return;
  ortLaeuft = true;
  Location.setAccuracyToBest();
  let fehler = 0;
  while (offen && ortAn) {
    try {
      const p = await Location.current();
      fehler = 0;
      if (offen && ortAn) await js("ort(" + [p.latitude, p.longitude, p.horizontalAccuracy].map(Number).join(",") + ");0").catch(() => {});
    } catch (e) {
      if (++fehler >= 2) { ortAn = false; if (offen) await js("ortFehler();0").catch(() => {}); break; }
    }
    await warte(1500);
  }
  ortLaeuft = false;
}

// ---------------------------------------------------------------- COROS: Anmeldung und Zugriff nach der Entwickler-Anleitung von COROS
const START = "https://mcp.coros.com", RUECK = "http://127.0.0.1:43123/callback", UMFANG = "openid offline_access mcp.tools", FACH = "GPX-Finish COROS", FACH_ALT = FRUEHER + " COROS";
let konto = null, bereit = false, nr = 0, zuletzt = [];
if (!imWidget) try { if (!Keychain.contains(FACH) && Keychain.contains(FACH_ALT)) { Keychain.set(FACH, Keychain.get(FACH_ALT)); Keychain.remove(FACH_ALT); } } catch (e) {}
if (!imWidget) try { if (Keychain.contains(FACH)) konto = JSON.parse(Keychain.get(FACH)); } catch (e) {}
function merkeKonto(k) { konto = k; bereit = false; if (k) Keychain.set(FACH, JSON.stringify(k)); else if (Keychain.contains(FACH)) Keychain.remove(FACH); }
const formular = o => Object.entries(o).map(([k, v]) => encodeURIComponent(k) + "=" + encodeURIComponent(v)).join("&");
const vonCoros = u => { if (!/^https:\/\/([\w-]+\.)*coros\.com(\/|$)/.test(String(u))) throw Error("COROS hat eine unerwartete Adresse genannt."); return String(u); };
async function anfrage(url, { form, json, kopf = {}, zeit = 60, post = false } = {}) {
  const r = new Request(url), h = Object.assign({ Accept: "application/json" }, kopf);
  if (form) { h["Content-Type"] = "application/x-www-form-urlencoded"; r.body = formular(form); }
  if (json) { h["Content-Type"] = "application/json"; r.body = JSON.stringify(json); }
  r.method = form || json || post ? "POST" : "GET";
  r.headers = h; r.timeoutInterval = zeit;
  let text;
  try { text = await r.loadString(); }
  catch (e) { const f = Error("COROS ist gerade nicht erreichbar. Prüfe das Internet und versuche es noch einmal."); f.netz = true; throw f; }
  return { code: (r.response || {}).statusCode, text: text || "" };
}
// Antwort als JSON, auch wenn sie als Ereignisstrom kommt
function lesen(t) {
  t = String(t || "").trim();
  if (/^[{[]/.test(t)) { try { return JSON.parse(t); } catch (e) { return {}; } }
  const teile = [];
  for (const block of t.split(/\r?\n\r?\n/)) {
    const d = block.split(/\r?\n/).filter(z => z.startsWith("data:")).map(z => z.slice(5).replace(/^ /, "")).join("\n");
    if (d) try { teile.push(JSON.parse(d)); } catch (e) {}
  }
  return teile.reverse().find(j => j && (j.result || j.error)) || {};
}
const zufall = () => (UUID.string() + UUID.string() + UUID.string()).replace(/-/g, "").toLowerCase();
const teile = u => Object.fromEntries((String(u).split("?")[1] || "").split("#")[0].split("&").map(p => { const i = p.indexOf("="); return [p.slice(0, i), decodeURIComponent(p.slice(i + 1).replace(/\+/g, " "))]; }));
%%SHA%%
async function anmelden(inSafari) {
  // Zuständigen COROS-Server und seine Adressen erfragen, dann diese App dort eintragen
  const q = lesen((await anfrage(START + "/.well-known/oauth-protected-resource/mcp")).text), wer = String((q.authorization_servers || [])[0] || "").replace(/\/$/, "");
  const o = lesen((await anfrage(vonCoros(wer) + "/.well-known/oauth-authorization-server")).text), mcp = vonCoros(q.resource);
  [o.authorization_endpoint, o.token_endpoint, o.registration_endpoint].forEach(vonCoros);
  const e = await anfrage(o.registration_endpoint, { json: { client_name: "GPX-Finish", redirect_uris: [RUECK], grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], scope: UMFANG, token_endpoint_auth_method: "none" } });
  const client = lesen(e.text).client_id;
  if (!client) throw Error("COROS hat die App nicht angenommen (Fehler " + e.code + ").");
  const geheim = zufall(), marke = zufall().slice(0, 40);
  const url = o.authorization_endpoint + "?" + formular({ response_type: "code", client_id: client, redirect_uri: RUECK, scope: UMFANG, code_challenge: sha256(geheim), code_challenge_method: "S256", resource: mcp, state: marke });
  merke("anmeldung", { offen: Date.now() });
  const a = inSafari ? await ueberSafari(wer, client, url) : await imFenster(url);
  if (a.error || !a.code) throw Error("Die Anmeldung bei COROS wurde nicht abgeschlossen.");
  if (a.state !== marke) throw Error("Die Antwort von COROS passt nicht zu dieser Anmeldung. Versuche es noch einmal.");
  const t = await anfrage(o.token_endpoint, { form: { grant_type: "authorization_code", client_id: client, code: a.code, redirect_uri: RUECK, code_verifier: geheim } }), j = lesen(t.text);
  if (t.code !== 200 || !j.access_token) throw Error("COROS hat die Anmeldung nicht bestätigt (Fehler " + t.code + ").");
  merkeKonto({ client, mcp, token: o.token_endpoint, widerruf: o.revocation_endpoint, zugang: j.access_token, neu: j.refresh_token || "", bis: Date.now() + (Number(j.expires_in) || 3600) * 1000 });
  merke("anmeldung", { offen: 0 });
}
// Anmeldeseite von COROS im App-Fenster zeigen. Die App liest dort nichts mit, sie wartet nur auf die Rückkehr-Adresse
async function imFenster(url) {
  fremd = true;
  await kette;
  const a = await new Promise((gut, schlecht) => {
    let da = false;
    web.shouldAllowRequest = r => { if (!String(r.url).startsWith(RUECK)) return true; da = true; gut(teile(r.url)); return false; };
    web.loadURL(url).catch(async () => { await warte(900); if (!da) schlecht(Error("Die Anmeldeseite von COROS lädt nicht.")); });
  }).finally(() => { web.shouldAllowRequest = () => true; });
  await warte(350);
  await zeige();
  return a;
}
// Zweiter Weg, wie ihn das Anmelde-Werkzeug von COROS nutzt: in Safari anmelden, die App fragt nach dem Ergebnis
async function ueberSafari(wer, client, url) {
  const s = lesen((await anfrage(wer + "/api/v1/cli/login-sessions", { json: { clientId: client } })).text);
  if (!s.sessionId || !s.loginUrl) throw Error("COROS bietet die Anmeldung in Safari gerade nicht an.");
  Safari.open(vonCoros(s.loginUrl));
  let schein = "";
  for (const ende = Date.now() + 600000; offen && !schein && Date.now() < ende;) {
    await warte(2500);
    let c; try { c = lesen((await anfrage(wer + "/api/v1/cli/login-sessions/" + encodeURIComponent(s.sessionId) + "/claim", { post: true, kopf: { "X-Poll-Token": String(s.pollToken) } })).text); } catch (e) { continue; }
    if (/^authorized$/i.test(c.status)) schein = c.loginTicket;
    else if (/^(failed|expired|claimed)$/i.test(c.status)) break;
  }
  if (!schein) return {};
  let ziel = "";
  const r = new Request(url + "&login_ticket=" + encodeURIComponent(schein));
  r.onRedirect = x => { if (String(x.url).startsWith(RUECK)) { ziel = x.url; return null; } return x; };
  try { await r.loadString(); } catch (e) {}
  return teile(ziel);
}
async function erneuere() {
  const r = await anfrage(konto.token, { form: { grant_type: "refresh_token", client_id: konto.client, refresh_token: konto.neu } }), j = lesen(r.text);
  if (r.code === 200 && j.access_token) merkeKonto(Object.assign({}, konto, { zugang: j.access_token, neu: j.refresh_token || konto.neu, bis: Date.now() + (Number(j.expires_in) || 3600) * 1000 }));
  else if (r.code === 400 || r.code === 401) { merkeKonto(null); throw Error("Die Anmeldung bei COROS ist abgelaufen. Verbinde die App noch einmal."); }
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
async function holeRoute(id) {
  const e = await werkzeug("queryRoutes", { routeId: String(id) }), links = [], ist = s => /<([\w-]+:)?gpx[\s>]/.test(s);
  let g = "";
  const sieh = v => {
    if (g || v == null) return;
    if (typeof v === "object") { Object.values(v).forEach(sieh); return; }
    if (typeof v !== "string") return;
    if (ist(v)) g = v;
    else if (v.length > 300 && /^[A-Za-z0-9+/=\s]+$/.test(v)) { try { const s = Data.fromBase64String(v.replace(/\s/g, "")).toRawString(); if (s && ist(s)) g = s; } catch (x) {} }
    else for (const m of v.replace(/\\\//g, "/").matchAll(/https:\/\/[^\s"'<>()\]}\\]+/g)) links.push(m[0]);
  };
  sieh(e.content); sieh(e.structuredContent);
  for (const u of links.slice(0, 3)) if (!g) try { const r = await anfrage(u, { zeit: 90, kopf: { Accept: "*/*" } }); if (ist(r.text)) g = r.text; } catch (x) {}
  if (!g) throw Error(e.isError ? "COROS meldet: " + texte(e).slice(0, 160) : "COROS hat zu dieser Route keine GPX-Datei geschickt.");
  const a = g.search(/<\?xml|<([\w-]+:)?gpx[\s>]/), z = g.search(/<\/([\w-]+:)?gpx>/);
  return z > 0 ? g.slice(a, z) + g.slice(z).match(/^<\/([\w-]+:)?gpx>/)[0] : g.slice(a);
}
async function sendeRoute(o) {
  let e;
  try { e = await werkzeug("uploadRouteFile", { fileName: o.name, fileContent: o.gpx, routeType: o.typ === 2 ? 2 : 1, routeName: String(o.titel).slice(0, 95) }); }
  catch (x) { if (x.netz) throw Error("COROS hat nicht rechtzeitig geantwortet. Sieh erst in der COROS-App nach, ob die Route schon da ist, bevor du sie noch einmal sendest."); throw x; }
  const t = texte(e);
  if (/already|duplicate/i.test(t) && !/\baccepted\b|success/i.test(t)) throw Error("Genau diese Route liegt schon in COROS. Ändere etwas daran oder lösche dort die alte.");
  if (e.isError || (/reject|fail|not accepted|exceed|too large|already|duplicate/i.test(t) && !/\baccepted\b|success/i.test(t))) throw Error("COROS nimmt die Route nicht an: " + t.slice(0, 200));
}
async function coros(o) {
  try {
    if (o.tu === "trennen") {
      const k = konto; merkeKonto(null); zuletzt = [];
      if (k && k.widerruf && k.neu) await anfrage(vonCoros(k.widerruf), { form: { token: k.neu, token_type_hint: "refresh_token", client_id: k.client } }).catch(() => {});
      return;
    }
    if (o.tu === "verbinden" || o.tu === "safari") { await anmelden(o.tu === "safari"); await ruf("coros", { an: true, verbunden: true, von: o.von }); return; }
    if (!konto) throw Error("COROS ist nicht verbunden. Das geht in den Optionen.");
    if (o.tu === "hole") {
      const text = await holeRoute(o.id), z = zuletzt.find(r => r.id === o.id) || {};
      route = { text, name: (z.name || "Route") + ".gpx", o: { name: z.name, sport: z.sport, cid: o.id } };
      await ruf("oeffne", route.text, route.name, route.o);
    } else if (o.tu === "sende") { await sendeRoute(o); await ruf("coros", { an: true, gesendet: true }); }
    else { const l = await liste(o.weiter); await ruf("coros", { an: true, neu: !o.weiter, routen: l.routen, weiter: l.weiter }); }
  } catch (e) {
    if (!offen) return;
    if (fremd) await zeige();
    const f = { an: !!konto, safari: !konto, fehler: String((e && e.message) || e) };
    if (o.tu === "verbinden" || o.tu === "safari") Object.assign(f, { verbunden: false, von: o.von }); else if (o.tu === "sende") f.bei = "sende";
    await ruf("coros", f).catch(() => {});
  }
}

// ---------------------------------------------------------------- Offline-Karten: je Strecke ein Ordner mit Paketen
const offOrdner = id => fm.joinPath(ordner, "offline-" + String(id).replace(/[^\w-]/g, ""));
// Kartenteile liegen gemeinsam in einem Ordner; je Route steht in kacheln.json, welche sie braucht: { "z_x_y": Bytes }
const offPool = fm.joinPath(ordner, "offline-karten");
const offBraucht = id => { try { return JSON.parse(fm.readString(fm.joinPath(offOrdner(id), "kacheln.json"))) || {}; } catch (e) { return {}; } };
function offStand() {
  const alle = {}; let gr = 0;
  const liste = Object.entries(lies("offline")).map(([id, o]) => {
    const k = offBraucht(id); let g = o.groesse || 0;
    if (o.groesse) gr += o.groesse; // frühere Fassung
    for (const n in k) { g += k[n]; alle[n] = k[n]; }
    g += o.plus || 0; gr += o.plus || 0;
    return { id, name: o.name, km: o.km, groesse: g, weite: o.weite, t: o.t };
  }).sort((a, b) => b.t - a.t);
  for (const n in alle) gr += alle[n];
  return { liste, gr, alle };
}
// Kartenteile löschen, die keine gespeicherte Route mehr braucht
function offRaeume() { try { if (!fm.fileExists(offPool)) return; const { alle } = offStand(); for (const n of fm.listContents(offPool)) if (!(n in alle)) offWeg(fm.joinPath(offPool, n)); } catch (e) {} }
const offWeg = p => { try { if (fm.fileExists(p)) fm.remove(p); } catch (e) {} };
let offRoute = null, offNeu = {};
async function offline(o) {
  const L = lies("offline"), dir = offOrdner(o.id), neu = dir + "-neu";
  try {
    // Erst in einen neuen Ordner schreiben, damit eine vorhandene Karte bei Abbruch bleibt
    if (o.tu === "anfang") { offWeg(neu); fm.createDirectory(neu, true); if (!fm.fileExists(offPool)) fm.createDirectory(offPool, true); offRoute = route; offNeu = {}; offRaeume(); await ruf("offVorhanden", o.id, o.id in L ? [] : Object.keys(offStand().alle)); }
    else if (o.tu === "teil") { for (const [k, b] of o.L) { if (!/^\d+_\d+_\d+$/.test(k)) continue; fm.write(fm.joinPath(offPool, k), Data.fromBase64String(b)); offNeu[k] = Math.floor(b.length * 3 / 4); } }
    else if (o.tu === "abbruch") { offWeg(neu); offRaeume(); }
    else if (o.tu === "fertig") {
      const { alle } = offStand(), K = {};
      for (const k of o.K) { if (!fm.fileExists(fm.joinPath(offPool, k))) throw Error("Teil fehlt"); K[k] = offNeu[k] || alle[k] || 0; }
      fm.writeString(fm.joinPath(neu, "kacheln.json"), JSON.stringify(K));
      fm.writeString(fm.joinPath(neu, "route.json"), JSON.stringify(offRoute));
      offWeg(dir); fm.move(neu, dir);
      L[o.id] = o.info; fm.writeString(pfad("offline"), JSON.stringify(L)); offRaeume();
    } else if (o.tu === "weg" || o.tu === "alles") {
      // Zuerst den Eintrag, dann die Dateien: bricht es dazwischen ab, bleibt höchstens Müll, der später verschwindet
      for (const id of o.tu === "alles" ? Object.keys(L) : [o.id]) {
        offWeg(offOrdner(id)); offWeg(offOrdner(id) + "-neu"); delete L[id]; fm.writeString(pfad("offline"), JSON.stringify(L));
        // Punkte und Öffnungszeiten mit löschen, eigene Checkpoints und Umwege bleiben
        const g = lies(id), b = {}; for (const k of ["stand", "strecke", "log"]) if (k in g) b[k] = g[k]; fm.writeString(pfad(id), JSON.stringify(b));
      }
      offRaeume();
    } else if (o.tu === "oeffne") {
      route = JSON.parse(fm.readString(fm.joinPath(dir, "route.json")));
      await ruf("oeffne", route.text, route.name, route.o || {});
      return;
    }
    if (o.tu === "fertig" || o.tu === "weg" || o.tu === "alles") { const s = offStand(); await ruf("offListe", s.liste, s.gr); }
  } catch (e) {
    if (o.tu === "teil" || o.tu === "fertig" || o.tu === "anfang") { offWeg(neu); offRaeume(); await ruf("offFehler", "Das Speichern hat nicht geklappt. Ist auf dem iPhone noch Platz frei?").catch(() => {}); }
    else if (o.tu === "oeffne") await ruf("coros", { fehler: "Die gespeicherte Route ließ sich nicht öffnen." }).catch(() => {});
  }
}

// ---------------------------------------------------------------- Route aus der Zwischenablage: GPX-Text oder Link auf eine GPX-Datei
async function ausAblage() {
  const ist = s => /<([\w-]+:)?gpx[\s>]/.test(s || "");
  try {
    const t = String(Pasteboard.pasteString() || "").trim();
    let text = t, name = "Route.gpx";
    if (!ist(t)) {
      const u = (t.match(/https:\/\/[^\s"'<>]+/i) || [])[0];
      if (!u) throw Error(/^http:/i.test(t) ? "Dieser Link ist nicht verschlüsselt (http). Lade die GPX-Datei in Safari und öffne sie über „GPX-Datei“." : "In der Zwischenablage ist keine Route. Kopiere den Inhalt einer GPX-Datei oder einen Link auf eine GPX-Datei.");
      if (/^https:\/\/([\w-]+\.)*komoot\.\w+\//i.test(u)) throw Error("Komoot gibt Touren nicht über einen Link heraus. Öffne sie über COROS oder exportiere sie in Komoot als GPX-Datei.");
      const r = new Request(u); r.timeoutInterval = 45;
      try { text = await r.loadString(); } catch (e) { throw Error("Der Link lädt nicht. Prüfe das Internet und versuche es noch einmal."); }
      if ((r.response || {}).statusCode >= 400) throw Error("Unter dem Link gibt es keine Datei (Fehler " + r.response.statusCode + ").");
      if (!ist(text)) throw Error("Der Link führt nicht direkt zu einer GPX-Datei. Lade sie in Safari und öffne sie über „GPX-Datei“.");
      const n = u.split(/[?#]/)[0].split("/").pop();
      if (/\.gpx$/i.test(n)) try { name = decodeURIComponent(n); } catch (e) { name = n; }
    }
    route = { text, name, o: { ablage: true } };
    await ruf("oeffne", route.text, route.name, route.o);
  } catch (e) { await ruf("ablage", { fehler: String((e && e.message) || e) }).catch(() => {}); }
}

// ---------------------------------------------------------------- Nachrichten der Seite
let corosKette = Promise.resolve();
async function erledige(o) {
  if (o.art === "hole") {
    const g = lies(o.id), f = lies("offline")[o.id];
    const teile = async () => {
      if (f.teile) { for (let i = 0; i < f.teile; i++) try { await ruf("offTeil", o.id, fm.read(fm.joinPath(offOrdner(o.id), i + ".bin")).toBase64String()); } catch (e) {} return; }
      let L = [], gr = 0; const raus = async () => { if (L.length) try { await ruf("offKacheln", o.id, L); } catch (e) {} L = []; gr = 0; };
      for (const k of Object.keys(offBraucht(o.id))) { try { const b = fm.read(fm.joinPath(offPool, k)).toBase64String(); L.push([k.replace(/_/g, "/"), b]); gr += b.length; } catch (e) {} if (gr > 700000) await raus(); }
      await raus();
    };
    // Gespeicherte Punkte sofort zeigen, die Karte kommt Paket für Paket nach
    const sofort = f && (g.punkte || []).length && g.faehren;
    if (f && !sofort) await teile();
    await ruf("gemerkt", { id: o.id, stand: g.stand || null, strecke: g.strecke || null, log: g.log || null, punkte: g.punkte || [], orte: g.orte || [], faehren: g.faehren || null, info: g.info || {}, wind: g.wind || null, belag: g.belag || null, mehr: g.mehr || [], alt: f ? !g.punkte : !g.zeit || Date.now() - g.zeit > 30 * 86400000 });
    if (sofort) { await teile(); await ruf("offDa"); }
  } else if (o.art === "log") merke(o.id, { log: o.wert });
  else if (o.art === "stand") merke(o.id, "strecke" in o ? { stand: o.wert, strecke: o.strecke } : { stand: o.wert });
  else if (o.art === "lege") merke(o.id, Object.assign({ punkte: o.punkte, orte: o.orte, faehren: o.faehren || [], mehr: o.mehr || [] }, o.mehr ? {} : { zeit: Date.now() }));
  else if (o.art === "belag") merke(o.id, { belag: o.wert });
  else if (o.art === "wind") merke(o.id, { wind: o.wert });
  else if (o.art === "info") merke(o.id, { info: o.wert });
  else if (o.art === "url") { if (/^(https?:\/\/|tel:\+?[\d-]+$)/.test(o.url)) Safari.open(o.url); }
  else if (o.art === "optionen") merke("optionen", o.wert);
  else if (o.art === "offen") route = { text: o.text, name: o.name };
  else if (o.art === "ort") { ortAn = !!o.an; if (ortAn) ortung(); }
  else if (o.art === "offline") await offline(o);
  else if (o.art === "vergiss") { if (!SONST.test(o.id)) offWeg(pfad(o.id)); }
  else if (o.art === "update") update(o.tu);
  else if (o.art === "ablage") ausAblage();
  else if (o.art === "logo") {
    let gut = true;
    try { await Photos.save(Image.fromData(Data.fromBase64String(BILD))); } catch (e) { gut = false; }
    await ruf("logoFertig", gut).catch(() => {});
  }
  else if (o.art === "coros") corosKette = corosKette.then(() => coros(o));
  else if (o.art === "fertig") ergebnis = { name: o.name, gpx: o.gpx };
  else if (o.art === "sichern") {
    const strecken = {};
    for (const n of fm.listContents(ordner)) {
      if (!/\.json$/.test(n) || SONST.test(n.slice(0, -5))) continue;
      const g = lies(n.slice(0, -5));
      if (g.stand) strecken[n.slice(0, -5)] = Object.assign({ stand: g.stand }, "strecke" in g ? { strecke: g.strecke } : {});
    }
    await ruf("sicherung", { optionen: lies("optionen"), konto, strecken });
  } else if (o.art === "zurueckspielen") {
    let n = 0;
    try {
      const { optionen, konto: k, strecken } = o.daten;
      if (k) [k.mcp, k.token].forEach(vonCoros);
      fm.writeString(pfad("optionen"), JSON.stringify(Object(optionen)));
      if ("konto" in o.daten) { merkeKonto(k || null); merke("anmeldung", { offen: 0 }); }
      for (const [id, v] of Object.entries(strecken || {})) if (v && v.stand && !SONST.test(id)) { fm.writeString(pfad(id), JSON.stringify(Object.assign(lies(id), { stand: v.stand, strecke: v.strecke || null }))); n++; }
      route = null;
      await zeige();
    } catch (e) { n = -1; }
    await ruf("sichFertig", n).catch(() => {});
  }
}
const leeren = async () => { for (const o of JSON.parse(await js("JSON.stringify(window.__post.splice(0))")) || []) await erledige(o); };

// ---------------------------------------------------------------- Updates von GitHub
// version.json nennt die neueste Fassung und ihre Prüfsumme; geladen wird genau der Speicherstand (Commit), der dort steht
const HERKUNFT = "https://raw.githubusercontent.com/Hansi478/GPX-Finish/";
const neuer = (a, b) => { const x = a.split(".").map(Number), y = b.split(".").map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
let updateLaeuft = false, geladen = "";
async function hole(pfad, zeit) {
  const r = new Request(HERKUNFT + pfad); r.timeoutInterval = zeit;
  const t = await r.loadString(), c = (r.response || {}).statusCode;
  if (c !== 200) throw Error("Antwort " + c);
  return t;
}
async function update(tu) {
  if (updateLaeuft) return;
  updateLaeuft = true;
  const sag = o => ruf("update", o).catch(() => {});
  try {
    const n = JSON.parse(await hole("main/version.json?t=" + Date.now(), 12)), neu = String(n.neu || "").slice(0, 300);
    if (!/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(n.version)) throw Error("Version");
    if (!/^[0-9a-f]{40}$/.test(n.stand)) throw Error("Stand");
    if (geladen && !neuer(n.version, geladen)) return await sag({ stand: "geladen", version: geladen, neu });
    if (!neuer(n.version, VERSION)) return await sag({ stand: "aktuell" });
    if (tu !== "lade" && lies("optionen").auto === false) return await sag({ stand: "da", version: n.version, neu });
    await sag({ stand: "laedt", version: n.version });
    const code = JSON.parse(await hole(n.stand + "/GPX-Finish.scriptable", 60)).script;
    // Nur eine vollständige, unveränderte und lesbare Fassung übernehmen
    if (sha256(unescape(encodeURIComponent(code))) !== n.sha256 || !code.includes('const VERSION = "' + n.version + '"')) throw Error("Prüfsumme");
    new (Object.getPrototypeOf(async function () {}).constructor)(code);
    if (typeof module === "undefined" || !/\.js$/.test(module.filename || "")) throw Error("Ort");
    let f = FileManager.local();
    try { if (f.isFileStoredIniCloud(module.filename)) f = FileManager.iCloud(); } catch (e) {}
    const alt = f.readString(module.filename);
    try { f.writeString(module.filename, code); if (f.readString(module.filename) !== code) throw Error("Schreiben"); }
    catch (e) { f.writeString(module.filename, alt); throw e; }
    geladen = n.version;
    await sag({ stand: "geladen", version: n.version, neu, frisch: true });
  } catch (e) { await sag({ stand: "fehler" }); }
  finally { updateLaeuft = false; }
}

// ---------------------------------------------------------------- Widget: das Logo, Antippen öffnet die App
function widget() {
  const w = new ListWidget(), art = config.widgetFamily || "small";
  let ziel = "";
  try { ziel = URLScheme.forRunningScript(); } catch (e) {}
  w.url = ziel || "scriptable:///run/" + encodeURIComponent(Script.name());
  w.setPadding(0, 0, 0, 0);
  if (art === "accessoryInline") w.addText("GPX-Finish");
  else if (/^accessory/.test(art)) { // Sperrbildschirm: dort zeigt iOS nur eine Farbe, also ein einfaches Rad
    w.addAccessoryWidgetBackground = true;
    const i = w.addImage(SFSymbol.named("bicycle").image);
    i.imageSize = new Size(38, 38); i.centerAlignImage();
  } else {
    const n = 510, z = new DrawContext();
    z.size = new Size(n, n); z.respectScreenScale = false; z.opaque = true;
    z.drawImageInRect(Image.fromData(Data.fromBase64String(BILD)), new Rect(0, 0, n, n));
    const bild = z.getImage();
    if (art === "small" || art === "large") w.backgroundImage = bild;
    else { w.backgroundColor = new Color("#ff7a00"); const i = w.addImage(bild); i.imageSize = new Size(140, 140); i.cornerRadius = 28; i.centerAlignImage(); }
  }
  Script.setWidget(w);
}

// ---------------------------------------------------------------- Ablauf
async function main() {
  let p = (args.fileURLs || [])[0];
  if (p) {
    try {
      if (p.startsWith("file://")) p = decodeURIComponent(p.slice(7));
      const text = fm.readString(p);
      if (/<([\w-]+:)?gpx[\s>]/.test(text || "")) route = { text, name: fm.fileName(p, true) };
      else await hinweis("Keine GPX-Datei", "Teile eine Datei mit der Endung .gpx.");
    } catch (e) { await hinweis("Datei nicht lesbar", "Speichere die GPX zuerst in der Dateien-App und versuche es noch einmal."); }
  }
  await zeige();
  update("start");
  const post = (async () => { while (offen) { if (!fremd) { try { await leeren(); } catch (e) {} } await warte(300); } })();
  await web.present(true);
  offen = false;
  await post;
  try { await leeren(); } catch (e) {}
  if (!ergebnis) return;
  const ziel = fm.joinPath(fm.temporaryDirectory(), ergebnis.name);
  fm.writeString(ziel, ergebnis.gpx);
  try { await ShareSheet.present(["file://" + encodeURI(ziel)]); }
  catch (e) { await DocumentPicker.exportString(ergebnis.gpx, ergebnis.name); }
}
if (imWidget) widget(); else await main();
Script.complete();
