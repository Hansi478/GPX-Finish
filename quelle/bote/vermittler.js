// Vermittler für GPX-Finish: reicht Meldungen an den Push-Dienst des Empfängers weiter,
// weil Apple, Google und Microsoft sie nicht direkt aus einer Web-App annehmen.
// Die Meldungen kommen verschlüsselt an. Der Vermittler kann sie nicht lesen und speichert sie nicht.
// Dazu die Ablage für „Wer fährt mit?“: eine D1-Datenbank mit dem Namen DB. Name und Antwort sind schon auf dem Handy verschlüsselt,
// der Schlüssel steckt nur in der geteilten Tour. 365 Tage nach der letzten Antwort wird alles zu einer Tour gelöscht.
// Und die Ablage für Touren, die jemand ohne Dropbox teilt: eine zweite D1-Datenbank mit dem Namen TOUREN. Auch sie sind auf dem Handy verschlüsselt,
// der Schlüssel steckt im hinteren Teil des Links, der nie hier ankommt. Gelöscht wird 365 Tage nach der letzten Änderung.
// Auch in TOUREN: Vorschläge zu geteilten Touren, verschlüsselt auf dem Handy. Ausgegeben werden sie nur dem, der die Tour geteilt hat.
// Und die Ablage für Standorte, ebenfalls in DB: je Person nur der letzte Punkt, verschlüsselt auf dem Handy, 48 Stunden lang.
// Sie kommen aus der App oder von OwnTracks (/o/Tour/Geheimnis/Ende), einer App, die auch mit gesperrtem Handy sendet.
// Beendet der Absender das Teilen, sind Antworten und Standorte der Tour sofort weg. Nur ihre Kennung bleibt 365 Tage, damit niemand mehr etwas zu ihr ablegt.
const SEITEN = ["https://hansi478.github.io"];
const DIENSTE = /^([\w-]+\.)*push\.apple\.com$|^fcm\.googleapis\.com$|^([\w-]+\.)+services\.mozilla\.com$|^([\w-]+\.)+notify\.windows\.com$/;
const zaehler = new Map();

// Höchstens so viele Anfragen je Minute von einem Anschluss
function zuOft(wer, hoechstens = 120) {
  const minute = Math.floor(Date.now() / 60000), z = zaehler.get(wer);
  if (zaehler.size > 5000) zaehler.clear();
  if (!z || z.minute !== minute) { zaehler.set(wer, { minute, n: 1 }); return false; }
  return ++z.n > hoechstens;
}

// m: { an: Adresse des Geräts, von: Ausweis des Absenders, was: verschlüsselter Inhalt, ttl, thema }
async function weiter(m) {
  let u, inhalt;
  try {
    u = new URL(m.an);
    inhalt = Uint8Array.from(atob(m.was.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  } catch (e) { return 400; }
  if (u.protocol !== "https:" || u.port || u.username || !DIENSTE.test(u.hostname)) return 400;
  if (!/^vapid t=[\w-]+\.[\w-]+\.[\w-]+, k=[\w-]+$/.test(m.von) || inhalt.length < 90 || inhalt.length > 4096) return 400;
  const kopf = { Authorization: m.von, TTL: String(Math.min(2419200, Math.max(0, Math.round(+m.ttl) || 0))), Urgency: "high", "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream" };
  if (/^[\w-]{1,32}$/.test(m.thema || "")) kopf.Topic = m.thema;
  try { return (await fetch(u.href, { method: "POST", headers: kopf, body: inhalt, redirect: "manual" })).status; }
  catch (e) { return 502; }
}

// ---- Ablage. t: Tour, p: Person, d: verschlüsselte Antwort, z: Zeit der letzten Antwort zu dieser Tour
const TAGE = 365, KENN = /^[\w-]{22}$/, GEHEIM = /^[\w-]{22,43}$/, INHALT = /^[\w-]{40,4000}$/, HOECHSTENS = 60;
const kurz = async t => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))))).replace(/\+/g, "-").replace(/\//g, "_").slice(0, 22);
const grenze = () => Date.now() - TAGE * 864e5;
const aufraeumen = db => db.prepare("DELETE FROM antworten WHERE z < ?").bind(grenze()).run();
async function mitTabelle(db, tun) {
  try { return await tun(); } catch (e) {
    if (!/no such table/i.test(String(e))) throw e;
    await db.batch([db.prepare("CREATE TABLE IF NOT EXISTS antworten (t TEXT NOT NULL, p TEXT NOT NULL, d TEXT NOT NULL, z INTEGER NOT NULL, PRIMARY KEY (t, p)) WITHOUT ROWID"), db.prepare("CREATE INDEX IF NOT EXISTS antworten_z ON antworten (z)"),
      db.prepare("CREATE TABLE IF NOT EXISTS orte (t TEXT NOT NULL, q TEXT NOT NULL, d TEXT NOT NULL, z INTEGER NOT NULL, s INTEGER NOT NULL, PRIMARY KEY (t, q)) WITHOUT ROWID"), db.prepare("CREATE TABLE IF NOT EXISTS lauf (k TEXT PRIMARY KEY, z INTEGER NOT NULL) WITHOUT ROWID"),
      db.prepare("CREATE TABLE IF NOT EXISTS ende (t TEXT PRIMARY KEY, z INTEGER NOT NULL) WITHOUT ROWID")]);
    return await tun();
  }
}
async function ablage(db, m) {
  if (m.a === "lies") {
    if (!Array.isArray(m.T) || !m.T.length || m.T.length > 40 || !m.T.every(t => typeof t === "string" && KENN.test(t))) return null;
    const in_ = m.T.map(() => "?").join(","), leer = () => Object.fromEntries(m.T.map(t => [t, []])), L = leer(), O = leer(), alt = Date.now() - ORTZEIT;
    const [, orte, antworten] = await db.batch([db.prepare(`DELETE FROM orte WHERE z < ? AND s < ? AND t IN (${in_})`).bind(alt, alt, ...m.T), db.prepare(`SELECT t, q, d FROM orte WHERE d <> '' AND z >= ? AND t IN (${in_})`).bind(alt, ...m.T), db.prepare(`SELECT t, p, d FROM antworten WHERE z >= ? AND t IN (${in_})`).bind(grenze(), ...m.T)]);
    for (const { t, p, d } of antworten.results) L[t].push({ p, d });
    for (const { t, q, d } of orte.results) O[t].push({ q, d });
    return { L, O, h: STUNDEN };
  }
  // Nur wer das Geheimnis des Absenders kennt, löscht alles zu einer Tour
  if (m.a === "ende") {
    if (typeof m.o !== "string" || !GEHEIM.test(m.o)) return null;
    const t = await kurz("t" + await kurz("mk" + m.o)); // alles oder nichts, in einem Zug
    await db.batch([db.prepare("DELETE FROM antworten WHERE t = ?").bind(t), db.prepare("DELETE FROM orte WHERE t = ?").bind(t), db.prepare("INSERT INTO ende (t, z) VALUES (?, ?) ON CONFLICT (t) DO UPDATE SET z = excluded.z").bind(t, Date.now())]); return { gut: 1 };
  }
  if (m.a === "ort" || m.a === "ortweg") return standort(db, m);
  if (typeof m.t !== "string" || !KENN.test(m.t) || typeof m.w !== "string" || !GEHEIM.test(m.w)) return null;
  const p = await kurz("p" + m.t + m.w); // jeder kann nur seine eigene Antwort ändern
  if (m.a === "loesch") { await db.prepare("DELETE FROM antworten WHERE t = ? AND p = ?").bind(m.t, p).run(); return { gut: 1, p }; }
  if (m.a !== "setz" || typeof m.d !== "string" || !INHALT.test(m.d)) return null;
  if (await zuEnde(db, m.t)) return { weg: 1 };
  const jetzt = Date.now(), { results } = await db.prepare("SELECT p FROM antworten WHERE t = ?").bind(m.t).all();
  if (results.length >= HOECHSTENS && !results.some(x => x.p === p)) return { voll: 1 };
  await db.batch([db.prepare("INSERT INTO antworten (t, p, d, z) VALUES (?, ?, ?, ?) ON CONFLICT (t, p) DO UPDATE SET d = excluded.d, z = excluded.z").bind(m.t, p, m.d, jetzt), db.prepare("UPDATE antworten SET z = ? WHERE t = ? AND z < ?").bind(jetzt, m.t, jetzt - 864e5)]);
  await aufraeumen(db); return { gut: 1, p };
}

// ---- Standorte. q: Person, entsteht aus ihrem Geheimnis s, d: nur ihr letzter Punkt, z: wann er kam, s: dieses Ende hat die Person selbst vorgezogen
// d beginnt mit a, wenn der Punkt aus der App kommt, und mit o, wenn er von OwnTracks kommt
const TAG = 864e5, ORTZEIT = 2 * TAG, STUNDEN = 24, SENDEZEIT = (STUNDEN + .25) * 36e5, AUS = [{ _type: "cmd", action: "setConfiguration", configuration: { _type: "configuration", monitoring: -1 } }];
const person = (t, s) => kurz("q" + t + s), zuEnde = (db, t) => db.prepare("SELECT z FROM ende WHERE t = ?").bind(t).first();
// Die Bremse: Standorte verbrauchen am Tag höchstens etwa die Hälfte dessen, was Cloudflare kostenlos schreiben lässt (100.000 Zeilen je Konto).
// Danach pausieren nur sie bis Mitternacht UTC, Antworten und Touren gehen weiter. Gezählt wird nur jeder 20. Punkt, dann aber mit 20, das spart selbst Zeilen
const PUNKTE_JE_TAG = 45000, SCHRITT = 20;
async function lege(db, t, q, d) {
  const jetzt = Date.now(), tag = "punkte" + Math.floor(jetzt / TAG), [ich, heute] = (await db.batch([db.prepare("SELECT substr(d, 1, 1) von, z FROM orte WHERE t = ? AND q = ?").bind(t, q), db.prepare("SELECT z FROM lauf WHERE k = ?").bind(tag)])).map(r => r.results[0]);
  // OwnTracks schickt manchmal mehrere Punkte dicht hintereinander. Dann zählt höchstens einer je Minute
  if (ich && ich.von === "o" && d[0] === "o" && jetzt - ich.z < 50000) return { gut: 1, q };
  if (heute && heute.z >= PUNKTE_JE_TAG) return { pause: 1 };
  if (!ich && (await db.prepare("SELECT COUNT(*) n FROM orte WHERE t = ?").bind(t).first()).n >= HOECHSTENS) return { voll: 1 };
  if (Math.random() * SCHRITT < 1) await db.prepare("INSERT INTO lauf (k, z) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET z = z + excluded.z").bind(tag, SCHRITT).run();
  await db.prepare("INSERT INTO orte (t, q, d, z, s) VALUES (?, ?, ?, ?, 0) ON CONFLICT (t, q) DO UPDATE SET d = excluded.d, z = excluded.z").bind(t, q, d, Date.now()).run(); await putze(db); return { gut: 1, q };
}
// Auch wenn die Nacht einmal ausfällt: höchstens einmal in der Stunde alles weg, was älter als 48 Stunden ist
async function putze(db) {
  const j = Date.now(), r = await db.prepare("SELECT z FROM lauf WHERE k = 'stunde'").first(); if (r && r.z > j - 36e5) return;
  await db.batch([db.prepare("DELETE FROM orte WHERE z < ? AND s < ?").bind(j - ORTZEIT, j - ORTZEIT), db.prepare("DELETE FROM lauf WHERE k LIKE 'punkte%' AND k <> ?").bind("punkte" + Math.floor(j / TAG)), db.prepare("INSERT INTO lauf (k, z) VALUES ('stunde', ?) ON CONFLICT (k) DO UPDATE SET z = excluded.z").bind(j)]);
}
async function standort(db, m) {
  if (typeof m.t !== "string" || !KENN.test(m.t) || typeof m.s !== "string" || !KENN.test(m.s)) return null;
  const q = await person(m.t, m.s), e = Number.isSafeInteger(m.e) ? m.e : 0, aus = await zuEnde(db, m.t);
  if (m.a === "ortweg") {
    if (!aus && e > Date.now() && e <= Date.now() + SENDEZEIT) await db.prepare("INSERT INTO orte (t, q, d, z, s) VALUES (?, ?, '', ?, ?) ON CONFLICT (t, q) DO UPDATE SET d = '', z = excluded.z, s = excluded.s").bind(m.t, q, Date.now(), e).run();
    else await db.prepare("DELETE FROM orte WHERE t = ? AND q = ?").bind(m.t, q).run();
    return { gut: 1, q };
  }
  if (typeof m.d !== "string" || !/^[\w-]{40,600}$/.test(m.d)) return null;
  return aus ? { weg: 1 } : lege(db, m.t, q, "a" + m.d);
}
// OwnTracks kennt nur zwei Antworten: 200 heißt angekommen, 503 heißt später noch einmal. Ist die Zeit um, schaltet es sich mit AUS ab
async function ownTracks(db, t, s, ende, text) {
  const e = parseInt(ende, 36) * 1000, jetzt = Date.now(); if (!(e > jetzt) || e > jetzt + SENDEZEIT) return AUS;
  const q = await person(t, s), [tour, ich] = await db.batch([db.prepare("SELECT z FROM ende WHERE t = ?").bind(t), db.prepare("SELECT s FROM orte WHERE t = ? AND q = ?").bind(t, q)]);
  if (tour.results.length || ich.results.some(r => Math.abs(r.s - e) < 1000)) return AUS;
  let m = null; try { m = text.length < 6000 ? JSON.parse(text) : null; } catch (x) {}
  // Nur Verschlüsseltes wird gespeichert
  if (m && m._type === "encrypted" && typeof m.data === "string" && /^[A-Za-z0-9+/]{60,4000}={0,2}$/.test(m.data)) await lege(db, t, q, "o" + m.data);
  return [];
}
// Jede Nacht geht, was älter als 48 Stunden ist. Die Erinnerung, dass jemand sein Senden schon beendet hat, bleibt bis zu diesem Ende
const orteAufraeumen = db => db.batch([db.prepare("DELETE FROM orte WHERE s < ? AND (d = '' OR z < ?)").bind(Date.now(), Date.now() - ORTZEIT), db.prepare("UPDATE orte SET d = '' WHERE d <> '' AND z < ?").bind(Date.now() - ORTZEIT), db.prepare("DELETE FROM ende WHERE z < ?").bind(grenze()), db.prepare("INSERT INTO lauf (k, z) VALUES ('nacht', ?) ON CONFLICT (k) DO UPDATE SET z = excluded.z").bind(Date.now())]);

// ---- Touren. v kennt nur der Absender, daraus entsteht die Kennung i. Neue Touren sind je Anschluss und Tag begrenzt, Änderungen nicht
const TOUREN_JE_TAG = 5, TOUR_MAX = 1000000;
async function mitTouren(db, tun) {
  try { return await tun(); } catch (e) {
    if (!/no such table/i.test(String(e))) throw e;
    await db.batch([db.prepare("CREATE TABLE IF NOT EXISTS touren (i TEXT PRIMARY KEY, d TEXT NOT NULL, z INTEGER NOT NULL)"), db.prepare("CREATE INDEX IF NOT EXISTS touren_z ON touren (z)"), db.prepare("CREATE TABLE IF NOT EXISTS tage (tag INTEGER NOT NULL, k TEXT NOT NULL, n INTEGER NOT NULL, s TEXT, PRIMARY KEY (tag, k)) WITHOUT ROWID"),
      db.prepare("CREATE TABLE IF NOT EXISTS vorschlag (t TEXT NOT NULL, p TEXT NOT NULL, d TEXT NOT NULL, z INTEGER NOT NULL, PRIMARY KEY (t, p))"), db.prepare("CREATE INDEX IF NOT EXISTS vorschlag_z ON vorschlag (z)")]);
    return await tun();
  }
}
// Gezählt wird mit einem Zufallswert, der nur heute gilt. Danach lässt sich nicht mehr sagen, zu welchem Anschluss eine Zahl gehörte
async function heute(db, ip) {
  const tag = Math.floor(Date.now() / 864e5), neu = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))));
  await db.batch([db.prepare("DELETE FROM tage WHERE tag < ?").bind(tag), db.prepare("INSERT OR IGNORE INTO tage (tag, k, n, s) VALUES (?, '', 0, ?)").bind(tag, neu)]);
  const { s } = await db.prepare("SELECT s FROM tage WHERE tag = ? AND k = ''").bind(tag).first(), wer = ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip, k = await kurz(s + wer);
  const z = await db.prepare("SELECT n FROM tage WHERE tag = ? AND k = ?").bind(tag, k).first();
  return { tag, k, n: z ? z.n : 0 };
}
const tourenAufraeumen = db => db.batch([db.prepare("DELETE FROM touren WHERE z < ?").bind(grenze()), db.prepare("DELETE FROM vorschlag WHERE z < ?").bind(grenze()), db.prepare("DELETE FROM tage WHERE tag < ?").bind(Math.floor(Date.now() / 864e5))]);
async function touren(db, m, ip) {
  const bis = z => z + TAGE * 864e5;
  if (m.a === "trest") return { rest: Math.max(0, TOUREN_JE_TAG - (await heute(db, ip)).n) };
  if (m.a === "thol") {
    if (typeof m.i !== "string" || !KENN.test(m.i)) return null;
    const o = await db.prepare("SELECT d, z FROM touren WHERE i = ? AND z >= ?").bind(m.i, grenze()).first();
    return o ? { d: o.d, bis: bis(o.z) } : { weg: 1 };
  }
  if (typeof m.v !== "string" || !GEHEIM.test(m.v)) return null;
  const i = await kurz("v" + m.v);
  if (m.a === "tweg") { await db.prepare("DELETE FROM touren WHERE i = ?").bind(i).run(); return { gut: 1 }; }
  if (m.a !== "tsetz" || typeof m.d !== "string" || m.d.length < 40 || !/^[\w-]+$/.test(m.d)) return null;
  if (m.d.length > TOUR_MAX) return { gross: 1 };
  const z = Date.now(), da = (await db.prepare("UPDATE touren SET d = ?, z = ? WHERE i = ?").bind(m.d, z, i).run()).meta.changes;
  if (da) return { gut: 1, i, bis: bis(z) };
  const h = await heute(db, ip); if (h.n >= TOUREN_JE_TAG) return { voll: 1 };
  await db.batch([db.prepare("INSERT INTO touren (i, d, z) VALUES (?, ?, ?)").bind(i, m.d, z), db.prepare("INSERT INTO tage (tag, k, n) VALUES (?, ?, 1) ON CONFLICT (tag, k) DO UPDATE SET n = n + 1").bind(h.tag, h.k)]);
  await tourenAufraeumen(db); return { gut: 1, i, bis: bis(z), rest: TOUREN_JE_TAG - 1 - h.n };
}

// ---- Vorschläge zu geteilten Touren. t: Tour, p: Person, d: verschlüsselter Vorschlag oder nur der Verweis auf ihre Dropbox. Jeder neue ersetzt den alten
const VOR_MAX = 300000, VOR_JE_TAG = 100, vonSender = async o => kurz("t" + await kurz("mk" + o));
async function vorschlag(db, m, ip) {
  // Lesen und erledigen kann nur, wer das Geheimnis des Absenders der Tour kennt. ab: schon geholt bis zu dieser Zeit
  if (m.a === "vlies") {
    if (!Array.isArray(m.O) || !m.O.length || m.O.length > 40 || !m.O.every(x => x && typeof x.o === "string" && GEHEIM.test(x.o) && Number.isSafeInteger(x.ab))) return null;
    const R = await db.batch(await Promise.all(m.O.map(async x => db.prepare("SELECT p, d, z FROM vorschlag WHERE t = ? AND z > ? AND z >= ? ORDER BY z LIMIT 30").bind(await vonSender(x.o), x.ab, grenze()))));
    return { V: R.map(r => r.results) };
  }
  if (m.a === "vweg" && typeof m.o === "string") {
    if (!GEHEIM.test(m.o) || typeof m.p !== "string" || !KENN.test(m.p) || !Number.isSafeInteger(m.z)) return null;
    await db.prepare("DELETE FROM vorschlag WHERE t = ? AND p = ? AND z <= ?").bind(await vonSender(m.o), m.p, m.z).run(); return { gut: 1 };
  }
  if (typeof m.t !== "string" || !KENN.test(m.t) || typeof m.w !== "string" || !GEHEIM.test(m.w)) return null;
  const p = await kurz("p" + m.t + m.w);
  if (m.a === "vweg") { await db.prepare("DELETE FROM vorschlag WHERE t = ? AND p = ?").bind(m.t, p).run(); return { gut: 1 }; }
  if (m.a !== "vsetz" || typeof m.d !== "string" || m.d.length < 40 || !/^[\w-]+$/.test(m.d)) return null;
  if (m.d.length > VOR_MAX) return { gross: 1 };
  const h = await heute(db, ip), k = "v" + h.k, n = await db.prepare("SELECT n FROM tage WHERE tag = ? AND k = ?").bind(h.tag, k).first(); if (n && n.n >= VOR_JE_TAG) return { voll: 1 };
  const da = (await db.prepare("SELECT p FROM vorschlag WHERE t = ?").bind(m.t).all()).results; if (da.length >= 30 && !da.some(x => x.p === p)) return { voll: 1 };
  await db.batch([db.prepare("INSERT INTO vorschlag (t, p, d, z) VALUES (?, ?, ?, ?) ON CONFLICT (t, p) DO UPDATE SET d = excluded.d, z = excluded.z").bind(m.t, p, m.d, Date.now()), db.prepare("INSERT INTO tage (tag, k, n) VALUES (?, ?, 1) ON CONFLICT (tag, k) DO UPDATE SET n = n + 1").bind(h.tag, k)]);
  return { gut: 1 };
}

export default {
  // Einmal am Tag aufräumen, dafür gibt es bei Cloudflare einen Cron-Trigger
  async scheduled(e, env) {
    if (env.DB) await mitTabelle(env.DB, async () => { await aufraeumen(env.DB); await orteAufraeumen(env.DB); });
    if (env.TOUREN) await mitTouren(env.TOUREN, () => tourenAufraeumen(env.TOUREN));
  },
  async fetch(anfrage, env = {}) {
    const seite = anfrage.headers.get("Origin") || "", erlaubt = SEITEN.includes(seite);
    const antwort = (code, o) => new Response(JSON.stringify(o), { status: code, headers: {
      "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", Vary: "Origin",
      ...(erlaubt ? { "Access-Control-Allow-Origin": seite } : {}) } });
    if (anfrage.method === "GET") {
      let nacht = null; if (env.DB) try { nacht = (await env.DB.prepare("SELECT z FROM lauf WHERE k = 'nacht'").first() || {}).z || null; } catch (e) {}
      return antwort(200, { vermittler: "GPX-Finish", version: 8, ablage: !!env.DB, touren: !!env.TOUREN, aufgeraeumt: nacht && new Date(nacht).toISOString() });
    }
    if (anfrage.method !== "POST") return antwort(405, { fehler: "Nur GET und POST" });
    const own = new URL(anfrage.url).pathname.match(/^\/o\/([\w-]{22})\/([\w-]{22})\/([0-9a-z]{6,7})$/);
    if (own) {
      if (!env.DB || zuOft("o" + (anfrage.headers.get("CF-Connecting-IP") || ""), 300)) return antwort(503, []);
      try { const text = await anfrage.text(); return antwort(200, await mitTabelle(env.DB, () => ownTracks(env.DB, own[1], own[2], own[3], text))); } catch (e) { return antwort(503, []); }
    }
    if (!erlaubt) return antwort(403, { fehler: "Nur für GPX-Finish" });
    if (zuOft(anfrage.headers.get("CF-Connecting-IP") || "")) return antwort(429, { fehler: "Zu viele Anfragen" });
    if (+anfrage.headers.get("Content-Length") > TOUR_MAX + 1000) return antwort(413, { fehler: "Zu groß" });
    let L, m;
    try { const t = await anfrage.text(); m = t.length <= 65536 || t.length <= TOUR_MAX + 1000 && /^\{"a":"[tv]setz"/.test(t) ? JSON.parse(t) : null; } catch (e) {}
    if (m && typeof m === "object" && typeof m.a === "string") {
      const v = m.a[0] === "v", t = v || m.a[0] === "t", db = t ? env.TOUREN : env.DB, ip = anfrage.headers.get("CF-Connecting-IP") || "";
      if (!db) return antwort(503, { fehler: "Keine Ablage" });
      try {
        if (m.a === "vsetz" && env.DB && typeof m.t === "string" && await mitTabelle(env.DB, () => zuEnde(env.DB, m.t))) return antwort(200, { weg: 1 });
        // Ende des Teilens: erst die Vorschläge, dann der Rest. Geht etwas schief, versucht es die App noch einmal
        if (m.a === "ende" && env.TOUREN && typeof m.o === "string" && GEHEIM.test(m.o)) await mitTouren(env.TOUREN, async () => env.TOUREN.prepare("DELETE FROM vorschlag WHERE t = ?").bind(await vonSender(m.o)).run());
        const o = await (t ? mitTouren(db, () => (v ? vorschlag : touren)(db, m, ip)) : mitTabelle(db, () => ablage(db, m))); return o ? antwort(200, o) : antwort(400, { fehler: "Unvollständig" });
      }
      catch (e) { return antwort(503, { fehler: "Ablage nicht erreichbar" }); }
    }
    L = m && m.L;
    if (!Array.isArray(L) || !L.length || L.length > 20) return antwort(400, { fehler: "Unvollständig" });
    return antwort(200, { codes: await Promise.all(L.map(m => m && typeof m.was === "string" && typeof m.von === "string" ? weiter(m) : 400)) });
  }
};
