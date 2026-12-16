# Guide for AI coding agents

Argos is a fork of sleepytoken: it mines notes and agent sessions for unfinished
ideas and runs coding agents overnight. Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
before a structural change.

## Layout

- `crates/argosctl-core`: the library. All behaviour lives here.
- `crates/argosctl`: the only binary. Wiring only, no business logic.
- `packaging/`: distribution files.
- `site/`: Astro landing site. Do not touch it for a Rust change.
- `brand/`: SVG assets. Never edit `brand/mark.svg`.
- `docs/`: architecture and ADRs. Do not rewrite an accepted ADR.

## Checks to run before you finish

```sh
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
cd site && npm ci && npm run build   # only if you changed site/
```

Paste real output in the pull request, never a summary you wrote yourself.

## Boundaries

- `domain` never imports `infra`. `argosctl` stays composition only.
- Change the smallest thing that works. Reuse before adding code.
- Add a test before you move or change a module.
- Never run a push, a publish, a deploy or a release on your own.
- Never commit secrets, and never read secrets from the user's notes or home
  folder while testing. Use fixtures.
- Do not edit `LICENSE` or `NOTICE` beyond what the task asks. Keep Erkam
  Yaman's copyright line.

## Style

- Conventional Commits. No `Co-Authored-By` trailer and no "Generated with"
  footer unless the maintainer asks.
- No emoji anywhere: code, comments, commits, docs.
- Plain, short sentences in docs. No exclamation marks, no buzzwords.
