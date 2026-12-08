/* ================= SEA AI — App Logic ================= */
(() => {
  "use strict";
  const SEA_BUILD = "20261205-69";

  /* ---------- Elements ---------- */
  const $ = (s) => document.querySelector(s);
  const splash = $("#splash");
  const enterBtn = $("#enterBtn");
  const sidebar = $("#sidebar");
  const overlay = $("#overlay");
  const menuBtn = $("#menuBtn");
  const newChatBtn = $("#newChatBtn");
  const clearBtn = $("#clearBtn");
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
  const galleryModal = $("#galleryModal");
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
  const LS_MEMORY = "sea_ai_memory_v1";
  const LS_STYLE = "sea_ai_style_v1";
  const LS_FOLDER = "sea_ai_folder_v1";
  const LS_TEMP = "sea_ai_temp_v1";
  const LS_PROJECTS = "sea_ai_projects_v1";
  const LS_RESEARCH = "sea_ai_research_v1";
  const LS_KB = "sea_ai_kb_v1";
  const LS_CPERSONAS = "sea_ai_cpersonas_v1";
  const LS_REMINDERS = "sea_ai_reminders_v1";
  const LS_CHAINS = "sea_ai_chains_v1";
  const LS_HERO = "sea_ai_hero_v1";
  let agentOn = false;      // Mega Pack 7: agent mode
  let uiMorph = 0;          // 0=normal · 1-16=themes · 17=custom studio
  let rlUntil = 0;          // v38: free-tier cooldown end (ms epoch)
  let rlSecs = 45;          // v38: cooldown length in seconds
  let rlProxyUntil = 0;     // v38: /api/ask (Vercel IP) rate-limited — prefer direct next
  let pageCtx = null;       // Mega Pack 7: loaded webpage for URL-chat
  let ghostSug = "";        // Mega Pack 7: ghost next-prompt
  let hudOn = false;        // Mega Pack 7: live stat HUD
  let chats = [];            // [{id,title,messages:[{role,content}]}]
  let activeId = null;
  let streaming = false;
  let abortCtrl = null;
  let ttsOn = false;
  let ttsAudio = null;        // current <audio> element (smooth mp3 path)
  let ttsKeepAlive = null;    // Chrome resume() keep-alive timer (browser path)
  let ttsPendingEnd = null;   // pending onend of current speech (fired on stop)
  let ttsProxyFails = 0;      // consecutive /api/tts failures
  let ttsProxyCoolUntil = 0;  // cooldown before retrying mp3 path
  let ttsGen = 0;             // generation counter — invalidates stale callbacks
  let creativity = 70;
  let folderFilter = ""; // "" = all
  let projectFilter = ""; // "" = all (MEGA PACK 5)
  let projects = [];      // [{id,name,color,instructions}] (MEGA PACK 5)
  let researchOn = false; // Deep Research toggle (MEGA PACK 5)
  let kbDocs = [];        // [{id,name,text,enabled,addedAt}] (MEGA PACK 6)
  let customPersonas = []; // [{id,name,instructions}] (MEGA PACK 6)
  let reminders = [];     // [{id,text,dueAt,done,createdAt}] (MEGA PACK 6)
  let chains = [];        // [{id,name,steps:[{template}]}] (MEGA PACK 6)
  let csTargetId = null;  // chat settings target
  let compareMode = false;
  let listening = false;
  let recognition = null;
  let webOn = false;
  let attachment = null;     // {name, kind, text}
  let callActive = false;
  let callMuted = false;
  let callSeconds = 0;
  let callTimerInt = null;
  let callAwaiting = false;
  let stats = { messages: 0, chats: 0, images: 0, words: 0, days: {}, respMs: {}, models: {}, videos: 0, tokens: 0, streaks: {} };
  let memory = [];          // [{id, text}] user facts the AI remembers
  let imgStyle = "auto";    // photo|anime|3d|art|cyber|auto
  let enhanceOn = false;    // prompt enhancer toggle

  const SYSTEM_PROMPT =
    "You are SEA AI, a helpful, friendly, highly capable AI assistant created by SEA. " +
    "You can answer ANY kind of question — general knowledge, science, coding, math, writing, " +
    "career advice, life advice, translations, creative tasks and more. " +
    "Be warm, human-like and conversational. Use clear formatting (markdown) for long answers. " +
    "Answer naturally at whatever length the question needs — there is NO time limit, take all the time required for a complete, high-quality answer. " +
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

  /* ---------- v38: instant local answers + free-tier cooldown UX ---------- */
  function cooldownMsg() {
    const s = Math.max(1, Math.ceil((rlUntil - Date.now()) / 1000));
    return "🌊 **Free-tier cooldown** — SEA AI sends **1 reply every " + rlSecs + "s** per IP.\n\nYour next full answer unlocks in **~" + s + "s**. Ask again then — or connect a Pollinations API key for unlimited replies.";
  }
  function matchLocalQuick(raw) {
    const t = String(raw || "").toLowerCase().replace(/[?!,;:"'()]+/g, " ").replace(/\s+/g, " ").trim();
    if (!t) return null;
    // identity
    if (/\b(who are you|who r u|what is your name|what's your name|tum kon ho|ap kaun ho|who am i talking to)\b/.test(t)) return SEA_INTRO_EN;
    if (/\bwhat can you do|what do you do|your features|tum kya kar sakte ho|help me start|what should i ask\b/.test(t)) {
      return "🌊 I'm **SEA AI** — here's what I can do right now:\n\n- **Chat** on any topic (complete answers, no time limit)\n- **Image & video** generation from text\n- **Agent Mode** — plan → search → answer\n- **URL Chat** — paste a link, I read it\n- **Deep Research** with cited sources\n- **Voice call, TTS, memories, reminders**\n\nType anything, or press **Ctrl+K** for the full command palette.";
    }
    if (/^(hi|hello|hey|salam|assalam|yo|hlo|heyy)\b/.test(t)) {
      return "Hey! 👋 I'm **SEA AI** 🌊 — ask me anything. I take whatever time is needed to give you a complete answer.";
    }
    return null;
  }
  function rateLimitedLocalOrMsg(res) {
    // parse "Retry after 44s" from Pollinations FREE_LIMIT body
    let secs = 45;
    try {
      // body may already be consumed — best effort
      if (res && typeof res.clone === "function") {
        // sync path can't await here; callers pass parsed secs via setRlFromText
      }
    } catch (_) {}
    const lastU = (() => {
      try {
        const c = currentChat();
        if (!c) return "";
        const m = [...c.messages].reverse().find((x) => x.role === "user" && !x.pending);
        return (m && (m.display || m.content)) || "";
      } catch (_) { return ""; }
    })();
    const local = matchLocalQuick(lastU);
    if (local) return local;
    return cooldownMsg();
  }
  function setRlFromText(txt) {
    let secs = 45;
    try {
      const m = String(txt || "").match(/(\d+)\s*s\b/i);
      if (m) secs = Math.min(120, Math.max(5, parseInt(m[1], 10)));
    } catch (_) {}
    rlSecs = secs;
    rlUntil = Date.now() + secs * 1000;
    return secs;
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
      localStorage.setItem(LS_TEMP, String(creativity));
      localStorage.setItem(LS_WEB, webOn ? "1" : "0");
      localStorage.setItem(LS_PERSONA, personaSelect.value);
      localStorage.setItem(LS_STATS, JSON.stringify(stats));
      localStorage.setItem(LS_MEMORY, JSON.stringify(memory));
      localStorage.setItem(LS_STYLE, JSON.stringify({ s: imgStyle, e: enhanceOn }));
      localStorage.setItem(LS_PROJECTS, JSON.stringify(projects));
      localStorage.setItem(LS_RESEARCH, researchOn ? "1" : "0");
      localStorage.setItem(LS_KB, JSON.stringify(kbDocs));
      localStorage.setItem(LS_CPERSONAS, JSON.stringify(customPersonas));
      localStorage.setItem(LS_REMINDERS, JSON.stringify(reminders));
      localStorage.setItem(LS_CHAINS, JSON.stringify(chains));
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
      creativity = Math.min(100, Math.max(0, parseInt(localStorage.getItem(LS_TEMP) || "70", 10) || 70));
      webOn = localStorage.getItem(LS_WEB) === "1";
      const p = localStorage.getItem(LS_PERSONA);
      if (p && PERSONAS[p]) personaSelect.value = p;
      try { stats = JSON.parse(localStorage.getItem(LS_STATS)) || stats; } catch (_) {}
      if (!stats.days) stats.days = {};
      try { memory = JSON.parse(localStorage.getItem(LS_MEMORY) || "[]") || []; } catch (_) { memory = []; }
      try { projects = JSON.parse(localStorage.getItem(LS_PROJECTS) || "[]") || []; } catch (_) { projects = []; }
      researchOn = localStorage.getItem(LS_RESEARCH) === "1";
      try { kbDocs = JSON.parse(localStorage.getItem(LS_KB) || "[]") || []; } catch (_) { kbDocs = []; }
      try { customPersonas = JSON.parse(localStorage.getItem(LS_CPERSONAS) || "[]") || []; } catch (_) { customPersonas = []; }
      try { reminders = JSON.parse(localStorage.getItem(LS_REMINDERS) || "[]") || []; } catch (_) { reminders = []; }
      try { chains = JSON.parse(localStorage.getItem(LS_CHAINS) || "[]") || []; } catch (_) { chains = []; }
      try {
        const st = JSON.parse(localStorage.getItem(LS_STYLE) || "null");
        if (st && st.s) imgStyle = st.s;
        if (st && typeof st.e === "boolean") enhanceOn = st.e;
      } catch (_) {}
    } catch (_) { chats = []; }
  }

  /* ---------- Stats ---------- */
  function bumpStat(kind, words = 0) {
    const day = new Date().toISOString().slice(0, 10);
    if (!stats.days) stats.days = {};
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
    pageCtx = null; // Mega Pack 7: drop URL context on fresh chat
    const c = { id: uid(), title: "New Chat", messages: [], projectId: projectFilter || "" };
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

  /* --- tiny math renderer (LaTeX-ish → HTML, no CDN) --- */
  function renderMath(tex) {
    let s = escapeHtml(tex);
    for (let i = 0; i < 6; i++) {
      s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '<span class="frac"><span class="num">$1</span><span class="den">$2</span></span>');
      s = s.replace(/\\sqrt\{([^{}]+)\}/g, '√<span style="border-top:1.5px solid currentColor;padding-top:1px">$1</span>');
      s = s.replace(/\^\{([^{}]+)\}/g, "<sup>$1</sup>");
      s = s.replace(/_\{([^{}]+)\}/g, "<sub>$1</sub>");
      s = s.replace(/\^([\w]+)/g, "<sup>$1</sup>");
      s = s.replace(/_([\w]+)/g, "<sub>$1</sub>");
    }
    const map = {
      "\\times": "×", "\\cdot": "·", "\\pm": "±",
      "\\le": "≤", "\\ge": "≥", "\\neq": "≠", "\\approx": "≈",
      "\\pi": "π", "\\alpha": "α", "\\beta": "β", "\\gamma": "γ",
      "\\delta": "δ", "\\theta": "θ", "\\lambda": "λ", "\\mu": "μ",
      "\\sigma": "σ", "\\omega": "ω", "\\Delta": "Δ",
      "\\sum": "∑", "\\prod": "∏", "\\int": "∫", "\\infty": "∞",
      "\\rightarrow": "→", "\\leftarrow": "←", "\\Rightarrow": "⇒",
      "\\in": "∈", "\\cup": "∪", "\\cap": "∩",
      "\\forall": "∀", "\\exists": "∃",
      "\\quad": "&nbsp;&nbsp;&nbsp;&nbsp;",
    };
    for (const [k, v] of Object.entries(map)) s = s.split(k).join(v);
    s = s.replace(/\\([a-zA-Z]+)/g, "$1");
    return s;
  }

  /* --- lightweight syntax highlighter (no CDN) --- */
  function highlightCode(code, lang) {
    const L = (lang || "").toLowerCase();
    const rules = [];
    if (["js", "javascript", "ts", "typescript", "jsx", "tsx"].includes(L)) {
      rules.push(
        [/(\/\/[^\n]*)/g, "tok-com"],
        [/\/\*[\s\S]*?\*\//g, "tok-com"],
        [/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)/g, "tok-str"],
        [/\b(function|return|const|let|var|if|else|for|while|class|new|import|export|from|async|await|try|catch|finally|typeof|instanceof|this|extends|super|switch|case|break|continue|default|delete|void|yield|do|in|of)\b/g, "tok-kw"],
        [/\b(true|false|null|undefined|NaN|Infinity)\b/g, "tok-num"],
        [/\b(\d+(?:\.\d+)?)\b/g, "tok-num"],
        [/\b([A-Za-z_$][\w$]*)(?=\()/g, "tok-fn"],
      );
    } else if (["py", "python"].includes(L)) {
      rules.push(
        [/(#[^\n]*)/g, "tok-com"],
        [/("""[\s\S]*?"""|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, "tok-str"],
        [/\b(def|class|return|if|elif|else|for|while|import|from|as|with|try|except|finally|raise|lambda|pass|break|continue|global|nonlocal|yield|assert|del|in|is|not|and|or)\b/g, "tok-kw"],
        [/\b(True|False|None)\b/g, "tok-num"],
        [/\b(\d+(?:\.\d+)?)\b/g, "tok-num"],
        [/\b([A-Za-z_][\w]*)(?=\()/g, "tok-fn"],
      );
    } else if (["html", "htm", "svg", "xml"].includes(L)) {
      rules.push(
        [/(<!--[\s\S]*?-->)/g, "tok-com"],
        [/(<\/?[\w-]+)/g, "tok-tag"],
        [/([\w-]+)(?==)/g, "tok-attr"],
      );
    } else if (["css"].includes(L)) {
      rules.push(
        [/\/\*[\s\S]*?\*\//g, "tok-com"],
        [/(#[0-9a-fA-F]{3,8}\b)/g, "tok-num"],
        [/([\w-]+)(?=:)/g, "tok-attr"],
      );
    } else if (["json"].includes(L)) {
      rules.push(
        [/("(?:[^"\\]|\\.)*")(?=\s*:)/g, "tok-attr"],
        [/("(?:[^"\\]|\\.)*")/g, "tok-str"],
        [/\b(-?\d+(?:\.\d+)?)\b/g, "tok-num"],
        [/\b(true|false|null)\b/g, "tok-kw"],
      );
    } else if (["bash", "sh", "shell"].includes(L)) {
      rules.push(
        [/(#[^\n]*)/g, "tok-com"],
        [/("(?:[^"\\]|\\.)*")/g, "tok-str"],
        [/\b(if|then|fi|for|do|done|while|case|esac|function|return|echo|cd|export|local)\b/g, "tok-kw"],
      );
    } else if (["sql"].includes(L)) {
      rules.push(
        [/\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|DROP|JOIN|LEFT|RIGHT|INNER|OUTER|ON|GROUP|ORDER|BY|HAVING|LIMIT|AS|AND|OR|NOT|NULL|PRIMARY|KEY)\b/gi, "tok-kw"],
        [/('(?:[^']|'')*')/g, "tok-str"],
        [/\b(\d+(?:\.\d+)?)\b/g, "tok-num"],
      );
    }
    if (!rules.length) return code;
    let out = code;
    const slots = [];
    // letter-only placeholders so digit rules can't eat the index
    const toLetters = (n) => String(n).split("").map((d) => "abcdefghij"[+d]).join("");
    const stash = (cls, html) => {
      slots.push('<span class="' + cls + '">' + html + "</span>");
      return "\u0000" + toLetters(slots.length - 1) + "\u0000";
    };
    for (const [re, cls] of rules) {
      out = out.replace(re, (m) => stash(cls, m));
    }
    out = out.replace(/\u0000([a-j]+)\u0000/g, (_, key) => {
      const n = key.split("").map((c) => "abcdefghij".indexOf(c)).join("");
      return slots[+n] || "";
    });
    return out;
  }

  function mdRender(src) {
    let t = escapeHtml(src);

    // code fences: mermaid + normal (Copy + Run + syntax highlight)
    t = t.replace(/```([\w+-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const clean = code.replace(/\n$/, "");
      const L = (lang || "").toLowerCase();
      if (L === "mermaid") {
        return '\n<div class="mermaid-block"><div class="code-bar"><button class="code-btn" data-code-copy="1" type="button">Copy</button></div><pre class="mermaid-src">' + clean + '</pre><div class="mermaid-out" data-mmd="1">Rendering diagram…</div></div>\n';
      }
      const runnable = ["html", "htm"].includes(L) || (L === "" && /<(html|div|button|style)/i.test(clean));
      const runBtn = runnable ? '<button class="code-btn run" data-code-run="1" type="button">▶ Run</button>' : "";
      const canvasBtn2 = runnable ? '<button class="code-btn canvas" data-code-canvas="1" type="button">Canvas</button>' : "";
      const langLabel = L ? '<span class="code-lang">' + escapeHtml(L) + "</span>" : "";
      return '<pre><div class="code-bar">' + langLabel + '<button class="code-btn" data-code-copy="1" type="button">Copy</button>' + runBtn + canvasBtn2 + '</div><code data-lang="' + L + '">' + highlightCode(clean, L) + "</code></pre>";
    });
    // inline code
    t = t.replace(/`([^`\n]+)`/g, "<code>$1</code>");

    // math $$display$$ then $inline$
    t = t.replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => '\n<div class="math-block">' + renderMath(m.trim()) + "</div>\n");
    t = t.replace(/\$([^$\n]+)\$/g, (_, m) => '<span class="math-inline">' + renderMath(m.trim()) + "</span>");

    // GFM tables
    t = t.replace(/(?:^|\n)((?:\|[^\n]+\|(?:[ \t]*\n|$))+)/g, (block) => {
      const rows = block.trim().split("\n").filter((r) => r.includes("|"));
      if (rows.length < 2) return block;
      const parseRow = (r) => r.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map((c) => c.trim());
      if (!rows[1] || !/^[\s:|-]+$/.test(rows[1])) return block;
      const head = parseRow(rows[0]);
      const body = rows.slice(2).map(parseRow);
      const th = head.map((c) => "<th>" + c + "</th>").join("");
      const tb = body.map((r) => "<tr>" + r.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("");
      return "\n<table><thead><tr>" + th + "</tr></thead><tbody>" + tb + "</tbody></table>\n";
    });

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
  function allFolders() {
    const set = new Set();
    chats.forEach((c) => { if (c.folder && String(c.folder).trim()) set.add(String(c.folder).trim()); });
    return Array.from(set).sort();
  }

  /* ---------- MEGA PACK 5: PROJECTS ---------- */
  function renderProjectBar() {
    const bar = $("#projectBar");
    if (!bar) return;
    if (!projects.length && !projectFilter) { bar.innerHTML = ""; return; }
    let html = `<button class="pchip${projectFilter === "" ? " active" : ""}" data-p="">All</button>`;
    projects.forEach((pr) => {
      html += `<button class="pchip${projectFilter === pr.id ? " active" : ""}" data-p="${escapeAttr(pr.id)}" style="--pc:${escapeAttr(pr.color || "#22d3ee")}" title="${escapeAttr(pr.instructions || pr.name)}"><span class="pdot"></span>${escapeHtml(pr.name)}<span class="px" data-px="${escapeAttr(pr.id)}" title="Delete project">×</span></button>`;
    });
    html += `<button class="pchip add" data-p="__new" title="New project">＋ Project</button>`;
    bar.innerHTML = html;
    bar.querySelectorAll(".pchip").forEach((ch) => {
      ch.addEventListener("click", (e) => {
        const px = e.target.closest("[data-px]");
        if (px) {
          e.stopPropagation();
          const id = px.getAttribute("data-px");
          if (!confirm("Delete this project? Chats stay, they just leave the project.")) return;
          projects = projects.filter((x) => x.id !== id);
          chats.forEach((c) => { if (c.projectId === id) c.projectId = ""; });
          if (projectFilter === id) projectFilter = "";
          save(); renderHistory();
          toast("Project deleted", "ok");
          return;
        }
        const f = ch.getAttribute("data-p") || "";
        if (f === "__new") { openProjectsManager(); return; }
        projectFilter = f;
        renderHistory();
      });
    });
  }

  function openProjectsManager() {
    renderProjectList();
    openModal($("#projectModal"));
  }

  function renderProjectList() {
    const listEl = $("#projectList");
    const empty = $("#projEmpty");
    if (!listEl) return;
    listEl.innerHTML = "";
    if (empty) empty.classList.toggle("hidden", projects.length > 0);
    projects.forEach((pr) => {
      const n = chats.filter((c) => c.projectId === pr.id).length;
      const el = document.createElement("div");
      el.className = "proj-item";
      el.style.setProperty("--pc", pr.color || "#22d3ee");
      el.innerHTML = `<span class="pdot"></span>
        <div class="pmain">
          <div class="pname">${escapeHtml(pr.name)}</div>
          <div class="pmeta">${n} chat${n === 1 ? "" : "s"}${pr.instructions ? " · instructions on" : ""}</div>
        </div>
        <button class="pact pgo" title="Filter sidebar to this project">View</button>
        <button class="pact pdel" title="Delete project"><svg class="ic" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>`;
      const go = el.querySelector(".pgo");
      if (go) go.addEventListener("click", (e) => {
        e.stopPropagation();
        projectFilter = pr.id;
        renderHistory();
        closeModal($("#projectModal"));
        toast("Filtered → " + pr.name, "ok");
      });
      const del = el.querySelector(".pdel");
      if (del) del.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!confirm("Delete project \"" + pr.name + "\"? Chats remain in the sidebar.")) return;
        projects = projects.filter((x) => x.id !== pr.id);
        chats.forEach((c) => { if (c.projectId === pr.id) c.projectId = ""; });
        if (projectFilter === pr.id) projectFilter = "";
        save(); renderHistory(); renderProjectList();
        toast("Project deleted", "ok");
      });
      el.addEventListener("click", () => {
        projectFilter = pr.id;
        renderHistory();
        closeModal($("#projectModal"));
      });
      listEl.appendChild(el);
    });
  }

  function renderFolderBar() {
    const bar = $("#folderBar");
    if (!bar) return;
    const folders = allFolders();
    if (!folders.length && !folderFilter) { bar.innerHTML = ""; return; }
    let html = `<button class="fchip${folderFilter === "" ? " active" : ""}" data-f="">All</button>`;
    html += folders.map((f) =>
      `<button class="fchip${folderFilter === f ? " active" : ""}" data-f="${escapeAttr(f)}">${escapeHtml(f)}</button>`
    ).join("");
    html += `<button class="fchip add" data-f="__add__" title="New folder">+ Folder</button>`;
    bar.innerHTML = html;
    bar.querySelectorAll(".fchip").forEach((b) => {
      b.addEventListener("click", () => {
        const f = b.dataset.f;
        if (f === "__add__") {
          const name = prompt("New folder name:");
          if (name && name.trim()) {
            folderFilter = name.trim().slice(0, 24);
            const c = currentChat();
            if (c) { c.folder = folderFilter; save(); }
            try { localStorage.setItem(LS_FOLDER, folderFilter); } catch (_) {}
            renderFolderBar(); renderHistory();
            toast("Folder → " + folderFilter, "ok");
          }
          return;
        }
        folderFilter = f || "";
        try { localStorage.setItem(LS_FOLDER, folderFilter); } catch (_) {}
        renderFolderBar(); renderHistory();
      });
    });
  }

  function renderHistory() {
    historyList.innerHTML = "";
    renderProjectBar();
    renderFolderBar();
    let list = chats.slice();
    if (folderFilter) list = list.filter((c) => (c.folder || "") === folderFilter);
    if (projectFilter) list = list.filter((c) => (c.projectId || "") === projectFilter);
    // pinned first
    list.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
    if (!list.length) {
      historyList.innerHTML = `<div class="hist-empty">${projectFilter ? "No chats in this project" : folderFilter ? "No chats in this folder" : "No chats yet"}</div>`;
      return;
    }
    list.forEach((c) => {
      const el = document.createElement("div");
      el.className = "hist-item" + (c.id === activeId ? " active" : "") + (c.pinned ? " pinned" : "");
      const projObj = c.projectId ? projects.find((x) => x.id === c.projectId) : null;
      const projTag = projObj ? `<span class="fname ptag" style="background:color-mix(in srgb,${escapeAttr(projObj.color || "#22d3ee")} 24%,transparent);color:${escapeAttr(projObj.color || "#22d3ee")}">${escapeHtml(projObj.name)}</span>` : "";
      const folderTag = projTag + (c.folder ? `<span class="fname">${escapeHtml(c.folder)}</span>` : "");
      el.innerHTML = `<span class="htxt">${folderTag}<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> ${escapeHtml(c.title)}</span>
        <button class="pin${c.pinned ? " on" : ""}" title="Pin" aria-label="Pin chat"><svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/></svg></button>
        <button class="gear" title="Chat settings" aria-label="Chat settings"><svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg></button>
        <button class="del" title="Delete" aria-label="Delete chat"><svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>`;
      const pinBtn = el.querySelector(".pin");
      if (pinBtn) pinBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        c.pinned = !c.pinned;
        save(); renderHistory();
        toast(c.pinned ? "Pinned" : "Unpinned", "ok");
      });
      const gearBtn = el.querySelector(".gear");
      if (gearBtn) gearBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openChatSettings(c.id);
      });
      const delBtn = el.querySelector(".del");
      if (delBtn) delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        chats = chats.filter((x) => x.id !== c.id);
        if (activeId === c.id) activeId = chats[0]?.id || null;
        if (!chats.length) newChat(true);
        renderHistory(); renderMessages(); save();
      });
      // double-click → inline rename
      el.addEventListener("dblclick", (e) => {
        if (e.target.closest("button")) return;
        const span = el.querySelector(".htxt");
        if (!span || el.querySelector(".rename-input")) return;
        const orig = c.title;
        span.innerHTML = `<input class="rename-input" value="${escapeAttr(orig)}" maxlength="80" />`;
        const inp = span.querySelector("input");
        inp.focus(); inp.select();
        const commit = () => {
          const v = inp.value.trim();
          if (v) c.title = v.slice(0, 80);
          save(); renderHistory();
        };
        inp.addEventListener("blur", commit);
        inp.addEventListener("keydown", (ev) => {
          ev.stopPropagation();
          if (ev.key === "Enter") { ev.preventDefault(); inp.blur(); }
          if (ev.key === "Escape") { inp.value = orig; inp.blur(); }
        });
      });
      el.addEventListener("click", (e) => {
        if (e.target.closest("button") || e.target.closest("input")) return;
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
          ${m.role === "user" && m.type !== "image" && m.type !== "video" ? '<button class="mini-btn edit"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg><span class="lbl">Edit</span></button>' : ""}
          <button class="mini-btn del" title="Delete this message"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg><span class="lbl">Delete</span></button>
          ${m.role !== "user" && m.type !== "image" && m.type !== "video" ? '<button class="mini-btn speak"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg><span class="lbl">Speak</span></button>' : ""}
          ${m.role !== "user" && (m.type === "image" || m.type === "video") ? "" : (m.role !== "user" ? '<button class="mini-btn regen"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 4v6h-6"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg><span class="lbl">Regenerate</span></button>' : "")}
          ${m.type !== "image" && m.type !== "video" && m.type !== "compare" ? '<button class="mini-btn branch" title="Branch conversation from here"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M6 8.5v7"/><path d="M18 6v2a4 4 0 0 1-4 4H6"/></svg><span class="lbl">Branch</span></button>' : ""}
          ${m.role !== "user" && m.type !== "image" && m.type !== "video" && extractCanvasCode(m.content || m.display || "") ? '<button class="mini-btn canvas" title="Open in Live Canvas"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg><span class="lbl">Canvas</span></button>' : ""}
        </div>
      </div>`;
    const bubble = wrap.querySelector(".bubble");

    // ---- Bind action listeners FIRST (before any render that might throw) ----
    const copyBtn = wrap.querySelector(".mini-btn.copy");
    if (copyBtn) copyBtn.addEventListener("click", async (e) => {
      e.stopPropagation();
      const txt = (m.type === "image" || m.type === "video") ? (m.mediaUrl || m.prompt || m.content || "") : (m.content || "");
      const lbl = copyBtn.querySelector(".lbl");
      const done = () => { if (lbl) { lbl.textContent = "Copied!"; setTimeout(() => (lbl.textContent = "Copy"), 1400); } toast("Copied to clipboard", "ok"); seaConfetti(22); };
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(txt);
          done();
        } else throw new Error("no clipboard");
      } catch (_) {
        // fallback: textarea + execCommand
        try {
          const ta = document.createElement("textarea");
          ta.value = txt;
          ta.style.cssText = "position:fixed;opacity:0;left:-9999px";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
          done();
        } catch (_) { toast("Copy failed — select text manually", "err"); }
      }
    });
    const regenBtn = wrap.querySelector(".regen");
    if (regenBtn) regenBtn.addEventListener("click", (e) => { e.stopPropagation(); regenerate(); });
    const editBtn = wrap.querySelector(".mini-btn.edit");
    if (editBtn) editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      editUserMessage(m);
    });
    const delBtn = wrap.querySelector(".mini-btn.del");
    if (delBtn) delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const c = currentChat();
      if (!c) return;
      if (streaming) { toast("Wait for reply to finish first", "err"); return; }
      const idx = c.messages.indexOf(m);
      if (idx < 0) { toast("Message already removed", "err"); return; }
      c.messages.splice(idx, 1);
      save();
      renderMessages();
      toast("Message deleted", "ok");
    });
    const speakBtn = wrap.querySelector(".mini-btn.speak");
    if (speakBtn) speakBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const txt = (m.display || m.content || "").replace(/\s+/g, " ").trim().slice(0, 600);
      if (!txt) return;
      const prev = ttsOn; ttsOn = true;
      speakIfOn(txt, () => { ttsOn = prev; });
      if (!prev) toast("Speaking…", "ok");
    });

    // MEGA PACK 5: Canvas + Branch (bound BEFORE render)
    const canvasBtn = wrap.querySelector(".mini-btn.canvas");
    if (canvasBtn) canvasBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const code = extractCanvasCode(m.content || m.display || "");
      if (!code) { toast("No runnable code in this message", "err"); return; }
      openCanvas(code, "SEA AI Canvas");
    });
    const branchBtn = wrap.querySelector(".mini-btn.branch");
    if (branchBtn) branchBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (streaming) { toast("Wait for reply to finish first", "err"); return; }
      branchFromMessage(m);
    });

    // ---- Fill bubble (best-effort; never breaks the buttons) ----
    try {
    if (m.pending && m.type === "compare") {
      bubble.innerHTML = '<div class="cmp-grid">' + (m.cols || []).map((col) =>
        `<div class="cmp-col"><h5>${escapeHtml(col.label)}<em>${col.ms ? col.ms + "ms" : "…"}</em></h5><div class="cmp-body"><span class="typing"><i></i><i></i><i></i></span></div></div>`
      ).join("") + "</div>";
    } else if (m.type === "compare") {
      bubble.innerHTML = '<div class="cmp-grid">' + (m.cols || []).map((col) =>
        `<div class="cmp-col"><h5>${escapeHtml(col.label)}<em>${col.ms}ms</em></h5><div class="cmp-body">${mdRender(String(col.content || ""))}</div></div>`
      ).join("") + "</div>";
      bindCodeActions(bubble);
    } else if (m.pending) {
      bubble.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    } else if (m.type === "image" || m.type === "video") {
      bubble.innerHTML = renderMediaMsg(m);
      bindMediaActions(wrap, m);
    } else {
      const shown = m.display || m.content;
      let html = mdRender(shown);
      if (m.file) {
        html = `<div class="src-row"><span class="src-chip" style="border-color:rgba(168,85,247,.45);background:rgba(168,85,247,.14);color:#d8b4fe">${escapeHtml(m.file)}</span></div>` + html;
      }
      if (m.sources && m.sources.length) {
        html += '<div class="src-row">' + m.sources.slice(0, 8).map((s) =>
          `<a class="src-chip" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer"><svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg> ${escapeHtml(s.title)}</a>`
        ).join("") + "</div>";
      }
      if (m.ms && m.role !== "user") {
        const spd = m.cps ? ` · <b>${m.cps}</b> chars/s` : "";
        html += `<div class="msg-meta">⚡ ${(m.ms / 1000).toFixed(2)}s${spd}</div>`;
      }
      bubble.innerHTML = html;
      bindCodeActions(bubble);
      renderMermaid(bubble);
    }
    } catch (renderErr) {
      try { bubble.textContent = String(m.display || m.content || ""); } catch (_) {}
      console.warn("msg render", renderErr);
    }

    return wrap;
  }

  function heroHidden() {
    try { return localStorage.getItem(LS_HERO) === "0"; } catch (_) { return false; }
  }
  function setHeroHidden(hidden) {
    try { localStorage.setItem(LS_HERO, hidden ? "0" : "1"); } catch (_) {}
    syncHeroUI();
  }
  function syncHeroUI() {
    const hidden = heroHidden();
    const c = currentChat();
    const has = !!(c && c.messages.length);
    if (emptyState) emptyState.classList.toggle("hidden", has || hidden);
    const restore = document.getElementById("heroRestore");
    if (restore) restore.classList.toggle("hidden", !(hidden && !has));
    const lbl = document.getElementById("heroToggleLabel");
    if (lbl) lbl.textContent = hidden ? "Show welcome" : "Hide welcome";
    const tog = document.getElementById("heroToggleBtn");
    if (tog) tog.setAttribute("aria-pressed", hidden ? "true" : "false");
  }

  function renderMessages() {
    try { kalaStop(); } catch (_) {}
    messagesEl.innerHTML = "";
    const c = currentChat();
    const has = c && c.messages.length;
    emptyState.classList.toggle("hidden", !!has || heroHidden());
    try {
      const restore = document.getElementById("heroRestore");
      if (restore) restore.classList.toggle("hidden", !(heroHidden() && !has));
    } catch (_) {}
    // hide stale follow-up suggestions when chat is empty / switched / cleared
    const srow = document.getElementById("suggestRow");
    if (srow && !has) srow.classList.add("hidden");
    if (!has) return;
    c.messages.forEach((m) => messagesEl.appendChild(msgNode(m)));
    scrollBottom();
  }

  function scrollBottom() {
    chatEl.scrollTop = chatEl.scrollHeight;
  }

  /* ---------- Image messages ---------- */
  /* ---------- Premium media: image + video (SEA AI branded) ---------- */
  const MEDIA_IC = {
    image: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>',
    video: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="14" height="14" rx="2"/><path d="m22 8-6 4 6 4V8z"/></svg>',
    dl: '<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
    play: '<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
    spark: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>',
    warn: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/></svg>',
    share: '<svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>',
  };

  function escapeAttr(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function slugify(s) {
    return String(s || "sea-ai").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "sea-ai";
  }

  function renderMediaMsg(m) {
    const kind = m.type === "video" ? "video" : "image";
    const kindLabel = kind === "video" ? "SEA AI VIDEO" : "SEA AI IMAGE";
    if (m.mediaLoading) {
      const steps = kind === "video"
        ? ["Composing scene…", "Painting frame 1…", "Painting frame 2…", "Animating SEA AI motion…"]
        : ["Composing prompt…", "Painting pixels…", "Adding light & detail…", "Finalizing SEA AI artwork…"];
      return `<div class="gen-card loading">
        <div class="gen-top"><span class="gen-badge">${MEDIA_IC.spark}${kindLabel}</span><span class="gen-live">LIVE</span></div>
        <div class="gen-stage">
          <div class="gen-waves" aria-hidden="true"><span></span><span></span><span></span></div>
          <div class="gen-steps">${steps.map((s, i) => `<div class="gen-step" data-i="${i}">${s}</div>`).join("")}</div>
          <div class="gen-bar"><i></i></div>
        </div>
        <div class="gen-prompt">${escapeHtml(m.prompt || "")}</div>
      </div>`;
    }
    if (m.mediaError) {
      return `<div class="gen-card error">
        <div class="gen-top"><span class="gen-badge">${MEDIA_IC.warn}${kindLabel}</span></div>
        <div class="gen-stage err">${MEDIA_IC.warn}<span>${kind === "video" ? "Video failed — try again" : "Image failed — try again"}</span></div>
        <div class="gen-prompt">${escapeHtml(m.prompt || "")}</div>
        <div class="gen-actions">
          <button class="gen-btn primary" data-act="retry" data-kind="${kind}">${MEDIA_IC.spark} Retry ${kind}</button>
        </div>
      </div>`;
    }
    const durSec = m.duration || 8;
    const resPicker = kind === "video" ? `<div class="gen-res" role="group" aria-label="Video options">
      ${["480", "720", "1080"].map((r) => `<button class="gen-res-btn${(m.resolution || "720") === r ? " active" : ""}" data-res="${r}" data-act="res">${r}p</button>`).join("")}
      <span class="gen-res-sep"></span>
      ${[4, 8, 12].map((s) => `<button class="gen-res-btn${durSec === s ? " active" : ""}" data-dur="${s}" data-act="dur">${s}s</button>`).join("")}
    </div>` : "";
    const mediaHtml = kind === "video"
      ? `<div class="gen-stage media"><video class="gen-media" src="${escapeAttr(m.mediaUrl)}" controls playsinline preload="metadata" poster="${escapeAttr(m.posterUrl || "")}"></video>
          <div class="gen-sea-watermark">SEA AI</div></div>`
      : m.batch && Array.isArray(m.grid)
        ? `<div class="gen-batch">${m.grid.map((g, i) => g
            ? `<div class="bcell"><img src="${escapeAttr(g)}" alt="variation ${i + 1}" loading="lazy"><button class="g-dl" data-act="dlcell" data-idx="${i}">↓</button></div>`
            : `<div class="bcell" style="display:grid;place-items:center;color:#64748b;font-size:12px;aspect-ratio:1">…</div>`
          ).join("")}</div>`
        : `<div class="gen-stage media"><img class="gen-media" src="${escapeAttr(m.mediaUrl)}" alt="${escapeAttr(m.prompt || "SEA AI image")}" loading="lazy">
          <div class="gen-sea-watermark">SEA AI</div></div>`;
    return `<div class="gen-card done">
      <div class="gen-top"><span class="gen-badge">${kind === "video" ? MEDIA_IC.video : MEDIA_IC.image}${kindLabel}</span>
        <span class="gen-meta">${kind === "video" ? ((m.resolution || "720") + "p · " + (m.duration || 8) + "s") : (m.batch ? "4 variations" : "1024×1024")}</span></div>
      ${mediaHtml}
      <div class="gen-prompt">${escapeHtml(m.prompt || "")}</div>
      <div class="gen-actions">
        <button class="gen-btn primary" data-act="download" data-kind="${kind}">${MEDIA_IC.dl} Download</button>
        <button class="gen-btn" data-act="share" data-kind="${kind}">${MEDIA_IC.share || ""} Share</button>
        <button class="gen-btn" data-act="regen" data-kind="${kind}">${MEDIA_IC.spark} Regenerate</button>
        ${kind === "image" ? `
        <button class="gen-btn" data-act="vary" title="New variation">${MEDIA_IC.spark} Vary</button>
        <button class="gen-btn" data-act="editprompt" title="Edit prompt"><svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg> Edit</button>
        <button class="gen-btn" data-act="animate" title="Turn this image into a video"><svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg> Animate</button>
        <button class="gen-btn" data-act="upscale" title="Upscale 2×"><svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg> Upscale</button>
        <button class="gen-btn" data-act="full"><svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg> Fullscreen</button>` : ""}
        ${resPicker}
      </div>
    </div>`;
  }

  function bindMediaActions(wrap, m) {
    wrap.querySelectorAll("[data-act]").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const act = btn.dataset.act;
        if (act === "download") {
          await downloadMedia(m, btn);
        } else if (act === "dlcell") {
          const idx = +btn.dataset.idx;
          const src = m.grid && m.grid[idx];
          if (src) {
            const a = document.createElement("a");
            a.href = src;
            a.download = `sea-ai-variation-${idx + 1}.png`;
            document.body.appendChild(a); a.click(); a.remove();
            toast("Variation downloading — SEA AI", "ok");
          }
        } else if (act === "share") {
          await shareMedia(m);
        } else if (act === "regen" || act === "retry") {
          if (m.type === "video") handleVideo(m.prompt, m.resolution || "720", m.duration || 8, true);
          else if (m.batch) handleImagineGrid(m.prompt, true);
          else handleImagine(m.prompt, true);
        } else if (act === "vary") {
          handleImagine((m.prompt || "scene") + ", alternate composition, different angle", false);
          toast("Painting a new variation…", "ok");
        } else if (act === "editprompt") {
          input.value = m.prompt || "";
          autoGrow();
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
          toast("Edit the prompt & press Send", "ok");
        } else if (act === "animate") {
          if (!m.mediaUrl) { toast("Image not ready yet", "err"); return; }
          toast("Animating this image into a video…", "ok");
          handleVideo(m.prompt || "cinematic motion", "720", 8, false, m.mediaUrl);
        } else if (act === "upscale") {
          await upscaleImageMsg(m, btn);
        } else if (act === "full") {
          if (m.mediaUrl) openViewer(m.mediaUrl);
        } else if (act === "res") {
          const res = btn.dataset.res;
          if (res && res !== String(m.resolution || "720")) {
            handleVideo(m.prompt, res, m.duration || 8, true);
          }
        } else if (act === "dur") {
          const dur = parseInt(btn.dataset.dur, 10);
          if (dur && dur !== (m.duration || 8)) {
            handleVideo(m.prompt, m.resolution || "720", dur, true);
          }
        }
      });
    });
    // click media itself → download
    const media = wrap.querySelector(".gen-media");
    if (media && m.mediaUrl) {
      media.style.cursor = "pointer";
      media.addEventListener("click", (e) => {
        e.stopPropagation();
        downloadMedia(m, null);
      });
    }
    // progress steps animation while loading
    if (m.mediaLoading) {
      const steps = wrap.querySelectorAll(".gen-step");
      let i = 0;
      const tick = () => {
        steps.forEach((s, idx) => s.classList.toggle("on", idx <= i));
        i = (i + 1) % (steps.length + 2);
        if (wrap.isConnected && m.mediaLoading) wrap._stepTimer = setTimeout(tick, 700);
      };
      tick();
    }
  }

  async function upscaleImageMsg(m, btn) {
    if (!m.mediaUrl) { toast("No image to upscale", "err"); return; }
    const orig = btn ? btn.innerHTML : "";
    if (btn) { btn.disabled = true; btn.innerHTML = "Upscaling…"; }
    try {
      const img = await new Promise((res, rej) => {
        const i = new Image();
        i.crossOrigin = "anonymous";
        i.onload = () => res(i);
        i.onerror = rej;
        i.src = m.mediaUrl;
      });
      const w = img.naturalWidth || 1024;
      const h = img.naturalHeight || 1024;
      const c = document.createElement("canvas");
      c.width = w * 2;
      c.height = h * 2;
      const ctx = c.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const dataUrl = c.toDataURL("image/png");
      const c2 = currentChat();
      if (!c2) return;
      const msg = {
        role: "assistant", type: "image",
        prompt: (m.prompt || "image") + " (upscaled 2×)",
        ts: Date.now(), mediaUrl: dataUrl, mediaLoading: false, mediaError: false,
        upscaled: true,
      };
      c2.messages.push(msg);
      pushMediaNode(msg);
      save();
      scrollBottom();
      toast(`Upscaled ${w}×${h} → ${c.width}×${c.height}`, "ok");
    } catch (_) {
      toast("Upscale failed — try Download then re-upload", "err");
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = orig; }
    }
  }

  async function downloadMedia(m, btn) {
    if (!m.mediaUrl) { toast("Nothing to download yet", "err"); return; }
    try {
      let href = m.mediaUrl;
      let name = `sea-ai-${m.type === "video" ? "video" : "image"}-${slugify(m.prompt)}.${m.type === "video" ? "webm" : "png"}`;
      // Prefer branded blob when possible (same-origin / CORS)
      try {
        const blob = await (await fetch(m.mediaUrl)).blob();
        href = URL.createObjectURL(blob);
        const ext = (blob.type || "").includes("webm") ? "webm" : (blob.type || "").includes("mp4") ? "mp4" : (blob.type || "").includes("jpeg") ? "jpg" : "png";
        name = `sea-ai-${m.type === "video" ? "video" : "image"}-${slugify(m.prompt)}.${ext}`;
      } catch (_) { /* direct URL fallback */ }
      const a = document.createElement("a");
      a.href = href;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (href.startsWith("blob:")) setTimeout(() => URL.revokeObjectURL(href), 8000);
      if (btn) {
        const _lbl = btn.querySelector(".lbl");
        toast(m.type === "video" ? "Video downloading — SEA AI" : "Image downloading — SEA AI", "ok");
      } else {
        toast(m.type === "video" ? "Video downloading — SEA AI" : "Image downloading — SEA AI", "ok");
      }
    } catch (_) {
      window.open(m.mediaUrl, "_blank", "noopener");
    }
  }

  function openViewer(src) {
    if (!imgViewer) return;
    imgViewer.querySelector("img").src = src;
    imgViewer.classList.add("show");
  }

  /* ---------- MEMORY: remember user facts ---------- */
  function addMemory(text) {
    const t = String(text || "").trim();
    if (!t || t.length > 160) return;
    const patterns = [
      /\bmy name is ([^.,!?\n]{2,40})/i,
      /\bmain ([^.,!?\n]{2,30}) hoon\b/i,
      /\bremember (?:that )?(.{4,120})/i,
      /\bi (?:live|study|work) (?:in |at )?([^.,!?\n]{2,50})/i,
      /\bi(?:'m| am) (?:a |an )?([^.,!?\n]{3,40})/i,
      /\bmy favorite ([^.,!?\n]{2,40})/i,
    ];
    for (const re of patterns) {
      const m = t.match(re);
      if (m && m[1]) {
        const fact = m[0].replace(/\s+/g, " ").trim();
        if (!memory.some((x) => x.text.toLowerCase() === fact.toLowerCase())) {
          memory.unshift({ id: uid(), text: fact.slice(0, 160) });
          memory = memory.slice(0, 30);
          save();
        }
        break;
      }
    }
  }
  function memoryContext() {
    if (!memory.length) return "";
    return "\n\nUSER MEMORY (use naturally when relevant, never dump the list):\n" +
      memory.map((m) => "- " + m.text).join("\n");
  }

  /* ---------- MEGA PACK 5: MEMORY MANAGER ---------- */
  function renderMemoryList() {
    const listEl = $("#memoryList");
    const empty = $("#memEmpty");
    if (!listEl) return;
    listEl.innerHTML = "";
    if (empty) empty.classList.toggle("hidden", memory.length > 0);
    memory.forEach((m) => {
      const el = document.createElement("div");
      el.className = "mem-item";
      el.innerHTML = `<span>${escapeHtml(m.text)}</span><button title="Forget" aria-label="Forget"><svg class="ic" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>`;
      const btn = el.querySelector("button");
      if (btn) btn.addEventListener("click", () => {
        memory = memory.filter((x) => x.id !== m.id);
        save(); renderMemoryList();
        toast("Forgotten", "ok");
      });
      listEl.appendChild(el);
    });
  }

  function openMemoryManager() {
    renderMemoryList();
    openModal($("#memoryModal"));
  }

  function bindMemoryUI() {
    const add = $("#memAddBtn");
    const inp = $("#memInput");
    const doAdd = () => {
      if (!inp) return;
      const t = inp.value.trim();
      if (!t) return;
      if (t.length > 160) { toast("Max 160 chars", "err"); return; }
      if (!memory.some((x) => x.text.toLowerCase() === t.toLowerCase())) {
        memory.unshift({ id: uid(), text: t });
        memory = memory.slice(0, 30);
        save();
      }
      inp.value = "";
      renderMemoryList();
      toast("Remembered", "ok");
    };
    if (add) add.addEventListener("click", doAdd);
    if (inp) inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); doAdd(); } });
    const exp = $("#memExportBtn");
    if (exp) exp.addEventListener("click", () => {
      try {
        const blob = new Blob([JSON.stringify({ app: "SEA AI", memory }, null, 2)], { type: "application/json" });
        const a2 = document.createElement("a");
        a2.href = URL.createObjectURL(blob);
        a2.download = "sea-ai-memory.json";
        document.body.appendChild(a2); a2.click(); a2.remove();
        setTimeout(() => URL.revokeObjectURL(a2.href), 4000);
        toast("Memory exported", "ok");
      } catch (_) { toast("Export failed", "err"); }
    });
    const clr = $("#memClearBtn");
    if (clr) clr.addEventListener("click", () => {
      if (!memory.length) return;
      if (!confirm("Forget everything SEA AI knows about you?")) return;
      memory = [];
      save(); renderMemoryList();
      toast("Memory cleared", "ok");
    });
  }

  function bindProjectUI() {
    const colors = $("#projColors");
    if (colors) colors.addEventListener("click", (e) => {
      const b = e.target.closest(".proj-color");
      if (!b) return;
      colors.querySelectorAll(".proj-color").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
    });
    const create = $("#projCreateBtn");
    if (create) create.addEventListener("click", () => {
      const nameEl = $("#projName");
      const instrEl = $("#projInstr");
      const name = nameEl ? nameEl.value.trim().slice(0, 32) : "";
      if (!name) { toast("Project name required", "err"); return; }
      if (projects.some((x) => x.name.toLowerCase() === name.toLowerCase())) { toast("Project already exists", "err"); return; }
      const activeC = colors ? colors.querySelector(".proj-color.active") : null;
      const color = activeC ? activeC.getAttribute("data-c") : "#22d3ee";
      const instructions = instrEl ? instrEl.value.trim().slice(0, 400) : "";
      projects.push({ id: uid(), name, color, instructions });
      if (nameEl) nameEl.value = "";
      if (instrEl) instrEl.value = "";
      save(); renderProjectBar(); renderProjectList(); renderHistory();
      toast("Project \"" + name + "\" created", "ok");
    });
  }

  /* ================= MEGA PACK 6: SEA AI STUDIO ================= */

  /* ---------- Sidebar Tools menu (clean ChatGPT-style) ---------- */
  (function bindToolsMenu() {
    const tog = document.getElementById("toolsToggle");
    const menu = document.getElementById("toolsMenu");
    if (!tog || !menu) return;
    const close = () => { menu.classList.remove("open"); tog.setAttribute("aria-expanded", "false"); };
    const open = () => { menu.classList.add("open"); tog.setAttribute("aria-expanded", "true"); };
    tog.addEventListener("click", (e) => {
      e.stopPropagation();
      if (menu.classList.contains("open")) close(); else open();
    });
    menu.addEventListener("click", (e) => {
      const item = e.target.closest(".side-tool");
      if (item) close();
    });
    document.addEventListener("click", (e) => {
      if (!menu.classList.contains("open")) return;
      if (!e.target.closest(".tools-wrap")) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("open")) { close(); tog.focus(); }
    });
  })();

  /* ---------- Mobile topbar: More drawer ---------- */
  (function bindTopMore() {
    const btn = document.getElementById("topMoreBtn");
    const panel = document.getElementById("topMorePanel");
    if (!btn || !panel) return;
    const setOpen = (open) => {
      panel.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(!panel.classList.contains("open"));
    });
    panel.addEventListener("click", (e) => {
      if (e.target.closest(".icon-btn")) setOpen(false);
    });
    document.addEventListener("click", (e) => {
      if (!panel.classList.contains("open")) return;
      if (!e.target.closest("#topMorePanel") && !e.target.closest("#topMoreBtn")) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && panel.classList.contains("open")) { setOpen(false); btn.focus(); }
    });
    // leaving mobile → force close + reset (desktop uses display:contents anyway)
    try {
      window.matchMedia("(max-width:900px)").addEventListener("change", (ev) => {
        if (!ev.matches) setOpen(false);
      });
    } catch (_) {}
  })();

  /* ================= MEGA PACK 7 — CRAZY ADVANCED ================= */

  /* Quick non-streaming AI call (plan / magic prompt) */
  async function askQuick(system, userMsg) {
    const body = {
      model: (typeof modelSelect !== "undefined" && modelSelect.value) || "openai-fast",
      messages: [
        { role: "system", content: system },
        { role: "user", content: String(userMsg || "").slice(0, 1500) },
      ],
      stream: false,
      temperature: 0.35,
      referrer: "sea-ai-app",
    };
    const endpoints = ["/api/ask", "https://text.pollinations.ai/openai"];
    let lastErr = null;
    for (const ep of endpoints) {
      try {
        const res = await fetch(ep, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) { lastErr = new Error("http " + res.status); continue; }
        const j = await res.json();
        const txt = (j.choices && j.choices[0] && (j.choices[0].message && j.choices[0].message.content || j.choices[0].text)) || "";
        if (txt && String(txt).trim()) return String(txt).trim();
        lastErr = new Error("empty reply");
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("ask failed");
  }

  /* ---------- Live stat HUD ---------- */
  function updateHud(ms, cps) {
    if (!hudOn) return;
    try {
      const hud = document.getElementById("statHud");
      if (!hud) return;
      hud.classList.remove("hidden");
      hud.setAttribute("aria-hidden", "false");
      const mk = modelSelect.options[modelSelect.selectedIndex];
      document.getElementById("hudModel").textContent = mk ? mk.text : "SEA Fast";
      document.getElementById("hudMs").textContent = ms != null ? ms + "ms" : "…";
      document.getElementById("hudCps").textContent = cps != null ? cps + " c/s" : "…";
    } catch (_) {}
  }
  function setHud(on) {
    hudOn = !!on;
    try { localStorage.setItem("sea_ai_hud_v1", hudOn ? "1" : "0"); } catch (_) {}
    const hud = document.getElementById("statHud");
    if (hud) {
      hud.classList.toggle("hidden", !hudOn);
      hud.setAttribute("aria-hidden", hudOn ? "false" : "true");
    }
    toast("Live stats HUD: " + (hudOn ? "ON" : "OFF"), hudOn ? "ok" : "");
  }

  /* ===== Crazy Pack v66: voice-reactive FX + karaoke + theme wipe + ripple (perf-safe) ===== */
  const SEA_REDUCED = (() => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; } })();

  // Roman Urdu -> phonetic English (shared by speakIfOn + karaoke word matching)
  const PHON_MAP = {
    "hai": "hay", "hain": "hayn", "mein": "mayn",
    "theek": "teek", "thik": "teek", "thoda": "toda", "tha": "tah", "thi": "tee",
    "acha": "achah", "achha": "achah", "accha": "achah",
    "bhai": "bhey",
    "kaise": "kaysay", "kaisay": "kaysay", "kaisa": "kaysa", "kaisi": "kaysi",
    "nahi": "nayhee", "nahin": "nayheen",
    "phir": "pir", "gaya": "gayah", "gaye": "gayay",
    "bahut": "bahoot", "saath": "saat", "waqt": "vaqt", "kaun": "kawn",
    "ye": "yeh", "ghalat": "gahlat", "galat": "gahlat", "baitho": "bayto",
    "bohot": "bahoot", "bohat": "bahoot", "hua": "hooah",
    "qismat": "kismat", "tareeqa": "tareeka", "aqal": "akal", "qareeb": "kareeb",
    "zyada": "ziyada", "ziada": "ziyada", "kismat": "kisamat"
  };

  /* ----- voice-reactive audio graph (analyser only while TTS plays) ----- */
  let seaAudioCtx = null, seaAnalyser = null, seaSrcNode = null, seaFreq = null, seaTime = null;
  let seaLive = false, seaRaf = 0;
  function seaAttachAnalyser(audioEl) {
    try {
      if (!seaAudioCtx) seaAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (seaAudioCtx.state === "suspended") seaAudioCtx.resume();
      if (seaSrcNode) { try { seaSrcNode.disconnect(); } catch (_) {} seaSrcNode = null; }
      seaSrcNode = seaAudioCtx.createMediaElementSource(audioEl);
      seaAnalyser = seaAudioCtx.createAnalyser();
      seaAnalyser.fftSize = 256;
      seaAnalyser.smoothingTimeConstant = 0.8;
      seaSrcNode.connect(seaAnalyser);
      seaAnalyser.connect(seaAudioCtx.destination);
      seaFreq = new Uint8Array(seaAnalyser.frequencyBinCount);
      seaTime = new Uint8Array(seaAnalyser.fftSize);
    } catch (_) { seaAnalyser = null; }
  }
  function seaAmp() {
    try {
      if (seaAnalyser && seaFreq) {
        seaAnalyser.getByteFrequencyData(seaFreq);
        let s = 0; const n = Math.min(48, seaFreq.length);
        for (let i = 0; i < n; i++) s += seaFreq[i];
        return Math.min(1, (s / n / 255) * 1.7);
      }
    } catch (_) {}
    const t = performance.now() * 0.001; // speech-like fake envelope (browser TTS)
    return Math.max(0.05, 0.30 + 0.22 * Math.sin(t * 6.3) + 0.14 * Math.sin(t * 11.7 + 1.4) + 0.1 * Math.sin(t * 3.1 + 0.6));
  }
  function seaTimeArr() {
    try { if (seaAnalyser && seaTime) { seaAnalyser.getByteTimeDomainData(seaTime); return seaTime; } } catch (_) {}
    return null;
  }
  function seaFxStart() {
    if (seaLive) return;
    seaLive = true;
    try { document.body.classList.add("sea-live"); } catch (_) {}
    seaWave = true;
    fxEnsureLoop();
    if (!seaRaf) {
      const eq = document.getElementById("seaEq");
      const bars = eq ? eq.children : null;
      const root = document.documentElement;
      const loop = () => {
        if (!seaLive) { seaRaf = 0; return; }
        const a = seaAmp();
        try { root.style.setProperty("--sea-amp", a.toFixed(3)); } catch (_) {}
        if (bars) {
          const st = seaAnalyser && seaFreq ? seaFreq : null;
          for (let i = 0; i < bars.length; i++) {
            let v;
            if (st) v = st[8 + i * 7] / 255;
            else v = 0.3 + 0.7 * Math.abs(Math.sin(performance.now() * 0.006 + i * 1.1));
            bars[i].style.height = (5 + v * 20).toFixed(1) + "px";
          }
        }
        if (KALA.on && KALA.mode === "time" && ttsAudio) {
          try { kalaTick((KALA.accumMs || 0) / 1000 + (ttsAudio.currentTime || 0)); } catch (_) {}
        }
        seaRaf = requestAnimationFrame(loop);
      };
      seaRaf = requestAnimationFrame(loop);
    }
  }
  function seaFxStop() {
    seaLive = false;
    seaWave = false;
    if (seaRaf) { cancelAnimationFrame(seaRaf); seaRaf = 0; }
    try { document.body.classList.remove("sea-live"); } catch (_) {}
    try { document.documentElement.style.setProperty("--sea-amp", "0"); } catch (_) {}
  }

  /* ----- karaoke: word-by-word highlight synced to TTS ----- */
  const KALA = { on: false, mode: "time", msg: null, dom: [], spans: [], spoken: [], chunkWords: [], off: [],
    at: -1, accumMs: 0, lastIdx: -1, hl: null };
  function kalaNorm(w) {
    let x = String(w || "").toLowerCase().replace(/[^a-z0-9']/g, "");
    const mapped = PHON_MAP[x];
    return mapped || x;
  }
  function kalaStop() {
    try {
      if (KALA.spans.length) {
        for (const sp of KALA.spans) {
          if (!sp || !sp.parentNode) continue;
          const parent = sp.parentNode;
          parent.replaceChild(document.createTextNode(sp.textContent), sp);
          if (parent.normalize) parent.normalize();
        }
      }
      if (KALA.msg) KALA.msg.classList.remove("speaking");
      if (KALA.hl) KALA.hl.classList.remove("kw-on");
    } catch (_) {}
    KALA.on = false; KALA.msg = null; KALA.dom = []; KALA.spans = []; KALA.spoken = [];
    KALA.chunkWords = []; KALA.off = []; KALA.at = -1; KALA.accumMs = 0; KALA.lastIdx = -1; KALA.hl = null;
  }
  function kalaStart(msgEl) {
    kalaStop();
    try {
      if (!msgEl || !msgEl.querySelector) return;
      const bubble = msgEl.querySelector(".bubble");
      if (!bubble) return;
      const spans = [];
      const walker = document.createTreeWalker(bubble, NodeFilter.SHOW_TEXT, {
        acceptNode(n) {
          if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
          let p = n.parentElement;
          while (p && p !== bubble) {
            const t = p.tagName;
            if (t === "PRE" || t === "CODE" || t === "BUTTON" || t === "A" || t === "SCRIPT" || t === "STYLE") return NodeFilter.FILTER_REJECT;
            p = p.parentElement;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      const wordRe = /^[A-Za-z0-9\u00C0-\u024F']+$/;
      for (const node of nodes) {
        const parts = node.nodeValue.split(/([A-Za-z0-9\u00C0-\u024F']+)/);
        if (parts.length < 2) continue;
        const frag = document.createDocumentFragment();
        for (const part of parts) {
          if (part && wordRe.test(part)) {
            const sp = document.createElement("span");
            sp.className = "kw";
            sp.textContent = part;
            frag.appendChild(sp);
            spans.push({ sp: sp, n: kalaNorm(part) });
          } else if (part) frag.appendChild(document.createTextNode(part));
        }
        if (node.parentNode) node.parentNode.replaceChild(frag, node);
      }
      KALA.msg = msgEl; KALA.dom = spans; KALA.on = true; KALA.mode = "time";
      msgEl.classList.add("speaking");
    } catch (_) { KALA.on = false; }
  }
  function kalaSetChunks(arr) {
    if (!KALA.on) { KALA.chunkWords = []; KALA.off = []; return; }
    try {
      KALA.chunkWords = (arr || []).map((cw) => (cw || []).map((w) => [String(w[0] || ""), +w[1] || 0, +w[2] || 0]));
      KALA.off = [];
      let c = 0;
      for (const cw of KALA.chunkWords) { KALA.off.push(c); c += cw.length; }
      // spoken word sequence -> align to DOM spans (two-pointer, tolerant)
      const spoken = [];
      for (const cw of KALA.chunkWords) for (const w of cw) spoken.push(kalaNorm(w[0]));
      KALA.spoken = spoken;
      KALA.spans = new Array(spoken.length).fill(null);
      const dom = KALA.dom;
      let d = 0;
      for (let i = 0; i < spoken.length && d < dom.length + 7; i++) {
        const want = spoken[i];
        if (!want) continue;
        let found = -1;
        for (let look = 0; look < 7 && d + look < dom.length; look++) {
          if (dom[d + look].n === want) { found = d + look; break; }
        }
        if (found >= 0) { KALA.spans[i] = dom[found].sp; d = found + 1; }
      }
      KALA.lastIdx = -1;
    } catch (_) {}
  }
  function kalaHi(gi) {
    if (gi === KALA.lastIdx) return;
    KALA.lastIdx = gi;
    try {
      if (KALA.hl) { KALA.hl.classList.remove("kw-on"); KALA.hl = null; }
      const sp = KALA.spans[gi];
      if (sp && sp.isConnected) { sp.classList.add("kw-on"); KALA.hl = sp; }
    } catch (_) {}
  }
  function kalaTick(absSec) {
    if (!KALA.on || KALA.at < 0) return;
    const cw = KALA.chunkWords[KALA.at];
    if (!cw || !cw.length) return;
    const t = absSec * 1000 - KALA.accumMs;
    let li = -1;
    for (let i = 0; i < cw.length; i++) { if (cw[i][1] <= t) li = i; else break; }
    if (li < 0) return;
    kalaHi((KALA.off[KALA.at] || 0) + li);
  }
  function kalaBoundary(chunkIdx, charIndex, chunkText) {
    if (!KALA.on || KALA.mode !== "char") return;
    try {
      const re = /[A-Za-z0-9\u00C0-\u024F']+/g;
      let m, wi = -1;
      while ((m = re.exec(chunkText || ""))) { if (m.index > charIndex) break; wi++; }
      if (wi < 0) return;
      kalaHi((KALA.off[chunkIdx] || 0) + wi);
    } catch (_) {}
  }
  function kalaChunkSec(at) {
    const cw = KALA.chunkWords[at];
    if (cw && cw.length) { const l = cw[cw.length - 1]; return (l[1] + l[2]) / 1000 + 0.2; }
    return 3;
  }

  /* ----- theme morph: crossfade wipe + rainbow sweep (opacity/transform only) ----- */
  function seaSnapBg() {
    try {
      const cs = getComputedStyle(document.body);
      const cb = getComputedStyle(document.body, "::before");
      const parts = [];
      if (cb.backgroundImage && cb.backgroundImage !== "none") parts.push(cb.backgroundImage);
      if (cs.backgroundImage && cs.backgroundImage !== "none") parts.push(cs.backgroundImage);
      return parts.join(",");
    } catch (_) { return ""; }
  }
  function seaThemeWipe(oldBg) {
    if (SEA_REDUCED) return;
    try {
      let fade = document.getElementById("themeFade");
      let sweep = document.getElementById("themeSweep");
      if (!fade) { fade = document.createElement("div"); fade.id = "themeFade"; fade.setAttribute("aria-hidden", "true"); document.body.appendChild(fade); }
      if (!sweep) { sweep = document.createElement("div"); sweep.id = "themeSweep"; sweep.setAttribute("aria-hidden", "true"); document.body.appendChild(sweep); }
      clearTimeout(seaThemeWipe._t);
      fade.classList.remove("fade", "cover");
      if (oldBg) {
        // 1) instant cover with OLD theme  2) transition to transparent  3) cleanup -> fully hidden
        fade.style.backgroundImage = oldBg;
        void fade.offsetWidth;
        fade.classList.add("cover");
        void fade.offsetWidth;
        fade.classList.add("fade");
      } else {
        fade.style.backgroundImage = "";
      }
      sweep.classList.remove("go");
      void sweep.offsetWidth;
      sweep.classList.add("go");
      seaThemeWipe._t = setTimeout(() => {
        try {
          fade.classList.remove("cover", "fade");
          fade.style.backgroundImage = "";
          sweep.classList.remove("go");
        } catch (_) {}
      }, 800);
    } catch (_) {}
  }

  /* ----- send button ripple (one-shot transform) ----- */
  function sendRip() {
    if (SEA_REDUCED) return;
    try {
      const b = document.getElementById("sendBtn");
      if (!b) return;
      const r = document.createElement("span");
      r.className = "send-rip";
      b.appendChild(r);
      r.addEventListener("animationend", () => { try { r.remove(); } catch (_) {} }, { once: true });
      setTimeout(() => { try { r.remove(); } catch (_) {} }, 900);
    } catch (_) {}
  }

  /* ----- Crazy Pack 2: cursor comet · magnetic tilt · scroll meter · confetti · fly-in ----- */
  (function seaCursorInit() {
    try {
      if (SEA_REDUCED) return;
      if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return;
      const el = document.getElementById("seaCursor");
      const dot = el ? el.firstElementChild : null;
      if (!el || !dot) return;
      let tx = -100, ty = -100, lx = -100, ly = -100, dx = -100, dy = -100;
      let raf = 0, lastMove = 0, seen = false;
      const loop = () => {
        raf = 0;
        lx += (tx - lx) * 0.22;
        ly += (ty - ly) * 0.22;
        el.style.transform = "translate3d(" + lx.toFixed(1) + "px," + ly.toFixed(1) + "px,0)";
        dx = tx - lx; dy = ty - ly;
        dot.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0)";
        const idle = Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4 && (performance.now() - lastMove) > 260;
        if (!idle) raf = requestAnimationFrame(loop);
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
      window.addEventListener("pointermove", (e) => {
        tx = e.clientX; ty = e.clientY;
        if (!seen) { seen = true; lx = tx; ly = ty; el.style.opacity = "1"; }
        lastMove = performance.now();
        kick();
      }, { passive: true });
      window.addEventListener("pointerout", (e) => { if (!e.relatedTarget) { el.style.opacity = "0"; } }, { passive: true });
      document.addEventListener("pointerover", (e) => {
        try {
          const hot = e.target && e.target.closest && e.target.closest("button, a, [role=button], input, textarea, .func-card");
          el.classList.toggle("hot", !!hot);
        } catch (_) {}
      }, { passive: true });
      el.style.opacity = "0";
    } catch (_) {}
  })();

  (function seaMagnetInit() {
    try {
      if (SEA_REDUCED) return;
      let cur = null, pend = 0, lastE = null;
      const clear = (n) => { if (n) { n.style.transform = ""; } };
      const apply = () => {
        pend = 0;
        const e = lastE;
        if (!e || !e.target || !e.target.closest) return;
        const t = e.target.closest(".func-card, .gen-card, .icon-btn");
        if (t !== cur) { clear(cur); cur = t || null; }
        if (!cur || !cur.isConnected) { cur = null; return; }
        const r = cur.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        if (cur.classList.contains("icon-btn")) {
          cur.style.transform = "translate(" + (nx * 7).toFixed(1) + "px," + (ny * 7 - 1).toFixed(1) + "px)";
        } else {
          cur.style.transform = "perspective(700px) rotateY(" + (nx * 10).toFixed(2) + "deg) rotateX(" + (-ny * 8).toFixed(2) + "deg) translateY(-2px)";
        }
      };
      window.addEventListener("pointermove", (e) => {
        lastE = e;
        if (!pend) pend = requestAnimationFrame(apply);
      }, { passive: true });
      window.addEventListener("pointerout", (e) => { if (!e.relatedTarget) { if (pend) cancelAnimationFrame(pend); pend = 0; clear(cur); cur = null; } }, { passive: true });
      window.addEventListener("blur", () => { if (pend) cancelAnimationFrame(pend); pend = 0; clear(cur); cur = null; });
    } catch (_) {}
  })();

  (function seaMeterInit() {
    try {
      const meter = document.getElementById("scrollMeter");
      const bar = meter ? meter.firstElementChild : null;
      const chat = document.getElementById("chat");
      if (!meter || !bar || !chat) return;
      let pend = 0, hideT = 0;
      const update = () => {
        pend = 0;
        try {
          const max = chat.scrollHeight - chat.clientHeight;
          const v = max > 8 ? Math.min(1, Math.max(0, chat.scrollTop / max)) : 0;
          bar.style.transform = "scaleX(" + v.toFixed(4) + ")";
          meter.classList.add("show");
          clearTimeout(hideT);
          hideT = setTimeout(() => meter.classList.remove("show"), 950);
        } catch (_) {}
      };
      chat.addEventListener("scroll", () => { if (!pend) pend = requestAnimationFrame(update); }, { passive: true });
    } catch (_) {}
  })();

  function seaConfetti(count) {
    if (SEA_REDUCED) return;
    try {
      const cv = document.getElementById("fxCanvas");
      if (!cv || !cv.parentElement) return;
      const w = cv.parentElement.clientWidth, h = cv.parentElement.clientHeight;
      if (!w || !h) return;
      fxBurst(w / 2, h * 0.26, null, count || 36);
    } catch (_) {}
  }

  function seaFlyIn(node) {
    if (SEA_REDUCED || !node || !node.animate) return;
    try {
      const b = document.getElementById("sendBtn");
      if (!b) return;
      node.style.animation = "none"; // fly-in replaces the spring entrance
      const nr = node.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      const dx = (br.left + br.width / 2) - (nr.left + Math.min(60, nr.width / 2));
      const dy = (br.top + br.height / 2) - (nr.top + nr.height / 2);
      if (!isFinite(dx) || !isFinite(dy)) return;
      const anim = node.animate(
        [
          { transform: "translate(" + dx.toFixed(0) + "px," + dy.toFixed(0) + "px) scale(.9) rotate(2.5deg)", opacity: 0.35 },
          { transform: "none", opacity: 1 }
        ],
        { duration: 540, easing: "cubic-bezier(.22,1.08,.36,1)" }
      );
      anim.onfinish = () => { try { node.style.animation = ""; } catch (_) {} };
      setTimeout(() => { try { node.style.animation = ""; } catch (_) {} }, 700);
    } catch (_) {}
  }

  /* ---------- FX canvas: particle burst + voice-reactive waveform (single shared loop) ---------- */
  let fxRaf = 0;
  let fxParts = [];
  let seaWave = false;
  function fxEnsureLoop() {
    if (fxRaf) return;
    const cv = document.getElementById("fxCanvas");
    if (!cv || !cv.parentElement) return;
    const stage = cv.parentElement;
    const tick = () => {
      fxRaf = 0;
      try {
        const w = stage.clientWidth, h = stage.clientHeight;
        if (!w || !h) { fxParts.length = 0; return; }
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        const ctx = cv.getContext("2d");
        if (!ctx) return;
        const drawing = seaWave || fxParts.length > 0;
        if (!drawing) { ctx.clearRect(0, 0, w, h); return; }
        ctx.clearRect(0, 0, w, h);
        if (fxParts.length) {
          for (const p of fxParts) {
            if (p.life <= 0) continue;
            p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.vx *= 0.985;
            p.life -= p.decay;
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.c;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2); ctx.fill();
          }
          ctx.globalAlpha = 1;
          fxParts = fxParts.filter((p) => p.life > 0);
        }
        if (seaWave) seaDrawWave(ctx, w, h);
        if (seaWave || fxParts.length) fxRaf = requestAnimationFrame(tick);
        else ctx.clearRect(0, 0, w, h);
      } catch (_) { fxRaf = 0; }
    };
    fxRaf = requestAnimationFrame(tick);
  }
  function seaDrawWave(ctx, w, h) {
    try {
      const amp = seaAmp();
      const y0 = h * 0.86;
      const grd = ctx.createLinearGradient(0, 0, w, 0);
      grd.addColorStop(0, "#22d3ee"); grd.addColorStop(0.5, "#a855f7"); grd.addColorStop(1, "#ec4899");
      ctx.strokeStyle = grd;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5 + Math.min(0.5, amp * 0.5);
      ctx.beginPath();
      const N = 90;
      const td = seaTimeArr();
      const now = performance.now();
      for (let i = 0; i <= N; i++) {
        const x = (i / N) * w;
        let v;
        if (td) v = (td[Math.floor((i / N) * (td.length - 1))] - 128) / 128;
        else v = Math.sin(i * 0.5 + now * 0.011) * (0.2 + amp * 0.8) * Math.sin(i * 0.11 + now * 0.0035);
        const y = y0 + v * (12 + amp * 46);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#7dd3fc";
      for (let d = 0; d < 5; d++) {
        const t = now * 0.00035 + d * 1.73;
        const x = (Math.sin(t * (0.55 + d * 0.11)) * 0.5 + 0.5) * w;
        const y = h * 0.93 - ((now * 0.02 * (0.5 + d * 0.18) + d * 150) % (h * 0.55));
        ctx.globalAlpha = 0.12 + amp * 0.3;
        ctx.beginPath(); ctx.arc(x, y, 1.5 + amp * 2.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    } catch (_) {}
  }
  function fxBurst(x, y, palette, count) {
    try {
      const cv = document.getElementById("fxCanvas");
      if (!cv || !cv.parentElement) return;
      const stage = cv.parentElement;
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      const cols = palette || ["#22d3ee", "#a855f7", "#ec4899", "#fbbf24"];
      const n = Math.min(count || 36, 60);
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const sp = 1.5 + Math.random() * 5;
        fxParts.push({
          x, y,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp - 1.5,
          r: 1.5 + Math.random() * 3.5,
          life: 1,
          decay: 0.015 + Math.random() * 0.025,
          c: cols[i % cols.length],
        });
      }
      if (fxParts.length > 240) fxParts.splice(0, fxParts.length - 240);
      fxEnsureLoop();
    } catch (_) {}
  }
  function sendBurst() {
    try {
      const b = document.getElementById("sendBtn");
      const stage = document.getElementById("fxCanvas");
      if (!b || !stage) return;
      const sr = stage.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      fxBurst(br.left - sr.left + br.width / 2, br.top - sr.top + br.height / 2, null, 30);
    } catch (_) {}
  }

  /* ---------- Ghost next-prompt ---------- */
  const INPUT_PLACEHOLDER = "Ask anything… or describe an image / video to generate";
  function setGhost(sug) {
    ghostSug = sug || "";
    const g = document.getElementById("ghostTip");
    const comp = document.getElementById("composer");
    if (!g) return;
    if (ghostSug && !input.value.trim()) {
      g.innerHTML = '<span class="gt-label">Try:</span> <b>' + escapeHtml(ghostSug) + "</b>";
      g.classList.remove("hidden");
      g.setAttribute("aria-hidden", "false");
      // v36 FIX: hide placeholder while ghost is visible — no more overlapping text
      input.setAttribute("placeholder", "");
      if (comp) comp.classList.add("ghost-on");
    } else {
      g.classList.add("hidden");
      g.setAttribute("aria-hidden", "true");
      input.setAttribute("placeholder", INPUT_PLACEHOLDER);
      if (comp) comp.classList.remove("ghost-on");
    }
  }

  /* ---------- URL chip (detect links while typing) ---------- */
  function syncUrlChip() {
    try {
      const bar = document.getElementById("urlChipBar");
      const txt = document.getElementById("urlChipText");
      if (!bar || !txt) return;
      const m = input.value.trim().match(/https?:\/\/[^\s]{8,}/i);
      if (m && input.value.trim().length < 1200) {
        let u = m[0];
        txt.textContent = u.length > 64 ? u.slice(0, 64) + "…" : u;
        bar.classList.remove("hidden");
        bar.setAttribute("aria-hidden", "false");
        bar.dataset.url = u;
      } else {
        bar.classList.add("hidden");
        bar.setAttribute("aria-hidden", "true");
        delete bar.dataset.url;
      }
    } catch (_) {}
  }
  async function urlChipRead() {
    const bar = document.getElementById("urlChipBar");
    if (!bar || !bar.dataset.url) return;
    const u = bar.dataset.url;
    const btn = document.getElementById("urlChipAsk");
    if (btn) { btn.textContent = "Reading…"; btn.disabled = true; }
    try {
      const res = await fetch("/api/fetch?url=" + encodeURIComponent(u));
      const j = await res.json();
      if (!j.ok || !j.text) throw new Error(j.error || "fetch failed");
      pageCtx = { url: j.url || u, title: j.title || u, text: String(j.text).slice(0, 24000) };
      toast('Page loaded: "' + (pageCtx.title || "").slice(0, 40) + '" — ask anything about it', "ok");
      // strip the bare URL from input so chat stays clean
      input.value = input.value.replace(u, "").replace(/\s+/g, " ").trim();
      autoGrow();
      syncUrlChip();
      input.focus();
    } catch (e) {
      toast("Could not read page: " + (e.message || "failed"), "err");
    } finally {
      if (btn) { btn.textContent = "Read & chat"; btn.disabled = false; }
    }
  }

  /* ---------- Magic Prompt ---------- */
  async function magicPrompt() {
    const orig = input.value.trim();
    if (!orig) { toast("Type a prompt first — Magic will upgrade it", "err"); return; }
    const btn = document.getElementById("magicBtn");
    if (btn) btn.classList.add("magic-busy");
    toast("✨ Magic is upgrading your prompt…");
    try {
      const up = await askQuick(
        "You are an expert prompt engineer. Rewrite the user's prompt so it is clearer, richer and far more effective for an AI assistant. Preserve the original language (English or Roman Urdu). Add useful structure/constraints only when helpful. Reply with ONLY the upgraded prompt — no quotes, no commentary, no labels.",
        orig
      );
      if (up && up.trim() && up.trim().length > 4) {
        input.value = up.trim().slice(0, 2000);
        autoGrow();
        setGhost("");
        syncUrlChip();
        toast("✨ Prompt upgraded — hit Send", "ok");
      } else throw new Error("empty");
    } catch (e) {
      toast("Magic failed (" + (e.message || "rate limit") + ") — try again shortly", "err");
    } finally {
      if (btn) btn.classList.remove("magic-busy");
    }
  }

  /* ---------- Agent Mode ---------- */
  function setAgent(on) {
    agentOn = !!on;
    try {
      const b = document.getElementById("agentBtn");
      if (b) {
        b.setAttribute("aria-pressed", String(agentOn));
        b.title = "Agent Mode: " + (agentOn ? "ON — multi-step AI that plans, searches & reasons" : "OFF — multi-step AI that plans, searches & reasons");
      }
      const lbl = document.getElementById("agentToolLabel");
      if (lbl) lbl.textContent = "Agent mode: " + (agentOn ? "ON" : "OFF");
    } catch (_) {}
    toast(agentOn ? "🧠 Agent Mode ON — I'll plan, search & reason step by step" : "Agent Mode OFF", agentOn ? "ok" : "");
  }

  function apRender(steps, activeIdx, doneUpTo) {
    const el = document.getElementById("agentPlan");
    if (!el) return;
    el.classList.remove("hidden");
    el.setAttribute("aria-hidden", "false");
    const html = steps.map((s, i) => {
      const cls = i < doneUpTo ? "done" : (i === activeIdx ? "active" : "");
      const ico = i < doneUpTo ? "✓" : (i + 1);
      return '<div class="ap-step ' + cls + '"><span class="ap-ico">' + ico + '</span><span class="ap-txt"><b>' + escapeHtml(s.b) + "</b><span>" + escapeHtml(s.s) + "</span></span></div>";
    }).join("");
    el.innerHTML = '<div class="ap-title"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg> Agent at work</div><div class="agent-steps">' + html + "</div>";
  }
  function apHide(delay) {
    setTimeout(() => {
      const el = document.getElementById("agentPlan");
      if (el) { el.classList.add("hidden"); el.setAttribute("aria-hidden", "true"); }
    }, delay || 2200);
  }

  async function runAgent(text) {
    const c = currentChat();
    if (!c) return;
    // push user message
    c.messages.push({ role: "user", content: text, display: text, ts: Date.now() });
    bumpStat("msg", text.split(/\s+/).filter(Boolean).length);
    addMemory(text);
    messagesEl.appendChild(msgNode(c.messages[c.messages.length - 1]));
    emptyState.classList.add("hidden");
    try { document.getElementById("heroRestore").classList.add("hidden"); } catch (_) {}
    syncHeroUI();
    setGhost("");
    scrollBottom();
    save();

    const planSteps = [
      { b: "Planning", s: "Breaking your task into steps…" },
      { b: "Searching", s: "Live web lookup if needed…" },
      { b: "Reasoning", s: "Connecting facts & knowledge…" },
      { b: "Answering", s: "Writing the final response…" },
    ];
    apRender(planSteps, 0, 0);
    sendBurst();

    // 1) PLAN (AI first, heuristic fallback on rate-limit)
    let plan = null, needsSearch = false, query = text;
    try {
      const raw = await askQuick(
        'You are a task planner for an AI agent. Reply ONLY with compact JSON, no markdown fences: {"steps":["short step 1","short step 2","short step 3"],"search":true|false,"query":"web search query if search true, else empty string"}. Use 2-4 steps. search=true only if live/current info is required.',
        text.slice(0, 600)
      );
      const m = raw.match(/\{[\s\S]*\}/);
      plan = m ? JSON.parse(m[0]) : null;
      if (plan && Array.isArray(plan.steps) && plan.steps.length) {
        plan.steps = plan.steps.slice(0, 4).map((s) => String(s).slice(0, 90));
        needsSearch = !!plan.search;
        query = String(plan.query || text).slice(0, 200);
      } else plan = null;
    } catch (_) { plan = null; }
    if (!plan) {
      needsSearch = wantsResearch(text) || webOn;
      plan = {
        steps: ["Understand the request", needsSearch ? "Gather live facts" : "Recall key knowledge", "Compose a clear answer"],
        query: text,
      };
    }
    // refresh step labels from real plan
    planSteps[0].s = plan.steps.join(" → ").slice(0, 110);
    apRender(planSteps, 1, 1);

    // 2) SEARCH
    let webSources = [];
    const wantSearch = needsSearch || webOn;
    if (wantSearch) {
      try { webSources = await webSearch(query || text); } catch (_) { webSources = []; }
    }
    planSteps[1].s = webSources.length
      ? webSources.length + " live sources found"
      : (wantSearch ? "No extra sources needed" : "Skipped — no lookup required");
    apRender(planSteps, 2, 2);

    // 3+4) REASON + ANSWER (streaming via askAI)
    const pending = { role: "assistant", content: "", pending: true, ts: Date.now(), agent: plan.steps };
    c.messages.push(pending);
    messagesEl.appendChild(msgNode(pending));
    scrollBottom();
    save();

    streaming = true;
    sendBtn.classList.add("streaming");
    const t0 = performance.now();
    let lastPaint = 0, streamStart = 0, lastLen = 0, cps = 0;
    let bubble = null;
    try { bubble = messagesEl.lastElementChild.querySelector(".bubble"); } catch (_) {}
    if (!bubble) bubble = { innerHTML: "" };
    try { messagesEl.lastElementChild.classList.add("thinking-agent"); } catch (_) {}

    yieldCb = (full, think) => {
      pending.content = full;
      const now = Date.now();
      if (!streamStart) streamStart = now;
      const elapsed = (now - streamStart) / 1000;
      if (elapsed > 0.25) {
        const delta = full.length - lastLen;
        if (delta >= 0) {
          const inst = delta / Math.max(0.05, (now - (yieldCb._lastT || streamStart)) / 1000);
          cps = cps ? Math.round(cps * 0.7 + inst * 0.3) : Math.round(inst);
        }
        lastLen = full.length;
      }
      yieldCb._lastT = now;
      if (now - lastPaint < 90) return;
      lastPaint = now;
      const thinkHtml = !full && think ? '<span class="think-bubble">' + escapeHtml(think.slice(-260)) + "</span>" : "";
      const speedHtml = cps > 0 ? '<div class="stream-speed"><b>' + cps + "</b> chars/s <span>·</span> <b>" + full.length.toLocaleString() + "</b> chars</div>" : "";
      bubble.innerHTML = thinkHtml + mdRender(full) + speedHtml + '<span class="typing"><i></i><i></i><i></i></span>';
      scrollBottom();
    };

    try {
      // history for askAI
      let history = c.messages
        .filter((m) => !m.pending && m !== pending)
        .map((m) => ({ role: m.role, content: m.content }));
      if (history.length > 18) history = history.slice(0, 2).concat(history.slice(-16));
      // inject plan into the latest user turn
      const planNote = "\n\n[AGENT MODE — internal plan you MUST follow]\n" +
        plan.steps.map((s, i) => (i + 1) + ". " + s).join("\n") +
        "\nGive a thorough, well-structured final answer. Do not mention this internal plan unless helpful.";
      const lastU = [...history].reverse().find((m) => m.role === "user");
      if (lastU) lastU.content = String(lastU.content || "") + planNote;

      const answer = await askAI(history, webSources, { research: webSources.length >= 3 });
      pending.pending = false;
      pending.content = answer || "I couldn't generate a response. Please try again.";
      if (webSources.length) pending.sources = webSources;
    } catch (e) {
      pending.pending = false;
      if (e && e.name === "AbortError") pending.content = pending.content || "⏹ Stopped.";
      else pending.content = "⚠️ Agent error — " + ((e && e.message) || "unknown") + ". Please try again.";
      console.error("SEA AI agent error:", e);
    } finally {
      streaming = false;
      abortCtrl = null;
      sendBtn.classList.remove("streaming");
      yieldCb = () => {};
      const ms = Math.round(performance.now() - t0);
      pending.ms = ms;
      pending.cps = cps || 0;
      try {
        const mk = modelSelect.value || "openai-fast";
        stats.respMs = stats.respMs || {};
        const arr = Array.isArray(stats.respMs[mk]) ? stats.respMs[mk] : [];
        arr.push(ms);
        if (arr.length > 40) arr.shift();
        stats.respMs[mk] = arr;
        stats.models = stats.models || {};
        stats.models[mk] = (stats.models[mk] || 0) + 1;
        const words = String(pending.content).split(/\s+/).filter(Boolean).length;
        stats.tokens = (stats.tokens || 0) + Math.round(words * 1.3);
      } catch (_) {}
      updateHud(ms, cps || 0);
      planSteps[2].s = "Done in " + (ms / 1000).toFixed(1) + "s";
      apRender(planSteps, -1, 4);
      apHide(2600);
      fxBurst(
        (document.getElementById("fxCanvas") || {}).clientWidth / 2 || 200,
        160,
        ["#22d3ee", "#a855f7", "#ec4899", "#34d399"],
        44
      );
      try {
        const last = messagesEl.lastElementChild;
        if (last) {
          last.classList.remove("thinking-agent");
          last.replaceWith(msgNode(pending));
        }
      } catch (_) {}
      if (pending.content && !pending.content.startsWith("⚠️")) {
        notifyReply("Agent replied", String(pending.content).slice(0, 120) + "…");
        showSuggestions(String(pending.content || ""));
      }
      save();
      renderHistory();
      scrollBottom();
    }
  }

  /* ---------- UI morph cycle: 16 themes + Custom Studio ---------- */
  const MORPH_NAMES = ["Normal UI", "🌊 Sea Theme", "🔥 Fire", "❄️ Ice", "⛈️ Storm", "🪐 Galaxy", "🌸 Sakura",
    "🌅 Anime Sunset", "🌵 Desert Dunes", "🌲 Emerald Forest", "🌫️ Misty Mountains", " Pink Clouds",
    "🖤 Obsidian Lux", "🟣 Neon Purple", "🔵 Midnight Blue", "🎋 Bamboo Zen", "🔴 Crimson", "🎨 Custom Studio"];
  const THEME_CLASSES = ["theme-sea","theme-fire","theme-ice","theme-storm","theme-galaxy","theme-sakura",
    "theme-sunset","theme-desert","theme-forest","theme-misty","theme-clouds",
    "theme-obsidian","theme-neon","theme-midnight","theme-bamboo","theme-crimson"];
  function applyMorph(level, silent) {
    const prevLevel = uiMorph;
    uiMorph = ((level % 18) + 18) % 18;
    const morphWipe = !silent && prevLevel !== uiMorph;
    let morphOldBg = "";
    if (morphWipe) morphOldBg = seaSnapBg();
    const b = document.body;
    THEME_CLASSES.forEach((cls, i) => b.classList.toggle(cls, uiMorph === i + 1));
    b.classList.toggle("theme-custom", uiMorph === 17);
    b.classList.remove("theme-ghost", "theme-ocean");
    // edit-mode outline only inside Custom Studio
    try {
      if (uiMorph === 17) cpEnterEdit(); else cpLeaveEdit();
    } catch (_) {}
    // floating energy orbs (galaxy + neon only)
    try {
      let orbs = document.getElementById("morphOrbs");
      if (uiMorph === 5 || uiMorph === 13) {
        if (!orbs) {
          orbs = document.createElement("div");
          orbs.id = "morphOrbs";
          orbs.setAttribute("aria-hidden", "true");
          orbs.innerHTML = '<div class="morph-orb o1"></div><div class="morph-orb o2"></div><div class="morph-orb o3"></div>';
          b.appendChild(orbs);
        }
      } else if (orbs) orbs.remove();
    } catch (_) {}
    // custom studio: open panel on enter; FAB when closed
    try {
      if (uiMorph === 17) {
        cpSetPanel(true);
      } else {
        const cp = document.getElementById("customPanel");
        if (cp) { cp.classList.add("hidden"); cp.setAttribute("aria-hidden", "true"); }
        const fab = document.getElementById("cpReopen");
        if (fab) fab.classList.add("hidden");
      }
    } catch (_) {}
    // buttons
    try {
      const mb = document.getElementById("morphBtn");
      if (mb) {
        mb.setAttribute("aria-pressed", String(uiMorph > 0));
        mb.title = "Transform UI: " + MORPH_NAMES[uiMorph] + " → next";
      }
      const lbl = document.getElementById("morphToolLabel");
      if (lbl) lbl.textContent = "UI: " + MORPH_NAMES[uiMorph];
    } catch (_) {}
    try { localStorage.setItem("sea_ai_morph_v1", String(uiMorph)); } catch (_) {}
    if (!silent) toast("UI Transform → " + MORPH_NAMES[uiMorph], uiMorph === 0 ? "" : "ok");
    if (morphWipe) { seaThemeWipe(morphOldBg); seaConfetti(38); }
  }
  function cycleMorph() { applyMorph(uiMorph + 1); }

  /* ---------- Customise your AI engine (v45) ---------- */
  /* Every visible chrome element the user can pick, recolour, resize & drag-place */
  const CP_ELEMENTS = [
    { id: "morphBtn", label: "Transform UI", grp: "Topbar" },
    { id: "funcsBtn", label: "All functions", grp: "Topbar" },
    { id: "webBtn", label: "Web search", grp: "Topbar" },
    { id: "researchBtn", label: "Deep research", grp: "Topbar" },
    { id: "callBtn", label: "Voice call", grp: "Topbar" },
    { id: "ttsBtn", label: "AI voice", grp: "Topbar" },
    { id: "exportBtn", label: "Export chat", grp: "Topbar" },
    { id: "dlTopBtn", label: "Download app", grp: "Topbar" },
    { id: "focusBtn", label: "Focus mode", grp: "Topbar" },
    { id: "chatSearchBtn", label: "Search in chat", grp: "Topbar" },
    { id: "clearBtn", label: "Clear chat", grp: "Topbar" },
    { id: "agentBtn", label: "Agent mode", grp: "Topbar" },
    { id: "urlChatBtn", label: "URL chat", grp: "Topbar" },
    { id: "magicBtn", label: "Magic prompt", grp: "Topbar" },
    { id: "attachBtn", label: "Attach", grp: "Composer" },
    { id: "styleToggleBtn", label: "Style palette", grp: "Composer" },
    { id: "micBtn", label: "Microphone", grp: "Composer" },
    { id: "sendBtn", label: "Send", grp: "Composer" },
    { id: "newChatBtn", label: "New Chat", grp: "Sidebar" },
    { id: "toolsToggle", label: "Tools", grp: "Sidebar" },
    { id: "pageFooter", label: "Footer bar", grp: "Footer" }
  ];
  const CP_LS = "sea_ai_custom_v2";
  const CP_DEFAULTS = { bg: "aurora", bgCustom: "", bgZoom: 100, bgX: 50, bgY: 50, els: {} };
  let cpState = JSON.parse(JSON.stringify(CP_DEFAULTS));
  let cpSel = null;          // selected element id
  let cpDrag = null;         // { id, dx, dy, moved }

  function cpEl(id) { return document.getElementById(id); }

  function cpApplyBg() {
    const b = document.body;
    const bg = cpState.bg || "aurora";
    const zoom = Math.max(100, Math.min(400, cpState.bgZoom || 100));
    const px = Math.max(0, Math.min(100, cpState.bgX != null ? cpState.bgX : 50));
    const py = Math.max(0, Math.min(100, cpState.bgY != null ? cpState.bgY : 50));
    try {
      // sync sliders
      const zs = cpEl("cpBgZoom"); if (zs) zs.value = zoom;
      const zv = cpEl("cpBgZoomVal"); if (zv) zv.textContent = zoom + "%";
      const xs = cpEl("cpBgX"); if (xs) xs.value = px;
      const xv = cpEl("cpBgXVal"); if (xv) xv.textContent = px + "%";
      const ys = cpEl("cpBgY"); if (ys) ys.value = py;
      const yv = cpEl("cpBgYVal"); if (yv) yv.textContent = py + "%";
      const pos = px + "% " + py + "%";
      if (cpState.bgCustom) {
        // photo wins: dedicated mode + inline !important (beats stylesheet !important)
        b.setAttribute("data-cpbg", "photo");
        b.classList.add("cp-has-photo");
        b.style.setProperty("--cp-photo", 'url("' + cpState.bgCustom + '")');
        b.style.setProperty("background-image", 'url("' + cpState.bgCustom + '")', "important");
        // zoom% + user position — NOT cover (cover forces crop, user can't move it)
        b.style.setProperty("background-size", zoom + "% auto", "important");
        b.style.setProperty("background-position", pos, "important");
        b.style.setProperty("background-repeat", "no-repeat", "important");
        b.style.setProperty("background-attachment", "scroll", "important");
      } else {
        b.setAttribute("data-cpbg", bg);
        b.classList.remove("cp-has-photo");
        b.style.removeProperty("--cp-photo");
        b.style.removeProperty("background-image");
        b.style.removeProperty("background-size");
        b.style.removeProperty("background-position");
        b.style.removeProperty("background-repeat");
        b.style.removeProperty("background-attachment");
        // presets: still honour zoom/pos so ghost/ocean pics can be moved too
        if (zoom !== 100 || px !== 50 || py !== 50) {
          const presetUrl = { cosmos: "bg-cosmos.jpg", ghost: "bg-ghost.jpg", ocean: "bg-ocean.jpg" }[bg];
          if (presetUrl) {
            b.style.setProperty("background-image", 'url("' + presetUrl + '")', "important");
            b.style.setProperty("background-size", zoom + "% auto", "important");
            b.style.setProperty("background-position", pos, "important");
            b.style.setProperty("background-repeat", "no-repeat", "important");
            b.style.setProperty("background-attachment", "scroll", "important");
          }
        }
      }
      document.querySelectorAll("#cpBgs .cp-bg").forEach((el) => {
        el.classList.toggle("active", (el.dataset.bg || "aurora") === bg && !cpState.bgCustom);
      });
      const clr = cpEl("cpBgClear");
      if (clr) clr.classList.toggle("hidden", !cpState.bgCustom);
    } catch (err) {
      console.warn("cpApplyBg", err);
    }
  }

  /* shrink upload → manageable data-URL (avoids CSS/localStorage failures) */
  function cpProcessImage(file) {
    return new Promise((resolve, reject) => {
      const rd = new FileReader();
      rd.onerror = () => reject(new Error("read"));
      rd.onload = () => {
        const img = new Image();
        img.onerror = () => resolve(String(rd.result)); // not decodable → keep raw
        img.onload = () => {
          try {
            const MAX = 1920;
            let w = img.naturalWidth || img.width;
            let h = img.naturalHeight || img.height;
            if (!w || !h) { resolve(String(rd.result)); return; }
            const scale = Math.min(1, MAX / Math.max(w, h));
            if (scale === 1 && rd.result.length < 1500000) { resolve(String(rd.result)); return; }
            w = Math.max(1, Math.round(w * scale));
            h = Math.max(1, Math.round(h * scale));
            const cv = document.createElement("canvas");
            cv.width = w; cv.height = h;
            const ctx = cv.getContext("2d");
            ctx.drawImage(img, 0, 0, w, h);
            // keep PNG alpha if source was png, else jpeg
            const isPng = /^data:image\/png/i.test(String(rd.result));
            const out = isPng ? cv.toDataURL("image/png") : cv.toDataURL("image/jpeg", 0.85);
            resolve(out);
          } catch (_) { resolve(String(rd.result)); }
        };
        img.src = String(rd.result);
      };
      rd.readAsDataURL(file);
    });
  }

  function cpStyleText(st) {
    const parts = [];
    if (st.fill) parts.push("background:" + st.fill + " !important");
    else if (st.grad) parts.push("background:" + st.grad + " !important");
    if (st.border) parts.push("border-color:" + st.border + " !important");
    if (st.text) parts.push("color:" + st.text + " !important");
    if (st.radius != null) parts.push("border-radius:" + st.radius + "px !important");
    if (st.opacity != null && st.opacity < 100) parts.push("opacity:" + (st.opacity / 100) + " !important");
    const g = st.glow || 0;
    if (g > 0) {
      const gc = st.glowC || st.border || "#22d3ee";
      parts.push("box-shadow:0 0 " + g + "px " + gc + ", 0 0 " + (g * 2) + "px " + gc + " !important");
    }
    if (st.scale && st.scale !== 100) {
      parts.push("transform:scale(" + (st.scale / 100) + ") !important");
      parts.push("transform-origin:center");
    }
    return parts.join(";");
  }

  function cpApplyOne(id) {
    const el = cpEl(id);
    if (!el) return;
    const st = cpState.els[id];
    // clear previous
    el.removeAttribute("style");
    el.classList.remove("cp-placed");
    if (!st) return;
    if (st.x != null && st.y != null) {
      el.classList.add("cp-placed");
      el.style.left = Math.round(st.x) + "px";
      el.style.top = Math.round(st.y) + "px";
    }
    const txt = cpStyleText(st);
    if (txt) {
      // apply via cssText merge with position
      const pos = el.getAttribute("style") || "";
      el.setAttribute("style", (pos ? pos + ";" : "") + txt);
    }
  }

  function cpApplyAll() {
    CP_ELEMENTS.forEach((e) => cpApplyOne(e.id));
    cpApplyBg();
  }

  function cpClearInline(id) {
    const el = cpEl(id);
    if (!el) return;
    el.removeAttribute("style");
    el.classList.remove("cp-placed");
  }

  /* --- element list UI --- */
  function cpRenderList() {
    const box = cpEl("cpElList");
    if (!box) return;
    box.innerHTML = "";
    CP_ELEMENTS.forEach((e) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "cp-el" + (cpSel === e.id ? " active" : "");
      b.dataset.id = e.id;
      b.setAttribute("role", "option");
      b.setAttribute("aria-selected", String(cpSel === e.id));
      b.innerHTML = '<span class="dot"></span><span>' + e.label + '</span><span class="grp">' + e.grp + "</span>";
      b.addEventListener("click", () => cpSelect(e.id));
      box.appendChild(b);
    });
  }

  function cpSelect(id) {
    cpSel = id;
    document.querySelectorAll(".cp-selected").forEach((n) => n.classList.remove("cp-selected"));
    const el = cpEl(id);
    if (el) el.classList.add("cp-selected");
    cpRenderList();
    const ed = cpEl("cpElEditor");
    const nm = cpEl("cpElName");
    const meta = CP_ELEMENTS.find((x) => x.id === id);
    if (ed) ed.classList.remove("hidden");
    if (nm) nm.textContent = (meta ? meta.label : id) + " — edit below, or drag it on screen";
    const st = cpState.els[id] || {};
    try {
      const sz = cpEl("cpSize"); if (sz) sz.value = st.scale || 100;
      const sv = cpEl("cpSizeVal"); if (sv) sv.textContent = (st.scale || 100) + "%";
      const op = cpEl("cpOp"); if (op) op.value = st.opacity || 100;
      const ov = cpEl("cpOpVal"); if (ov) ov.textContent = (st.opacity || 100) + "%";
      const gl = cpEl("cpGlow"); if (gl) gl.value = st.glow || 0;
      const gv = cpEl("cpGlowVal"); if (gv) gv.textContent = String(st.glow || 0);
      const rd = cpEl("cpRad"); if (rd) rd.value = st.radius != null ? st.radius : 12;
      const rv = cpEl("cpRadVal"); if (rv) rv.textContent = (st.radius != null ? st.radius : 12) + "px";
      const f = cpEl("cpFill"); if (f) f.value = cpToHex(st.fill, "#22d3ee");
      const bd = cpEl("cpBorder"); if (bd) bd.value = cpToHex(st.border, "#a855f7");
      const tx = cpEl("cpText"); if (tx) tx.value = cpToHex(st.text, "#ffffff");
      const gc = cpEl("cpGlowC"); if (gc) gc.value = cpToHex(st.glowC, "#22d3ee");
    } catch (_) {}
  }

  function cpToHex(v, fb) {
    if (!v) return fb;
    if (/^#[0-9a-fA-F]{6}$/.test(v)) return v;
    if (/^#[0-9a-fA-F]{3}$/.test(v)) {
      return "#" + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
    }
    // try canvas
    try {
      const d = document.createElement("canvas");
      d.width = d.height = 1;
      const ctx = d.getContext("2d");
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, 1, 1);
      const p = ctx.getImageData(0, 0, 1, 1).data;
      return "#" + [p[0], p[1], p[2]].map((n) => n.toString(16).padStart(2, "0")).join("");
    } catch (_) { return fb; }
  }

  function cpMutate(fn) {
    if (!cpSel) { toast("Pick an element first"); return; }
    const st = cpState.els[cpSel] || (cpState.els[cpSel] = {});
    fn(st);
    cpApplyOne(cpSel);
  }

  function cpBindEditor() {
    const bindR = (id, key, label, suffix) => {
      const el = cpEl(id);
      if (!el) return;
      el.addEventListener("input", () => {
        const v = parseInt(el.value, 10);
        const lab = cpEl(label);
        if (lab) lab.textContent = v + (suffix || "");
        cpMutate((st) => { st[key] = v; });
      });
    };
    bindR("cpSize", "scale", "cpSizeVal", "%");
    bindR("cpOp", "opacity", "cpOpVal", "%");
    bindR("cpGlow", "glow", "cpGlowVal", "");
    bindR("cpRad", "radius", "cpRadVal", "px");
    const bindC = (id, key) => {
      const el = cpEl(id);
      if (!el) return;
      el.addEventListener("input", () => {
        cpMutate((st) => { st[key] = el.value; if (key === "fill") st.grad = ""; });
      });
    };
    bindC("cpFill", "fill");
    bindC("cpBorder", "border");
    bindC("cpText", "text");
    bindC("cpGlowC", "glowC");
    const grads = cpEl("cpGrads");
    if (grads) grads.addEventListener("click", (e) => {
      const b = e.target.closest(".cp-grad");
      if (!b) return;
      const g = b.dataset.g;
      cpMutate((st) => {
        if (g === "none") { st.grad = ""; st.fill = ""; }
        else { st.grad = g; st.fill = ""; }
      });
    });
    const rst = cpEl("cpElReset");
    if (rst) rst.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (!cpSel) { toast("Pick an element from the list first"); return; }
      delete cpState.els[cpSel];
      cpClearInline(cpSel);
      cpSelect(cpSel);
      toast("Element reset");
    });
  }

  /* --- drag & drop on screen (click still works) --- */
  function cpBindDrag() {
    CP_ELEMENTS.forEach((e) => {
      const el = cpEl(e.id);
      if (el) el.setAttribute("data-cp-el", "");
    });

    document.addEventListener("pointerdown", (e) => {
      if (uiMorph !== 17) return;
      const t = e.target.closest("[data-cp-el]");
      if (!t) return;
      if (e.target.closest(".custom-panel")) return;
      const id = t.id;
      if (!id) return;
      const rect = t.getBoundingClientRect();
      // NO preventDefault — normal clicks must keep working
      cpDrag = { id, dx: e.clientX - rect.left, dy: e.clientY - rect.top, moved: false, sx: e.clientX, sy: e.clientY, el: t };
    }, { passive: true });

    document.addEventListener("pointermove", (e) => {
      if (!cpDrag) return;
      const d = Math.abs(e.clientX - cpDrag.sx) + Math.abs(e.clientY - cpDrag.sy);
      if (!cpDrag.moved && d > 6) {
        cpDrag.moved = true;
        cpDrag.el.classList.add("cp-dragging");
        try { cpDrag.el.setPointerCapture(e.pointerId); } catch (_) {}
        cpSelect(cpDrag.id);
      }
      if (!cpDrag.moved) return;
      e.preventDefault();
      const x = e.clientX - cpDrag.dx;
      const y = e.clientY - cpDrag.dy;
      const st = cpState.els[cpDrag.id] || (cpState.els[cpDrag.id] = {});
      st.x = Math.max(0, Math.min(window.innerWidth - 24, x));
      st.y = Math.max(0, Math.min(window.innerHeight - 24, y));
      cpApplyOne(cpDrag.id);
      cpDrag.el.classList.add("cp-dragging");
    }, { passive: false });

    const endDrag = (allowClick) => {
      if (!cpDrag) return;
      const { el, id, moved } = cpDrag;
      el.classList.remove("cp-dragging");
      cpDrag = null;
      if (moved) {
        const kill = (ev) => { ev.stopPropagation(); ev.preventDefault(); el.removeEventListener("click", kill, true); };
        el.addEventListener("click", kill, true);
        toast("Placed — hit Apply & Save");
      } else if (allowClick) {
        cpSelect(id);
      }
    };
    document.addEventListener("pointerup", () => endDrag(true));
    document.addEventListener("pointercancel", () => endDrag(false));
  }

  /* --- background upload --- */
  function cpBindBg() {
    const bgs = cpEl("cpBgs");
    if (bgs) bgs.addEventListener("click", (e) => {
      const b = e.target.closest(".cp-bg");
      if (!b) return;
      cpState.bg = b.dataset.bg || "aurora";
      cpState.bgCustom = "";
      cpApplyBg();
    });
    const file = cpEl("cpBgFile");
    if (file) file.addEventListener("change", () => {
      try {
        const f = file.files && file.files[0];
        if (!f) return;
        if (!/^image\//.test(f.type) && !/\.(png|jpe?g|webp|gif)$/i.test(f.name)) {
          toast("PNG / JPG / WEBP / GIF only");
          file.value = "";
          return;
        }
        if (f.size > 12 * 1024 * 1024) { toast("Max 12 MB image"); file.value = ""; return; }
        toast("Loading photo…");
        cpProcessImage(f).then((data) => {
          cpState.bgCustom = data;
          cpApplyBg();
          toast("Photo applied!  Apply & Save to keep it");
        }).catch(() => toast("Could not read image"));
      } catch (err) {
        console.warn("bg upload", err);
        toast("Upload failed — try another image");
      }
    });
    const clr = cpEl("cpBgClear");
    if (clr) clr.addEventListener("click", (ev) => {
      ev.stopPropagation();
      cpState.bgCustom = "";
      cpApplyBg();
      if (file) file.value = "";
      toast("Custom photo removed");
    });

    // zoom / move sliders
    const bindBgR = (id, key, lab, suffix) => {
      const el = cpEl(id);
      if (!el) return;
      el.addEventListener("input", () => {
        cpState[key] = parseInt(el.value, 10);
        const L = cpEl(lab);
        if (L) L.textContent = cpState[key] + (suffix || "");
        cpApplyBg();
      });
    };
    bindBgR("cpBgZoom", "bgZoom", "cpBgZoomVal", "%");
    bindBgR("cpBgX", "bgX", "cpBgXVal", "%");
    bindBgR("cpBgY", "bgY", "cpBgYVal", "%");

    // 🖐 drag background on screen (not on panel / not on placed elements)
    const dragBtn = cpEl("cpBgDrag");
    if (dragBtn) dragBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const on = document.body.classList.toggle("cp-bg-drag");
      dragBtn.classList.toggle("on", on);
      dragBtn.textContent = on ? "✋ Dragging ON — swipe the chat area" : "🖐 Drag background on screen";
      toast(on ? "Drag anywhere (not buttons) to move background" : "Background drag off");
    });
  }

  /* --- apply / reset / persistence --- */
  function cpSave() {
    try {
      localStorage.setItem(CP_LS, JSON.stringify(cpState));
      return true;
    } catch (_) {
      // quota — drop photo and retry once
      try {
        const keep = cpState.bgCustom;
        cpState.bgCustom = "";
        localStorage.setItem(CP_LS, JSON.stringify(cpState));
        toast("Photo too big for save — preset kept");
        return false;
      } catch (_) { return false; }
    }
  }
  function cpLoad() {
    try {
      const raw = localStorage.getItem(CP_LS);
      if (raw) {
        const parsed = JSON.parse(raw);
        cpState = Object.assign(JSON.parse(JSON.stringify(CP_DEFAULTS)), parsed);
        if (!cpState.els) cpState.els = {};
      }
    } catch (_) {}
    cpApplyAll();
  }

  function cpSetPanel(open) {
    const p = cpEl("customPanel");
    const fab = cpEl("cpReopen");
    if (p) {
      p.classList.toggle("hidden", !open);
      p.setAttribute("aria-hidden", String(!open));
    }
    if (fab) fab.classList.toggle("hidden", !open || uiMorph !== 17);
    if (open) {
      document.body.classList.add("cp-editing");
      cpRenderList();
      if (cpSel) cpSelect(cpSel);
    }
    // panel closed but theme stays ON — chat must remain usable
    if (!open) document.body.classList.remove("cp-editing");
  }

  /* drag background position by swiping on empty chat area */
  let bgDrag = null;
  function cpBindBgDrag() {
    document.addEventListener("pointerdown", (e) => {
      if (uiMorph !== 17 || !document.body.classList.contains("cp-bg-drag")) return;
      if (e.target.closest(".custom-panel") || e.target.closest("[data-cp-el]")) return;
      if (e.target.closest("input,textarea,select,button,a")) return;
      bgDrag = { x: e.clientX, y: e.clientY, bx: cpState.bgX || 50, by: cpState.bgY || 50, moved: false };
    }, { passive: true });
    document.addEventListener("pointermove", (e) => {
      if (!bgDrag) return;
      const dx = e.clientX - bgDrag.x;
      const dy = e.clientY - bgDrag.y;
      if (!bgDrag.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
      bgDrag.moved = true;
      // 1px ≈ 0.12% of viewport — feel natural
      cpState.bgX = Math.max(0, Math.min(100, Math.round(bgDrag.bx - dx * 0.12)));
      cpState.bgY = Math.max(0, Math.min(100, Math.round(bgDrag.by - dy * 0.12)));
      cpApplyBg();
    }, { passive: true });
    const end = () => {
      if (bgDrag && bgDrag.moved) toast("Background moved — Apply & Save");
      bgDrag = null;
    };
    document.addEventListener("pointerup", end);
    document.addEventListener("pointercancel", end);
  }

  function bindCustomStudio() {
    cpRenderList();
    cpBindEditor();
    cpBindDrag();
    cpBindBg();
    cpBindBgDrag();

    const apply = cpEl("cpApply");
    if (apply) apply.addEventListener("click", (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const ok = cpSave();
      toast(ok ? "🎨 Custom theme applied & saved" : "Saved (without photo)");
      document.body.classList.remove("cp-editing");
    });
    const ra = cpEl("cpResetAll");
    if (ra) ra.addEventListener("click", (ev) => {
      ev.stopPropagation();
      cpState = JSON.parse(JSON.stringify(CP_DEFAULTS));
      CP_ELEMENTS.forEach((e) => cpClearInline(e.id));
      cpSel = null;
      const ed = cpEl("cpElEditor"); if (ed) ed.classList.add("hidden");
      document.querySelectorAll(".cp-selected").forEach((n) => n.classList.remove("cp-selected"));
      cpRenderList();
      cpApplyBg();
      try { localStorage.removeItem(CP_LS); } catch (_) {}
      const f = cpEl("cpBgFile"); if (f) f.value = "";
      toast("All reset to default");
    });
    const close = cpEl("customClose");
    if (close) close.addEventListener("click", () => cpSetPanel(false));
    const reopen = cpEl("cpReopen");
    if (reopen) reopen.addEventListener("click", () => cpSetPanel(true));

    cpLoad();
  }

  /* enter/leave edit mode helpers (called from applyMorph) */
  function cpEnterEdit() {
    document.body.classList.add("cp-editing");
    cpRenderList();
    cpApplyAll();
  }
  function cpLeaveEdit() {
    const b = document.body;
    b.classList.remove("cp-editing");
    b.classList.remove("cp-bg-drag");
    document.querySelectorAll(".cp-selected").forEach((n) => n.classList.remove("cp-selected"));
    // Custom bg must NOT leak into Ghost / Ocean / Normal
    try {
      b.classList.remove("cp-has-photo");
      b.style.removeProperty("--cp-photo");
      b.style.removeProperty("background-image");
      b.style.removeProperty("background-size");
      b.style.removeProperty("background-position");
      b.style.removeProperty("background-repeat");
      b.style.removeProperty("background-attachment");
      b.removeAttribute("data-cpbg");
      const db = document.getElementById("cpBgDrag");
      if (db) { db.classList.remove("on"); db.textContent = "🖐 Drag background on screen"; }
    } catch (_) {}
  }

  /* ---------- Mega Pack 7 binds: agent / url / magic / tools ---------- */
  (function bindMega7() {
    const ab = document.getElementById("agentBtn");
    if (ab) ab.addEventListener("click", () => setAgent(!agentOn));
    const at = document.getElementById("agentToolBtn");
    if (at) at.addEventListener("click", () => { setAgent(!agentOn); if (typeof closeToolsMenu === "function") closeToolsMenu(); });
    const uc = document.getElementById("urlChatBtn");
    if (uc) uc.addEventListener("click", () => {
      input.focus();
      toast("Paste any link in the chat — a \u201cRead & chat\u201d chip will appear. Click it and ask away!", "ok");
    });
    const ut = document.getElementById("urlChatToolBtn");
    if (ut) ut.addEventListener("click", () => {
      input.focus();
      if (typeof closeToolsMenu === "function") closeToolsMenu();
      toast("Paste any link in the chat — a \u201cRead & chat\u201d chip will appear", "ok");
    });
    const mb = document.getElementById("magicBtn");
    if (mb) mb.addEventListener("click", () => magicPrompt());
    // v40: UI morph button
    const morphB = document.getElementById("morphBtn");
    if (morphB) morphB.addEventListener("click", cycleMorph);
    const morphT = document.getElementById("morphToolBtn");
    if (morphT) morphT.addEventListener("click", () => {
      try {
        const menu = document.getElementById("toolsMenu");
        const tog = document.getElementById("toolsToggle");
        if (menu) menu.classList.remove("open");
        if (tog) tog.setAttribute("aria-expanded", "false");
      } catch (_) {}
      cycleMorph();
    });
    // restore persisted morph (0..3)
    try {
      const saved = parseInt(localStorage.getItem("sea_ai_morph_v1") || "0", 10);
      if (saved >= 1 && saved <= 17) applyMorph(saved, true);
    } catch (_) {}
    bindCustomStudio();
    try { if (localStorage.getItem("sea_ai_hud_v1") === "1") { hudOn = false; setHud(true); } } catch (_) {}
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === "A" || e.key === "a") && !(e.target && e.target.closest && e.target.closest(".cmdk-input"))) {
        e.preventDefault();
        setAgent(!agentOn);
      }
    }, true);
  })();

  /* ---------- All Functions directory (v34) ---------- */
  (function bindFuncsDir() {
    const openFuncs = () => { closeSidebar(); openModal($("#funcsModal")); };
    const fb = document.getElementById("funcsBtn");
    if (fb) fb.addEventListener("click", openFuncs);
    const ft = document.getElementById("funcsToolBtn");
    if (ft) ft.addEventListener("click", () => {
      try {
        const menu = document.getElementById("toolsMenu");
        const tog = document.getElementById("toolsToggle");
        if (menu) menu.classList.remove("open");
        if (tog) tog.setAttribute("aria-expanded", "false");
      } catch (_) {}
      openFuncs();
    });

    // Card actions — run inside try/catch so one bad action never breaks the modal
    const grid = document.getElementById("funcsGrid");
    if (grid) grid.addEventListener("click", (e) => {
      const card = e.target.closest(".func-card");
      if (!card) return;
      const fn = card.dataset.func || "";
      try {
        switch (fn) {
          case "newchat": closeModal($("#funcsModal")); newChat(); break;
          case "agent": closeModal($("#funcsModal")); setAgent(!agentOn); break;
          case "magic": closeModal($("#funcsModal")); input.focus(); magicPrompt(); break;
          case "url": closeModal($("#funcsModal")); input.focus(); toast("Paste any link in the chat — a “Read & chat” chip will appear", "ok"); break;
          case "research": closeModal($("#funcsModal")); setResearch(!researchOn); break;
          case "web": closeModal($("#funcsModal")); setWeb(!webOn); break;
          case "call": closeModal($("#funcsModal")); startCall(); break;
          case "tts": closeModal($("#funcsModal")); ttsBtn.click(); break;
          case "mic": closeModal($("#funcsModal")); micBtn.click(); break;
          case "image": closeModal($("#funcsModal")); input.focus(); toast("Describe the image you want — e.g. “a neon dolphin over a cyber city”", "ok"); break;
          case "video": closeModal($("#funcsModal")); input.focus(); toast("Describe the video — e.g. “ocean waves at sunset, 8 seconds”", "ok"); break;
          case "gallery": closeModal($("#funcsModal")); openGallery(); break;
          case "cmdk": closeModal($("#funcsModal")); openCmdk(); break;
          case "export": closeModal($("#funcsModal")); exportBtn.click(); break;
          case "projects": closeModal($("#funcsModal")); openProjectsManager(); break;
          case "memory": closeModal($("#funcsModal")); openModal($("#memoryModal")); break;
          case "stats": closeModal($("#funcsModal")); renderDashboard(); openModal(dashModal); break;
          case "prompts": closeModal($("#funcsModal")); renderPrompts(); openModal($("#promptModal")); break;
          case "shortcuts": closeModal($("#funcsModal")); openModal($("#shortcutsModal")); break;
          case "style": closeModal($("#funcsModal")); { const st = document.getElementById("styleToggleBtn"); if (st) st.click(); } break;
          case "sidebar": closeModal($("#funcsModal")); toggleSidebar(); break;
          case "hero": closeModal($("#funcsModal")); { const ht = document.getElementById("heroToggleBtn"); if (ht) ht.click(); } break;
          default: closeModal($("#funcsModal"));
        }
      } catch (err) {
        console.error("funcs action failed:", fn, err);
        closeModal($("#funcsModal"));
        toast("Opened — check the topbar or sidebar", "ok");
      }
    });

  })();

  /* ---------- Style bar toggle (composer button next to mic) ---------- */
  (function bindStyleToggle() {
    const btn = document.getElementById("styleToggleBtn");
    const bar = document.getElementById("styleBar");
    if (!btn || !bar) return;
    const setOpen = (open) => {
      bar.classList.toggle("hidden", !open);
      bar.setAttribute("aria-hidden", open ? "false" : "true");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.classList.toggle("active-tts", open);
    };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      setOpen(bar.classList.contains("hidden"));
    });
    // close when a style chip is chosen (keep UI tight)
    bar.addEventListener("click", (e) => {
      if (e.target.closest(".style-chip")) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !bar.classList.contains("hidden")) setOpen(false);
    });
    setOpen(false);
  })();

  /* ---------- Welcome hero dismiss / restore ---------- */
  (function bindHero() {
    const dismiss = document.getElementById("heroDismiss");
    const restore = document.getElementById("heroRestore");
    const toggleBtn = document.getElementById("heroToggleBtn");
    if (dismiss) dismiss.addEventListener("click", (e) => {
      e.stopPropagation();
      setHeroHidden(true);
    });
    if (restore) restore.addEventListener("click", (e) => {
      e.stopPropagation();
      setHeroHidden(false);
    });
    if (toggleBtn) toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setHeroHidden(!heroHidden());
    });
    syncHeroUI();
  })();

  /* ---------- Knowledge Base ---------- */
  async function extractKbText(file) {
    const name = file.name;
    const ext = (name.split(".").pop() || "").toLowerCase();
    if (["txt", "md", "markdown", "csv", "json", "html", "text", "tsv"].includes(ext) || (file.type || "").startsWith("text/")) {
      if (file.size > 400 * 1024) throw new Error("Too large (max 400KB text)");
      return await file.text();
    }
    if (ext === "docx" || ext === "doc") {
      if (file.size > 2 * 1024 * 1024) throw new Error("DOCX too large (max 2MB)");
      const buf = await file.arrayBuffer();
      return await extractDocxText(buf);
    }
    if (ext === "pdf") {
      if (file.size > 5 * 1024 * 1024) throw new Error("PDF too large (max 5MB)");
      const buf = await file.arrayBuffer();
      return await extractPdfText(buf);
    }
    throw new Error("Unsupported type ." + ext);
  }

  function renderKbList() {
    const listEl = $("#kbList");
    const empty = $("#kbEmpty");
    if (!listEl) return;
    listEl.innerHTML = "";
    if (empty) empty.classList.toggle("hidden", kbDocs.length > 0);
    kbDocs.forEach((d) => {
      const el = document.createElement("div");
      el.className = "kb-item";
      const kb = Math.max(1, Math.round((d.text || "").length / 1000));
      el.innerHTML = `<div class="kb-main">
          <div class="kb-name">${escapeHtml(d.name)}</div>
          <div class="kb-meta">${kb}k chars · ${d.enabled ? "active" : "paused"}</div>
        </div>
        <button class="kb-tog${d.enabled ? " on" : ""}" title="Toggle">${d.enabled ? "ON" : "OFF"}</button>
        <button class="kb-del" title="Remove"><svg class="ic" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>`;
      const tog = el.querySelector(".kb-tog");
      if (tog) tog.addEventListener("click", () => {
        d.enabled = !d.enabled;
        save(); renderKbList();
        toast(d.enabled ? "Document active" : "Document paused", "ok");
      });
      const del = el.querySelector(".kb-del");
      if (del) del.addEventListener("click", () => {
        kbDocs = kbDocs.filter((x) => x.id !== d.id);
        save(); renderKbList();
        toast("Document removed", "ok");
      });
      listEl.appendChild(el);
    });
  }

  async function kbAddFiles(files) {
    let added = 0;
    for (const f of Array.from(files || [])) {
      try {
        const text = await extractKbText(f);
        if (!text || !text.trim()) throw new Error("empty");
        // avoid dup names
        kbDocs = kbDocs.filter((x) => x.name !== f.name);
        kbDocs.unshift({ id: uid(), name: f.name, text: text.slice(0, 200000), enabled: true, addedAt: Date.now() });
        added++;
      } catch (e) {
        toast(f.name + ": " + (e && e.message ? e.message : "read failed"), "err");
      }
    }
    if (added) {
      save(); renderKbList();
      toast(added + " document" + (added > 1 ? "s" : "") + " added to Knowledge", "ok");
    }
  }

  function kbChunks(text) {
    const t = String(text || "").trim();
    if (!t) return [];
    const out = [];
    const size = 900;
    for (let i = 0; i < t.length; i += size - 100) out.push(t.slice(i, i + size));
    return out.slice(0, 40);
  }

  function kbContext(query) {
    try {
      const active = kbDocs.filter((d) => d.enabled && d.text);
      if (!active.length) return "";
      const q = String(query || "").toLowerCase();
      const words = q.split(/[^a-z0-9\u0600-\u06ff]+/i).filter((w) => w.length > 2).slice(0, 24);
      if (!words.length) return "";
      const scored = [];
      active.forEach((d) => {
        kbChunks(d.text).forEach((ch) => {
          const low = ch.toLowerCase();
          let score = 0;
          words.forEach((w) => {
            if (low.includes(w)) score++;
          });
          if (score > 0) scored.push({ score, ch, name: d.name });
        });
      });
      scored.sort((a, b) => b.score - a.score);
      const top = scored.slice(0, 3).filter((x) => x.score >= 2);
      if (!top.length) return "";
      return "\n\n--- KNOWLEDGE BASE (user documents) ---\n" +
        top.map((x, i) => "[Doc " + (i + 1) + " · " + x.name + "]\n" + x.ch).join("\n\n") +
        "\n---\nUse these excerpts when relevant. If none apply, ignore them.";
    } catch (_) { return ""; }
  }

  /* ---------- Persona Studio ---------- */
  function refreshPersonaOptions() {
    if (!personaSelect) return;
    const prev = personaSelect.value;
    // remove old custom options
    Array.from(personaSelect.options).forEach((o) => {
      if (o.value.startsWith("custom:")) o.remove();
    });
    customPersonas.forEach((cp) => {
      const o = document.createElement("option");
      o.value = "custom:" + cp.id;
      o.textContent = cp.name;
      personaSelect.appendChild(o);
    });
    // restore selection if still valid
    if (prev && Array.from(personaSelect.options).some((o) => o.value === prev)) {
      personaSelect.value = prev;
    } else if (prev && prev.startsWith("custom:")) {
      personaSelect.value = "sea";
    }
  }

  function renderCpList() {
    const listEl = $("#cpList");
    const empty = $("#cpEmpty");
    if (!listEl) return;
    listEl.innerHTML = "";
    if (empty) empty.classList.toggle("hidden", customPersonas.length > 0);
    customPersonas.forEach((cp) => {
      const el = document.createElement("div");
      el.className = "kb-item";
      el.innerHTML = `<div class="cp-badge">${escapeHtml((cp.name || "?").slice(0, 1).toUpperCase())}</div>
        <div class="kb-main">
          <div class="kb-name">${escapeHtml(cp.name)}</div>
          <div class="kb-meta">${escapeHtml((cp.instructions || "").slice(0, 70))}${(cp.instructions || "").length > 70 ? "…" : ""}</div>
        </div>
        <button class="kb-tog" title="Use now">Use</button>
        <button class="cp-del" title="Delete"><svg class="ic" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>`;
      const use = el.querySelector(".kb-tog");
      if (use) use.addEventListener("click", () => {
        refreshPersonaOptions();
        personaSelect.value = "custom:" + cp.id;
        save();
        toast("Persona → " + cp.name, "ok");
      });
      const del = el.querySelector(".cp-del");
      if (del) del.addEventListener("click", () => {
        customPersonas = customPersonas.filter((x) => x.id !== cp.id);
        save(); refreshPersonaOptions(); renderCpList();
        if (personaSelect.value === "custom:" + cp.id) personaSelect.value = "sea";
        toast("Persona deleted", "ok");
      });
      listEl.appendChild(el);
    });
  }

  function bindStudioUI() {
    // tabs
    const tabs = document.querySelectorAll(".studio-tabs .stab");
    tabs.forEach((t) => {
      t.addEventListener("click", () => {
        tabs.forEach((x) => x.classList.remove("active"));
        t.classList.add("active");
        const id = t.getAttribute("data-tab");
        document.querySelectorAll(".studio-tab").forEach((panel) => {
          panel.classList.toggle("hidden", panel.id !== "tab-" + id);
        });
        if (id === "kb") renderKbList();
        if (id === "persona") renderCpList();
        if (id === "remind") renderRemList();
        if (id === "chain") renderChainList();
      });
    });

    // KB upload
    const kbDrop = $("#kbDrop");
    const kbInput = $("#kbInput");
    if (kbDrop && kbInput) {
      kbDrop.addEventListener("click", () => kbInput.click());
      kbDrop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); kbInput.click(); } });
      kbInput.addEventListener("change", () => {
        if (kbInput.files && kbInput.files.length) kbAddFiles(kbInput.files);
        kbInput.value = "";
      });
      kbDrop.addEventListener("dragover", (e) => { e.preventDefault(); kbDrop.style.borderColor = "var(--a1)"; });
      kbDrop.addEventListener("dragleave", () => { kbDrop.style.borderColor = ""; });
      kbDrop.addEventListener("drop", (e) => {
        e.preventDefault();
        kbDrop.style.borderColor = "";
        if (e.dataTransfer && e.dataTransfer.files) kbAddFiles(e.dataTransfer.files);
      });
    }

    // Persona create
    const cpCreate = $("#cpCreateBtn");
    if (cpCreate) cpCreate.addEventListener("click", () => {
      const nameEl = $("#cpName");
      const instrEl = $("#cpInstr");
      const name = nameEl ? nameEl.value.trim().slice(0, 32) : "";
      const instructions = instrEl ? instrEl.value.trim().slice(0, 600) : "";
      if (!name) { toast("Persona name required", "err"); return; }
      if (!instructions) { toast("Add instructions for the persona", "err"); return; }
      customPersonas.push({ id: uid(), name, instructions });
      if (nameEl) nameEl.value = "";
      if (instrEl) instrEl.value = "";
      save(); refreshPersonaOptions(); renderCpList();
      toast("Persona \"" + name + "\" created — select it in top bar", "ok");
    });

    // Data analyzer
    const dataAnalyze = $("#dataAnalyzeBtn");
    if (dataAnalyze) dataAnalyze.addEventListener("click", () => analyzeCsv());
    const dataFile = $("#dataFile");
    if (dataFile) dataFile.addEventListener("change", async () => {
      const f = dataFile.files && dataFile.files[0];
      if (!f) return;
      try {
        const txt = await f.text();
        const di = $("#dataInput");
        if (di) di.value = txt;
        analyzeCsv();
      } catch (_) { toast("Could not read file", "err"); }
      dataFile.value = "";
    });
    const dataAsk = $("#dataAskBtn");
    if (dataAsk) dataAsk.addEventListener("click", () => {
      const out = $("#dataOut");
      if (!out || out.classList.contains("hidden")) return;
      const summary = out.getAttribute("data-summary") || "";
      if (!summary) return;
      closeModal($("#studioModal"));
      input.value = "Analyze this data and give 3 key insights:\n\n" + summary;
      autoGrow();
      sendMessage();
    });

    // Reminders
    const remAdd = $("#remAddBtn");
    if (remAdd) remAdd.addEventListener("click", () => addReminderFromUI());
    const remInput = $("#remWhen");
    if (remInput) remInput.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addReminderFromUI(); } });

    // Chains
    const chainSave = $("#chainSaveBtn");
    if (chainSave) chainSave.addEventListener("click", () => {
      const nameEl = $("#chainName");
      const stepsEl = $("#chainSteps");
      const name = nameEl ? nameEl.value.trim().slice(0, 40) : "";
      const raw = stepsEl ? stepsEl.value : "";
      const steps = raw.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
        const m = l.match(/^(?:step\s*\d+\s*[:.\-]\s*)?([\s\S]+)$/i);
        return { template: (m ? m[1] : l).slice(0, 500) };
      }).filter((x) => x.template);
      if (!name) { toast("Chain name required", "err"); return; }
      if (!steps.length) { toast("Add at least one step (one per line)", "err"); return; }
      chains.push({ id: uid(), name, steps });
      if (nameEl) nameEl.value = "";
      if (stepsEl) stepsEl.value = "";
      save(); renderChainList();
      toast("Chain saved — click Run", "ok");
    });
  }

  /* ---------- Data Analyzer ---------- */
  function parseCsv(text) {
    const lines = String(text || "").trim().split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) throw new Error("Need header + at least 1 data row");
    const delim = (lines[0].match(/\t/g) || []).length > (lines[0].match(/,/g) || []).length ? "\t" : ",";
    const split = (line) => {
      const out = [];
      let cur = "", inQ = false;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (c === '"') { inQ = !inQ; continue; }
        if (c === delim && !inQ) { out.push(cur.trim()); cur = ""; continue; }
        cur += c;
      }
      out.push(cur.trim());
      return out;
    };
    const headers = split(lines[0]).map((h, i) => h || ("col" + (i + 1)));
    const rows = lines.slice(1).map(split);
    return { headers, rows };
  }

  function analyzeCsv() {
    const di = $("#dataInput");
    const out = $("#dataOut");
    if (!di || !out) return;
    try {
      const { headers, rows } = parseCsv(di.value);
      if (!rows.length) throw new Error("No data rows");
      const colCount = headers.length;
      // classify columns
      const cols = headers.map((h, ci) => {
        const vals = rows.map((r) => r[ci]).filter((v) => v !== undefined && v !== "");
        const nums = vals.map((v) => Number(String(v).replace(/[,%\s]/g, ""))).filter((n) => !isNaN(n) && String(v0(vals)) !== "");
        const numeric = vals.length > 0 && nums.length >= vals.length * 0.7 && vals.every((v) => v !== "" && !isNaN(Number(String(v).replace(/[,%\s]/g, ""))));
        function v0(a) { return a[0]; }
        return { name: h, vals, nums: vals.map((v) => Number(String(v).replace(/[,%\s]/g, ""))).filter((n) => !isNaN(n)), numeric };
      });
      const numCols = cols.filter((c) => c.numeric && c.nums.length >= 2);
      const catCols = cols.filter((c) => !c.numeric && c.vals.length >= 1);

      // stats HTML
      let html = `<div class="data-stats">
        <div class="dstat"><div class="dk">Rows</div><div class="dv">${rows.length}</div></div>
        <div class="dstat"><div class="dk">Columns</div><div class="dv">${colCount}</div></div>
        <div class="dstat"><div class="dk">Numeric</div><div class="dv">${numCols.length}</div></div>
        <div class="dstat"><div class="dk">Text</div><div class="dv">${catCols.length}</div></div>
      </div>`;

      // numeric column stats + bars
      if (numCols.length) {
        html += '<div class="data-cols">';
        numCols.slice(0, 6).forEach((c) => {
          const sorted = c.nums.slice().sort((a, b) => a - b);
          const sum = c.nums.reduce((a, b) => a + b, 0);
          const mean = sum / c.nums.length;
          const median = sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
          const min = sorted[0], max = sorted[sorted.length - 1];
          // top value bars (distribution buckets)
          const buckets = {};
          c.nums.forEach((n) => { const k = String(n); buckets[k] = (buckets[k] || 0) + 1; });
          const top = Object.entries(buckets).sort((a, b) => b[1] - a[1]).slice(0, 6);
          const maxB = Math.max(...top.map((t) => t[1]), 1);
          html += `<div class="dcol">
            <h5>${escapeHtml(c.name)}</h5>
            <div class="dmeta">mean <b>${round2(mean)}</b> · median <b>${round2(median)}</b> · min <b>${round2(min)}</b> · max <b>${round2(max)}</b> · sum <b>${round2(sum)}</b></div>
            ${top.map(([k, v]) => `<div class="dbar-row"><span class="dl">${escapeHtml(k.slice(0, 12))}</span><div class="dtrack"><div class="dfill" style="width:${Math.round((v / maxB) * 100)}%"></div></div><span class="dv">${v}</span></div>`).join("")}
          </div>`;
        });
        html += "</div>";
      }

      // categorical top values
      if (catCols.length && !numCols.length) {
        html += '<div class="data-cols">';
        catCols.slice(0, 4).forEach((c) => {
          const buckets = {};
          c.vals.forEach((v) => { buckets[v] = (buckets[v] || 0) + 1; });
          const top = Object.entries(buckets).sort((a, b) => b[1] - a[1]).slice(0, 6);
          const maxB = Math.max(...top.map((t) => t[1]), 1);
          html += `<div class="dcol"><h5>${escapeHtml(c.name)}</h5>
            ${top.map(([k, v]) => `<div class="dbar-row"><span class="dl">${escapeHtml(String(k).slice(0, 12))}</span><div class="dtrack"><div class="dfill" style="width:${Math.round((v / maxB) * 100)}%"></div></div><span class="dv">${v}</span></div>`).join("")}
          </div>`;
        });
        html += "</div>";
      }

      // sample table
      html += '<div class="data-table-wrap"><table class="data-table"><thead><tr>' +
        headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("") +
        "</tr></thead><tbody>" +
        rows.slice(0, 8).map((r) => "<tr>" + headers.map((_, i) => `<td>${escapeHtml(r[i] || "")}</td>`).join("") + "</tr>").join("") +
        "</tbody></table></div>";

      out.innerHTML = html;
      out.classList.remove("hidden");
      out.setAttribute("data-summary", buildDataSummary(headers, rows, numCols));
      const askBtn = $("#dataAskBtn");
      if (askBtn) askBtn.classList.remove("hidden");
      toast("Analyzed " + rows.length + " rows", "ok");
    } catch (e) {
      toast(e && e.message ? e.message : "Could not parse CSV", "err");
    }
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  function buildDataSummary(headers, rows, numCols) {
    let s = "CSV data (" + rows.length + " rows, " + headers.length + " columns)\n";
    s += "Columns: " + headers.join(", ") + "\n";
    numCols.slice(0, 5).forEach((c) => {
      const sum = c.nums.reduce((a, b) => a + b, 0);
      s += c.name + ": mean=" + round2(sum / c.nums.length) + ", min=" + Math.min(...c.nums) + ", max=" + Math.max(...c.nums) + "\n";
    });
    s += "First rows:\n" + rows.slice(0, 5).map((r) => r.join(",")).join("\n");
    return s.slice(0, 2500);
  }

  /* ---------- Reminders ---------- */
  function parseWhen(str) {
    const t = String(str || "").trim().toLowerCase();
    if (!t) return null;
    const now = Date.now();
    let m;
    // in N minutes/hours/days
    m = t.match(/in\s+(\d{1,4})\s*(m|min|mins|minutes?|h|hrs?|hours?|d|days?)\b/i);
    if (m) {
      const n = parseInt(m[1], 10);
      const u = m[2].toLowerCase();
      let ms = n * 60000;
      if (u.startsWith("h")) ms = n * 3600000;
      else if (u.startsWith("d")) ms = n * 86400000;
      return now + ms;
    }
    // at 7pm / at 19:30
    m = t.match(/(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/);
    if (m && !/in\s+/i.test(t)) {
      let hh = parseInt(m[1], 10);
      const mm = m[2] ? parseInt(m[2], 10) : 0;
      const ap = m[3];
      if (ap === "pm" && hh < 12) hh += 12;
      if (ap === "am" && hh === 12) hh = 0;
      const d = new Date(now);
      d.setHours(hh, mm, 0, 0);
      if (d.getTime() <= now) d.setDate(d.getDate() + 1);
      return d.getTime();
    }
    // tomorrow morning-ish
    if (/tomorrow/.test(t)) {
      const d = new Date(now);
      d.setDate(d.getDate() + 1);
      const hm = t.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
      if (hm) {
        let hh = parseInt(hm[1], 10);
        const mm = hm[2] ? parseInt(hm[2], 10) : 9;
        const ap = hm[3];
        if (ap === "pm" && hh < 12) hh += 12;
        if (ap === "am" && hh === 12) hh = 0;
        d.setHours(hh, mm, 0, 0);
      } else d.setHours(9, 0, 0, 0);
      return d.getTime();
    }
    return null;
  }

  function addReminder(text, dueAt) {
    if (!text || !dueAt) return null;
    const r = { id: uid(), text: String(text).slice(0, 200), dueAt: Number(dueAt), done: false, createdAt: Date.now() };
    reminders.unshift(r);
    reminders = reminders.slice(0, 50);
    save();
    return r;
  }

  function addReminderFromUI() {
    const textEl = $("#remInput");
    const whenEl = $("#remWhen");
    const text = textEl ? textEl.value.trim() : "";
    const when = whenEl ? whenEl.value.trim() : "";
    if (!text) { toast("What should I remind you?", "err"); return; }
    const due = parseWhen(when);
    if (!due) { toast("Could not understand time — try 'in 20 minutes' or 'at 7pm'", "err"); return; }
    addReminder(text, due);
    if (textEl) textEl.value = "";
    if (whenEl) whenEl.value = "";
    renderRemList();
    toast("Reminder set — I'll notify you", "ok");
  }

  function fmtWhen(ts) {
    const diff = ts - Date.now();
    if (diff <= 0) return "due now";
    const mins = Math.round(diff / 60000);
    if (mins < 60) return "in " + mins + "m";
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return "in " + hrs + "h";
    return "in " + Math.round(hrs / 24) + "d";
  }

  function renderRemList() {
    const listEl = $("#remList");
    const empty = $("#remEmpty");
    if (!listEl) return;
    listEl.innerHTML = "";
    const pending = reminders.filter((r) => !r.done);
    if (empty) empty.classList.toggle("hidden", reminders.length > 0);
    reminders.forEach((r) => {
      const el = document.createElement("div");
      el.className = "kb-item" + (r.done ? " done" : "");
      el.innerHTML = `<button class="rem-check${r.done ? " on" : ""}" title="Toggle done">${r.done ? "✓" : ""}</button>
        <div class="kb-main">
          <div class="kb-name">${escapeHtml(r.text)}</div>
          <div class="kb-meta rem-when">${r.done ? "done" : (r.dueAt <= Date.now() ? "overdue · " : "") + new Date(r.dueAt).toLocaleString() + " · " + fmtWhen(r.dueAt)}</div>
        </div>
        <button class="rem-del" title="Delete"><svg class="ic" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>`;
      const chk = el.querySelector(".rem-check");
      if (chk) chk.addEventListener("click", () => {
        r.done = !r.done;
        save(); renderRemList();
      });
      const del = el.querySelector(".rem-del");
      if (del) del.addEventListener("click", () => {
        reminders = reminders.filter((x) => x.id !== r.id);
        save(); renderRemList();
      });
      listEl.appendChild(el);
    });
    if (pending.length) { /* silent */ }
  }

  function tickReminders() {
    try {
      let fired = false;
      reminders.forEach((r) => {
        if (!r.done && r.dueAt <= Date.now()) {
          r.done = true;
          fired = true;
          toast("⏰ Reminder: " + r.text, "ok");
          notifyReply("SEA AI Reminder", r.text);
        }
      });
      if (fired) {
        save();
        if ($("#remList") && !$("#remList").closest(".hidden")) renderRemList();
      }
    } catch (_) {}
  }

  // smart detect in sendMessage: "remind me ... in X" / "at Y"
  function trySmartReminder(text) {
    const t = String(text || "").trim();
    if (!/\bremind\s+me\b/i.test(t)) return false;
    const m = t.match(/remind\s+me\s+(?:to\s+)?(.+?)\s+(?:in|at|by)\s+(.+)$/i);
    if (!m) return false;
    const due = parseWhen(m[2]);
    if (!due || due < Date.now() + 30000) return false;
    addReminder(m[1], due);
    renderRemList();
    toast("⏰ Reminder set: " + m[1].slice(0, 40) + " · " + fmtWhen(due), "ok");
    notifyReply("Reminder set", m[1] + " — " + fmtWhen(due));
    return true; // caller should NOT send to AI
  }

  /* ---------- Prompt Chains ---------- */
  function renderChainList() {
    const listEl = $("#chainList");
    const empty = $("#chainEmpty");
    if (!listEl) return;
    listEl.innerHTML = "";
    if (empty) empty.classList.toggle("hidden", chains.length > 0);
    chains.forEach((ch) => {
      const el = document.createElement("div");
      el.className = "kb-item";
      el.innerHTML = `<div class="kb-main">
          <div class="kb-name">${escapeHtml(ch.name)}</div>
          <div class="kb-meta">${ch.steps.length} step${ch.steps.length === 1 ? "" : "s"} · ${escapeHtml(ch.steps[0].template.slice(0, 40))}…</div>
        </div>
        <button class="ch-go">▶ Run</button>
        <button class="ch-del" title="Delete"><svg class="ic" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>`;
      const go = el.querySelector(".ch-go");
      if (go) go.addEventListener("click", (e) => {
        e.stopPropagation();
        runChain(ch);
      });
      const del = el.querySelector(".ch-del");
      if (del) del.addEventListener("click", (e) => {
        e.stopPropagation();
        chains = chains.filter((x) => x.id !== ch.id);
        save(); renderChainList();
        toast("Chain deleted", "ok");
      });
      listEl.appendChild(el);
    });
  }

  async function runChain(chain) {
    if (streaming) { toast("Wait for reply to finish first", "err"); return; }
    const inputText = window.prompt("Chain input for \"" + chain.name + "\":", "");
    if (inputText === null) return;
    const out = $("#chainRunOut");
    if (!out) return;
    out.classList.remove("hidden");
    let prev = inputText;
    out.innerHTML = `<div class="chain-step"><div class="cs-label">Input</div><div class="cs-body">${escapeHtml(inputText || "(empty)")}</div></div>` +
      chain.steps.map((st, i) => `<div class="chain-step pending" id="chstep-${i}"><div class="cs-label">Step ${i + 1}</div><div class="cs-body">Running…</div></div>`).join("");
    for (let i = 0; i < chain.steps.length; i++) {
      const tpl = chain.steps[i].template;
      const filled = tpl.replace(/\{\{input\}\}/g, inputText).replace(/\{\{prev\}\}/g, prev);
      const stepEl = $("#chstep-" + i);
      try {
        const ans = await askAI([{ role: "user", content: filled }], []);
        prev = String(ans || "").trim() || prev;
        if (stepEl) {
          stepEl.classList.remove("pending");
          const body = stepEl.querySelector(".cs-body");
          if (body) body.textContent = prev.slice(0, 4000);
        }
      } catch (e) {
        if (stepEl) {
          stepEl.classList.remove("pending");
          const body = stepEl.querySelector(".cs-body");
          if (body) body.textContent = "Error: " + (e && e.message ? e.message : "failed");
        }
        break;
      }
    }
    // final: offer insert into chat
    const acts = document.createElement("div");
    acts.className = "ch-acts";
    const useBtn = document.createElement("button");
    useBtn.className = "btn-grad";
    useBtn.textContent = "Insert final result into chat";
    useBtn.addEventListener("click", () => {
      input.value = prev;
      autoGrow();
      closeModal($("#studioModal"));
      input.focus();
      toast("Result inserted — press Enter to send", "ok");
    });
    acts.appendChild(useBtn);
    out.appendChild(acts);
    toast("Chain finished (" + chain.steps.length + " steps)", "ok");
  }

  /* ---------- IMAGE STYLES + PROMPT ENHANCER ---------- */
  const STYLE_MAP = {
    auto: "",
    photo: ", photorealistic, 8k uhd, dslr, film grain, sharp focus, natural lighting",
    anime: ", anime style, vibrant colors, cel shading, detailed illustration, studio quality",
    "3d": ", 3d render, octane render, cinema4d, soft studio lighting, high detail, ray tracing",
    art: ", digital painting, artstation concept art, trending, brush strokes, masterpiece",
    cyber: ", cyberpunk, neon lights, rainy night, futuristic, cinematic color grade, high contrast",
  };
  function applyStyle(prompt) {
    let p = String(prompt || "");
    if (enhanceOn || imgStyle === "enhance") {
      // light local enhancer — no API needed
      if (!/masterpiece|best quality|highly detailed/i.test(p)) {
        p += ", masterpiece, best quality, highly detailed, vivid, crisp";
      }
    }
    const extra = STYLE_MAP[imgStyle] || "";
    if (extra && !new RegExp(extra.split(",")[1]?.trim() || "\u0000", "i").test(p)) p += extra;
    return p;
  }

  function buildImageUrl(prompt) {
    prompt = applyStyle(prompt);
    const seed = Math.floor(Math.random() * 999999);
    const hp = hardenMediaPrompt(prompt);
    const neg = mediaNegPrompt(prompt);
    const negQ = neg ? `&negative_prompt=${encodeURIComponent(neg)}` : "";
    const negQ2 = neg ? `&neg=${encodeURIComponent(neg)}` : "";
    return {
      proxy: `/api/image?prompt=${encodeURIComponent(hp)}&seed=${seed}${negQ2}`,
      direct: `https://image.pollinations.ai/prompt/${encodeURIComponent(hp)}?width=1024&height=1024&nologo=true&seed=${seed}&model=flux${negQ}`,
    };
  }

  /* Draw image → canvas, stamp SEA AI watermark (replaces any provider logo area). */
  function brandImageToDataURL(img) {
    try {
      const w = img.naturalWidth || img.width || 1024;
      const h = img.naturalHeight || img.height || 1024;
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      // bottom bar to mask provider watermark if any
      const barH = Math.max(36, Math.round(h * 0.055));
      const grad = ctx.createLinearGradient(0, h - barH, 0, h);
      grad.addColorStop(0, "rgba(5,6,15,0)");
      grad.addColorStop(1, "rgba(5,6,15,0.72)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, h - barH, w, barH);
      // SEA AI wordmark
      const fs = Math.max(16, Math.round(h * 0.032));
      ctx.font = `800 ${fs}px Inter, Sora, system-ui, sans-serif`;
      ctx.textAlign = "right";
      ctx.textBaseline = "bottom";
      ctx.shadowColor = "rgba(0,0,0,.55)";
      ctx.shadowBlur = 8;
      const txt = "SEA AI";
      const tw = ctx.measureText(txt).width;
      const padX = Math.round(w * 0.025);
      const padY = Math.round(h * 0.022);
      // chip background
      ctx.shadowBlur = 0;
      const chipW = tw + fs * 1.2;
      const chipH = fs * 1.55;
      const cx = w - padX - chipW;
      const cy = h - padY - chipH;
      const r = chipH / 2;
      ctx.beginPath();
      ctx.moveTo(cx + r, cy);
      ctx.arcTo(cx + chipW, cy, cx + chipW, cy + chipH, r);
      ctx.arcTo(cx + chipW, cy + chipH, cx, cy + chipH, r);
      ctx.arcTo(cx, cy + chipH, cx, cy, r);
      ctx.arcTo(cx, cy, cx + chipW, cy, r);
      ctx.closePath();
      const g2 = ctx.createLinearGradient(cx, cy, cx + chipW, cy + chipH);
      g2.addColorStop(0, "#22d3ee");
      g2.addColorStop(0.5, "#a855f7");
      g2.addColorStop(1, "#ec4899");
      ctx.fillStyle = g2;
      ctx.globalAlpha = 0.92;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#041018";
      ctx.font = `800 ${fs}px Inter, Sora, system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(txt, cx + chipW / 2, cy + chipH / 2 + 1);
      return c.toDataURL("image/png");
    } catch (_) {
      return img.src; // CORS-tainted fallback
    }
  }

  function preloadImage(src, cross) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (cross) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function pushMediaNode(msg) {
    const c = currentChat();
    if (!c) return null;
    c.messages.push(msg);
    emptyState.classList.add("hidden");
    try { document.getElementById("heroRestore").classList.add("hidden"); } catch (_) {}
    const node = msgNode(msg);
    messagesEl.appendChild(node);
    scrollBottom();
    save();
    return node;
  }

  function refreshMediaNode(msg) {
    // find last matching node and re-render bubble + bindings
    const nodes = messagesEl.querySelectorAll(".msg");
    for (let i = nodes.length - 1; i >= 0; i--) {
      const b = nodes[i].querySelector(".bubble");
      if (b && b.querySelector(".gen-card")) {
        // verify it's ours by data — re-render all gen cards is heavy; use direct
      }
    }
    // simplest: re-render whole chat (media msgs are few)
    const active = document.activeElement;
    renderMessages();
    if (active && active.focus) try { active.focus(); } catch (_) {}
    scrollBottom();
  }

  async function handleImagine(prompt, isRegen) {
    const c = currentChat();
    if (!c) return;
    // remove previous error/regen target if regenerating same slot
    let msg;
    if (isRegen) {
      // find last image message and reset it
      for (let i = c.messages.length - 1; i >= 0; i--) {
        if (c.messages[i].type === "image") { msg = c.messages[i]; break; }
      }
    }
    if (!msg) {
      msg = {
        role: "assistant", type: "image", prompt, ts: Date.now(),
        mediaUrl: "", mediaLoading: true, mediaError: false,
      };
      pushMediaNode(msg);
      bumpStat("image", 0);
    } else {
      msg.prompt = prompt;
      msg.mediaUrl = "";
      msg.mediaLoading = true;
      msg.mediaError = false;
      msg.ts = Date.now();
      save();
      refreshMediaNode(msg);
    }

    const urls = buildImageUrl(prompt);
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

    const tryOnce = (src, cross) => new Promise((resolve, reject) => {
      const img = new Image();
      if (cross) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("load"));
      // detect JSON error bodies (402 FREE_LIMIT etc.) via fetch when same-origin
      if (!cross && src.startsWith("/")) {
        fetch(src).then(async (r) => {
          const ct = r.headers.get("content-type") || "";
          if (!r.ok || ct.includes("application/json")) {
            let msgErr = "rate";
            try { const j = await r.json(); msgErr = (j.error && (j.error.code || j.error.message)) || "err"; } catch (_) {}
            reject(new Error(msgErr));
            return;
          }
          const blob = await r.blob();
          const url = URL.createObjectURL(blob);
          const im = new Image();
          im.onload = () => { resolve(im); };
          im.onerror = () => { URL.revokeObjectURL(url); reject(new Error("decode")); };
          im.src = url;
        }).catch(reject);
      } else {
        img.src = src;
      }
    });

    const finish = async () => {
      const attempts = [
        [urls.proxy, false, 0],
        [urls.proxy, false, 12000],   // FREE_LIMIT ~45s window — wait and retry proxy
        [urls.direct, true, 20000],
        [urls.proxy, false, 45000],
      ];
      for (const [src, cross, delay] of attempts) {
        if (delay) await sleep(delay);
        if (!msg.mediaLoading) return; // cancelled/regenerated
        try {
          const img = await tryOnce(src, cross);
          const branded = brandImageToDataURL(img);
          msg.mediaLoading = false;
          msg.mediaError = false;
          msg.mediaUrl = branded;
          save();
          refreshMediaNode(msg);
          seaConfetti(44);
          speakIfOn("Here's the image you asked for.");
          return;
        } catch (_) { /* next attempt */ }
      }
      msg.mediaLoading = false;
      msg.mediaError = true;
      save();
      refreshMediaNode(msg);
      toast("Image generation failed — try again in a moment", "err");
    };
    finish();
  }

  /* ---------- BATCH: 4-image grid ---------- */
  async function handleImagineGrid(prompt, isRegen) {
    const c = currentChat();
    if (!c) return;
    let msg;
    if (isRegen) {
      for (let i = c.messages.length - 1; i >= 0; i--) {
        if (c.messages[i].type === "image" && c.messages[i].batch) { msg = c.messages[i]; break; }
      }
    }
    if (!msg) {
      msg = {
        role: "assistant", type: "image", prompt, batch: true, ts: Date.now(),
        mediaUrl: "", mediaLoading: true, mediaError: false, grid: ["", "", "", ""],
      };
      pushMediaNode(msg);
      bumpStat("image", 0);
    } else {
      msg.prompt = prompt;
      msg.mediaUrl = "";
      msg.mediaLoading = true;
      msg.mediaError = false;
      msg.grid = ["", "", "", ""];
      msg.ts = Date.now();
      save();
      refreshMediaNode(msg);
    }

    const say = (label) => {
      const card = messagesEl.querySelector(".msg:last-child .gen-card.loading .gen-steps");
      if (card) card.innerHTML = `<div class="gen-step on">${escapeHtml(label)}</div>`;
    };
    say("Painting 4 variations…");

    const seeds = [11, 22, 33, 44].map(() => Math.floor(Math.random() * 999999));
    const results = [];
    for (let i = 0; i < 4; i++) {
      say(`Painting variation ${i + 1} of 4…`);
      const urls = buildImageUrl(prompt);
      // override seed
      const seed = seeds[i];
      const hp = applyStyle(prompt);
      const neg = mediaNegPrompt(prompt);
      const negQ = neg ? `&negative_prompt=${encodeURIComponent(neg)}` : "";
      const negQ2 = neg ? `&neg=${encodeURIComponent(neg)}` : "";
      const proxy = `/api/image?prompt=${encodeURIComponent(hp)}&seed=${seed}${negQ2}`;
      const direct = `https://image.pollinations.ai/prompt/${encodeURIComponent(hp)}?width=768&height=768&nologo=true&seed=${seed}&model=flux${negQ}`;
      let img = null;
      for (const [src, cross] of [[proxy, false], [direct, true]]) {
        try {
          img = await new Promise((res, rej) => {
            const im = new Image();
            if (cross) im.crossOrigin = "anonymous";
            im.onload = () => res(im);
            im.onerror = rej;
            im.src = src;
          });
          break;
        } catch (_) {}
      }
      if (img) {
        try { results.push(brandImageToDataURL(img)); }
        catch (_) { results.push(img.src); }
      } else results.push("");
      // pace gently against free limit
      if (i < 3) await new Promise((r) => setTimeout(r, 46000));
    }
    msg.grid = results;
    msg.mediaLoading = false;
    msg.mediaError = results.every((r) => !r);
    msg.mediaUrl = results.find((r) => r) || "";
    save();
    refreshMediaNode(msg);
    if (!msg.mediaError) seaConfetti(40);
    if (!msg.mediaError) toast("4 variations ready — SEA AI", "ok");
    else toast("Some variations failed — try again", "err");
  }

  /* ---------- Video generation (frame-animated SEA AI clip) ---------- */
  const VIDEO_RES = { "480": { w: 854, h: 480 }, "720": { w: 1280, h: 720 }, "1080": { w: 1920, h: 1080 } };

  const PERSON_RE = /\b(girl|boy|woman|man|people|person|human|humans|crowd|child|kids?|lady|ladies|gentleman|face|portrait|character|figures?|someone|somebody|couple|family|kid|adults?)\b/i;
  function mediaNegPrompt(prompt) {
    // Only block extra people if the user did NOT ask for people
    if (PERSON_RE.test(prompt)) return "";
    return "people, humans, persons, girl, woman, man, boy, crowd, figures, extra characters, watermark, text, logo";
  }
  function hardenMediaPrompt(prompt) {
    if (PERSON_RE.test(prompt)) return prompt;
    // stick strictly to what was asked — no random characters
    return prompt + ", only the described subjects, no people, no humans, no extra characters, clean composition";
  }

  async function generateVideoFrames(prompt, count, width, height, onProgress, baseImageSrc) {
    // FREE-LIMIT friendly: only 1 AI frame required. Extra frames only if instant success.
    const frames = [];
    if (baseImageSrc) {
      try {
        const bimg = await new Promise((res, rej) => {
          const i = new Image();
          i.crossOrigin = "anonymous";
          i.onload = () => res(i);
          i.onerror = rej;
          i.src = baseImageSrc;
        });
        frames.push(bimg);
      } catch (_) { /* fall through */ }
    }
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const loadOne = (src, cross) => new Promise((resolve, reject) => {
      const img = new Image();
      if (cross) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("load"));
      img.src = src;
    });
    const say = (msg) => { try { onProgress && onProgress(msg); } catch (_) {} };

    const tryFetch = async (p, seed) => {
      const hp = hardenMediaPrompt(p);
      const neg = mediaNegPrompt(p);
      const negQ = neg ? `&negative_prompt=${encodeURIComponent(neg)}` : "";
      const negQ2 = neg ? `&neg=${encodeURIComponent(neg)}` : "";
      const proxy = `/api/image?prompt=${encodeURIComponent(hp)}&seed=${seed}${negQ2}`;
      const direct = `https://image.pollinations.ai/prompt/${encodeURIComponent(hp)}?width=${Math.min(width, 1024)}&height=${Math.min(height, 1024)}&nologo=true&seed=${seed}&model=flux${negQ}`;
      for (const [src, cross, delay] of [[proxy, false, 0], [proxy, false, 8000], [direct, true, 8000]]) {
        if (delay) await sleep(delay);
        try { return await loadOne(src, cross); } catch (_) {}
      }
      return null;
    };

    if (!frames.length) {
      say("Painting scene…");
      const seed1 = Math.floor(Math.random() * 999999);
      const img1 = await tryFetch(prompt, seed1);
      if (!img1) throw new Error("could not generate frame");
      frames.push(img1);
    } else {
      say("Using your image as the opening frame…");
    }

    // Optional 2nd frame for crossfade — only if free limit allows (instant fail → skip, no long wait)
    if (count >= 2) {
      say("Adding motion frame…");
      const seed2 = Math.floor(Math.random() * 999999);
      // tiny delay only (not full 45s) — if rate-limited, we keep 1 frame and still make full-length video
      await sleep(1500);
      const img2 = await tryFetch(`${prompt}, cinematic lighting, dynamic angle`, seed2);
      if (img2) frames.push(img2);
    }

    say("Animating SEA AI motion…");
    return frames;
  }

  function drawCover(ctx, img, w, h, scale, panX, panY) {
    scale = scale || 1;
    panX = panX || 0;
    panY = panY || 0;
    const dw = w * scale;
    const dh = h * scale;
    const dx = (w - dw) / 2 + panX * (w * 0.08);
    const dy = (h - dh) / 2 + panY * (h * 0.06);
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = dw / dh;
    let iw, ih, ix, iy;
    if (ir > cr) { ih = dh; iw = dh * ir; ix = (dw - iw) / 2; iy = 0; }
    else { iw = dw; ih = dw / ir; ix = 0; iy = (dh - ih) / 2; }
    ctx.drawImage(img, ix + dx, iy + dy, iw, ih);
  }

  function drawWatermarkOnly(ctx, w, h) {
    const fs = Math.max(18, Math.round(h * 0.035));
    const txt = "SEA AI";
    ctx.font = `800 ${fs}px Inter, Sora, system-ui, sans-serif`;
    const tw = ctx.measureText(txt).width;
    const chipW = tw + fs * 1.2;
    const chipH = fs * 1.55;
    const padX = Math.round(w * 0.03);
    const padY = Math.round(h * 0.04);
    const cx = w - padX - chipW;
    const cy = h - padY - chipH;
    const r = chipH / 2;
    ctx.beginPath();
    ctx.moveTo(cx + r, cy);
    ctx.arcTo(cx + chipW, cy, cx + chipW, cy + chipH, r);
    ctx.arcTo(cx + chipW, cy + chipH, cx, cy + chipH, r);
    ctx.arcTo(cx, cy + chipH, cx, cy, r);
    ctx.arcTo(cx, cy, cx + chipW, cy, r);
    ctx.closePath();
    const g2 = ctx.createLinearGradient(cx, cy, cx + chipW, cy + chipH);
    g2.addColorStop(0, "#22d3ee");
    g2.addColorStop(0.5, "#a855f7");
    g2.addColorStop(1, "#ec4899");
    ctx.fillStyle = g2;
    ctx.globalAlpha = 0.92;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#041018";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(txt, cx + chipW / 2, cy + chipH / 2 + 1);
  }

  // Record a FULL-duration clip (durationSec) from 1–2 frames via cinematic Ken Burns.
  /* Soft cinematic background sound (Web Audio) — no external files */
  function buildAmbientAudio(durationSec, prompt) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      const ctx = new AC();
      const dest = ctx.createMediaStreamDestination();
      const master = ctx.createGain();
      master.gain.value = 0.0;
      master.connect(dest);

      const p = String(prompt || "").toLowerCase();
      const isWater = /ocean|sea|wave|rain|river|water|beach|storm/.test(p);
      const isNight = /night|moon|star|sky|space|dark|dream|magic/.test(p);
      const isFire = /fire|sunset|volcano|warm|gold/.test(p);

      // warm pad (two soft detuned sines)
      const padGain = ctx.createGain();
      padGain.gain.value = isNight ? 0.045 : 0.06;
      padGain.connect(master);
      const mkOsc = (freq, type, det) => {
        const o = ctx.createOscillator();
        o.type = type; o.frequency.value = freq; o.detune.value = det;
        o.connect(padGain); o.start();
        return o;
      };
      const base = isNight ? 98 : isFire ? 130.81 : 110;
      const oscs = [mkOsc(base, "sine", 0), mkOsc(base * 1.5, "sine", 6), mkOsc(base * 2, "triangle", -4)];

      // slow shimmer LFO on pad
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.15;
      const lfoG = ctx.createGain();
      lfoG.gain.value = 0.02;
      lfo.connect(lfoG); lfoG.connect(padGain.gain); lfo.start();

      // gentle noise bed (wind / waves)
      const len = Math.ceil(ctx.sampleRate * 2);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
      const noise = ctx.createBufferSource();
      noise.buffer = buf; noise.loop = true;
      const nf = ctx.createBiquadFilter();
      nf.type = "lowpass";
      nf.frequency.value = isWater ? 700 : 420;
      nf.Q.value = 0.7;
      const nGain = ctx.createGain();
      nGain.gain.value = isWater ? 0.09 : 0.045;
      // slow wave swell for water
      if (isWater) {
        const wl = ctx.createOscillator();
        wl.frequency.value = 0.22;
        const wg = ctx.createGain();
        wg.gain.value = 0.05;
        wl.connect(wg); wg.connect(nGain.gain); wl.start();
      }
      noise.connect(nf); nf.connect(nGain); nGain.connect(master);
      noise.start();

      // soft sparkle notes for magic/night
      if (isNight || isWater) {
        const noteFreqs = [523.25, 659.25, 783.99, 987.77];
        noteFreqs.forEach((f, i) => {
          const o = ctx.createOscillator();
          o.type = "sine"; o.frequency.value = f;
          const g = ctx.createGain();
          g.gain.value = 0;
          o.connect(g); g.connect(master);
          const t0 = ctx.currentTime + 0.4 + i * (durationSec / (noteFreqs.length + 0.5));
          g.gain.setValueAtTime(0, t0);
          g.gain.linearRampToValueAtTime(0.03, t0 + 0.08);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.6);
          o.start(t0); o.stop(t0 + 1.8);
        });
      }

      // fade in/out
      master.gain.setValueAtTime(0, ctx.currentTime);
      master.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.6);
      master.gain.setValueAtTime(1, ctx.currentTime + Math.max(0.8, durationSec - 0.7));
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + durationSec + 0.15);

      const stopAll = () => {
        try {
          oscs.forEach((o) => { try { o.stop(); } catch (_) {} });
          try { lfo.stop(); } catch (_) {}
          try { noise.stop(); } catch (_) {}
          setTimeout(() => { try { ctx.close(); } catch (_) {} }, 300);
        } catch (_) {}
      };
      return { stream: dest.stream, stop: stopAll };
    } catch (_) {
      return null;
    }
  }

  function recordCanvasVideo(canvas, frames, durationSec, prompt) {
    return new Promise((resolve, reject) => {
      const vStream = canvas.captureStream(30);
      const audio = buildAmbientAudio(durationSec, prompt);
      const tracks = [...vStream.getVideoTracks()];
      if (audio && audio.stream) tracks.push(...audio.stream.getAudioTracks());
      const stream = new MediaStream(tracks);
      const mimeCandidates = [
        "video/webm;codecs=vp9",
        "video/webm;codecs=vp8",
        "video/webm",
        "video/mp4",
      ];
      const mime = mimeCandidates.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
      if (!mime) { reject(new Error("MediaRecorder not supported")); return; }
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 });
      const chunks = [];
      rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onerror = (e) => reject(e.error || new Error("recorder error"));
      rec.onstop = () => {
        try { if (audio && audio.stop) audio.stop(); } catch (_) {}
        const blob = new Blob(chunks, { type: mime });
        resolve({ blob, mime });
      };

      const ctx = canvas.getContext("2d");
      const n = frames.length;
      const totalMs = Math.max(2000, Math.round(durationSec * 1000));
      const half = totalMs / 2;
      const W = canvas.width;
      const H = canvas.height;
      let start = null;
      rec.start(250);

      const ease = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      const step = (ts) => {
        if (start === null) start = ts;
        const elapsed = ts - start;
        const t = Math.min(1, elapsed / totalMs);
        ctx.clearRect(0, 0, W, H);

        if (n === 1) {
          // Full-length Ken Burns: slow zoom-in + gentle drift for the whole duration
          const e = ease(t);
          const scale = 1.04 + e * 0.16;
          const panX = Math.sin(t * Math.PI) * 0.55;
          const panY = (0.5 - t) * 0.35;
          drawCover(ctx, frames[0], W, H, scale, panX, panY);
          // soft cinematic vignette
          const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85);
          vg.addColorStop(0, "rgba(0,0,0,0)");
          vg.addColorStop(1, "rgba(0,0,0," + (0.22 + 0.08 * Math.sin(t * Math.PI * 2)) + ")");
          ctx.fillStyle = vg;
          ctx.fillRect(0, 0, W, H);
        } else {
          // 2 frames: first half frame A with zoom, second half crossfade → frame B
          if (elapsed < half) {
            const lt = elapsed / half;
            const e = ease(lt);
            drawCover(ctx, frames[0], W, H, 1.04 + e * 0.1, Math.sin(lt * Math.PI) * 0.3, 0);
          } else {
            const lt = (elapsed - half) / half;
            const e = ease(lt);
            // crossfade zone at start of second half
            const fade = Math.min(1, lt / 0.25);
            if (fade < 1) {
              drawCover(ctx, frames[0], W, H, 1.14, 0.3, 0);
              ctx.globalAlpha = fade;
            }
            drawCover(ctx, frames[1], W, H, 1.04 + e * 0.12, -Math.sin(lt * Math.PI) * 0.35, 0);
            ctx.globalAlpha = 1;
          }
        }

        drawWatermarkOnly(ctx, W, H);

        if (elapsed < totalMs) {
          requestAnimationFrame(step);
        } else {
          setTimeout(() => { try { rec.stop(); } catch (_) { reject(new Error("stop failed")); } }, 200);
        }
      };
      requestAnimationFrame(step);
    });
  }

  function parseVideoDuration(prompt, fallback) {
    const t = String(prompt || "");
    const m = t.match(/\b(\d{1,2})\s*(?:s\b|sec\b|secs\b|seconds?\b)/i);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n >= 2 && n <= 30) return n;
    }
    return fallback || 8;
  }

  async function handleVideo(prompt, resolution, duration, isRegen, baseImage) {
    const c = currentChat();
    if (!c) return;
    // support old call signature handleVideo(prompt, res, isRegen)
    if (typeof duration === "boolean") { isRegen = duration; duration = 8; }
    const res = VIDEO_RES[resolution] ? resolution : "720";
    const dur = Math.min(30, Math.max(2, parseInt(duration, 10) || parseVideoDuration(prompt, 8)));

    // strip duration words from the visual prompt shown/used for frames
    const scenePrompt = String(prompt || "cinematic scene")
      .replace(/\b\d{1,2}\s*(?:s\b|sec\b|secs\b|second\b|seconds\b)\b/ig, " ")
      .replace(/\s+/g, " ")
      .trim() || "cinematic scene";

    let msg;
    if (isRegen) {
      for (let i = c.messages.length - 1; i >= 0; i--) {
        if (c.messages[i].type === "video") { msg = c.messages[i]; break; }
      }
    }
    if (!msg) {
      msg = {
        role: "assistant", type: "video", prompt: scenePrompt, resolution: res, duration: dur, ts: Date.now(),
        mediaUrl: "", mediaLoading: true, mediaError: false,
      };
      pushMediaNode(msg);
      bumpStat("image", 0);
    } else {
      msg.prompt = scenePrompt;
      msg.resolution = res;
      msg.duration = dur;
      msg.mediaUrl = "";
      msg.mediaLoading = true;
      msg.mediaError = false;
      msg.ts = Date.now();
      save();
      refreshMediaNode(msg);
    }

    try {
      const { w, h } = VIDEO_RES[res];
      const cw = Math.min(w, 1920);
      const ch = Math.min(h, 1080);
      const onProgress = (label) => {
        const card = messagesEl.querySelector(".msg:last-child .gen-card.loading .gen-steps");
        if (card) card.innerHTML = `<div class="gen-step on">${escapeHtml(label)}</div>`;
      };

      // ---- TRY REAL AI VIDEO first (needs POLLINATIONS_API_KEY on server) ----
      let url = "";
      try {
        onProgress("Requesting real AI video…");
        const r = await fetch(`/api/video?prompt=${encodeURIComponent(scenePrompt)}&duration=${dur}&resolution=${res}`);
        if (r.ok) {
          const ct = r.headers.get("content-type") || "";
          if (ct.includes("video/") || ct.includes("octet-stream")) {
            const blob = await r.blob();
            if (blob.size > 10000) url = URL.createObjectURL(blob);
          } else if (ct.includes("application/json")) {
            const j = await r.json();
            if (j && j.url && !j.fallback) {
              // external mp4 URL — use directly
              const probe = await fetch(j.url);
              if (probe.ok) {
                const blob = await probe.blob();
                if (blob.size > 10000) url = URL.createObjectURL(blob);
              }
            }
          }
        }
      } catch (_) { /* fall through to frame engine */ }

      if (!url) {
        // ---- Frame-based engine (always works, free) ----
        onProgress("Composing scene…");
        const frames = await generateVideoFrames(scenePrompt, baseImage ? 1 : 2, cw, ch, onProgress, baseImage || null);
        const canvas = document.createElement("canvas");
        canvas.width = cw;
        canvas.height = ch;
        onProgress(`Animating ${dur}s + soundtrack…`);
        const { blob } = await recordCanvasVideo(canvas, frames, dur, scenePrompt);
        url = URL.createObjectURL(blob);
      }
      if (msg.mediaUrl && msg.mediaUrl.startsWith("blob:")) {
        try { URL.revokeObjectURL(msg.mediaUrl); } catch (_) {}
      }
      msg.mediaLoading = false;
      msg.mediaError = false;
      msg.mediaUrl = url;
      msg.resolution = res;
      msg.duration = dur;
      save();
      refreshMediaNode(msg);
      bumpStat("video", 0);
      stats.videos = (stats.videos || 0) + 1;
      save();
      seaConfetti(44);
      speakIfOn("Here's the video you asked for.");
      toast(`SEA AI video ready — ${res}p · ${dur}s`, "ok");
    } catch (e) {
      console.error(e);
      msg.mediaLoading = false;
      msg.mediaError = true;
      save();
      refreshMediaNode(msg);
      toast("Video generation failed — try again", "err");
    }
  }

  /* ---------- SHARE (Web Share API → clipboard fallback) ---------- */
  async function shareMedia(m) {
    try {
      if (m.mediaUrl && navigator.share) {
        let file = null;
        try {
          const blob = await (await fetch(m.mediaUrl)).blob();
          const ext = (blob.type || "").includes("webm") ? "webm" : (blob.type || "").includes("mp4") ? "mp4" : "png";
          file = new File([blob], `sea-ai.${ext}`, { type: blob.type || "image/png" });
        } catch (_) {}
        const data = { title: "SEA AI", text: m.prompt || "Generated with SEA AI" };
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
        await navigator.share(data);
        return;
      }
      if (m.mediaUrl && navigator.clipboard) {
        await navigator.clipboard.writeText(m.mediaUrl);
        toast("Link copied to clipboard", "ok");
        return;
      }
      toast("Sharing not supported here", "err");
    } catch (_) { /* user cancelled */ }
  }

  /* ---------- GALLERY ---------- */
  function openGallery() {
    const grid = $("#galleryGrid");
    const empty = $("#galleryEmpty");
    const search = $("#galSearch");
    let filter = "all";

    const collect = () => {
      const items = [];
      const q = (search && search.value ? search.value : "").trim().toLowerCase();
      chats.forEach((c) => (c.messages || []).forEach((m) => {
        if (m.type !== "image" && m.type !== "video") return;
        if (m.grid && m.grid.length) {
          m.grid.filter(Boolean).forEach((g, i) => items.push({ url: g, kind: "image", prompt: (m.prompt || "") + " #" + (i + 1) }));
        } else if (m.mediaUrl) {
          items.push({ url: m.mediaUrl, kind: m.type, prompt: m.prompt || "" });
        }
      }));
      return items.filter((it) => {
        if (filter !== "all" && it.kind !== filter) return false;
        if (q && !(it.prompt || "").toLowerCase().includes(q)) return false;
        return true;
      });
    };

    const paint = () => {
      const items = collect();
      if (!items.length) {
        grid.innerHTML = "";
        empty.classList.remove("hidden");
        empty.textContent = filter === "all" && !(search && search.value)
          ? "No images or videos yet — generate some!"
          : "Nothing matches this filter";
      } else {
        empty.classList.add("hidden");
        grid.innerHTML = items.map((it) => `
          <div class="gallery-item" data-url="${escapeAttr(it.url)}" data-kind="${it.kind}" title="${escapeAttr(it.prompt)}">
            ${it.kind === "video"
              ? `<video src="${escapeAttr(it.url)}" muted preload="metadata"></video><span class="g-badge">VIDEO</span>`
              : `<img src="${escapeAttr(it.url)}" alt="${escapeAttr(it.prompt)}" loading="lazy"><span class="g-badge">IMAGE</span>`}
            <button class="g-dl">↓ Save</button>
          </div>`).join("");
        grid.querySelectorAll(".gallery-item").forEach((el) => {
          el.addEventListener("click", (e) => {
            if (e.target.classList.contains("g-dl")) return;
            openViewer(el.dataset.url);
          });
          const dl = el.querySelector(".g-dl");
          if (dl) dl.addEventListener("click", async (e) => {
            e.stopPropagation();
            const url = el.dataset.url;
            try {
              if (el.dataset.kind === "video" || url.startsWith("blob:")) {
                const a = document.createElement("a");
                a.href = url;
                // pick extension from actual blob type when possible
                let ext = el.dataset.kind === "video" ? "webm" : "png";
                try {
                  const head = url.slice(0, 5);
                  if (url.startsWith("blob:")) {
                    const r0 = await fetch(url);
                    const b0 = await r0.blob();
                    if ((b0.type || "").includes("mp4")) ext = "mp4";
                    else if ((b0.type || "").includes("webm")) ext = "webm";
                    else if ((b0.type || "").includes("png")) ext = "png";
                    else if ((b0.type || "").includes("jpeg") || (b0.type || "").includes("jpg")) ext = "jpg";
                    else if ((b0.type || "").includes("webp")) ext = "webp";
                    a.href = URL.createObjectURL(b0);
                  } else if (/\.mp4($|\?)/i.test(url)) ext = "mp4";
                } catch (_) {}
                a.download = "sea-ai-" + el.dataset.kind + "." + ext;
                document.body.appendChild(a); a.click(); a.remove();
                if (a.href.startsWith("blob:")) setTimeout(() => URL.revokeObjectURL(a.href), 3000);
              } else {
                const r = await fetch(url);
                const b = await r.blob();
                const u = URL.createObjectURL(b);
                const a = document.createElement("a");
                a.href = u; a.download = "sea-ai-image.png";
                document.body.appendChild(a); a.click(); a.remove();
                setTimeout(() => URL.revokeObjectURL(u), 3000);
              }
              toast("Saved — SEA AI", "ok");
            } catch (_) { window.open(url, "_blank"); }
          });
        });
      }
    };

    // wire filters (idempotent)
    document.querySelectorAll(".gal-filter").forEach((b) => {
      b.onclick = () => {
        document.querySelectorAll(".gal-filter").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        filter = b.dataset.f || "all";
        paint();
      };
    });
    if (search) {
      search.oninput = () => paint();
      search.value = "";
    }
    paint();
    openModal(galleryModal);
  }

  /* ---------- Smart follow-up suggestion chips ---------- */
  function showSuggestions(replyText) {
    const row = $("#suggestRow");
    if (!row) return;
    const t = String(replyText || "").toLowerCase();
    let sugs = [];
    if (/code|function|javascript|python|html|css|bug|error/.test(t)) {
      sugs = ["Explain this step by step", "Give me a full example", "Make it more efficient", "Find possible bugs"];
    } else if (/poem|poetry|story|write|creative/.test(t)) {
      sugs = ["Make it shorter", "Write a sequel", "Change the tone to dark", "Translate to Urdu"];
    } else if (/image|photo|picture|art/.test(t)) {
      sugs = ["Create a 4-image batch", "Make it cyberpunk style", "Animate this into a video", "Upscale quality"];
    } else if (/\?|how|why|what|explain|meaning/.test(t)) {
      sugs = ["Explain simpler", "Give real examples", "What are the risks?", "Summarize in 3 bullets"];
    } else {
      sugs = ["Go deeper", "Give examples", "Summarize this", "Explain like I'm 5"];
    }
    row.innerHTML = sugs.map((s) =>
      `<button class="sug-chip" type="button"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>${escapeHtml(s)}</button>`
    ).join("");
    row.classList.remove("hidden");
    row.querySelectorAll(".sug-chip").forEach((b) => {
      b.addEventListener("click", () => {
        row.classList.add("hidden");
        setGhost("");
        sendMessage(b.textContent.replace(/^\+\s*/, "").trim());
      });
    });
    // Ghost next-prompt: top suggestion shown inline (Mega Pack 7)
    if (sugs[0]) setGhost(sugs[0]);
  }

  /* ---------- Code: Copy + Run (live preview) ---------- */
  let mermaidLoaded = false;
  function renderMermaid(root) {
    const nodes = (root || document).querySelectorAll(".mermaid-out[data-mmd]");
    if (!nodes.length) return;
    if (!mermaidLoaded && !window.mermaid) {
      // load mermaid once from CDN (works on live site; preview may block)
      mermaidLoaded = true;
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.css";
      document.head.appendChild(link);
      const sc = document.createElement("script");
      sc.src = "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js";
      sc.onload = () => {
        try {
          window.mermaid.initialize({ startOnLoad: false, theme: "dark", securityLevel: "loose" });
        } catch (_) {}
        document.querySelectorAll(".mermaid-out[data-mmd]").forEach((el) => drawMermaid(el));
      };
      sc.onerror = () => {
        document.querySelectorAll(".mermaid-out[data-mmd]").forEach((el) => {
          const src = el.parentElement && el.parentElement.querySelector(".mermaid-src");
          el.innerHTML = '<div class="mermaid-fallback">' + escapeHtml(src ? src.textContent : "diagram unavailable (offline)") + "</div>";
        });
      };
      document.head.appendChild(sc);
      return;
    }
    nodes.forEach((el) => drawMermaid(el));
  }

  function drawMermaid(el) {
    try {
      const src = el.parentElement && el.parentElement.querySelector(".mermaid-src");
      if (!src) return;
      const id = "mmd" + Math.random().toString(36).slice(2, 9);
      window.mermaid.render(id, src.textContent).then(({ svg }) => {
        el.innerHTML = svg;
      }).catch(() => {
        el.innerHTML = '<div class="mermaid-fallback">' + escapeHtml(src.textContent) + "</div>";
      });
    } catch (_) {}
  }

  function bindCodeActions(root) {
    (root || document).querySelectorAll("pre .code-btn").forEach((btn) => {
      if (btn._bound) return;
      btn._bound = true;
      btn.addEventListener("click", async () => {
        const pre = btn.closest("pre");
        const codeEl = pre && pre.querySelector("code");
        if (!codeEl) return;
        const code = codeEl.textContent;
        if (btn.hasAttribute("data-code-copy")) {
          try {
            await navigator.clipboard.writeText(code);
            const oldT = btn.textContent;
            btn.textContent = "Copied!";
            setTimeout(() => (btn.textContent = oldT), 1200);
          } catch (_) {}
          return;
        }
        if (btn.hasAttribute("data-code-run")) {
          openCodePreview(code);
        }
        if (btn.hasAttribute("data-code-canvas")) {
          openCanvas(code, "SEA AI Canvas");
        }
      });
    });
  }

  /* ---------- MEGA PACK 5: LIVE CANVAS / ARTIFACTS ---------- */
  let canvasSource = "";
  let canvasEditMode = false;

  function extractCanvasCode(text) {
    const t = String(text || "");
    if (!t) return "";
    const blocks = [...t.matchAll(/```([\w+-]*)\n([\s\S]*?)```/g)];
    let best = "";
    for (const m of blocks) {
      const L = (m[1] || "").toLowerCase();
      const code = (m[2] || "").replace(/\n$/, "");
      if (["html", "htm", "svg"].includes(L) || /<(html|!doctype|body|div|button|style|svg)\b/i.test(code)) {
        if (code.length > best.length) best = code;
      }
    }
    if (!best) {
      // bare HTML message without fences
      if (/<(html|!doctype|body)\b/i.test(t) && /<div|<button|<style/i.test(t)) best = t;
    }
    return best;
  }

  function openCanvas(code, title) {
    const pane = $("#canvasPane");
    const frame = $("#canvasFrame");
    if (!pane || !frame) return;
    canvasSource = String(code || "");
    if (!canvasSource) { toast("No runnable code found", "err"); return; }
    canvasEditMode = false;
    const ed = $("#canvasEditor");
    const ebar = $("#canvasEditBar");
    if (ed) { ed.classList.add("hidden"); ed.value = canvasSource; }
    if (ebar) ebar.classList.add("hidden");
    const t = $("#canvasTitle");
    if (t) t.textContent = title || "Live Canvas";
    let doc = canvasSource;
    if (!/<html/i.test(canvasSource)) {
      doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:Inter,system-ui,sans-serif;background:#0b1020;color:#e8eefc;padding:20px;min-height:100vh;margin:0}button,input,textarea{font:inherit}</style></head><body>${canvasSource}</body></html>`;
    }
    frame.srcdoc = doc;
    pane.classList.remove("hidden");
    pane.setAttribute("aria-hidden", "false");
    document.getElementById("app") && document.getElementById("app").classList.add("canvas-open");
    toast("Canvas open — edit & download live", "ok");
  }

  function closeCanvas() {
    const pane = $("#canvasPane");
    if (!pane) return;
    pane.classList.add("hidden");
    pane.setAttribute("aria-hidden", "true");
    document.getElementById("app") && document.getElementById("app").classList.remove("canvas-open");
    canvasEditMode = false;
  }

  function canvasDoc() {
    let doc = canvasSource;
    if (doc && !/<html/i.test(doc)) {
      doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:Inter,system-ui,sans-serif;background:#0b1020;color:#e8eefc;padding:20px;min-height:100vh;margin:0}button,input,textarea{font:inherit}</style></head><body>${doc}</body></html>`;
    }
    return doc;
  }

  function bindCanvasUI() {
    const closeBtn = $("#canvasCloseBtn");
    if (closeBtn) closeBtn.addEventListener("click", closeCanvas);
    const reload = $("#canvasReloadBtn");
    if (reload) reload.addEventListener("click", () => {
      const frame = $("#canvasFrame");
      if (frame) frame.srcdoc = canvasDoc();
      toast("Canvas reloaded", "");
    });
    const editBtn = $("#canvasEditBtn");
    if (editBtn) editBtn.addEventListener("click", () => {
      const ed = $("#canvasEditor");
      const ebar = $("#canvasEditBar");
      const frame = $("#canvasFrame");
      if (!ed) return;
      canvasEditMode = !canvasEditMode;
      if (canvasEditMode) {
        ed.value = canvasSource;
        ed.classList.remove("hidden");
        if (ebar) ebar.classList.remove("hidden");
        if (frame) frame.classList.add("hidden");
        editBtn.textContent = "Preview";
      } else {
        ed.classList.add("hidden");
        if (ebar) ebar.classList.add("hidden");
        if (frame) frame.classList.remove("hidden");
        editBtn.textContent = "Edit";
      }
    });
    const apply = $("#canvasApplyBtn");
    if (apply) apply.addEventListener("click", () => {
      const ed = $("#canvasEditor");
      if (ed) canvasSource = ed.value;
      const frame = $("#canvasFrame");
      if (frame) { frame.srcdoc = canvasDoc(); frame.classList.remove("hidden"); }
      const ebar = $("#canvasEditBar");
      if (ebar) ebar.classList.add("hidden");
      if (ed) ed.classList.add("hidden");
      const editBtn = $("#canvasEditBtn");
      if (editBtn) editBtn.textContent = "Edit";
      canvasEditMode = false;
      toast("Canvas updated", "ok");
    });
    const cancel = $("#canvasCancelBtn");
    if (cancel) cancel.addEventListener("click", () => {
      const ed = $("#canvasEditor");
      const ebar = $("#canvasEditBar");
      const frame = $("#canvasFrame");
      if (ed) { ed.classList.add("hidden"); ed.value = canvasSource; }
      if (ebar) ebar.classList.add("hidden");
      if (frame) frame.classList.remove("hidden");
      const editBtn = $("#canvasEditBtn");
      if (editBtn) editBtn.textContent = "Edit";
      canvasEditMode = false;
    });
    const dl = $("#canvasDlBtn");
    if (dl) dl.addEventListener("click", () => {
      try {
        const blob = new Blob([canvasDoc()], { type: "text/html;charset=utf-8" });
        const a2 = document.createElement("a");
        a2.href = URL.createObjectURL(blob);
        a2.download = "sea-ai-canvas.html";
        document.body.appendChild(a2); a2.click(); a2.remove();
        setTimeout(() => URL.revokeObjectURL(a2.href), 4000);
        toast("HTML downloaded", "ok");
      } catch (_) { toast("Download failed", "err"); }
    });
  }

  function branchFromMessage(m) {
    const c = currentChat();
    if (!c || !m) return;
    const idx = c.messages.indexOf(m);
    if (idx < 0) return;
    const copy = {
      id: uid(),
      title: (c.title || "Chat") + " \u2442",
      messages: c.messages.slice(0, idx + 1).map((x) => ({ ...x })),
      folder: c.folder || "",
      projectId: c.projectId || "",
      pinned: false,
      instructions: c.instructions || "",
      createdAt: Date.now(),
    };
    chats.unshift(copy);
    activeId = copy.id;
    stats.chats = (stats.chats || 0) + 1;
    save(); renderHistory(); renderMessages();
    toast("Branched from this message", "ok");
  }

  let previewSource = "";
  function openCodePreview(code) {
    previewSource = code;
    const frame = $("#previewFrame");
    if (!frame) return;
    // auto-add html shell if fragment
    let doc = code;
    if (!/<html/i.test(code)) {
      doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:Inter,system-ui,sans-serif;background:#0b1020;color:#e8eefc;padding:20px}button,input{font:inherit}</style></head><body>${code}</body></html>`;
    }
    frame.srcdoc = doc;
    openModal($("#previewModal"));
  }

  function notifyReply(title, body) {
    try {
      if (!("Notification" in window)) return;
      if (Notification.permission === "granted") {
        new Notification(title, { body, icon: "icons/icon-192.png", tag: "sea-ai-reply" });
      } else if (Notification.permission === "default") {
        Notification.requestPermission();
      }
    } catch (_) {}
  }

  /* ---------- AUTO-RESEARCH: news/latest/today → search even if webOff ---------- */
  /* ---------- MEGA PACK 5: DEEP RESEARCH — multi-query fan-out ---------- */
  function researchQueries(q) {
    const base = String(q || "").trim().slice(0, 180);
    if (!base) return [];
    const qs = [base];
    if (!/latest|today|news|2026|current|price|weather/i.test(base)) qs.push(base + " latest 2026");
    if (/compare|vs\b|better|versus/i.test(base)) qs.push(base + " comparison pros cons");
    else qs.push(base + " key facts overview");
    if (/how|why|explain/i.test(base)) qs.push(base + " explained step by step");
    else qs.push(base + " statistics data");
    return [...new Set(qs)].slice(0, 4);
  }

  function wantsResearch(text) {
    return /\b(latest|today|news|current|breaking|price|weather|score|results|2026|update|recent)\b/i.test(text);
  }

  /* ---------- Smart media intent (no /imagine needed) ---------- */
  function detectMediaIntent(raw) {
    const t = String(raw || "").trim();
    if (!t) return null;

    // duration from full text: "8 second", "12s", "10 sec"
    const durMatch = t.match(/\b(\d{1,2})\s*(?:s\b|sec\b|secs\b|seconds?\b)/i);
    const duration = durMatch ? Math.min(30, Math.max(2, parseInt(durMatch[1], 10))) : 8;

    // batch: "4 images of X" / "4 pictures of X"
    const batchM = t.match(/\b(4|four)\s+(?:images?|pictures?|photos?)\s+(?:of\s+|for\s+)?([\s\S]+)/i);
    if (batchM) return { type: "image", prompt: batchM[2].trim() || "beautiful artwork", duration, batch: true };

    // explicit slash commands
    let m = t.match(/(?:^|\s)\/imagine\s+([\s\S]+)/i);
    if (m) return { type: "image", prompt: m[1].trim(), duration };
    m = t.match(/(?:^|\s)\/video\s+([\s\S]+)/i);
    if (m) return { type: "video", prompt: m[1].trim(), duration };

    // Roman-English + English make-verbs (bnao / banao / bna / bana / make …)
    const VERB = String.raw`(?:banao|bnao|bana\s+do|bna\s+do|bana\s+de|bna\s+de|bnado|bnana|banana|bnane|bana\s+ke|bana\s+ker|bana\s+kar|bana\s+raha|bana\s+rahi|bana|bna|make|creates?|generate|draw|chahiye)`;
    const MV = String.raw`(?:video|clip|reel|film|animation)`;
    const MI = String.raw`(?:image|picture|photo|pic|artwork|wallpaper|draw|drawing|sketch|paint|tasveer|taasweer)`;

    const hasVideo = new RegExp(String.raw`\b${MV}\b`, "i").test(t);
    const hasImage = new RegExp(String.raw`\b${MI}\b`, "i").test(t);
    if (!hasVideo && !hasImage) return null;

    // Pure knowledge questions stay in chat (unless imperative starts the sentence)
    const qStart = /^(what|why|who|when|where|which|how|explain|define|tell me|kya|kaisa|kaise|kaun|kab|kyun)\b/i.test(t);
    const imperativeStart = /^(?:please\s+|plz\s+|yr\s+|yaar\s+|bhai\s+)?(?:make|create|generate|draw|banao|bnao|bana|bna|bnado|video|image|picture|photo|clip)\b/i.test(t);
    if (qStart && !imperativeStart) return null;

    function restAfter(re) {
      const mm = t.match(re);
      if (!mm) return null;
      const idx = mm.index + mm[0].length;
      return t.slice(idx).replace(/^[\s:,\-–—]+/, "").replace(/\s+/g, " ").trim();
    }

    function cleanPrompt(s, fallback) {
      let p = String(s || "")
        .replace(/(?:^|\s)\/(?:imagine|video)\s+/ig, " ")
        .replace(new RegExp(String.raw`\b(?:please|plz|yar|yaar|yr|bhai|bro)\b`, "ig"), " ")
        .replace(new RegExp(String.raw`\b(?:${VERB})\b`, "ig"), " ")
        .replace(new RegExp(String.raw`\b(?:${MV}|${MI})\b`, "ig"), " ")
        .replace(/\b(?:of|about|for|my|me|mera|meri|mere|ek|a|an|the|say|ke|ki|ka|jis|jo|ho|hai|haye|raha|rahi|rahe|ye|wo|yeh|main|me|mein|wala|wali|kro|kar|ker)\b/ig, " ")
        .replace(/\s+/g, " ")
        .trim();
      return p.length >= 2 ? p : fallback;
    }

    // ---- VIDEO: media+verb, verb+media, video of/main … ----
    if (hasVideo) {
      const vPats = [
        new RegExp(String.raw`(?:^|\s)${MV}\s+${VERB}\b`, "i"),
        new RegExp(String.raw`(?:^|\s)${VERB}\s+(?:a\s+|an\s+|the\s+|ek\s+)?${MV}\b`, "i"),
        new RegExp(String.raw`(?:^|\s)(?:\w+\s+){0,3}${MV}\s+(?:of|about|main|me|mein|for)\s+`, "i"),
        new RegExp(String.raw`(?:^|\s)(?:\w+\s+){0,2}${MV}\s+(?:banana|bnana|bnane|banao|bnao|bana|bna)\b`, "i"),
      ];
      for (const re of vPats) {
        if (re.test(t)) {
          const rest = restAfter(re);
          const prompt = cleanPrompt(rest, "cinematic scene");
          return { type: "video", prompt, duration };
        }
      }
      // video word alone with a make-verb anywhere (e.g. "jis ka video bnao …")
      if (new RegExp(String.raw`\b${VERB}\b`, "i").test(t)) {
        return { type: "video", prompt: cleanPrompt(t, "cinematic scene") };
      }
      // "video main ye ho …" free-form
      if (/\b(?:video)\s+(?:main|me|mein)\b/i.test(t)) {
        const rest = restAfter(/\b(?:video)\s+(?:main|me|mein)\s+/i);
        return { type: "video", prompt: (rest || cleanPrompt(t, "cinematic scene")) };
      }
    }

    // ---- IMAGE ----
    if (hasImage) {
      const iPats = [
        new RegExp(String.raw`(?:^|\s)${MI}\s+${VERB}\b`, "i"),
        new RegExp(String.raw`(?:^|\s)${VERB}\s+(?:a\s+|an\s+|the\s+|ek\s+)?${MI}\b`, "i"),
        new RegExp(String.raw`(?:^|\s)(?:\w+\s+){0,3}${MI}\s+(?:of|about|for|main|me|mein)\s+`, "i"),
        new RegExp(String.raw`(?:^|\s)(?:\w+\s+){0,2}${MI}\s+(?:banana|bnana|bnane|banao|bnao|bana|bna)\b`, "i"),
        new RegExp(String.raw`(?:^|\s)(?:draw|sketch|paint)\s+`, "i"),
      ];
      for (const re of iPats) {
        if (re.test(t)) {
          const rest = restAfter(re);
          const prompt = cleanPrompt(rest, "beautiful artwork");
          return { type: "image", prompt, duration };
        }
      }
      if (new RegExp(String.raw`\b${VERB}\b`, "i").test(t)) {
        return { type: "image", prompt: cleanPrompt(t, "beautiful artwork") };
      }
    }

    return null;
  }

  // warm up voice list (Chrome needs this)
  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  }

  /* ---------- TTS engine: smooth mp3 voice (server proxy) + browser fallback ---------- */
  function ttsStopAll() {
    ttsGen++;
    try { kalaStop(); } catch (_) {}
    try { seaFxStop(); } catch (_) {}
    try {
      if (ttsAudio) { ttsAudio.onended = null; ttsAudio.onerror = null; ttsAudio.pause(); ttsAudio.src = ""; }
    } catch (_) {}
    ttsAudio = null;
    if (ttsKeepAlive) { clearInterval(ttsKeepAlive); ttsKeepAlive = null; }
    if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch (_) {} }
    if (ttsPendingEnd) { const f = ttsPendingEnd; ttsPendingEnd = null; try { f(); } catch (_) {} }
  }

  function ttsPickVoice() {
    try {
      const voices = window.speechSynthesis.getVoices() || [];
      return (
        voices.find((v) => /^en/i.test(v.lang) && /natural|neural|aria|jenny|ava|sonia|libby/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang) && /google us english|google uk english female/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang) && /female|zira|samantha/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang) && /google/i.test(v.name)) ||
        voices.find((v) => /^en/i.test(v.lang))
      );
    } catch (_) { return null; }
  }

  // split text into sentence-aligned chunks (Google TTS limit ~200 chars)
  function ttsChunk(text, max) {
    const parts = text.match(/[^.!?…]+[.!?…]*\s*|[^.!?…]+$/g) || [text];
    const out = [];
    let cur = "";
    for (let q of parts) {
      q = (q || "").trim();
      if (!q) continue;
      if ((cur + " " + q).trim().length <= max) { cur = (cur + " " + q).trim(); continue; }
      if (cur) { out.push(cur); cur = ""; }
      while (q.length > max) {
        let cut = q.lastIndexOf(" ", max);
        if (cut < 40) cut = max;
        out.push(q.slice(0, cut).trim());
        q = q.slice(cut).trim();
      }
      cur = q;
    }
    if (cur) out.push(cur);
    return out.length ? out : [text.slice(0, max)];
  }

  // Browser speech path — sentence chunks queued back-to-back + resume() keep-alive
  // (kills the Chrome "speaks a bit, then pauses" bug — no more ruk-ruk)
  function ttsBrowserSpeak(clean, onend) {
    if (!("speechSynthesis" in window)) { if (onend) setTimeout(onend, 60); return; }
    const chunks = ttsChunk(clean, 180);
    try {
      kalaSetChunks(chunks.map((c) => (c.match(/[A-Za-z0-9\u00C0-\u024F']+/g) || []).map((w) => [w, 0, 0])));
      KALA.mode = "char";
      seaFxStart();
    } catch (_) {}
    try { window.speechSynthesis.cancel(); } catch (_) {}
    let done = false;
    const fire = () => {
      if (done) return;
      done = true;
      if (ttsKeepAlive) { clearInterval(ttsKeepAlive); ttsKeepAlive = null; }
      if (ttsPendingEnd === fire) ttsPendingEnd = null;
      if (onend) onend();
    };
    ttsPendingEnd = fire;
    const guard = setTimeout(fire, Math.max(9000, clean.length * 80 + 6000));
    const voice = ttsPickVoice();
    chunks.forEach((c, i) => {
      const u = new SpeechSynthesisUtterance(c);
      u.rate = 1.0;
      u.pitch = 1.05;
      u.lang = "en-US";
      if (voice) u.voice = voice;
      u.onboundary = (e) => {
        try {
          if (KALA.mode === "char" && e && (e.name === "word" || typeof e.charIndex === "number")) kalaBoundary(i, e.charIndex || 0, c);
        } catch (_) {}
      };
      if (i === chunks.length - 1) {
        u.onend = () => { clearTimeout(guard); fire(); };
        u.onerror = () => { clearTimeout(guard); fire(); };
      }
      window.speechSynthesis.speak(u);
    });
    if (!ttsKeepAlive) {
      ttsKeepAlive = setInterval(() => {
        try { if (window.speechSynthesis.speaking) window.speechSynthesis.resume(); } catch (_) {}
      }, 8000);
    }
  }

  // Smooth mp3 path — prefetch all chunks from /api/tts, then play them back-to-back
  function ttsAudioSpeak(clean, onend, onFail, gen) {
    const chunks = ttsChunk(clean, 180);
    Promise.all(
      chunks.map((c) =>
        fetch("/api/tts?q=" + encodeURIComponent(c), { cache: "force-cache" })
          .then((r) => {
            if (!r.ok) throw new Error("tts " + r.status);
            let w = null;
            try { const hh = r.headers.get("X-TTS-Words"); if (hh) w = JSON.parse(atob(hh)); } catch (_) {}
            return r.blob().then((b) => ({ b: b, w: w }));
          })
      )
    )
      .then((items) => {
        if (gen !== ttsGen) return;
        ttsProxyFails = 0;
        const blobs = items.map((it) => it.b);
        try { kalaSetChunks(items.map((it) => it.w || [])); KALA.mode = "time"; } catch (_) {}
        let idx = 0;
        let cur = null;
        let done = false;
        let guard = null;
        const fire = () => {
          if (done) return;
          done = true;
          if (guard) clearTimeout(guard);
          if (ttsPendingEnd === fire) ttsPendingEnd = null;
          try { if (cur) { cur.onended = null; cur.onerror = null; cur.pause(); URL.revokeObjectURL(cur.src); } } catch (_) {}
          if (onend) onend();
        };
        ttsPendingEnd = fire;
        guard = setTimeout(fire, Math.max(15000, clean.length * 80 + 12000));
        const fallbackRest = (from) => {
          if (guard) clearTimeout(guard);
          try { ttsBrowserSpeak(chunks.slice(from).join(" "), onend); } catch (_) { fire(); }
        };
        const next = () => {
          if (gen !== ttsGen || done) return;
          if (idx >= blobs.length) { fire(); return; }
          try { if (cur) { cur.onended = null; cur.onerror = null; URL.revokeObjectURL(cur.src); } } catch (_) {}
          const a = new Audio(URL.createObjectURL(blobs[idx]));
          cur = a;
          ttsAudio = a;
          const at = idx;
          idx++;
          KALA.at = at;
          a.onended = () => {
            try { KALA.accumMs += (isFinite(a.duration) && a.duration > 0 ? a.duration : kalaChunkSec(at)) * 1000; } catch (_) {}
            next();
          };
          a.onerror = () => { if (gen !== ttsGen) return; fallbackRest(at); };
          try { seaAttachAnalyser(a); seaFxStart(); } catch (_) { seaFxStart(); }
          a.play().catch(() => { if (gen !== ttsGen) return; fallbackRest(at); });
        };
        next();
      })
      .catch(() => { if (gen === ttsGen) onFail(); });
  }

  /* ---------- TTS: AI replies spoken aloud ---------- */
  function speakIfOn(text, onend, msgEl) {
    if (!ttsOn || !text) { if (onend) setTimeout(onend, 60); return; }
    try {
      ttsStopAll();
      const gen = ttsGen;
      const fin = () => {
        try { kalaStop(); } catch (_) {}
        try { seaFxStop(); } catch (_) {}
        if (onend) onend();
      };
      // strip markdown/code for natural speech
      let clean = text
        .replace(/```[\s\S]*?```/g, " code block omitted ")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
        .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/[#*_>~]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      // never speak emojis/symbols (TTS reads them out as words)
      clean = clean.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2190}-\u{21FF}\u{203C}\u{2049}\u{200D}\u{FE0F}\u{20E3}\u00A9\u00AE\u2122]/gu, " ");
      // Roman Urdu -> phonetic English (PHON_MAP lives at module scope — shared with karaoke)
      clean = clean.replace(/[A-Za-z][A-Za-z']*/g, (w) => {
        const r = PHON_MAP[w.toLowerCase()];
        if (!r) return w;
        return (w[0] === w[0].toUpperCase() && w[0] !== w[0].toLowerCase()) ? r[0].toUpperCase() + r.slice(1) : r;
      });
      clean = clean.replace(/\s+/g, " ").trim().slice(0, 1200);
      if (!clean) { if (onend) setTimeout(onend, 60); return; }
      try { kalaStart(msgEl || null); } catch (_) {}
      const startBrowser = () => {
        if (gen !== ttsGen) return;
        if ("speechSynthesis" in window) ttsBrowserSpeak(clean, fin);
        else if (fin) setTimeout(fin, 60);
      };
      const onProxyFail = () => {
        if (gen !== ttsGen) return;
        ttsProxyFails++;
        if (ttsProxyFails >= 3) ttsProxyCoolUntil = Date.now() + 60000;
        startBrowser();
      };
      // smooth mp3 first; after 3 fails cool down for 60s, then browser voice
      if (ttsProxyFails >= 3 && Date.now() < ttsProxyCoolUntil) { startBrowser(); return; }
      ttsAudioSpeak(clean, fin, onProxyFail, gen);
    } catch (_) {
      try { kalaStop(); } catch (_) {}
      try { seaFxStop(); } catch (_) {}
      if (onend) onend();
    }
  }

  function setTts(on) {
    ttsOn = on;
    ttsBtn.classList.toggle("active-tts", on);
    ttsBtn.setAttribute("aria-pressed", String(on));
    ttsBtn.title = "AI voice: " + (on ? "ON" : "OFF");
    ttsBtn.querySelector(".ic-vol-on").style.display = on ? "block" : "none";
    ttsBtn.querySelector(".ic-vol-off").style.display = on ? "none" : "block";
    if (!on) ttsStopAll();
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
      try { document.body.classList.add("mic-live"); } catch (_) {}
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
    try { document.body.classList.remove("mic-live"); } catch (_) {}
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

  function enterApp() {
    splash.classList.add("hide");
    splash.setAttribute("aria-hidden", "true");
    try { sessionStorage.setItem("sea_ai_splash", "1"); } catch (_) {}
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
    // IMAGE attach → vision (stored as data URL, sent multimodal when supported)
    if (file.type && file.type.startsWith("image/")) {
      if (file.size > 4 * 1024 * 1024) { toast("Image too large (max 4MB)", "err"); return; }
      try {
        const dataUrl = await new Promise((res, rej) => {
          const fr = new FileReader();
          fr.onload = () => res(fr.result);
          fr.onerror = rej;
          fr.readAsDataURL(file);
        });
        attachment = { name, kind: "image", text: "", imageData: dataUrl };
        attachName.textContent = name;
        attachMeta.textContent = "· image (AI can see it)";
        attachBar.classList.remove("hidden");
        toast(`Image attached: ${name}`, "ok");
      } catch (_) { toast("Could not read image", "err"); }
      return;
    }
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
    ttsStopAll();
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
  const STARTER_PROMPTS = [
    "Explain this topic like I'm 12, with one real-world analogy:",
    "Turn these rough notes into a clean, professional email:",
    "Review this code for bugs, security issues and performance — then give the fixed version:",
    "Make a 7-day study plan for this syllabus with daily goals and revision slots:",
    "Give me 10 viral video hook ideas for this topic in Urdu + English:",
    "Summarize this article into 5 bullet points with the key numbers:",
    "Write a strong CV bullet list for this job description:",
    "Compare these two options in a decision table (pros, cons, best for):",
  ];
  function getPrompts() {
    try {
      const raw = localStorage.getItem(LS_PROMPTS);
      if (raw === null) {
        localStorage.setItem(LS_PROMPTS, JSON.stringify(STARTER_PROMPTS));
        return STARTER_PROMPTS.slice();
      }
      return JSON.parse(raw) || [];
    } catch (_) { return []; }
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
        <button class="p-use">Use</button><button class="p-del" aria-label="Delete"><svg class="ic" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>`;
      const useBtn = el.querySelector(".p-use");
      if (useBtn) useBtn.addEventListener("click", () => {
        input.value = p;
        autoGrow();
        closeModal(promptModal);
        input.focus();
        toast("Prompt inserted", "ok");
      });
      const delP = el.querySelector(".p-del");
      if (delP) delP.addEventListener("click", () => {
        const l = getPrompts(); l.splice(i, 1); setPrompts(l); renderPrompts();
      });
      promptList.appendChild(el);
    });
  }

  /* ================= DASHBOARD ================= */
  function renderInsights(dashBody) {
    try {
      // ---- Heatmap: last 18 weeks ----
      const hm = $("#heatMap");
      if (hm) {
        const days = stats.days || {};
        const today = new Date();
        const start = new Date(today);
        start.setDate(start.getDate() - (18 * 7 - 1));
        // align to Sunday
        while (start.getDay() !== 0) start.setDate(start.getDate() - 1);
        let html = "";
        const d = new Date(start);
        while (d <= today) {
          html += '<div class="hm-col">';
          for (let i = 0; i < 7; i++) {
            if (d > today) { html += '<div class="hm-cell"></div>'; d.setDate(d.getDate() + 1); continue; }
            const key = d.toISOString().slice(0, 10);
            const n = days[key] || 0;
            const lvl = n === 0 ? "" : n <= 2 ? " l1" : n <= 6 ? " l2" : " l3";
            html += `<div class="hm-cell${lvl}" title="${key}: ${n} messages"></div>`;
            d.setDate(d.getDate() + 1);
          }
          html += "</div>";
        }
        hm.innerHTML = html;
      }

      // ---- Model usage bars ----
      const mu = $("#modelUsage");
      if (mu) {
        const models = stats.models || {};
        const entries = Object.entries(models).sort((a, b) => b[1] - a[1]).slice(0, 6);
        if (!entries.length) {
          mu.innerHTML = '<div class="mem-empty">No replies yet — start chatting!</div>';
        } else {
          const max = entries[0][1] || 1;
          const names = {};
          Array.from(modelSelect.options).forEach((o) => { names[o.value] = o.text; });
          mu.innerHTML = entries.map(([k, v]) =>
            `<div class="mu-row"><span class="mu-name">${escapeHtml(names[k] || k)}</span><div class="mu-bar"><div class="mu-fill" style="width:${Math.round((v / max) * 100)}%"></div></div><span class="mu-n">${v}</span></div>`
          ).join("");
        }
      }

      // ---- Achievements ----
      const badgesEl = $("#badges");
      if (badgesEl) {
        const msgs = stats.messages || 0;
        const imgs = stats.images || 0;
        const vids = stats.videos || 0;
        const daysN = Object.keys(stats.days || {}).length;
        const modelsN = Object.keys(stats.models || {}).length;
        const totalMs = Object.values(stats.respMs || {}).flat();
        const avgMs = totalMs.length ? Math.round(totalMs.reduce((a, b) => a + b, 0) / totalMs.length) : 0;
        const defs = [
          { ico: "🐣", lab: "First words", ok: msgs >= 1 },
          { ico: "💬", lab: "100 chats msg", ok: msgs >= 100 },
          { ico: "🔥", lab: "500 messages", ok: msgs >= 500 },
          { ico: "🖼️", lab: "10 images", ok: imgs >= 10 },
          { ico: "🎬", lab: "5 videos", ok: vids >= 5 },
          { ico: "📅", lab: "7 active days", ok: daysN >= 7 },
          { ico: "🧠", lab: "3 models used", ok: modelsN >= 3 },
          { ico: "⚡", lab: "Avg < 3s reply", ok: avgMs > 0 && avgMs < 3000 },
          { ico: "🏆", lab: "1000 messages", ok: msgs >= 1000 },
          { ico: "🌊", lab: "SEA legend", ok: msgs >= 50 && imgs >= 5 },
        ];
        badgesEl.innerHTML = defs.map((b) =>
          `<div class="badge${b.ok ? " unlocked" : ""}" title="${b.ok ? "Unlocked!" : "Locked"}"><span class="b-ico">${b.ico}</span>${b.lab}</div>`
        ).join("");
      }

      // ---- Weekly report button ----
      const wbtn = $("#weeklyBtn");
      const wout = $("#weeklyOut");
      if (wbtn && wout && !wbtn._bound) {
        wbtn._bound = true;
        wbtn.addEventListener("click", async () => {
          const days = stats.days || {};
          let sum = 0, best = "-", bestN = 0;
          const rows = [];
          for (let i = 6; i >= 0; i--) {
            const dt = new Date(); dt.setDate(dt.getDate() - i);
            const key = dt.toISOString().slice(0, 10);
            const n = days[key] || 0;
            sum += n;
            if (n > bestN) { bestN = n; best = key; }
            rows.push(`${dt.toLocaleDateString(undefined, { weekday: "short" })}: ${n}`);
          }
          const models = stats.models || {};
          const topModel = Object.entries(models).sort((a, b) => b[1] - a[1])[0];
          const names = {};
          Array.from(modelSelect.options).forEach((o) => { names[o.value] = o.text; });
          const report =
`📊 SEA AI Weekly Report
${"─".repeat(28)}
Messages this week: ${sum}
Busiest day: ${best} (${bestN})
Images made: ${stats.images || 0} · Videos: ${stats.videos || 0}
Tokens (est): ${(stats.tokens || 0).toLocaleString()}
Top model: ${topModel ? (names[topModel[0]] || topModel[0]) + " (" + topModel[1] + ")" : "—"}
Active days total: ${Object.keys(days).length}
${"─".repeat(28)}
POWERED BY SEA`;
          wout.textContent = report;
          wout.classList.remove("hidden");
          try { await navigator.clipboard.writeText(report); toast("Weekly report copied!", "ok"); }
          catch (_) { toast("Report ready below", "ok"); }
        });
      }
    } catch (e) { console.warn("insights", e); }
  }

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
      `<div class="stat-box"><div class="s-val" data-target="${String(c.v).replace(/[^0-9.]/g, "")}">${c.v}</div><div class="s-lab">${c.l}</div></div>`
    ).join("");
    // premium count-up animation
    statGrid.querySelectorAll(".s-val").forEach((el) => {
      const raw = el.getAttribute("data-target") || "";
      const end = parseFloat(raw);
      if (!isFinite(end) || end <= 0) return;
      const suffix = (el.textContent || "").replace(/[0-9.,]/g, "");
      const isK = suffix.includes("k") || (el.textContent || "").includes("k");
      const dur = 700;
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        const ease = 1 - Math.pow(1 - p, 3);
        const val = Math.round(end * ease);
        el.textContent = isK ? val + "k" : String(val);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = cards.find((x) => String(x.v).startsWith(raw))?.v ?? el.textContent;
      };
      requestAnimationFrame(step);
    });

    // Memory list (what AI remembers about you)
    const dashBody = statGrid.parentElement;
    let memBox = dashBody.querySelector(".mem-list");
    const memHead = dashBody.querySelector(".mem-title");
    if (!memHead) {
      const h = document.createElement("div");
      h.className = "mem-title";
      h.style.cssText = "margin-top:18px;font-size:13px;font-weight:800;letter-spacing:1.5px;color:var(--muted);text-transform:uppercase";
      h.textContent = "AI Memory" + (memory.length ? ` (${memory.length})` : "");
      dashBody.appendChild(h);
      const list = document.createElement("div");
      list.className = "mem-list";
      dashBody.appendChild(list);
      memBox = list;
    }
    if (memBox) {
      memBox.innerHTML = memory.length
        ? memory.map((m) => `<div class="mem-item"><span>${escapeHtml(m.text)}</span><button data-mid="${m.id}" title="Forget"><svg class="ic" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>`).join("")
        : `<div class="mem-empty">Nothing remembered yet — say "remember that my name is …"</div>`;
      memBox.querySelectorAll("button[data-mid]").forEach((b) => {
        b.addEventListener("click", () => {
          memory = memory.filter((x) => x.id !== b.dataset.mid);
          save();
          renderDashboard();
          toast("Forgot that", "ok");
        });
      });
    }

    renderInsights(dashBody);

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
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/><path d="M11 8v6M8 11h6"/></svg>', label: researchOn ? "Turn OFF Deep Research" : "Turn ON Deep Research (cited multi-source)", hint: "Ctrl+Shift+R", run: () => setResearch(!researchOn) },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>', label: "Projects manager", hint: "", run: () => { closeSidebar(); openProjectsManager(); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5a3 3 0 0 0-3 3v1a3 3 0 0 0-3 3c0 1.5 1 2.5 2 3v1a3 3 0 0 0 3 3h0a3 3 0 0 0 3-3v-1c1-.5 2-1.5 2-3a3 3 0 0 0-3-3V8a3 3 0 0 0-3-3z"/></svg>', label: "Memory manager", hint: "", run: () => { closeSidebar(); openMemoryManager(); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h12"/></svg>', label: "Keyboard shortcuts", hint: "Ctrl+/", run: () => openModal($("#shortcutsModal")) },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>', label: "Toggle Agent Mode", hint: "plan → search → answer · Ctrl+Shift+A", run: () => { setAgent(!agentOn); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>', label: "URL Chat — read a webpage", hint: "paste a link → Read & chat", run: () => { input.focus(); toast("Paste any link in the chat — a Read & chat chip will appear", "ok"); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/></svg>', label: "Magic Prompt", hint: "AI upgrades your prompt", run: () => { magicPrompt(); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 14l4-4 4 4 4-6"/></svg>', label: "Toggle live stats HUD", hint: "ms · tokens · speed", run: () => { setHud(!hudOn); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>', label: "All functions — full directory", hint: "every tool in one place", run: () => { closeSidebar(); openModal($("#funcsModal")); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/></svg>', label: "Transform UI (Ghost / Ocean)", hint: "morph theme + layout", run: () => { closeSidebar(); cycleMorph(); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>', label: webOn ? "Turn OFF live web search" : "Turn ON live web search", hint: "Ctrl+Shift+W", run: () => setWeb(!webOn) },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>', label: ttsOn ? "Turn OFF AI voice" : "Turn ON AI voice", hint: "Ctrl+Shift+V", run: () => setTts(!ttsOn) },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>', label: "Start voice call", hint: "", run: () => startCall() },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 14l4-4 4 4 5-6"/></svg>', label: "Open usage dashboard", hint: "", run: () => { renderDashboard(); openModal(dashModal); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>', label: "Open gallery (all images & videos)", hint: "", run: () => { closeSidebar(); openGallery(); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>', label: "Generate 4 image variations…", hint: "", run: () => { input.value = "4 images of "; input.focus(); autoGrow(); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>', label: "Open prompt library", hint: "", run: () => { renderPrompts(); openModal(promptModal); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/></svg>', label: "Open code canvas", hint: "", run: () => openModal(codeModal) },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>', label: "Download SEA AI app", hint: "", run: () => { location.href = "download.html"; } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>', label: "Generate image (/imagine …)", hint: "", run: () => { input.value = "/imagine "; input.focus(); autoGrow(); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>', label: "Clear current chat", hint: "", run: () => clearBtn.click() },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>', label: "Export chat as Markdown", hint: "", run: () => exportChat("md") },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>', label: "Export chat as Text", hint: "", run: () => exportChat("txt") },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1"/><path d="M16 3h1a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2 2 2 0 0 0-2 2v5a2 2 0 0 1-2 2h-1"/></svg>', label: "Export chat as JSON", hint: "", run: () => exportChat("json") },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h2M8 17h4M14 13h2M14 17h2"/></svg>', label: "Save chat as PDF", hint: "print", run: () => exportChat("pdf") },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>', label: "Copy share link for this chat", hint: "", run: () => shareChatLink() },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/></svg>', label: "Toggle sidebar (show / hide)", hint: "Ctrl+B", run: () => toggleSidebar() },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4"/></svg>', label: "Compare 2 models side-by-side", hint: "", run: () => toggleCompareMode() },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>', label: "Chat settings (rename / folder / instructions)", hint: "", run: () => { const c = currentChat(); if (c) openChatSettings(c.id); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>', label: "Export ALL chats (JSON backup)", hint: "", run: () => exportAllChats() },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>', label: "Import chats from JSON backup", hint: "", run: () => importInput.click() },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/></svg>', label: "Pin current chat", hint: "", run: () => { const c = currentChat(); if (c) { c.pinned = !c.pinned; save(); renderHistory(); toast(c.pinned ? "Pinned" : "Unpinned", "ok"); } } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/></svg>', label: "Toggle focus mode (hide sidebar)", hint: "Ctrl+Shift+Z", run: () => { const b = $("#focusBtn"); b && b.click(); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>', label: "Search in this chat", hint: "Ctrl+F", run: () => { const b = $("#chatSearchBtn"); b && b.click(); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>', label: "Raise creativity (more imaginative)", hint: "", run: () => { creativity = Math.min(100, creativity + 15); const tr = $("#tempRange"); if (tr) tr.value = creativity; const tv = $("#tempVal"); if (tv) tv.textContent = creativity; save(); toast("Creativity → " + creativity, "ok"); } },
      { ico: '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>', label: "Lower creativity (more focused)", hint: "", run: () => { creativity = Math.max(0, creativity - 15); const tr = $("#tempRange"); if (tr) tr.value = creativity; const tv = $("#tempVal"); if (tv) tv.textContent = creativity; save(); toast("Creativity → " + creativity, "ok"); } },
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
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "r") { e.preventDefault(); setResearch(!researchOn); return; }
    if (e.ctrlKey && e.key === "/") { e.preventDefault(); openModal($("#shortcutsModal")); return; }
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "v") { e.preventDefault(); setTts(!ttsOn); return; }
    if (e.ctrlKey && !e.shiftKey && (e.key === "f" || e.key === "F")) {
      const inField = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "");
      if (!inField) { e.preventDefault(); const b = $("#chatSearchBtn"); b && b.click(); return; }
    }
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "z") {
      e.preventDefault();
      const b = $("#focusBtn");
      b && b.click();
      return;
    }
    // Ctrl+B → toggle sidebar (ChatGPT-style)
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === "b" || e.key === "B")) {
      e.preventDefault();
      toggleSidebar();
      return;
    }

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
    // v38: 402 FREE_LIMIT (1 reply / 45s) — handled by askAI (patient wait + retry)
    if (res.status === 402) return res;
    if (res.status === 503 || res.status === 429) {
      try { res.body && res.body.cancel(); } catch (_) {}
      if (onWait) { try { onWait(); } catch (_) {} }
      // patient abort-aware wait — no answer deadline anymore
      await new Promise((resolve, reject) => {
        const t = setTimeout(resolve, 10000);
        if (opts.signal) {
          if (opts.signal.aborted) {
            clearTimeout(t);
            const e = new Error("Aborted"); e.name = "AbortError"; reject(e);
            return;
          }
          opts.signal.addEventListener("abort", () => {
            clearTimeout(t);
            const e = new Error("Aborted"); e.name = "AbortError"; reject(e);
          }, { once: true });
        }
      });
      if (opts.signal && opts.signal.aborted) {
        const e = new Error("Aborted"); e.name = "AbortError"; throw e;
      }
      res = await fetch(url, opts);
    }
    return res;
  }

  async function askAI(history, webSources, opts) {
    abortCtrl = new AbortController();
    // ===== v39: NO answer deadline — wait as long as needed; free-tier windows auto-retry =====
    // MEGA PACK 6: custom persona support
    let sys;
    const pv = personaSelect ? personaSelect.value : "sea";
    if (pv && pv.startsWith("custom:")) {
      const cp = customPersonas.find((x) => "custom:" + x.id === pv);
      sys = SYSTEM_PROMPT + (cp && cp.instructions ? "\n\n[Custom persona \"" + cp.name + "\" — follow these instructions always:]\n" + String(cp.instructions).slice(0, 600) : "");
    } else {
      sys = PERSONAS[pv] || SYSTEM_PROMPT;
    }
    sys += memoryContext();
    // MEGA PACK 6: knowledge base injection (top chunks for this question)
    try {
      const lastUser = [...history].reverse().find((m) => m.role === "user" && typeof m.content === "string");
      if (lastUser) sys += kbContext(lastUser.content);
    } catch (_) {}
    try {
      const cc = currentChat();
      if (cc && cc.instructions) sys += "\n\n[This chat's custom instructions — always follow:]\n" + String(cc.instructions).slice(0, 500);
      if (cc && cc.projectId) {
        const pr = projects.find((x) => x.id === cc.projectId);
        if (pr && pr.instructions) sys += "\n\n[Project \"" + pr.name + "\" instructions — always follow:]\n" + String(pr.instructions).slice(0, 500);
      }
    } catch (_) {}
    if (opts && opts.research) {
      sys += "\n\nDEEP RESEARCH MODE: You were given multiple live sources. Write a thorough, well-structured answer using them. Cite inline with numeric markers like [1], [2] that match the source order. Include a final section:\n## Sources\nthen a numbered list: - [n] Title — URL. Prefer recent facts; if sources conflict, mention both.";
    }
    if (webSources && webSources.length) sys += buildWebContext(webSources);
    // Mega Pack 7: URL-chat page context
    if (pageCtx && pageCtx.text) {
      sys += "\n\n[WEBPAGE \"" + String(pageCtx.title || "").slice(0, 120) + "\" — " + pageCtx.url + "]\n" +
        String(pageCtx.text).slice(0, 9000) +
        "\n[END WEBPAGE — cite the URL when relevant]";
    }
    // vision: if last user msg has image, try multimodal content array
    const msgs = [{ role: "system", content: sys }, ...history.map((m) => ({ ...m }))];
    try {
      const lastUserIdx = (() => { for (let i = msgs.length - 1; i >= 0; i--) if (msgs[i].role === "user") return i; return -1; })();
      if (lastUserIdx >= 0) {
        // find matching raw message with img via closure c
        const cc = currentChat();
        const raw = cc && [...cc.messages].reverse().find((m) => m.role === "user" && m.img);
        const histIdx = lastUserIdx - 1;
        if (raw && raw.img && history[histIdx] && history[histIdx].content === raw.content) {
          msgs[lastUserIdx] = {
            role: "user",
            content: [
              { type: "text", text: raw.content },
              { type: "image_url", image_url: { url: raw.img } },
            ],
          };
        }
      }
    } catch (_) {}
    const body = {
      model: modelSelect.value || "openai-fast",
      messages: msgs,
      stream: true,
      // creativity slider: 0=focused … 70=balanced … 100=very imaginative
      temperature: +(0.3 + (creativity / 100) * 1.1).toFixed(2),
      referrer: "sea-ai-app",
    };

    // Endpoints: proxy first — unless its IP is cooling, then direct first
    const endpoints = Date.now() < rlProxyUntil
      ? ["https://text.pollinations.ai/openai", "/api/ask"]
      : ["/api/ask", "https://text.pollinations.ai/openai"];
    let lastErr = null;
    let sawFreeLimit = false;
    let freeLimitWaits = 0;
    // Buffered answer: full reply appears at once (no partial stream), NO time cap
    let full = "";
    let think = "";

    const waitCooldown = async () => {
      let ms = rlUntil - Date.now();
      if (ms <= 0) ms = 1500;
      ms = Math.min(ms, 50000);
      const secs = Math.ceil(ms / 1000);
      try { yieldCb("", "⏳ Free tier cooldown — retrying automatically in " + secs + "s…"); } catch (_) {}
      await new Promise((resolve, reject) => {
        const t = setTimeout(resolve, ms);
        const onAbort = () => {
          clearTimeout(t);
          const e = new Error("Aborted"); e.name = "AbortError"; reject(e);
        };
        if (abortCtrl.signal.aborted) { onAbort(); return; }
        abortCtrl.signal.addEventListener("abort", onAbort, { once: true });
      });
    };

    const handle402 = async (res, endpoint) => {
      sawFreeLimit = true;
      try {
        const txt = await res.text();
        setRlFromText(txt);
        if (endpoint === "/api/ask") rlProxyUntil = Date.now() + rlSecs * 1000;
      } catch (_) {
        if (!rlUntil || Date.now() >= rlUntil) { rlSecs = 45; rlUntil = Date.now() + 45000; }
      }
      lastErr = new Error("free limit");
    };

    // Patient loop: no artificial deadline — wait out free-tier windows and retry
    for (let round = 0; round < 3; round++) {
      let waited = false;
      for (const endpoint of endpoints) {
        // ---- streaming attempt ----
        try {
          const res = await fetchWithRetry(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
            signal: abortCtrl.signal,
          }, () => { try { yieldCb("", "⏳ Rate limited — retrying…"); } catch (_) {} });

          if (res.status === 402) {
            await handle402(res, endpoint);
            if (freeLimitWaits < 2) {
              freeLimitWaits++;
              await waitCooldown(); // wait out the window — then full round retries
              waited = true;
              break;
            }
            continue; // last resort: try other endpoint, then fall through
          }

          if (res.ok && res.body) {
            const reader = res.body.getReader();
            const dec = new TextDecoder();
            let buf = "";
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
                  const dj = (j.choices && j.choices[0] && j.choices[0].delta) || {};
                  const delta =
                    dj.content ??
                    (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) ??
                    "";
                  if (dj.reasoning) think += dj.reasoning;
                  if (delta) full += delta;
                  if (!full && think) { try { yieldCb("", think); } catch (_) {} }
                } catch (_) {}
              }
            }
            if (full) return full;
          } else if (res.status === 404) {
            lastErr = new Error("proxy missing (404)");
            continue;
          } else if (!res.ok) {
            lastErr = new Error("AI request failed (" + res.status + ")");
            continue;
          }
        } catch (e) {
          if (e.name === "AbortError") throw e; // user stop only
          lastErr = e;
          continue;
        }

        // ---- non-streaming fallback ----
        try {
          const res2 = await fetchWithRetry(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...body, stream: false }),
            signal: abortCtrl.signal,
          }, () => { try { yieldCb("", "⏳ Rate limited — retrying…"); } catch (_) {} });
          if (res2.status === 402) {
            await handle402(res2, endpoint);
            if (freeLimitWaits < 2) {
              freeLimitWaits++;
              await waitCooldown();
              waited = true;
              break;
            }
            continue;
          }
          if (res2.ok) {
            const j = await res2.json();
            const txt = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || "";
            if (txt) { full = txt; return txt; }
          } else {
            lastErr = new Error("AI request failed (" + res2.status + ")");
          }
        } catch (e) {
          if (e.name === "AbortError") throw e;
          lastErr = e;
        }
      }
      if (!waited) break; // full pass without a cooldown wait → done retrying
    }

    if (full) return full;
    // Free-tier still blocking after patient retries → local quick answer or clear cooldown card
    if (sawFreeLimit || Date.now() < rlUntil) {
      if (Date.now() >= rlUntil) { rlSecs = 45; rlUntil = Date.now() + 45000; }
      const lastU = (() => {
        try {
          const m = [...(history || [])].reverse().find((x) => x.role === "user");
          return (m && m.content) || "";
        } catch (_) { return ""; }
      })();
      const local = matchLocalQuick(lastU);
      if (local) return local;
      return cooldownMsg();
    }
    throw lastErr || new Error("All AI endpoints failed");
  }

  let yieldCb = () => {};

  /* ---------- Send flow ---------- */
  async function sendMessage(presetText, reuseLastUser = false) {
    if (streaming) {
      // answers cannot be skipped — full reply always appears (no time limit)
      if (abortCtrl) { toast("Full answer is loading — it will come through, no time limit", ""); return; }
      // stuck streaming flag (previous crash) — unstick and continue
      streaming = false;
      sendBtn.classList.remove("streaming");
    }
    const text = (presetText ?? input.value).trim();
    // URL auto-summarize flag — MUST be declared before first use (TDZ bug fix)
    let webAuto = null;
    if (!reuseLastUser && text) {
      const justUrl = text.match(/^https?:\/\/\S{8,}$/i);
      if (justUrl && !detectMediaIntent(text)) webAuto = text;
    }

    if (!reuseLastUser) {
      if (!text) return;
      if (!chats.length || !currentChat()) newChat(true);
      // clear follow-up chips from previous reply
      const srow0 = document.getElementById("suggestRow");
      if (srow0) srow0.classList.add("hidden");
      // MEGA PACK 6: smart reminder — "remind me X in Y" → set reminder, skip AI
      try { if (trySmartReminder(text)) { input.value = ""; autoGrow(); return; } } catch (_) {}
    }
    const c = currentChat();
    if (!c) return;

    if (!reuseLastUser) {
      if (!c.messages.length) {
        // Smart title (Mega Pack 7): strip filler, keep the real subject
        let t = text.replace(/^(hey|hi|hello|yo|salam|assalam|pls|please|can you|could you|would you|tell me|explain|what is|what's|what is the|how do|how can|how to|i want|i need|i'd like|give me|make me|create|write|show me|describe)\b[\s,:-]*/i, "")
          .replace(/[?.!,]+$/g, "").trim();
        if (!t) t = text.replace(/[?.!,]+$/g, "").trim();
        if (t.length > 40) t = t.slice(0, 40).trim().replace(/\s+\S*$/, "") + "…";
        c.title = t ? t.charAt(0).toUpperCase() + t.slice(1) : "New Chat";
        renderHistory();
      }
      let userContent = text;
      let userImage = null;
      if (webAuto) {
        userContent = "Summarize this webpage clearly with key points, title, and takeaways:\n" + webAuto;
      }
      if (attachment && attachment.kind === "image" && attachment.imageData) {
        userImage = attachment.imageData;
        userContent = text + `\n\n[Attached image: ${attachment.name} — describe or answer about it if relevant.]`;
      } else if (attachment && attachment.text) {
        userContent = text + `\n\n--- ATTACHED FILE: ${attachment.name} ---\n` + attachment.text.slice(0, 12000);
      }
      c.messages.push({ role: "user", content: userContent, display: text, file: attachment ? attachment.name : null, img: userImage, ts: Date.now() });
      bumpStat("msg", text.split(/\s+/).length);
      addMemory(text);
    } else if (!c.messages.length || c.messages[c.messages.length - 1].role !== "user") {
      return;
    }

    // Model compare mode (Mega Pack 4)
    if (compareMode && !reuseLastUser && text) {
      input.value = "";
      autoGrow();
      compareMode = false;
      input.classList.remove("compare-on");
      input.placeholder = "Ask anything… or describe an image / video to generate";
      clearAttachment();
      runModelCompare(text);
      return;
    }

    // Smart media intent: /imagine, /video, or natural language (image/video banao…)
    const mediaIntent = !reuseLastUser ? detectMediaIntent(text) : null;
    if (mediaIntent) {
      input.value = "";
      autoGrow();
      renderHistory();
      if (!reuseLastUser) {
        const un2 = msgNode(c.messages[c.messages.length - 1]);
        messagesEl.appendChild(un2);
        seaFlyIn(un2);
        scrollBottom();
      }
      save();
      if (mediaIntent.type === "video") {
        handleVideo(mediaIntent.prompt, "720", mediaIntent.duration || 8, false);
      } else if (mediaIntent.batch) handleImagineGrid(mediaIntent.prompt, false);
      else handleImagine(mediaIntent.prompt, false);
      clearAttachment();
      input.focus();
      return;
    }
    clearAttachment();
    // ---- Agent Mode intercept (Mega Pack 7): plan → search → answer ----
    if (agentOn && !reuseLastUser) {
      input.value = "";
      autoGrow();
      runAgent(text);
      return;
    }
    const pending = { role: "assistant", content: "", pending: true, ts: Date.now() };
    c.messages.push(pending);
    input.value = "";
    autoGrow();
    emptyState.classList.add("hidden");
    try { document.getElementById("heroRestore").classList.add("hidden"); } catch (_) {}
    syncHeroUI();
    if (reuseLastUser) {
      // previous nodes already rendered; only append the pending assistant node
      const lastNode = messagesEl.lastElementChild;
      if (lastNode && lastNode.classList.contains("msg") &&
          lastNode.classList.contains("ai") &&
          lastNode.querySelector(".bubble")?.querySelector(".typing")) {
        lastNode.remove(); // remove stale typing node if any
      }
    } else {
      const un = msgNode(c.messages[c.messages.length - 2]);
      messagesEl.appendChild(un);
      seaFlyIn(un);
    }
    messagesEl.appendChild(msgNode(pending));
    scrollBottom();
    save();

    streaming = true;
    sendBtn.classList.add("streaming");
    let lastPaint = 0;
    const t0 = performance.now();
    let streamStart = 0;
    let lastLen = 0;
    let cps = 0;
    let bubble = null;
    try {
      bubble = messagesEl.lastElementChild.querySelector(".bubble");
    } catch (_) {}
    if (!bubble) bubble = { innerHTML: "" };

    yieldCb = (full, think) => {
      pending.content = full;
      const now = Date.now();
      // speed metrics
      if (!streamStart) streamStart = now;
      const elapsed = (now - streamStart) / 1000;
      if (elapsed > 0.25) {
        const delta = full.length - lastLen;
        if (delta >= 0) {
          const inst = delta / Math.max(0.05, (now - (yieldCb._lastT || streamStart)) / 1000);
          cps = cps ? Math.round(cps * 0.7 + inst * 0.3) : Math.round(inst);
        }
        lastLen = full.length;
      }
      yieldCb._lastT = now;
      // throttle: repaint at most every 90ms (fast streams stay smooth, not janky)
      if (now - lastPaint < 90) return;
      lastPaint = now;
      const thinkHtml = !full && think
        ? `<span class="think-bubble">${escapeHtml(think.slice(-260))}</span>`
        : "";
      const speedHtml = cps > 0
        ? `<div class="stream-speed"><b>${cps}</b> chars/s <span>·</span> <b>${(full.length).toLocaleString()}</b> chars</div>`
        : "";
      bubble.innerHTML = thinkHtml + mdRender(full) + speedHtml + '<span class="typing"><i></i><i></i><i></i></span>';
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

      // LIVE WEB SEARCH (manual toggle OR auto-research keywords) + DEEP RESEARCH (Mega Pack 5)
      let webSources = [];
      const autoResearch = wantsResearch(probeText) || !!webAuto;
      const deep = researchOn;
      if (webOn || autoResearch || deep) {
        bubble.innerHTML = '<span class="typing"><i></i><i></i><i></i></span> <svg class="ic" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg> ' + (deep ? "Deep research — multi-source scan…" : autoResearch && !webOn ? "Researching latest info…" : "Searching the web…");
        try {
          if (deep) {
            const qs = researchQueries(probeText || text);
            const batches = await Promise.all(qs.map((q) => webSearch(q).catch(() => [])));
            const seen = new Set();
            webSources = [];
            batches.forEach((arr) => (arr || []).forEach((sc) => {
              if (sc && sc.url && !seen.has(sc.url)) { seen.add(sc.url); webSources.push(sc); }
            }));
            webSources = webSources.slice(0, 12);
          } else {
            webSources = await webSearch(probeText || text);
          }
        } catch (_) {}
      }

      const answer = await askAI(history, webSources, { research: deep && webSources.length > 0 });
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
      // Insights: response time + model usage + token estimate (Mega Pack 4)
      try {
        const ms = Math.round(performance.now() - t0);
        updateHud(ms, null);
        if (pending && pending.content && !pending.pending && !pending.content.startsWith("⚠️")) {
          const mk = modelSelect.value || "openai-fast";
          stats.respMs = stats.respMs || {};
          const arr = Array.isArray(stats.respMs[mk]) ? stats.respMs[mk] : [];
          arr.push(ms);
          if (arr.length > 40) arr.shift();
          stats.respMs[mk] = arr;
          stats.models = stats.models || {};
          stats.models[mk] = (stats.models[mk] || 0) + 1;
          const words = String(pending.content).split(/\s+/).filter(Boolean).length;
          stats.tokens = (stats.tokens || 0) + Math.round(words * 1.3);
          pending.ms = ms;
          pending.cps = cps || 0;
        }
      } catch (_) {}
      if (pending && pending.content && !pending.pending) {
        notifyReply("SEA AI replied", String(pending.content).slice(0, 120) + "…");
        showSuggestions(String(pending.content || ""));
      }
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
        speakIfOn(pending.content, () => { if (callActive) callRestartListen(); }, messagesEl.lastElementChild);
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
  function isMobileNav() { return window.matchMedia("(max-width:900px)").matches; }

  function openSidebar() {
    if (isMobileNav()) {
      sidebar.classList.add("open");
      overlay.classList.add("show");
      menuBtn.classList.add("x");
    } else {
      // expand sidebar (ChatGPT-style)
      document.getElementById("app").classList.remove("sb-collapsed");
      menuBtn.setAttribute("aria-expanded", "true");
      try { localStorage.setItem("sea_ai_sb", "1"); } catch (_) {}
    }
  }

  function closeSidebar() {
    if (isMobileNav()) {
      sidebar.classList.remove("open");
      overlay.classList.remove("show");
      menuBtn.classList.remove("x");
    }
    // Desktop: only the toggle button collapses the sidebar (like ChatGPT)
  }

  function toggleSidebar() {
    if (isMobileNav()) {
      const open = !sidebar.classList.contains("open");
      sidebar.classList.toggle("open", open);
      overlay.classList.toggle("show", open);
      menuBtn.classList.toggle("x", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      return;
    }
    const app = document.getElementById("app");
    const collapsed = app.classList.toggle("sb-collapsed");
    menuBtn.setAttribute("aria-expanded", String(!collapsed));
    try { localStorage.setItem("sea_ai_sb", collapsed ? "0" : "1"); } catch (_) {}
  }

  /* ---------- Auto-grow textarea ---------- */
  function autoGrow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 160) + "px";
  }

  /* ---------- Events ---------- */
  enterBtn.addEventListener("click", (e) => { e.stopPropagation(); enterApp(); });
  splash.addEventListener("click", () => enterApp());

  // Splash already skipped this session (return from download/about) → do NOT replay
  const splashActive = !splash.classList.contains("hide");

  if (splashActive) {
    // If user doesn't tap, auto-enter after 3.2s (welcome voice fully removed — never auto-speak)
    setTimeout(() => {
      if (!splash.classList.contains("hide")) enterApp();
    }, 3200);
  } else {
    // returning from download/about — splash already seen, skip it
    try { sessionStorage.setItem("sea_ai_splash", "1"); } catch (_) {}
  }

  menuBtn.addEventListener("click", toggleSidebar);
  menuBtn.title = "Toggle sidebar (Ctrl+B)";
  menuBtn.setAttribute("aria-expanded", "true");
  overlay.addEventListener("click", closeSidebar);
  newChatBtn.addEventListener("click", () => newChat());
  clearBtn.addEventListener("click", () => {
    const c = currentChat();
    if (c) { c.messages = []; c.title = "New Chat"; }
    renderMessages(); renderHistory(); save();
  });

  // --- Advanced pack handlers ---
  micBtn.addEventListener("click", toggleMic);
  ttsBtn.addEventListener("click", () => setTts(!ttsOn));

  // Creativity slider (Mega Pack 2)
  (() => {
    const tr = $("#tempRange");
    const tv = $("#tempVal");
    if (!tr) return;
    tr.value = String(creativity);
    if (tv) tv.textContent = String(creativity);
    tr.addEventListener("input", () => {
      creativity = parseInt(tr.value, 10) || 70;
      if (tv) tv.textContent = String(creativity);
      save();
    });
    tr.addEventListener("change", () => {
      const label = creativity < 25 ? "Focused" : creativity < 60 ? "Balanced" : creativity < 85 ? "Creative" : "Wild";
      toast(`Creativity → ${creativity} (${label})`, "ok");
    });
  })();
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

  /* ---------- MEGA PACK 5: Deep Research toggle ---------- */
  function setResearch(on) {
    researchOn = !!on;
    const b = $("#researchBtn");
    if (b) {
      b.classList.toggle("active-tts", researchOn);
      b.setAttribute("aria-pressed", String(researchOn));
      b.title = "Deep Research: " + (researchOn ? "ON (multi-source + citations)" : "OFF");
    }
    save();
    toast(researchOn ? "Deep Research ON — multi-source answers with [1] citations" : "Deep Research OFF", researchOn ? "ok" : "");
  }
  const researchBtnEl = $("#researchBtn");
  if (researchBtnEl) researchBtnEl.addEventListener("click", () => setResearch(!researchOn));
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
  function editUserMessage(m) {
    const c = currentChat();
    if (!c || streaming) return;
    const idx = c.messages.indexOf(m);
    if (idx < 0) return;
    const text = (m.display || m.content || "").split("\n\n[Attached image")[0];
    input.value = text;
    autoGrow();
    // truncate from this message (edit = re-send point)
    c.messages.length = idx;
    save();
    renderMessages();
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
    toast("Editing — modify & press Send", "ok");
  }

  function shareChatLink() {
    const c = currentChat();
    if (!c || !c.messages.length) { toast("Nothing to share", "err"); return; }
    try {
      const slim = {
        t: c.title || "SEA AI Chat",
        m: c.messages
          .filter((m) => m.type !== "image" && m.type !== "video")
          .slice(-40)
          .map((m) => ({ r: m.role, c: String(m.display || m.content || "").slice(0, 3000) })),
      };
      const json = JSON.stringify(slim);
      const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(json)));
      const url = location.origin + location.pathname + "#share=" + b64;
      if (url.length > 18000) { toast("Chat too large for a link — export instead", "err"); return; }
      navigator.clipboard.writeText(url).then(
        () => toast("Share link copied — anyone can open this chat", "ok"),
        () => { prompt("Copy this share link:", url); }
      );
    } catch (_) { toast("Could not build share link", "err"); }
  }

  function tryImportShareLink() {
    if (!location.hash.startsWith("#share=")) return false;
    try {
      const b64 = location.hash.slice(7);
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
      const json = new TextDecoder().decode(bytes);
      const data = JSON.parse(json);
      if (!data || !Array.isArray(data.m) || !data.m.length) return false;
      const c = {
        id: uid(),
        title: (data.t || "Shared chat").slice(0, 60),
        createdAt: Date.now(),
        messages: data.m.map((m) => ({
          role: m.r === "user" ? "user" : "assistant",
          content: m.c,
          display: m.c,
          ts: Date.now(),
        })),
      };
      chats.unshift(c);
      activeId = c.id;
      save();
      renderHistory();
      renderMessages();
      history.replaceState(null, "", location.pathname + location.search);
      toast("Shared chat imported", "ok");
      return true;
    } catch (_) {
      toast("Invalid share link", "err");
      return false;
    }
  }

  function exportChat(fmt) {
    if (fmt === "share") { shareChatLink(); return; }
    if (fmt === "pdf") {
      const c = currentChat();
      if (!c || !c.messages.length) { toast("Nothing to export", "err"); return; }
      toast("Opening print dialog — choose Save as PDF", "ok");
      setTimeout(() => window.print(), 350);
      return;
    }
    const c = currentChat();
    if (!c || !c.messages.length) { toast("Nothing to export", "err"); return; }
    let content = "", mime = "text/plain", ext = "txt";

    if (fmt === "md") {
      ext = "md"; mime = "text/markdown";
      content = `# SEA AI Chat — ${c.title}\n\n`;
      content += `> Exported from SEA AI · Powered by SEA\n\n`;
      c.messages.forEach((m) => {
        const who = m.role === "user" ? "You" : "SEA AI";
        if (m.type === "image") content += `### ${who}\n\n![${m.prompt || "image"}](${m.mediaUrl && m.mediaUrl.startsWith("blob:") ? "" : (m.mediaUrl || "")})\n\n`;
        else if (m.type === "video") content += `### ${who}\n\n[Video: ${m.prompt || "video"}](${m.mediaUrl && m.mediaUrl.startsWith("blob:") ? "" : (m.mediaUrl || "")})\n\n`;
        else content += `### ${who}\n\n${m.content}\n\n`;
      });
    } else if (fmt === "json") {
      ext = "json"; mime = "application/json";
      content = JSON.stringify({ app: "SEA AI", title: c.title, exportedAt: new Date().toISOString(), messages: c.messages.filter(m => (m.type !== "image" && m.type !== "video") || m.mediaUrl) }, null, 2);
    } else { // txt
      ext = "txt";
      content = `SEA AI Chat — ${c.title}\n${"=".repeat(40)}\n\n`;
      c.messages.forEach((m) => {
        const who = m.role === "user" ? "You" : "SEA AI";
        if (m.type === "image") content += `[${who}] Image: ${m.prompt || ""}\n\n`;
        else if (m.type === "video") content += `[${who}] Video: ${m.prompt || ""} (${m.resolution || "720"}p · ${m.duration || 8}s)\n\n`;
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

  // Style bar
  document.querySelectorAll(".style-chip").forEach((ch) => {
    ch.addEventListener("click", () => {
      const s = ch.dataset.style;
      if (s === "enhance") {
        enhanceOn = !enhanceOn;
        ch.classList.toggle("active", enhanceOn);
        toast("Prompt enhancer: " + (enhanceOn ? "ON" : "OFF"), "ok");
      } else {
        imgStyle = s;
        document.querySelectorAll(".style-chip[data-style]:not([data-style=enhance])").forEach((x) =>
          x.classList.toggle("active", x.dataset.style === s));
        toast("Image style → " + ch.textContent, "ok");
      }
      save();
    });
  });

  /* ---------- MEGA PACK 3: Focus mode, chat search, paste image, preview ---------- */
  (() => {
    const app = $("#app");
    const focusBtn = $("#focusBtn");
    if (focusBtn && app) {
      focusBtn.addEventListener("click", () => {
        const on = app.classList.toggle("focus-mode");
        focusBtn.classList.toggle("active-tts", on);
        focusBtn.setAttribute("aria-pressed", String(on));
        toast(on ? "Focus mode ON — sidebar hidden (Ctrl+Shift+Z)" : "Focus mode OFF", "ok");
      });
    }

    // Chat search (Ctrl+F)
    const bar = $("#chatSearchBar");
    const sin = $("#chatSearchInput");
    const scount = $("#chatSearchCount");
    const sclose = $("#chatSearchClose");
    const sbtn = $("#chatSearchBtn");
    let hits = [], hitI = 0;

    function clearMarks() {
      messagesEl.querySelectorAll("mark.chat-hit").forEach((m) => {
        const p = m.parentNode;
        p.replaceChild(document.createTextNode(m.textContent), m);
        p.normalize();
      });
      hits = []; hitI = 0;
      if (scount) scount.textContent = "";
    }

    function runSearch() {
      clearMarks();
      const q = (sin && sin.value || "").trim();
      if (!q) return;
      const walker = document.createTreeWalker(messagesEl, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) {
        const n = walker.currentNode;
        if (n.parentElement && n.parentElement.closest("mark,script,style")) continue;
        if (n.nodeValue && n.nodeValue.toLowerCase().includes(q.toLowerCase())) nodes.push(n);
      }
      const ql = q.toLowerCase();
      nodes.forEach((n) => {
        const text = n.nodeValue;
        const frag = document.createDocumentFragment();
        let i = 0, idx;
        const low = text.toLowerCase();
        while ((idx = low.indexOf(ql, i)) !== -1) {
          if (idx > i) frag.appendChild(document.createTextNode(text.slice(i, idx)));
          const mark = document.createElement("mark");
          mark.className = "chat-hit";
          mark.textContent = text.slice(idx, idx + q.length);
          frag.appendChild(mark);
          i = idx + q.length;
        }
        if (i < text.length) frag.appendChild(document.createTextNode(text.slice(i)));
        n.parentNode.replaceChild(frag, n);
      });
      hits = Array.from(messagesEl.querySelectorAll("mark.chat-hit"));
      hitI = 0;
      if (scount) scount.textContent = hits.length ? `1/${hits.length}` : "0";
      if (hits[0]) {
        hits[0].classList.add("cur");
        hits[0].scrollIntoView({ block: "center", behavior: "smooth" });
      } else if (scount) scount.textContent = "0 found";
    }

    function openSearch() {
      if (!bar) return;
      bar.classList.remove("hidden");
      sin && sin.focus();
      sin && sin.select();
    }
    function closeSearch() {
      if (!bar) return;
      bar.classList.add("hidden");
      clearMarks();
      if (sin) sin.value = "";
    }

    sbtn && sbtn.addEventListener("click", openSearch);
    sclose && sclose.addEventListener("click", closeSearch);
    sin && sin.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        if (!hits.length) { runSearch(); return; }
        hits[hitI] && hits[hitI].classList.remove("cur");
        hitI = e.shiftKey ? (hitI - 1 + hits.length) % hits.length : (hitI + 1) % hits.length;
        hits[hitI].classList.add("cur");
        hits[hitI].scrollIntoView({ block: "center", behavior: "smooth" });
        if (scount) scount.textContent = `${hitI + 1}/${hits.length}`;
      } else if (e.key === "Escape") closeSearch();
      else setTimeout(runSearch, 220);
    });

    // Paste image directly into chat
    input.addEventListener("paste", (e) => {
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (const it of items) {
        if (it.type && it.type.startsWith("image/")) {
          const file = it.getAsFile();
          if (file) { e.preventDefault(); readFile(file); }
          return;
        }
      }
      // single link paste → tip
      try {
        const txt = (e.clipboardData.getData("text") || "").trim();
        if (/^https?:\/\/\S{10,}$/i.test(txt) && !input.value.trim()) {
          setTimeout(() => toast("Link pasted — press Send for instant summary", "ok"), 80);
        }
      } catch (_) {}
    });

    // Preview modal buttons
    const pvRefresh = $("#previewRefresh");
    const pvNew = $("#previewNew");
    pvRefresh && pvRefresh.addEventListener("click", () => {
      const f = $("#previewFrame");
      if (f && previewSource) openCodePreview(previewSource);
    });
    pvNew && pvNew.addEventListener("click", () => {
      if (!previewSource) return;
      let doc = previewSource;
      if (!/<html/i.test(previewSource)) {
        doc = `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body>${previewSource}</body></html>`;
      }
      const w = window.open("", "_blank");
      if (w) { w.document.write(doc); w.document.close(); }
    });
  })();

  /* ---------- Chat Pro: settings modal, branch, import/export, compare ---------- */
  function openChatSettings(id) {
    const c = chats.find((x) => x.id === id);
    if (!c) return;
    csTargetId = id;
    $("#csTitle").value = c.title || "";
    $("#csFolder").value = c.folder || "";
    $("#csInstr").value = c.instructions || "";
    const dl = $("#folderList");
    if (dl) dl.innerHTML = allFolders().map((f) => `<option value="${escapeAttr(f)}"></option>`).join("");
    const psel = $("#csProject");
    if (psel) {
      psel.innerHTML = '<option value="">No project</option>' + projects.map((pr) =>
        `<option value="${escapeAttr(pr.id)}"${c.projectId === pr.id ? " selected" : ""}>${escapeHtml(pr.name)}</option>`
      ).join("");
    }
    openModal($("#chatSetModal"));
  }

  function exportAllChats() {
    try {
      const data = { app: "SEA AI", version: 1, exportedAt: new Date().toISOString(), chats };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `sea-ai-all-chats-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast(`Exported ${chats.length} chats`, "ok");
    } catch (_) { toast("Export failed", "err"); }
  }

  function importChatsFromFile(file) {
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const data = JSON.parse(fr.result);
        const incoming = Array.isArray(data) ? data : (data.chats || []);
        if (!Array.isArray(incoming) || !incoming.length) throw new Error("empty");
        let n = 0;
        incoming.forEach((c) => {
          if (!c || !Array.isArray(c.messages)) return;
          chats.unshift({
            id: uid(),
            title: String(c.title || "Imported chat").slice(0, 80),
            messages: c.messages.filter((m) => m && m.role).map((m) => ({
              role: m.role === "user" ? "user" : "assistant",
              content: String(m.content || ""),
              display: m.display || m.content || "",
              ts: m.ts || Date.now(),
            })),
            folder: c.folder || "",
            projectId: c.projectId || "",
            pinned: !!c.pinned,
            instructions: c.instructions || "",
            createdAt: Date.now(),
          });
          n++;
        });
        if (!chats.length) activeId = chats[0].id;
        save(); renderHistory(); renderMessages();
        toast(`Imported ${n} chats`, "ok");
      } catch (_) { toast("Invalid chat file", "err"); }
    };
    fr.readAsText(file);
  }

  // hidden file input for import
  const importInput = document.createElement("input");
  importInput.type = "file";
  importInput.accept = ".json,application/json";
  importInput.style.display = "none";
  document.body.appendChild(importInput);
  importInput.addEventListener("change", () => {
    if (importInput.files && importInput.files[0]) importChatsFromFile(importInput.files[0]);
    importInput.value = "";
  });

  $("#csSave") && $("#csSave").addEventListener("click", () => {
    const c = chats.find((x) => x.id === csTargetId);
    if (!c) return;
    const t = $("#csTitle").value.trim();
    const f = $("#csFolder").value.trim().slice(0, 24);
    const ins = $("#csInstr").value.trim().slice(0, 500);
    if (t) c.title = t;
    c.folder = f;
    c.instructions = ins;
    const psel = $("#csProject");
    c.projectId = psel ? (psel.value || "") : (c.projectId || "");
    save(); renderHistory();
    closeModal($("#chatSetModal"));
    toast("Chat settings saved", "ok");
  });
  $("#csBranch") && $("#csBranch").addEventListener("click", () => {
    const c = chats.find((x) => x.id === csTargetId);
    if (!c) return;
    // branch = duplicate chat as new copy
    const copy = {
      id: uid(),
      title: (c.title || "Chat") + " ⑂",
      messages: c.messages.map((m) => ({ ...m })),
      folder: c.folder || "",
      projectId: c.projectId || "",
      pinned: false,
      instructions: c.instructions || "",
      createdAt: Date.now(),
    };
    chats.unshift(copy);
    activeId = copy.id;
    stats.chats = (stats.chats || 0) + 1;
    save(); renderHistory(); renderMessages();
    closeModal($("#chatSetModal"));
    toast("Branched into a new chat", "ok");
  });
  $("#csExport") && $("#csExport").addEventListener("click", () => {
    csTargetId && exportChat("md"); // export current — switch target first
    const prev = activeId;
    activeId = csTargetId;
    exportChat("json");
    activeId = prev;
    closeModal($("#chatSetModal"));
  });
  $("#csDelete") && $("#csDelete").addEventListener("click", () => {
    chats = chats.filter((x) => x.id !== csTargetId);
    if (activeId === csTargetId) activeId = chats[0]?.id || null;
    if (!chats.length) newChat(true);
    save(); renderHistory(); renderMessages();
    closeModal($("#chatSetModal"));
    toast("Chat deleted", "ok");
  });

  // Model compare: send same prompt to 2 models side-by-side
  async function runModelCompare(promptText) {
    const m1 = modelSelect.value || "openai-fast";
    const opts = Array.from(modelSelect.options).map((o) => o.value);
    const m2 = opts.find((v) => v !== m1) || m1;
    const c = currentChat();
    if (!c || !promptText) return;
    const userMsg = { role: "user", content: promptText, display: promptText, ts: Date.now() };
    c.messages.push(userMsg);
    messagesEl.appendChild(msgNode(userMsg));
    const cmp = {
      role: "assistant", type: "compare", prompt: promptText, ts: Date.now(),
      cols: [
        { model: m1, label: modelSelect.options[modelSelect.selectedIndex]?.text || m1, content: "", ms: 0 },
        { model: m2, label: "alt", content: "", ms: 0 },
      ],
      pending: true,
    };
    // fix second label
    const opt2 = Array.from(modelSelect.options).find((o) => o.value === m2);
    cmp.cols[1].label = opt2 ? opt2.text : m2;
    c.messages.push(cmp);
    messagesEl.appendChild(msgNode(cmp));
    scrollBottom(); save();
    const history = c.messages
      .filter((m) => !m.pending && m !== cmp && (m.type !== "image" && m.type !== "video" && m.type !== "compare"))
      .slice(0, -1)
      .map((m) => ({ role: m.role, content: m.content }));
    history.push({ role: "user", content: promptText });
    for (let i = 0; i < cmp.cols.length; i++) {
      const col = cmp.cols[i];
      const t0 = performance.now();
      try {
        const saved = modelSelect.value;
        modelSelect.value = col.model;
        const ans = await askAI(history, []);
        modelSelect.value = saved;
        col.content = ans || "(no answer)";
      } catch (e) {
        col.content = "⚠️ " + (e.message || "failed");
      }
      col.ms = Math.round(performance.now() - t0);
      // repaint compare node
      const nodes = messagesEl.querySelectorAll(".msg");
      const last = nodes[nodes.length - 1];
      if (last) last.replaceWith(msgNode(cmp));
      scrollBottom();
    }
    cmp.pending = false;
    const last = messagesEl.lastElementChild;
    if (last) last.replaceWith(msgNode(cmp));
    bumpStat("msg", promptText.split(/\s+/).length);
    save(); renderHistory(); scrollBottom();
    toast("Model compare done", "ok");
  }

  // Compare toggle via cmdk / Shift+Enter in composer handled below
  function toggleCompareMode() {
    compareMode = !compareMode;
    input.placeholder = compareMode
      ? "COMPARE MODE: type a prompt — answered by 2 models side by side…"
      : "Ask anything… or describe an image / video to generate";
    input.classList.toggle("compare-on", compareMode);
    toast(compareMode ? "Model compare ON — send to try" : "Model compare OFF", compareMode ? "ok" : "");
  }

  // Gallery
  const galleryBtn = $("#galleryBtn");
  if (galleryBtn) galleryBtn.addEventListener("click", () => { closeSidebar(); openGallery(); });

  // MEGA PACK 5 buttons
  const memoryBtn = $("#memoryBtn");
  if (memoryBtn) memoryBtn.addEventListener("click", () => { closeSidebar(); openMemoryManager(); });
  const projectsBtn = $("#projectsBtn");
  if (projectsBtn) projectsBtn.addEventListener("click", () => { closeSidebar(); openProjectsManager(); });
  // Delegated backup: msg action buttons (works even if per-node bind missed)
  messagesEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".msg-actions .mini-btn");
    if (!btn) return;
    const wrap = btn.closest(".msg");
    if (!wrap) return;
    // find message object by index in DOM order
    const c = currentChat();
    if (!c) return;
    const nodes = Array.from(messagesEl.querySelectorAll(":scope > .msg"));
    const di = nodes.indexOf(wrap);
    if (di < 0 || di >= c.messages.length) return;
    const m = c.messages[di];
    if (!m) return;
    if (btn.classList.contains("copy")) {
      const txt = (m.type === "image" || m.type === "video") ? (m.mediaUrl || m.prompt || m.content || "") : (m.content || "");
      (async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(txt);
          else throw 0;
          const lbl = btn.querySelector(".lbl");
          if (lbl) { lbl.textContent = "Copied!"; setTimeout(() => (lbl.textContent = "Copy"), 1400); }
          toast("Copied to clipboard", "ok");
        } catch (_) {
          try {
            const ta = document.createElement("textarea");
            ta.value = txt; ta.style.cssText = "position:fixed;opacity:0;left:-9999px";
            document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
            const lbl = btn.querySelector(".lbl");
            if (lbl) { lbl.textContent = "Copied!"; setTimeout(() => (lbl.textContent = "Copy"), 1400); }
            toast("Copied to clipboard", "ok");
          } catch (_) { toast("Copy failed", "err"); }
        }
      })();
      return;
    }
    if (btn.classList.contains("edit")) { editUserMessage(m); return; }
    if (btn.classList.contains("del")) {
      if (streaming) { toast("Wait for reply to finish first", "err"); return; }
      const idx = c.messages.indexOf(m);
      if (idx >= 0) { c.messages.splice(idx, 1); save(); renderMessages(); toast("Message deleted", "ok"); }
      return;
    }
    if (btn.classList.contains("speak")) {
      const txt = (m.display || m.content || "").replace(/\s+/g, " ").trim().slice(0, 600);
      if (txt) { const prev = ttsOn; ttsOn = true; speakIfOn(txt, () => { ttsOn = prev; }, btn.closest(".msg")); if (!prev) toast("Speaking…", "ok"); }
      return;
    }
    if (btn.classList.contains("regen")) { regenerate(); return; }
    if (btn.classList.contains("canvas")) {
      const code = extractCanvasCode(m.content || m.display || "");
      if (code) openCanvas(code, "SEA AI Canvas");
      else toast("No runnable code in this message", "err");
      return;
    }
    if (btn.classList.contains("branch")) {
      if (streaming) { toast("Wait for reply to finish first", "err"); return; }
      branchFromMessage(m);
      return;
    }
  }); // bubble phase: per-node handlers run first + stopPropagation; this is backup only

  sendBtn.addEventListener("click", () => { sendBurst(); sendRip(); sendMessage(); });
  input.addEventListener("input", autoGrow);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendBurst();
      sendMessage();
    } else if (e.key === "Tab" && ghostSug && !input.value.trim()) {
      // Mega Pack 7: Tab accepts the ghost suggestion
      e.preventDefault();
      input.value = ghostSug;
      setGhost("");
      autoGrow();
      input.focus();
    }
  });
  // Mega Pack 7: live ghost hide + URL chip while typing
  input.addEventListener("input", () => {
    if (input.value.trim()) setGhost("");
    syncUrlChip();
  });
  // Mega Pack 7: URL chip buttons
  const urlChipAskBtn = document.getElementById("urlChipAsk");
  if (urlChipAskBtn) urlChipAskBtn.addEventListener("click", urlChipRead);
  const urlChipXBtn = document.getElementById("urlChipX");
  if (urlChipXBtn) urlChipXBtn.addEventListener("click", () => {
    try {
      const bar = document.getElementById("urlChipBar");
      if (bar) { bar.classList.add("hidden"); delete bar.dataset.url; }
      toast("Link dismissed — paste it again anytime to read it");
    } catch (_) {}
  });

  document.querySelectorAll(".chip").forEach((ch) =>
    ch.addEventListener("click", () => sendMessage(ch.textContent)));

  swatches.forEach((s) =>
    s.addEventListener("click", () => setTheme(s.dataset.a1, s.dataset.a2)));

  /* ---------- Init ---------- */
  // restore style chips
  document.querySelectorAll(".style-chip[data-style]:not([data-style=enhance])").forEach((x) =>
    x.classList.toggle("active", x.dataset.style === imgStyle));
  const ench = document.querySelector('.style-chip[data-style="enhance"]');
  if (ench) ench.classList.toggle("active", enhanceOn);
  // Service worker found a new build → reload once to pick it up
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener("message", (ev) => {
      if (ev.data && ev.data.type === "SEA_NEW_BUILD") {
        try {
          if (sessionStorage.getItem("sea_reloaded")) return;
          sessionStorage.setItem("sea_reloaded", "1");
        } catch (_) {}
        location.reload();
      }
    });
  }
  load();
  // restore folder filter BEFORE first paint so history renders with it applied
  try { folderFilter = localStorage.getItem(LS_FOLDER) || ""; } catch (_) {}
  if (!chats.length) newChat(true);
  else activeId = chats[0].id;
  renderHistory();
  renderMessages();
  try { const fb = document.getElementById("folderBar"); if (fb) renderFolderBar(); } catch (_) {}
  try { refreshPersonaOptions(); } catch (_) {}
  try { syncHeroUI(); } catch (_) {}
  try { renderCpList(); } catch (_) {}
  try { setInterval(tickReminders, 20000); } catch (_) {}
  // ChatGPT-style sidebar: restore collapse preference (desktop only)
  try {
    if (!isMobileNav() && localStorage.getItem("sea_ai_sb") === "0") {
      document.getElementById("app").classList.add("sb-collapsed");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  } catch (_) {}
  window.addEventListener("resize", () => {
    // leaving mobile → clear drawer state so desktop collapse works cleanly
    if (!isMobileNav()) {
      sidebar.classList.remove("open");
      overlay.classList.remove("show");
      menuBtn.classList.remove("x");
    }
  });
  // Mega Pack 2: open shared chat link if present
  setTimeout(() => { try { tryImportShareLink(); } catch (_) {} }, 60);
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
  // MEGA PACK 5 boot: bind managers + research state
  try { bindCanvasUI(); } catch (_) {}
  try { bindMemoryUI(); } catch (_) {}
  try { bindProjectUI(); } catch (_) {}
  try {
    const rb = $("#researchBtn");
    if (rb) {
      rb.classList.toggle("active-tts", researchOn);
      rb.setAttribute("aria-pressed", String(researchOn));
      rb.title = "Deep Research: " + (researchOn ? "ON (multi-source + citations)" : "OFF");
    }
  } catch (_) {}
  try { renderProjectBar(); } catch (_) {}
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
