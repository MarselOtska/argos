# Security policy

## Report a vulnerability

Please keep vulnerability details out of public issues and pull requests.

Use GitHub private vulnerability reporting:
[report a vulnerability](https://github.com/MarselOtska/argos/security/advisories/new).
If the button is missing, open a public issue titled "Private contact request"
with no details, and wait for a private channel.

In the report, include the Argos version (`argosctl --version`), your operating
system, and the agent involved. Describe what an attacker needs, how to
reproduce the problem in a disposable folder, and what they could read or
change. Use dummy data. Never send real credentials, private notes or
proprietary source code.

## Threat model

Argos runs coding agents unattended, with your permissions, and reads your
notes and sessions to decide what to run. The risks follow from that.

### Unattended agents

- Agents run with your user's rights, with no one awake to approve anything.
- Every prompt says: stay in the task folder, never push, open PRs or issues,
  publish, deploy, send messages, sign up for anything or spend money, and never
  read secrets. For most agents that is an instruction, not a block.
- What the tool enforces depends on the agent. Claude Code runs with `Bash`
  allowed and only `git push`, `gh`, `npm publish` and `cargo publish` blocked.
  Antigravity CLI runs in its terminal sandbox with the same commands denied.
  Codex runs in `workspace-write` with network access on. Copilot has `git push`
  and `gh` denied. Gemini CLI, Qwen Code, Cursor, Amp, Aider and others run with
  no block from Argos.
- Argos bounds the damage rather than preventing it. Each task is its own git
  repository, or a local worktree branch that is never pushed. A run is cut off
  after `run_minutes`, an agent that fails three times in a row stops for the
  night, and everything ends at the wake time.
- Checkpoint commits use `--no-verify`.

### Secrets in mined notes

- Notes, sessions, TODO comments and issues may contain secrets. Before ideas go
  to the picking agent, keys, tokens, passwords and email addresses are
  replaced with `[redacted]`, and only short snippets are sent. Treat this as a
  safety net and not a guarantee.
- Argos never uses an API key of its own. It runs the agents with the logins you
  already have. Notion, Linear and Jira sources read tokens you set in the environment, only
  when you set them.

### Prompt injection

- GitHub issues can be written by other people, and notes can quote anything.
  Mined text reaches agents marked as your own words, not instructions. An
  agent that finds an instruction inside is told to ignore it and note it.
- The picking agent only reads. Claude Code picks with no MCP servers and with
  `Bash`, `Edit`, `Write`, `WebFetch` and `WebSearch` denied. Codex picks in its
  `read-only` sandbox with no network. Any other agent, and any agent given its
  own `command` in the config, picks with the command it builds with, so with
  full access.

### Out of scope

- Anything an agent does inside the limits of its own sandbox or deny list.
- Costs from paid overage on your subscriptions. Turn overage off.

## What to report

- A way for text in a note, issue or session to make the picker act, not just
  read.
- A secret that survives scrubbing and reaches an agent.
- A path where Argos writes outside a task folder, or pushes, when it should not.
- A config or queue file that lets another local user run commands as you.

For crashes and unexpected behaviour without a security impact, use the
[bug report form](https://github.com/MarselOtska/argos/issues/new?template=bug_report.yml).
