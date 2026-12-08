/* Vercel serverless: TTS -> Azure Neural (Edge protocol, keyless) with Google fallback (SEA AI) */
const edgeTts = require("../lib/edge-tts");

let edgeDownUntil = 0; // edge fail -> skip for 60s (consistent voice per reply)

module.exports = async (req, res) => {
  if (req.method === "OPTIONS") { res.status(204).end(); return; }
  if (req.method !== "GET") { res.status(405).json({ error: "GET only" }); return; }
  try {
    const q = String((req.query && req.query.q) || "").slice(0, 200);
    if (!q) { res.status(400).json({ error: "q required" }); return; }

    // 1) Microsoft Azure Neural voice via Edge protocol (keyless) — fail -> 60s cooldown
    if (Date.now() >= edgeDownUntil) {
      try {
        const neural = await edgeTts.synth(q, { wantWords: true });
        if (neural && neural.audio && neural.audio.length > 400) {
          res.setHeader("Content-Type", "audio/mpeg");
          res.setHeader("Content-Length", neural.audio.length);
          res.setHeader("Cache-Control", "public, max-age=604800, s-maxage=604800");
          res.setHeader("X-TTS-Source", "edge");
          res.setHeader("X-TTS-Voice", edgeTts.DEFAULT_VOICE);
          if (neural.words && neural.words.length) {
            const compact = neural.words.map((w) => [w[0], Math.round(w[1] / 10000), Math.round(w[2] / 10000)]);
            res.setHeader("X-TTS-Words", Buffer.from(JSON.stringify(compact)).toString("base64"));
          }
          res.status(200).end(neural.audio);
          return;
        }
      } catch (ee) { edgeDownUntil = Date.now() + 60000; }
    }

    // 2) Google Translate fallback (always smooth mp3)
    const up = await fetch("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=" + encodeURIComponent(q), {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" }
    });
    if (!up.ok) { res.status(502).json({ error: "tts upstream " + up.status }); return; }
    const buf = Buffer.from(await up.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", buf.length);
    res.setHeader("Cache-Control", "public, max-age=604800, s-maxage=604800");
    res.setHeader("X-TTS-Source", "google");
    res.status(200).end(buf);
  } catch (e) {
    if (!res.headersSent) res.status(502).json({ error: String(e.message || e) });
    else try { res.end(); } catch (_) {}
  }
};
