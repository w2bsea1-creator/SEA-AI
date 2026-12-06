/* Vercel serverless: webpage → readable text (URL chat) — SEA AI */
const { fetchPageText } = require("../lib/ai");

module.exports = async (req, res) => {
  try {
    if (req.method === "OPTIONS") { res.status(204).end(); return; }
    if (req.method !== "GET") { res.status(405).json({ error: "GET only" }); return; }
    const target = (req.query && req.query.url) || "";
    if (!target) { res.status(400).json({ error: "url required" }); return; }
    const page = await fetchPageText(target);
    res.status(200).json(page);
  } catch (e) {
    res.status(502).json({ error: String(e.message || e), ok: false });
  }
};
