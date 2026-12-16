# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Argos, a fork of [sleepytoken](https://github.com/erkamyaman/sleepytoken) by
  Erkam Yaman, upstream commit `67a99027085e20393ef61271303c8ab2ee8b35ea`.
- A Cargo workspace: `argosctl-core` (library, the ported sleepytoken code) and
  `argosctl` (thin binary).
- One command name, `argosctl`, with the same subcommands as sleepytoken
  (`run`, `ideas`, `status`, `pin`, `report`, `replay`, `init`, `config`).
- Brand assets: mark, mono mark, app icon, favicon, wordmark and social preview.
- Documentation: README, architecture, decision records for the workspace, the
  landing site stack and the name, security policy, contributing guide, code of
  conduct.
- CI for formatting, lints, tests on Linux, macOS and Windows, `cargo-deny` and
  `cargo-audit`, plus Dependabot, issue templates and a pull request template.

### Changed

- The `SLEEPYTOKEN_` environment prefix becomes `ARGOS_`.
- The data folder `~/.sleepytoken` becomes `~/.argos`.
- The license file carries both copyright lines: MarselOtska and Erkam Yaman.
