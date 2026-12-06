/* Vercel serverless: real AI video proxy — SEA AI */
const { pipeHttps } = require("../lib/ai");

module.exports = async (req, res) => {
  try {
    const key = process.env.POLLINATIONS_API_KEY || process.env.POLLINATIONS_KEY || "";
    if (!key) {
      res.status(200).json({ fallback: true, reason: "no_key" });
      return;
    }
    const q = req.query || {};
    const prompt = q.prompt || "cinematic scene";
    const duration = Math.min(30, Math.max(2, parseInt(q.duration || "8", 10) || 8));
    const resolution = q.resolution || "720";
    const target =
      "https://gen.pollinations.ai/video/" + encodeURIComponent(prompt) +
      "?duration=" + duration + "&resolution=" + resolution + "p&key=" + encodeURIComponent(key);
    await pipeHttps(target, {}, null, res);
  } catch (e) {
    if (!res.headersSent) res.status(502).json({ error: String(e.message || e), fallback: true });
    else try { res.end(); } catch (_) {}
  }
};
