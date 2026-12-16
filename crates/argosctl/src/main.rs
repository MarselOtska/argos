//! `argosctl`: the Argos command line.
//!
//! Composition root only. It parses arguments with the clap definition from
//! `argosctl-core` and hands the result to `argosctl_core::run`. No business logic
//! lives here.
//!
//! Allowed dependencies: `argosctl-core` and `clap`.

use clap::Parser;

fn main() {
    argosctl_core::run(argosctl_core::Cli::parse());
}
