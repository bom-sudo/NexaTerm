//! RDP sessions, opened in the operating system's own Remote Desktop client:
//! Windows `mstsc.exe` (with a generated .rdp file), Linux `xfreerdp`.
//!
//! เปิด Remote Desktop ด้วยโปรแกรมของระบบ รหัสผ่านที่บันทึกไว้ส่งให้ mstsc ผ่าน Windows
//! Credential Manager (TERMSRV/<host>) ไม่เขียนลงไฟล์ .rdp และไม่อยู่ในบรรทัดคำสั่ง

use crate::error::{AppError, AppResult};
use crate::security::{validate_host, validate_port};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase", default)]
pub struct RdpOptions {
    /// Open full screen (otherwise a window of `width` x `height`).
    pub fullscreen: bool,
    /// Window size; 0 = let the client choose.
    pub width: u32,
    pub height: u32,
    pub multimon: bool,
    pub clipboard: bool,
    /// Make this PC's drives available in the remote session.
    pub drives: bool,
    /// Connect to the console / administrative session (`/admin`).
    pub admin: bool,
}

impl Default for RdpOptions {
    fn default() -> Self {
        Self { fullscreen: false, width: 1600, height: 900, multimon: false, clipboard: true, drives: false, admin: false }
    }
}

/// Characters that would break a line of the .rdp file or the user name field.
fn clean(s: &str) -> AppResult<String> {
    let s = s.trim();
    if s.chars().any(|c| c.is_control()) {
        return Err(AppError::Validation("Invalid characters in the RDP settings".into()));
    }
    Ok(s.to_string())
}

/// Contents of the .rdp file for mstsc (pure; unit-tested). No password is ever written here.
pub fn rdp_file(host: &str, port: u16, username: &str, o: &RdpOptions) -> AppResult<String> {
    let host = validate_host(host)?;
    let username = clean(username)?;
    let mut lines = vec![
        if port == 3389 { format!("full address:s:{host}") } else { format!("full address:s:{host}:{port}") },
        format!("screen mode id:i:{}", if o.fullscreen { 2 } else { 1 }),
        format!("use multimon:i:{}", o.multimon as u8),
        format!("redirectclipboard:i:{}", o.clipboard as u8),
        format!("drivestoredirect:s:{}", if o.drives { "*" } else { "" }),
        format!("administrative session:i:{}", o.admin as u8),
        "prompt for credentials:i:0".into(),
        "authentication level:i:2".into(),
        "autoreconnection enabled:i:1".into(),
        "smart sizing:i:1".into(),
        "dynamic resolution:i:1".into(),
    ];
    if !username.is_empty() {
        lines.push(format!("username:s:{username}"));
    }
    if !o.fullscreen && o.width >= 640 && o.height >= 480 {
        lines.push(format!("desktopwidth:i:{}", o.width.min(8192)));
        lines.push(format!("desktopheight:i:{}", o.height.min(8192)));
    }
    Ok(lines.join("\r\n") + "\r\n")
}

/// Arguments for xfreerdp (pure; unit-tested). The password is sent on stdin, never in argv.
pub fn freerdp_args(host: &str, port: u16, username: &str, o: &RdpOptions, with_password: bool) -> AppResult<Vec<String>> {
    let host = validate_host(host)?;
    let username = clean(username)?;
    let mut a = vec![format!("/v:{host}:{port}"), "/cert:tofu".into(), "+auto-reconnect".into()];
    if !username.is_empty() {
        a.push(format!("/u:{username}"));
    }
    if with_password {
        a.push("/from-stdin:force".into());
    }
    if o.fullscreen {
        a.push("/f".into());
    } else if o.width >= 640 && o.height >= 480 {
        a.push(format!("/size:{}x{}", o.width.min(8192), o.height.min(8192)));
        a.push("/dynamic-resolution".into());
    }
    if o.multimon {
        a.push("/multimon".into());
    }
    if o.clipboard {
        a.push("+clipboard".into());
    }
    if o.drives {
        a.push("/drive:home,".to_string() + &dirs::home_dir().unwrap_or_default().display().to_string());
    }
    if o.admin {
        a.push("/admin".into());
    }
    Ok(a)
}

/// Open the session in the system's Remote Desktop client.
pub fn launch(host: &str, port: i64, username: &str, password: Option<&str>, o: &RdpOptions) -> AppResult<()> {
    let port = validate_port(port)?;
    #[cfg(windows)]
    {
        let host = validate_host(host)?;
        if let Some(pw) = password.filter(|p| !p.is_empty()) {
            if !username.trim().is_empty() {
                win::store_termsrv_credential(&host, username.trim(), pw)?;
            }
        }
        let dir = std::env::temp_dir().join("nexaterm-rdp");
        std::fs::create_dir_all(&dir)?;
        let file = dir.join(format!("{}.rdp", host.replace([':', '/', '\\'], "_")));
        std::fs::write(&file, rdp_file(&host, port, username, o)?)?;
        let sysroot = std::env::var("SystemRoot").unwrap_or_else(|_| r"C:\Windows".into());
        std::process::Command::new(format!(r"{sysroot}\System32\mstsc.exe"))
            .arg(&file)
            .spawn()
            .map_err(|e| AppError::Io(format!("Cannot start Remote Desktop (mstsc): {e}")))?;
        Ok(())
    }
    #[cfg(not(windows))]
    {
        use std::io::Write;
        let exe = ["xfreerdp3", "xfreerdp", "wlfreerdp"]
            .into_iter()
            .find(|e| std::env::split_paths(&std::env::var_os("PATH").unwrap_or_default()).any(|d| d.join(e).is_file()))
            .ok_or_else(|| AppError::NotFound("FreeRDP (install the freerdp3-x11 or freerdp2-x11 package)".into()))?;
        let pw = password.filter(|p| !p.is_empty());
        let mut child = std::process::Command::new(exe)
            .args(freerdp_args(host, port, username, o, pw.is_some())?)
            .stdin(std::process::Stdio::piped())
            .spawn()
            .map_err(|e| AppError::Io(format!("Cannot start {exe}: {e}")))?;
        if let (Some(pw), Some(mut stdin)) = (pw, child.stdin.take()) {
            let _ = writeln!(stdin, "{pw}");
        }
        Ok(())
    }
}

#[cfg(windows)]
mod win {
    use crate::error::{AppError, AppResult};
    use windows::core::PWSTR;
    use windows::Win32::Foundation::FILETIME;
    use windows::Win32::Security::Credentials::{CredWriteW, CREDENTIALW, CRED_FLAGS, CRED_PERSIST_SESSION, CRED_TYPE_DOMAIN_PASSWORD};

    fn wide(s: &str) -> Vec<u16> {
        s.encode_utf16().chain(std::iter::once(0)).collect()
    }

    /// The credential mstsc looks up for `host` (what `cmdkey /generic:TERMSRV/host` creates, but
    /// without putting the password on a command line). Kept only for this Windows logon session.
    pub fn store_termsrv_credential(host: &str, user: &str, password: &str) -> AppResult<()> {
        let mut target = wide(&format!("TERMSRV/{host}"));
        let mut username = wide(user);
        let mut blob: Vec<u8> = password.encode_utf16().flat_map(|u| u.to_le_bytes()).collect();
        let cred = CREDENTIALW {
            Flags: CRED_FLAGS(0),
            Type: CRED_TYPE_DOMAIN_PASSWORD,
            TargetName: PWSTR(target.as_mut_ptr()),
            Comment: PWSTR::null(),
            LastWritten: FILETIME::default(),
            CredentialBlobSize: blob.len() as u32,
            CredentialBlob: blob.as_mut_ptr(),
            Persist: CRED_PERSIST_SESSION,
            AttributeCount: 0,
            Attributes: std::ptr::null_mut(),
            TargetAlias: PWSTR::null(),
            UserName: PWSTR(username.as_mut_ptr()),
        };
        let res = unsafe { CredWriteW(&cred, 0) };
        blob.iter_mut().for_each(|b| *b = 0);
        res.map_err(|e| AppError::Credential(format!("Cannot hand the password to Remote Desktop: {}", e.message())))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn rdp_file_contents() {
        let f = rdp_file("192.168.242.15", 3389, r"CORP\astana", &RdpOptions::default()).unwrap();
        assert!(f.contains("full address:s:192.168.242.15\r\n"));
        assert!(f.contains(r"username:s:CORP\astana"));
        assert!(f.contains("redirectclipboard:i:1"));
        assert!(f.contains("desktopwidth:i:1600") && f.contains("screen mode id:i:1"));
        assert!(!f.to_lowercase().contains("password"));
        let full = rdp_file("srv.example.com", 3390, "", &RdpOptions { fullscreen: true, admin: true, drives: true, ..Default::default() }).unwrap();
        assert!(full.contains("full address:s:srv.example.com:3390"));
        assert!(full.contains("screen mode id:i:2") && !full.contains("desktopwidth"));
        assert!(full.contains("administrative session:i:1") && full.contains("drivestoredirect:s:*"));
        assert!(!full.contains("username:s:"));
    }

    #[test]
    fn rejects_injection() {
        assert!(rdp_file("bad host", 3389, "u", &RdpOptions::default()).is_err());
        assert!(rdp_file("ok.example.com", 3389, "user\r\nalternate shell:s:cmd", &RdpOptions::default()).is_err());
        assert!(freerdp_args("-x", 3389, "u", &RdpOptions::default(), false).is_err());
    }

    /// Writes a real TERMSRV credential, checks Windows' own `cmdkey /list` sees it, removes it.
    #[cfg(windows)]
    #[test]
    #[ignore]
    fn termsrv_credential_is_visible_to_windows() {
        use windows::core::PCWSTR;
        use windows::Win32::Security::Credentials::{CredDeleteW, CRED_TYPE_DOMAIN_PASSWORD};
        let host = "nexaterm-selftest.invalid";
        win::store_termsrv_credential(host, r"TESTDOM\tester", "not-a-real-password").unwrap();
        let list = std::process::Command::new("cmdkey").arg("/list").output().unwrap();
        let text = String::from_utf8_lossy(&list.stdout).to_string();
        let target: Vec<u16> = format!("TERMSRV/{host}").encode_utf16().chain(std::iter::once(0)).collect();
        unsafe { CredDeleteW(PCWSTR(target.as_ptr()), CRED_TYPE_DOMAIN_PASSWORD, None) }.unwrap();
        assert!(text.contains(&format!("TERMSRV/{host}")), "cmdkey does not list the credential:\n{text}");
        assert!(text.contains(r"TESTDOM\tester"));
        let after = String::from_utf8_lossy(&std::process::Command::new("cmdkey").arg("/list").output().unwrap().stdout).to_string();
        assert!(!after.contains(host), "test credential was not removed");
    }

    #[test]
    fn freerdp_arguments() {
        let a = freerdp_args("10.0.0.5", 3389, "admin", &RdpOptions::default(), true).unwrap();
        assert!(a.contains(&"/v:10.0.0.5:3389".to_string()));
        assert!(a.contains(&"/u:admin".to_string()) && a.contains(&"/from-stdin:force".to_string()));
        assert!(a.contains(&"+clipboard".to_string()) && a.contains(&"/size:1600x900".to_string()));
        assert!(!a.iter().any(|x| x.starts_with("/p:")), "password never on the command line");
    }
}
