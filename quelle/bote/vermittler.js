// Vermittler für GPX-Finish: reicht Meldungen an den Push-Dienst des Empfängers weiter,
// weil Apple, Google und Microsoft sie nicht direkt aus einer Web-App annehmen.
// Die Meldungen kommen verschlüsselt an. Der Vermittler kann sie nicht lesen und speichert nichts.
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

export default {
  async fetch(anfrage) {
    const seite = anfrage.headers.get("Origin") || "", erlaubt = SEITEN.includes(seite);
    const antwort = (code, o) => new Response(JSON.stringify(o), { status: code, headers: {
      "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", Vary: "Origin",
      ...(erlaubt ? { "Access-Control-Allow-Origin": seite } : {}) } });
    if (anfrage.method === "GET") return antwort(200, { vermittler: "GPX-Finish", version: 1 });
    if (anfrage.method !== "POST") return antwort(405, { fehler: "Nur GET und POST" });
    if (!erlaubt) return antwort(403, { fehler: "Nur für GPX-Finish" });
    if (zuOft(anfrage.headers.get("CF-Connecting-IP") || "")) return antwort(429, { fehler: "Zu viele Anfragen" });
    if (+anfrage.headers.get("Content-Length") > 65536) return antwort(413, { fehler: "Zu groß" });
    let L;
    try { const t = await anfrage.text(); L = t.length <= 65536 && JSON.parse(t).L; } catch (e) {}
    if (!Array.isArray(L) || !L.length || L.length > 20) return antwort(400, { fehler: "Unvollständig" });
    return antwort(200, { codes: await Promise.all(L.map(m => m && typeof m.was === "string" && typeof m.von === "string" ? weiter(m) : 400)) });
  }
};
