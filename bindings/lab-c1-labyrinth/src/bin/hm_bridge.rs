//! C2 H/M bridge — GI-INTEG-82944 W2 (LANE-LM).
//!
//! Wires the GI-EXEC-82944 Harmonic/Meta-Harmonic register (48 algorithms,
//! 82,944 executions) into the engine's harmonic computation path
//! (HarmonicEngine::compute_all_algorithms, C1 binding).
//!
//! Per fixture record (canonical register row, BIND-V1):
//!   1. Re-derives the discrete execution semantics from first principles
//!      (port of runtime/binding.py: BIND-V1 displacement, RK-3 label,
//!      anchor shift, structure positions, relationship sets, source checks)
//!      and verifies them against the recorded register fields.
//!   2. Maps the execution state onto the engine's continuous input:
//!      theta_deg = 30 * rk3_label + 2.5 * subdivision, then runs all 48
//!      engine harmonic algorithms at that theta.
//!   3. Emits one output row containing both layers (discrete verification
//!      result + engine harmonic vector) for independent checking.
//!
//! Usage: hm_bridge <input_fixture.jsonl> <output.jsonl>
//! Deterministic: no randomness, timestamps, network, or language-model calls.

use lab_c1_labyrinth::avx512_harmonic_engine::HarmonicEngine;
use serde_json::{json, Value};
use std::env;
use std::fs;

fn rmod(v: i64, m: i64) -> i64 {
    ((v % m) + m) % m
}

fn family_of(a: i64) -> &'static str {
    if a < 12 {
        "H_POSITIONAL"
    } else if a < 24 {
        "H_ANGULAR"
    } else if a < 36 {
        "M_TRIANGULAR"
    } else {
        "M_SQUARE"
    }
}

fn structure_positions(a: i64, p: i64) -> Vec<i64> {
    match family_of(a) {
        "H_POSITIONAL" | "H_ANGULAR" => vec![p],
        "M_TRIANGULAR" => (0..3).map(|j| rmod(p + 4 * j, 12)).collect(),
        _ => (0..4).map(|j| rmod(p + 3 * j, 12)).collect(),
    }
}

fn crt(t: i64) -> i64 {
    rmod(9 * rmod(t, 4) + 4 * rmod(t, 3), 12)
}

fn main() {
    let args: Vec<String> = env::args().collect();
    if args.len() != 3 {
        eprintln!("Usage: hm_bridge <input_fixture.jsonl> <output.jsonl>");
        std::process::exit(2);
    }
    let input_path = &args[1];
    let output_path = &args[2];

    let raw = fs::read_to_string(input_path).expect("read fixture");
    let engine = HarmonicEngine::new();

    let mut out_rows: Vec<Value> = Vec::new();
    let mut n_discrete_ok = 0usize;
    let mut n_rows = 0usize;

    for line in raw.lines() {
        if line.trim().is_empty() {
            continue;
        }
        let rec: Value = serde_json::from_str(line).expect("parse register row");
        n_rows += 1;

        let eid = rec["execution_id"].as_i64().expect("execution_id");
        let alg_id_str = rec["algorithm_id"].as_str().expect("algorithm_id").to_string();
        let a = rec["algorithm_index"].as_i64().expect("algorithm_index");
        let d = rec["angular_index"].as_i64().expect("angular_index");
        let s = rec["first_lattice_coordinate"].as_i64().expect("s");
        let u = rec["second_lattice_coordinate"].as_i64().expect("u");

        // --- 1. Discrete re-derivation (BIND-V1 semantics, from binding.py source) ---
        let i = rmod(a, 12);
        let s1 = rmod(s + d, 12);
        let u1 = u; // BIND-V1: subdivision fixed
        let label = rmod(7 - s1 + u1, 12);
        let p = rmod(i + s1, 12);
        let positions = structure_positions(a, p);
        // Register convention (execute.py source semantics): relationship and
        // coordinate lists are per-position derivations in position order,
        // duplicates preserved — no sorting, no dedup.
        let anti: Vec<i64> = positions.iter().map(|t| rmod(t + 6, 12)).collect();
        let refl: Vec<i64> = positions.iter().map(|t| rmod(7 - t, 12)).collect();
        let elemental: Vec<i64> = positions.iter().map(|t| rmod(*t, 4)).collect();
        let modal: Vec<i64> = positions.iter().map(|t| rmod(*t, 3)).collect();
        let p_tuple: Vec<i64> = vec![p, rmod(p, 4), rmod(p, 3), rmod(p + 6, 12), rmod(7 - p, 12)];

        // Source-defined checks (identical predicates to execute.py)
        let id_formula_ok = 1728 * a + 144 * d + 12 * s + u + 1 == eid;
        let crt_ok = positions.iter().all(|t| crt(*t) == *t);
        let anti_inv_ok = positions.iter().all(|t| rmod(*t + 12, 12) == *t);
        let refl_inv_ok = positions.iter().all(|t| rmod(7 - rmod(7 - *t, 12), 12) == *t);
        let anchor_eq_ok = p == rmod(i + s + d, 12);
        let rk3_rec_ok = rmod(label - 7 + s1, 12) == u1;
        let checks_ok = id_formula_ok && crt_ok && anti_inv_ok && refl_inv_ok && anchor_eq_ok && rk3_rec_ok;

        // Compare re-derivation against recorded register fields
        let inter = &rec["intermediate_states"];
        let term = &rec["terminal_state"];
        let jv = |v: &Value| -> Vec<i64> {
            v.as_array().map(|arr| arr.iter().filter_map(|x| x.as_i64()).collect()).unwrap_or_default()
        };
        let recorded_positions = jv(&term["positions"]);
        let discrete_field_ok = jv(&inter["displaced_pair"]) == vec![s1, u1]
            && inter["rk3_label"].as_i64() == Some(label)
            && inter["anchor"].as_i64() == Some(p)
            && recorded_positions == positions
            && jv(&rec["antipodal_relationships"]) == anti
            && jv(&rec["reflective_relationships"]) == refl
            && jv(&rec["elemental_coordinates"]) == elemental
            && jv(&rec["modal_coordinates"]) == modal
            && jv(&rec["jigsaw_reconstruction"]) == recorded_positions.clone()
            && family_of(a) == rec["family"].as_str().unwrap_or("");
        let p_tuple_ok = match term.get("P_tuple") {
            Some(pt) => jv(pt) == p_tuple,
            None => true, // family without P_tuple in register
        };
        let discrete_ok = checks_ok && discrete_field_ok && p_tuple_ok;
        if discrete_ok {
            n_discrete_ok += 1;
        }

        // --- 2. Engine path: execution state -> continuous harmonic composition ---
        let theta_deg = 30.0 * (label as f64) + 2.5 * (u1 as f64);
        let theta_rad = theta_deg * std::f64::consts::PI / 180.0;
        let results = engine.compute_all_algorithms(theta_rad);
        assert_eq!(results.len(), 48, "engine must expose all 48 algorithms");
        let mut max_abs = f64::NEG_INFINITY;
        let mut max_alg = 0usize;
        let mut value_sum = 0.0f64;
        let values: Vec<f64> = results
            .iter()
            .map(|r| {
                if r.value.abs() > max_abs {
                    max_abs = r.value.abs();
                    max_alg = r.algorithm_id;
                }
                value_sum += r.value;
                r.value
            })
            .collect();

        out_rows.push(json!({
            "execution_id": eid,
            "algorithm_id": alg_id_str,
            "algorithm_index": a,
            "angular_index": d,
            "lattice": [s, u],
            "discrete_rederivation": {
                "displaced_pair": [s1, u1],
                "rk3_label": label,
                "anchor": p,
                "positions": positions,
                "antipodal": anti,
                "reflective": refl,
                "elemental": elemental,
                "modal": modal,
                "p_tuple": p_tuple,
                "source_checks": {
                    "id_formula": id_formula_ok,
                    "crt_reconstruction": crt_ok,
                    "antipode_involution": anti_inv_ok,
                    "reflection_involution": refl_inv_ok,
                    "anchor_equivariance": anchor_eq_ok,
                    "rk3_recovers_subdivision": rk3_rec_ok,
                },
                "matches_register": discrete_ok,
            },
            "engine": {
                "theta_deg": theta_deg,
                "harmonic_count": 48,
                "max_algorithm_id": max_alg,
                "max_abs_value": max_abs,
                "value_sum": value_sum,
                "values": values,
            }
        }));
    }

    let rendered: Vec<String> = out_rows
        .iter()
        .map(|v| serde_json::to_string(v).expect("serialize"))
        .collect();
    fs::write(output_path, rendered.join("\n") + "\n").expect("write output");
    println!(
        "hm_bridge: rows={} discrete_ok={} output={}",
        n_rows, n_discrete_ok, output_path
    );
    if n_discrete_ok != n_rows {
        eprintln!("DISCRETE_MISMATCH rows={} ok={}", n_rows, n_discrete_ok);
        std::process::exit(1);
    }
}
