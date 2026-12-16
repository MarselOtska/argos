# ADR 0003: Naming

Date: 2026-12-16
Status: accepted

## Context

Argos is a fork of sleepytoken. It needs its own name, so nobody mistakes it for
upstream, and a binary name that can be published without a clash.

## Decision

### The project is called Argos

Argos, or Argus Panoptes, is the hundred-eyed giant of Greek myth. The watchman
who never slept: while some of his eyes closed, others stayed open. That is the
product. You sleep, and a tool that never does works on your behalf and keeps a
record of it. The mark follows the story: an eye with a crescent moon for a
pupil, and three stars above the lid for three of the hundred eyes.

### The package and binary are called `argosctl`

- The crates.io crate `argos` and the npm package `argos` are both taken.
  Checked on 2026-12-16: both names answer with an existing package.
- There is also an unrelated project, argos-ci, in the visual testing space.
  Publishing under a bare `argos` name would invite confusion with it.
- `argosctl` is free on crates.io and on npm (both answered not found on
  2026-12-16). The `ctl` suffix is a familiar convention for a command-line
  front end.
- The project and the brand stay "Argos". Only the installable name and the
  command differ. People type `argosctl`.

## Consequences

- Install instructions say `cargo install argosctl`, once it is published.
- The library crate is `argosctl-core`. The obvious `argos-core` is already
  taken on crates.io, and `argosctl-core` was free when checked (2026-12-16).
  Both crates publish together, the library first.
- Keep an eye on the names. If `argosctl` is taken before first publish, publish
  under a new name and update this record.
- Environment variables use the `ARGOS_` prefix and data lives in `~/.argos`.
