/* SEA AI — Edge TTS client (Microsoft Azure Neural voices), keyless.
 * Protocol + Sec-MS-GEC v2 token ported line-by-line from edge-tts 7.4.2 (drm.py/communicate.py).
 * Requires the "ws" package; if missing, synth() rejects and callers fall back. */
"use strict";

const crypto = require("crypto");

const M = 0xFFFFFFFFn;
const U32 = (x) => x & M;
const WIN_EPOCH = 11644473600;
const TRUSTED_CLIENT_TOKEN = "6A5AA1D4EAFF4E9FB37E23D68491D6F4";
const CHROMIUM_FULL = "143.0.3650.75";
const CHROMIUM_MAJOR = CHROMIUM_FULL.split(".")[0];
const SEC_MS_GEC_VERSION = "2-" + CHROMIUM_FULL;
const WSS_URL =
  "wss://speech.platform.bing.com/consumer/speech/synthesize/readaloud/edge/v1?TrustedClientToken=" +
  TRUSTED_CLIENT_TOKEN;
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/" +
  CHROMIUM_MAJOR +
  ".0.0.0 Safari/537.36 Edg/" +
  CHROMIUM_MAJOR +
  ".0.0.0";

/* ---------- constants from drm.py ---------- */
const SHA256_INITIAL = [0x6A09E667n,0xBB67AE85n,0x3C6EF372n,0xA54FF53An,0x510E527Fn,0x9B05688Cn,0x1F83D9ABn,0x5BE0CD19n];
const SHA256_STATE = [0xFD9FBEA2n,0x91243CE7n,0xBE499094n,0xCD2E1E0An,0x6C006F49n,0x04BD35ABn,0xFEB0A7E4n,0x03EFFBD2n];
const SHA256_SCHEDULE = [0xEB24BF9En,0x1558691Fn,0xA0C09EE2n,0x0CFA32BAn,0xA622EE8Cn,0xD1DD9491n,0xC0DD25A0n,0xF9E70AB6n,0xF0C31573n,0x7058CE4En,0x7188E606n,0x00E5AB33n,0xD258B060n,0x72766564n];
const K = [0x428A2F98n,0x71374491n,0xB5C0FBCFn,0xE9B5DBA5n,0x3956C25Bn,0x59F111F1n,0x923F82A4n,0xAB1C5ED5n,0xD807AA98n,0x12835B01n,0x243185BEn,0x550C7DC3n,0x72BE5D74n,0x80DEB1FEn,0x9BDC06A7n,0xC19BF174n,0xE49B69C1n,0xEFBE4786n,0x0FC19DC6n,0x240CA1CCn,0x2DE92C6Fn,0x4A7484AAn,0x5CB0A9DCn,0x76F988DAn,0x983E5152n,0xA831C66Dn,0xB00327C8n,0xBF597FC7n,0xC6E00BF3n,0xD5A79147n,0x06CA6351n,0x14292967n,0x27B70A85n,0x2E1B2138n,0x4D2C6DFCn,0x53380D13n,0x650A7354n,0x766A0ABBn,0x81C2C92En,0x92722C85n,0xA2BFE8A1n,0xA81A664Bn,0xC24B8B70n,0xC76C51A3n,0xD192E819n,0xD6990624n,0xF40E3585n,0x106AA070n,0x19A4C116n,0x1E376C08n,0x2748774Cn,0x34B0BCB5n,0x391C0CB3n,0x4ED8AA4An,0x5B9CCA4Fn,0x682E6FF3n,0x748F82EEn,0x78A5636Fn,0x84C87814n,0x8CC70208n,0x90BEFFFAn,0xA4506CEBn,0xBEF9A3F7n,0xC67178F2n];
const SHA256_ADJ = 0xC9DC06A7n;
const BLOCK_CONST = K.slice(0, 14).concat([SHA256_ADJ], K.slice(15));
const SIGMA0_ADJ = 0x059C0B80n;
const SIGMA1_ADJ = 0x000B92C0n;
const CS64_COEFF = [
  [0xE82E91B1n,0xB32700D0n],[0x44DE24C6n,0x88DFF51Dn],[0x3BEB65BCn,0x29514038n],[0xC89C5933n,0xB328CBDFn],
  [0x8D1EC211n,0xD405B4D5n],[0x314EF5D5n,0x26E55F3Cn],[0xE92491B1n,0x607801C6n],[0xF0A5B9D5n,0x82B2C1FBn],
  [0x06064CF3n,0xFA51A3DAn],[0xDA79FA60n,0x207CC464n],[0xBED20560n,0x3C3C74F3n],[0x89F9C9F8n,0xD2D14B61n],
  [0x35FA38C6n,0xBB04A2C1n],[0xCB49E3C6n,0xC5626167n]
];
const CS64_FACTOR = 0x82893933n;
const CS64_ADJ0 = 0xF2F90B1An;
const CS64_ADJ1 = 0x0B1A0000n;

function rol16(v) { return U32((v << 16n) | (v >> 16n)); }

function wordsLe4Even(data) {
  const pad = (4 - (data.length % 4)) % 4;
  const padded = pad ? Buffer.concat([data, Buffer.alloc(pad)]) : data;
  const words = [];
  for (let i = 0; i < padded.length; i += 4) words.push(BigInt(padded.readUInt32LE(i)));
  if (words.length % 2) words.push(0n);
  return words;
}

function sigma0(v) { return U32((v >> 7n) ^ (v << 25n) ^ (v >> 18n) ^ (v << 14n) ^ (v >> 3n)); }
function sigma1(v) { return U32((v >> 17n) ^ (v << 15n) ^ (v >> 19n) ^ (v << 13n) ^ (v >> 10n)); }

function sha256Rounds(state, words, firstRound) {
  firstRound = firstRound || 0;
  let a = state[0], b = state[1], c = state[2], d = state[3];
  let e = state[4], f = state[5], g = state[6], h = state[7];
  const constants = firstRound === 14 ? BLOCK_CONST : K;
  const aligned = Math.min(64, Math.floor((firstRound + 7) / 8) * 8);
  for (let index = firstRound; index < aligned; index++) {
    const rotE = e * 0x100000001n;
    const rotA = a * 0x100000001n;
    const t1 = h + ((rotE >> 6n) ^ (rotE >> 11n) ^ (rotE >> 25n)) + (g ^ (e & (f ^ g))) + constants[index] + words[index];
    const t2 = ((rotA >> 2n) ^ (rotA >> 13n) ^ (rotA >> 22n)) + ((a & b) | (c & (a | b)));
    const na = U32(t1 + t2), nb = a, nc = b, nd = c, ne = U32(d + t1), nf = e, ng = f, nh = g;
    a = na; b = nb; c = nc; d = nd; e = ne; f = nf; g = ng; h = nh;
  }
  for (let index = aligned; index < 64; index += 8) {
    let rotE = e * 0x100000001n;
    let rotA = a * 0x100000001n;
    let t1 = h + ((rotE >> 6n) ^ (rotE >> 11n) ^ (rotE >> 25n)) + (g ^ (e & (f ^ g))) + constants[index] + words[index];
    d = U32(d + t1);
    h = U32(t1 + ((rotA >> 2n) ^ (rotA >> 13n) ^ (rotA >> 22n)) + ((a & b) | (c & (a | b))));
    rotE = d * 0x100000001n;
    rotA = h * 0x100000001n;
    t1 = g + ((rotE >> 6n) ^ (rotE >> 11n) ^ (rotE >> 25n)) + (f ^ (d & (e ^ f))) + constants[index + 1] + words[index + 1];
    c = U32(c + t1);
    g = U32(t1 + ((rotA >> 2n) ^ (rotA >> 13n) ^ (rotA >> 22n)) + ((h & a) | (b & (h | a))));
    rotE = c * 0x100000001n;
    rotA = g * 0x100000001n;
    t1 = f + ((rotE >> 6n) ^ (rotE >> 11n) ^ (rotE >> 25n)) + (e ^ (c & (d ^ e))) + constants[index + 2] + words[index + 2];
    b = U32(b + t1);
    f = U32(t1 + ((rotA >> 2n) ^ (rotA >> 13n) ^ (rotA >> 22n)) + ((g & h) | (a & (g | h))));
    rotE = b * 0x100000001n;
    rotA = f * 0x100000001n;
    t1 = e + ((rotE >> 6n) ^ (rotE >> 11n) ^ (rotE >> 25n)) + (d ^ (b & (c ^ d))) + constants[index + 3] + words[index + 3];
    a = U32(a + t1);
    e = U32(t1 + ((rotA >> 2n) ^ (rotA >> 13n) ^ (rotA >> 22n)) + ((f & g) | (h & (f | g))));
    rotE = a * 0x100000001n;
    rotA = e * 0x100000001n;
    t1 = d + ((rotE >> 6n) ^ (rotE >> 11n) ^ (rotE >> 25n)) + (c ^ (a & (b ^ c))) + constants[index + 4] + words[index + 4];
    h = U32(h + t1);
    d = U32(t1 + ((rotA >> 2n) ^ (rotA >> 13n) ^ (rotA >> 22n)) + ((e & f) | (g & (e | f))));
    rotE = h * 0x100000001n;
    rotA = d * 0x100000001n;
    t1 = c + ((rotE >> 6n) ^ (rotE >> 11n) ^ (rotE >> 25n)) + (b ^ (h & (a ^ b))) + constants[index + 5] + words[index + 5];
    g = U32(g + t1);
    c = U32(t1 + ((rotA >> 2n) ^ (rotA >> 13n) ^ (rotA >> 22n)) + ((d & e) | (f & (d | e))));
    rotE = g * 0x100000001n;
    rotA = c * 0x100000001n;
    t1 = b + ((rotE >> 6n) ^ (rotE >> 11n) ^ (rotE >> 25n)) + (a ^ (g & (h ^ a))) + constants[index + 6] + words[index + 6];
    f = U32(f + t1);
    b = U32(t1 + ((rotA >> 2n) ^ (rotA >> 13n) ^ (rotA >> 22n)) + ((c & d) | (e & (c | d))));
    rotE = f * 0x100000001n;
    rotA = b * 0x100000001n;
    t1 = a + ((rotE >> 6n) ^ (rotE >> 11n) ^ (rotE >> 25n)) + (h ^ (f & (g ^ h))) + constants[index + 7] + words[index + 7];
    e = U32(e + t1);
    a = U32(t1 + ((rotA >> 2n) ^ (rotA >> 13n) ^ (rotA >> 22n)) + ((b & c) | (d & (b | c))));
  }
  return [a, b, c, d, e, f, g, h];
}

function expandSchedule(words, firstWord) {
  firstWord = firstWord || 16;
  for (let index = firstWord; index < 64; index++) {
    const x = words[index - 2], y = words[index - 15];
    const s1 = U32((x >> 17n) ^ (x << 15n) ^ (x >> 19n) ^ (x << 13n) ^ (x >> 10n));
    const s0 = U32((y >> 7n) ^ (y << 25n) ^ (y >> 18n) ^ (y << 14n) ^ (y >> 3n));
    words.push(U32(s1 + words[index - 7] + s0 + words[index - 16]));
  }
}

function sha256Init(data7) {
  const words = new Array(14).fill(0n);
  words.push(BigInt(data7.readUIntBE(0, 3)));
  words.push(BigInt(data7.readUInt32BE(3)));
  for (let index = 16; index < 30; index++) {
    let value = SHA256_SCHEDULE[index - 16];
    if (index - 2 >= 14) {
      value += index === 16 ? (sigma1(words[index - 2]) ^ SIGMA1_ADJ) : sigma1(words[index - 2]);
    }
    if (index - 7 >= 14) value += words[index - 7];
    if (index - 15 >= 14) {
      value += index === 29 ? (sigma0(words[index - 15]) ^ SIGMA0_ADJ) : sigma0(words[index - 15]);
    }
    words.push(U32(value));
  }
  words.push(U32(sigma1(words[28]) + words[23] + sigma0(words[15]) + words[14] + SHA256_ADJ - K[14]));
  expandSchedule(words, 31);
  const working = sha256Rounds(SHA256_STATE, words, 14);
  return SHA256_INITIAL.map((x, i) => U32(x + working[i]));
}

function sha256Digest(data) {
  if (data.length < 7) throw new Error("token salt must be >= 7 bytes");
  const length = 57 + data.length;
  const zeroCount = (((55 - length) % 64) + 64) % 64; // python-mod semantics
  let padded = Buffer.concat([data.slice(7), Buffer.from([0x80]), Buffer.alloc(zeroCount)]);
  const lenBuf = Buffer.alloc(8);
  lenBuf.writeBigUInt64BE(BigInt(length * 8));
  padded = Buffer.concat([padded, lenBuf]);
  let state = sha256Init(data.slice(0, 7));
  for (let off = 0; off < padded.length; off += 64) {
    const words = [];
    for (let i = 0; i < 16; i++) words.push(BigInt(padded.readUInt32BE(off + i * 4)));
    expandSchedule(words, 16);
    const working = sha256Rounds(state, words, 0);
    state = state.map((x, i) => U32(x + working[i]));
  }
  const out = Buffer.alloc(32);
  state.forEach((v, i) => out.writeUInt32BE(Number(v), i * 4));
  return out;
}

function cs64Digest(data, digest) {
  let keyA = BigInt(digest.readUInt32LE(0)) | 1n;
  let keyB = BigInt(digest.readUInt32LE(4)) | 1n;
  const factors = [U32(keyA * CS64_FACTOR), U32(keyB * CS64_FACTOR)];
  const terms = [];
  const offsets = [];
  for (let i = 0; i < CS64_COEFF.length; i++) {
    terms.push(U32(CS64_COEFF[i][0] * factors[i % 2]));
    offsets.push(CS64_COEFF[i][1]);
  }
  const w = wordsLe4Even(Buffer.concat([Buffer.from([0]), data]));
  for (let i = 0; i < w.length; i++) {
    const word = w[i];
    let term = word * (i % 2 === 0 ? keyA : keyB);
    let offset = rol16(word) * (i % 2 === 0 ? 0xEF0569FBn : 0xC31713DBn);
    if (i === 0) { term += CS64_ADJ0 * factors[0]; offset += CS64_ADJ1; }
    terms.push(U32(term));
    offsets.push(U32(offset));
  }
  let swapAcc = 0n, swapLast = 0n, st = 0n, acc = 0n;
  for (let i = 0; i < terms.length; i += 2) {
    const x = terms[i], y = terms[i + 1];
    let t = rol16(U32(offsets[i] + x));
    let q = U32(t * 0x76F50F34n);
    swapAcc += U32(rol16(q) * 0xC3EFEA97n + q);
    t = rol16(U32(offsets[i + 1] + y));
    q = U32(t * 0x1881CE3Cn);
    swapLast = U32(rol16(q) * 0x35BD1EC9n + q);
    swapAcc = U32(swapAcc + swapLast);
    st = U32(st * keyA + x);
    st = U32(rol16(st) * 0xCF98B111n);
    st = U32(rol16(st) * 0x87085B9Fn);
    st = U32(rol16(st) * 0x12CEB96Dn);
    st = U32(rol16(st) * 0x257E1D83n);
    acc += st;
    t = U32(st * keyB + y);
    t = U32(rol16(t) * 0xA27416F5n);
    t = U32(rol16(t) * 0xD38396FFn);
    st = U32(rol16(U32(rol16(t) * 0x7C932B89n)) * 0xBFA49F69n);
    acc = U32(acc + st);
  }
  return [swapLast ^ st, swapAcc ^ acc];
}

function leHex32(v) {
  const b = Buffer.alloc(4);
  b.writeUInt32LE(Number(v & M), 0);
  return b.toString("hex").toUpperCase();
}

/* generate_sec_ms_gec_v2 — reference: edge-tts drm.py */
function gecForTs(unixTs) {
  let ticks = unixTs + WIN_EPOCH;
  ticks -= ticks % 300;
  ticks *= 1e7; // S_TO_NS / 100
  const strToHash = Buffer.from(ticks.toFixed(0) + TRUSTED_CLIENT_TOKEN, "ascii");
  const digest = sha256Digest(strToHash);
  const cs = cs64Digest(strToHash, digest);
  return leHex32(cs[0]) + leHex32(cs[1]) + "-" + digest.toString("hex").toUpperCase();
}

function generateGec() { return gecForTs(Date.now() / 1000); }

function rndHex(bytes) { return crypto.randomBytes(bytes).toString("hex"); }

function dateToString() {
  const d = new Date();
  const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const p = (n) => String(n).padStart(2, "0");
  return (
    days[d.getUTCDay()] + " " + months[d.getUTCMonth()] + " " + p(d.getUTCDate()) + " " +
    d.getUTCFullYear() + " " + p(d.getUTCHours()) + ":" + p(d.getUTCMinutes()) + ":" +
    p(d.getUTCSeconds()) + " GMT+0000 (Coordinated Universal Time)"
  );
}

const DEFAULT_VOICE = "en-IN-NeerjaNeural"; // user-picked Voice Lab winner: real-human Indian feel, natural Roman Urdu + English

/* Synthesize speech -> Promise<Buffer> (audio-24khz-48kbitrate-mono-mp3)
 * One retry on transient failures (mirrors edge-tts max_retries behavior). */
function synth(text, opts) {
  return attemptSynth(text, opts).catch((e) => {
    const msg = String((e && e.message) || e);
    if (/timeout|closed before|no audio|handshake|ECONNRESET|socket hang up|websocket/i.test(msg)) {
      return new Promise((r) => setTimeout(r, 350)).then(() => attemptSynth(text, opts));
    }
    throw e;
  });
}

function attemptSynth(text, opts) {
  opts = opts || {};
  const wantWords = !!opts.wantWords;
  const words = []; // [text, offsetTicks, durationTicks] for karaoke sync
  return new Promise((resolve, reject) => {
    let WebSocket;
    try { WebSocket = require("ws"); } catch (e) { reject(new Error("ws module not installed")); return; }
    const voiceShort = opts.voice || DEFAULT_VOICE;
    let voice = voiceShort;
    const m = /^([a-z]{2,})-([A-Z]{2,})-(.+Neural)$/.exec(voiceShort);
    if (m) voice = "Microsoft Server Speech Text to Speech Voice (" + m[1] + "-" + m[2] + ", " + m[3] + ")";
    // remove_incompatible_characters + xml escape (edge-tts text.py / communicate.py)
    let clean = String(text).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, " ");
    clean = clean.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    if (!clean.trim()) { reject(new Error("empty text")); return; }
    const connId = rndHex(16);
    const url =
      WSS_URL + "&ConnectionId=" + connId +
      "&Sec-MS-GEC=" + generateGec() +
      "&Sec-MS-GEC-Version=" + SEC_MS_GEC_VERSION;
    let ws;
    try {
      ws = new WebSocket(url, {
        headers: {
          "Pragma": "no-cache",
          "Cache-Control": "no-cache",
          "Origin": "chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold",
          "User-Agent": UA,
          "Accept-Encoding": "gzip, deflate, br, zstd",
          "Accept-Language": "en-US,en;q=0.9",
          "Cookie": "muid=" + rndHex(16).toUpperCase() + ";"
        },
        perMessageDeflate: true,
        handshakeTimeout: 8000
      });
    } catch (e) { reject(e); return; }

    const parts = [];
    let ended = false, turnDone = false;
    const finish = (err) => {
      if (ended) return;
      ended = true;
      clearTimeout(timer);
      try { ws.terminate(); } catch (_) {}
      if (err) { reject(err); return; }
      if (!turnDone) { reject(new Error("connection closed before turn.end")); return; }
      if (!parts.length) { reject(new Error("no audio received")); return; }
      const audio = Buffer.concat(parts);
      resolve(wantWords ? { audio, words } : audio);
    };
    const timer = setTimeout(() => finish(new Error("edge tts timeout")), 14000);

    ws.on("open", () => {
      const date = dateToString();
      ws.send(
        "X-Timestamp:" + date + "\r\nContent-Type:application/json; charset=utf-8\r\nPath:speech.config\r\n\r\n" +
        '{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"true","wordBoundaryEnabled":"' + (wantWords ? "true" : "false") + '"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n'
      );
      const ssml =
        "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>" +
        "<voice name='" + voice + "'>" +
        "<prosody pitch='+0Hz' rate='+0%' volume='+0%'>" + clean + "</prosody>" +
        "</voice></speak>";
      ws.send(
        "X-RequestId:" + connId + "\r\nContent-Type:application/ssml+xml\r\nX-Timestamp:" +
        date + "Z\r\nPath:ssml\r\n\r\n" + ssml
      );
    });

    ws.on("message", (data, isBinary) => {
      try {
        const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
        if (isBinary) {
          if (buf.length < 4) return;
          const hl = buf.readUInt16BE(0);
          if (hl > buf.length) return;
          const hdr = buf.slice(0, hl).toString("utf8");
          if (hdr.indexOf("Path:audio") === -1) return;
          const ct = /Content-Type:([^\r\n]*)/.exec(hdr);
          if (ct && ct[1].trim() && ct[1].trim() !== "audio/mpeg") return;
          const payload = buf.slice(hl + 2);
          if (payload.length) parts.push(payload);
          return;
        }
        const txt = buf.toString("utf8");
        const idx = txt.indexOf("\r\n\r\n");
        const hdr = idx >= 0 ? txt.slice(0, idx) : txt;
        const pm = /Path:([^\r\n]*)/.exec(hdr);
        const path = pm ? pm[1].trim() : "";
        if (path === "audio.metadata" && wantWords) {
          try {
            const body = idx >= 0 ? txt.slice(idx + 4) : "";
            const j = JSON.parse(body);
            const arr = j && j.Metadata;
            if (Array.isArray(arr)) {
              for (const md of arr) {
                if (md && md.Type === "WordBoundary" && md.Data && md.Data.text && md.Data.text.Text)
                  words.push([String(md.Data.text.Text).slice(0, 24), md.Data.Offset | 0, md.Data.Duration | 0]);
              }
            }
          } catch (_) {}
        }
        if (path === "turn.end") { turnDone = true; finish(null); }
      } catch (e) { finish(e); }
    });
    ws.on("error", (e) => finish(e || new Error("websocket error")));
    ws.on("close", (code) => { if (!ended) finish(new Error("closed before turn.end, code=" + code)); });
  });
}

module.exports = { synth, gecForTs, generateGec, DEFAULT_VOICE };
