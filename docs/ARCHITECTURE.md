# Architecture

Argos is a fork of sleepytoken. It is one bounded context, "the night", in a
library crate, with a thin binary on top. This page explains the shape, the
vocabulary, the rules that keep it that way, and how the code moves from the
upstream layout to a layered one without breaking.

## Context map

```mermaid
flowchart TB
  subgraph bin["Composition root"]
    ctl["argosctl<br/>clap binary, wiring only"]
  end
  subgraph night["The night (one bounded context)"]
    core["argosctl-core<br/>library, ported from sleepytoken"]
    subgraph flow["Flow inside the library"]
      direction LR
      mine["Mine ideas"] --> pick["Pick tasks"] --> run["Run the night"] --> rep["Morning report"]
    end
  end
  subgraph world["Outside world"]
    ag["Agent CLIs"]
    src["Notes, sessions, repos, GitHub, Notion, Linear, Jira"]
    fs["Night folders, SQLite, config"]
  end
  ctl --> core
  core --- flow
  core --> ag
  core --> src
  core --> fs
```

| Crate or folder | Role | May depend on |
| --- | --- | --- |
| `crates/argosctl-core` | The library. All behaviour: mining, picking, the night run, the report. | third-party crates |
| `crates/argosctl` | The only binary. Parses arguments, builds adapters, calls the library. No business logic. | `argosctl-core` |
| `packaging/` | Distribution files, such as an npm wrapper. | nothing in Rust |
| `site/` | The Astro landing site. Reads no Rust code. | nothing in Rust |

There is one context, so there is no shared kernel. If a second context ever
appears, shared types go into a small kernel crate first. See
[ADR 0001](adr/0001-workspace-and-bounded-contexts.md) for the original
decision record.

## Ubiquitous language

The words come from sleepytoken. Use them in code, docs and issues.

| Term | Meaning |
| --- | --- |
| Night | One unattended run, from start until the wake time. |
| Wake time | When everything stops and the report is final. Set with `--until` or `--for`. |
| Source | Where ideas are read from: agent sessions, Markdown notes, org files, Bear, Apple Notes, Reminders, repositories, GitHub, Notion, Linear, Jira. |
| Session | A past agent transcript, mined for ideas. It is read, never driven. |
| Snippet | A short, scrubbed piece of text from a source. Keys, tokens, passwords and email addresses are replaced with `[redacted]`. |
| Idea | Something you mentioned and never finished, ranked higher when it came up in several places or recently. |
| Picker | The agent that chooses tonight's work. It can only read. |
| Pick | The choice of tasks from the ranked ideas. |
| Pin | An idea you queue by hand for the next night. Kept in `queue.md`. |
| Task | A picked idea with its own folder, which is its own git repository. |
| Grill | Settling an idea one decision at a time, the agent answering from your notes. Ends in `SPEC.md`. |
| Guess | A grill answer nothing backs. Marked `Source: guess` and listed first in the report. |
| Run | One agent working on one task, cut off after `run_minutes`. |
| Window | The usage period of a subscription, after which it resets. |
| Limit | The moment an agent says its window is used up. |
| Handoff | Saving where an agent stopped in `NOTES.md`, so another agent, or you, can continue. |
| Checkpoint | A commit made after a run, after 15 minutes of a long one, or when an agent reports 1% left. |
| Report | `REPORT.md`, the morning summary of what was picked, done and left. |
| Replay | Playing a finished night back from `events.jsonl` in a few seconds. |

A night leaves this behind:

```text
<out>/2026-12-08/
  REPORT.md            the morning report
  events.jsonl         every step, for `replay`
  <task>/              one folder per task
    TASK.md  GRILL.md  SPEC.md  NOTES.md  DONE.md
```

## Dependency rules

1. `domain` never imports `infra`. Domain code holds pure types and rules.
2. `app` depends on `domain` and defines port traits. It does not know how a
   port is implemented.
3. `infra` implements the ports: SQLite, the file system, agent CLIs, source
   readers, the network, the clock.
4. `argosctl` is only composition. It parses arguments, builds the adapters and
   calls into the library. If a rule of the product lives there, move it.
5. Adding an agent or a source means adding an adapter in `infra`. It never
   means editing `domain`.

## Target layering

```text
argosctl-core/src/
  domain/   idea ranking, task and run states, limit and handoff rules, report model
  app/      plan a night, pick work, run a task, write the report; port traits
  infra/    agent CLIs, source readers, SQLite, git, caffeinate, notifications
```

| Layer | Examples |
| --- | --- |
| `domain` | How ideas are ranked. When a run counts as failed. When a task goes back in the queue. |
| `app` | The use cases above, plus traits such as an agent runner, a clock and a task store. |
| `infra` | The code behind `src/agents.rs` and `src/sources/` upstream, which stays easy to extend. |

## Migration plan

Layers appear one module at a time, tests first. The product must work and the
tests stay green after every step.

1. **Port as is.** Copy the upstream tree into `argosctl-core` with its module
   layout. Move `main` into `argosctl`. Rename the binary, the data folder and
   the `SLEEPYTOKEN_` environment prefix to `argosctl`, `~/.argos` and `ARGOS_`.
2. **Pin behaviour.** Before moving anything, check each module has tests that
   would fail if it changed. Add tests where it does not.
3. **Pull out the pure parts.** Find modules with no I/O (ranking, scheduling
   maths, report formatting) and move them into `domain/` with their tests.
4. **Introduce ports.** Where `domain` or `app` still reaches for I/O, define a
   trait in `app/` and move the implementation to `infra/`.
5. **Enforce.** Add a check that fails the build when `domain` imports `infra`.

Upstream fixes can be cherry-picked during steps 1 to 3, because the original
module boundaries still exist.

## Data flow for a night

```mermaid
sequenceDiagram
  participant U as You
  participant C as argosctl run
  participant S as Sources
  participant P as Picker agent
  participant A as Build agents
  participant F as Night folder
  U->>C: run --until 07:30
  C->>S: read notes, sessions, TODOs, issues
  S-->>C: snippets
  C->>C: scrub secrets, rank ideas
  C->>P: ranked ideas (read-only tools)
  P-->>C: tonight's tasks
  loop each task
    C->>A: grill the idea
    A-->>F: GRILL.md, SPEC.md
    C->>A: build in the task folder
    A-->>F: code, NOTES.md, checkpoint commits
    A-->>C: limit hit
    C->>F: save to NOTES.md, checkpoint
    C->>A: next agent takes over, or same agent after reset
  end
  C->>F: write REPORT.md after every save
  U->>F: morning: argosctl report
```

The report is rewritten after every save, so it is ready even when the night
ends early. Ctrl-C stops every agent and still writes it.

## Trust boundaries

```mermaid
flowchart LR
  subgraph untrusted["Untrusted text"]
    notes["Notes, issues, TODOs"]
  end
  subgraph local["Your machine, your user"]
    scrub["Scrubber"]
    ctl["argosctl"]
    ag["Agents, with your logins"]
    dir["Task folders and branches"]
  end
  notes --> scrub --> ctl
  ctl -->|"marked as data,<br/>not instructions"| ag
  ag --> dir
  ag -.->|"network, if the agent allows it"| net["Internet"]
```

- **Mined text is data.** GitHub issues can be written by other people, and
  notes can quote anything. It reaches agents marked as your own words, and the
  picker has no write tools and no network.
- **Secrets are scrubbed before they leave Argos.** Only short snippets are
  sent.
- **Agents are the largest boundary.** They run with your permissions. What
  stops them is each agent's own sandbox or deny list, not Argos. See the Safety
  section of the [README](../README.md).
- **Branches are never pushed.** Fixes to your own repositories are made in a
  worktree on a local branch. You decide what leaves your machine.
