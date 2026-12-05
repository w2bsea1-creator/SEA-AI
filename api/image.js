/* Vercel serverless: image generation proxy — SEA AI */
const { pipeHttps } = require("../lib/ai");

module.exports = async (req, res) => {
  try {
    const prompt = (req.query && req.query.prompt) || "sea";
    const seed = (req.query && req.query.seed) || String(Math.floor(Math.random() * 999999));
    const neg = (req.query && req.query.neg) || "";
    const negQ = neg ? "&negative_prompt=" + encodeURIComponent(neg) : "";
    const target =
      "https://image.pollinations.ai/prompt/" + encodeURIComponent(prompt) +
      "?width=1024&height=1024&nologo=true&seed=" + encodeURIComponent(seed) + "&model=flux" + negQ;
    await pipeHttps(target, {}, null, res);
  } catch (e) {
    if (!res.headersSent) res.status(502).json({ error: String(e.message || e) });
    else try { res.end(); } catch (_) {}
  }
};
