//! C1 Labyrinth binding — GI-INTEG-82944 W2 (LANE-LM).
//!
//! Vendored modules are byte-identical copies of the recovered corvus registry
//! files (SHA-256 recorded in bindings/lab-c1-labyrinth/VENDORED_SOURCES.md):
//!   src/dewey_parser.rs          <- 37_dewey_parser.rs
//!   src/avx512_harmonic_engine.rs <- 45_avx512_harmonic_engine.rs
//!   src/geometric_lexicon.rs     <- 35_geometric_lexicon.rs
//!   src/labyrinth.rs             <- 36_labyrinth.rs
//! Only this file and src/bin/labyrinth-cli.rs are authored here; vendored
//! module sources are unmodified.

pub mod avx512_harmonic_engine;
pub mod dewey_parser;
pub mod geometric_lexicon;
pub mod labyrinth;

// Root re-exports so each vendored module's trailing `use super::*;`
// resolves sibling items exactly as in the original registry scope.
pub use avx512_harmonic_engine::*;
pub use dewey_parser::*;
pub use geometric_lexicon::*;
pub use labyrinth::*;
