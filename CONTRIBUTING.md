# Contributing to NexaTerm

Thanks for helping. NexaTerm is a free, MIT-licensed remote administration workstation built with
Tauri 2, Rust and React/TypeScript.

## Reporting problems and ideas

* Bugs and feature requests: [open an issue](https://github.com/bom-sudo/NexaTerm/issues/new/choose).
  Thai or English are both fine.
* Security vulnerabilities: report them privately through
  [GitHub security advisories](https://github.com/bom-sudo/NexaTerm/security/advisories/new),
  not in a public issue (see [SECURITY.md](SECURITY.md)).
* Never post passwords, private keys or server details you do not want to make public.

## Building and testing

See [docs/DEVELOPER.md](docs/DEVELOPER.md) for the toolchain. In short:

```bash
npm ci
npm run tauri dev          # run the app
npx tsc --noEmit           # type check
npx vitest run             # frontend tests (includes the translation check)
cargo test --manifest-path src-tauri/Cargo.toml   # Rust unit + SSH/SFTP integration tests
```

A bundled mock SSH/SFTP server makes the integration tests independent of real servers:
`cargo run --manifest-path src-tauri/Cargo.toml --example mock_sshd -- 2222` (user `tester`, password `secret`).

## Pull requests

* Keep a pull request to one change, with tests for new behaviour.
* User-visible text goes through `t("English text")`; add the Thai translation to the matching file in
  `src/i18n/th/`. The i18n test fails when a text has no Thai entry.
* Secrets belong in the OS credential store via `SecretStore`, never in the database, logs or exports.
* NexaTerm is a clean-room project: do not copy code, text or assets from other (commercial)
  terminal programs.
* By contributing you agree that your contribution is licensed under the [MIT license](LICENSE).

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md).
