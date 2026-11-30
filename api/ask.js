/* Vercel serverless: AI chat proxy (SSE streaming) — SEA AI */
const { pipeHttps } = require("../../lib/ai");

module.exports = async (req, res) => {
  if (req.method !== "OPTIONS") {
    if (req.method !== "POST") { res.status(405).json({ error: "POST only" }); return; }
  }
  if (req.method === "OPTIONS") { res.status(204).end(); return; }

  try {
    // Vercel parses JSON body into req.body when content-type is application/json
    const payload = Buffer.from(typeof req.body === "string" ? req.body : JSON.stringify(req.body || {}), "utf8");
    await pipeHttps(
      "https://text.pollinations.ai/openai",
      { "Content-Type": "application/json", "Content-Length": payload.length },
      payload,
      res
    );
  } catch (e) {
    if (!res.headersSent) res.status(502).json({ error: String(e.message || e) });
    else try { res.end(); } catch (_) {}
  }
};
