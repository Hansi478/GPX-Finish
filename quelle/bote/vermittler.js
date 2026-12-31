// Vermittler für GPX-Finish: reicht Meldungen an den Push-Dienst des Empfängers weiter,
// weil Apple, Google und Microsoft sie nicht direkt aus einer Web-App annehmen.
// Die Meldungen kommen verschlüsselt an. Der Vermittler kann sie nicht lesen und speichert sie nicht.
// Dazu die Ablage für „Wer fährt mit?“: eine D1-Datenbank mit dem Namen DB. Name und Antwort sind schon auf dem Handy verschlüsselt,
// der Schlüssel steckt nur in der geteilten Tour. 365 Tage nach der letzten Antwort wird alles zu einer Tour gelöscht.
// Und die Ablage für Touren, die jemand ohne Dropbox teilt: eine zweite D1-Datenbank mit dem Namen TOUREN. Auch sie sind auf dem Handy verschlüsselt,
// der Schlüssel steckt im hinteren Teil des Links, der nie hier ankommt. Gelöscht wird 365 Tage nach der letzten Änderung.
const SEITEN = ["https://hansi478.github.io"];
const DIENSTE = /^([\w-]+\.)*push\.apple\.com$|^fcm\.googleapis\.com$|^([\w-]+\.)+services\.mozilla\.com$|^([\w-]+\.)+notify\.windows\.com$/;
const zaehler = new Map();

// Höchstens 60 Anfragen je Minute von einem Anschluss
function zuOft(wer) {
  const minute = Math.floor(Date.now() / 60000), z = zaehler.get(wer);
  if (zaehler.size > 5000) zaehler.clear();
  if (!z || z.minute !== minute) { zaehler.set(wer, { minute, n: 1 }); return false; }
  return ++z.n > 60;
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
const TAGE = 365, KENN = /^[\w-]{22}$/, GEHEIM = /^[\w-]{22,43}$/, INHALT = /^[\w-]{40,600}$/, HOECHSTENS = 60;
const kurz = async t => btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))))).replace(/\+/g, "-").replace(/\//g, "_").slice(0, 22);
const grenze = () => Date.now() - TAGE * 864e5;
const aufraeumen = db => db.prepare("DELETE FROM antworten WHERE z < ?").bind(grenze()).run();
async function mitTabelle(db, tun) {
  try { return await tun(); } catch (e) {
    if (!/no such table/i.test(String(e))) throw e;
    await db.batch([db.prepare("CREATE TABLE IF NOT EXISTS antworten (t TEXT NOT NULL, p TEXT NOT NULL, d TEXT NOT NULL, z INTEGER NOT NULL, PRIMARY KEY (t, p)) WITHOUT ROWID"), db.prepare("CREATE INDEX IF NOT EXISTS antworten_z ON antworten (z)")]);
    return await tun();
  }
}
async function ablage(db, m) {
  if (m.a === "lies") {
    if (!Array.isArray(m.T) || !m.T.length || m.T.length > 40 || !m.T.every(t => typeof t === "string" && KENN.test(t))) return null;
    const { results } = await db.prepare(`SELECT t, p, d FROM antworten WHERE z >= ? AND t IN (${m.T.map(() => "?").join(",")})`).bind(grenze(), ...m.T).all(), L = Object.fromEntries(m.T.map(t => [t, []]));
    for (const { t, p, d } of results) L[t].push({ p, d });
    return { L };
  }
  // Nur wer das Geheimnis des Absenders kennt, löscht alles zu einer Tour
  if (m.a === "ende") {
    if (typeof m.o !== "string" || !GEHEIM.test(m.o)) return null;
    await db.prepare("DELETE FROM antworten WHERE t = ?").bind(await kurz("t" + await kurz("mk" + m.o))).run(); return { gut: 1 };
  }
  if (typeof m.t !== "string" || !KENN.test(m.t) || typeof m.w !== "string" || !GEHEIM.test(m.w)) return null;
  const p = await kurz("p" + m.t + m.w); // jeder kann nur seine eigene Antwort ändern
  if (m.a === "loesch") { await db.prepare("DELETE FROM antworten WHERE t = ? AND p = ?").bind(m.t, p).run(); return { gut: 1, p }; }
  if (m.a !== "setz" || typeof m.d !== "string" || !INHALT.test(m.d)) return null;
  const jetzt = Date.now(), { results } = await db.prepare("SELECT p FROM antworten WHERE t = ?").bind(m.t).all();
  if (results.length >= HOECHSTENS && !results.some(x => x.p === p)) return { voll: 1 };
  await db.batch([db.prepare("INSERT INTO antworten (t, p, d, z) VALUES (?, ?, ?, ?) ON CONFLICT (t, p) DO UPDATE SET d = excluded.d, z = excluded.z").bind(m.t, p, m.d, jetzt), db.prepare("UPDATE antworten SET z = ? WHERE t = ? AND z < ?").bind(jetzt, m.t, jetzt - 864e5)]);
  await aufraeumen(db); return { gut: 1, p };
}

// ---- Touren. v kennt nur der Absender, daraus entsteht die Kennung i. Neue Touren sind je Anschluss und Tag begrenzt, Änderungen nicht
const TOUREN_JE_TAG = 5, TOUR_MAX = 1000000;
async function mitTouren(db, tun) {
  try { return await tun(); } catch (e) {
    if (!/no such table/i.test(String(e))) throw e;
    await db.batch([db.prepare("CREATE TABLE IF NOT EXISTS touren (i TEXT PRIMARY KEY, d TEXT NOT NULL, z INTEGER NOT NULL)"), db.prepare("CREATE INDEX IF NOT EXISTS touren_z ON touren (z)"), db.prepare("CREATE TABLE IF NOT EXISTS tage (tag INTEGER NOT NULL, k TEXT NOT NULL, n INTEGER NOT NULL, s TEXT, PRIMARY KEY (tag, k)) WITHOUT ROWID")]);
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
const tourenAufraeumen = db => db.batch([db.prepare("DELETE FROM touren WHERE z < ?").bind(grenze()), db.prepare("DELETE FROM tage WHERE tag < ?").bind(Math.floor(Date.now() / 864e5))]);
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

export default {
  // Einmal am Tag aufräumen, dafür gibt es bei Cloudflare einen Cron-Trigger
  async scheduled(e, env) {
    if (env.DB) await mitTabelle(env.DB, () => aufraeumen(env.DB));
    if (env.TOUREN) await mitTouren(env.TOUREN, () => tourenAufraeumen(env.TOUREN));
  },
  async fetch(anfrage, env = {}) {
    const seite = anfrage.headers.get("Origin") || "", erlaubt = SEITEN.includes(seite);
    const antwort = (code, o) => new Response(JSON.stringify(o), { status: code, headers: {
      "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", Vary: "Origin",
      ...(erlaubt ? { "Access-Control-Allow-Origin": seite } : {}) } });
    if (anfrage.method === "GET") return antwort(200, { vermittler: "GPX-Finish", version: 3, ablage: !!env.DB, touren: !!env.TOUREN });
    if (anfrage.method !== "POST") return antwort(405, { fehler: "Nur GET und POST" });
    if (!erlaubt) return antwort(403, { fehler: "Nur für GPX-Finish" });
    if (zuOft(anfrage.headers.get("CF-Connecting-IP") || "")) return antwort(429, { fehler: "Zu viele Anfragen" });
    if (+anfrage.headers.get("Content-Length") > TOUR_MAX + 1000) return antwort(413, { fehler: "Zu groß" });
    let L, m;
    try { const t = await anfrage.text(); m = t.length <= 65536 || t.length <= TOUR_MAX + 1000 && t.startsWith('{"a":"tsetz"') ? JSON.parse(t) : null; } catch (e) {}
    if (m && typeof m === "object" && typeof m.a === "string") {
      const t = m.a[0] === "t", db = t ? env.TOUREN : env.DB;
      if (!db) return antwort(503, { fehler: "Keine Ablage" });
      try { const o = await (t ? mitTouren(db, () => touren(db, m, anfrage.headers.get("CF-Connecting-IP") || "")) : mitTabelle(db, () => ablage(db, m))); return o ? antwort(200, o) : antwort(400, { fehler: "Unvollständig" }); }
      catch (e) { return antwort(503, { fehler: "Ablage nicht erreichbar" }); }
    }
    L = m && m.L;
    if (!Array.isArray(L) || !L.length || L.length > 20) return antwort(400, { fehler: "Unvollständig" });
    return antwort(200, { codes: await Promise.all(L.map(m => m && typeof m.was === "string" && typeof m.von === "string" ? weiter(m) : 400)) });
  }
};
