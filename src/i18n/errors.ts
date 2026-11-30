// Translate error messages that come from the Rust backend (always English) for display.
// แปลข้อความ error จาก backend เป็นภาษาไทยตอนแสดงผล ข้อความที่ไม่รู้จักจะแสดงเป็นภาษาอังกฤษตามเดิม
//
// The backend serializes AppError as "<Kind prefix>: <detail>" (see src-tauri/src/error.rs), so
// translation works in three steps: exact table, regex patterns, then "known prefix + detail"
// where the detail is translated recursively. Raw messages stay English everywhere else
// (logic such as `e.message.includes("jump host")` must keep working), so only call this
// where the text is shown to the user.
import { currentLang, type Lang } from "./index";

/** Exact messages (whole message, or the detail after a known prefix). */
const EXACT: Record<string, string> = {
  // General / AppError kinds without detail
  "Connection timed out": "การเชื่อมต่อหมดเวลา",
  Cancelled: "ยกเลิกแล้ว",
  "Too many attempts": "ลองหลายครั้งเกินไป",
  "Connection lost": "การเชื่อมต่อขาดหาย",
  "Write failed: connection lost": "ส่งข้อมูลไม่สำเร็จ: การเชื่อมต่อขาดหาย",
  "Connection cancelled": "ยกเลิกการเชื่อมต่อแล้ว",

  // SSH connect / authentication
  "Connection refused (is SSH running on that port?)": "เครื่องปลายทางปฏิเสธการเชื่อมต่อ (มี SSH ทำงานที่พอร์ตนั้นหรือไม่)",
  "connection is closed": "การเชื่อมต่อถูกปิดแล้ว",
  "SSH channel is closed": "ช่องสัญญาณ SSH ถูกปิดแล้ว",
  "SSH connection for this terminal": "การเชื่อมต่อ SSH ของเทอร์มินัลนี้",
  "current passphrase is wrong": "passphrase ปัจจุบันไม่ถูกต้อง",
  "wrong passphrase for private key": "passphrase ของ private key ไม่ถูกต้อง",
  "login cancelled": "ยกเลิกการล็อกอินแล้ว",
  "keyboard-interactive: too many prompts": "keyboard-interactive: ถามข้อมูลหลายครั้งเกินไป",
  "wrong number of answers": "จำนวนคำตอบไม่ถูกต้อง",
  "the server asked for additional information (for example a one-time code) and no prompt is available here; connect from a terminal tab":
    "เซิร์ฟเวอร์ขอข้อมูลเพิ่มเติม (เช่น รหัสใช้ครั้งเดียว (OTP)) แต่ที่นี่กรอกไม่ได้ ให้เชื่อมต่อจากแท็บเทอร์มินัล",
  "OpenSSH Authentication Agent is not running (start the 'ssh-agent' Windows service and add keys with ssh-add)":
    "OpenSSH Authentication Agent ไม่ได้ทำงาน (เปิดบริการ 'ssh-agent' ของ Windows แล้วเพิ่ม key ด้วย ssh-add)",
  "No SSH agent found (SSH_AUTH_SOCK is not set or not reachable); start ssh-agent and add keys with ssh-add":
    "ไม่พบ SSH agent (ไม่ได้ตั้ง SSH_AUTH_SOCK หรือเข้าถึงไม่ได้) ให้เปิด ssh-agent แล้วเพิ่ม key ด้วย ssh-add",
  "SSH agent has no keys loaded (use ssh-add)": "SSH agent ยังไม่มี key (ใช้ ssh-add เพิ่ม)",
  "Invalid public key": "public key ไม่ถูกต้อง",
  "Private key path is empty": "ยังไม่ได้ระบุ path ของ private key",
  "ProxyJump chain is too deep (or circular)": "ProxyJump ซ้อนกันลึกเกินไป (หรือวนกลับมาที่เดิม)",
  "Session is not an SSH session": "session นี้ไม่ใช่ SSH",
  Disconnected: "ตัดการเชื่อมต่อแล้ว",
  "Keepalive timeout": "keepalive หมดเวลา",
  "Inactivity timeout": "ไม่มีการใช้งานจนหมดเวลา",

  // Validation (sessions, hosts)
  "Host must be 1-253 characters": "โฮสต์ต้องยาว 1-253 ตัวอักษร",
  "Host must not start with '-'": "โฮสต์ต้องไม่ขึ้นต้นด้วย '-'",
  "Port must be between 1 and 65535": "พอร์ตต้องอยู่ระหว่าง 1 ถึง 65535",
  "Invalid file name": "ชื่อไฟล์ไม่ถูกต้อง",
  "Invalid remote path": "path บนเซิร์ฟเวอร์ไม่ถูกต้อง",
  "Session name is required": "ต้องระบุชื่อ session",
  "Username is required for SSH": "SSH ต้องระบุชื่อผู้ใช้",
  "Private key path is required for key authentication": "การล็อกอินด้วย key ต้องระบุ path ของ private key",
  "A session cannot use itself as jump host": "session ใช้ตัวเองเป็น jump host ไม่ได้",
  "Group name is required": "ต้องระบุชื่อกลุ่ม",
  "Invalid setting key": "คีย์การตั้งค่าไม่ถูกต้อง",
  "Not a NexaTerm session export file": "ไม่ใช่ไฟล์ส่งออก session ของ NexaTerm",
  "PuTTY registry import is only available on Windows": "นำเข้าจาก registry ของ PuTTY ได้เฉพาะบน Windows",
  "Snippet name and command are required": "ต้องระบุชื่อและคำสั่งของ snippet",
  "Macro name is required": "ต้องระบุชื่อมาโคร",
  "A macro needs 1 to 5000 steps": "มาโครต้องมี 1 ถึง 5000 ขั้นตอน",
  "A single pause cannot exceed 60 seconds": "การหยุดรอแต่ละครั้งต้องไม่เกิน 60 วินาที",
  "Macro text is larger than 256 KB": "ข้อความในมาโครใหญ่เกิน 256 KB",
  record: "ข้อมูล",

  // Backup / database
  "Backup file needs an extension (e.g. .db)": "ไฟล์สำรองต้องมีนามสกุล (เช่น .db)",
  "File is not a NexaTerm database backup": "ไฟล์นี้ไม่ใช่ไฟล์สำรองฐานข้อมูลของ NexaTerm",
  "Invalid backup path": "path ของไฟล์สำรองไม่ถูกต้อง",

  // Credentials
  "Secret is too long": "ข้อมูลลับยาวเกินไป",

  // Keys
  "PEM key is encrypted or malformed; convert it with ssh-keygen -p -f <file>":
    "PEM key ถูกเข้ารหัสหรือรูปแบบผิด ให้แปลงด้วย ssh-keygen -p -f <file>",
  "RSA key size must be 2048-8192 bits": "ขนาด RSA key ต้องอยู่ระหว่าง 2048-8192 บิต",

  // SFTP
  "No open SSH connection; connect the session first": "ยังไม่มีการเชื่อมต่อ SSH ให้เชื่อมต่อ session ก่อน",
  "Download folder does not exist": "ไม่พบโฟลเดอร์ดาวน์โหลด",
  "Local folder does not exist": "ไม่พบโฟลเดอร์ในเครื่อง",
  "Only regular files can be uploaded (folders are not supported yet)": "อัปโหลดได้เฉพาะไฟล์ (ยังไม่รองรับโฟลเดอร์)",
  "SFTP session (reconnect)": "session SFTP (ให้เชื่อมต่อใหม่)",
  "Cannot edit a directory": "แก้ไขโฟลเดอร์ไม่ได้",
  "Directory download is not supported yet; download files individually": "ยังดาวน์โหลดทั้งโฟลเดอร์ไม่ได้ ให้ดาวน์โหลดทีละไฟล์",
  "Enter a user id and/or group id": "กรอก user id และ/หรือ group id",
  "File is larger than 5 MB; download it instead": "ไฟล์ใหญ่เกิน 5 MB ให้ดาวน์โหลดแทน",
  "File is not valid UTF-8 text": "ไฟล์ไม่ใช่ข้อความ UTF-8 ที่ถูกต้อง",
  "Folder is nested too deeply (over 64 levels)": "โฟลเดอร์ซ้อนกันลึกเกินไป (เกิน 64 ชั้น)",
  "Invalid local file": "ไฟล์ในเครื่องไม่ถูกต้อง",
  "Invalid local folder": "โฟลเดอร์ในเครื่องไม่ถูกต้อง",
  "Permission mode must be between 0000 and 7777 (octal)": "สิทธิ์ต้องอยู่ระหว่าง 0000 ถึง 7777 (ฐานแปด)",
  "Refusing to delete the root directory": "ไม่อนุญาตให้ลบโฟลเดอร์ราก (root)",

  // Terminal / serial / telnet
  "Serial settings are missing for this session": "session นี้ยังไม่มีการตั้งค่า serial",
  "Terminal is closed": "เทอร์มินัลถูกปิดแล้ว",
  "Shell executable is required": "ต้องระบุโปรแกรม shell",
  "Invalid terminal size": "ขนาดเทอร์มินัลไม่ถูกต้อง",
  "Serial port is closed": "พอร์ต serial ถูกปิดแล้ว",
  "Serial ports are only supported on Windows": "รองรับพอร์ต serial เฉพาะบน Windows",
  "Serial write failed or timed out": "ส่งข้อมูลไปพอร์ต serial ไม่สำเร็จหรือหมดเวลา",
  "1.5 stop bits can only be used with 5 data bits": "1.5 stop bits ใช้ได้กับ 5 data bits เท่านั้น",
  "2 stop bits cannot be used with 5 data bits (use 1.5)": "2 stop bits ใช้กับ 5 data bits ไม่ได้ (ใช้ 1.5)",
  "Data bits must be 5, 6, 7 or 8": "data bits ต้องเป็น 5, 6, 7 หรือ 8",
  "1.5 stop bits are not supported on Linux; use 1 or 2": "Linux ไม่รองรับ 1.5 stop bits ให้ใช้ 1 หรือ 2",
  "Invalid device path": "path ของอุปกรณ์ไม่ถูกต้อง",
  "Mark/space parity is not supported on this system": "ระบบนี้ไม่รองรับ parity แบบ mark/space",
  "Telnet connection is closed": "การเชื่อมต่อ Telnet ถูกปิดแล้ว",

  // X11
  "X11: bad byte order in setup": "X11: ลำดับไบต์ในการตั้งค่าไม่ถูกต้อง",
  "X11: connection rejected (wrong authentication cookie)": "X11: ปฏิเสธการเชื่อมต่อ (authentication cookie ไม่ถูกต้อง)",
  "X display number must be 0-99": "หมายเลข X display ต้องอยู่ระหว่าง 0-99",

  // Tunnels
  "Stop the tunnel before editing it": "หยุด tunnel ก่อนแก้ไข",
  "Tunnel name is required": "ต้องระบุชื่อ tunnel",
  "Tunnel type must be local, remote or dynamic": "ประเภท tunnel ต้องเป็น local, remote หรือ dynamic",
  "Destination host required": "ต้องระบุโฮสต์ปลายทาง",
  "Destination port required": "ต้องระบุพอร์ตปลายทาง",
  "Tunnel is already running": "tunnel ทำงานอยู่แล้ว",

  // Network tools
  "Unexpected response from ipify": "ipify ตอบกลับมาในรูปแบบที่ไม่คาดไว้",
  "Neither traceroute nor tracepath is installed": "ไม่ได้ติดตั้งทั้ง traceroute และ tracepath",
  "ping is not installed (package iputils-ping)": "ไม่ได้ติดตั้ง ping (แพ็กเกจ iputils-ping)",
  "Enter a valid IPv4 or IPv6 address": "กรอกที่อยู่ IPv4 หรือ IPv6 ที่ถูกต้อง",
  "Name or service not known": "ไม่พบชื่อโฮสต์หรือบริการนี้",
  "timed out (filtered or host down)": "หมดเวลา (ถูกกรองหรือเครื่องปลายทางปิดอยู่)",

  // Updates
  "GitHub is limiting requests right now; try again in a few minutes": "GitHub จำกัดจำนวนคำขออยู่ ลองใหม่อีกครั้งในอีกไม่กี่นาที",
  "SHA256SUMS.txt in the latest release": "SHA256SUMS.txt ในรุ่นล่าสุด",
  "installer in the latest release": "ตัวติดตั้งในรุ่นล่าสุด",
  "published release": "รุ่นที่เผยแพร่",
  "Automatic install is only available for the installed Windows version": "ติดตั้งอัตโนมัติได้เฉพาะเวอร์ชันที่ติดตั้งบน Windows",
  "Installer is unexpectedly large": "ตัวติดตั้งมีขนาดใหญ่ผิดปกติ",
  "Only NexaTerm's GitHub pages can be opened": "เปิดได้เฉพาะหน้า GitHub ของ NexaTerm",
  "The downloaded installer does not match the published SHA-256 checksum; nothing was installed":
    "ตัวติดตั้งที่ดาวน์โหลดมาไม่ตรงกับ SHA-256 checksum ที่เผยแพร่ จึงไม่ได้ติดตั้งอะไร",
  "The release has no checksum for the installer": "รุ่นนี้ไม่มี checksum ของตัวติดตั้ง",
  "Unexpected download location": "ตำแหน่งดาวน์โหลดไม่ถูกต้อง",
  "Unexpected installer path": "path ของตัวติดตั้งไม่ถูกต้อง",
  "You already have the latest version": "ใช้เวอร์ชันล่าสุดอยู่แล้ว",
};

/** OS error codes (Windows and Linux) -> Thai description; the "(os error N)" suffix is kept. */
const OS_ERRORS: Record<string, string> = {
  "2": "ไม่พบไฟล์หรือโฟลเดอร์",
  "3": "ไม่พบ path ที่ระบุ",
  "5": "ไม่มีสิทธิ์เข้าถึง",
  "13": "ไม่มีสิทธิ์เข้าถึง",
  "32": "ไฟล์กำลังถูกใช้งานโดยโปรแกรมอื่น",
  "98": "ที่อยู่นี้ถูกใช้งานอยู่แล้ว",
  "10048": "ที่อยู่นี้ถูกใช้งานอยู่แล้ว",
  "10013": "ระบบไม่อนุญาตให้ใช้ socket นี้",
  "101": "เข้าถึงเครือข่ายไม่ได้",
  "10051": "เข้าถึงเครือข่ายไม่ได้",
  "113": "ไม่มีเส้นทางไปยังโฮสต์",
  "10065": "ไม่มีเส้นทางไปยังโฮสต์",
  "104": "เครื่องปลายทางตัดการเชื่อมต่อ",
  "10054": "เครื่องปลายทางตัดการเชื่อมต่อ",
  "110": "การเชื่อมต่อหมดเวลา",
  "10060": "การเชื่อมต่อหมดเวลา",
  "111": "เครื่องปลายทางปฏิเสธการเชื่อมต่อ",
  "10061": "เครื่องปลายทางปฏิเสธการเชื่อมต่อ",
  "11001": "ไม่พบชื่อโฮสต์นี้",
  "11004": "ไม่พบที่อยู่ของชื่อโฮสต์นี้",
};

/** Known "<Kind>: " prefixes added by AppError's Display (src-tauri/src/error.rs). */
const PREFIXES: [string, string][] = [
  ["Connection failed: ", "เชื่อมต่อไม่สำเร็จ: "],
  ["Authentication failed: ", "ล็อกอินไม่สำเร็จ: "],
  ["Not found: ", "ไม่พบ: "],
  ["SFTP error: ", "SFTP ผิดพลาด: "],
  ["I/O error: ", "ข้อผิดพลาด I/O: "],
  ["Terminal error: ", "เทอร์มินัลผิดพลาด: "],
  ["Database error: ", "ฐานข้อมูลผิดพลาด: "],
  ["Credential store error: ", "ที่เก็บข้อมูลลับผิดพลาด: "],
];

type Rule = [RegExp, (tr: (s: string) => string, ...g: string[]) => string];

const SECRET_KIND: Record<string, string> = { password: "รหัสผ่าน", passphrase: "passphrase" };

/** Messages with variable parts. `tr` translates a nested detail (e.g. an OS error). */
const PATTERNS: Rule[] = [
  [/^failed to lookup address information: (.*)$/, (tr, d) => `ค้นหาที่อยู่ของโฮสต์ไม่สำเร็จ: ${tr(d)}`],

  // SSH / auth
  [/^agent: (.*)$/, (tr, d) => `agent: ${tr(d)}`],
  [/^additional authentication required \((.*)\)$/, (_, m) => `ต้องยืนยันตัวตนเพิ่มเติม (${m})`],
  [/^server rejected (\S+) authentication for '(.*)' \(server allows: (.*)\)$/, (_, m, u, a) => `เซิร์ฟเวอร์ปฏิเสธการล็อกอินแบบ ${m} ของ '${u}' (เซิร์ฟเวอร์รับ: ${a})`],
  [/^jump host '(.*)' needs a saved (\w+) \(edit that session and save it\)$/, (_, h, k) => `jump host '${h}' ต้องมี${SECRET_KIND[k] ?? k}ที่บันทึกไว้ (แก้ไข session นั้นแล้วบันทึก)`],
  [/^Host key for (.+) is not known$/, (_, h) => `ไม่รู้จัก host key ของ ${h}`],
  [/^WARNING: host key for (.+) has CHANGED$/, (_, h) => `คำเตือน: host key ของ ${h} เปลี่ยนไป`],
  [/^Cannot read private key file: (.*)$/, (tr, d) => `อ่านไฟล์ private key ไม่ได้: ${tr(d)}`],
  [/^Invalid or unsupported private key: (.*)$/, (tr, d) => `private key ไม่ถูกต้องหรือไม่รองรับ: ${tr(d)}`],
  [/^Unsupported auth method '?([^']*)'?$/, (_, a) => `ไม่รองรับวิธีล็อกอิน '${a}'`],
  [/^Unsupported protocol '(.*)'$/, (_, p) => `ไม่รองรับโปรโตคอล '${p}'`],
  [/^Protocol '(.*)' cannot be opened here$/, (_, p) => `เปิดโปรโตคอล '${p}' ที่นี่ไม่ได้`],
  [/^Invalid host name: (.*)$/, (_, h) => `ชื่อโฮสต์ไม่ถูกต้อง: ${h}`],

  // Keys
  [/^Cannot read key file: (.*)$/, (tr, d) => `อ่านไฟล์ key ไม่ได้: ${tr(d)}`],
  [/^Malformed or unsupported key file: (.*)$/, (tr, d) => `ไฟล์ key ผิดรูปแบบหรือไม่รองรับ: ${tr(d)}`],
  [/^Malformed key: (.*)$/, (tr, d) => `key ผิดรูปแบบ: ${tr(d)}`],
  [/^Unsupported key type (.*)$/, (_, k) => `ไม่รองรับ key ประเภท ${k}`],
  [/^(.*) already exists; choose another file name$/, (_, f) => `${f} มีอยู่แล้ว ให้เลือกชื่อไฟล์อื่น`],

  // Import / backup / database / credentials
  [/^Invalid export file: (.*)$/, (tr, d) => `ไฟล์ส่งออกไม่ถูกต้อง: ${tr(d)}`],
  [/^Invalid serial settings: (.*)$/, (tr, d) => `การตั้งค่า serial ไม่ถูกต้อง: ${tr(d)}`],
  [/^Database file is unreadable or corrupted: (.*)$/, (tr, d) => `อ่านไฟล์ฐานข้อมูลไม่ได้หรือไฟล์เสียหาย: ${tr(d)}`],
  [/^Database integrity check failed \((.*)\)\. Restore a backup or move the file aside\.$/, (_, d) => `ตรวจสอบความสมบูรณ์ของฐานข้อมูลไม่ผ่าน (${d}) ให้กู้คืนจากไฟล์สำรองหรือย้ายไฟล์ออกไปก่อน`],
  [/^Cred(Read|Write|Delete) failed: (.*)$/, (tr, op, d) => `Cred${op} ไม่สำเร็จ: ${tr(d)}`],

  // SFTP
  [/^SFTP subsystem unavailable: (.*)$/, (tr, d) => `เซิร์ฟเวอร์ไม่มี SFTP subsystem: ${tr(d)}`],
  [/^chown failed \(changing owners usually needs root on the server\): (.*)$/, (tr, d) => `chown ไม่สำเร็จ (การเปลี่ยนเจ้าของมักต้องใช้สิทธิ์ root บนเซิร์ฟเวอร์): ${tr(d)}`],
  [/^upload failed: (.*)$/, (tr, d) => `อัปโหลดไม่สำเร็จ: ${tr(d)}`],
  [/^'(.*)' already exists on the server; nothing was uploaded$/, (_, n) => `'${n}' มีอยู่แล้วบนเซิร์ฟเวอร์ จึงไม่ได้อัปโหลดอะไร`],
  [/^'(.*)' already exists on the server$/, (_, n) => `'${n}' มีอยู่แล้วบนเซิร์ฟเวอร์`],
  [/^'(.*)' already exists locally$/, (_, n) => `'${n}' มีอยู่แล้วในเครื่อง`],
  [/^'(.*)' already exists$/, (_, n) => `'${n}' มีอยู่แล้ว`],
  [/^'(.*)' is not a valid Windows file name; nothing was downloaded$/, (_, n) => `'${n}' ไม่ใช่ชื่อไฟล์ที่ Windows ใช้ได้ จึงไม่ได้ดาวน์โหลดอะไร`],
  [/^'(.*)' is not a valid Windows file name$/, (_, n) => `'${n}' ไม่ใช่ชื่อไฟล์ที่ Windows ใช้ได้`],
  [/^These files already exist locally: (.*)$/, (_, l) => `ไฟล์เหล่านี้มีอยู่แล้วในเครื่อง: ${l}`],

  // Not found details
  [/^session (.+)$/, (_, id) => `session ${id}`],
  [/^terminal (.+)$/, (_, id) => `เทอร์มินัล ${id}`],
  [/^macro (.+)$/, (_, id) => `มาโคร ${id}`],
  [/^tunnel (.+)$/, (_, id) => `tunnel ${id}`],
  [/^serial port (.+) \(is the device connected\?\)$/, (_, p) => `พอร์ต serial ${p} (เสียบอุปกรณ์แล้วหรือยัง)`],
  [/^serial device (.+)$/, (_, p) => `อุปกรณ์ serial ${p}`],
  [/^X server '(.*)' is not installed$/, (_, x) => `ไม่ได้ติดตั้ง X server '${x}'`],

  // Local terminal / serial / telnet
  [/^Cannot create pseudo console: (.*)$/, (tr, d) => `สร้าง pseudo console ไม่ได้: ${tr(d)}`],
  [/^Cannot start the installer: (.*)$/, (tr, d) => `เปิดตัวติดตั้งไม่ได้: ${tr(d)}`],
  [/^Cannot open the browser: (.*)$/, (tr, d) => `เปิดเบราว์เซอร์ไม่ได้: ${tr(d)}`],
  [/^Cannot start '?([^']*?)'?: (.*)$/, (tr, p, d) => `เริ่ม ${p} ไม่ได้: ${tr(d)}`],
  [/^Cannot set timeouts on (.+?): (.*)$/, (tr, p, d) => `ตั้งค่า timeout ของ ${p} ไม่ได้: ${tr(d)}`],
  [/^Cannot open (.+?): (.*)$/, (tr, p, d) => `เปิด ${p} ไม่ได้: ${tr(d)}`],
  [/^Cannot configure (.+?): (.*)$/, (tr, p, d) => `ตั้งค่า ${p} ไม่ได้: ${tr(d)}`],
  [/^Cannot read (.+?): (.*)$/, (tr, p, d) => `อ่าน ${p} ไม่ได้: ${tr(d)}`],
  [/^Cannot connect to (.+): (.*)$/, (tr, h, d) => `เชื่อมต่อ ${h} ไม่ได้: ${tr(d)}`],
  [/^(.+) is in use by another program$/, (_, p) => `${p} กำลังถูกใช้งานโดยโปรแกรมอื่น`],
  [/^(.+) is not a usable serial port: (.*)$/, (tr, p, d) => `${p} ไม่ใช่พอร์ต serial ที่ใช้งานได้: ${tr(d)}`],
  [/^(.+) does not support these settings \(baud\/data\/parity\/stop\): (.*)$/, (tr, p, d) => `${p} ไม่รองรับการตั้งค่านี้ (baud/data/parity/stop): ${tr(d)}`],
  [/^Baud rate must be between (\d+) and (\d+)$/, (_, a, b) => `baud rate ต้องอยู่ระหว่าง ${a} ถึง ${b}`],
  [/^Invalid serial port name '(.*)' \(expected COM1-COM999\)$/, (_, p) => `ชื่อพอร์ต serial '${p}' ไม่ถูกต้อง (ต้องเป็น COM1-COM999)`],
  [/^Invalid serial device '(.*)' \(expected e\.g\. (.*)\)$/, (_, p, e) => `อุปกรณ์ serial '${p}' ไม่ถูกต้อง (ตัวอย่างที่ถูกต้อง: ${e})`],
  [/^Data bits must be 5-8, not (\d+)$/, (_, n) => `data bits ต้องเป็น 5-8 ไม่ใช่ ${n}`],
  [/^Unsupported speed (.+) baud$/, (_, s) => `ไม่รองรับความเร็ว ${s} baud`],
  [/^Permission denied for (.+)\. Add your user to the 'dialout' \(or 'uucp'\) group and log in again\.$/, (_, p) => `ไม่มีสิทธิ์เข้าถึง ${p} ให้เพิ่มผู้ใช้ของคุณเข้ากลุ่ม 'dialout' (หรือ 'uucp') แล้วล็อกอินใหม่`],
  [/^Serial read failed: (.*)$/, (tr, d) => `อ่านข้อมูลจากพอร์ต serial ไม่สำเร็จ: ${tr(d)}`],

  // X11
  [/^Invalid X display '(.*)' \(expected host:number\)$/, (_, d) => `X display '${d}' ไม่ถูกต้อง (ต้องเป็น host:number)`],
  [/^Invalid X display number in '(.*)'$/, (_, d) => `หมายเลข X display ใน '${d}' ไม่ถูกต้อง`],

  // Tunnels
  [/^Server refused remote forward on port (\d+): (.*)$/, (tr, p, d) => `เซิร์ฟเวอร์ปฏิเสธ remote forward ที่พอร์ต ${p}: ${tr(d)}`],
  [/^Local port (\d+) is already in use on (.+)$/, (_, p, a) => `พอร์ต ${p} บน ${a} ถูกใช้งานอยู่แล้ว`],
  [/^Not allowed to listen on (.+) \(reserved or excluded port range\)$/, (_, a) => `ไม่อนุญาตให้รอรับการเชื่อมต่อที่ ${a} (เป็นช่วงพอร์ตที่สงวนหรือถูกยกเว้นไว้)`],
  [/^Cannot listen on (.+?:\d+): (.*)$/, (tr, a, d) => `รอรับการเชื่อมต่อที่ ${a} ไม่ได้: ${tr(d)}`],
  [/^Unknown tunnel type (.*)$/, (_, k) => `ไม่รู้จัก tunnel ประเภท ${k}`],

  // Network tools
  [/^Lookup failed for (.+?): (.*)$/, (tr, h, d) => `ค้นหา DNS ของ ${h} ไม่สำเร็จ: ${tr(d)}`],
  [/^No PTR record: (.*)$/, (tr, d) => `ไม่พบระเบียน PTR: ${tr(d)}`],
  [/^Unknown tool (.*)$/, (_, k) => `ไม่รู้จักเครื่องมือ ${k}`],

  // Updates
  [/^Cannot reach GitHub: (.*)$/, (tr, d) => `ติดต่อ GitHub ไม่ได้: ${tr(d)}`],
  [/^GitHub answered with HTTP (\d+)$/, (_, c) => `GitHub ตอบกลับด้วย HTTP ${c}`],
  [/^Unexpected answer from GitHub: (.*)$/, (tr, d) => `GitHub ตอบกลับมาในรูปแบบที่ไม่คาดไว้: ${tr(d)}`],
  [/^Download interrupted: (.*)$/, (tr, d) => `การดาวน์โหลดถูกขัดจังหวะ: ${tr(d)}`],

  // Last: an OS error sentence ending in "(os error N)"; any "context: " before it is kept.
  [/^(.*: )?([^:]*?)\s*\(os error (\d+)\)$/, (_, ctx, text, code) => `${ctx ?? ""}${OS_ERRORS[code] ?? text} (os error ${code})`],
];

function translateThai(message: string, depth: number): string {
  const msg = message.trim();
  if (!msg || depth > 4) return message;
  const exact = EXACT[msg];
  if (exact) return exact;
  const tr = (s: string) => translateThai(s, depth + 1);
  for (const [prefix, th] of PREFIXES) {
    if (msg.startsWith(prefix)) return th + tr(msg.slice(prefix.length));
  }
  for (const [re, fn] of PATTERNS) {
    const m = re.exec(msg);
    if (m) return fn(tr, ...m.slice(1));
  }
  return message;
}

/** Pure helper (testable): translate a backend error message for `lang`. */
export function translateErrorFor(lang: Lang, message: string): string {
  if (lang !== "th" || !message) return message;
  return translateThai(message, 0);
}

/** Translate a backend error message for the current UI language; unknown messages stay English. */
export function translateError(message: string): string {
  return translateErrorFor(currentLang(), message);
}
