# ADR 0001: A small workspace with a library core and a thin binary

Date: 2026-12-16
Status: accepted

## Context

Argos is a fork of **sleepytoken** by Erkam Yaman (MIT). It mines your notes, TODO comments, issues and past agent sessions for ideas you never got to. It picks work that one agent can finish alone in a few hours, and runs your coding agents overnight on quota that would otherwise reset unused. When one agent hits its limit, it hands the work over to another, and it writes a morning report.

Upstream ships as a single crate of about 20k lines. The CLI parsing, orchestration and I/O sit together in it.

## Decision

A Cargo workspace with two crates:

| Crate | Role | May depend on |
|---|---|---|
| `argosctl-core` | The library: idea mining, task selection, the night run, usage tracking, the morning report. | std and third-party crates |
| `argosctl` | The only binary. A clap composition root that parses arguments, wires up the real adapters and calls into `argosctl-core`. It holds no business logic. | `argosctl-core` |

The subcommands keep upstream's names and flags, at the top level: `sleepytoken X` becomes `argosctl X`.

Supporting directories: `packaging/` (npm wrapper, Homebrew formula, release scripts), `site/` (the Astro landing site), `brand/` (SVG marks).

### Layering inside argosctl-core

There is one bounded context: the night shift. Its language is idea, source, task, night, agent, handoff and report. The target layout is:

- `domain/`: pure types and rules (ranking, task eligibility, handoff decisions). No I/O, no clock, no file system.
- `app/`: use cases (mine, pick, run night, report), plus port traits for sources, agent runners, storage and the clock.
- `infra/`: SQLite, file-system sources, agent CLIs and process control.

The first port keeps upstream's module layout, so behaviour is preserved and the tests stay green. After that, the layering arrives one module at a time and test-first. The rule that matters is that `domain` never imports `infra`.

### Why not a rewrite

A rewrite throws away about 20k lines of tested behaviour. Porting with the tests kept green, then refactoring behind them, is cheaper and safer.

### Why Rust stays

Argos runs unattended for hours next to your agents. A single static binary, predictable memory use and fast startup matter more than anything another stack would offer.

## Consequences

- `argosctl` is the only published binary. The crates.io and npm name `argos` is taken, and `argosctl` is free on both.
- Upstream fixes can still be cherry-picked while the module layout matches.
- Attribution lives in `NOTICE` and the README, and upstream's MIT copyright line is kept in `LICENSE`.
