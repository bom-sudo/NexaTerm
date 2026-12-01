// Builds the search-engine and AI-crawler friendly parts of the website from the sources in website/:
//   - website/en/index.html       English homepage as real HTML (the Thai homepage is website/index.html)
//   - website/compare.html        Thai comparison page (NexaTerm vs PuTTY, MobaXterm, Windows Terminal)
//   - website/en/compare.html     English comparison page
//   - website/404.html            not-found page
//   - JSON-LD FAQ in both homepages, regenerated from the visible FAQ text in website/i18n.js
// Run after editing website/index.html or website/i18n.js:   node scripts/build-website.mjs
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WEB = path.join(ROOT, "website");
const SITE = "https://nexaterm.pages.dev";
const VERSION = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version;
const TODAY = new Date().toISOString().slice(0, 10);

const read = (p) => fs.readFileSync(path.join(WEB, p), "utf8");
const write = (p, s) => {
  fs.mkdirSync(path.dirname(path.join(WEB, p)), { recursive: true });
  fs.writeFileSync(path.join(WEB, p), s.replace(/\r\n/g, "\n"));
  console.log("wrote website/" + p);
};

// ---- translations from i18n.js ----
const i18nCode = read("i18n.js") + "\n;globalThis.__T = translations;";
const ctx = { document: { addEventListener() {}, querySelectorAll: () => [] }, window: {}, navigator: {}, localStorage: { getItem() {}, setItem() {} } };
vm.runInNewContext(i18nCode, ctx);
const T = ctx.__T;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const decode = (s) =>
  s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&copy;/g, "©").replace(/&amp;/g, "&");
const plain = (html) => decode(String(html).replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

/** Index just past the element that starts at `open` (balanced on the same tag name). */
function elementBounds(html, open) {
  const name = /^<([a-zA-Z0-9]+)/.exec(html.slice(open))[1];
  const openEnd = html.indexOf(">", open) + 1;
  const re = new RegExp(`<(/?)${name}\\b[^>]*?(/?)>`, "g");
  re.lastIndex = openEnd;
  let depth = 1;
  for (let m; (m = re.exec(html)); ) {
    if (m[2] === "/") continue;
    depth += m[1] ? -1 : 1;
    if (depth === 0) return { openEnd, closeStart: m.index };
  }
  throw new Error("unbalanced <" + name + "> at " + open);
}

/** Put the dictionary's text into every data-i18n / data-i18n-html element (as the browser script does). */
function applyI18n(html, dict) {
  const hits = [...html.matchAll(/data-i18n(-html)?="([^"]+)"/g)].reverse();
  for (const m of hits) {
    const value = dict[m[2]];
    if (value === undefined) continue;
    const open = html.lastIndexOf("<", m.index);
    const { openEnd, closeStart } = elementBounds(html, open);
    html = html.slice(0, openEnd) + (m[1] ? value : esc(value)) + html.slice(closeStart);
  }
  html = html.replace(/(<[^>]*?)aria-label="[^"]*"([^>]*?data-i18n-aria="([^"]+)")/g, (all, a, b, key) => (dict[key] ? `${a}aria-label="${esc(dict[key])}"${b}` : all));
  return html;
}

// ---- JSON-LD ----
function faqEntities(dict) {
  const out = [];
  for (let i = 1; dict["faq_q" + i]; i++) {
    out.push({ "@type": "Question", name: plain(dict["faq_q" + i]), acceptedAnswer: { "@type": "Answer", text: plain(dict["faq_a" + i]) } });
  }
  return out;
}

function updateJsonLd(html, lang, pageUrl) {
  const re = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
  const m = re.exec(html);
  const data = JSON.parse(m[2]);
  const en = lang === "en";
  for (const node of data["@graph"]) {
    if (node["@type"] === "WebSite" && en) node.description = "Official website of NexaTerm, a free open-source SSH client, SFTP file manager, terminal and network toolkit for Windows and Linux.";
    if (node["@type"] === "SoftwareApplication") {
      node.softwareVersion = VERSION;
      node.dateModified = TODAY;
      node.softwareHelp = { "@type": "CreativeWork", url: `${SITE}/${en ? "guide-en.html" : "guide.html"}` };
      if (en) {
        node.description = plain(T.en.page_desc);
        node.offers.priceCurrency = "USD";
      }
    }
    if (node["@type"] === "FAQPage") {
      node["@id"] = `${pageUrl}#faq-schema`;
      node.inLanguage = lang;
      node.mainEntity = faqEntities(T[lang]);
    }
  }
  if (!data["@graph"].some((n) => n["@type"] === "WebPage")) {
    data["@graph"].push({ "@type": "WebPage" });
  }
  const page = data["@graph"].find((n) => n["@type"] === "WebPage");
  Object.assign(page, {
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: plain(T[lang].page_title),
    inLanguage: lang,
    isPartOf: { "@id": `${SITE}/#website` },
    about: { "@id": `${SITE}/#app` },
    primaryImageOfPage: `${SITE}/images/og-cover.png`,
    dateModified: TODAY,
  });
  return html.replace(re, (_, a, _b, c) => `${a}\n  ${JSON.stringify(data, null, 2).replace(/\n/g, "\n  ")}\n  ${c}`);
}

// ---- homepages ----
const LANG_SWITCH = (lang) =>
  `<a class="lang-btn${lang === "th" ? " active" : ""}" href="/" data-lang="th" hreflang="th" lang="th"${lang === "th" ? ' aria-current="true"' : ""}>TH</a>\n          <a class="lang-btn${lang === "en" ? " active" : ""}" href="/en/" data-lang="en" hreflang="en" lang="en"${lang === "en" ? ' aria-current="true"' : ""}>EN</a>`;

function setLangSwitch(html, lang) {
  return html.replace(/(<div class="lang-switch"[\s\S]*?<\/svg>\s*)[\s\S]*?(\s*<\/div>)/, (_, a, b) => a + LANG_SWITCH(lang) + b);
}

function setHead(html, h) {
  const meta = (attr, key, value) => {
    const re = new RegExp(`(<meta ${attr}="${key.replace(/[:]/g, "\\:")}"\\s+content=")[^"]*(")`);
    if (!re.test(html)) throw new Error("missing meta " + key);
    html = html.replace(re, (_, a, b) => a + esc(value) + b);
  };
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(h.title)}</title>`);
  meta("name", "description", h.description);
  meta("name", "keywords", h.keywords);
  meta("property", "og:url", h.url);
  meta("property", "og:locale", h.locale);
  meta("property", "og:locale:alternate", h.altLocale);
  meta("property", "og:title", h.ogTitle);
  meta("property", "og:description", h.ogDescription);
  meta("property", "og:image:alt", h.imageAlt);
  meta("name", "twitter:title", h.ogTitle);
  meta("name", "twitter:description", h.ogDescription);
  meta("name", "twitter:image:alt", h.imageAlt);
  html = html.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${h.url}">`);
  html = html.replace(/<link rel="alternate" hreflang="th" href="[^"]*">/, `<link rel="alternate" hreflang="th" href="${SITE}/">`);
  html = html.replace(/<link rel="alternate" hreflang="en" href="[^"]*">/, `<link rel="alternate" hreflang="en" href="${SITE}/en/">`);
  html = html.replace(/<link rel="alternate" hreflang="x-default" href="[^"]*">/, `<link rel="alternate" hreflang="x-default" href="${SITE}/">`);
  return html;
}

const HEAD_TH = {
  title: T.th.page_title,
  description: T.th.page_desc,
  keywords:
    "NexaTerm, โปรแกรม SSH, โปรแกรม SSH ฟรี, SSH client Windows, SFTP client, โปรแกรมรีโมทเซิร์ฟเวอร์, เทอร์มินัล, SSH tunnel, Telnet, Serial COM, RDP, ภาษาไทย, โอเพนซอร์ส, MobaXterm alternative, PuTTY alternative",
  url: `${SITE}/`,
  locale: "th_TH",
  altLocale: "en_US",
  ogTitle: "NexaTerm - หนึ่งพื้นที่ทำงาน ครบทุกการเชื่อมต่อระยะไกล",
  ogDescription: "โปรแกรมเทอร์มินัล SSH, SFTP, SSH tunnel, Telnet, Serial, RDP และเครื่องมือเครือข่ายสำหรับ Windows และ Linux แบ่งจอได้ 4 ช่อง หน้าจอภาษาไทย ฟรีและโอเพนซอร์ส (MIT)",
  imageAlt: "NexaTerm - โปรแกรมเทอร์มินัล SSH, SFTP และเครื่องมือเครือข่ายฟรีและโอเพนซอร์ส",
};
const HEAD_EN = {
  title: T.en.page_title,
  description: T.en.page_desc,
  keywords:
    "NexaTerm, SSH client, free SSH client for Windows, SFTP client, terminal emulator, SSH tunnel, Telnet client, serial console, RDP, open source, MobaXterm alternative, PuTTY alternative, Linux",
  url: `${SITE}/en/`,
  locale: "en_US",
  altLocale: "th_TH",
  ogTitle: "NexaTerm - One Workspace. Every Remote Connection.",
  ogDescription: "Free, open-source SSH client and terminal workspace for Windows and Linux: SFTP, SSH tunnels, Telnet, Serial, RDP launch, 4-pane split view and network tools.",
  imageAlt: "NexaTerm - free open-source SSH, SFTP and network tools workstation",
};

// Static Thai strings in the homepage markup that are not in i18n.js.
const EN_MARKUP = [
  ['aria-label="NexaTerm หน้าแรก"', 'aria-label="NexaTerm home"'],
  ['aria-label="เมนูหลัก"', 'aria-label="Main menu"'],
  ['aria-label="จุดเด่น"', 'aria-label="Highlights"'],
  ['aria-label="คัดลอกคำสั่ง"', 'aria-label="Copy command"'],
  ['aria-label="ภาพขยาย"', 'aria-label="Enlarged screenshot"'],
  ['<button class="lightbox-close" type="button" aria-label="ปิด">ปิด</button>', '<button class="lightbox-close" type="button" aria-label="Close">Close</button>'],
];

function buildHomepages() {
  let th = read("index.html");
  th = th.replace(/<html lang="[^"]*"[^>]*>/, '<html lang="th" data-static-lang>');
  th = applyI18n(th, T.th);
  th = setLangSwitch(th, "th");
  th = setHead(th, HEAD_TH);
  th = updateJsonLd(th, "th", `${SITE}/`);
  write("index.html", th);

  let en = th.replace('<html lang="th" data-static-lang>', '<html lang="en" data-static-lang>');
  en = setLangSwitch(en, "en");
  en = setHead(en, HEAD_EN);
  en = updateJsonLd(en, "en", `${SITE}/en/`);
  en = applyI18n(en, T.en);
  for (const [a, b] of EN_MARKUP) en = en.split(a).join(b);
  // Screenshot captions and alt text from the English captions.
  en = en.replace(/(<button class="shot-btn"[^>]*?data-cap-key="([^"]+)"[^>]*?data-caption=")[^"]*("[^>]*>\s*<img[^>]*?alt=")[^"]*(")/g, (all, a, key, b, c) =>
    T.en[key] ? a + esc(plain(T.en[key])) + b + esc(plain(T.en[key])) + c : all,
  );
  // Links with a page per language, then make relative URLs work from /en/.
  en = en.replace(/href="[^"]*"(\s+data-href-en="([^"]+)")/g, (_, rest, target) => `href="${target}"${rest}`);
  en = en.replace(/(\s(?:href|src|data-full)=")(?!https?:|#|mailto:|data:|\/|\.\.\/)([^"]+")/g, "$1../$2");
  write("en/index.html", en);

  const body = en.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<svg[\s\S]*?<\/svg>/g, "");
  const left = [...new Set(body.match(/[^<>"]*[฀-๿][^<>"]*/g) || [])];
  if (left.length) console.warn("Thai text left in en/index.html:\n  " + left.slice(0, 20).map((s) => s.trim()).join("\n  "));
}

// ---- comparison pages ----
const guideStyle = /<style>[\s\S]*?<\/style>/.exec(read("guide-en.html"))[0];

const Y = (s = "") => `<td class="y"><span aria-hidden="true">●</span> ${s}</td>`;
const N = (s = "") => `<td class="n"><span aria-hidden="true">○</span> ${s}</td>`;
const P = (s = "") => `<td class="p"><span aria-hidden="true">◐</span> ${s}</td>`;

const COMPARE = {
  th: {
    path: "compare.html",
    other: "en/compare.html",
    title: "NexaTerm เทียบกับ PuTTY, MobaXterm และ Windows Terminal: โปรแกรม SSH ฟรีตัวไหนดี",
    description:
      "ตารางเทียบโปรแกรม SSH สำหรับ Windows ทั้ง NexaTerm, PuTTY, MobaXterm และ Windows Terminal เรื่องราคา โอเพนซอร์ส แท็บแบ่งจอ SFTP tunnel Telnet Serial X11 RDP และคำแนะนำว่างานแบบไหนควรใช้ตัวไหน",
    kicker: "เปรียบเทียบ",
    h1: "NexaTerm เทียบกับ PuTTY, MobaXterm และ Windows Terminal",
    lead: "ถ้ากำลังหาโปรแกรม SSH ฟรีสำหรับ Windows หน้านี้สรุปว่าแต่ละตัวทำอะไรได้ ต่างกันตรงไหน และงานแบบไหนเหมาะกับตัวไหน เขียนจากมุมของผู้พัฒนา NexaTerm แต่พยายามบอกข้อจำกัดของเราเองไว้ตรงๆ ด้วย",
    meta: [`ข้อมูล ณ ${TODAY}`, `NexaTerm ${VERSION}`, "อ่านประมาณ 5 นาที"],
    nav: { home: "หน้าแรก", guide: "คู่มือ", compare: "เปรียบเทียบ", faq: "คำถามที่พบบ่อย", download: "ดาวน์โหลด" },
    homeHref: "/",
    guideHref: "/guide.html",
    shortTitle: "สรุปสั้นๆ",
    short: [
      "<strong>NexaTerm</strong> ฟรีทั้งหมดและโอเพนซอร์ส (MIT) รวม SSH, SFTP, tunnel, Telnet, Serial และเครื่องมือเครือข่ายไว้ในหน้าต่างเดียว แบ่งจอได้ 4 ช่อง มีหน้าจอภาษาไทย ใช้ได้ทั้ง Windows และ Linux",
      "<strong>PuTTY</strong> เล็ก เบา ฟรี โอเพนซอร์ส เหมาะกับการต่อ SSH หรือ Serial ทีละเครื่อง แต่ไม่มีแท็บและไม่มีหน้าจอ SFTP",
      "<strong>MobaXterm</strong> ฟีเจอร์ครบมาก มี X server, RDP และ VNC ในตัว ใช้ได้เฉพาะ Windows ไม่เปิดซอร์ส รุ่น Home ฟรีแต่มีข้อจำกัด ส่วนรุ่น Professional ต้องซื้อ",
      "<strong>Windows Terminal</strong> ฟรีและโอเพนซอร์ส แท็บและแบ่งจอดีมาก ต่อ SSH ผ่านคำสั่ง <code>ssh</code> ของ Windows แต่ไม่มีตัวจัดการ session, SFTP หรือ Serial ในตัว",
    ],
    tableTitle: "ตารางเทียบความสามารถ",
    legend: "● มี &nbsp; ◐ มีบางส่วนหรือต้องใช้โปรแกรมอื่นช่วย &nbsp; ○ ไม่มี",
    cols: ["", "NexaTerm", "PuTTY", "MobaXterm", "Windows Terminal"],
    rows: [
      ["ราคา", Y("ฟรีทุกฟีเจอร์"), Y("ฟรี"), P("Home ฟรีแบบจำกัด / Pro เสียเงิน"), Y("ฟรี")],
      ["ซอร์สโค้ดเปิด", Y("MIT"), Y("MIT"), N("ปิด"), Y("MIT")],
      ["ระบบปฏิบัติการ", Y("Windows 10/11, Linux"), Y("Windows, Linux/Unix"), P("Windows เท่านั้น"), P("Windows 10/11 เท่านั้น")],
      ["แท็บและแบ่งจอ", Y("แบ่งได้ 4 ช่อง แต่ละช่องเปิดคนละอย่าง"), N("หน้าต่างละ 1 session"), Y(), Y()],
      ["บันทึก session เป็นโฟลเดอร์", Y(), P("มีรายการ ไม่มีโฟลเดอร์"), Y(), P("สร้างเป็น profile เอง")],
      ["SFTP แบบมีหน้าจอ", Y("รวมแถบข้างเทอร์มินัล"), P("คำสั่ง pscp / psftp"), Y(), P("คำสั่ง sftp")],
      ["SSH tunnel (-L / -R / -D)", Y("หน้าจัดการ tunnel"), Y("ตั้งใน session"), Y(), P("พิมพ์ผ่านคำสั่ง ssh")],
      ["Telnet", Y(), Y(), Y(), N()],
      ["Serial (COM)", Y(), Y(), Y(), N()],
      ["X11 forwarding", P("ต้องมี X server แยก"), P("ต้องมี X server แยก"), Y("มี X server ในตัว"), P("ผ่านคำสั่ง ssh")],
      ["RDP", P("เปิดหน้าต่าง Remote Desktop ของระบบ"), N(), Y("ในแท็บ"), N()],
      ["VNC", N(), N(), Y(), N()],
      ["สั่งหลายเครื่องพร้อมกัน", Y(), N(), Y(), Y("Broadcast input")],
      ["แสดง CPU / RAM / ดิสก์ของเซิร์ฟเวอร์", Y("เซิร์ฟเวอร์ Linux"), N(), Y(), N()],
      ["นำเข้า session จากโปรแกรมอื่น", Y("MobaXterm, PuTTY, ~/.ssh/config"), N(), P(), N()],
      ["หน้าจอภาษาไทย", Y(), N(), N(), P("ตามภาษาของ Windows")],
    ],
    note: "PuTTY, MobaXterm และ Windows Terminal เป็นเครื่องหมายการค้าของเจ้าของแต่ละราย NexaTerm ไม่มีความเกี่ยวข้องกับผู้พัฒนาเหล่านั้น ข้อมูลของโปรแกรมอื่นสรุปจากเอกสารสาธารณะ ณ วันที่ข้างบน ฟีเจอร์และเงื่อนไขอาจเปลี่ยน ควรตรวจกับเว็บไซต์ผู้พัฒนาอีกครั้ง ถ้าพบข้อมูลผิด แจ้งได้ที่ GitHub Issues",
    pickTitle: "งานแบบไหนควรใช้ตัวไหน",
    picks: [
      ["ดูแลเซิร์ฟเวอร์หลายเครื่องทุกวัน อยากได้ SSH + SFTP + tunnel ในหน้าต่างเดียว ฟรีและใช้ในองค์กรได้", "NexaTerm"],
      ["ต่อ SSH หรือ Serial ทีละเครื่องเป็นครั้งคราว อยากได้โปรแกรมเล็กที่สุด", "PuTTY"],
      ["ต้องใช้ X server, RDP หรือ VNC ในแท็บเดียวกัน และพร้อมจ่ายค่ารุ่น Professional", "MobaXterm"],
      ["ใช้ PowerShell, WSL และคำสั่ง ssh อยู่แล้ว ไม่ต้องการหน้าจัดการ session หรือ SFTP", "Windows Terminal"],
      ["ทีมที่ต้องการหน้าจอภาษาไทย หรือใช้ทั้ง Windows และ Linux", "NexaTerm"],
    ],
    limitsTitle: "ข้อจำกัดของ NexaTerm ที่ควรรู้ก่อน",
    limits: [
      "ยังไม่มี X server และ VNC ในตัว ส่วน RDP เปิดในหน้าต่าง Remote Desktop ของ Windows ไม่ได้อยู่ในแท็บ",
      "ไฟล์ติดตั้งยังไม่ได้เซ็นดิจิทัล Windows จึงขึ้นหน้าจอ SmartScreen ครั้งแรก (กด More info แล้ว Run anyway) ตรวจไฟล์ได้ด้วย SHA-256",
      "เป็นโปรเจกต์ใหม่ (เริ่มปี 2026) ยังไม่มีรุ่นสำหรับ macOS",
      "แถบแสดง CPU / RAM ใช้ได้กับเซิร์ฟเวอร์ Linux เท่านั้น",
    ],
    faqTitle: "คำถามที่พบบ่อย",
    faq: [
      ["โปรแกรม SSH ฟรีสำหรับ Windows ตัวไหนดี", "ถ้าต้องการแท็บ แบ่งจอ SFTP และ tunnel ในโปรแกรมเดียวแบบฟรีทั้งหมด NexaTerm เป็นตัวเลือกที่ครบในราคา 0 บาทและเปิดซอร์ส ถ้าต้องการแค่ต่อ SSH ทีละเครื่อง PuTTY ก็พอ ถ้าใช้คำสั่ง ssh อยู่แล้ว Windows Terminal ก็ใช้ได้ดี"],
      ["มีโปรแกรมฟรีที่ใช้แทน MobaXterm ไหม", "NexaTerm ทำงานหลักที่คนใช้ MobaXterm กันบ่อยได้ครบ ทั้ง SSH แบบมีแท็บ แถบ SFTP ข้างเทอร์มินัล tunnel Telnet Serial สั่งหลายเครื่องพร้อมกัน และแถบสถานะเซิร์ฟเวอร์ ฟรีทั้งหมดและนำเข้า session จากไฟล์ .mxtsessions ได้ สิ่งที่ยังไม่มีคือ X server, RDP ในแท็บ และ VNC"],
      ["ย้าย session จาก MobaXterm หรือ PuTTY มา NexaTerm ได้ไหม", "ได้ ในแผง Sessions กดปุ่มนำเข้า แล้วเลือก Import from MobaXterm (ไฟล์ .mxtsessions หรือ MobaXterm.ini) หรือ Import from PuTTY (อ่าน session ที่บันทึกไว้ในเครื่อง) โปรแกรมไม่นำเข้ารหัสผ่าน"],
      ["NexaTerm ใช้คีย์ .ppk ของ PuTTY ได้ไหม", "ได้ เลือกไฟล์ .ppk เป็นคีย์ของ session ได้เลย ไม่ต้องแปลงไฟล์ก่อน"],
      ["NexaTerm ใช้ในบริษัทได้ไหม เสียเงินไหม", "ใช้ในบริษัทได้ฟรี สัญญาอนุญาต MIT อนุญาตทั้งใช้งาน แก้ไข และแจกจ่ายต่อ ไม่มีรุ่นเสียเงิน ไม่ต้องสมัครบัญชี"],
    ],
    cta: "ดาวน์โหลด NexaTerm ฟรี",
    ctaHref: "/#download",
    footer: "© 2026 NexaTerm Project · ฟรีและโอเพนซอร์สภายใต้สัญญาอนุญาต MIT",
    langLabel: "เลือกภาษา",
  },
  en: {
    path: "en/compare.html",
    other: "compare.html",
    title: "NexaTerm vs PuTTY vs MobaXterm vs Windows Terminal: which free SSH client for Windows?",
    description:
      "Side-by-side comparison of SSH clients for Windows: NexaTerm, PuTTY, MobaXterm and Windows Terminal. Price, open source, tabs and split panes, SFTP, tunnels, Telnet, Serial, X11, RDP, and which one fits which job.",
    kicker: "Comparison",
    h1: "NexaTerm vs PuTTY, MobaXterm and Windows Terminal",
    lead: "Looking for a free SSH client for Windows? This page sums up what each tool does, where they differ, and which one fits which job. It is written by the NexaTerm developer, so it also lists NexaTerm's own limits plainly.",
    meta: [`Checked ${TODAY}`, `NexaTerm ${VERSION}`, "About 5 minutes to read"],
    nav: { home: "Home", guide: "Guide", compare: "Compare", faq: "FAQ", download: "Download" },
    homeHref: "/en/",
    guideHref: "/guide-en.html",
    shortTitle: "In short",
    short: [
      "<strong>NexaTerm</strong> is completely free and open source (MIT). SSH, SFTP, tunnels, Telnet, Serial and network tools in one window, up to 4 split panes, Thai and English UI, Windows and Linux.",
      "<strong>PuTTY</strong> is small, light, free and open source. Great for one SSH or serial connection at a time, but it has no tabs and no SFTP window.",
      "<strong>MobaXterm</strong> is very full-featured, with a built-in X server, RDP and VNC. Windows only and closed source. The Home edition is free with limits; the Professional edition is paid.",
      "<strong>Windows Terminal</strong> is free and open source with excellent tabs and panes. It connects through Windows' <code>ssh</code> command but has no session manager, SFTP or serial support of its own.",
    ],
    tableTitle: "Feature comparison",
    legend: "● yes &nbsp; ◐ partly, or needs another program &nbsp; ○ no",
    cols: ["", "NexaTerm", "PuTTY", "MobaXterm", "Windows Terminal"],
    rows: [
      ["Price", Y("Free, every feature"), Y("Free"), P("Home free with limits / Pro paid"), Y("Free")],
      ["Open source", Y("MIT"), Y("MIT"), N("Closed"), Y("MIT")],
      ["Operating systems", Y("Windows 10/11, Linux"), Y("Windows, Linux/Unix"), P("Windows only"), P("Windows 10/11 only")],
      ["Tabs and split panes", Y("Up to 4 panes, each with its own session"), N("One session per window"), Y(), Y()],
      ["Saved sessions in folders", Y(), P("List, no folders"), Y(), P("Hand-made profiles")],
      ["SFTP with a file browser", Y("Including a side panel"), P("pscp / psftp commands"), Y(), P("sftp command")],
      ["SSH tunnels (-L / -R / -D)", Y("Tunnel manager"), Y("Per-session settings"), Y(), P("Typed as ssh options")],
      ["Telnet", Y(), Y(), Y(), N()],
      ["Serial (COM)", Y(), Y(), Y(), N()],
      ["X11 forwarding", P("Needs a separate X server"), P("Needs a separate X server"), Y("Built-in X server"), P("Through ssh")],
      ["RDP", P("Opens the system Remote Desktop window"), N(), Y("In a tab"), N()],
      ["VNC", N(), N(), Y(), N()],
      ["Type into many servers at once", Y(), N(), Y(), Y("Broadcast input")],
      ["Server CPU / RAM / disk bar", Y("Linux servers"), N(), Y(), N()],
      ["Import sessions from other tools", Y("MobaXterm, PuTTY, ~/.ssh/config"), N(), P(), N()],
      ["Thai user interface", Y(), N(), N(), P("Follows the Windows language")],
    ],
    note: "PuTTY, MobaXterm and Windows Terminal are trademarks of their respective owners. NexaTerm is not affiliated with them. Details about other tools are summarised from their public documentation as of the date above; features and terms can change, so check the vendor's site. Found a mistake? Please open a GitHub issue.",
    pickTitle: "Which one fits which job",
    picks: [
      ["You look after many servers every day and want SSH + SFTP + tunnels in one window, free, including at work", "NexaTerm"],
      ["You connect to one SSH or serial device now and then and want the smallest program", "PuTTY"],
      ["You need an X server, RDP or VNC inside tabs and are fine paying for the Professional edition", "MobaXterm"],
      ["You already live in PowerShell, WSL and the ssh command and do not need a session manager or SFTP", "Windows Terminal"],
      ["Your team wants a Thai interface, or uses both Windows and Linux", "NexaTerm"],
    ],
    limitsTitle: "NexaTerm limits you should know about",
    limits: [
      "No built-in X server or VNC yet. RDP opens in the Windows Remote Desktop window, not in a tab.",
      "The installers are not code-signed yet, so Windows shows SmartScreen the first time (More info, then Run anyway). Files can be checked with SHA-256.",
      "It is a young project (started in 2026) and there is no macOS build yet.",
      "The CPU / RAM status bar works with Linux servers only.",
    ],
    faqTitle: "Frequently asked questions",
    faq: [
      ["What is the best free SSH client for Windows?", "If you want tabs, split panes, SFTP and tunnels in one completely free program, NexaTerm covers that and is open source. For a single SSH connection at a time PuTTY is enough, and if you already use the ssh command, Windows Terminal works well."],
      ["Is there a free alternative to MobaXterm?", "NexaTerm covers the jobs people use MobaXterm for most: tabbed SSH, an SFTP side panel, tunnels, Telnet, Serial, typing into many servers at once and a server status bar. It is entirely free and imports .mxtsessions files. It does not have an X server, RDP in a tab or VNC yet."],
      ["Can I move my sessions from MobaXterm or PuTTY to NexaTerm?", "Yes. In the Sessions panel click the import button and choose Import from MobaXterm (a .mxtsessions file or MobaXterm.ini) or Import from PuTTY (reads the sessions saved on this PC). Passwords are never imported."],
      ["Does NexaTerm work with PuTTY .ppk keys?", "Yes. Pick the .ppk file as the session's key; no conversion needed."],
      ["Can I use NexaTerm at work for free?", "Yes. The MIT License allows use, modification and redistribution, including commercially. There is no paid edition and no account."],
    ],
    cta: "Download NexaTerm for free",
    ctaHref: "/en/#download",
    footer: "© 2026 NexaTerm Project · Free and open source under the MIT License",
    langLabel: "Language selection",
  },
};

const COMPARE_STYLE = `<style>
    .c-wrap { padding: 40px 0 96px; }
    .c-wrap .g-main { margin: 0 auto; max-width: 980px; }
    .c-wrap section { margin-top: 44px; }
    .c-wrap h2 { font-size: 24px; margin-bottom: 14px; }
    .c-short { display: grid; gap: 10px; padding-left: 20px; color: var(--text-dim); }
    .c-short strong { color: var(--text); }
    .c-table { min-width: 760px; }
    .c-table td, .c-table th { vertical-align: top; font-size: 14px; }
    .c-table th:first-child, .c-table td:first-child { min-width: 170px; color: var(--text); font-weight: 500; }
    .c-table thead th:nth-child(2), .c-table td:nth-child(2) { background: color-mix(in srgb, var(--accent) 8%, transparent); }
    .c-table .y span { color: #3fd18a; } .c-table .p span { color: #e6b450; } .c-table .n span { color: var(--text-faint); }
    .c-legend, .c-note { color: var(--text-faint); font-size: 13px; margin-top: 10px; }
    .c-picks { display: grid; gap: 10px; }
    .c-pick { display: flex; justify-content: space-between; gap: 16px; padding: 14px 16px; border: 1px solid var(--line); border-radius: 12px; }
    .c-pick b { white-space: nowrap; color: var(--accent); }
    .c-faq dt { font-weight: 600; margin-top: 18px; color: var(--text); }
    .c-faq dd { margin: 6px 0 0; color: var(--text-dim); }
    .c-cta { margin-top: 48px; text-align: center; }
    @media (max-width: 640px) { .c-pick { flex-direction: column; gap: 4px; } }
  </style>`;

function comparePage(lang) {
  const c = COMPARE[lang];
  const url = `${SITE}/${c.path}`;
  const urls = { th: `${SITE}/compare.html`, en: `${SITE}/en/compare.html` };
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: c.h1,
        description: c.description,
        inLanguage: lang,
        url,
        datePublished: "2026-12-01",
        dateModified: TODAY,
        author: { "@type": "Person", name: "bom-sudo", url: "https://github.com/bom-sudo" },
        publisher: { "@type": "Person", name: "bom-sudo", url: "https://github.com/bom-sudo" },
        image: `${SITE}/images/og-cover.png`,
        about: { "@id": `${SITE}/#app` },
        mainEntityOfPage: url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "NexaTerm", item: `${SITE}${c.homeHref}` },
          { "@type": "ListItem", position: 2, name: c.nav.compare, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        inLanguage: lang,
        mainEntity: c.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };
  const pre = lang === "en" ? "../" : "";
  return `<!DOCTYPE html>
<html lang="${lang}">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>${esc(c.title)}</title>
  <meta name="description" content="${esc(c.description)}">
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
  <meta name="theme-color" content="#01061a">
  <meta name="color-scheme" content="dark">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="th" href="${urls.th}">
  <link rel="alternate" hreflang="en" href="${urls.en}">
  <link rel="alternate" hreflang="x-default" href="${urls.th}">
  <link rel="icon" type="image/x-icon" href="${pre}nexaterm.ico">
  <link rel="icon" type="image/svg+xml" href="${pre}images/nexaterm-icon.svg">
  <meta property="og:type" content="article">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="NexaTerm">
  <meta property="og:locale" content="${lang === "th" ? "th_TH" : "en_US"}">
  <meta property="og:title" content="${esc(c.title)}">
  <meta property="og:description" content="${esc(c.description)}">
  <meta property="og:image" content="${SITE}/images/og-cover.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(c.title)}">
  <meta name="twitter:description" content="${esc(c.description)}">
  <meta name="twitter:image" content="${SITE}/images/og-cover.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${pre}styles.css">
  ${guideStyle}
  ${COMPARE_STYLE}
  <script type="application/ld+json">
  ${JSON.stringify(ld, null, 2).replace(/\n/g, "\n  ")}
  </script>
</head>

<body>
  <a class="skip" href="#content">${lang === "th" ? "ข้ามไปที่เนื้อหา" : "Skip to content"}</a>
  <header class="nav">
    <div class="wrap nav-inner">
      <a class="brand" href="${c.homeHref}">
        <img src="${pre}images/nexaterm-icon.svg" alt="" width="28" height="28">
        <span>NexaTerm</span>
      </a>
      <ul class="nav-links">
        <li><a href="${c.homeHref}">${c.nav.home}</a></li>
        <li><a href="${c.guideHref}">${c.nav.guide}</a></li>
        <li><a href="/${c.path}" aria-current="page">${c.nav.compare}</a></li>
        <li><a href="${c.homeHref}#faq">${c.nav.faq}</a></li>
      </ul>
      <div class="nav-actions">
        <div class="lang-switch" role="group" aria-label="${c.langLabel}">
          <a class="lang-btn${lang === "th" ? " active" : ""}" href="/compare.html" data-lang="th" hreflang="th" lang="th"${lang === "th" ? ' aria-current="true"' : ""}>TH</a>
          <a class="lang-btn${lang === "en" ? " active" : ""}" href="/en/compare.html" data-lang="en" hreflang="en" lang="en"${lang === "en" ? ' aria-current="true"' : ""}>EN</a>
        </div>
        <a class="btn btn-primary btn-sm" href="${c.ctaHref}">${c.nav.download}</a>
      </div>
    </div>
  </header>

  <div class="wrap c-wrap">
    <main class="g-main" id="content">
      <div class="g-hero">
        <p class="kicker">${c.kicker}</p>
        <h1>${esc(c.h1)}</h1>
        <p>${c.lead}</p>
        <div class="g-meta">${c.meta.map((m) => `<span>${m}</span>`).join("")}</div>
      </div>

      <section id="short">
        <h2>${c.shortTitle}</h2>
        <ul class="c-short">
${c.short.map((s) => `          <li>${s}</li>`).join("\n")}
        </ul>
      </section>

      <section id="table">
        <h2>${c.tableTitle}</h2>
        <div class="table-wrap">
          <table class="c-table">
            <thead>
              <tr>${c.cols.map((x) => `<th scope="col">${x}</th>`).join("")}</tr>
            </thead>
            <tbody>
${c.rows.map(([label, ...cells]) => `              <tr><th scope="row">${label}</th>${cells.join("")}</tr>`).join("\n")}
            </tbody>
          </table>
        </div>
        <p class="c-legend">${c.legend}</p>
        <p class="c-note">${c.note}</p>
      </section>

      <section id="which">
        <h2>${c.pickTitle}</h2>
        <div class="c-picks">
${c.picks.map(([job, tool]) => `          <div class="c-pick"><span>${job}</span><b>${tool}</b></div>`).join("\n")}
        </div>
      </section>

      <section id="limits">
        <h2>${c.limitsTitle}</h2>
        <ul class="c-short">
${c.limits.map((s) => `          <li>${s}</li>`).join("\n")}
        </ul>
      </section>

      <section id="faq">
        <h2>${c.faqTitle}</h2>
        <dl class="c-faq">
${c.faq.map(([q, a]) => `          <dt>${q}</dt>\n          <dd>${a}</dd>`).join("\n")}
        </dl>
      </section>

      <div class="c-cta">
        <a class="btn btn-primary" href="${c.ctaHref}">${c.cta}</a>
      </div>
    </main>
  </div>

  <footer class="footer">
    <div class="wrap footer-bottom">
      <p>${c.footer} ·
        <a href="https://github.com/bom-sudo/NexaTerm" target="_blank" rel="noopener">GitHub</a> ·
        <a href="https://github.com/bom-sudo/NexaTerm/issues" target="_blank" rel="noopener">Issues</a>
      </p>
    </div>
  </footer>
</body>

</html>
`;
}

function notFoundPage() {
  return `<!DOCTYPE html>
<html lang="th">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ไม่พบหน้านี้ / Page not found - NexaTerm</title>
  <meta name="robots" content="noindex">
  <link rel="icon" type="image/svg+xml" href="/images/nexaterm-icon.svg">
  <link rel="stylesheet" href="/styles.css">
  <style>
    .nf { min-height: 100vh; display: grid; place-items: center; text-align: center; padding: 24px; }
    .nf h1 { font-size: 30px; margin: 18px 0 8px; }
    .nf p { color: var(--text-dim); margin-bottom: 24px; }
    .nf .row { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
  </style>
</head>

<body>
  <main class="nf">
    <div>
      <img src="/images/nexaterm-icon.svg" alt="NexaTerm" width="56" height="56">
      <h1>ไม่พบหน้านี้ · Page not found</h1>
      <p>ลิงก์อาจเปลี่ยนไปแล้ว · The link may have changed.</p>
      <div class="row">
        <a class="btn btn-primary" href="/">หน้าแรก</a>
        <a class="btn btn-ghost" href="/en/">English</a>
        <a class="btn btn-ghost" href="/guide.html">คู่มือ / Guide</a>
        <a class="btn btn-ghost" href="/#download">ดาวน์โหลด / Download</a>
      </div>
    </div>
  </main>
</body>

</html>
`;
}

function sitemap() {
  const old = read("sitemap.xml");
  const images = (/<loc>https:\/\/nexaterm\.pages\.dev\/<\/loc>[\s\S]*?((?:\s*<image:image>[\s\S]*?<\/image:image>)+)/.exec(old) || [, ""])[1];
  const pairs = [
    ["/", "/en/", "weekly", "1.0", images],
    ["/guide.html", "/guide-en.html", "monthly", "0.8", ""],
    ["/compare.html", "/en/compare.html", "monthly", "0.8", ""],
  ];
  const alt = (th, en) =>
    [`    <xhtml:link rel="alternate" hreflang="th" href="${SITE}${th}"/>`, `    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${en}"/>`, `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${th}"/>`].join("\n");
  const urls = pairs.flatMap(([th, en, freq, pri, img]) =>
    [th, en].map(
      (u, i) => `  <url>
    <loc>${SITE}${u}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${freq}</changefreq>
    <priority>${i === 0 ? pri : (Number(pri) - 0.1).toFixed(1)}</priority>
${alt(th, en)}${i === 0 && img ? img : ""}
  </url>`,
    ),
  );
  write(
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`,
  );
}

buildHomepages();
sitemap();
write("compare.html", comparePage("th"));
write("en/compare.html", comparePage("en"));
write("404.html", notFoundPage());
