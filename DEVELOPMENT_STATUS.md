# Development Status — NexaTerm 1.2.1 (2026-11-30)

Legend: **Done** = built and tested · **Partial** = implemented and covered by automated tests, not yet tried on real hardware or servers · **Not started** = not implemented

## Release

Published at <https://github.com/bom-sudo/NexaTerm/releases/latest>, built and tested from the tagged
commit by GitHub Actions (`.github/workflows/release.yml`):

| File | Platform |
|---|---|
| `NexaTerm-Setup-x64-web.exe` | Windows 10/11, per-user installer (downloads WebView2 only if missing) |
| `NexaTerm-Setup-x64.exe` | Windows, offline installer with WebView2 |
| `NexaTerm-Portable-x64.zip` | Windows portable |
| `NexaTerm-x64.deb` / `.rpm` / `.AppImage` | Linux x64 |
| `SHA256SUMS.txt` | checksums of all files |

**Code signing: unsigned.** The Release workflow can sign through SignPath Foundation or a local
certificate (`docs/CODE_SIGNING.md`). SignPath Foundation declined the application in November 2026
until the project has more public adoption; Windows shows the SmartScreen screen until the files are signed.
**winget:** manifests for 1.1.1 are ready in `packaging/winget`, not yet submitted.

## Automated tests (CI on every push, Linux and Windows)

| Suite | Count |
|---|---|
| Frontend type check + Vitest | 58 tests |
| Rust unit tests | 80 (+2 network tests run by hand: live update check and installer download/checksum) |
| SSH/SFTP/tunnel/monitor integration (bundled mock SSH server) | 15 |
| Telnet integration (scripted server) | 2 |
| Linux-only: Secret Service keyring round trip, PTY, serial over a pseudo-terminal, monitor probe on a real shell | included above |

## Verified by hand

* Windows 11 (build 26300): web installer in English and Thai (all wizard pages), silent install/uninstall as
  winget runs it, update check against GitHub, SSH to a real Ubuntu 26.04 server with the status-bar
  monitor, split panes and pane close button.
* Real-server SSH checks so far: password login, host-key confirmation, SFTP browsing, server monitor.

**Not tested yet:** Windows 10, a PC without WebView2, the in-app update's final install-and-restart
step (first possible from 1.1.1 to the next release), real serial hardware, a real X server, SSH agent
forwarding against a server, real MobaXterm/PuTTY export files, the Linux packages on a desktop.

## Feature status

| Module | Status |
|---|---|
| Terminal emulator, tabs, split panes (with per-pane close; 2/4-pane layouts where each pane picks its own SSH, local, Telnet, Serial or RDP session), local shells | Done |
| SSH client, host-key verification, session manager | Done |
| SFTP, remote editor, folder transfer, permissions, side panel | Done (follow-folder needs bash/zsh on the server) |
| Tunnels, multi-execution, key manager, network tools, snippets, macros | Done |
| Server resource monitor in the status bar (CPU, RAM, disk, network, uptime; Linux servers) | Done (real Ubuntu server) |
| Check for updates (manual; Windows installs the verified update itself) | Done (check and download/checksum); install step Partial |
| Telnet, Serial | Done (Telnet integration-tested); Serial Partial (no real hardware tested) |
| X11 forwarding, SSH agent forwarding, 2FA, compression, .ppk keys | Done (2FA and compression integration-tested); X11 and agent forwarding Partial |
| Import MobaXterm / PuTTY | Partial (parsers tested with constructed samples) |
| Linux build (deb/rpm/AppImage) | Partial (built and tested in CI, not yet tried on a desktop) |
| Thai installer | Done |
| App UI in Thai | Done (about 650 texts; a test fails when a new text has no Thai translation) |
| RDP sessions (system Remote Desktop client, saved password handed over via Credential Manager) | Partial (credential hand-over tested on Windows; not yet tried against a real RDP server) |
| Master password (Argon2id + AES-256-GCM for saved secrets, lock screen, auto-lock) | Done (unit and integration tests, lock screen run in the app) |
| RDP inside a tab, VNC, embedded X server, IP / port scanner, Wake-on-LAN, built-in TFTP/FTP/HTTP servers, detachable tabs, bundled Unix tools, custom key bindings, macOS build | Not started |

## Known limitations

1. Windows files are unsigned, so SmartScreen shows "Windows protected your PC" (More info, Run anyway).
2. The offline installer needs about 300 MB free in `%TEMP%`.
3. The portable edition needs the WebView2 Runtime already installed (standard on Windows 11 / updated Windows 10).
4. The server monitor needs a Linux server (it reads `/proc`); other systems show "not available".

## Next tasks

1. Submit to winget; grow public adoption and reapply to SignPath Foundation (or buy a certificate).
2. Test on Windows 10 and on a Linux desktop; real serial / X11 / agent-forwarding checks.
3. Real-world checks of 1.2.0: RDP to a Windows server, the in-app update from 1.1.1, Windows 10, a PC without WebView2, real MobaXterm/PuTTY exports.
