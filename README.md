# SEA AI 🌊

> **WELCOME TO SEA AI** — a futuristic, multi-color AI assistant you can ask *anything*.
> Not just commands — general knowledge, code, writing, advice, math, life questions & more.

**Live:** [seaai.vercel.app](https://seaai.vercel.app/)

![Powered by SEA](https://img.shields.io/badge/POWERED%20BY-SEA-22d3ee?style=for-the-badge&labelColor=05060f)

## ✨ Features

### 🌊 Core
- 🎨 **Master-level GUI** — glassmorphism, aurora gradients, animated multi-color theme
- 📱 **Fully responsive** — mobile drawer sidebar + laptop wide layout
- 🗣️ **Human-like voice welcome** — “WELCOME TO SEA AI” speaks on visit (Web Speech API)
- 🤖 **Free AI backend** — answers every kind of question (no API key required)
- 💬 **Modern chat UI** — streaming replies, markdown + code blocks, copy & regenerate
- 🕘 **Chat history** — saved locally, new chat / delete / clear
- 🎛️ **5 accent themes** — cyan, violet, pink, green, amber
- ⬇️ **Footer** — `POWERED BY SEA` at the end of the page

### 🔥 Advanced Pack
- 🎙️ **Voice input** — mic button, speak your question (Web Speech API)
- 🔊 **AI voice replies** — toggle so SEA AI *speaks* every answer
- 🖼️ **Image generation** — type `/imagine a futuristic city` → AI paints it (Pollinations Flux)
- 🧠 **5 AI models** — SEA Fast, GPT-6 Luna, gpt-oss, gpt-oss-20b, Reasoning (switcher in top bar)
- 📲 **PWA** — installable on mobile/desktop, offline app shell (manifest + service worker)
- ⬇️ **Chat export** — Markdown / Text / JSON download
- 🔍 **Image viewer** — click any generated image to view full screen

### 🚀 Mega Pack (v2)
- 🌐 **Live Web Search** — toggle in top bar; DDG + Wikipedia + Google News RSS → fresh answers with clickable **source chips** (no API key)
- ⌨️ **Command Palette** — `Ctrl+K` (or `?`) — run any action, switch persona/model, jump to chats
- 🧑‍🏫 **7 AI Personas** — SEA AI · Teacher · Coder · Friend · Health Guide · Writer · Translator
- 📚 **Prompt Library** — save best prompts, one-click reuse (sidebar → Prompts)
- 📊 **Usage Dashboard** — messages, images, words, today's count, 7-day activity chart
- 📄 **File Attach** — PDF / DOCX / TXT upload → AI reads it and answers questions about it
- 💻 **Code Canvas** — run JavaScript, Python (Pyodide) & HTML/CSS live previews
- 📞 **Voice Call Mode** — hands-free phone-call style conversation (listen → think → speak → listen)
- ⌨️ **Keyboard shortcuts** — `Ctrl+K` palette · `Ctrl+Shift+N` new chat · `Ctrl+Shift+W` web · `Ctrl+Shift+V` voice · `Esc` close

## 🚀 Deploy

### Vercel (recommended)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fw2bsea1-creator%2FSEA-AI)

Or CLI:

```bash
npm i -g vercel
vercel --prod
```

### GitHub

```bash
git add .
git commit -m "SEA AI — master level GUI"
git push origin main
```

## 🛠️ Tech

- Vanilla **HTML / CSS / JS** — zero build, instant load
- **Pollinations.ai** free OpenAI-compatible API (streaming)
- **Web Speech API** for the welcome voice
- Local storage for chat history & theme

## 📄 License

MIT — Made with ❤️ by **SEA**
