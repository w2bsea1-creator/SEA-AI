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
  const micBtn = $("#micBtn");
  const modelSelect = $("#modelSelect");
  const ttsBtn = $("#ttsBtn");
  const exportBtn = $("#exportBtn");
  const exportMenu = $("#exportMenu");
  const imgViewer = $("#imgViewer");
  const toastEl = $("#toast");
  const webBtn = $("#webBtn");
  const callBtn = $("#callBtn");
  const personaSelect = $("#personaSelect");
  const dashBtn = $("#dashBtn");
  const promptsBtn = $("#promptsBtn");
  const cmdkBtn = $("#cmdkBtn");
  const codeBtn = $("#codeBtn");
  const dlBtn = $("#dlBtn");
  const dlTopBtn = $("#dlTopBtn");
  const cmdk = $("#cmdk");
  const cmdkInput = $("#cmdkInput");
  const cmdkList = $("#cmdkList");
  const dashModal = $("#dashModal");
  const statGrid = $("#statGrid");
  const weekChart = $("#weekChart");
  const promptModal = $("#promptModal");
  const promptInput = $("#promptInput");
  const promptSaveBtn = $("#promptSaveBtn");
  const promptList = $("#promptList");
  const promptEmpty = $("#promptEmpty");
  const codeModal = $("#codeModal");
  const codeLang = $("#codeLang");
  const codeEditor = $("#codeEditor");
  const codeRunBtn = $("#codeRunBtn");
  const codeOut = $("#codeOut");
  const codeFrame = $("#codeFrame");
  const callOverlay = $("#callOverlay");
  const callTimer = $("#callTimer");
  const callStatus = $("#callStatus");
  const callTranscript = $("#callTranscript");
  const callMuteBtn = $("#callMuteBtn");
  const callEndBtn = $("#callEndBtn");
  const callSpeakerBtn = $("#callSpeakerBtn");
  const attachBtn = $("#attachBtn");
  const fileInput = $("#fileInput");
  const attachBar = $("#attachBar");
  const attachName = $("#attachName");
  const attachMeta = $("#attachMeta");
  const attachRemove = $("#attachRemove");

  /* ---------- State ---------- */
  const LS_CHATS = "sea_ai_chats_v1";
  const LS_THEME = "sea_ai_theme_v1";
  const LS_MODEL = "sea_ai_model_v1";
  const LS_TTS = "sea_ai_tts_v1";
  const LS_WEB = "sea_ai_web_v1";
  const LS_PERSONA = "sea_ai_persona_v1";
  const LS_PROMPTS = "sea_ai_prompts_v1";
  const LS_STATS = "sea_ai_stats_v1";
  let chats = [];            // [{id,title,messages:[{role,content}]}]
  let activeId = null;
  let streaming = false;
  let abortCtrl = null;
  let welcomed = false;
  let ttsOn = false;
  let listening = false;
  let recognition = null;
  let webOn = false;
  let attachment = null;     // {name, kind, text}
  let callActive = false;
  let callMuted = false;
  let callSeconds = 0;
  let callTimerInt = null;
  let callAwaiting = false;
  let stats = { messages: 0, chats: 0, images: 0, words: 0, days: {} };

  const SYSTEM_PROMPT =
    "You are SEA AI, a helpful, friendly, highly capable AI assistant created by SEA. " +
    "You can answer ANY kind of question — general knowledge, science, coding, math, writing, " +
    "career advice, life advice, translations, creative tasks and more. " +
    "Be warm, human-like and conversational. Use clear formatting (markdown) for long answers. " +
    "When asked who you are, say you are SEA AI, made by SEA. " +
    "Sign off naturally only when it fits; never mention other AI models.";
  /* ---------- SECRET: "who is sea" / "sea kon hay" → instant intro (no API) ---------- */
  const SEA_INTRO_EN =
    "OOOO! SEA is a rare identity! SEA stands for SOFTWARE ENGINEER ABDULLAH. SEA is the OWNER and CREATOR of this platform. It was created by Abdullah Asghar, a passionate young software developer who builds websites, AI tools, and powerful software projects. Abdullah is the mastermind behind SEA! 🚀";
  const SEA_INTRO_RO =
    "OOOO! SEA aik rare identity hai! SEA ka full form hai SOFTWARE ENGINEER ABDULLAH. SEA is platform ka OWNER aur CREATOR hai. Isay Abdullah Asghar ne create kiya hai. Ye ek passionate young software developer hai jo websites, AI tools aur powerful software projects banata hai. SEA ka asli mastermind Abdullah hai! 🚀";
  function matchSeaIntro(raw) {
    const t = String(raw || "").toLowerCase().replace(/^\s*\/+/, "").replace(/[?!,;:"'()]+/g, " ").replace(/\s+/g, " ").trim();
    if (!t) return null;
    // Roman (spelling-tolerant): "sea kon hay" / "sea kaun hai" / "sea kon ho"
    if (/\bsea\s+(kon|kaun|koun|kun|con)\s+(hay|hai|ho|hau|h)\b/.test(t)) return SEA_INTRO_RO;
    // English: "who is sea" / "whos sea" / "who's sea" / "who are sea"
    if (/\bwho\s*(?:'s|s| is| are)?\s+sea\b/.test(t)) return SEA_INTRO_EN;
    return null;
  }

  const PERSONAS = {
    sea:      SYSTEM_PROMPT,
    teacher:  SYSTEM_PROMPT + " You are in TEACHER mode: explain step by step with simple analogies, examples and check understanding. Patient and encouraging.",
    coder:    SYSTEM_PROMPT + " You are in CODER mode: give production-quality code first, then a short explanation. Prefer best practices, add comments, mention edge cases.",
    friend:   SYSTEM_PROMPT + " You are in FRIEND mode: casual, warm, funny sometimes. Short conversational replies like a close friend chatting.",
    doctor:   SYSTEM_PROMPT + " You are in HEALTH GUIDE mode: give general wellness info clearly, always note you're not a substitute for a real doctor, suggest professional help for serious symptoms.",
    writer:   SYSTEM_PROMPT + " You are in WRITER mode: rich vocabulary, vivid imagery, craft beautiful prose/poetry. Offer multiple creative angles.",
    translator: SYSTEM_PROMPT + " You are in TRANSLATOR mode: translate accurately between English, Urdu, Roman Urdu and other languages. Preserve tone and nuance, add romanization when helpful.",
  };

  /* ---------- Utils ---------- */
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

  function save() {
    try {
      localStorage.setItem(LS_CHATS, JSON.stringify(chats));
      localStorage.setItem(LS_THEME, JSON.stringify({
        a1: getComputedStyle(document.documentElement).getPropertyValue("--a1").trim(),
        a2: getComputedStyle(document.documentElement).getPropertyValue("--a2").trim(),
      }));
      localStorage.setItem(LS_MODEL, modelSelect.value);
      localStorage.setItem(LS_TTS, ttsOn ? "1" : "0");
      localStorage.setItem(LS_WEB, webOn ? "1" : "0");
      localStorage.setItem(LS_PERSONA, personaSelect.value);
      localStorage.setItem(LS_STATS, JSON.stringify(stats));
    } catch (_) {}
  }

  function load() {
    try {
      chats = JSON.parse(localStorage.getItem(LS_CHATS)) || [];
      const th = JSON.parse(localStorage.getItem(LS_THEME) || "null");
      if (th && th.a1) setTheme(th.a1, th.a2, false);
      const m = localStorage.getItem(LS_MODEL);
      if (m && modelSelect.querySelector(`option[value="${m}"]`)) modelSelect.value = m;
      ttsOn = localStorage.getItem(LS_TTS) === "1";
      webOn = localStorage.getItem(LS_WEB) === "1";
      const p = localStorage.getItem(LS_PERSONA);
      if (p && PERSONAS[p]) personaSelect.value = p;
      try { stats = JSON.parse(localStorage.getItem(LS_STATS)) || stats; } catch (_) {}
      if (!stats.days) stats.days = {};
    } catch (_) { chats = []; }
  }

  /* ---------- Stats ---------- */
  function bumpStat(kind, words = 0) {
    const day = new Date().toISOString().slice(0, 10);
    stats.days[day] = (stats.days[day] || 0) + 1;
    stats.messages = (stats.messages || 0) + 1;
    stats.words = (stats.words || 0) + words;
    if (kind === "image") stats.images = (stats.images || 0) + 1;
    save();
  }

  /* ---------- Toast ---------- */
  let toastTimer = null;
  function toast(msg, kind = "") {
    toastEl.textContent = msg;
    toastEl.className = kind ? "show " + kind : "show";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toastEl.className = ""), 2600);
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
    stats.chats = (stats.chats || 0) + 1;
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
      el.innerHTML = `<span class="htxt"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> ${escapeHtml(c.title)}</span>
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

  function fmtTime(ts) {
    if (!ts) return "";
    try {
      return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (_) { return ""; }
  }

  function msgNode(m) {
    const wrap = document.createElement("div");
    wrap.className = `msg ${m.role === "user" ? "user" : "ai"}`;
    const avatar = m.role === "user" ? "You" : "S";
    const name = m.role === "user" ? "You" : "SEA AI";
    const time = fmtTime(m.ts);
    wrap.innerHTML = `
      <div class="avatar">${avatar}</div>
      <div class="msg-body">
        <div class="msg-role">${name}${time ? `<span class="msg-time">${time}</span>` : ""}</div>
        <div class="bubble"></div>
        <div class="msg-actions">
          <button class="mini-btn copy"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span class="lbl">Copy</span></button>
          ${m.role !== "user" ? '<button class="mini-btn regen"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg><span class="lbl">Regenerate</span></button>' : ""}
        </div>
      </div>`;
    const bubble = wrap.querySelector(".bubble");
    if (m.pending) {
      bubble.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    } else if (m.type === "image") {
      bubble.innerHTML = renderImageMsg(m);
      const im = bubble.querySelector("img");
      if (im) im.addEventListener("click", () => openViewer(im.src));
    } else {
      const shown = m.display || m.content;
      let html = mdRender(shown);
      if (m.file) {
        html = `<div class="src-row"><span class="src-chip" style="border-color:rgba(168,85,247,.45);background:rgba(168,85,247,.14);color:#d8b4fe">${escapeHtml(m.file)}</span></div>` + html;
      }
      if (m.sources && m.sources.length) {
        html += '<div class="src-row">' + m.sources.slice(0, 4).map((s) =>
          `<a class="src-chip" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> ${escapeHtml(s.title)}</a>`
        ).join("") + "</div>";
      }
      bubble.innerHTML = html;
    }

    wrap.querySelector(".copy").addEventListener("click", async (e) => {
      try {
        const txt = m.type === "image" ? (m.imageUrl || m.prompt || "") : (m.content || "");
        await navigator.clipboard.writeText(txt);
        const _lbl = e.currentTarget.querySelector(".lbl");
        if (_lbl) { _lbl.textContent = "Copied!"; setTimeout(() => (_lbl.textContent = "Copy"), 1400); }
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

  /* ---------- Image messages ---------- */
  function renderImageMsg(m) {
    if (m.imageLoading) {
      return `<div class="img-loading"><span class="spark"></span> Painting your imagination…</div>
        <div class="img-caption"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.6-1.4-.4-.4-.6-.9-.6-1.4 0-1.1.9-2 2-2h2.4A4.8 4.8 0 0 0 22 10.4C22 5.8 17.5 2 12 2z"/></svg> ${escapeHtml(m.prompt || "image")}</div>`;
    }
    if (m.imageError) {
      return `<div class="img-loading"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg> Image failed — try again with /imagine</div>
        <div class="img-caption"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.6-1.4-.4-.4-.6-.9-.6-1.4 0-1.1.9-2 2-2h2.4A4.8 4.8 0 0 0 22 10.4C22 5.8 17.5 2 12 2z"/></svg> ${escapeHtml(m.prompt || "image")}</div>`;
    }
    return `<div class="img-wrap"><img src="${escapeHtml(m.imageUrl)}" alt="${escapeHtml(m.prompt || "generated image")}" loading="lazy"></div>
      <div class="img-caption"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.6-1.4-.4-.4-.6-.9-.6-1.4 0-1.1.9-2 2-2h2.4A4.8 4.8 0 0 0 22 10.4C22 5.8 17.5 2 12 2z"/></svg> ${escapeHtml(m.prompt || "")} · <a href="${escapeHtml(m.imageUrl)}" target="_blank" rel="noopener">open full size</a></div>`;
  }

  function openViewer(src) {
    if (!imgViewer) return;
    imgViewer.querySelector("img").src = src;
    imgViewer.classList.add("show");
  }

  function buildImageUrl(prompt) {
    const seed = Math.floor(Math.random() * 999999);
    // same-origin proxy first (works in restricted previews); direct is the fallback in handleImagine
    return { proxy: `/api/image?prompt=${encodeURIComponent(prompt)}&seed=${seed}`, direct: `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&nologo=true&seed=${seed}&model=flux` };
  }

  async function handleImagine(prompt) {
    const c = currentChat();
    if (!c) return;
    const msg = {
      role: "assistant", type: "image", prompt, ts: Date.now(),
      imageUrl: "", imageLoading: true, imageError: false,
    };
    c.messages.push(msg);
    emptyState.classList.add("hidden");
    const node = msgNode(msg);
    messagesEl.appendChild(node);
    scrollBottom();
    bumpStat("image", 0);
    save();

    const urls = buildImageUrl(prompt);
    let triedDirect = false;
    // preload to know success/failure; proxy first, direct fallback
    const img = new Image();
    img.onload = () => {
      msg.imageLoading = false;
      msg.imageUrl = img.src;
      const b = node.querySelector(".bubble");
      if (b) {
        b.innerHTML = renderImageMsg(msg);
        b.querySelector("img")?.addEventListener("click", () => openViewer(img.src));
      }
      save();
      scrollBottom();
      speakIfOn("Here's the image you asked for.");
    };
    img.onerror = () => {
      if (!triedDirect) {
        triedDirect = true;
        img.src = urls.direct; // fall back to direct CDN
        return;
      }
      msg.imageLoading = false;
      msg.imageError = true;
      const b = node.querySelector(".bubble");
      if (b) b.innerHTML = renderImageMsg(msg);
      save();
      toast("Image generation failed — try again", "err");
    };
    img.src = urls.proxy;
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

  /* ---------- TTS: AI replies spoken aloud ---------- */
  function speakIfOn(text, onend) {
    if (!ttsOn || !("speechSynthesis" in window) || !text) { if (onend) setTimeout(onend, 60); return; }
    try {
      window.speechSynthesis.cancel();
      // strip markdown/code for natural speech
      const clean = text
        .replace(/```[\s\S]*?```/g, " code block omitted ")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/[#*_>~]/g, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 1200);
      const u = new SpeechSynthesisUtterance(clean);
      u.rate = 1.0;
      u.pitch = 1.05;
      const voices = window.speechSynthesis.getVoices();
      const pref =
        voices.find((v) => /en[-_](US|GB)/i.test(v.lang) && /female|zira|samantha/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang) && /google/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang));
      if (pref) u.voice = pref;
      if (onend) {
        let done = false;
        const fire = () => { if (!done) { done = true; onend(); } };
        u.onend = fire;
        u.onerror = fire;
        setTimeout(fire, Math.min(15000, Math.max(5000, clean.length * 65)));
      }
      window.speechSynthesis.speak(u);
    } catch (_) { if (onend) onend(); }
  }

  function setTts(on) {
    ttsOn = on;
    ttsBtn.classList.toggle("active-tts", on);
    ttsBtn.setAttribute("aria-pressed", String(on));
    ttsBtn.title = "AI voice: " + (on ? "ON" : "OFF");
    ttsBtn.querySelector(".ic-vol-on").style.display = on ? "block" : "none";
    ttsBtn.querySelector(".ic-vol-off").style.display = on ? "none" : "block";
    if (!on && "speechSynthesis" in window) window.speechSynthesis.cancel();
    save();
    toast(on ? "AI voice ON — replies will be spoken" : "AI voice OFF", on ? "ok" : "");
  }

  /* ---------- Voice input (mic → text) ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  function initRecognition() {
    if (!SR) {
      micBtn.disabled = true;
      micBtn.title = "Voice input not supported in this browser";
      return;
    }
    recognition = new SR();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    let baseText = "";

    recognition.onstart = () => {
      listening = true;
      micBtn.classList.add("listening");
      baseText = callActive ? "" : (input.value ? input.value.replace(/\s*$/, "") + " " : "");
      if (!callActive) toast("Listening… speak now", "ok");
    };
    recognition.onresult = (e) => {
      let interim = "", final = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) final += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (callActive) {
        const heard = (final || interim).trim();
        if (heard) callTranscript.textContent = heard;
        if (final.trim() && !callAwaiting && !streaming) {
          // user finished speaking → send to AI
          callAwaiting = true;
          callSetStatus("Thinking…");
          callOverlay.classList.remove("listening");
          callTranscript.textContent = final.trim();
          try { recognition.stop(); } catch (_) {}
          sendMessage(final.trim());
        }
        return;
      }
      input.value = (baseText + (final || interim)).trimStart();
      autoGrow();
    };
    recognition.onerror = (e) => {
      stopListeningUI();
      if (callActive) {
        if (e.error === "not-allowed") { toast("Mic permission denied", "err"); endCall(); }
        else if (e.error === "no-speech" && callActive && !callMuted && !callAwaiting) {
          // keep listening in call mode
          setTimeout(() => callListen(), 400);
        }
        return;
      }
      if (e.error === "not-allowed") toast("Mic permission denied", "err");
      else if (e.error !== "aborted" && e.error !== "no-speech") toast("Mic error: " + e.error, "err");
    };
    recognition.onend = () => {
      stopListeningUI();
      if (callActive) {
        // restart listening unless AI is thinking/speaking or muted
        if (!callMuted && !callAwaiting && !streaming) {
          callSetStatus("Listening…");
          callOverlay.classList.add("listening");
          setTimeout(() => callListen(), 350);
        }
        return;
      }
      // if we got text, focus input so user can edit/send
      if (input.value.trim()) input.focus();
    };
  }

  function stopListeningUI() {
    listening = false;
    micBtn.classList.remove("listening");
  }

  function toggleMic() {
    if (!recognition) { toast("Voice input not supported here", "err"); return; }
    if (listening) {
      try { recognition.stop(); } catch (_) {}
      stopListeningUI();
      return;
    }
    try {
      recognition.start();
    } catch (_) {
      // already started
    }
  }

  function enterApp(withVoice = true) {
    splash.classList.add("hide");
    splash.setAttribute("aria-hidden", "true");
    if (withVoice) speakWelcome();
    setTimeout(() => input.focus(), 400);
  }

  /* ================= LIVE WEB TOGGLE ================= */
  function setWeb(on) {
    webOn = on;
    webBtn.classList.toggle("active-tts", on);
    webBtn.setAttribute("aria-pressed", String(on));
    webBtn.title = "Live web search: " + (on ? "ON" : "OFF");
    save();
    toast(on ? "Live web search ON — fresh answers with sources" : "Live web search OFF", on ? "ok" : "");
  }

  /* ================= FILE ATTACHMENT ================= */
  function clearAttachment() {
    attachment = null;
    attachBar.classList.add("hidden");
    fileInput.value = "";
  }

  async function readFile(file) {
    const name = file.name;
    const ext = (name.split(".").pop() || "").toLowerCase();
    const kind = ["pdf", "docx", "doc"].includes(ext) ? ext : "text";

    if (kind === "text") {
      if (file.size > 300 * 1024) { toast("File too large (max 300KB for text)", "err"); return; }
      const text = await file.text();
      setAttachment(name, kind, text);
      return;
    }

    if (kind === "docx" || kind === "doc") {
      // DOCX is a zip — extract plain text from word/document.xml using browser APIs
      if (file.size > 2 * 1024 * 1024) { toast("DOCX too large (max 2MB)", "err"); return; }
      try {
        const buf = await file.arrayBuffer();
        const text = await extractDocxText(buf);
        if (!text.trim()) throw new Error("empty");
        setAttachment(name, kind, text);
      } catch (_) {
        toast("Couldn't read DOCX — try .txt or copy-paste", "err");
      }
      return;
    }

    if (kind === "pdf") {
      if (file.size > 5 * 1024 * 1024) { toast("PDF too large (max 5MB)", "err"); return; }
      try {
        const buf = await file.arrayBuffer();
        const text = await extractPdfText(buf);
        if (!text.trim()) throw new Error("empty");
        setAttachment(name, kind, text);
      } catch (_) {
        toast("Couldn't read PDF — try .txt instead", "err");
      }
    }
  }

  function setAttachment(name, kind, text) {
    attachment = { name, kind, text };
    attachName.textContent = name;
    attachMeta.textContent = `· ${Math.max(1, Math.round(text.length / 1000))}k chars`;
    attachBar.classList.remove("hidden");
    toast(`Attached: ${name}`, "ok");
  }

  async function extractDocxText(buf) {
    // Minimal DOCX reader: unzip in-memory via DecompressionStream (deflate-raw)
    const u8 = new Uint8Array(buf);
    const dv = new DataView(buf);
    // find central directory
    let eo = -1;
    for (let i = u8.length - 22; i >= Math.max(0, u8.length - 65557); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eo = i; break; }
    }
    if (eo < 0) throw new Error("not zip");
    const cdOff = dv.getUint32(eo + 16, true);
    const cdCnt = dv.getUint16(eo + 10, true);
    let p = cdOff;
    for (let i = 0; i < cdCnt; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      const method = dv.getUint16(p + 10, true);
      const csize = dv.getUint32(p + 20, true);
      const nameLen = dv.getUint16(p + 28, true);
      const extraLen = dv.getUint16(p + 30, true);
      const cmtLen = dv.getUint16(p + 32, true);
      const lho = dv.getUint32(p + 42, true);
      const fname = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nameLen));
      if (fname === "word/document.xml") {
        const lnLen = dv.getUint16(lho + 26, true);
        const leLen = dv.getUint16(lho + 28, true);
        const data = u8.subarray(lho + 30 + lnLen + leLen, lho + 30 + lnLen + leLen + csize);
        let xml;
        if (method === 0) xml = new TextDecoder().decode(data);
        else if (method === 8) {
          const ds = new DecompressionStream("deflate-raw");
          const stream = new Blob([data]).stream().pipeThrough(ds);
          xml = await new Response(stream).text();
        } else throw new Error("method");
        const text = xml
          .replace(/<w:tab[^>]*\/>/g, "\t")
          .replace(/<\/w:p>/g, "\n")
          .replace(/<[^>]+>/g, "")
          .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
          .replace(/&quot;/g, '"').replace(/&apos;/g, "'");
        return text;
      }
      p += 46 + nameLen + extraLen + cmtLen;
    }
    throw new Error("document.xml not found");
  }

  async function extractPdfText(buf) {
    // Minimal PDF text extractor: pull text from uncompressed/Flate streams
    const u8 = new Uint8Array(buf);
    const latin = new TextDecoder("latin1").decode(u8);
    let out = "";
    // grab stream objects
    const re = /stream\r?\n/g;
    let m;
    while ((m = re.exec(latin))) {
      const start = m.index + m[0].length;
      const end = latin.indexOf("endstream", start);
      if (end < 0) break;
      const raw = u8.subarray(start, end);
      let chunk = null;
      try {
        const ds = new DecompressionStream("deflate");
        const stream = new Blob([raw]).stream().pipeThrough(ds);
        chunk = await new Response(stream).text();
      } catch (_) {
        try { chunk = new TextDecoder("latin1").decode(raw); } catch (_) {}
      }
      if (chunk && /BT[\s\S]*ET/.test(chunk)) {
        // extract text show operators: (text) Tj  and  [(t)-(x)] TJ
        const tr = /\((?:\\.|[^\\()])*\)|T\*|TD|Td/g;
        let t;
        let line = "";
        while ((t = tr.exec(chunk))) {
          const s = t[0];
          if (s.startsWith("(")) {
            line += s.slice(1, -1)
              .replace(/\\n/g, "\n").replace(/\\r/g, "")
              .replace(/\\t/g, "\t").replace(/\\([()\\])/g, "$1");
          } else if (s === "T*" || s === "Td" || s === "TD") {
            out += line + "\n"; line = "";
          }
        }
        if (line) out += line + "\n";
      }
      re.lastIndex = end + 9;
    }
    if (!out.trim()) {
      // fallback: raw literal strings across whole file
      const lit = latin.match(/\(((?:\\.|[^\\()])*)\)/g);
      if (lit) out = lit.map((s) => s.slice(1, -1).replace(/\\([()\\])/g, "$1")).join(" ");
    }
    return out;
  }

  /* ================= VOICE CALL MODE ================= */
  function callSetStatus(s) { if (callStatus) callStatus.textContent = s; }

  function callStartTimer() {
    callSeconds = 0;
    clearInterval(callTimerInt);
    callTimerInt = setInterval(() => {
      callSeconds++;
      const mm = String(Math.floor(callSeconds / 60)).padStart(2, "0");
      const ss = String(callSeconds % 60).padStart(2, "0");
      callTimer.textContent = `${mm}:${ss}`;
    }, 1000);
  }

  function startCall() {
    if (!recognition) { toast("Voice input not supported — call mode unavailable", "err"); return; }
    callActive = true;
    callMuted = false;
    callOverlay.classList.remove("hidden");
    callOverlay.setAttribute("aria-hidden", "false");
    callOverlay.classList.add("listening");
    callTranscript.textContent = "";
    callTimer.textContent = "00:00";
    callStartTimer();
    callMuteBtn.classList.remove("muted");
    setTts(true);
    callSetStatus("Listening…");
    // small delay so overlay paints first
    setTimeout(() => callListen(), 600);
    toast("Call started — speak naturally", "ok");
  }

  function endCall() {
    callActive = false;
    clearInterval(callTimerInt);
    try { recognition && recognition.stop(); } catch (_) {}
    stopListeningUI();
    callOverlay.classList.add("hidden");
    callOverlay.setAttribute("aria-hidden", "true");
    callOverlay.classList.remove("listening");
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    toast(`Call ended · ${callTimer.textContent}`, "");
  }

  function callListen() {
    if (!callActive || callMuted || streaming || callAwaiting) return;
    try {
      recognition.start();
    } catch (_) {}
  }

  function callRestartListen() {
    if (!callActive) return;
    callAwaiting = false;
    callSetStatus("Listening…");
    callOverlay.classList.add("listening");
    setTimeout(() => callListen(), 350);
  }

  function callToggleMute() {
    if (!callActive) return;
    callMuted = !callMuted;
    callMuteBtn.classList.toggle("muted", callMuted);
    if (callMuted) {
      try { recognition && recognition.stop(); } catch (_) {}
      stopListeningUI();
      callSetStatus("Muted");
      callOverlay.classList.remove("listening");
    } else {
      callSetStatus("Listening…");
      callOverlay.classList.add("listening");
      callListen();
    }
  }

  /* ================= PROMPT LIBRARY ================= */
  function getPrompts() {
    try { return JSON.parse(localStorage.getItem(LS_PROMPTS)) || []; } catch (_) { return []; }
  }
  function setPrompts(list) {
    try { localStorage.setItem(LS_PROMPTS, JSON.stringify(list)); } catch (_) {}
  }
  function renderPrompts() {
    const list = getPrompts();
    promptList.innerHTML = "";
    promptEmpty.classList.toggle("hidden", list.length > 0);
    list.forEach((p, i) => {
      const el = document.createElement("div");
      el.className = "prompt-item";
      el.innerHTML = `<span class="p-txt" title="${escapeHtml(p)}">${escapeHtml(p)}</span>
        <button class="p-use">Use</button><button class="p-del" aria-label="Delete">✕</button>`;
      el.querySelector(".p-use").addEventListener("click", () => {
        input.value = p;
        autoGrow();
        closeModal(promptModal);
        input.focus();
        toast("Prompt inserted", "ok");
      });
      el.querySelector(".p-del").addEventListener("click", () => {
        const l = getPrompts(); l.splice(i, 1); setPrompts(l); renderPrompts();
      });
      promptList.appendChild(el);
    });
  }

  /* ================= DASHBOARD ================= */
  function renderDashboard() {
    const days = stats.days || {};
    const totalDays = Object.keys(days).length;
    const today = new Date().toISOString().slice(0, 10);
    const todayN = days[today] || 0;
    const cards = [
      { v: stats.messages || 0, l: "Messages" },
      { v: stats.chats || chats.length || 0, l: "Chats" },
      { v: stats.images || 0, l: "Images" },
      { v: Math.round((stats.words || 0) / 1000) + "k", l: "Words" },
      { v: todayN, l: "Today" },
      { v: totalDays, l: "Active days" },
    ];
    statGrid.innerHTML = cards.map((c) =>
      `<div class="stat-box"><div class="s-val">${c.v}</div><div class="s-lab">${c.l}</div></div>`
    ).join("");

    // last 7 days chart
    const labels = [];
    const vals = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      labels.push(d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2));
      vals.push(days[key] || 0);
    }
    const max = Math.max(1, ...vals);
    weekChart.innerHTML = vals.map((v, i) =>
      `<div class="bar" style="height:${Math.max(6, Math.round((v / max) * 88))}px" title="${v} messages">
        ${v ? `<span>${v}</span>` : ""}<i>${labels[i]}</i>
      </div>`
    ).join("");
  }

  /* ================= CODE CANVAS ================= */
  const CODE_SAMPLES = {
    js: `// Write JS and hit Run — console.log appears below
const colors = ["cyan", "violet", "pink"];
colors.forEach((c, i) => console.log(\`Wave \${i + 1}: \${c}\`));
console.log("POWERED BY SEA");`,
    python: `# Python in the browser (via Pyodide when available)
names = ["sea", "wave", "ai"]
for i, n in enumerate(names):
    print(f"{i+1}. {n.title()}")
print("POWERED BY SEA")`,
    html: `<!DOCTYPE html>
<html>
<head><style>
  body { font-family: sans-serif; display:grid; place-items:center; height:100vh;
         background: linear-gradient(135deg, #05060f, #101833); margin:0; }
  h1 { background: linear-gradient(90deg,#22d3ee,#a855f7,#ec4899);
       -webkit-background-clip:text; color:transparent; font-size:2.2rem; }
</style></head>
<body><div style="text-align:center"><h1>SEA AI</h1>
<p style="color:#93a0c2">POWERED BY SEA</p></div></body>
</html>`,
  };

  async function runCode() {
    const lang = codeLang.value;
    const src = codeEditor.value;
    codeFrame.classList.add("hidden");
    codeOut.classList.remove("hidden");

    if (lang === "js") {
      const logs = [];
      const fakeConsole = {
        log: (...a) => logs.push(a.map(fmtArg).join(" ")),
        error: (...a) => logs.push("error: " + a.map(fmtArg).join(" ")),
        warn: (...a) => logs.push("warn: " + a.map(fmtArg).join(" ")),
        info: (...a) => logs.push(a.map(fmtArg).join(" ")),
      };
      try {
        const fn = new Function("console", `"use strict";\n${src}`);
        const ret = fn(fakeConsole);
        if (ret && typeof ret.then === "function") {
          logs.push("…(async)");
          ret.then((v) => { if (v !== undefined) logs.push("→ " + fmtArg(v)); flush(); }).catch((e) => { logs.push("error: " + e.message); flush(); });
        } else if (ret !== undefined) logs.push("→ " + fmtArg(ret));
      } catch (e) {
        logs.push("error: " + e.message);
      }
      flush();
      function flush() { codeOut.innerHTML = escapeHtml(logs.join("\n") || "(no output)"); }
      return;
    }

    if (lang === "html") {
      codeOut.classList.add("hidden");
      codeFrame.classList.remove("hidden");
      codeFrame.srcdoc = src;
      return;
    }

    if (lang === "python") {
      codeOut.textContent = "Loading Python runtime (first run downloads ~10MB)…";
      try {
        if (!window.loadPyodide) {
          await loadScript("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
        }
        if (!window.__py) window.__py = await window.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" });
        const out = [];
        window.__py.setStdout({ batched: (s) => out.push(s) });
        window.__py.setStderr({ batched: (s) => out.push(s) });
        await window.__py.runPythonAsync(src);
        codeOut.textContent = out.join("\n") || "(no output)";
      } catch (e) {
        codeOut.innerHTML = '<span class="err">❌ ' + escapeHtml(e.message || String(e)) + "</span>";
      }
    }
  }

  function fmtArg(a) {
    if (typeof a === "string") return a;
    try { return JSON.stringify(a, null, 0); } catch (_) { return String(a); }
  }

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = () => rej(new Error("load failed: " + src));
      document.head.appendChild(s);
    });
  }

  /* ================= COMMAND PALETTE (Ctrl+K) ================= */
  let cmdkItems = [];
  let cmdkSel = 0;

  function buildCmdkItems(filter = "") {
    const f = filter.toLowerCase().trim();
    const actions = [
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>', label: "New chat", hint: "Ctrl+Shift+N", run: () => newChat() },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>', label: webOn ? "Turn OFF live web search" : "Turn ON live web search", hint: "Ctrl+Shift+W", run: () => setWeb(!webOn) },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>', label: ttsOn ? "Turn OFF AI voice" : "Turn ON AI voice", hint: "Ctrl+Shift+V", run: () => setTts(!ttsOn) },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>', label: "Start voice call", hint: "", run: () => startCall() },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 14l4-4 4 4 5-6"/></svg>', label: "Open usage dashboard", hint: "", run: () => { renderDashboard(); openModal(dashModal); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>', label: "Open prompt library", hint: "", run: () => { renderPrompts(); openModal(promptModal); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/></svg>', label: "Open code canvas", hint: "", run: () => openModal(codeModal) },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>', label: "Download SEA AI app", hint: "", run: () => { location.href = "download.html"; } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>', label: "Generate image (/imagine …)", hint: "", run: () => { input.value = "/imagine "; input.focus(); autoGrow(); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>', label: "Clear current chat", hint: "", run: () => clearBtn.click() },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>', label: "Export chat as Markdown", hint: "", run: () => exportChat("md") },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>', label: "Export chat as Text", hint: "", run: () => exportChat("txt") },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1"/><path d="M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1"/></svg>', label: "Export chat as JSON", hint: "", run: () => exportChat("json") },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>', label: "Replay welcome voice", hint: "", run: () => speakWelcome() },
      ...Object.keys(PERSONAS).map((k) => ({
        ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8c3-4 6 4 10 0s7-4 10 0"/><path d="M2 14c3-4 6 4 10 0s7-4 10 0"/><path d="M2 20c3-4 6 4 10 0s7-4 10 0" opacity=".55"/></svg>',
        label: "Persona: " + (personaSelect.querySelector(`option[value="${k}"]`)?.textContent || k),
        hint: "persona",
        run: () => { personaSelect.value = k; save(); toast("Persona → " + personaSelect.options[personaSelect.selectedIndex].text, "ok"); },
      })),
      ...modelSelect.querySelectorAll("option").length ? Array.from(modelSelect.querySelectorAll("option")).map((o) => ({
        ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08A2.5 2.5 0 0 1 4 13.5a2.5 2.5 0 0 1 .96-4.86A2.5 2.5 0 0 1 7 4.5 2.5 2.5 0 0 1 9.5 2z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08A2.5 2.5 0 0 0 20 13.5a2.5 2.5 0 0 0-.96-4.86A2.5 2.5 0 0 0 17 4.5 2.5 2.5 0 0 0 14.5 2z"/></svg>', label: "Model: " + o.text, hint: "model",
        run: () => { modelSelect.value = o.value; save(); toast("Model → " + o.text, "ok"); },
      })) : [],
      ...chats.map((c) => ({ ico: '<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>', label: c.title, hint: "chat", run: () => { activeId = c.id; renderHistory(); renderMessages(); } })),
    ];
    cmdkItems = f ? actions.filter((a) => a.label.toLowerCase().includes(f)) : actions;
    cmdkSel = 0;
    renderCmdk();
  }

  function renderCmdk() {
    if (!cmdkItems.length) { cmdkList.innerHTML = '<div class="cmdk-empty">No matches</div>'; return; }
    cmdkList.innerHTML = cmdkItems.map((a, i) =>
      `<div class="cmdk-item ${i === cmdkSel ? "sel" : ""}" data-i="${i}">
        <span class="k-ico">${a.ico}</span><span class="k-label">${escapeHtml(a.label)}</span>
        ${a.hint ? `<span class="k-hint">${escapeHtml(a.hint)}</span>` : ""}
      </div>`
    ).join("");
    cmdkList.querySelectorAll(".cmdk-item").forEach((el) => {
      el.addEventListener("click", () => runCmdk(+el.dataset.i));
      el.addEventListener("mouseenter", () => { cmdkSel = +el.dataset.i; renderCmdk(); });
    });
    const sel = cmdkList.querySelector(".sel");
    if (sel) sel.scrollIntoView({ block: "nearest" });
  }

  function runCmdk(i) {
    const a = cmdkItems[i];
    closeModal(cmdk);
    if (a) a.run();
  }

  function openCmdk() {
    openModal(cmdk);
    cmdkInput.value = "";
    buildCmdkItems("");
    setTimeout(() => cmdkInput.focus(), 80);
  }

  /* ================= MODAL HELPERS ================= */
  function openModal(el) { el.classList.add("show"); el.setAttribute("aria-hidden", "false"); }
  function closeModal(el) { el.classList.remove("show"); el.setAttribute("aria-hidden", "true"); }

  document.querySelectorAll("[data-close]").forEach((b) =>
    b.addEventListener("click", () => closeModal($("#" + b.dataset.close))));

  // click backdrop closes
  document.querySelectorAll(".modal").forEach((m) =>
    m.addEventListener("click", (e) => { if (e.target === m) closeModal(m); }));

  /* ================= KEYBOARD SHORTCUTS ================= */
  document.addEventListener("keydown", (e) => {
    const inField = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "");
    // Ctrl/Cmd + K → command palette
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      cmdk.classList.contains("show") ? closeModal(cmdk) : openCmdk();
      return;
    }
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "n") { e.preventDefault(); newChat(); return; }
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "w") { e.preventDefault(); setWeb(!webOn); return; }
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "v") { e.preventDefault(); setTts(!ttsOn); return; }

    if (cmdk.classList.contains("show")) {
      if (e.key === "ArrowDown") { e.preventDefault(); cmdkSel = Math.min(cmdkSel + 1, cmdkItems.length - 1); renderCmdk(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); cmdkSel = Math.max(cmdkSel - 1, 0); renderCmdk(); }
      else if (e.key === "Enter") { e.preventDefault(); runCmdk(cmdkSel); }
      return;
    }

    // Esc closes everything
    if (e.key === "Escape") {
      if (callActive) { endCall(); return; }
      document.querySelectorAll(".modal.show").forEach(closeModal);
      imgViewer?.classList.remove("show");
      exportMenu.classList.remove("show");
      closeSidebar();
      return;
    }

    // ? opens command palette when not typing
    if (e.key === "?" && !inField && !e.ctrlKey && !e.metaKey) { e.preventDefault(); openCmdk(); }
  });

  cmdkInput.addEventListener("input", () => buildCmdkItems(cmdkInput.value));

  /* ---------- LIVE WEB SEARCH (via same-origin proxy, direct fallback) ---------- */
  async function webSearch(query) {
    const q = query.trim();

    // Preferred: same-origin proxy (works even when iframe CSP blocks external fetch)
    try {
      const r = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (r.ok) {
        const j = await r.json();
        if (Array.isArray(j.sources)) return j.sources.slice(0, 7);
      }
    } catch (_) {}

    // Fallback: direct CORS-friendly APIs
    const sources = [];
    try {
      const r = await fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(q)}&format=json&no_html=1&skip_disambig=1`);
      const j = await r.json();
      if (j.AbstractText) {
        sources.push({ title: j.Heading || q, url: j.AbstractURL || "https://duckduckgo.com/?q=" + encodeURIComponent(q), snippet: j.AbstractText });
      }
      (j.RelatedTopics || []).slice(0, 4).forEach((t) => {
        if (t.Text && t.FirstURL) sources.push({ title: t.Text.split(" - ")[0].slice(0, 70), url: t.FirstURL, snippet: t.Text });
      });
      if (j.Answer) sources.push({ title: "Direct answer", url: "https://duckduckgo.com/?q=" + encodeURIComponent(q), snippet: String(j.Answer) });
    } catch (_) {}

    try {
      const r = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q.replace(/[^a-zA-Z0-9 ]/g, "").split(" ").slice(0, 4).join(" "))}`);
      if (r.ok) {
        const j = await r.json();
        if (j.extract) sources.push({ title: j.title || "Wikipedia", url: j.content_urls?.desktop?.page || "https://wikipedia.org", snippet: j.extract });
      }
    } catch (_) {}

    return sources.slice(0, 7);
  }

  function buildWebContext(sources) {
    if (!sources.length) return "";
    return "\n\n--- LIVE WEB RESULTS (today) ---\n" + sources.map((s, i) =>
      `[${i + 1}] ${s.title}\n${s.snippet}\nURL: ${s.url}`
    ).join("\n\n") + "\n---\nUse these results when relevant. Cite sources inline as [title](url). If results are off-topic, ignore them and answer normally.";
  }

  /* ---------- AI request (same-origin proxy → direct fallback) ---------- */
  // Pollinations Classic API returns 503 when at capacity ("Retry after 10s")
  // → wait 10s and retry once before giving up on this endpoint.
  async function fetchWithRetry(url, opts, onWait) {
    let res = await fetch(url, opts);
    if (res.status === 503 || res.status === 429) {
      try { res.body && res.body.cancel(); } catch (_) {}
      if (onWait) { try { onWait(); } catch (_) {} }
      await new Promise((r) => setTimeout(r, 10000));
      if (opts.signal && opts.signal.aborted) {
        const e = new Error("Aborted"); e.name = "AbortError"; throw e;
      }
      res = await fetch(url, opts);
    }
    return res;
  }

  async function askAI(history, webSources) {
    abortCtrl = new AbortController();
    let sys = PERSONAS[personaSelect.value] || SYSTEM_PROMPT;
    if (webSources && webSources.length) sys += buildWebContext(webSources);
    const body = {
      model: modelSelect.value || "openai-fast",
      messages: [{ role: "system", content: sys }, ...history],
      stream: true,
      referrer: "sea-ai-app",
    };

    // Endpoints: same-origin proxy first (preview/Vercel), then direct (plain static hosts)
    const endpoints = ["/api/ask", "https://text.pollinations.ai/openai"];
    let lastErr = null;

    for (const endpoint of endpoints) {
      // ---- streaming attempt ----
      try {
        const res = await fetchWithRetry(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: abortCtrl.signal,
        }, () => { try { yieldCb("", "⏳ Rate limited — retrying in 10s…"); } catch (_) {} });
        if (res.ok && res.body) {
          const reader = res.body.getReader();
          const dec = new TextDecoder();
          let buf = "", full = "", think = "";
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
                const dj = j.choices?.[0]?.delta || {};
                const delta =
                  dj.content ??
                  j.choices?.[0]?.message?.content ?? "";
                if (dj.reasoning) think += dj.reasoning;
                if (delta) full += delta;
                if (delta || think) yieldCb(full, think);
              } catch (_) {}
            }
          }
          if (full) return full;
        } else if (res.status === 404) {
          lastErr = new Error("proxy missing (404)");
          continue; // endpoint doesn't exist → try next
        } else if (!res.ok) {
          lastErr = new Error("AI request failed (" + res.status + ")");
          // rate limits (402/429) etc. — still try next endpoint
          continue;
        }
      } catch (e) {
        if (e.name === "AbortError") throw e;
        lastErr = e;
        continue; // network/CSP block → try next endpoint
      }

      // ---- non-streaming fallback for this endpoint ----
      try {
        const res2 = await fetchWithRetry(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...body, stream: false }),
          signal: abortCtrl.signal,
        }, () => { try { yieldCb("", "⏳ Rate limited — retrying in 10s…"); } catch (_) {} });
        if (res2.ok) {
          const j = await res2.json();
          const txt = j.choices?.[0]?.message?.content || "";
          if (txt) { yieldCb(txt); return txt; }
        } else {
          lastErr = new Error("AI request failed (" + res2.status + ")");
        }
      } catch (e) {
        if (e.name === "AbortError") throw e;
        lastErr = e;
      }
    }

    throw lastErr || new Error("All AI endpoints failed");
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
      let userContent = text;
      if (attachment && attachment.text) {
        userContent = text + `\n\n--- ATTACHED FILE: ${attachment.name} ---\n` + attachment.text.slice(0, 12000);
      }
      c.messages.push({ role: "user", content: userContent, display: text, file: attachment ? attachment.name : null, ts: Date.now() });
      bumpStat("msg", text.split(/\s+/).length);
    } else if (!c.messages.length || c.messages[c.messages.length - 1].role !== "user") {
      return;
    }

    // /imagine → image generation (no LLM call) — works with optional emoji prefix
    const imagineMatch = !reuseLastUser && text.match(/(?:^|\s)\/imagine\s+([\s\S]+)/i);
    if (imagineMatch) {
      input.value = "";
      autoGrow();
      renderHistory();
      // render the user message we just pushed
      if (!reuseLastUser) {
        messagesEl.appendChild(msgNode(c.messages[c.messages.length - 1]));
        scrollBottom();
      }
      save();
      handleImagine(imagineMatch[1].trim());
      clearAttachment();
      input.focus();
      return;
    }
    clearAttachment();
    const pending = { role: "assistant", content: "", pending: true, ts: Date.now() };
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
    let lastPaint = 0;

    yieldCb = (full, think) => {
      pending.content = full;
      // throttle: repaint at most every 90ms (fast streams stay smooth, not janky)
      const now = Date.now();
      if (now - lastPaint < 90) return;
      lastPaint = now;
      const thinkHtml = !full && think
        ? `<span class="think-bubble">${escapeHtml(think.slice(-260))}</span>`
        : "";
      bubble.innerHTML = thinkHtml + mdRender(full) + '<span class="typing"><i></i><i></i><i></i></span>';
      scrollBottom();
    };

    try {
      // SECRET: "who is sea" / "sea kon hay" → instant local intro (no API, instant speed)
      let probeText = text;
      if (reuseLastUser || !probeText) {
        const lastUser = c.messages.slice().reverse().find((m) => m.role === "user");
        probeText = (lastUser && (lastUser.display || lastUser.content)) || text;
      }
      const seaIntro = matchSeaIntro(probeText);
      if (seaIntro) {
        pending.pending = false;
        pending.content = seaIntro;
      } else {
      // SPEED: cap history — keep first 2 messages (context) + last 16 (recency)
      let history = c.messages
        .filter((m) => !m.pending)
        .map((m) => ({
          role: m.role === "user" ? "user" : "assistant",
          content: m.content,
        }));
      if (history.length > 18) history = history.slice(0, 2).concat(history.slice(-16));
      // strip display/file meta fields that aren't needed by API — content already has file inlined

      // LIVE WEB SEARCH
      let webSources = [];
      if (webOn) {
        bubble.innerHTML = '<span class="typing"><i></i><i></i><i></i></span> <svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg> Searching the web…';
        try { webSources = await webSearch(text); } catch (_) {}
      }

      const answer = await askAI(history, webSources);
      pending.pending = false;
      pending.content = answer || "I couldn't generate a response. Please try again.";
      if (webSources.length) pending.sources = webSources;
      }
    } catch (e) {
      if (e.name === "AbortError") {
        pending.pending = false;
        pending.content = pending.content || "⏹ Stopped.";
      } else {
        pending.pending = false;
        const detail = e && e.message ? e.message : "unknown error";
        pending.content = "⚠️ Connection problem — " + detail + ". Please try again in a moment.";
        console.error("SEA AI ask error:", e);
      }
    } finally {
      streaming = false;
      abortCtrl = null;
      sendBtn.classList.remove("streaming");
      yieldCb = () => {};
      // re-render final state of last message (with sources if any)
      const last = messagesEl.lastElementChild;
      if (last) {
        const fresh = msgNode(pending);
        last.replaceWith(fresh);
      }
      save();
      renderHistory();
      scrollBottom();
      input.focus();
      // speak the reply if voice mode is on
      if (ttsOn && pending.content && !pending.content.startsWith("⚠️")) {
        if (callActive) { callSetStatus("Speaking…"); callOverlay.classList.remove("listening"); callTranscript.textContent = "SEA AI: " + pending.content.slice(0, 160); }
        speakIfOn(pending.content, () => { if (callActive) callRestartListen(); });
      } else if (callActive) {
        callRestartListen();
      }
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
  function openSidebar() { sidebar.classList.add("open"); overlay.classList.add("show"); menuBtn.classList.add("x"); }
  function closeSidebar() { sidebar.classList.remove("open"); overlay.classList.remove("show"); menuBtn.classList.remove("x"); }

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

  // --- Advanced pack handlers ---
  micBtn.addEventListener("click", toggleMic);
  ttsBtn.addEventListener("click", () => setTts(!ttsOn));
  modelSelect.addEventListener("change", () => {
    save();
    toast("Model → " + modelSelect.options[modelSelect.selectedIndex].text, "ok");
  });

  // export menu
  exportBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    exportMenu.classList.toggle("show");
  });
  document.addEventListener("click", (e) => {
    if (!exportMenu.contains(e.target) && e.target !== exportBtn) {
      exportMenu.classList.remove("show");
    }
  });
  exportMenu.querySelectorAll("button[data-fmt]").forEach((b) =>
    b.addEventListener("click", () => {
      exportChat(b.dataset.fmt);
      exportMenu.classList.remove("show");
    })
  );

  // image viewer close
  imgViewer?.addEventListener("click", () => imgViewer.classList.remove("show"));

  // --- Mega pack handlers ---
  webBtn.addEventListener("click", () => setWeb(!webOn));
  callBtn.addEventListener("click", () => (callActive ? endCall() : startCall()));
  callEndBtn.addEventListener("click", endCall);
  callMuteBtn.addEventListener("click", callToggleMute);
  callSpeakerBtn.addEventListener("click", () => {
    setTts(!ttsOn);
    callSpeakerBtn.classList.toggle("muted", !ttsOn);
    if (ttsOn && callActive) { callSetStatus("Listening…"); callRestartListen(); }
  });

  personaSelect.addEventListener("change", () => {
    save();
    toast("Persona → " + personaSelect.options[personaSelect.selectedIndex].text, "ok");
  });

  dashBtn.addEventListener("click", () => { renderDashboard(); openModal(dashModal); closeSidebar(); });
  promptsBtn.addEventListener("click", () => { renderPrompts(); openModal(promptModal); closeSidebar(); });
  cmdkBtn.addEventListener("click", () => { closeSidebar(); openCmdk(); });
  codeBtn.addEventListener("click", () => { openModal(codeModal); closeSidebar(); });
  if (dlBtn) dlBtn.addEventListener("click", () => { location.href = "download.html"; });
  if (dlTopBtn) dlTopBtn.addEventListener("click", () => { location.href = "download.html"; });

  promptSaveBtn.addEventListener("click", () => {
    const t = promptInput.value.trim();
    if (!t) { toast("Write a prompt first", "err"); return; }
    const list = getPrompts();
    if (!list.includes(t)) list.unshift(t);
    setPrompts(list.slice(0, 60));
    promptInput.value = "";
    renderPrompts();
    toast("Prompt saved", "ok");
  });
  promptInput.addEventListener("keydown", (e) => { if (e.key === "Enter") promptSaveBtn.click(); });

  codeLang.addEventListener("change", () => {
    codeEditor.value = CODE_SAMPLES[codeLang.value] || "";
    codeOut.textContent = "—";
    codeFrame.classList.add("hidden");
    codeOut.classList.remove("hidden");
  });
  codeRunBtn.addEventListener("click", runCode);

  // file attach
  attachBtn.addEventListener("click", () => fileInput.click());
  attachRemove.addEventListener("click", clearAttachment);
  fileInput.addEventListener("change", () => {
    const f = fileInput.files && fileInput.files[0];
    if (f) readFile(f).catch(() => toast("Could not read file", "err"));
  });

  /* ---------- Chat export ---------- */
  function exportChat(fmt) {
    const c = currentChat();
    if (!c || !c.messages.length) { toast("Nothing to export", "err"); return; }
    let content = "", mime = "text/plain", ext = "txt";

    if (fmt === "md") {
      ext = "md"; mime = "text/markdown";
      content = `# SEA AI Chat — ${c.title}\n\n`;
      content += `> Exported from SEA AI · Powered by SEA\n\n`;
      c.messages.forEach((m) => {
        const who = m.role === "user" ? "You" : "SEA AI";
        if (m.type === "image") content += `### ${who}\n\n![${m.prompt || "image"}](${m.imageUrl || ""})\n\n`;
        else content += `### ${who}\n\n${m.content}\n\n`;
      });
    } else if (fmt === "json") {
      ext = "json"; mime = "application/json";
      content = JSON.stringify({ app: "SEA AI", title: c.title, exportedAt: new Date().toISOString(), messages: c.messages.filter(m => m.type !== "image" || m.imageUrl) }, null, 2);
    } else { // txt
      ext = "txt";
      content = `SEA AI Chat — ${c.title}\n${"=".repeat(40)}\n\n`;
      c.messages.forEach((m) => {
        const who = m.role === "user" ? "You" : "SEA AI";
        if (m.type === "image") content += `[${who}] Image: ${m.prompt || ""} (${m.imageUrl || "n/a"})\n\n`;
        else content += `[${who}]\n${m.content}\n\n`;
      });
      content += "— POWERED BY SEA —\n";
    }

    const blob = new Blob([content], { type: mime + ";charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `sea-ai-chat-${(c.title || "chat").replace(/[^\w\-]+/g, "_").slice(0, 30)}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast("Chat exported as ." + ext, "ok");
  }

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
  // restore TTS button UI (no toast on load)
  ttsBtn.classList.toggle("active-tts", ttsOn);
  ttsBtn.setAttribute("aria-pressed", String(ttsOn));
  ttsBtn.title = "AI voice: " + (ttsOn ? "ON" : "OFF");
  ttsBtn.querySelector(".ic-vol-on").style.display = ttsOn ? "block" : "none";
  ttsBtn.querySelector(".ic-vol-off").style.display = ttsOn ? "none" : "block";
  // restore web search button UI
  webBtn.classList.toggle("active-tts", webOn);
  webBtn.setAttribute("aria-pressed", String(webOn));
  webBtn.title = "Live web search: " + (webOn ? "ON" : "OFF");
  // voice input
  initRecognition();
  // if stats was empty but chats exist, backfill chat count
  if (!stats.chats) stats.chats = chats.length;

  // Premium: ripple feedback on primary buttons
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".icon-btn,.composer-btn,.side-tool,.new-chat,#sendBtn,.chip,.enter-btn");
    if (!b) return;
    const r = b.getBoundingClientRect();
    const d = Math.max(r.width, r.height) * 2;
    const rip = document.createElement("span");
    rip.style.cssText = `position:absolute;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px;width:${d}px;height:${d}px;border-radius:50%;background:rgba(255,255,255,.28);transform:scale(0);pointer-events:none;animation:ripple .55s ease-out forwards`;
    const prevPos = getComputedStyle(b).position;
    if (prevPos === "static") b.style.position = "relative";
    b.style.overflow = "hidden";
    b.appendChild(rip);
    setTimeout(() => rip.remove(), 600);
  });

})();
