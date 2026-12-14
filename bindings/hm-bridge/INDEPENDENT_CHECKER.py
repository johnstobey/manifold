#!/usr/bin/env python3
"""INDEPENDENT checker for the C2 H/M bridge output (GI-INTEG-82944 W2).

Shares NO code path with the Rust bridge: discrete semantics re-derived here
from the GI-EXEC-82944 source specification (BIND-V1, RK-3, anchor shift,
structure positions) and the engine harmonic formula re-implemented here from
the engine source text:  H_n(theta) = sin(theta') * cos(12*theta') * phi**((n+1)/12)
with theta' = theta + (n%12)*30deg. Float tolerance 1e-9 (libm ULP safety);
all discrete fields exact.

Usage: python3 -I INDEPENDENT_CHECKER.py <fixture.jsonl> <output.jsonl>
"""
import json, math, sys

PHI = (1.0 + 5.0 ** 0.5) / 2.0

def rmod(v, m):
    return v % m

def family(a):
    return ("H_POSITIONAL" if a < 12 else "H_ANGULAR" if a < 24
            else "M_TRIANGULAR" if a < 36 else "M_SQUARE")

def positions_of(a, p):
    if a < 24:
        return [p]
    if a < 36:
        return [rmod(p + 4 * j, 12) for j in range(3)]
    return [rmod(p + 3 * j, 12) for j in range(4)]

def main(fixture, output):
    inp = {}
    for line in open(fixture, encoding="utf-8"):
        if line.strip():
            r = json.loads(line)
            inp[r["execution_id"]] = r
    rows = [json.loads(l) for l in open(output, encoding="utf-8") if l.strip()]
    assert len(rows) == len(inp) == 48, (len(rows), len(inp))

    errors = []
    for o in rows:
        r = inp[o["execution_id"]]
        a, d, s, u = (r["algorithm_index"], r["angular_index"],
                      r["first_lattice_coordinate"], r["second_lattice_coordinate"])
        eid = r["execution_id"]
        i, s1, u1, label, p = rmod(a, 12), rmod(s + d, 12), u, None, None
        label = rmod(7 - s1 + u1, 12)
        p = rmod(i + s1, 12)
        pos = positions_of(a, p)
        dr = o["discrete_rederivation"]
        exp = {
            "displaced_pair": [s1, u1], "rk3_label": label, "anchor": p,
            "positions": pos,
            "antipodal": [rmod(t + 6, 12) for t in pos],
            "reflective": [rmod(7 - t, 12) for t in pos],
            "elemental": [rmod(t, 4) for t in pos],
            "modal": [rmod(t, 3) for t in pos],
        }
        for k, v in exp.items():
            if dr[k] != v:
                errors.append(f"eid {eid} field {k}: {dr[k]} != {v}")
        checks = {
            "id_formula": 1728 * a + 144 * d + 12 * s + u + 1 == eid,
            "crt": all(rmod(9 * rmod(t, 4) + 4 * rmod(t, 3), 12) == t for t in pos),
            "anti_inv": all(rmod(t + 12, 12) == t for t in pos),
            "refl_inv": all(rmod(7 - rmod(7 - t, 12), 12) == t for t in pos),
            "anchor_eq": p == rmod(i + s + d, 12),
            "rk3_rec": rmod(label - 7 + s1, 12) == u1,
        }
        if not all(checks.values()):
            errors.append(f"eid {eid} checks {checks}")
        # recorded register fields must equal the checker's own derivation
        if (r["intermediate_states"]["rk3_label"] != label
                or r["intermediate_states"]["anchor"] != p
                or r["terminal_state"]["positions"] != pos):
            errors.append(f"eid {eid} register-vs-checker mismatch")

        eng = o["engine"]
        theta_deg = 30.0 * label + 2.5 * u1
        if abs(eng["theta_deg"] - theta_deg) > 1e-12:
            errors.append(f"eid {eid} theta_deg {eng['theta_deg']} != {theta_deg}")
        if eng["harmonic_count"] != 48:
            errors.append(f"eid {eid} harmonic_count {eng['harmonic_count']}")
        theta = math.radians(theta_deg)
        vals = eng["values"]
        if len(vals) != 48:
            errors.append(f"eid {eid} values len {len(vals)}")
        for n in range(48):
            tp = theta + (n % 12) * math.pi / 6.0
            expected = math.sin(tp) * math.cos(12.0 * tp) * (PHI ** ((n + 1) / 12.0))
            if abs(vals[n] - expected) > 1e-9:
                errors.append(f"eid {eid} alg {n+1}: {vals[n]} != {expected}")
        max_abs = max(abs(v) for v in vals)
        max_alg = max(range(48), key=lambda n: abs(vals[n])) + 1
        if abs(eng["max_abs_value"] - max_abs) > 1e-12:
            errors.append(f"eid {eid} max_abs {eng['max_abs_value']} != {max_abs}")
        if eng["max_algorithm_id"] != max_alg:
            errors.append(f"eid {eid} max_alg {eng['max_algorithm_id']} != {max_alg}")
        if abs(eng["value_sum"] - sum(vals)) > 1e-9:
            errors.append(f"eid {eid} value_sum mismatch")

    print(f"CHECKER rows={len(rows)} errors={len(errors)}")
    if errors:
        for e in errors[:20]:
            print("ERROR:", e)
        print("INDEPENDENT_CHECKER: FAIL")
        sys.exit(1)
    print("INDEPENDENT_CHECKER: PASS")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
