/* SEA AI — shared server helpers: AI proxy + live web search (no API keys) */
"use strict";
const https = require("https");

/* Pipe an HTTPS request's response straight into a Node res (streaming). */
function pipeHttps(targetUrl, reqHeaders, payload, res) {
  const u = new URL(targetUrl);
  const options = {
    hostname: u.hostname,
    path: u.pathname + u.search,
    method: payload ? "POST" : "GET",
    headers: Object.assign({ "User-Agent": "SEA-AI/1.0" }, reqHeaders),
  };
  return new Promise((resolve, reject) => {
    const up = https.request(options, (ur) => {
      res.writeHead(ur.statusCode || 502, {
        "Content-Type": ur.headers["content-type"] || "application/octet-stream",
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      });
      ur.pipe(res);
      ur.on("end", resolve);
      ur.on("error", reject);
    });
    up.on("error", reject);
    // browser closed connection
    res.on("close", () => { try { up.destroy(); } catch (_) {} });
    if (payload) up.write(payload);
    up.end();
  });
}

/* GET json helper */
function getJson(url, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = https.request(
      { hostname: u.hostname, path: u.pathname + u.search, method: "GET", headers: { "User-Agent": "SEA-AI/1.0" }, timeout: timeoutMs },
      (res) => {
        let data = "";
        res.on("data", (c) => { data += c; });
        res.on("end", () => {
          try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
        });
      }
    );
    req.on("timeout", () => { req.destroy(new Error("timeout")); });
    req.on("error", reject);
    req.end();
  });
}

/* Live web search: DDG + Wikipedia + Google News (all key-less). */
async function searchWeb(query) {
  const sources = [];
  const q = String(query || "").trim().slice(0, 300);
  if (!q) return sources;

  // 1) DuckDuckGo Instant Answer
  try {
    const j = await getJson(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`);
    if (j.AbstractText) {
      sources.push({ title: j.Heading || q, url: j.AbstractURL || "https://duckduckgo.com/?q=" + encodeURIComponent(q), snippet: j.AbstractText });
    }
    (j.RelatedTopics || []).slice(0, 4).forEach((t) => {
      if (t.Text && t.FirstURL) sources.push({ title: t.Text.split(" - ")[0].slice(0, 70), url: t.FirstURL, snippet: t.Text });
    });
    if (j.Answer) sources.push({ title: "Direct answer", url: "https://duckduckgo.com/?q=" + encodeURIComponent(q), snippet: String(j.Answer) });
  } catch (_) {}

  // 2) Wikipedia summary
  try {
    const slug = q.replace(/[^a-zA-Z0-9 ]/g, "").split(" ").slice(0, 4).join(" ").replace(/ /g, "_");
    const j = await getJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`);
    if (j.extract) {
      sources.push({ title: j.title || "Wikipedia", url: (j.content_urls && j.content_urls.desktop && j.content_urls.desktop.page) || "https://wikipedia.org", snippet: j.extract });
    }
  } catch (_) {}

  // 3) Google News RSS (news-ish queries only)
  if (/(news|latest|today|update|202[4-9]|price|rate|weather|election|war|match|score)/i.test(q)) {
    try {
      const feed = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;
      const j = await getJson(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed)}&count=5`);
      if (j.status === "ok") {
        (j.items || []).forEach((it) =>
          sources.push({
            title: String(it.title || "").slice(0, 90),
            url: it.link,
            snippet: String(it.description || "").replace(/<[^>]+>/g, "").slice(0, 240),
          })
        );
      }
    } catch (_) {}
  }

  return sources.slice(0, 7);
}

module.exports = { pipeHttps, getJson, searchWeb };
