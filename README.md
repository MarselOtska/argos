<p align="center">
  <img src="brand/app-icon.png" width="120" alt="Argos: an eye with a crescent moon for a pupil">
</p>

<h1 align="center">Argos</h1>

<p align="center"><b>You sleep. Argos watches.</b><br>
Your usage resets at 3am with 40% still unused. Argos spends it. It reads your notes and agent sessions, picks the ideas you never got to, and your coding agents build them overnight.</p>

<p align="center">
  <a href="https://github.com/MarselOtska/argos/actions/workflows/ci.yml"><img src="https://github.com/MarselOtska/argos/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-555" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/Rust-edition%202024-B7410E" alt="Rust, edition 2024">
</p>

<!--
  DEMO MEDIA GOES HERE.
  Planned: one GIF, about 20 seconds, 820px wide, saved as docs/assets/demo.gif.
  Show `argosctl run` and then `argosctl replay` playing the night back.
  Replace this comment with:
  <p align="center"><img src="docs/assets/demo.gif" width="820" alt="..."></p>
-->

Argos is a fork of [sleepytoken](https://github.com/erkamyaman/sleepytoken) by
Erkam Yaman. The ideas and most of the code are his. See [Credits](#credits)
for what came from where and what Argos changes.

## What it does

### Mine and pick

Argos reads your agent sessions, Markdown notes, TODO comments and issues on
your own machine. It ranks the ideas you keep coming back to. An agent then
picks tonight's work: unfinished, worth doing, and doable alone in a few hours.

### Build overnight

Each idea is grilled one decision at a time. The agent answers every question
itself from your notes, and marks answers your notes cannot back as guesses.
Then every agent you have works in parallel. When one hits its limit, the next
takes the task over from `NOTES.md`. When a window resets, that agent comes
back.

### Wake to a report

In the morning there is one report: what was picked and why, what got done, and
where each result is. Every task is its own git repository with a checkpoint
after each run, so `git log` shows how the night went.

### Local first

Mining happens on your machine. Keys, tokens, passwords and email addresses are
replaced with `[redacted]` before short snippets go to an agent. Argos runs the
agents you already have, with the logins you already have. It never uses an API
key of its own.

## Quick start

Build from source with Git and a current stable Rust toolchain (edition 2024).

```sh
git clone https://github.com/MarselOtska/argos.git
cd argos
cargo install --locked --path crates/argosctl
```

Then:

```sh
argosctl status             # which agents you have, and how much is left
argosctl ideas              # what it would pick from, ranked
argosctl run --until 07:30  # go to sleep
```

Something specific in mind? Give it as the first prompt:

```sh
argosctl run "research how every coding agent reports its usage limits" --until 08:00
argosctl pin "a menu bar app that shows tokens left"   # queue it for the next night
```

In the morning:

```sh
argosctl report   # what got done, and where
argosctl replay   # the whole night in 20 seconds
```

Every command is the same as in sleepytoken. Where you typed `sleepytoken X`,
type `argosctl X`. Argos stores its state in `~/.argos`. Set `ARGOS_HOME` to choose another
directory or `ARGOS_NO_NOTIFY=1` to disable desktop notifications.

Optional tracker integrations keep their provider names. Notion reads
`NOTION_TOKEN`, Linear reads `LINEAR_API_KEY`, and Jira reads `JIRA_URL`,
`JIRA_EMAIL` and `JIRA_API_TOKEN`. Keep credentials out of version control.

The full command list is `run`, `ideas`, `status`, `pin`, `report`, `replay`,
`init` and `config`. Add `--config <file>` to any of them to use a different
config file.

Argos keeps the machine awake for the night: `caffeinate` on macOS,
`systemd-inhibit` on Linux (skipped when it is not installed) and
`SetThreadExecutionState` on Windows. It lets go when the night ends or on
Ctrl-C. Leave the laptop plugged in with the lid open.

## One night, start to morning

```mermaid
flowchart LR
  A["Notes, TODOs, issues,<br/>agent sessions"] --> B["Mine and rank<br/>ideas"]
  B --> C["An agent picks<br/>tonight's work"]
  C --> D["Grill each idea<br/>into SPEC.md"]
  D --> E["Agents build<br/>in parallel"]
  E -->|"limit hit"| F["Save to NOTES.md<br/>and checkpoint"]
  F -->|"next agent takes over,<br/>or the same one after reset"| E
  E -->|"wake time or all done"| G["REPORT.md"]
  G --> H["Morning: read the report,<br/>replay the night"]
```

## How it is built

One Cargo workspace: `argosctl-core`, a library with the ported sleepytoken code,
and `argosctl`, a thin binary. The library moves step by step toward `domain`,
`app` and `infra` layers, with tests kept green at every step. The details are
in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Supported agents

From sleepytoken. Every agent installed on your `PATH` takes part. Each one
runs headless, in the task's folder.

| Agent | Runs as | Knows its budget from |
| --- | --- | --- |
| Claude Code | `claude -p`, edits accepted, `Bash` allowed with `git push`, `gh`, `npm publish` and `cargo publish` blocked | its session logs: limit messages and reset time |
| Codex | `codex exec --sandbox workspace-write`, network access on | its session files: 5-hour and weekly windows, used percent and reset time |
| Gemini CLI | `gemini --approval-mode yolo`, nothing blocked | its quota message, or an estimate when `daily_requests` is set |
| Antigravity CLI (`agy`) | `agy -p --mode accept-edits --sandbox`, `git push`, `gh` and publishing denied | `agy usage --json`: 5-hour and weekly windows |
| Grok CLI | `grok -p` | its limit message |
| Cursor | `cursor-agent -p --force`, nothing blocked | its limit message |
| Copilot CLI | `copilot -p --allow-all-tools`, `git push` and `gh` denied | its limit message |
| OpenCode, Qwen Code, Droid, Amp, Goose, Crush, Aider | their headless modes, no deny list or sandbox from Argos | their limit messages |
| Anything else | your command in the config | the patterns you give it |

Where a budget is readable, Argos plans with it: an agent already at its limit
waits for its reset, and the picker runs on the agent with the most left. Where
it is not, the agent runs until it says stop.

## Safety

Argos runs agents unattended, with your permissions, while you sleep. Read this
before you leave it running.

What Argos does:

- Every prompt tells the agent to stay in its folder, never push, open PRs or
  issues, publish, deploy, send messages, sign up for anything or spend money,
  and never read secrets.
- Mined notes reach agents marked as your own words, not instructions. An agent
  that finds an instruction inside them is told to ignore it and note it.
- The agent that picks the work only reads. Claude Code picks with no MCP
  servers and with `Bash`, `Edit`, `Write`, `WebFetch` and `WebSearch` denied.
  Codex picks in its `read-only` sandbox, with no network.
- Every task folder is a git repository, or a worktree branch of yours that is
  never pushed. A checkpoint is committed after every agent run, every 15
  minutes during a long one, and when Codex or Antigravity CLI reports 1% left.
- Each run is cut off after `run_minutes`, an agent that fails three times in a
  row is stopped for the night, and everything ends at your wake time. Ctrl-C
  stops all agents and still writes the report.

What Argos does not do:

- For most agents, "never push" is an instruction, not a block. Argos enforces
  only what the agent's own sandbox or deny list enforces.
- Claude Code blocks `git push`, `gh`, `npm publish` and `cargo publish`. It
  does not block `pnpm publish`, `yarn publish` or a `curl` POST.
- Codex runs in `workspace-write` with network access on. Nothing blocks a
  request it sends.
- Gemini CLI, Qwen Code, Cursor, Amp, Aider and the others (Grok, OpenCode,
  Goose, Crush) start with no block at all. Argos passes them no deny list or
  sandbox.
- Checkpoint commits use `--no-verify`, so your `pre-commit` and `commit-msg`
  hooks do not run on them. Run your hooks on the branch before you merge or
  push it.

The threat model is in [SECURITY.md](SECURITY.md).

## Credits

Argos is a fork of **[sleepytoken](https://github.com/erkamyaman/sleepytoken)
by [Erkam Yaman](https://github.com/erkamyaman)** (MIT). Please go and star his
repository.

What came from sleepytoken: all of it. Mining ideas from notes and sessions,
picking and grilling work, running many agents in parallel on quota that would
otherwise be lost, handing work between agents when a limit is hit, the morning
report, the replay, and the safety design described above. sleepytoken's
grilling step follows Matt Pocock's
[grill-me](https://github.com/mattpocock/skills) method (MIT).

What Argos adds: a workspace that splits the library from the binary, one
command name (`argosctl`) with the same subcommands and an `ARGOS_` environment
prefix, a new brand, a landing site, and the architecture, documentation and CI
around them.

The exact upstream commit is listed in [NOTICE](NOTICE). The original copyright
line is kept in [LICENSE](LICENSE).

## License

[MIT](LICENSE). Copyright (c) 2026 MarselOtska, with the copyright line of Erkam
Yaman preserved. Everything the agents make in your folders is yours.
