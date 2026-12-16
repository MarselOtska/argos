# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 0.1.0 (2026-12-17)

### Added

- A Cargo workspace: `argosctl-core` (library) and
  `argosctl` (thin binary).
- One command name, `argosctl`, with these subcommands
  (`run`, `ideas`, `status`, `pin`, `report`, `replay`, `init`, `config`).
- Brand assets: mark, mono mark, app icon, favicon, wordmark and social preview.
- Documentation: README, architecture, decision records for the workspace, the
  landing site stack and the name, security policy, contributing guide, code of
  conduct.
- CI for formatting, lints, tests on Linux, macOS and Windows, `cargo-deny` and
  `cargo-audit`, plus Dependabot, issue templates and a pull request template.

- Local state in `~/.argos` and configuration through `ARGOS_HOME`.
