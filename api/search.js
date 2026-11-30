/* Vercel serverless: live web search — SEA AI */
const { searchWeb } = require("../../lib/ai");

module.exports = async (req, res) => {
  try {
    const q = (req.query && req.query.q) || "";
    const sources = await searchWeb(q);
    res.status(200).json({ sources });
  } catch (e) {
    res.status(502).json({ error: String(e.message || e), sources: [] });
  }
};
