/**
 * NexaTerm Website Bilingual Localization (TH / EN)
 */

const translations = {
  th: {
    page_title: "NexaTerm - โปรแกรม SSH, SFTP และเทอร์มินัลฟรีสำหรับ Windows และ Linux",
    page_desc: "NexaTerm รวมเทอร์มินัล SSH, SFTP, SSH tunnel, Telnet, Serial, RDP และเครื่องมือเครือข่ายไว้ในโปรแกรมเดียว แบ่งจอได้ 4 ช่อง หน้าจอภาษาไทย สำหรับ Windows 10/11 และ Linux ฟรีและโอเพนซอร์ส (MIT) ไม่ต้องสมัครบัญชี ไม่ส่งข้อมูลการใช้งานออกจากเครื่อง",

    // Navigation
    nav_brand: "NexaTerm",
    nav_features: "ความสามารถ",
    nav_gallery: "ภาพหน้าจอ",
    nav_guide: "วิธีใช้งาน",
    nav_privacy: "ความปลอดภัย",
    nav_download: "ดาวน์โหลด",
    nav_faq: "คำถามที่พบบ่อย",
    nav_download_btn: "ดาวน์โหลด",
    nav_menu: "เมนู",

    // Hero
    hero_eyebrow: 'NexaTerm 1.2.2 <span>·</span> ฟรีและโอเพนซอร์ส (MIT) <span>·</span> Windows 10/11 และ Linux',
    hero_title: '<span class="l"><span class="li">หนึ่งพื้นที่ทำงาน</span></span><span class="l"><span class="li grad">ครบทุกการเชื่อมต่อระยะไกล</span></span>',
    hero_lead: "เทอร์มินัล, SSH, SFTP, SSH tunnel และเครื่องมือตรวจสอบเครือข่ายสำหรับผู้ดูแลระบบ รวมอยู่ในโปรแกรมเดียวบน Windows และ Linux ไม่ต้องสมัครบัญชี ไม่มีรุ่นเสียเงิน และไม่ส่งข้อมูลการใช้งานออกจากเครื่อง",
    hero_cta_download: "ดาวน์โหลดสำหรับ Windows",
    hero_cta_guide: "ดูความสามารถทั้งหมด",
    hero_note: "ติดตั้งแบบรายผู้ใช้ ไม่ต้องใช้สิทธิ์ผู้ดูแลระบบ หรือใช้รุ่นพกพาที่ไม่ต้องติดตั้งเลย",
    hero_shot_caption: "PowerShell บนเครื่องและ SSH แสดงคู่กันในแท็บเดียว รูปทั้งหมดในหน้านี้ถ่ายจากโปรแกรมจริง ส่วน SSH และ SFTP เชื่อมต่อกับเซิร์ฟเวอร์ทดสอบที่มาพร้อมซอร์สโค้ด จึงเห็นที่อยู่เป็น 127.0.0.1",

    // Facts
    fact1_title: "ใช้ได้ฟรีทุกฟังก์ชัน",
    fact1_desc: "สัญญาอนุญาต MIT ไม่มีรุ่นเสียเงิน ไม่มีคีย์ลิขสิทธิ์ และไม่จำกัดจำนวน session หรือ tunnel",
    fact2_title: "ไม่เก็บข้อมูลการใช้งาน",
    fact2_desc: "ไม่มี telemetry และไม่เชื่อมต่ออินเทอร์เน็ตเองตอนเปิดโปรแกรม ข้อมูลทุกอย่างอยู่ในเครื่องคุณ",
    fact3_title: "รหัสผ่านอยู่ใน Windows",
    fact3_desc: "เก็บใน Windows Credential Manager ไม่อยู่ในฐานข้อมูลของโปรแกรม ไฟล์ log หรือไฟล์ที่ export ออกไป",
    fact4_title: "ตรวจ host key ทุกครั้ง",
    fact4_desc: "เซิร์ฟเวอร์ใหม่ต้องยืนยัน fingerprint SHA-256 ก่อน ถ้า key เปลี่ยน โปรแกรมจะไม่เชื่อมต่อจนกว่าคุณตัดสินใจ",

    // Features
    feat_kicker: "ความสามารถ",
    feat_heading: "งานที่ผู้ดูแลระบบทำทุกวัน อยู่ในหน้าต่างเดียว",
    feat1_title: "เปิดหลายเทอร์มินัลในแท็บเดียว",
    feat1_desc: "แบ่งหน้าจอได้ 2 หรือ 4 ช่อง แล้วลากเส้นแบ่งเพื่อปรับขนาด ใช้ PowerShell, Command Prompt, Git Bash, WSL และ SSH ร่วมกันได้ในแท็บเดียว โปรแกรมตรวจหา shell ที่ติดตั้งไว้ในเครื่องให้เอง",
    feat1_t1: "รองรับสี 256 สี, truecolor และ Unicode",
    feat1_t2: "ค้นหาข้อความในเทอร์มินัล, export ผลลัพธ์ และบันทึก log ลงไฟล์",
    feat1_t3: "ปรับฟอนต์, เคอร์เซอร์ และชุดสีของเทอร์มินัลได้",

    feat2_title: "จัดการไฟล์บนเซิร์ฟเวอร์ด้วย SFTP",
    feat2_desc: "เปิด SFTP จาก SSH ที่เชื่อมต่ออยู่ได้ทันทีโดยไม่ต้องล็อกอินซ้ำ ลากไฟล์จาก File Explorer มาวางเพื่ออัปโหลด ดูความคืบหน้าและยกเลิกได้ ไฟล์ที่ส่งไม่ครบจะถูกลบทิ้ง ไม่ค้างอยู่บนเซิร์ฟเวอร์",
    feat2_t1: "สร้าง, เปลี่ยนชื่อ, ลบไฟล์และโฟลเดอร์ โดยถามยืนยันก่อนลบหรือเขียนทับ",
    feat2_t2: "แก้ไฟล์ข้อความบนเซิร์ฟเวอร์ในโปรแกรม: บันทึกลงไฟล์ชั่วคราวก่อนแล้วจึงแทนที่ไฟล์เดิม ถ้าบันทึกไม่สำเร็จ ไฟล์เดิมยังอยู่ครบ",
    feat2_t3: "ส่งไฟล์ใหญ่แบบทยอยอ่าน ไม่โหลดทั้งไฟล์เข้าหน่วยความจำ",

    feat3_title: "สั่งงานหลายเซิร์ฟเวอร์พร้อมกัน",
    feat3_desc: "เลือกเทอร์มินัลที่จะรับคำสั่ง แล้วพิมพ์ครั้งเดียว ก่อนส่งจะมีหน้าต่างยืนยันที่แสดงรายชื่อเครื่องปลายทางทั้งหมด ช่องที่ถูกเลือกมีกรอบสีเหลืองให้เห็นชัดตลอดเวลา",
    feat3_t1: 'คำสั่งที่อาจทำความเสียหาย เช่น <code>rm -rf</code>, <code>mkfs</code>, <code>reboot</code> หรือ <code>DROP TABLE</code> จะมีคำเตือนสีแดง',
    feat3_t2: "โหมดพิมพ์พร้อมกัน: ทุกปุ่มที่กดในช่องหนึ่งถูกส่งไปยังช่องอื่นที่เลือกไว้ด้วย",

    feat4_title: "แถบสถานะเซิร์ฟเวอร์แบบสด",
    feat4_desc: "เมื่อเลือกช่อง SSH ที่เชื่อมต่อกับเซิร์ฟเวอร์ Linux อยู่ แถบสถานะด้านล่างจะแสดงการใช้งาน CPU, RAM, พาร์ทิชัน Disk (/), อัตรารับ-ส่งเครือข่าย และ Uptime ให้อัตโนมัติ โดยอ่านจาก /proc ผ่านช่องแยกของการเชื่อมต่อ SSH เดิม",
    feat4_t1: "ไม่พิมพ์คำสั่งลงในเทอร์มินัลของคุณ และไม่แก้ไขไฟล์ใดบนเซิร์ฟเวอร์",
    feat4_t2: "อัปเดตทุก 3 วินาที พร้อมสีแจ้งเตือน (เขียว / เหลือง >75% / แดง >90%) และ hover ดูรายละเอียด core/swap",
    feat4_t3: "เปิด-ปิดได้ในหน้า Settings และทุกช่องที่แบ่งหน้าจอมีปุ่มปิด (x) แยกอิสระ",

    feat5_title: "ตรวจและอัปเดตเวอร์ชันในโปรแกรม",
    feat5_desc: 'คลิกเลขเวอร์ชัน <code>NexaTerm 1.2.2</code> ที่มุมขวาล่าง หรือกด <code>Check for updates</code> ในหน้า Settings เพื่อตรวจรุ่นล่าสุดจาก GitHub',
    feat5_t1: "เช็กเฉพาะตอนกด ไม่เชื่อมต่อเบื้องหลังตอนเปิดโปรแกรม",
    feat5_t2: 'Windows (รุ่นติดตั้ง): โหลดตัวติดตั้ง ตรวจค่าแฮช <code>SHA-256</code> จาก <code>SHA256SUMS.txt</code> แล้วติดตั้งอัปเดตและเปิดโปรแกรมกลับมาให้เองโดยข้อมูล session และรหัสผ่านอยู่ครบ',
    feat5_t3: "รุ่นพกพา (Portable) และ Linux แสดงรุ่นล่าสุดพร้อมปุ่ม Open download page และลิงก์ What's new",

    shot_hero_cap: "PowerShell บนเครื่อง (ซ้าย) และ SSH ไปยังเซิร์ฟเวอร์ (ขวา) ในแท็บเดียว พร้อมรายการ session ที่จัดเป็นโฟลเดอร์",
    shot_feat1_cap: "แบ่งหน้าจอเป็น PowerShell และ SSH พร้อมปุ่มปิดแยกแต่ละช่อง",
    shot_feat2_cap: "หน้าจัดการไฟล์ SFTP และคิวรับส่งไฟล์",
    shot_feat3_cap: "สั่งงาน 3 เซิร์ฟเวอร์พร้อมกัน (MULTI-EXEC)",
    shot_feat4_cap: "แถบสถานะด้านล่างแสดง CPU, RAM, Disk, Network RX/TX และ Uptime ของเซิร์ฟเวอร์",
    shot_feat5_cap: "หน้าต่าง Check for updates เมื่อคลิกเลขเวอร์ชันมุมขวาล่างหรือใน Settings",
    card_hostkey_cap: "หน้าต่างยืนยันตัวตนเซิร์ฟเวอร์ด้วย SHA-256 fingerprint",
    card_tunnels_cap: "หน้าจัดการ SSH tunnel แบบ Local (-L), Remote (-R) และ SOCKS5 (-D)",
    card_keys_cap: "หน้าจัดการ SSH key (Ed25519 / RSA)",
    card_snippets_cap: "ชุดคำสั่งที่บันทึกไว้พร้อมตัวแปรแบบ {{variable}}",
    card_net_cap: "เครื่องมือตรวจสอบเครือข่ายในธีมสว่าง",
    guide_shot_cap: "หน้าต่างยืนยัน host key ตอนเชื่อมต่อเซิร์ฟเวอร์ครั้งแรก",

    card_hostkey_title: "ยืนยันตัวตนเซิร์ฟเวอร์",
    card_hostkey_desc: 'แสดง fingerprint SHA-256 ก่อนเชื่อมต่อเซิร์ฟเวอร์ใหม่ทุกครั้ง ไม่มีตัวเลือก "เชื่อทุกเครื่อง" ให้กดข้าม',
    card_tunnels_title: "SSH tunnel",
    card_tunnels_desc: "ส่งต่อพอร์ตแบบ local (-L), remote (-R) และ SOCKS5 (-D) เริ่ม หยุด หรือเริ่มใหม่ได้ แจ้งเตือนเมื่อพอร์ตถูกใช้อยู่แล้ว",
    card_keys_title: "จัดการ SSH key",
    card_keys_desc: "สร้าง key แบบ Ed25519 หรือ RSA พร้อมรหัสผ่าน นำเข้า key เดิม คัดลอกหรือ export public key และเปลี่ยนรหัสผ่านของ key ได้",
    card_snippets_title: "ชุดคำสั่งที่ใช้บ่อย",
    card_snippets_desc: 'บันทึกคำสั่งแยกหมวด ใส่ตัวแปรแบบ <code>{{service}}</code> ให้โปรแกรมถามค่าตอนใช้ และแสดงคำสั่งเต็มให้ดูก่อนส่งทุกครั้ง',
    card_net_title: "เครื่องมือเครือข่าย",
    card_net_desc: "Ping, Traceroute, DNS, Reverse DNS, ทดสอบพอร์ต TCP และดูข้อมูลการ์ดเครือข่าย ทุกอย่างทำงานเมื่อคุณกดเท่านั้น และยกเลิกกลางคันได้",
    card_other_title: "ความสามารถเพิ่มเติมและรุ่นล่าสุด",
    card_other_t1: "รองรับ Telnet, Serial (COM / /dev/ttyUSB*), X11 forwarding และ 2FA multi-prompt",
    card_other_t2: "ProxyJump, SSH agent forwarding, zlib compression และคีย์ PuTTY (.ppk)",
    card_other_t3: 'SFTP ส่งทั้งโฟลเดอร์, แก้ <code>chmod</code>/<code>chown</code>, แถบ SFTP ข้าง terminal และ Macros',
    card_other_t4: 'นำเข้า session จาก <code>~/.ssh/config</code>, MobaXterm (<code>.mxtsessions</code>) และ PuTTY',
    card_other_t5: "Output highlighting, ยืนยันก่อนวางหลายบรรทัด, ธีมมืด/สว่าง และรองรับ Linux x64",
    card_other_t6: "แถบสถานะแสดง CPU, RAM, ดิสก์ และเน็ตของเซิร์ฟเวอร์ และปุ่มเช็กอัปเดตในโปรแกรม",

    // Guide
    guide_kicker: "วิธีใช้งาน",
    guide_heading: "ใช้งานครั้งแรก",
    guide_step1_title: "ติดตั้ง",
    guide_step1_desc: 'Windows: ดับเบิลคลิก <code>NexaTerm-Setup-x64-web.exe</code> แล้วกด Next จนจบ ไม่ต้องใช้สิทธิ์แอดมิน ถ้าไม่อยากติดตั้ง ให้แตก <code>NexaTerm-Portable-x64.zip</code> แล้วเปิด <code>NexaTerm.exe</code> ส่วน Linux ใช้ไฟล์ .deb, .rpm หรือ AppImage',
    guide_step2_title: "เพิ่มเซิร์ฟเวอร์",
    guide_step2_desc: 'กด <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>N</kbd> ใส่ host ชื่อผู้ใช้ แล้วเลือกว่าจะล็อกอินด้วยรหัสผ่านหรือคีย์ ช่องรหัสผ่านเว้นว่างได้ โปรแกรมจะถามตอนเชื่อมต่อ',
    guide_step3_title: "เชื่อมต่อ",
    guide_step3_desc: 'ดับเบิลคลิก session ครั้งแรกโปรแกรมจะแสดง fingerprint ของเซิร์ฟเวอร์ (รูปด้านข้าง) เทียบกับค่าที่ได้จากผู้ดูแลเครื่อง ถ้าตรงกันค่อยกด "Trust and connect" ครั้งต่อไปจะไม่ถามอีก',
    guide_step4_title: "รับส่งไฟล์",
    guide_step4_desc: 'ระหว่างอยู่ในเทอร์มินัล SSH กดปุ่ม SFTP บนแถบเครื่องมือ ลากไฟล์จากเครื่องมาวางเพื่ออัปโหลด ดับเบิลคลิกไฟล์ข้อความเพื่อแก้แล้วบันทึกกลับ',
    guide_shot_caption: "หน้าต่างยืนยัน host key ตอนเชื่อมต่อเซิร์ฟเวอร์ครั้งแรก",
    guide_more: 'tunnel, สั่งหลายเครื่องพร้อมกัน, Serial, X11 และการตั้งค่าอื่น ๆ อยู่ใน<a href="guide.html">คู่มือฉบับเต็ม</a>',
    guide_update_tip: 'ต้องการตรวจสอบเวอร์ชันใหม่? กดเลข <code>NexaTerm 1.2.2</code> ที่มุมขวาล่างของแถบสถานะ หรือไปที่ <code>Settings → Check for updates</code> (ดูวิธีใน <a href="guide.html#update">คู่มืออัปเดตโปรแกรม</a>)',

    // More screens
    gal_kicker: "หน้าจออื่น ๆ",
    gal_heading: "หน้าจอเสริมและการตั้งค่า",
    gal_dock_title: "แถบ SFTP ข้างเทอร์มินัล",
    gal_dock_desc: "เปิดดูไฟล์คู่กับ SSH และเปลี่ยนโฟลเดอร์ตามคำสั่ง cd",
    gal_dock_cap: "แถบ SFTP ด้านข้างเทอร์มินัล SSH เดินตามโฟลเดอร์ cd ได้",
    gal_hl_title: "ไฮไลต์ผลลัพธ์",
    gal_hl_desc: "เน้นสี error, warning, ok และ IPv4 อัตโนมัติ (ไม่ทำงานใน vim หรือ htop)",
    gal_hl_cap: "ไฮไลต์ข้อความ ERROR, WARN, INFO และที่อยู่ IP ในเทอร์มินัล",
    gal_macros_title: "Macros อัดและเล่นซ้ำ",
    gal_macros_desc: "บันทึกปุ่มที่พิมพ์รวมจังหวะรอ แล้วให้ตรวจคำสั่งเต็มก่อนเล่นซ้ำ",
    gal_macros_cap: "แผง Macros อัดคำสั่งและแสดงตัวอย่างให้ตรวจก่อนเล่นซ้ำ",
    gal_twofa_title: "ล็อกอินสองขั้นตอน (2FA)",
    gal_twofa_desc: "รองรับ SSH keyboard-interactive หลายคำถาม (รหัสผ่านตามด้วยรหัส OTP)",
    gal_twofa_cap: "หน้าต่างล็อกอิน 2FA กรอกรหัสผ่านพร้อมรหัส OTP",
    gal_serial_title: "พอร์ต Serial (COM)",
    gal_serial_desc: "เชื่อมต่อคอนโซลผ่านพอร์ต COM หรือ /dev/ttyUSB* ปรับ baud rate และ flow control ได้",
    gal_serial_cap: "หน้าสร้างการเชื่อมต่อ Serial (COM / /dev/ttyUSB*)",
    gal_rdp_title: "RDP (Remote Desktop)",
    gal_rdp_desc: "กำหนดขนาดจอ แชร์คลิปบอร์ด/ไดรฟ์ แล้วเปิดผ่าน Remote Desktop ของระบบ",
    gal_rdp_cap: "หน้าต่างตั้งค่า RDP เปิดผ่าน Remote Desktop ของระบบ",
    gal_lock_title: "Master Password",
    gal_lock_desc: "เข้ารหัสผ่านที่บันทึกไว้ด้วย Argon2id และ AES-256-GCM พร้อมหน้าจอล็อก",
    gal_lock_cap: "หน้าจอล็อกโปรแกรมด้วย Master Password",
    gal_settings_title: "หน้าตั้งค่าและภาษาไทย",
    gal_settings_desc: "สลับภาษาแอป ไทย/English เลือกฟอนต์พร้อมตัวอย่าง และตั้งค่ามอนิเตอร์",
    gal_settings_cap: "หน้าจอ Settings: เปลี่ยนภาษา ไทย/English, เลือกฟอนต์พร้อมตัวอย่าง และตั้งค่าเทอร์มินัล",
    gal_light_title: "ธีมสว่าง (Light Theme)",
    gal_light_desc: "สลับหน้าตาโปรแกรมระหว่างธีมมืดและสว่างพร้อมชุดสีเทอร์มินัล 4 แบบ",
    gal_light_cap: "พื้นที่ทำงานของ NexaTerm ในธีมสว่าง (Light + Daylight)",

    // Shortcuts
    sc_kicker: "คีย์ลัด",
    sc_heading: "คีย์ลัดที่ใช้บ่อย",
    sc_th_key: "คีย์",
    sc_th_action: "การทำงาน",
    sc_new_session: "สร้าง session ใหม่",
    sc_new_term: "เปิดเทอร์มินัลใหม่",
    sc_close_tab: "ปิดแท็บปัจจุบัน",
    sc_nav_tab: "ไปแท็บถัดไป / ก่อนหน้า",
    sc_search_term: "ค้นหาข้อความในเทอร์มินัล",
    sc_search_session: "ค้นหา session",
    sc_copy_paste: "คัดลอก / วาง",
    sc_when_selected: "(เมื่อเลือกข้อความ)",
    sc_font_size: "ขยาย / ย่อ / คืนขนาดตัวอักษร",
    sc_note: 'ขณะพิมพ์ในเทอร์มินัล <kbd>Ctrl</kbd> + <kbd>W</kbd> และ <kbd>Ctrl</kbd> + <kbd>T</kbd> จะถูกส่งให้ shell (bash ใช้ <kbd>Ctrl</kbd> + <kbd>W</kbd> ลบคำ) ให้ใช้ <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>W</kbd> และ <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd> แทน หรือเปลี่ยนได้ในหน้าตั้งค่า',

    // Privacy & Security
    priv_kicker: "ความปลอดภัย",
    priv_heading: "ข้อมูลของคุณเก็บไว้ที่ไหน",
    priv_th_data: "ข้อมูล",
    priv_th_location: "ที่เก็บ",
    priv_row1_data: "Session, โฟลเดอร์, การตั้งค่า, known hosts",
    priv_row1_loc: 'ฐานข้อมูล SQLite ใน <code>%APPDATA%\\NexaTerm</code> (รุ่นพกพาเก็บใน <code>portable-data\\</code>)',
    priv_row2_data: "รหัสผ่านและรหัสของ key",
    priv_row2_loc: "Windows Credential Manager ของผู้ใช้ Windows คนนั้น",
    priv_row3_data: "Private key",
    priv_row3_loc: "อยู่ในไฟล์ที่คุณเลือกตามเดิม โปรแกรมจำไว้แค่ตำแหน่งไฟล์",
    priv_row4_data: "Log ของโปรแกรม",
    priv_row4_loc: 'โฟลเดอร์ <code>logs\\</code> ข้อความที่เป็นรหัสผ่านจะถูกปิดบังก่อนเขียน',
    priv_note: 'ไฟล์ session ที่ export ออกไปและไฟล์สำรองฐานข้อมูลไม่มีรหัสผ่านอยู่ข้างใน รายละเอียดเพิ่มเติมอยู่ใน <a href="https://github.com/bom-sudo/NexaTerm/blob/main/SECURITY.md" target="_blank" rel="noopener">SECURITY.md</a>',

    // Downloads
    dl_kicker: "ดาวน์โหลด",
    dl_heading: "ดาวน์โหลด NexaTerm 1.2.2",
    dl_sub: "ฟรีทุกฟังก์ชัน ไม่ต้องสมัครบัญชี ใช้ได้กับ Windows 10 / 11 และ Linux (64 บิต)",
    dl_badge_rec: "แนะนำ",
    dl_web_title: "ตัวติดตั้งสำหรับ Windows",
    dl_web_desc: "ดับเบิลคลิกแล้วกด Next ไม่กี่ครั้งก็ใช้ได้ ติดตั้งเฉพาะบัญชีของคุณ ไม่ต้องใช้สิทธิ์แอดมิน ถอนการติดตั้งได้จาก Settings ของ Windows",
    dl_web_btn: "ดาวน์โหลดตัวติดตั้ง",
    dl_badge_port: "ไม่ต้องติดตั้ง",
    dl_port_title: "รุ่นพกพา",
    dl_port_desc: "แตกไฟล์ ZIP แล้วเปิด <code>NexaTerm.exe</code> ได้เลย ใช้จากแฟลชไดรฟ์ได้ ข้อมูลเก็บในโฟลเดอร์ข้างโปรแกรม",
    dl_port_btn: "ดาวน์โหลด ZIP",
    dl_badge_offline: "เครื่องไม่มีเน็ต",
    dl_offline_title: "ตัวติดตั้งแบบออฟไลน์",
    dl_offline_desc: "รวม Microsoft WebView2 ไว้ในไฟล์เดียว ใช้กับเครื่องที่ต่ออินเทอร์เน็ตไม่ได้ ไฟล์ใหญ่ประมาณ 290 MB จึงเก็บไว้บน GitHub",
    dl_offline_btn: "ดาวน์โหลด (290 MB)",
    dl_linux_heading: "Linux",
    dl_deb_desc: "Ubuntu, Debian, Linux Mint, Pop!_OS",
    dl_rpm_desc: "Fedora, RHEL, Rocky, openSUSE",
    dl_appimage_desc: "ดิสโทรอื่น ๆ ไม่ต้องติดตั้ง",
    verify_title: "ถ้า Windows ขึ้นหน้าจอสีน้ำเงิน \"Windows protected your PC\"",
    verify_desc: "กด <strong>More info</strong> แล้วกด <strong>Run anyway</strong> หน้าจอนี้ขึ้นเพราะไฟล์ยังไม่มีลายเซ็นดิจิทัล (ใบรับรองลงนามโค้ดมีค่าใช้จ่าย และโครงการที่ให้ฟรีรับเฉพาะโปรเจกต์ที่มีผู้ใช้มากแล้ว) ไม่ได้แปลว่าไฟล์อันตราย ไฟล์ทุกตัวสร้างจากซอร์สโค้ดบน GitHub และตรวจได้ด้วยค่า SHA-256 ใน <a href=\"downloads/SHA256SUMS.txt\" target=\"_blank\" rel=\"noopener\">SHA256SUMS.txt</a>",
    copy_btn: "คัดลอก",
    copied_btn: "คัดลอกแล้ว",
    dl_doc_install: "วิธีติดตั้งทีละขั้นตอน",
    dl_doc_changes: "มีอะไรใหม่ในรุ่นนี้",
    dl_doc_signing: "นโยบายการลงนามโค้ด",
    dl_doc_all: "ทุกเวอร์ชันบน GitHub",

    // FAQ
    faq_heading: "คำถามที่พบบ่อย",
    faq_q1: "ใช้ฟรีจริงไหม มีเงื่อนไขอะไรบ้าง",
    faq_a1: "ฟรีทุกฟังก์ชัน เผยแพร่ภายใต้สัญญาอนุญาต MIT ใช้งานส่วนตัวหรือในองค์กรได้ แก้ไขและนำไปแจกจ่ายต่อได้ ไม่มีรุ่นเสียเงินและไม่มีระยะทดลองใช้",
    faq_q2: "โปรแกรมส่งข้อมูลอะไรออกไปบ้าง",
    faq_a2: 'ไม่ส่งข้อมูลการใช้งานใดๆ ไม่มี telemetry และไม่ตรวจหาอัปเดตเอง การเชื่อมต่อออกไปข้างนอกเกิดขึ้นเฉพาะเมื่อคุณเชื่อมต่อเซิร์ฟเวอร์ กดปุ่ม "Public IP" ในหน้าเครื่องมือเครือข่าย หรือกดปุ่ม "Check for updates" ด้วยตัวเอง',
    faq_q3: "ต้องใช้สิทธิ์ผู้ดูแลระบบไหม",
    faq_a3: 'ไม่ต้อง ตัวติดตั้งติดตั้งให้เฉพาะผู้ใช้ปัจจุบัน (ค่าเริ่มต้นคือ <code>%LOCALAPPDATA%\\NexaTerm</code>) ส่วนรุ่นพกพาไม่ต้องติดตั้งเลย',
    faq_q4: "WebView2 คืออะไร ต้องติดตั้งเพิ่มไหม",
    faq_a4: "WebView2 เป็นส่วนประกอบของ Microsoft ที่ NexaTerm ใช้แสดงหน้าจอ Windows 11 และ Windows 10 ที่อัปเดตแล้วมีอยู่แล้ว ถ้าเครื่องยังไม่มี ตัวติดตั้งจะติดตั้งให้ ส่วนรุ่นพกพาต้องติดตั้ง WebView2 เองก่อน",
    faq_q5: "ย้ายรุ่นพกพาไปเครื่องอื่น รหัสผ่านไปด้วยไหม",
    faq_a5: 'ไม่ไป เพราะรหัสผ่านเก็บใน Windows Credential Manager ของผู้ใช้แต่ละคน Session, โฟลเดอร์, การตั้งค่าและ known hosts ย้ายไปพร้อมโฟลเดอร์ <code>portable-data\\</code> แต่โปรแกรมจะถามรหัสผ่านใหม่บนเครื่องใหม่',
    faq_q6: "รองรับ Telnet, Serial, X11, RDP หรือ VNC ไหม",
    faq_a6: 'ตั้งแต่รุ่น 1.2 รองรับ <strong>Telnet, Serial (COM / /dev/ttyUSB*), X11 forwarding</strong> (ไปยัง VcXsrv/Xming/X410 หรือ <code>$DISPLAY</code> บน Linux), 2FA, SSH agent forwarding, คีย์ <code>.ppk</code>, SFTP ส่งทั้งโฟลเดอร์ + side panel, นำเข้า MobaXterm/PuTTY, Macros, แถบสถานะแสดง CPU/RAM/Disk ของเซิร์ฟเวอร์ ปุ่ม Check for updates, RDP (เปิดผ่าน Remote Desktop ของระบบ) และ Master Password แล้ว ส่วนที่ยังไม่รองรับคือ VNC และ X server ในตัว ดูรายละเอียดใน <a href="https://github.com/bom-sudo/NexaTerm/blob/main/CHANGELOG.md" target="_blank" rel="noopener">CHANGELOG.md</a>',
    faq_q7: "เกี่ยวข้องกับโปรแกรมเชิงพาณิชย์ตัวอื่นไหม",
    faq_a7: "ไม่เกี่ยวข้อง NexaTerm เป็นโปรเจกต์อิสระที่เขียนขึ้นใหม่ทั้งหมดด้วย Rust และ TypeScript ไม่มีโค้ดหรือไฟล์ภาพจากโปรแกรมอื่น",
    faq_q8: "ใช้แทน MobaXterm หรือ PuTTY ได้ไหม",
    faq_a8: "ใช้แทนได้ในงานหลัก ทั้ง SSH แบบมีแท็บ, SFTP, tunnel, Telnet, Serial และสั่งหลายเครื่องพร้อมกัน นำเข้า session จาก MobaXterm (.mxtsessions) และ PuTTY ได้ และใช้คีย์ .ppk ได้เลย ส่วนที่ยังไม่มีคือ X server ในตัว, RDP ในแท็บ และ VNC ดู<a href=\"compare.html\">ตารางเทียบ NexaTerm กับ PuTTY, MobaXterm และ Windows Terminal</a>",
    faq_q9: "แบ่งจอเป็น 4 ช่องแล้วเปิดคนละเครื่องได้ไหม",
    faq_a9: "ได้ (ตั้งแต่รุ่น 1.2.2) กดปุ่ม การจัดวาง บนแถบเครื่องมือแล้วเลือก 4 ช่อง แต่ละช่องเลือกเปิดได้เองว่าจะเป็นเทอร์มินัลในเครื่อง, SSH, Telnet หรือ Serial ส่วน session RDP จะเปิดในหน้าต่าง Remote Desktop แยก",

    // Tech
    tech_kicker: "สำหรับนักพัฒนา",
    tech_heading: "สร้างด้วยอะไร",
    tech_t1_title: "Tauri 2 และ Rust",
    tech_t1_desc: "งานที่ต้องใช้สิทธิ์ของระบบ เช่น เปิด process, เชื่อมต่อเครือข่าย และอ่านเขียนไฟล์ ทำในฝั่ง Rust ทั้งหมด หน้าจอเรียกใช้ผ่านคำสั่งที่ตรวจสอบข้อมูลแล้วเท่านั้น",
    tech_t2_title: "russh และ russh-sftp",
    tech_t2_desc: "ไลบรารี SSH และ SFTP ที่เขียนด้วย Rust ทั้งหมด ทำงานแบบ async บน Tokio ไม่ต้องพึ่ง OpenSSL",
    tech_t3_title: "ConPTY และ xterm.js",
    tech_t3_desc: "เทอร์มินัลบนเครื่องใช้ Windows ConPTY ผ่าน portable-pty ส่วนการแสดงผลใช้ xterm.js",
    tech_t4_title: "SQLite",
    tech_t4_desc: "ข้อมูลทั้งหมดอยู่ในไฟล์ SQLite ไฟล์เดียว มีระบบ migration สำหรับอัปเกรดรุ่น",
    sponsor_title: "สนับสนุนการพัฒนา NexaTerm",
    sponsor_desc: "NexaTerm เป็นโปรแกรมฟรีและโอเพนซอร์ส 100% หากโปรแกรมนี้ช่วยงานประจำวันของคุณได้ สามารถร่วมสนับสนุนการพัฒนาต่อได้ผ่าน GitHub Sponsors",
    sponsor_btn: "สนับสนุนผ่าน GitHub Sponsors",

    // Footer
    footer_tag: "โปรแกรมฟรีและโอเพนซอร์สภายใต้สัญญาอนุญาต MIT",
    footer_gh: "ซอร์สโค้ดบน GitHub",
    footer_releases: "Releases",
    footer_issues: "แจ้งปัญหา",
    footer_license: "สัญญาอนุญาต MIT",
    footer_sponsor: "สนับสนุนผู้พัฒนา (Donate)",
    footer_compare: "เทียบกับ PuTTY / MobaXterm",
    footer_copy: "© 2026 NexaTerm Project. โปรเจกต์อิสระ ไม่มีความเกี่ยวข้องกับผู้พัฒนาโปรแกรมเชิงพาณิชย์รายใด"
  },

  en: {
    page_title: "NexaTerm - Free Open-Source SSH Client, SFTP and Terminal for Windows and Linux",
    page_desc: "NexaTerm is a free, open-source (MIT) SSH client and terminal workspace for Windows 10/11 and Linux: SFTP file manager, SSH tunnels, Telnet, Serial, RDP launch, 4-pane split view and network tools. No account, no telemetry.",

    // Navigation
    nav_brand: "NexaTerm",
    nav_features: "Features",
    nav_gallery: "Screenshots",
    nav_guide: "User Guide",
    nav_privacy: "Security",
    nav_download: "Download",
    nav_faq: "FAQ",
    nav_download_btn: "Download",
    nav_menu: "Menu",

    // Hero
    hero_eyebrow: 'NexaTerm 1.2.2 <span>·</span> Free &amp; Open Source (MIT) <span>·</span> Windows 10/11 and Linux',
    hero_title: '<span class="l"><span class="li">One Workspace.</span></span><span class="l"><span class="li grad">Every Remote Connection.</span></span>',
    hero_lead: "A tabbed terminal, SSH client, SFTP file manager, SSH tunnels, and network tools for system administrators, in one desktop app for Windows and Linux. No account required, no paid tier, and zero telemetry.",
    hero_cta_download: "Download for Windows",
    hero_cta_guide: "Discover the features",
    hero_note: "Per-user installer, no admin rights needed. Or use the portable edition with zero installation.",
    hero_shot_caption: "Local PowerShell and remote SSH side-by-side in one tab. All screenshots show the real application connected to the local mock sshd test server, which is why hosts read 127.0.0.1.",

    // Facts
    fact1_title: "100% Free All Features",
    fact1_desc: "MIT licensed. No paid tiers, no license keys, and no limits on sessions or tunnels.",
    fact2_title: "Zero Telemetry",
    fact2_desc: "No analytics, no tracking, and no phoning home on startup. Everything stays local on your machine.",
    fact3_title: "Secrets in Windows",
    fact3_desc: "Stored in Windows Credential Manager (DPAPI), never in the SQLite database, logs, or exports.",
    fact4_title: "Strict Host-Key Check",
    fact4_desc: "New servers require SHA-256 fingerprint verification. If a key changes, the connection is blocked until you decide.",

    // Features
    feat_kicker: "Features",
    feat_heading: "Everyday Sysadmin Workflow, in One Window",
    feat1_title: "Split Terminals in a Single Tab",
    feat1_desc: "Split views into 2 panes or a 4-pane grid with draggable dividers. Use PowerShell, CMD, Git Bash, WSL, and SSH side-by-side in one tab. Auto-detects all installed local shells.",
    feat1_t1: "Supports 256-color, truecolor, and Unicode 11",
    feat1_t2: "Search terminal buffer, export output, and file session logging",
    feat1_t3: "Customizable fonts, cursors, and 4 color themes",

    feat2_title: "Manage Remote Files via SFTP",
    feat2_desc: "Open SFTP from an active SSH session instantly without re-authenticating. Drag and drop files from Windows Explorer to upload. View progress and cancel queue. Partial transfers are safely cleaned up.",
    feat2_t1: "Create, rename, delete files & folders with confirmation prompts",
    feat2_t2: "In-app remote text editor with atomic safe save: saves to a temp file first so original files are never corrupted",
    feat2_t3: "Streaming large file transfers without loading entire files into RAM",

    feat3_title: "Multi-Execution Across Servers",
    feat3_desc: "Select target terminals and type once. A confirmation dialog reviews all target hosts before execution. Selected panes are highlighted with a prominent amber border.",
    feat3_t1: 'Destructive commands such as <code>rm -rf</code>, <code>mkfs</code>, <code>reboot</code> or <code>DROP TABLE</code> trigger red warnings',
    feat3_t2: "Keystroke mirroring: every key typed in one pane is mirrored live to selected panes",

    feat4_title: "Server stats in the status bar",
    feat4_desc: "Whenever an active pane is connected to a Linux SSH server, the status bar displays CPU load, RAM usage, root disk (/), network RX/TX throughput, and uptime by reading /proc over the existing SSH session.",
    feat4_t1: "Never types anything into your shell and never modifies files on the server",
    feat4_t2: "Refreshes every 3 seconds with color thresholds (green / amber >75% / red >90%) and hover tooltips for cores and swap",
    feat4_t3: "Toggleable in Settings; every split pane also has its own close (x) button",

    feat5_title: "Check for updates in the app",
    feat5_desc: 'Click <code>NexaTerm 1.2.2</code> in the bottom-right corner or <code>Check for updates</code> in Settings to check GitHub Releases.',
    feat5_t1: "Checks only when clicked; nothing connects in the background on startup",
    feat5_t2: 'Windows Installer builds download the new installer, verify its <code>SHA-256</code> hash against <code>SHA256SUMS.txt</code>, and update & relaunch while keeping all sessions and credentials intact',
    feat5_t3: "Portable and Linux builds show the latest release version with quick links to Open download page and What's new",

    shot_hero_cap: "Local PowerShell and remote SSH side-by-side in one tab. Screenshots captured from the real app against the bundled mock SSH test server (127.0.0.1).",
    shot_feat1_cap: "Side-by-side PowerShell and SSH split panes with per-pane close buttons",
    shot_feat2_cap: "SFTP file browser and transfer queue",
    shot_feat3_cap: "Broadcast commands across 3 SSH servers in Multi-Execution mode",
    shot_feat4_cap: "Status bar displaying live server CPU, RAM, Disk, Network RX/TX and Uptime",
    shot_feat5_cap: "Check for updates dialog opened from the status bar version button or Settings",
    card_hostkey_cap: "SSH server SHA-256 host key verification dialog",
    card_tunnels_cap: "SSH tunnels manager for Local (-L), Remote (-R), and SOCKS5 (-D) forwards",
    card_keys_cap: "SSH key manager (Ed25519 / RSA)",
    card_snippets_cap: "Saved command snippets with interactive variables",
    card_net_cap: "Network diagnostic toolbox in light theme",
    guide_shot_cap: "First-connection SHA-256 host key verification dialog",

    card_hostkey_title: "Host Key Verification",
    card_hostkey_desc: 'Displays the SHA-256 fingerprint before connecting to any new server. No dangerous "Trust all" bypass button.',
    card_tunnels_title: "SSH Tunnels",
    card_tunnels_desc: "Local (-L), remote (-R), and dynamic SOCKS5 (-D) forwarding with live port-conflict detection and status.",
    card_keys_title: "SSH Key Manager",
    card_keys_desc: "Generate Ed25519 or RSA keys with passphrases, import existing keys, copy public keys, and change passphrases.",
    card_snippets_title: "Command Snippets",
    card_snippets_desc: 'Save categorized snippets with <code>{{service}}</code> variables that prompt at runtime, previewed before execution.',
    card_net_title: "Network Tools",
    card_net_desc: "Ping, traceroute, DNS, reverse DNS, TCP port testing, and local interfaces. Runs on request only and fully cancellable.",
    card_other_title: "More & Latest Capabilities",
    card_other_t1: "Telnet, Serial (COM / /dev/ttyUSB*), X11 forwarding, and multi-prompt 2FA",
    card_other_t2: "ProxyJump, SSH agent forwarding, zlib compression, and PuTTY .ppk keys",
    card_other_t3: 'SFTP folder transfer, <code>chmod</code>/<code>chown</code> UI, SFTP side panel, and Macros',
    card_other_t4: 'Import from <code>~/.ssh/config</code>, MobaXterm (<code>.mxtsessions</code>), and PuTTY',
    card_other_t5: "Output highlighting, multi-line paste confirmation, dark/light themes, Linux x64",
    card_other_t6: "Server CPU, RAM, disk and network in the status bar, plus in-app Check for updates",

    // Guide
    guide_kicker: "How to use it",
    guide_heading: "First steps",
    guide_step1_title: "Install",
    guide_step1_desc: 'Windows: double-click <code>NexaTerm-Setup-x64-web.exe</code> and press Next until it finishes; no admin rights needed. To skip installing, extract <code>NexaTerm-Portable-x64.zip</code> and open <code>NexaTerm.exe</code>. On Linux, use the .deb, .rpm or AppImage.',
    guide_step2_title: "Add a server",
    guide_step2_desc: 'Press <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>N</kbd>, enter the host and user name, and choose password or key login. You can leave the password empty and type it when you connect.',
    guide_step3_title: "Connect",
    guide_step3_desc: 'Double-click the session. The first time, NexaTerm shows the server\'s fingerprint (pictured). Compare it with the value from the server\'s admin and click "Trust and connect" only if they match. It will not ask again.',
    guide_step4_title: "Move files",
    guide_step4_desc: 'From an SSH terminal, click SFTP on the toolbar. Drag files in to upload; double-click a text file to edit it and save it back.',
    guide_shot_caption: "The host key check on the first connection to a server",
    guide_more: 'Tunnels, running a command on many servers, serial ports, X11 and every setting are covered in the <a href="guide-en.html">full guide</a>.',
    guide_update_tip: 'Want to check for newer releases? Click <code>NexaTerm 1.2.2</code> at the bottom-right corner of the status bar or open <code>Settings → Check for updates</code> (<a href="guide-en.html#update">update guide</a>).',

    // More screens
    gal_kicker: "More screens",
    gal_heading: "Other views and dialogs",
    gal_dock_title: "SFTP side panel",
    gal_dock_desc: "Browse server files beside your SSH terminal and follow cd folders.",
    gal_dock_cap: "SFTP side panel beside an active SSH terminal",
    gal_hl_title: "Output highlighting",
    gal_hl_desc: "Colours error, warning, ok and IPv4 addresses automatically (skipped in vim and htop).",
    gal_hl_cap: "Output highlighting for ERROR, WARN, INFO and IPv4 addresses",
    gal_macros_title: "Macros",
    gal_macros_desc: "Record keystrokes with pauses and inspect the steps before replaying.",
    gal_macros_cap: "Macros panel showing recording controls and saved macros",
    gal_twofa_title: "Two-factor login (2FA)",
    gal_twofa_desc: "Multi-prompt keyboard-interactive login for passwords and one-time codes.",
    gal_twofa_cap: "Two-factor verification prompt during SSH login",
    gal_serial_title: "Serial (COM)",
    gal_serial_desc: "Connect over COM or /dev/ttyUSB* with baud rate and flow control settings.",
    gal_serial_cap: "Serial (COM) session settings dialog",
    gal_rdp_title: "RDP (Remote Desktop)",
    gal_rdp_desc: "Choose screen size, clipboard and drive sharing, then open in the system client.",
    gal_rdp_cap: "RDP session settings opened via Windows Remote Desktop or FreeRDP",
    gal_lock_title: "Master password",
    gal_lock_desc: "Encrypts saved passwords with Argon2id and AES-256-GCM behind a lock screen.",
    gal_lock_cap: "Master password lock screen",
    gal_settings_title: "Settings & Thai UI",
    gal_settings_desc: "Switch between Thai and English, preview installed fonts, and toggle the monitor.",
    gal_settings_cap: "Settings screen with language selector and font preview",
    gal_light_title: "Light theme",
    gal_light_desc: "Switch between dark and light window themes with four terminal colour schemes.",
    gal_light_cap: "NexaTerm workspace in the light theme",

    // Shortcuts
    sc_kicker: "Shortcuts",
    sc_heading: "Essential Keyboard Shortcuts",
    sc_th_key: "Key",
    sc_th_action: "Action",
    sc_new_session: "New session dialog",
    sc_new_term: "New terminal tab",
    sc_close_tab: "Close active tab",
    sc_nav_tab: "Next / previous tab",
    sc_search_term: "Search in terminal buffer",
    sc_search_session: "Search saved sessions",
    sc_copy_paste: "Copy / paste clipboard",
    sc_when_selected: "(with text selected)",
    sc_font_size: "Zoom in / out / reset font size",
    sc_note: 'While typing in a terminal, <kbd>Ctrl</kbd> + <kbd>W</kbd> and <kbd>Ctrl</kbd> + <kbd>T</kbd> go to the shell by default (bash uses <kbd>Ctrl</kbd> + <kbd>W</kbd> to delete a word). Use <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>W</kbd> and <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>T</kbd> instead, or configure in Settings.',

    // Privacy & Security
    priv_kicker: "Security",
    priv_heading: "Where Your Data Lives",
    priv_th_data: "Data",
    priv_th_location: "Storage Location",
    priv_row1_data: "Sessions, folders, settings, known hosts",
    priv_row1_loc: 'SQLite database in <code>%APPDATA%\\NexaTerm</code> (portable edition uses <code>portable-data\\</code>)',
    priv_row2_data: "Passwords and key passphrases",
    priv_row2_loc: "Windows Credential Manager (DPAPI) of the logged-in user",
    priv_row3_data: "Private keys",
    priv_row3_loc: "Stored in original user files; NexaTerm only saves the path",
    priv_row4_data: "Application logs",
    priv_row4_loc: 'Folder <code>logs\\</code>; secrets and passwords are redacted before writing',
    priv_note: 'Exported session files and database backups contain zero passwords. Details in <a href="https://github.com/bom-sudo/NexaTerm/blob/main/SECURITY.md" target="_blank" rel="noopener">SECURITY.md</a>',

    // Downloads
    dl_kicker: "Download",
    dl_heading: "Download NexaTerm 1.2.2",
    dl_sub: "Every feature free, no account. For Windows 10 / 11 and Linux (64-bit).",
    dl_badge_rec: "Recommended",
    dl_web_title: "Windows installer",
    dl_web_desc: "Double-click and press Next a few times. Installs for your account only, no admin rights. Uninstall from Windows Settings like any other app.",
    dl_web_btn: "Download installer",
    dl_badge_port: "No installation",
    dl_port_title: "Portable",
    dl_port_desc: "Extract the ZIP and open <code>NexaTerm.exe</code>. Runs from a USB drive; data stays in a folder next to the program.",
    dl_port_btn: "Download ZIP",
    dl_badge_offline: "No internet",
    dl_offline_title: "Offline installer",
    dl_offline_desc: "Bundles Microsoft WebView2 in one file for computers that cannot go online. About 290 MB, so it is hosted on GitHub.",
    dl_offline_btn: "Download (290 MB)",
    dl_linux_heading: "Linux",
    dl_deb_desc: "Ubuntu, Debian, Linux Mint, Pop!_OS",
    dl_rpm_desc: "Fedora, RHEL, Rocky, openSUSE",
    dl_appimage_desc: "Any other distribution, no installation",
    verify_title: "If Windows shows a blue \"Windows protected your PC\" screen",
    verify_desc: "Click <strong>More info</strong>, then <strong>Run anyway</strong>. Windows shows this because the files are not code-signed yet (certificates cost money, and the free program for open-source projects accepts only projects that already have many users); it does not mean the file is harmful. Every file is built from the source on GitHub and can be checked against <a href=\"downloads/SHA256SUMS.txt\" target=\"_blank\" rel=\"noopener\">SHA256SUMS.txt</a>.",
    copy_btn: "Copy",
    copied_btn: "Copied!",
    dl_doc_install: "Step-by-step install guide",
    dl_doc_changes: "What's new in this version",
    dl_doc_signing: "Code signing policy",
    dl_doc_all: "All versions on GitHub",

    // FAQ
    faq_heading: "Frequently Asked Questions",
    faq_q1: "Is NexaTerm really 100% free?",
    faq_a1: "Yes, every feature is free and open source under the MIT License. Use it personally or in organizations, modify it, and distribute it. No paid tiers, no trial periods.",
    faq_q2: "What data does NexaTerm send out?",
    faq_a2: 'Zero data. No telemetry, no usage tracking, and no automated update checks. Network connections only happen when you connect to a server, click "Public IP" in Network Tools, or click "Check for updates" yourself.',
    faq_q3: "Do I need administrator rights?",
    faq_a3: 'No. The setup installer installs per-user (defaulting to <code>%LOCALAPPDATA%\\NexaTerm</code>), and the portable edition requires no installation at all.',
    faq_q4: "What is WebView2? Do I need to install it?",
    faq_a4: "WebView2 is Microsoft's embedded browser component used for the UI. Windows 11 and up-to-date Windows 10 include it out of the box. The offline installer bundles it.",
    faq_q5: "If I move the portable edition to another PC, do passwords follow?",
    faq_a5: 'No, because passwords are saved in the Windows Credential Manager of each individual user. Sessions, folders, and settings migrate with <code>portable-data\\</code>, but you will be prompted for passwords on the new PC.',
    faq_q6: "Does it support Telnet, Serial, X11, RDP, or VNC?",
    faq_a6: 'Since version 1.2 NexaTerm supports <strong>Telnet, Serial (COM / /dev/ttyUSB*), X11 forwarding</strong> (via VcXsrv/Xming/X410 or Linux <code>$DISPLAY</code>), multi-prompt 2FA, SSH agent forwarding, <code>.ppk</code> keys, SFTP folder transfer + side panel, MobaXterm/PuTTY import, Macros, a status-bar monitor showing server CPU, RAM and disk, in-app Check for updates, RDP (opened in the Remote Desktop client of the system) and a master password. Not supported yet: VNC and a built-in X server. See <a href="https://github.com/bom-sudo/NexaTerm/blob/main/CHANGELOG.md" target="_blank" rel="noopener">CHANGELOG.md</a>',
    faq_q7: "Is it affiliated with commercial tools?",
    faq_a7: "No. NexaTerm is an independent clean-room project written from scratch with Rust and TypeScript. It contains zero code or assets from other commercial software.",
    faq_q8: "Can NexaTerm replace MobaXterm or PuTTY?",
    faq_a8: "For the main jobs, yes: tabbed SSH, SFTP, tunnels, Telnet, Serial and typing into many servers at once. It imports sessions from MobaXterm (.mxtsessions) and PuTTY and uses .ppk keys directly. It does not have a built-in X server, RDP in a tab or VNC yet. See the <a href=\"compare.html\">comparison with PuTTY, MobaXterm and Windows Terminal</a>.",
    faq_q9: "Can I split the window into 4 panes with a different server in each?",
    faq_a9: "Yes (since 1.2.2). Click Layout on the toolbar and choose the 4-pane grid. Each pane lets you pick what to open: a local terminal, SSH, Telnet or Serial. RDP sessions open in their own Remote Desktop window.",

    // Tech
    tech_kicker: "For Developers",
    tech_heading: "Built With Modern Technologies",
    tech_t1_title: "Tauri 2 & Rust",
    tech_t1_desc: "Privileged operations (processes, network sockets, file I/O) are owned exclusively by Rust. UI calls validated IPC commands only.",
    tech_t2_title: "russh & russh-sftp",
    tech_t2_desc: "Pure Rust async SSH and SFTP library running on Tokio. Fast, secure, and free of OpenSSL C-bindings.",
    tech_t3_title: "ConPTY & xterm.js",
    tech_t3_desc: "Local terminals utilize Windows ConPTY via portable-pty, rendered at high performance with xterm.js.",
    tech_t4_title: "SQLite",
    tech_t4_desc: "All session and configuration data resides in a single local SQLite file with migration versioning.",
    sponsor_title: "Support NexaTerm Development",
    sponsor_desc: "NexaTerm is 100% free and open source. If it saves you time in your daily workflow, consider supporting future development on GitHub Sponsors.",
    sponsor_btn: "Sponsor on GitHub",

    // Footer
    footer_tag: "Free and open-source software under the MIT License",
    footer_gh: "Source code on GitHub",
    footer_releases: "Releases",
    footer_issues: "Report Issue",
    footer_license: "MIT License",
    footer_sponsor: "Donate / Sponsor",
    footer_compare: "Compare with PuTTY / MobaXterm",
    footer_copy: "© 2026 NexaTerm Project. An independent clean-room project with no affiliation to commercial vendors."
  }
};

/**
 * Switch language function
 * @param {'th'|'en'} lang
 */
function setLanguage(lang) {
  if (!translations[lang]) return;

  const t = translations[lang];

  // Update HTML lang attribute
  document.documentElement.lang = lang;

  // Update title & description
  if (t.page_title) document.title = t.page_title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && t.page_desc) metaDesc.setAttribute('content', t.page_desc);

  // Update elements with data-i18n
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (t[key] !== undefined) {
      el.textContent = t[key];
    }
  });

  // Update elements with data-i18n-html
  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const key = el.getAttribute('data-i18n-html');
    if (t[key] !== undefined) {
      el.innerHTML = t[key];
    }
  });

  // Accessible names (e.g. the mobile menu button)
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria');
    if (t[key] !== undefined) el.setAttribute('aria-label', t[key]);
  });

  // Links with a page per language (e.g. the Thai and English user guides)
  document.querySelectorAll('[data-href-en]').forEach((el) => {
    if (!el.dataset.hrefTh) el.dataset.hrefTh = el.getAttribute('href');
    el.setAttribute('href', lang === 'en' ? el.dataset.hrefEn : el.dataset.hrefTh);
  });

  // Update active state on language buttons
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    const btnLang = btn.getAttribute('data-lang');
    const isActive = btnLang === lang;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  // Save to localStorage
  try {
    localStorage.setItem('nexaterm_lang', lang);
  } catch (e) {
    // ignore
  }
}

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  // Pages built per language (/ and /en/) already contain their text, so search engines and
  // AI crawlers index real Thai and English pages. The TH/EN buttons there are plain links.
  if (document.documentElement.hasAttribute('data-static-lang')) {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        try { localStorage.setItem('nexaterm_lang', btn.getAttribute('data-lang')); } catch (e) { }
      });
    });
    return;
  }

  // Determine preferred language: localStorage -> browser language -> default 'th'
  let savedLang = null;
  try {
    savedLang = localStorage.getItem('nexaterm_lang');
  } catch (e) { }

  if (!savedLang) {
    const browserLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    savedLang = browserLang.startsWith('th') ? 'th' : 'en';
  }

  // Bind clicks to language switch buttons
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetLang = btn.getAttribute('data-lang');
      setLanguage(targetLang);
    });
  });

  // Apply language
  setLanguage(savedLang);
});
