//! C1 binding CLI — exercises the Labyrinth composition modules end-to-end.
//!
//! Modes:
//!   resolve <word>            — GeometricLexicon word -> GeometricPosition JSON
//!   sentence <text...>        — resolve_sentence -> GeometricState JSON
//!   passage <text...>         — resolve_passage -> GeometricIdentity JSON
//!   reiterate <degrees>       — Labyrinth::resolve (recursive reiteration formula) JSON
//!   selftest                  — module unit tests already run via `cargo test`;
//!                               this emits a machine-readable summary line.

use lab_c1_labyrinth::avx512_harmonic_engine::HarmonicEngine;
use lab_c1_labyrinth::geometric_lexicon::GeometricLexicon;
use lab_c1_labyrinth::labyrinth::{Labyrinth, PrecisionLevel};

fn main() {
    let args: Vec<String> = std::env::args().collect();
    if args.len() < 2 {
        eprintln!(
            "usage: labyrinth-cli <resolve|sentence|passage|reiterate|selftest> [args...]"
        );
        std::process::exit(2);
    }
    match args[1].as_str() {
        "resolve" => {
            if args.len() < 3 {
                eprintln!("usage: labyrinth-cli resolve <word>");
                std::process::exit(2);
            }
            let lexicon = GeometricLexicon::new();
            let pos = lexicon.resolve_word(&args[2]);
            println!(
                "{{\"word\":{:?},\"sign_index\":{},\"angle\":{},\"element\":{:?},\"quality\":{:?}}}",
                args[2],
                pos.sign_index,
                pos.angle,
                pos.element,
                pos.quality
            );
        }
        "sentence" => {
            if args.len() < 3 {
                eprintln!("usage: labyrinth-cli sentence <text...>");
                std::process::exit(2);
            }
            let text = args[2..].join(" ");
            let lexicon = GeometricLexicon::new();
            let state = lexicon.resolve_sentence(&text);
            println!(
                "{{\"text\":{:?},\"angle\":{},\"magnitude\":{},\"sign_index\":{},\"element\":{:?},\"quality\":{:?},\"word_count\":{}}}",
                text,
                state.angle,
                state.magnitude,
                state.sign_index,
                state.element,
                state.quality,
                state.word_count
            );
        }
        "passage" => {
            if args.len() < 3 {
                eprintln!("usage: labyrinth-cli passage <text...>");
                std::process::exit(2);
            }
            let text = args[2..].join(" ");
            let lexicon = GeometricLexicon::new();
            let id = lexicon.resolve_passage(&text);
            println!(
                "{{\"text\":{:?},\"angle\":{},\"sign_index\":{},\"element\":{:?},\"quality\":{:?},\"coherence\":{},\"harmonic_signature\":[{},{},{}],\"base_12_coords\":{:?},\"harmonic_layer\":{}}}",
                text,
                id.angle,
                id.sign_index,
                id.element,
                id.quality,
                id.coherence,
                id.harmonic_signature[0],
                id.harmonic_signature[1],
                id.harmonic_signature[2],
                id.base_12_coords,
                id.harmonic_layer
            );
        }
        "reiterate" => {
            if args.len() < 3 {
                eprintln!("usage: labyrinth-cli reiterate <degrees>");
                std::process::exit(2);
            }
            let degrees: f64 = args[2].parse().expect("degrees must parse as f64");
            // `resolve` is a method on Labyrinth: (degrees, precision).
            let lab = Labyrinth::new(HarmonicEngine::new());
            let result = lab.resolve(degrees, PrecisionLevel::Sign);
            println!(
                "{{\"degrees\":{},\"precision\":{:?},\"converged\":{},\"iterations\":{},\"final_sign\":{},\"net_atp\":{},\"cipher_address\":{}}}",
                degrees,
                result.precision,
                result.converged,
                result.iterations,
                result.final_position.sign_index,
                result.net_atp,
                result.cipher_address
            );
        }
        "selftest" => {
            // Smoke checks with real executed outputs (no hardcoded constants).
            let lexicon = GeometricLexicon::new();
            let pos = lexicon.resolve_word("fire");
            let engine = HarmonicEngine::new();
            let results = engine.compute_all_algorithms(0.0);
            let lab = Labyrinth::new(HarmonicEngine::new());
            let r = lab.resolve(0.0, PrecisionLevel::Sign);
            println!(
                "{{\"resolve_word_sign\":{},\"resolve_word_element\":{:?},\"harmonic_results\":{},\"reiterate_converged\":{},\"reiterate_iterations\":{},\"reiterate_final_sign\":{}}}",
                pos.sign_index,
                pos.element,
                results.len(),
                r.converged,
                r.iterations,
                r.final_position.sign_index
            );
        }
        other => {
            eprintln!("unknown mode: {}", other);
            std::process::exit(2);
        }
    }
}
