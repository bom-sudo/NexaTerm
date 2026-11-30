<p align="center">
  <img src="public/nexaterm-wordmark-dark.svg#gh-dark-mode-only" alt="NexaTerm - Remote Administration Workstation" width="560">
  <img src="public/nexaterm-wordmark-light.svg#gh-light-mode-only" alt="NexaTerm - Remote Administration Workstation" width="560">
</p>

<p align="center"><strong>One Workspace. Every Remote Connection.</strong></p>

<p align="center">
  <a href="https://nexaterm.pages.dev/"><b>Website</b></a> &nbsp;|&nbsp;
  <a href="https://github.com/bom-sudo/NexaTerm/releases/latest"><b>Download</b></a> &nbsp;|&nbsp;
  <a href="docs/USER_GUIDE.md">User guide</a> &nbsp;|&nbsp;
  <a href="docs/INSTALL.md">Installation</a> &nbsp;|&nbsp;
  <a href="docs/DEVELOPER.md">Build from source</a> &nbsp;|&nbsp;
  <a href="SECURITY.md">Security</a> &nbsp;|&nbsp;
  <a href="https://github.com/sponsors/bom-sudo">Sponsor</a>
</p>

<p align="center">
  <a href="https://github.com/bom-sudo/NexaTerm/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/bom-sudo/NexaTerm/actions/workflows/ci.yml/badge.svg"></a>
  <img alt="Platform: Windows 10/11 x64, Linux x64" src="https://img.shields.io/badge/platform-Windows%2010%20%7C%2011%20%7C%20Linux%20x64-0b1930">
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-35bdf2">
  <img alt="Version 1.2.1" src="https://img.shields.io/badge/version-1.2.1-477bff">
  <img alt="Built with Tauri 2 and Rust" src="https://img.shields.io/badge/built%20with-Tauri%202%20%2B%20Rust-142a49">
</p>

NexaTerm is a free, open-source (MIT) remote administration workstation for Windows 10/11 and Linux:
a tabbed terminal with split panes, an SSH client with real host-key verification, an SFTP file
manager, SSH tunnels, multi-execution, an SSH key manager, command snippets and network diagnostics,
in one offline-first desktop app. No account, no telemetry, no paid tier, no usage limits.

![NexaTerm workspace: local PowerShell and an SSH session side by side, with saved sessions organised in folders](docs/images/workspace.png)

## Screenshots

All screenshots show the real application. SSH and SFTP views are connected to the small test
server that ships with the source (`cargo run --example mock_sshd`), which is why hosts read `127.0.0.1`.

<table>
  <tr>
    <td width="50%"><img src="docs/images/sftp.png" alt="SFTP file browser"><br><b>SFTP file manager</b><br>Browse, upload by drag and drop, download, rename, delete and edit remote files, with a transfer queue.</td>
    <td width="50%"><img src="docs/images/multiexec.png" alt="Multi-execution across three SSH sessions"><br><b>Multi-execution</b><br>Send one command to several servers, with a confirmation that lists every target and warns about destructive commands.</td>
  </tr>
  <tr>
    <td><img src="docs/images/hostkey.png" alt="Host key verification dialog"><br><b>Host key verification</b><br>Every new server shows its SHA-256 fingerprint first. Changed keys are blocked until you decide.</td>
    <td><img src="docs/images/tunnels.png" alt="SSH tunnel manager"><br><b>SSH tunnels</b><br>Local (-L), remote (-R) and SOCKS5 (-D) forwards with live status and port-conflict detection.</td>
  </tr>
  <tr>
    <td><img src="docs/images/keys.png" alt="SSH key manager"><br><b>SSH key manager</b><br>Generate Ed25519 or RSA keys, import existing ones, export public keys and change passphrases.</td>
    <td><img src="docs/images/snippets.png" alt="Command snippets"><br><b>Command snippets</b><br>Reusable commands with <code>{{variables}}</code>, shown in full before anything is sent.</td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="docs/images/network-tools-light.png" alt="Network tools in the light theme" width="70%"><br><b>Network toolbox, light theme</b><br>Ping, traceroute, DNS, reverse DNS, TCP port test, interfaces and public IP (only on request).</td>
  </tr>
</table>

## Features

| Area | What works today |
|---|---|
| Terminal | xterm.js, tabs, split view (2 side-by-side / stacked, 4-pane grid) with draggable dividers, 256-color + truecolor, Unicode 11, search, copy/paste (Ctrl+C with selection, Ctrl+V, Ctrl+Shift+C/V, right-click), clear/reset/select-all/scroll-to-bottom, export output, session logging to file, font/cursor/theme settings, 4 color themes |
| Local shells | Auto-detects Windows PowerShell, PowerShell 7, Command Prompt, Git Bash and WSL distributions; ConPTY backend; custom executables with structured arguments |
| SSH | Password, private key (OpenSSH/PEM, encrypted keys), Windows OpenSSH agent, keyboard-interactive (password-style prompts); SHA-256 host key verification with known-hosts store; ProxyJump via another saved session; keepalive, timeout, retries; startup directory/command; reconnect; many simultaneous sessions |
| Sessions | Create/edit/duplicate/delete, folders (rename/delete, drag-and-drop), favorites, tags, search, sort, recent connections, history, import `~/.ssh/config`, JSON import/export (no secrets), Quick Connect |
| SFTP | Browse with back/forward/up/home, path bar, sort, filter, size/date/permissions/owner, upload (dialog or drag & drop from Explorer), download, sequential transfer queue with progress and cancel, mkdir/new file/rename/delete with confirmations, remote text editor with atomic save |
| Tunnels | Local (-L), remote (-R) and dynamic SOCKS5 (-D) forwards; start/stop/restart/edit/delete; live connection counters; port-conflict detection |
| Multi-execution | Pick target terminals, broadcast a command (with confirmation and destructive-command warnings) or mirror keystrokes; per-target result |
| SSH keys | Generate Ed25519 / RSA (with passphrase), import, view/copy/export public key, change/remove passphrase, malformed-file detection |
| Snippets | Categories, search, `{{variable:default}}` prompts, preview-before-run, copy |
| Network tools | Ping, traceroute, DNS, reverse DNS, TCP port test, local interfaces/hostname, public IP (on click only) — all cancellable |
| Data | SQLite with migrations, backup/restore, Windows Credential Manager for secrets, portable mode |

Also: Telnet and Serial sessions, X11 forwarding, 2FA logins, agent forwarding, SFTP folder
transfer and permissions, an SFTP side panel, MobaXterm/PuTTY import, output highlighting, macros,
a server resource monitor in the status bar (CPU, RAM, disk, network, uptime of Linux servers) and
Check for updates, a Thai user interface, RDP sessions (opened in the system's Remote Desktop client)
and a master password that encrypts saved passwords (see [CHANGELOG.md](CHANGELOG.md)). Not yet
implemented: RDP inside a NexaTerm tab, VNC and an embedded X server. See [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md).

## Install

Download from the [latest release](https://github.com/bom-sudo/NexaTerm/releases/latest):

| You use | Download | How |
|---|---|---|
| Windows 10 / 11 (most people) | [NexaTerm-Setup-x64-web.exe](https://github.com/bom-sudo/NexaTerm/releases/latest/download/NexaTerm-Setup-x64-web.exe) | Double-click, follow the wizard. Per-user, no admin rights. |
| Windows, no installation | [NexaTerm-Portable-x64.zip](https://github.com/bom-sudo/NexaTerm/releases/latest/download/NexaTerm-Portable-x64.zip) | Extract anywhere, run `NexaTerm.exe`; data stays in `portable-data\`. |
| Windows PC without internet | [NexaTerm-Setup-x64.exe](https://github.com/bom-sudo/NexaTerm/releases/latest/download/NexaTerm-Setup-x64.exe) | Includes the WebView2 Runtime (large); needs ~300 MB free in `%TEMP%`. |
| Ubuntu / Debian / Mint | [NexaTerm-x64.deb](https://github.com/bom-sudo/NexaTerm/releases/latest/download/NexaTerm-x64.deb) | `sudo apt install ./NexaTerm-x64.deb` |
| Fedora / openSUSE / RHEL | [NexaTerm-x64.rpm](https://github.com/bom-sudo/NexaTerm/releases/latest/download/NexaTerm-x64.rpm) | `sudo dnf install ./NexaTerm-x64.rpm` |
| Any other Linux desktop | [NexaTerm-x64.AppImage](https://github.com/bom-sudo/NexaTerm/releases/latest/download/NexaTerm-x64.AppImage) | `chmod +x NexaTerm-x64.AppImage && ./NexaTerm-x64.AppImage` |

Every file is built from this repository by GitHub Actions after the test suite passes; checksums
are in [SHA256SUMS.txt](https://github.com/bom-sudo/NexaTerm/releases/latest/download/SHA256SUMS.txt). The Windows files are not code-signed yet, so Windows
may show "Windows protected your PC": click *More info*, then *Run anyway*. See
[Code signing policy](#code-signing-policy).

On Linux, NexaTerm uses your login shell (bash/zsh/fish) in a PTY, keeps passwords in the desktop
keyring (GNOME Keyring / KWallet), uses `ssh-agent`, opens serial devices such as `/dev/ttyUSB0`
(add your user to the `dialout` group) and forwards X11 to your current display.
More in [docs/INSTALL.md](docs/INSTALL.md).

## Build from source

Prerequisites: Node.js 22+, Rust stable, and a C toolchain (MSVC Build Tools, or the no-admin MinGW
setup in [docs/DEVELOPER.md](docs/DEVELOPER.md)). On Linux (Ubuntu 22.04+):
`sudo apt install build-essential libwebkit2gtk-4.1-dev libgtk-3-dev librsvg2-dev patchelf rpm`,
then `npx tauri build` produces deb/rpm/AppImage in `src-tauri/target/release/bundle/`.

```powershell
git clone https://github.com/bom-sudo/NexaTerm.git
cd NexaTerm
npm ci                            # install exact dependency versions
npm run tauri dev                 # run in development mode
npm test                          # frontend unit tests (Vitest)
npm run test:rust                 # Rust unit + SSH/SFTP integration tests
npm run build:release             # full pipeline -> dist/release/v<version>/ (installers, portable zip, checksums)
npm run verify:release            # re-verify a release folder, incl. self-test of the portable exe
```

A local SSH/SFTP test server (login `tester` / `secret`) for trying the app without a real server:
`cargo run --manifest-path src-tauri/Cargo.toml --example mock_sshd -- 2222`

## Repository layout

```
src/                 React + TypeScript UI (features/, layouts/, store/, services/api.ts)
src-tauri/           Rust core (ssh/, sftp/, terminal/, tunnels/, database/, credentials/ …), migrations, tests
packaging/           installer hooks and release documents (templated with the version)
public/              logo, icon and wordmarks
scripts/             build-windows.ps1, sign-file.ps1, verify-release.ps1, test-installer.ps1, test-portable.ps1, devenv.*
.github/workflows/   ci.yml (Linux + Windows build/test), release.yml (release build; SignPath signing when enabled)
.signpath/           SignPath artifact configurations
docs/                architecture, developer, install and user guides
```

Generated folders (`node_modules/`, `build/`, `dist/`, `src-tauri/target/`) are git-ignored.
Release binaries belong on a GitHub Release, not in the repository.

## Code signing policy

Windows releases are currently **unsigned**. The Release workflow on GitHub Actions is ready to sign
them with free code signing provided by [SignPath.io](https://about.signpath.io/), certificate by
[SignPath Foundation](https://signpath.org/). SignPath Foundation reviewed the project in November
2026 and asked it to reapply once it has wider public adoption; until then, verify downloads with
`SHA256SUMS.txt`. When signing is active, this policy applies:

* Only binaries built by [.github/workflows/release.yml](.github/workflows/release.yml) from the
  source in this repository are signed. Nothing built elsewhere is ever submitted for signing.
* Committers and reviewers: the maintainers of this repository. Approvers: the repository owner,
  who approves each release signing request in SignPath.
* Privacy: NexaTerm does not transfer any information to other networked systems unless
  specifically requested by the user (connecting to a server, the "Public IP" and "Check for
  updates" buttons, or the optional WebView2 download of the web installer). See
  [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md).

Details and the local signing option: [docs/CODE_SIGNING.md](docs/CODE_SIGNING.md).

## Documentation

* [User guide](docs/USER_GUIDE.md) · [Installation](docs/INSTALL.md) · [Developer guide](docs/DEVELOPER.md)
* [Architecture](docs/ARCHITECTURE.md) · [Security](SECURITY.md) · [Code signing](docs/CODE_SIGNING.md) · [Third-party licenses](THIRD_PARTY_LICENSES.md)
* [Development status](DEVELOPMENT_STATUS.md) · [Changelog](CHANGELOG.md)

NexaTerm is an independent clean-room project. It is not affiliated with, and contains no code or
assets from, MobaXterm or any other commercial product.
