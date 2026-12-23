// assets_loader.js — IndexedDB (GF_CUSTOM_GAME_ASSETS) + assets/cards/<id>.webp + Unique Cel-Shaded SVG Fallback
window.GF_ASSETS = (function () {
  const DB_NAME = "GF_CUSTOM_GAME_ASSETS";
  const STORE = "kv";
  let dbPromise = null;
  let cache = {}; // key -> dataUrl
  let missingLocal = new Set();

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
        };
        req.onsuccess = (e) => resolve(e.target.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  async function init() {
    const db = await openDb();
    if (!db) return;
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, "readonly");
        const st = tx.objectStore(STORE);
        const curReq = st.openCursor();
        curReq.onsuccess = (e) => {
          const cur = e.target.result;
          if (cur) {
            cache[cur.key] = cur.value;
            if (String(cur.key).startsWith("audio:")) {
              window.GF_AUDIO?.setCustomAudio(String(cur.key).slice(6), cur.value);
            }
            cur.continue();
          } else resolve();
        };
        curReq.onerror = () => resolve();
      } catch (_) {
        resolve();
      }
    });
  }

  async function put(key, dataUrl) {
    cache[key] = dataUrl;
    if (String(key).startsWith("audio:")) {
      window.GF_AUDIO?.setCustomAudio(String(key).slice(6), dataUrl);
    }
    const db = await openDb();
    if (!db) return;
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(dataUrl, key);
        tx.oncomplete = resolve;
        tx.onerror = resolve;
      } catch (_) { resolve(); }
    });
  }

  async function remove(key) {
    delete cache[key];
    if (String(key).startsWith("audio:")) {
      window.GF_AUDIO?.setCustomAudio(String(key).slice(6), null);
    }
    const db = await openDb();
    if (!db) return;
    await new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).delete(key);
        tx.oncomplete = resolve;
        tx.onerror = resolve;
      } catch (_) { resolve(); }
    });
  }

  function exportAll() {
    return JSON.stringify({ db: DB_NAME, version: 2, entries: cache }, null, 2);
  }

  async function importAll(jsonStr) {
    const obj = JSON.parse(jsonStr);
    const entries = obj.entries || obj;
    let count = 0;
    for (const [k, v] of Object.entries(entries)) {
      if (typeof v === "string" && v.startsWith("data:")) {
        await put(k, v);
        count++;
      }
    }
    return count;
  }

  function hashStr(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  const ELEM_PALETTE = {
    Neutral: ["#cbd5e1", "#64748b", "#1e293b"],
    Fire: ["#fb923c", "#dc2626", "#450a0a"],
    Water: ["#7dd3fc", "#0284c7", "#082f49"],
    Wood: ["#86efac", "#16a34a", "#052e16"],
    Earth: ["#fcd34d", "#b45309", "#291704"],
    Light: ["#fef08a", "#eab308", "#3b2f06"],
    Dark: ["#d8b4fe", "#7e22ce", "#1e1033"],
    Blood: ["#fda4af", "#be123c", "#3b0712"],
    Lightning: ["#fef08a", "#f59e0b", "#2a1b04"],
    Soul: ["#5eead4", "#0d9488", "#042f2e"]
  };

  function buildShape(sub, kind, c1, c2, h) {
    const rot = (h % 5 - 2) * 5;
    const alt = h % 3;
    const base = {
      sword: `<g transform="rotate(${rot} 40 40)"><path d="M22 60 L54 14 L62 12 L59 22 L28 65 Z" fill="${c1}" stroke="#0f172a" stroke-width="2.5"/><path d="M18 48 L36 62 L32 67 L14 53 Z" fill="${c2}" stroke="#0f172a" stroke-width="2.2"/><path d="M19 59 L12 67" stroke="#f8fafc" stroke-width="4" stroke-linecap="round"/><line x1="27" y1="54" x2="55" y2="17" stroke="#fff" stroke-width="1.6" opacity="0.65"/></g>`,
      dagger: `<g transform="rotate(${rot - 8} 40 40)"><path d="M28 54 L52 20 L58 26 L36 58 Z" fill="${c1}" stroke="#0f172a" stroke-width="2.4"/><rect x="22" y="50" width="16" height="5" rx="2" transform="rotate(37 30 52)" fill="${c2}" stroke="#0f172a" stroke-width="2"/><path d="M25 56 L17 65" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/></g>`,
      spear: `<g transform="rotate(${rot} 40 40)"><line x1="16" y1="66" x2="54" y2="22" stroke="${c2}" stroke-width="4" stroke-linecap="round"/><path d="M52 24 L62 10 L65 20 L58 29 Z" fill="${c1}" stroke="#0f172a" stroke-width="2.4"/><circle cx="51" cy="25" r="3.5" fill="#fef08a" stroke="#0f172a" stroke-width="1.6"/></g>`,
      axe: `<g transform="rotate(${rot} 40 40)"><line x1="24" y1="66" x2="52" y2="20" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><path d="M40 20 Q60 12 63 32 Q50 40 40 32 Z" fill="${c1}" stroke="#0f172a" stroke-width="2.5"/><path d="M48 19 Q57 22 57 31" stroke="#fff" stroke-width="1.8" fill="none" opacity="0.7"/></g>`,
      hammer: `<g transform="rotate(${rot} 40 40)"><line x1="24" y1="66" x2="48" y2="28" stroke="#78350f" stroke-width="5" stroke-linecap="round"/><rect x="33" y="13" width="32" height="19" rx="4" transform="rotate(32 49 23)" fill="${c1}" stroke="#0f172a" stroke-width="2.5"/><rect x="38" y="18" width="22" height="5" rx="2" transform="rotate(32 49 23)" fill="${c2}" opacity="0.75"/></g>`,
      whip: `<path d="M22 62 C18 42, 48 48, 46 28 C44 16, 62 14, 62 28 C62 38, 52 38, 54 48" fill="none" stroke="${c1}" stroke-width="4.5" stroke-linecap="round"/><circle cx="22" cy="62" r="5" fill="${c2}" stroke="#0f172a" stroke-width="2"/>`,
      club: `<g transform="rotate(${rot} 40 40)"><path d="M24 64 L50 18 Q58 14 60 22 L30 67 Z" fill="${c1}" stroke="#0f172a" stroke-width="2.5"/><circle cx="48" cy="28" r="2.5" fill="${c2}"/><circle cx="43" cy="36" r="2.5" fill="${c2}"/></g>`,
      bow: `<path d="M28 14 Q58 40 28 66" fill="none" stroke="${c1}" stroke-width="5" stroke-linecap="round"/><line x1="28" y1="14" x2="28" y2="66" stroke="#e2e8f0" stroke-width="1.6"/><line x1="16" y1="40" x2="62" y2="40" stroke="${c2}" stroke-width="3"/><polygon points="64,40 55,34 55,46" fill="#fef08a" stroke="#0f172a" stroke-width="1.5"/>`,
      fist: `<path d="M22 46 Q20 28 32 28 L52 28 Q62 28 60 44 L54 58 L28 58 Z" fill="${c1}" stroke="#0f172a" stroke-width="2.6"/><line x1="31" y1="30" x2="31" y2="44" stroke="#0f172a" stroke-width="2"/><line x1="40" y1="29" x2="40" y2="44" stroke="#0f172a" stroke-width="2"/><line x1="49" y1="29" x2="49" y2="44" stroke="#0f172a" stroke-width="2"/><circle cx="38" cy="52" r="5" fill="${c2}" stroke="#0f172a" stroke-width="1.8"/>`,
      staff: `<line x1="24" y1="68" x2="50" y2="26" stroke="#78350f" stroke-width="4.5" stroke-linecap="round"/><circle cx="53" cy="22" r="11" fill="${c1}" stroke="#0f172a" stroke-width="2.4"/><circle cx="53" cy="22" r="5" fill="#fff" opacity="0.75"/>`,
      shield: `<path d="M40 12 L63 21 L59 49 Q52 63 40 69 Q28 63 21 49 L17 21 Z" fill="${c1}" stroke="#0f172a" stroke-width="2.8"/><path d="M40 18 L56 25 L53 46 Q48 56 40 61 Q32 56 27 46 L24 25 Z" fill="${c2}" opacity="0.82"/><circle cx="40" cy="39" r="${6 + alt * 2}" fill="#fef08a" stroke="#0f172a" stroke-width="2"/>`,
      armor: `<path d="M24 18 L34 15 Q40 23 46 15 L56 18 L66 29 L58 36 L54 32 L54 64 L26 64 L26 32 L22 36 L14 29 Z" fill="${c1}" stroke="#0f172a" stroke-width="2.6"/><path d="M40 24 L40 62" stroke="${c2}" stroke-width="3"/><circle cx="40" cy="38" r="6" fill="#fef08a" stroke="#0f172a" stroke-width="1.8"/>`,
      helm: `<path d="M18 46 Q18 16 40 16 Q62 16 62 46 L60 60 L47 60 L45 45 L35 45 L33 60 L20 60 Z" fill="${c1}" stroke="#0f172a" stroke-width="2.6"/><rect x="26" y="34" width="28" height="8" rx="3" fill="#0f172a"/><path d="M36 16 L44 16 L42 9 L38 9 Z" fill="${c2}" stroke="#0f172a" stroke-width="1.6"/>`,
      cloak: `<path d="M40 13 Q56 18 62 63 L48 57 L40 65 L32 57 L18 63 Q24 18 40 13 Z" fill="${c1}" stroke="#0f172a" stroke-width="2.6"/><circle cx="40" cy="23" r="5" fill="#fef08a" stroke="#0f172a" stroke-width="2"/><path d="M30 40 Q40 48 50 40" stroke="${c2}" stroke-width="3" fill="none"/>`,
      boots: `<path d="M26 18 L44 18 L44 46 L62 50 Q65 56 60 63 L22 63 L22 46 Z" fill="${c1}" stroke="#0f172a" stroke-width="2.6"/><rect x="25" y="18" width="20" height="8" rx="2" fill="${c2}" stroke="#0f172a" stroke-width="2"/>`,
      cloth: `<path d="M20 20 Q40 14 60 22 L56 60 Q38 66 20 58 Z" fill="${c1}" stroke="#0f172a" stroke-width="2.4"/><path d="M28 32 Q40 28 52 34 M27 44 Q40 40 52 46" stroke="${c2}" stroke-width="2.4" fill="none"/>`,
      potion: `<rect x="33" y="12" width="14" height="9" rx="2" fill="#92400e" stroke="#0f172a" stroke-width="2"/><path d="M34 21 L46 21 L46 28 L61 52 Q62 64 40 65 Q18 64 19 52 L34 28 Z" fill="#f8fafc" stroke="#0f172a" stroke-width="2.4"/><path d="M23 50 Q40 44 57 50 Q58 61 40 62 Q22 61 23 50 Z" fill="${c1}"/><circle cx="34" cy="54" r="3" fill="#fff" opacity="0.7"/>`,
      food: `<ellipse cx="40" cy="48" rx="24" ry="15" fill="${c1}" stroke="#0f172a" stroke-width="2.5"/><ellipse cx="40" cy="42" rx="22" ry="12" fill="${c2}" stroke="#0f172a" stroke-width="2"/><circle cx="33" cy="39" r="2.2" fill="#fff"/><circle cx="46" cy="42" r="2.2" fill="#fff"/>`,
      coin: `<circle cx="40" cy="40" r="23" fill="#facc15" stroke="#0f172a" stroke-width="2.8"/><circle cx="40" cy="40" r="16" fill="#ca8a04" stroke="#fef08a" stroke-width="1.8"/><text x="40" y="47" font-size="22" font-weight="900" text-anchor="middle" fill="#fef08a">$</text>`,
      scroll: `<rect x="20" y="17" width="40" height="46" rx="5" fill="#fef3c7" stroke="#0f172a" stroke-width="2.5"/><rect x="16" y="14" width="48" height="8" rx="4" fill="${c2}" stroke="#0f172a" stroke-width="2"/><rect x="16" y="58" width="48" height="8" rx="4" fill="${c2}" stroke="#0f172a" stroke-width="2"/><circle cx="40" cy="40" r="8" fill="${c1}" stroke="#0f172a" stroke-width="2"/>`,
      gem: `<polygon points="40,11 63,31 53,66 27,66 17,31" fill="${c1}" stroke="#0f172a" stroke-width="2.6"/><polygon points="40,16 55,32 40,44 25,32" fill="#fff" opacity="0.4"/><polygon points="40,44 53,63 27,63" fill="${c2}" opacity="0.5"/>`,
      orb: `<circle cx="40" cy="40" r="22" fill="${c1}" stroke="#0f172a" stroke-width="2.6"/><circle cx="40" cy="40" r="14" fill="${c2}" opacity="0.65"/><circle cx="32" cy="30" r="6" fill="#fff" opacity="0.72"/><circle cx="40" cy="40" r="26" fill="none" stroke="${c1}" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.7"/>`
    };
    return base[sub] || (kind === "armor" ? base.shield : kind === "heal" || kind === "cleanse" ? base.potion : base.orb);
  }

  function svgDataUrl(item) {
    const id = String(item.id || item.name || "card");
    const h = hashStr(id);
    const pal = ELEM_PALETTE[item.element || "Neutral"] || ELEM_PALETTE.Neutral;
    const shape = buildShape(item.sub || "", item.kind || "utility", pal[0], pal[1], h);
    const sparkX = 14 + (h % 14);
    const sparkY = 12 + ((h >> 3) % 14);
    const sigilRing = h % 2 === 0
      ? `<circle cx="40" cy="40" r="33" fill="none" stroke="${pal[0]}" stroke-width="1.2" opacity="0.35"/>`
      : `<polygon points="40,6 70,22 70,58 40,74 10,58 10,22" fill="none" stroke="${pal[0]}" stroke-width="1.2" opacity="0.3"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <defs>
        <radialGradient id="g${h % 999}" cx="50%" cy="38%" r="65%">
          <stop offset="0%" stop-color="${pal[1]}" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="${pal[2]}" stop-opacity="1"/>
        </radialGradient>
      </defs>
      <rect width="80" height="80" rx="12" fill="url(#g${h % 999})"/>
      ${sigilRing}
      <circle cx="${sparkX}" cy="${sparkY}" r="2.2" fill="#fff" opacity="0.7"/>
      <circle cx="${80 - sparkX}" cy="${74 - (sparkY % 18)}" r="1.8" fill="#fef08a" opacity="0.65"/>
      ${shape}
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function getArtUrl(item) {
    const key = "card:" + item.id;
    if (cache[key]) return cache[key];
    return svgDataUrl(item);
  }

  function tryAttachLocalImg(imgEl, item) {
    const key = "card:" + item.id;
    imgEl.src = getArtUrl(item);
    if (cache[key] || missingLocal.has(item.id)) return;
    const path = `assets/cards/${item.id}.webp`;
    const probe = new Image();
    probe.onload = () => { imgEl.src = path; };
    probe.onerror = () => { missingLocal.add(item.id); };
    probe.src = path;
  }

  function listCustomKeys() {
    return Object.keys(cache);
  }

  return { init, put, remove, exportAll, importAll, getArtUrl, svgDataUrl, tryAttachLocalImg, listCustomKeys };
})();
