/* Vercel serverless: TTS proxy — keyless Google Translate TTS -> audio/mpeg (SEA AI) */
module.exports = async (req, res) => {
  if (req.method === "OPTIONS") { res.status(204).end(); return; }
  if (req.method !== "GET") { res.status(405).json({ error: "GET only" }); return; }
  try {
    const q = String((req.query && req.query.q) || "").slice(0, 200);
    if (!q) { res.status(400).json({ error: "q required" }); return; }
    const up = await fetch("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=" + encodeURIComponent(q), {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" }
    });
    if (!up.ok) { res.status(502).json({ error: "tts upstream " + up.status }); return; }
    const buf = Buffer.from(await up.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", buf.length);
    res.setHeader("Cache-Control", "public, max-age=604800, s-maxage=604800");
    res.status(200).end(buf);
  } catch (e) {
    if (!res.headersSent) res.status(502).json({ error: String(e.message || e) });
    else try { res.end(); } catch (_) {}
  }
};
