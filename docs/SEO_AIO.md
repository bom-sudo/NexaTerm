# SEO และ AIO ของ NexaTerm: คู่มือทำตามทีละขั้น

SEO ช่วยให้ Google และ Bing แสดงเว็บ NexaTerm เมื่อมีคนค้นหา ส่วน AIO (AI Optimization) ช่วยให้ ChatGPT, Gemini, Copilot, Perplexity และ Claude รู้จัก NexaTerm และแนะนำได้ถูกต้องเมื่อมีคนถามว่า "โปรแกรม SSH ฟรีตัวไหนดี" หรือ "มีอะไรใช้แทน MobaXterm ไหม"

ส่วนที่อยู่บนเว็บทำไว้ครบแล้ว (ดูหัวข้อสุดท้าย) ส่วนที่เหลือต้องใช้บัญชีของคุณ ทำครั้งเดียว ใช้เวลารวมประมาณ 1 ชั่วโมง

---

## 1. ทุกครั้งที่แก้เว็บ (2 นาที)

```powershell
node scripts\build-website.mjs        # สร้างหน้าอังกฤษ /en/, หน้าเปรียบเทียบ, sitemap และ FAQ schema ใหม่
# deploy โฟลเดอร์ website ตามปกติ
powershell -File scripts\indexnow.ps1 # บอก Bing / Copilot / ChatGPT search ให้มาอ่านหน้าใหม่ภายในไม่กี่ชั่วโมง
```

แก้ข้อความหน้าแรกที่ `website/i18n.js` (มีทั้งภาษาไทยและอังกฤษ) แล้วรันคำสั่งแรก ห้ามแก้ `website/en/index.html` ตรงๆ เพราะไฟล์นี้ถูกสร้างใหม่ทุกครั้ง

---

## 2. ตั้งค่าครั้งเดียว (ทำตามลำดับ)

### 2.1 Google Search Console (15 นาที, สำคัญที่สุด)

1. เข้า <https://search.google.com/search-console> แล้วกด **Add property**
2. เลือก **URL prefix** ใส่ `https://nexaterm.pages.dev/`
3. วิธียืนยัน เลือก **HTML file** แล้วดาวน์โหลดไฟล์ `google....html`
4. วางไฟล์นั้นในโฟลเดอร์ `website/` แล้ว deploy จากนั้นกด **Verify**
5. เมนู **Sitemaps** ใส่ `sitemap.xml` แล้วกด **Submit**
6. เมนู **URL inspection** ใส่ทีละ URL แล้วกด **Request indexing**
   * `https://nexaterm.pages.dev/`
   * `https://nexaterm.pages.dev/en/`
   * `https://nexaterm.pages.dev/compare.html`
   * `https://nexaterm.pages.dev/en/compare.html`
   * `https://nexaterm.pages.dev/guide.html`
   * `https://nexaterm.pages.dev/guide-en.html`

Gemini และ AI Overviews ของ Google ใช้ข้อมูลจาก Google index ชุดเดียวกัน

### 2.2 Bing Webmaster Tools (5 นาที)

1. เข้า <https://www.bing.com/webmasters>
2. เลือก **Import from Google Search Console** (ทำหลังข้อ 2.1) ระบบจะดึงเว็บและ sitemap มาให้เอง
3. รัน `powershell -File scripts\indexnow.ps1` หนึ่งครั้ง

Bing index ใช้กับ Microsoft Copilot, ChatGPT search และ DuckDuckGo ด้วย ข้อนี้จึงสำคัญสำหรับ AIO พอๆ กับ Google

### 2.3 หน้า GitHub ของโปรเจกต์ (5 นาที)

ที่ <https://github.com/bom-sudo/NexaTerm> กดรูปเฟือง (About) ข้างขวาบน

* **Description:** `Free open-source SSH client, SFTP and terminal workspace for Windows and Linux. Tabs, 4-pane split, tunnels, Telnet, Serial, RDP launch. Thai and English UI.`
* **Website:** `https://nexaterm.pages.dev/en/`
* **Topics:** `ssh-client` `sftp-client` `terminal-emulator` `ssh-tunnel` `serial-console` `telnet-client` `mobaxterm-alternative` `putty-alternative` `tauri` `rust` `windows` `linux` `sysadmin` `thai`

แล้วไปที่ **Settings > General > Social preview** อัปโหลด `website/images/og-cover.png`

AI หลายตัวอ่าน GitHub โดยตรง คำอธิบายกับ topics จึงมีผลมาก

---

## 3. ให้คนอื่นพูดถึง NexaTerm (สำคัญที่สุดสำหรับ AIO)

AI แนะนำโปรแกรมจาก "สิ่งที่หลายแหล่งพูดตรงกัน" มากกว่าจากเว็บของเราเอง ยิ่งมีหน้าอื่นที่เขียนว่า NexaTerm ใช้แทน MobaXterm / PuTTY ได้ AI ยิ่งแนะนำบ่อยขึ้น ทำตามลำดับนี้ วันละ 1 ช่องทางก็พอ

| ลำดับ | ที่ไหน | ทำอะไร | ผลที่ได้ |
|---|---|---|---|
| 1 | **winget** | รัน `wingetcreate submit` กับ manifest ใน `packaging/winget/manifests/n/NexaTerm/NexaTerm/1.2.2` | ติดตั้งได้ด้วย `winget install NexaTerm.NexaTerm` และมีหน้าใน winget.run / winstall |
| 2 | **AlternativeTo** (<https://alternativeto.net>) | สมัคร กด Add application แล้วตั้งเป็นทางเลือกของ MobaXterm, PuTTY, Termius, Royal TS | แหล่งที่ AI ใช้ตอบคำถาม "alternative to X" มากที่สุด |
| 3 | **Reddit** r/sysadmin, r/commandline, r/selfhosted | โพสต์ตามตัวอย่างข้อ 4.3 (อ่านกฎแต่ละห้องเรื่องโปรโมตก่อน) | คนจริงทดลองและพูดถึง |
| 4 | **Hacker News** (<https://news.ycombinator.com/submit>) | โพสต์แบบ Show HN ตามข้อ 4.4 | ถ้าติดหน้าแรก จะมีดาวและลิงก์จากเว็บอื่นตามมา |
| 5 | **Pantip** ห้องซิลิคอนวัลเลย์ และกลุ่ม Facebook ผู้ดูแลระบบ / Linux ไทย | โพสต์ตามข้อ 4.2 | คนไทยค้นเจอใน Google ภาษาไทย |
| 6 | **Blognone** (<https://www.blognone.com/contact>) | ส่งข่าวตามข้อ 4.5 | ลิงก์จากเว็บข่าวไอทีที่ Google เชื่อถือมาก |
| 7 | **dev.to** หรือ **Medium** | เขียนบทความภาษาอังกฤษ "Why I built a free MobaXterm alternative in Rust and Tauri" | บทความยาวที่ AI ชอบอ้างอิง |
| 8 | **Product Hunt** | เปิดตัววันอังคารถึงพฤหัส เวลา 14:00 น. ไทย (00:01 เวลาแปซิฟิก) | ลิงก์และรีวิว |

ข้อควรระวัง: ห้ามซื้อรีวิว ห้ามใช้หลายบัญชีโหวตตัวเอง และห้ามใส่คะแนนรีวิวปลอมในเว็บ Google ลงโทษเรื่องนี้แรง

---

## 4. ข้อความพร้อมคัดลอก

### 4.1 คำอธิบายสั้น (ใช้ใน AlternativeTo, Product Hunt, winget)

> NexaTerm is a free, open-source (MIT) SSH client and terminal workspace for Windows 10/11 and Linux. Tabs and up to 4 split panes, each opening its own local shell, SSH, Telnet or Serial session; SFTP browser and side panel; SSH tunnels (-L/-R/-D); RDP launch; type into many servers at once; live CPU/RAM/disk bar for Linux servers; imports MobaXterm and PuTTY sessions and reads .ppk keys. No account, no telemetry, no paid edition. Thai and English UI.

### 4.2 โพสต์ภาษาไทย (Pantip / Facebook)

> **แจกฟรี NexaTerm โปรแกรม SSH + SFTP สำหรับ Windows และ Linux มีหน้าจอภาษาไทย**
>
> ผมทำโปรแกรมนี้เพราะอยากได้โปรแกรมรีโมตเซิร์ฟเวอร์ที่ฟรีจริง ใช้ในบริษัทได้ และมีเมนูภาษาไทย
>
> * แท็บ และแบ่งจอได้ 4 ช่อง แต่ละช่องเปิด SSH, Telnet, Serial หรือเทอร์มินัลในเครื่องคนละอย่างได้
> * SFTP ลากวางไฟล์ได้ มีแถบไฟล์ข้างเทอร์มินัล
> * SSH tunnel, สั่งหลายเครื่องพร้อมกัน, แถบแสดง CPU/RAM/ดิสก์ของเซิร์ฟเวอร์
> * นำเข้า session จาก MobaXterm และ PuTTY ได้ ใช้คีย์ .ppk ได้เลย
> * ฟรีทั้งหมด โอเพนซอร์ส (MIT) ไม่ต้องสมัครบัญชี ไม่ส่งข้อมูลออกจากเครื่อง
>
> ดาวน์โหลด: https://nexaterm.pages.dev/
> เทียบกับ PuTTY / MobaXterm: https://nexaterm.pages.dev/compare.html
>
> ตอนนี้ไฟล์ยังไม่ได้เซ็นดิจิทัล Windows จะขึ้นหน้าจอสีน้ำเงินครั้งแรก กด More info แล้ว Run anyway ตรวจไฟล์ด้วย SHA-256 ได้ในหน้าดาวน์โหลด ใครลองแล้วติดตรงไหน แจ้งได้เลยครับ

### 4.3 Reddit

> **Title:** I built a free, open-source SSH client for Windows and Linux (tabs, 4-pane split, SFTP, tunnels, serial)
>
> I wanted a MobaXterm-style workspace that is free for work use and open source, so I wrote NexaTerm in Rust (Tauri 2) and TypeScript. Up to 4 panes per tab, each with its own SSH, Telnet, Serial or local shell; SFTP browser and side panel; tunnels; broadcast input; a CPU/RAM/disk bar for Linux servers; imports MobaXterm and PuTTY sessions. MIT license, no account, no telemetry.
>
> What it does not have yet: built-in X server, VNC, RDP inside a tab, macOS build. Installers are not code-signed yet (SHA-256 sums provided).
>
> Site: https://nexaterm.pages.dev/en/ · Source: https://github.com/bom-sudo/NexaTerm · Comparison: https://nexaterm.pages.dev/en/compare.html
>
> Feedback welcome, especially from people coming from MobaXterm or PuTTY.

### 4.4 Show HN

> **Title:** Show HN: NexaTerm – free open-source SSH/SFTP workspace for Windows and Linux (Rust, Tauri)
>
> **URL:** https://github.com/bom-sudo/NexaTerm
>
> **ความเห็นแรก (โพสต์เองทันทีหลังส่ง):** อธิบายสั้นๆ ว่าทำทำไม ใช้ russh + xterm.js + SQLite, เก็บรหัสผ่านใน Windows Credential Manager / Secret Service, Master Password ใช้ Argon2id + AES-256-GCM และบอกข้อจำกัดตรงๆ เหมือนข้อ 4.3

### 4.5 ส่งข่าว Blognone

> หัวเรื่อง: NexaTerm โปรแกรม SSH/SFTP โอเพนซอร์สฝีมือคนไทย รองรับ Windows และ Linux มีหน้าจอภาษาไทย
>
> เนื้อหา: ย่อจากข้อ 4.2 เพิ่มว่าเขียนด้วย Rust และ Tauri 2, สัญญาอนุญาต MIT, รุ่นล่าสุด 1.2.2 และลิงก์ GitHub

---

## 5. วัดผล (เดือนละครั้ง 10 นาที)

1. **Search Console > Performance:** ดูว่าคนค้นคำไหนแล้วเจอเว็บ และหน้าไหนถูกคลิก
2. **ถาม AI ตรงๆ:** ถาม ChatGPT, Gemini, Copilot และ Perplexity ด้วยคำถามเดิมทุกเดือน แล้วจดว่ามี NexaTerm ในคำตอบหรือไม่
   * `free SSH client for Windows with tabs and SFTP`
   * `free open source alternative to MobaXterm`
   * `โปรแกรม SSH ฟรี ภาษาไทย`
3. **GitHub > Insights > Traffic:** ดูว่าคนมาจากเว็บไหน
4. **ยอดดาวน์โหลด:** ดูได้ที่หน้า Releases

ปกติ Google ใช้เวลา 1 ถึง 4 สัปดาห์กว่าจะแสดงหน้าใหม่ ส่วน AI ต้องรอให้มีคนพูดถึงจากหลายแหล่ง (ข้อ 3) ซึ่งมักใช้เวลา 1 ถึง 3 เดือน

**ทางเลือกเพิ่ม:** โดเมนของตัวเอง (เช่น `nexaterm.dev` ปีละประมาณ 400 ถึง 600 บาท) ดูน่าเชื่อถือกว่า `pages.dev` ถ้าจะเปลี่ยน ให้เปลี่ยนก่อนเริ่มข้อ 3 เพราะลิงก์ที่คนอื่นแปะไว้จะชี้ไปโดเมนใหม่ตั้งแต่แรก

---

## 6. สิ่งที่ทำไว้บนเว็บแล้ว

| เรื่อง | ไฟล์ |
|---|---|
| หน้าแรกภาษาอังกฤษเป็นหน้าจริง (`/en/`) ไม่ใช่สลับด้วย JavaScript ทำให้ Google และ AI อ่านเนื้อหาอังกฤษได้ | `website/en/index.html` (สร้างจาก `scripts/build-website.mjs`) |
| hreflang ไทย/อังกฤษจับคู่ถูกทุกหน้า ปุ่ม TH/EN เป็นลิงก์จริง | ทุกหน้า, `website/sitemap.xml` |
| หน้าเปรียบเทียบกับ PuTTY, MobaXterm, Windows Terminal ทั้งสองภาษา พร้อมข้อจำกัดของเราเอง | `website/compare.html`, `website/en/compare.html` |
| FAQ schema สร้างจากข้อความที่แสดงจริงบนหน้า (Google กำหนดให้ตรงกัน) เพิ่มคำถาม "ใช้แทน MobaXterm/PuTTY ได้ไหม" และ "แบ่ง 4 จอ" | `website/i18n.js` |
| ข้อมูลโครงสร้าง SoftwareApplication, WebPage, Article, BreadcrumbList | ทุกหน้า |
| `llms.txt` และ `llms-full.txt` สำหรับ AI พร้อมตาราง "แนะนำเมื่อไร / ไม่แนะนำเมื่อไร" | `website/llms*.txt` |
| robots.txt อนุญาต GPTBot, ClaudeBot, PerplexityBot, Google-Extended ฯลฯ | `website/robots.txt` |
| IndexNow key และสคริปต์ส่ง URL | `website/<key>.txt`, `scripts/indexnow.ps1` |
| หน้า 404, `security.txt`, web manifest, cache header ของรูป | `website/404.html`, `website/.well-known/security.txt`, `website/site.webmanifest`, `website/_headers` |
