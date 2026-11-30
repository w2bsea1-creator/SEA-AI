/* ================= SEA AI — App Logic ================= */
(() => {
  "use strict";

  /* ---------- Elements ---------- */
  const $ = (s) => document.querySelector(s);
  const splash = $("#splash");
  const enterBtn = $("#enterBtn");
  const sidebar = $("#sidebar");
  const overlay = $("#overlay");
  const menuBtn = $("#menuBtn");
  const newChatBtn = $("#newChatBtn");
  const clearBtn = $("#clearBtn");
  const replayVoiceBtn = $("#replayVoiceBtn");
  const historyList = $("#historyList");
  const messagesEl = $("#messages");
  const emptyState = $("#emptyState");
  const chatEl = $("#chat");
  const input = $("#input");
  const sendBtn = $("#sendBtn");
  const swatches = document.querySelectorAll(".swatch");

  /* ---------- State ---------- */
  const LS_CHATS = "sea_ai_chats_v1";
  const LS_THEME = "sea_ai_theme_v1";
  let chats = [];            // [{id,title,messages:[{role,content}]}]
  let activeId = null;
  let streaming = false;
  let abortCtrl = null;
  let welcomed = false;

  const SYSTEM_PROMPT =
    "You are SEA AI, a helpful, friendly, highly capable AI assistant created by SEA. " +
    "You can answer ANY kind of question — general knowledge, science, coding, math, writing, " +
    "career advice, life advice, translations, creative tasks and more. " +
    "Be warm, human-like and conversational. Use clear formatting (markdown) for long answers. " +
    "When asked who you are, say you are SEA AI, made by SEA. " +
    "Sign off naturally only when it fits; never mention other AI models.";

  /* ---------- Utils ---------- */
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function save() {
    try {
      localStorage.setItem(LS_CHATS, JSON.stringify(chats));
      localStorage.setItem(LS_THEME, JSON.stringify({
        a1: getComputedStyle(document.documentElement).getPropertyValue("--a1").trim(),
        a2: getComputedStyle(document.documentElement).getPropertyValue("--a2").trim(),
      }));
    } catch (_) {}
  }

  function load() {
    try {
      chats = JSON.parse(localStorage.getItem(LS_CHATS)) || [];
      const th = JSON.parse(localStorage.getItem(LS_THEME) || "null");
      if (th && th.a1) setTheme(th.a1, th.a2, false);
    } catch (_) { chats = []; }
  }

  function setTheme(a1, a2, doSave = true) {
    const r = document.documentElement.style;
    r.setProperty("--a1", a1);
    r.setProperty("--a2", a2);
    swatches.forEach((s) => s.classList.toggle("active", s.dataset.a1 === a1));
    if (doSave) save();
  }

  function currentChat() {
    return chats.find((c) => c.id === activeId) || null;
  }

  function newChat(silent = false) {
    const c = { id: uid(), title: "New Chat", messages: [] };
    chats.unshift(c);
    activeId = c.id;
    renderHistory();
    renderMessages();
    save();
    if (!silent) { input.focus(); closeSidebar(); }
    return c;
  }

  /* ---------- Markdown-lite renderer ---------- */
  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function mdRender(src) {
    let t = escapeHtml(src);

    // code blocks ```lang ... ```
    t = t.replace(/```([\w+-]*)\n([\s\S]*?)```/g, (_, lang, code) =>
      `<pre><code data-lang="${lang || ""}">${code.replace(/\n$/, "")}</code></pre>`);
    // inline code
    t = t.replace(/`([^`\n]+)`/g, "<code>$1</code>");

    // headings
    t = t.replace(/^######\s+(.+)$/gm, "<h4>$1</h4>")
         .replace(/^#####\s+(.+)$/gm, "<h4>$1</h4>")
         .replace(/^####\s+(.+)$/gm, "<h4>$1</h4>")
         .replace(/^###\s+(.+)$/gm, "<h4>$1</h4>")
         .replace(/^##\s+(.+)$/gm, "<h3>$1</h3>")
         .replace(/^#\s+(.+)$/gm, "<h3>$1</h3>");

    // bold / italic / strike
    t = t.replace(/\*\*\*([^*\n]+)\*\*\*/g, "<strong><em>$1</em></strong>")
         .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
         .replace(/(^|[^*\w])\*([^*\n]+)\*/g, "$1<em>$2</em>")
         .replace(/~~([^~\n]+)~~/g, "<del>$1</del>");

    // links
    t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

    // unordered lists
    t = t.replace(/(?:^|\n)(?:[-*] .*(?:\n|$))+/, (block) => {
      const items = block.trim().split("\n").map((l) =>
        `<li>${l.replace(/^\s*[-*]\s+/, "")}</li>`).join("");
      return `\n<ul>${items}</ul>`;
    });
    // ordered lists
    t = t.replace(/(?:^|\n)(?:\d+\. .*(?:\n|$))+/, (block) => {
      const items = block.trim().split("\n").map((l) =>
        `<li>${l.replace(/^\s*\d+\.\s+/, "")}</li>`).join("");
      return `\n<ol>${items}</ol>`;
    });

    // blockquote
    t = t.replace(/(?:^|\n)(?:&gt; .*(?:\n|$))+/, (block) => {
      const inner = block.trim().replace(/^(?:&gt;\s?)+/gm, "");
      return `\n<blockquote>${inner}</blockquote>`;
    });

    // hr
    t = t.replace(/^\s*---\s*$/gm, "<hr>");

    // paragraphs & line breaks
    t = t.split(/\n{2,}/).map((p) => {
      const trimmed = p.trim();
      if (!trimmed) return "";
      if (/^<(h[34]|ul|ol|pre|blockquote|hr)/.test(trimmed)) return trimmed;
      return `<p>${trimmed.replace(/\n/g, "<br>")}</p>`;
    }).join("\n");

    return t;
  }

  /* ---------- Rendering ---------- */
  function renderHistory() {
    historyList.innerHTML = "";
    if (!chats.length) {
      historyList.innerHTML = '<div class="hist-empty">No chats yet</div>';
      return;
    }
    chats.forEach((c) => {
      const el = document.createElement("div");
      el.className = "hist-item" + (c.id === activeId ? " active" : "");
      el.innerHTML = `<span class="htxt">💬 ${escapeHtml(c.title)}</span>
        <button class="del" title="Delete" aria-label="Delete chat">✕</button>`;
      el.addEventListener("click", (e) => {
        if (e.target.classList.contains("del")) {
          chats = chats.filter((x) => x.id !== c.id);
          if (activeId === c.id) activeId = chats[0]?.id || null;
          if (!chats.length) newChat(true);
          renderHistory(); renderMessages(); save();
          return;
        }
        activeId = c.id;
        renderHistory(); renderMessages(); closeSidebar();
      });
      historyList.appendChild(el);
    });
  }

  function msgNode(m) {
    const wrap = document.createElement("div");
    wrap.className = `msg ${m.role === "user" ? "user" : "ai"}`;
    const avatar = m.role === "user" ? "You" : "S";
    const name = m.role === "user" ? "You" : "SEA AI";
    wrap.innerHTML = `
      <div class="avatar">${avatar}</div>
      <div class="msg-body">
        <div class="msg-role">${name}</div>
        <div class="bubble"></div>
        <div class="msg-actions">
          <button class="mini-btn copy">⧉ Copy</button>
          ${m.role !== "user" ? '<button class="mini-btn regen">↻ Regenerate</button>' : ""}
        </div>
      </div>`;
    const bubble = wrap.querySelector(".bubble");
    bubble.innerHTML = m.pending
      ? '<span class="typing"><i></i><i></i><i></i></span>'
      : mdRender(m.content);

    wrap.querySelector(".copy").addEventListener("click", async (e) => {
      try {
        await navigator.clipboard.writeText(m.content || "");
        e.target.textContent = "✓ Copied";
        setTimeout(() => (e.target.textContent = "⧉ Copy"), 1400);
      } catch (_) {}
    });
    const regen = wrap.querySelector(".regen");
    if (regen) regen.addEventListener("click", () => regenerate());
    return wrap;
  }

  function renderMessages() {
    messagesEl.innerHTML = "";
    const c = currentChat();
    const has = c && c.messages.length;
    emptyState.classList.toggle("hidden", !!has);
    if (!has) return;
    c.messages.forEach((m) => messagesEl.appendChild(msgNode(m)));
    scrollBottom();
  }

  function scrollBottom() {
    chatEl.scrollTop = chatEl.scrollHeight;
  }

  /* ---------- Voice: WELCOME TO SEA AI ---------- */
  function speakWelcome() {
    if (!("speechSynthesis" in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance("Welcome to SEA AI");
      u.rate = 0.95;
      u.pitch = 1.05;
      u.lang = "en-US";
      const voices = window.speechSynthesis.getVoices();
      const pref =
        voices.find((v) => /en[-_](US|GB)/i.test(v.lang) && /female|zira|samantha|google uk english female/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang) && /google/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang));
      if (pref) u.voice = pref;
      window.speechSynthesis.speak(u);
      welcomed = true;
      return true;
    } catch (_) { return false; }
  }

  // warm up voice list (Chrome needs this)
  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  }

  function enterApp(withVoice = true) {
    splash.classList.add("hide");
    splash.setAttribute("aria-hidden", "true");
    if (withVoice) speakWelcome();
    setTimeout(() => input.focus(), 400);
  }

  /* ---------- AI request (Pollinations — free, no key) ---------- */
  async function askAI(history) {
    abortCtrl = new AbortController();
    const body = {
      model: "openai",
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...history],
      stream: true,
      referrer: "sea-ai-app",
    };

    // Try streaming first
    try {
      const res = await fetch("https://text.pollinations.ai/openai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: abortCtrl.signal,
      });
      if (res.ok && res.body) {
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let buf = "", full = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const parts = buf.split("\n");
          buf = parts.pop();
          for (const line of parts) {
            const l = line.trim();
            if (!l.startsWith("data:")) continue;
            const data = l.slice(5).trim();
            if (data === "[DONE]") continue;
            try {
              const j = JSON.parse(data);
              const delta =
                j.choices?.[0]?.delta?.content ??
                j.choices?.[0]?.message?.content ?? "";
              if (delta) { full += delta; yieldCb(full); }
            } catch (_) {}
          }
        }
        if (full) return full;
      }
    } catch (e) {
      if (e.name === "AbortError") throw e;
    }

    // Fallback: non-streaming
    const res2 = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, stream: false }),
      signal: abortCtrl.signal,
    });
    if (!res2.ok) throw new Error("AI request failed (" + res2.status + ")");
    const j = await res2.json();
    const txt = j.choices?.[0]?.message?.content || "";
    yieldCb(txt);
    return txt;
  }

  let yieldCb = () => {};

  /* ---------- Send flow ---------- */
  async function sendMessage(presetText, reuseLastUser = false) {
    if (streaming) { // stop
      abortCtrl?.abort();
      return;
    }
    const text = (presetText ?? input.value).trim();

    if (!reuseLastUser) {
      if (!text) return;
      if (!chats.length || !currentChat()) newChat(true);
    }
    const c = currentChat();
    if (!c) return;

    if (!reuseLastUser) {
      if (!c.messages.length) {
        c.title = text.length > 34 ? text.slice(0, 34) + "…" : text;
        renderHistory();
      }
      c.messages.push({ role: "user", content: text });
    } else if (!c.messages.length || c.messages[c.messages.length - 1].role !== "user") {
      return;
    }
    const pending = { role: "assistant", content: "", pending: true };
    c.messages.push(pending);
    input.value = "";
    autoGrow();
    emptyState.classList.add("hidden");
    if (reuseLastUser) {
      // previous nodes already rendered; only append the pending assistant node
      const lastNode = messagesEl.lastElementChild;
      if (lastNode && lastNode.classList.contains("msg") &&
          lastNode.classList.contains("ai") &&
          lastNode.querySelector(".bubble")?.querySelector(".typing")) {
        lastNode.remove(); // remove stale typing node if any
      }
    } else {
      messagesEl.appendChild(msgNode(c.messages[c.messages.length - 2]));
    }
    messagesEl.appendChild(msgNode(pending));
    scrollBottom();
    save();

    streaming = true;
    sendBtn.classList.add("streaming");
    const bubble = messagesEl.lastElementChild.querySelector(".bubble");

    yieldCb = (full) => {
      pending.content = full;
      bubble.innerHTML = mdRender(full) + '<span class="typing"><i></i><i></i><i></i></span>';
      scrollBottom();
    };

    try {
      const history = c.messages
        .filter((m) => !m.pending)
        .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.content }));
      const answer = await askAI(history);
      pending.pending = false;
      pending.content = answer || "I couldn't generate a response. Please try again.";
    } catch (e) {
      if (e.name === "AbortError") {
        pending.pending = false;
        pending.content = pending.content || "⏹ Stopped.";
      } else {
        pending.pending = false;
        pending.content = "⚠️ Connection problem — please try again in a moment.";
        console.error(e);
      }
    } finally {
      streaming = false;
      abortCtrl = null;
      sendBtn.classList.remove("streaming");
      yieldCb = () => {};
      // re-render final state of last message
      const last = messagesEl.lastElementChild;
      if (last) {
        const b = last.querySelector(".bubble");
        if (b) b.innerHTML = mdRender(pending.content);
      }
      save();
      renderHistory();
      scrollBottom();
      input.focus();
    }
  }

  function regenerate() {
    if (streaming) return;
    const c = currentChat();
    if (!c) return;
    // drop last assistant message(s)
    while (c.messages.length && c.messages[c.messages.length - 1].role !== "user") {
      c.messages.pop();
    }
    if (!c.messages.length) return;
    renderMessages();
    sendMessage(null, true);
  }

  /* ---------- Sidebar (mobile) ---------- */
  function openSidebar() { sidebar.classList.add("open"); overlay.classList.add("show"); }
  function closeSidebar() { sidebar.classList.remove("open"); overlay.classList.remove("show"); }

  /* ---------- Auto-grow textarea ---------- */
  function autoGrow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 160) + "px";
  }

  /* ---------- Events ---------- */
  enterBtn.addEventListener("click", (e) => { e.stopPropagation(); enterApp(true); });
  splash.addEventListener("click", () => { if (!welcomed) { speakWelcome(); } enterApp(false); });

  // If user doesn't tap, auto-enter after 3.2s and speak anyway
  setTimeout(() => {
    if (!splash.classList.contains("hide")) enterApp(true);
  }, 3200);

  // First interaction anywhere also triggers voice (mobile autoplay safety)
  const firstTouch = () => {
    if (!welcomed) speakWelcome();
    window.removeEventListener("pointerdown", firstTouch);
  };
  window.addEventListener("pointerdown", firstTouch);

  menuBtn.addEventListener("click", openSidebar);
  overlay.addEventListener("click", closeSidebar);
  newChatBtn.addEventListener("click", () => newChat());
  clearBtn.addEventListener("click", () => {
    const c = currentChat();
    if (c) { c.messages = []; c.title = "New Chat"; }
    renderMessages(); renderHistory(); save();
  });
  replayVoiceBtn.addEventListener("click", speakWelcome);

  sendBtn.addEventListener("click", () => sendMessage());
  input.addEventListener("input", autoGrow);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  document.querySelectorAll(".chip").forEach((ch) =>
    ch.addEventListener("click", () => sendMessage(ch.textContent)));

  swatches.forEach((s) =>
    s.addEventListener("click", () => setTheme(s.dataset.a1, s.dataset.a2)));

  /* ---------- Init ---------- */
  load();
  if (!chats.length) newChat(true);
  else activeId = chats[0].id;
  renderHistory();
  renderMessages();
  // set default active swatch
  const curA1 = getComputedStyle(document.documentElement).getPropertyValue("--a1").trim();
  swatches.forEach((s) => s.classList.toggle("active", s.dataset.a1 === curA1));
})();
