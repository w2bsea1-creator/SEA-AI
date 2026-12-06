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


/* Fetch a webpage and extract readable text (for URL-chat). SSRF-guarded. */
function fetchPageText(rawUrl, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    let u;
    try { u = new URL(String(rawUrl || "").trim()); } catch (e) { reject(new Error("invalid url")); return; }
    if (u.protocol !== "http:" && u.protocol !== "https:") { reject(new Error("only http/https")); return; }
    const host = u.hostname.toLowerCase();
    if (host === "localhost" || host === "0.0.0.0" || host === "[::1]" ||
        /^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(host) || /^169\.254\./.test(host) ||
        host.endsWith(".local") || host.endsWith(".internal")) {
      reject(new Error("blocked host")); return;
    }
    const req = https.request({
      hostname: u.hostname,
      port: u.port || undefined,
      path: u.pathname + u.search,
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; SEA-AI/1.0; +https://seaai.vercel.app)",
        "Accept": "text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      timeout: timeoutMs,
    }, (res) => {
      // follow one redirect
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        fetchPageText(new URL(res.headers.location, u).href, timeoutMs).then(resolve, reject);
        return;
      }
      if (res.statusCode && res.statusCode >= 400) { res.resume(); reject(new Error("http " + res.statusCode)); return; }
      const ctype = String(res.headers["content-type"] || "");
      if (ctype && !/html|text|xml|json/i.test(ctype)) { res.resume(); reject(new Error("unsupported type")); return; }
      let data = "";
      let size = 0;
      res.on("data", (c) => {
        size += c.length;
        if (size > 600000) { res.destroy(); return; }
        data += c;
      });
      res.on("end", () => {
        try {
          let title = (data.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || u.hostname;
          title = String(title).replace(/\s+/g, " ").trim().slice(0, 120);
          let text = data
            .replace(/<script[\s\S]*?<\/script>/gi, " ")
            .replace(/<style[\s\S]*?<\/style>/gi, " ")
            .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
            .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
            .replace(/<!--[^]*?-->/g, " ")
            .replace(/<br\s*\/?>/gi, "\n")
            .replace(/<\/(p|div|h[1-6]|li|tr|section|article)>/gi, "\n")
            .replace(/<[^>]+>/g, " ")
            .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
            .replace(/[ \t]+/g, " ")
            .replace(/\n{3,}/g, "\n\n")
            .trim();
          resolve({ ok: true, title, text: text.slice(0, 24000), url: u.href, bytes: size });
        } catch (e) { reject(e); }
      });
      res.on("error", reject);
    });
    req.on("timeout", () => { req.destroy(new Error("timeout")); });
    req.on("error", reject);
    req.end();
  });
}

module.exports = { pipeHttps, getJson, searchWeb, fetchPageText };
