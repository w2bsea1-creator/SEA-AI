/* SEA AI — local/preview server: static files + same-origin /api proxy.
   Why: the preview iframe can't reach external AI APIs directly (CSP/geo),
   so the browser only talks to this server, and THIS server talks to the AI. */
"use strict";
const http = require("http");
const https = require("https");
const fs = require("fs");
const path = require("path");
const { pipeHttps, searchWeb, fetchPageText } = require("./lib/ai");
const edgeTts = require("./lib/edge-tts");
let edgeDownUntil = 0; // edge fail -> skip for 60s (consistent voice per reply)

const PORT = Number(process.env.PORT) || 8090;
const ROOT = __dirname;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".webmanifest": "application/manifest+json",
  ".webm": "video/webm",
  ".mp4": "video/mp4",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".map": "application/json",
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > 2 * 1024 * 1024) { reject(new Error("body too large")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function sendJson(res, code, obj) {
  const b = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-cache" });
  res.end(b);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch (_) { res.writeHead(400); res.end("Bad request"); return; }

  /* ---------- API: AI chat (SSE streaming proxy) ---------- */
  if (pathname === "/api/ask" && req.method === "POST") {
    try {
      const raw = await readBody(req);
      await pipeHttps(
        "https://text.pollinations.ai/openai",
        { "Content-Type": "application/json", "Content-Length": raw.length },
        raw,
        res
      );
    } catch (e) {
      if (!res.headersSent) sendJson(res, 502, { error: String(e.message || e) });
      else try { res.end(); } catch (_) {}
    }
    return;
  }

  /* ---------- API: live web search ---------- */
  if (pathname === "/api/search" && req.method === "GET") {
    try {
      const q = url.searchParams.get("q") || "";
      const sources = await searchWeb(q);
      sendJson(res, 200, { sources });
    } catch (e) {
      sendJson(res, 502, { error: String(e.message || e), sources: [] });
    }
    return;
  }

  /* ---------- API: webpage → text (URL chat) ---------- */
  if (pathname === "/api/fetch" && req.method === "GET") {
    try {
      const target = url.searchParams.get("url") || "";
      if (!target) { sendJson(res, 400, { error: "url required" }); return; }
      const page = await fetchPageText(target);
      sendJson(res, 200, page);
    } catch (e) {
      sendJson(res, 502, { error: String(e.message || e), ok: false });
    }
    return;
  }

  /* ---------- API: image generation proxy ---------- */
  if (pathname === "/api/image" && req.method === "GET") {
    try {
      const prompt = url.searchParams.get("prompt") || "sea";
      const seed = url.searchParams.get("seed") || String(Math.floor(Math.random() * 999999));
      const neg = url.searchParams.get("neg") || "";
      const negQ = neg ? `&negative_prompt=${encodeURIComponent(neg)}` : "";
      const target = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&nologo=true&seed=${encodeURIComponent(seed)}&model=flux${negQ}`;
      await pipeHttps(target, {}, null, res);
    } catch (e) {
      if (!res.headersSent) sendJson(res, 502, { error: String(e.message || e) });
      else try { res.end(); } catch (_) {}
    }
    return;
  }

  /* ---------- API: real AI video (optional POLLINATIONS_API_KEY) ---------- */
  if (pathname === "/api/video" && req.method === "GET") {
    const key = process.env.POLLINATIONS_API_KEY || process.env.POLLINATIONS_KEY || "";
    if (!key) {
      sendJson(res, 200, { fallback: true, reason: "no_key", message: "Set POLLINATIONS_API_KEY for real AI video" });
      return;
    }
    try {
      const prompt = url.searchParams.get("prompt") || "cinematic scene";
      const duration = Math.min(30, Math.max(2, parseInt(url.searchParams.get("duration") || "8", 10) || 8));
      const resolution = url.searchParams.get("resolution") || "720";
      const target = `https://gen.pollinations.ai/video/${encodeURIComponent(prompt)}?duration=${duration}&resolution=${resolution}p&key=${encodeURIComponent(key)}`;
      await pipeHttps(target, {}, null, res);
    } catch (e) {
      if (!res.headersSent) sendJson(res, 502, { error: String(e.message || e), fallback: true });
      else try { res.end(); } catch (_) {}
    }
    return;
  }

  /* ---------- health ---------- */
  if (pathname === "/api/health") { sendJson(res, 200, { ok: true, app: "SEA AI" }); return; }

  /* ---------- API: TTS -> Azure Neural (Edge, Stonic-quality) + Google fallback ---------- */
  if (pathname === "/api/tts" && req.method === "GET") {
    try {
      const q = (url.searchParams.get("q") || "").slice(0, 200);
      if (!q) { sendJson(res, 400, { error: "q required" }); return; }
      // 1) Microsoft Azure Neural voice via Edge protocol (keyless) — fail -> 60s cooldown
      if (Date.now() >= edgeDownUntil) {
        try {
          const neural = await edgeTts.synth(q, { wantWords: true });
          if (neural && neural.audio && neural.audio.length > 400) {
            const hdrs = { "Content-Type": "audio/mpeg", "Content-Length": neural.audio.length, "Cache-Control": "public, max-age=604800, s-maxage=604800", "X-TTS-Source": "edge", "X-TTS-Voice": edgeTts.DEFAULT_VOICE };
            if (neural.words && neural.words.length) {
              // karaoke timeline: [[word, offsetTicks(100ns), durTicks], ...] -> ms compact
              const compact = neural.words.map((w) => [w[0], Math.round(w[1] / 10000), Math.round(w[2] / 10000)]);
              hdrs["X-TTS-Words"] = Buffer.from(JSON.stringify(compact)).toString("base64");
            }
            res.writeHead(200, hdrs);
            res.end(neural.audio);
            return;
          }
        } catch (ee) { edgeDownUntil = Date.now() + 60000; }
      }
      // 2) Google Translate fallback (always smooth mp3)
      const up = await fetch("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=" + encodeURIComponent(q), {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36" }
      });
      if (!up.ok) { sendJson(res, 502, { error: "tts upstream " + up.status }); return; }
      const buf = Buffer.from(await up.arrayBuffer());
      res.writeHead(200, { "Content-Type": "audio/mpeg", "Content-Length": buf.length, "Cache-Control": "public, max-age=604800, s-maxage=604800", "X-TTS-Source": "google" });
      res.end(buf);
    } catch (e) { sendJson(res, 502, { error: String(e.message || e) }); }
    return;
  }

  /* ---------- static files ---------- */
  let filePath = path.normalize(path.join(ROOT, pathname === "/" ? "index.html" : pathname));
  // require exact ROOT or ROOT + separator (blocks sibling-dir traversal like /../SEA-AI-evil)
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403); res.end("Forbidden"); return;
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=300",
    });
    res.end(data);
  });
});

server.on("error", (err) => {
  if (err && err.code === "EADDRINUSE") {
    console.error(`Port ${PORT} already in use — stop the old server first, then retry.`);
    process.exit(1);
  }
  console.error("Server error:", err && err.message ? err.message : err);
  process.exit(1);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`🌊 SEA AI server → http://0.0.0.0:${PORT}`);
});
