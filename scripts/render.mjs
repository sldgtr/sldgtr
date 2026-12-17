import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ASSETS_DIR = path.join(ROOT, "assets");
const CONFIG_PATH = path.join(ROOT, "data", "config.json");

const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
fs.mkdirSync(ASSETS_DIR, { recursive: true });

const FONT_SERIF = "Georgia,'Times New Roman',serif";
const FONT_ZH = "Georgia,'Times New Roman','LXGW WenKai','LXGW WenKai GB','Noto Serif CJK SC','Source Han Serif SC','Songti SC',STSong,'PingFang SC','Microsoft YaHei',serif";
const FONT_MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,monospace";

const PALETTES = {
  light: {
    text: "#1f2328",
    sub: "#59636e",
    muted: "#818b98",
    line: "#d1d9e0",
    chipBg: "#f6f8fa",
    chipBorder: "#d1d9e0",
    accent: "#c8842d",
    accentSoft: "#e5a952",
    emerald: "#58a638",
    cloud: "#eaeef2",
    sun: "#d8dee4",
    outline: "#33241b",
    hornDark: "#4e3725",
    hornMid: "#7a583b",
    vest: "#2a2e38",
    sleeve: "#7c303b",
    pauldron: "#865943",
    screenBg: "#1e242c",
    fireCore: "#ffdf7e",
    fireMid: "#f09837",
    fireOuter: "#d45d2a"
  },
  dark: {
    text: "#f0f6fc",
    sub: "#9ba3ae",
    muted: "#6e7681",
    line: "#30363d",
    chipBg: "#161b22",
    chipBorder: "#30363d",
    accent: "#e3a347",
    accentSoft: "#f2be6b",
    emerald: "#73d649",
    cloud: "#21262d",
    sun: "#30363d",
    outline: "#493629",
    hornDark: "#634730",
    hornMid: "#936c4a",
    vest: "#353b48",
    sleeve: "#943c48",
    pauldron: "#9c6a50",
    screenBg: "#11161d",
    fireCore: "#ffe89e",
    fireMid: "#f6a542",
    fireOuter: "#e06631"
  }
};

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function measureTextWidth(str, fontSize) {
  let w = 0;
  for (const ch of String(str)) {
    const code = ch.codePointAt(0);
    if (code > 0x2e7f) {
      w += fontSize * 1.0;
    } else if ("ilI.,:;!|' ".includes(ch)) {
      w += fontSize * 0.32;
    } else if ("mwMW@".includes(ch)) {
      w += fontSize * 0.82;
    } else if (ch >= "A" && ch <= "Z") {
      w += fontSize * 0.66;
    } else {
      w += fontSize * 0.54;
    }
  }
  return w;
}

function narrowResponsiveDefs() {
  const L = PALETTES.light;
  const D = PALETTES.dark;
  const keys = Object.keys(L);
  const lightRules = keys.map((k) => `.s-${k}{stop-color:${L[k]}}`).join("");
  const darkRules = keys.map((k) => `.s-${k}{stop-color:${D[k]}}`).join("");
  const grads = keys
    .map((k) => `<linearGradient id="p-${k}" gradientUnits="userSpaceOnUse" x1="0" x2="1"><stop class="s-${k}"/></linearGradient>`)
    .join("");
  return `<defs>${grads}</defs><style>${lightRules}@media (prefers-color-scheme:dark){${darkRules}}</style>`;
}

function colorGetter(mode) {
  if (mode === "narrow") {
    return new Proxy({}, { get: (_, prop) => `url(#p-${String(prop)})` });
  }
  return PALETTES[mode];
}

// 24x24 pixel-art Golden-Horned Kobold facing 3/4 left toward his terminal & campfire
const KOBOLD_ROWS = [
  "..............KK...KK...",
  ".............KhK..KHK...",
  "............KhhK..KHHK..",
  "...........KhhHK...KHHK.",
  "..........KhhHHK...KHHK.",
  "..........KhHHHKK.KHHK..",
  ".........KKHHHHHHKKHK...",
  ".......KKggHHHHHHHHKK...",
  ".....KKggggHHHHHHHHgKK..",
  "...KKggggggeeEHHHHggK...",
  "..KNNggggggEEEssggggKK..",
  "..KNNggggggggsssgggK....",
  "...KKggggNNNssssggggKK..",
  ".....KKKKKssssssgggK....",
  "........KKsssssWWWWKK...",
  ".......KWWWWWWWWWWWWWK..",
  ".......KWWwwwwwwwwwWWK..",
  ".....KKppPPWWWWWWWPPppK.",
  "....KPPPPRRVWWWWWVRRPPPK",
  "....KRRRRVVVWWWWWVVVRRRK",
  "....KRRRRVVVVWWWVVVVRRRK",
  "...KKRRRRVVVVWWWVVVVRRKK",
  "...KggKRRVVVVVWWVVVVRK..",
  "...KKKKKKVVVVVWWVVVVKK.."
];

function renderPixelGrid(rows, px, ox, oy, colorMap) {
  const rects = [];
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    let c = 0;
    while (c < row.length) {
      const ch = row[c];
      if (ch === "." || !colorMap[ch]) {
        c++;
        continue;
      }
      let end = c + 1;
      while (end < row.length && row[end] === ch) end++;
      rects.push(
        `<rect x="${(ox + c * px).toFixed(1)}" y="${(oy + r * px).toFixed(1)}" width="${((end - c) * px).toFixed(1)}" height="${px}" fill="${colorMap[ch]}"/>`
      );
      c = end;
    }
  }
  return rects.join("");
}

function buildPortraitSvg(mode) {
  const isNarrow = mode === "narrow";
  const W = isNarrow ? 440 : 900;
  const H = isNarrow ? 164 : 186;
  const horizonY = isNarrow ? 138 : 154;
  const c = colorGetter(mode);
  const defs = isNarrow ? narrowResponsiveDefs() : "";

  const px = isNarrow ? 3.5 : 4;
  const koboldX = isNarrow ? 292 : 668;
  const koboldY = horizonY - 24 * px;

  const termX = isNarrow ? 232 : 596;
  const fireX = isNarrow ? 174 : 524;
  const sunCx = isNarrow ? 78 : 176;
  const sunR1 = isNarrow ? 26 : 34;
  const sunR2 = isNarrow ? 36 : 46;

  const koboldMap = {
    K: c.outline,
    H: c.hornDark,
    h: c.hornMid,
    G: "#e4b165",
    g: "#f3c985",
    s: "#c58d43",
    E: c.emerald,
    e: "#cbfaa8",
    N: "#261a13",
    W: "#eef1f6",
    w: "#c5ccd8",
    V: c.vest,
    R: c.sleeve,
    P: c.pauldron,
    p: "#dfa95b"
  };

  // Tail (gentle 2-frame wag behind the kobold)
  const tailDown = [
    "..KK...",
    ".KggK..",
    "KggssK.",
    ".KsssKK",
    "..KKKK."
  ];
  const tailUp = [
    "...KK..",
    "..KggK.",
    ".KggssK",
    ".KsssK.",
    "..KKK.."
  ];
  const tailOx = koboldX + 22 * px;
  const tailOy = horizonY - 6 * px;

  // Terminal desk sprite (12x11 at px scale)
  const termRows = [
    ".KKKKKKKKKK.",
    "KSSSSSSSSSSK",
    "KSBBBBBBBBSK",
    "KSBGEBBBBBSK",
    "KSBBEGEEEBSK",
    "KSBBBBBBBBSK",
    "KSSSSSSSSSSK",
    ".KKKKSSKKKK.",
    "...KKSSKK...",
    ".KKKKKKKKKK.",
    "KDDDDDDDDDDK"
  ];
  const termMap = {
    K: c.outline,
    S: "#57606a",
    B: c.screenBg,
    G: c.emerald,
    E: c.accentSoft,
    D: "#7a583b"
  };
  const termY = horizonY - termRows.length * px;

  // Campfire logs + animated 2-frame flame (10x10 at px scale)
  const fireLogs = [
    "..........",
    "..........",
    "..........",
    "..........",
    "..........",
    "..........",
    "..OO..OO..",
    ".KLLLLLLK.",
    "KLLDLLDLLK",
    ".KKKKKKKK."
  ];
  const flameA = [
    "....OO....",
    "...OMMO...",
    "..OMCCMO..",
    "..OMCCMO..",
    ".OOMCCMMO.",
    ".OMMCCCMO.",
    "..MMMMMM.."
  ];
  const flameB = [
    ".....OO...",
    "...OOMO...",
    "..OMMCMO..",
    ".OOMCCMO..",
    ".OMMCCMMO.",
    ".OMMCCCMO.",
    "..MMMMMM.."
  ];
  const fireMap = {
    K: c.outline,
    L: "#7a5338",
    D: "#563824",
    O: c.fireOuter,
    M: c.fireMid,
    C: c.fireCore
  };
  const fireY = horizonY - fireLogs.length * px;

  // Eyelid blink overlay over rows 9..10 cols 11..13
  const blinkRect = `<rect class="blink" x="${(koboldX + 11 * px).toFixed(1)}" y="${(koboldY + 9 * px).toFixed(1)}" width="${(3 * px).toFixed(1)}" height="${(2 * px).toFixed(1)}" fill="#c58d43"/>`;

  // Cursor blink on terminal row 4 col 8
  const cursorRect = `<rect class="cur" x="${(termX + 8 * px).toFixed(1)}" y="${(termY + 4 * px).toFixed(1)}" width="${(1.5 * px).toFixed(1)}" height="${px}" fill="${c.emerald}"/>`;

  const stars = isNarrow
    ? [
        { x: 52, y: 34, d: "0s" },
        { x: 158, y: 24, d: "1.2s" },
        { x: 262, y: 30, d: "2.3s" }
      ]
    : [
        { x: 112, y: 36, d: "0s" },
        { x: 284, y: 24, d: "1.1s" },
        { x: 446, y: 40, d: "2.1s" },
        { x: 618, y: 26, d: "0.7s" },
        { x: 812, y: 38, d: "1.8s" }
      ];

  const starsSvg = stars
    .map(
      (s) =>
        `<g class="tw" style="animation-delay:${s.d}"><rect x="${s.x}" y="${s.y}" width="3" height="3" fill="${c.accent}" opacity="0.75"/></g>`
    )
    .join("");

  const cloudsSvg = isNarrow
    ? `<g class="sway" fill="${c.cloud}"><rect x="108" y="54" width="26" height="4" rx="2"/><rect x="114" y="50" width="14" height="4" rx="2"/></g>`
    : `<g class="sway" fill="${c.cloud}"><rect x="230" y="56" width="38" height="5" rx="2.5"/><rect x="239" y="51" width="20" height="5" rx="2.5"/><rect x="470" y="68" width="28" height="4" rx="2"/></g>`;

  const animCss = `<style>
    @keyframes blink{0%,92%,100%{opacity:0}94%,97%{opacity:1}}
    .blink{opacity:0;animation:blink 5.4s step-end infinite}
    @keyframes cur{0%,49%{opacity:1}50%,100%{opacity:0}}
    .cur{animation:cur 1.1s step-end infinite}
    @keyframes flA{0%,49%{opacity:1}50%,100%{opacity:0}}
    @keyframes flB{0%,49%{opacity:0}50%,100%{opacity:1}}
    .fl-a{animation:flA 0.68s step-end infinite}
    .fl-b{opacity:0;animation:flB 0.68s step-end infinite}
    @keyframes wagA{0%,69%{opacity:1}70%,100%{opacity:0}}
    @keyframes wagB{0%,69%{opacity:0}70%,100%{opacity:1}}
    .wag-a{animation:wagA 2.6s step-end infinite}
    .wag-b{opacity:0;animation:wagB 2.6s step-end infinite}
    @keyframes spark{0%{transform:translateY(0);opacity:.9}100%{transform:translateY(-18px);opacity:0}}
    .sp1{animation:spark 2.2s ease-out infinite}
    .sp2{animation:spark 2.2s ease-out 1.1s infinite}
    @keyframes tw{0%,100%{opacity:.22}50%{opacity:.92}}
    .tw{animation:tw 3.8s ease-in-out infinite}
    @keyframes sway{0%,100%{transform:translateX(-5px)}50%{transform:translateX(5px)}}
    .sway{animation:sway 7s ease-in-out infinite}
    @media (prefers-reduced-motion:reduce){.blink,.cur,.fl-a,.fl-b,.wag-a,.wag-b,.sp1,.sp2,.tw,.sway{animation:none}}
  </style>`;

  const padX = isNarrow ? 12 : 28;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="卑鄙的狗头人 — dusk campfire and terminal">
  <title>卑鄙的狗头人 (@sldgtr)</title>
  ${defs}${animCss}
  ${starsSvg}
  ${cloudsSvg}
  <!-- Setting sun / moon arcs on horizon -->
  <path d="M ${sunCx - sunR1} ${horizonY} A ${sunR1} ${sunR1} 0 0 1 ${sunCx + sunR1} ${horizonY}" fill="none" stroke="${c.sun}" stroke-width="1.3"/>
  <path d="M ${sunCx - sunR2} ${horizonY} A ${sunR2} ${sunR2} 0 0 1 ${sunCx + sunR2} ${horizonY}" fill="none" stroke="${c.sun}" stroke-width="1.2" stroke-dasharray="1.5 6" stroke-linecap="round"/>

  <!-- Campfire -->
  <g>${renderPixelGrid(fireLogs, px, fireX, fireY, fireMap)}</g>
  <g class="fl-a">${renderPixelGrid(flameA, px, fireX, fireY, fireMap)}</g>
  <g class="fl-b">${renderPixelGrid(flameB, px, fireX, fireY, fireMap)}</g>
  <rect class="sp1" x="${(fireX + 4.5 * px).toFixed(1)}" y="${(fireY - 2).toFixed(1)}" width="${(px * 0.7).toFixed(1)}" height="${(px * 0.7).toFixed(1)}" fill="${c.fireCore}"/>
  <rect class="sp2" x="${(fireX + 6 * px).toFixed(1)}" y="${(fireY + 3).toFixed(1)}" width="${(px * 0.6).toFixed(1)}" height="${(px * 0.6).toFixed(1)}" fill="${c.fireMid}"/>

  <!-- Retro terminal desk -->
  <g>${renderPixelGrid(termRows, px, termX, termY, termMap)}${cursorRect}</g>

  <!-- Golden-Horned Kobold + wagging tail + blinking emerald eyes -->
  <g class="wag-a">${renderPixelGrid(tailDown, px, tailOx, tailOy, koboldMap)}</g>
  <g class="wag-b">${renderPixelGrid(tailUp, px, tailOx, tailOy, koboldMap)}</g>
  <g>${renderPixelGrid(KOBOLD_ROWS, px, koboldX, koboldY, koboldMap)}${blinkRect}</g>

  <!-- Horizon & subtle reflections -->
  <line x1="${padX}" y1="${horizonY}" x2="${W - padX}" y2="${horizonY}" stroke="${c.line}" stroke-width="1.2"/>
  <line x1="${sunCx - 24}" y1="${horizonY + 7}" x2="${sunCx + 24}" y2="${horizonY + 7}" stroke="${c.line}" stroke-width="1" opacity="0.65"/>
  <line x1="${fireX - 6}" y1="${horizonY + 7}" x2="${koboldX + 23 * px}" y2="${horizonY + 7}" stroke="${c.line}" stroke-width="1" opacity="0.55"/>
  <line x1="${termX + 10}" y1="${horizonY + 13}" x2="${koboldX + 18 * px}" y2="${horizonY + 13}" stroke="${c.line}" stroke-width="1" opacity="0.35"/>
</svg>`;
}

function buildHeroSvg(mode) {
  const isNarrow = mode === "narrow";
  const W = isNarrow ? 440 : 900;
  const H = isNarrow ? 156 : 126;
  const c = colorGetter(mode);
  const defs = isNarrow ? narrowResponsiveDefs() : "";
  const x0 = isNarrow ? 8 : 12;

  if (isNarrow) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(config.mottoLatin + " " + config.mottoZh)}">
  <title>${esc(config.displayName)} — ${esc(config.mottoZh)}</title>
  ${defs}
  <text x="${x0}" y="30" font-size="19.5" font-style="italic" fill="${c.text}" font-family="${FONT_SERIF}">${esc(config.mottoLatin)}</text>
  <text x="${x0}" y="56" font-size="14.5" fill="${c.sub}" font-family="${FONT_ZH}"><tspan fill="${c.accent}">✦</tspan>  ${esc(config.mottoZh)}</text>
  <text x="${x0}" y="94" font-size="13.8" fill="${c.sub}" font-family="${FONT_ZH}">最近在磨 Koto（言成）——给普通人用的桌面端「许愿式」工作台。</text>
  <text x="${x0}" y="118" font-size="12.2" font-style="italic" fill="${c.muted}" font-family="${FONT_SERIF}">Lately: polishing Koto — a desktop workbench turning</text>
  <text x="${x0}" y="136" font-size="12.2" font-style="italic" fill="${c.muted}" font-family="${FONT_SERIF}">plain wishes into working tools.</text>
</svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(config.mottoLatin + " " + config.mottoZh)}">
  <title>${esc(config.displayName)} — ${esc(config.mottoZh)}</title>
  <text x="${x0}" y="36" fill="${c.text}" font-family="${FONT_SERIF}">
    <tspan font-size="23" font-style="italic">${esc(config.mottoLatin)}</tspan>
    <tspan dx="12" font-size="13" fill="${c.accent}">✦</tspan>
    <tspan dx="10" font-size="16" fill="${c.sub}" font-family="${FONT_ZH}">${esc(config.mottoZh)}</tspan>
  </text>
  <text x="${x0}" y="78" font-size="14.8" fill="${c.sub}" font-family="${FONT_ZH}">${esc(config.latelyZh)}</text>
  <text x="${x0}" y="102" font-size="13" font-style="italic" fill="${c.muted}" font-family="${FONT_SERIF}">${esc(config.latelyEn)}</text>
</svg>`;
}

function buildSectionLabelSvg(mode, zhTitle, enTitle) {
  const isNarrow = mode === "narrow";
  const W = isNarrow ? 440 : 900;
  const H = 54;
  const c = colorGetter(mode);
  const defs = isNarrow ? narrowResponsiveDefs() : "";
  const x0 = isNarrow ? 8 : 12;

  const zhSize = isNarrow ? 17.5 : 19;
  const enSize = isNarrow ? 12.5 : 13.5;
  const enX = x0 + measureTextWidth(zhTitle, zhSize) + 14;
  const lineStartX = enX + measureTextWidth(enTitle, enSize) + 20;
  const lineEndX = W - (isNarrow ? 26 : 34);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(zhTitle + " · " + enTitle)}">
  <title>${esc(zhTitle)} · ${esc(enTitle)}</title>
  ${defs}
  <text x="${x0}" y="34" font-size="${zhSize}" fill="${c.text}" font-family="${FONT_ZH}">${esc(zhTitle)}</text>
  <text x="${enX.toFixed(1)}" y="34" font-size="${enSize}" font-style="italic" fill="${c.muted}" font-family="${FONT_SERIF}">${esc(enTitle)}</text>
  <line x1="${lineStartX.toFixed(1)}" y1="29" x2="${lineEndX.toFixed(1)}" y2="29" stroke="${c.line}" stroke-width="1.1"/>
  <text x="${(W - (isNarrow ? 10 : 14)).toFixed(1)}" y="33.5" font-size="11.5" text-anchor="end" fill="${c.accent}" font-family="${FONT_SERIF}">✦</text>
</svg>`;
}

function buildWorkItemSvg(mode, item) {
  const isNarrow = mode === "narrow";
  const W = isNarrow ? 440 : 900;
  const c = colorGetter(mode);
  const defs = isNarrow ? narrowResponsiveDefs() : "";

  if (isNarrow) {
    const lines = item.descZhNarrow || [item.descZh];
    const H = lines.length > 1 ? 102 : 82;
    const titleX = 38;
    const rightX = W - 8;
    const dotStart = titleX + measureTextWidth(item.name, 18.5) + 16;
    const dotEnd = rightX - measureTextWidth(item.tag, 12) - 16;

    const descNodes = lines
      .map(
        (ln, idx) =>
          `<text x="${titleX}" y="${54 + idx * 21}" font-size="14.2" fill="${c.sub}" font-family="${FONT_ZH}">${esc(ln)}</text>`
      )
      .join("");

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(item.name + ": " + item.descZh)}">
  <title>${esc(item.name)} — ${esc(item.descZh)}</title>
  ${defs}
  <text x="8" y="27" font-size="14.5" font-style="italic" fill="${c.accent}" font-family="${FONT_SERIF}">${esc(item.num)}</text>
  <text x="${titleX}" y="27" font-size="18.5" fill="${c.text}" font-family="${FONT_SERIF}">${esc(item.name)}</text>
  ${
    dotEnd > dotStart + 16
      ? `<line x1="${dotStart.toFixed(1)}" y1="22" x2="${dotEnd.toFixed(1)}" y2="22" stroke="${c.muted}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="0.1 8" opacity="0.65"/>`
      : ""
  }
  <text x="${rightX}" y="26" font-size="12" font-style="italic" text-anchor="end" fill="${c.muted}" font-family="${FONT_SERIF}">${esc(item.tag)}</text>
  ${descNodes}
</svg>`;
  }

  const H = 96;
  const titleX = 46;
  const rightX = W - 12;
  const dotStart = titleX + measureTextWidth(item.name, 19.5) + 20;
  const dotEnd = rightX - measureTextWidth(item.tag, 13) - 20;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(item.name + ": " + item.descZh)}">
  <title>${esc(item.name)} — ${esc(item.descZh)}</title>
  <text x="12" y="28" font-size="15.5" font-style="italic" fill="${c.accent}" font-family="${FONT_SERIF}">${esc(item.num)}</text>
  <text x="${titleX}" y="28" font-size="19.5" fill="${c.text}" font-family="${FONT_SERIF}">${esc(item.name)}</text>
  <line x1="${dotStart.toFixed(1)}" y1="23" x2="${dotEnd.toFixed(1)}" y2="23" stroke="${c.muted}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="0.1 8.5" opacity="0.65"/>
  <text x="${rightX}" y="27" font-size="13" font-style="italic" text-anchor="end" fill="${c.muted}" font-family="${FONT_SERIF}">${esc(item.tag)}</text>
  <text x="${titleX}" y="56" font-size="15.2" fill="${c.sub}" font-family="${FONT_ZH}">${esc(item.descZh)}</text>
  <text x="${titleX}" y="78" font-size="12.8" font-style="italic" fill="${c.muted}" font-family="${FONT_SERIF}">${esc(item.descEn)}</text>
</svg>`;
}

function buildChipSvg(mode, chip) {
  const c = PALETTES[mode];
  const fontSize = 12.5;
  const textW = chip.name.length * 7.35;
  const W = Math.round(textW + 34);
  const H = 28;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(chip.name)}">
  <title>${esc(chip.name)}</title>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="13.25" fill="${c.chipBg}" stroke="${c.chipBorder}" stroke-width="1"/>
  <circle cx="13" cy="14" r="2.6" fill="${c.accent}"/>
  <text x="22" y="18.2" font-size="${fontSize}" fill="${c.sub}" font-family="${FONT_MONO}">${esc(chip.name)}</text>
</svg>`;
}

function buildFooterSvg(mode) {
  const isNarrow = mode === "narrow";
  const W = isNarrow ? 440 : 900;
  const H = 66;
  const c = colorGetter(mode);
  const defs = isNarrow ? narrowResponsiveDefs() : "";
  const x0 = isNarrow ? 8 : 12;
  const rightX = W - x0;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Hangzhou · 卑鄙的狗头人 · X @bbdgtr">
  <title>卑鄙的狗头人 · X @bbdgtr</title>
  ${defs}
  <line x1="${x0}" y1="18" x2="${rightX}" y2="18" stroke="${c.line}" stroke-width="1"/>
  <text x="${x0}" y="44" font-size="${isNarrow ? 12.2 : 13}" fill="${c.muted}" font-family="${FONT_ZH}">
    <tspan font-style="italic" font-family="${FONT_SERIF}">Hangzhou</tspan>
    <tspan dx="6" fill="${c.accent}">·</tspan>
    <tspan dx="6">${esc(config.displayName)}</tspan>
  </text>
  <text x="${rightX}" y="44" font-size="${isNarrow ? 12.2 : 13}" font-style="italic" text-anchor="end" fill="${c.muted}" font-family="${FONT_SERIF}">X @${esc(config.xHandle)} ↗</text>
</svg>`;
}

function writeAssetSet(baseName, builder) {
  for (const mode of ["light", "dark", "narrow"]) {
    fs.writeFileSync(path.join(ASSETS_DIR, `${baseName}-${mode}.svg`), builder(mode), "utf8");
  }
}

writeAssetSet("portrait", buildPortraitSvg);
writeAssetSet("hero", buildHeroSvg);
writeAssetSet("label-works", (m) => buildSectionLabelSvg(m, "一些作品", "some of my work"));
for (const w of config.works) {
  writeAssetSet(`work-${w.slug}`, (m) => buildWorkItemSvg(m, w));
}
writeAssetSet("label-more", (m) => buildSectionLabelSvg(m, "顺手搓的小轮子", "more little tools"));
for (const chip of config.chips) {
  fs.writeFileSync(path.join(ASSETS_DIR, `chip-${chip.slug}-light.svg`), buildChipSvg("light", chip), "utf8");
  fs.writeFileSync(path.join(ASSETS_DIR, `chip-${chip.slug}-dark.svg`), buildChipSvg("dark", chip), "utf8");
}
writeAssetSet("footer", buildFooterSvg);

function pic(baseName, alt) {
  return `<picture><source media="(max-width: 600px)" srcset="./assets/${baseName}-narrow.svg"><source media="(prefers-color-scheme: dark)" srcset="./assets/${baseName}-dark.svg"><img src="./assets/${baseName}-light.svg" alt="${esc(alt)}" width="100%"></picture>`;
}

function chipPic(chip) {
  return `<a href="${chip.url}"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/chip-${chip.slug}-dark.svg"><img src="./assets/chip-${chip.slug}-light.svg" alt="${esc(chip.name)}" height="28"></picture></a>`;
}

const readme = `<!-- Generated by scripts/render.mjs from data/config.json -->

<p>
  <a href="https://github.com/${config.handle}">${pic("portrait", "卑鄙的狗头人 — campfire and terminal at dusk")}</a>
  ${pic("hero", `${config.mottoLatin} ${config.mottoZh} ${config.latelyZh}`)}
</p>

<p>
  ${pic("label-works", "一些作品 · some of my work")}
${config.works.map((w) => `  <a href="${w.url}">${pic(`work-${w.slug}`, `${w.name}: ${w.descZh}`)}</a>`).join("\n")}
</p>

<p>
  ${pic("label-more", "顺手搓的小轮子 · more little tools")}
</p>

<p>
  ${config.chips.map(chipPic).join("\n  ")}
</p>

<p>
  <a href="${config.xUrl}">${pic("footer", "Hangzhou · 卑鄙的狗头人 · X @bbdgtr")}</a>
</p>
`;

fs.writeFileSync(path.join(ROOT, "README.md"), readme, "utf8");
console.log("Generated assets:", fs.readdirSync(ASSETS_DIR).length, "files + README.md");
