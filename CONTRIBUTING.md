# Contributing to Argos

Small fixes, a test for an agent you use, or a clearer sentence in the docs all
help. Please follow the [code of conduct](CODE_OF_CONDUCT.md). For a suspected
vulnerability, read the [security policy](SECURITY.md) before posting anything.

## Setup

You need Git, a current stable Rust toolchain (edition 2024), and Node.js 22 or
later for the site.

```sh
git clone https://github.com/MarselOtska/argos.git
cd argos
cargo build
```

Layout:

- `crates/argosctl-core`: the library, ported from sleepytoken.
- `crates/argosctl`: the thin binary.
- `packaging/`: distribution files.
- `site/`: the Astro landing site.
- `brand/`: SVG marks and the brand rules.
- `docs/`: architecture and decision records.

## The four checks

Run all four before you open a pull request. CI runs them too.

```sh
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
cd site && npm ci && npm run build
```

## Commit style

Use [Conventional Commits](https://www.conventionalcommits.org/): a type, an
optional scope, and a short summary in the imperative.

```text
feat(core): add a Goose session reader
fix(argosctl): keep --config before the subcommand
docs: explain the handoff rules
```

Common types: `feat`, `fix`, `docs`, `refactor`, `test`, `build`, `ci`, `chore`.
Keep each commit to one change. No emoji in commits, pull requests or docs.

A Developer Certificate of Origin sign-off is not required.

## Pull requests

Open the pull request against `main`. The template asks for what changed, why,
how you checked it, and what could go wrong. Paste real command output under
"How to test / verify". Keep unrelated changes out.

## Proposing an architecture decision

Anything that changes the shape of the workspace, adds a dependency of weight,
or changes a rule in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) needs a short
decision record.

1. Copy the layout of an existing file in `docs/adr/`.
2. Number it with the next free number, for example `0004-short-title.md`.
3. Fill in Date, Status (`proposed`), Context, Decision and Consequences. Say
   what you rejected and why.
4. Open a pull request with only the ADR, so the discussion stays on the
   decision. Once it is accepted, change the status and do the work in new
   pull requests.

Do not edit an accepted ADR to change its decision. Write a new one that
supersedes it, and mark the old one as superseded.

## Adding an agent or a source

A new agent is a few lines where agents are defined (`src/agents.rs` upstream).
A new idea source is one function in the sources module (`src/sources/`
upstream). Both belong in `infra`, once the layering lands. Add a test with a
fixture, and say in the README table what the agent can and cannot be blocked
from doing.
