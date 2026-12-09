"""Verify the pinned pilot source deltas and the standalone RMS proof imports."""
import argparse
import json
from pathlib import Path
import re
import subprocess


def git(root, *args):
    return subprocess.check_output(["git", "-C", str(root), *args], text=True).strip()


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("manifold", type=Path)
parser.add_argument("suite", type=Path)
args = parser.parse_args()
landed = "86c76f33a35adb092dc26373126a66f3502105c0"
candidate = "3b730a9de6c0e942deb1d5f685ddcb9789ff18ac"
campus_base = "370b2845b3e00f314b96ea0faac6f9b5ca223ec4"
campus_turn4 = "62ebbfebaec2234a530c53e00c4220bf8e1a6be5"
campus_prefix = "specs/004-spacetime-geometric-campus/gi-rrjm-03/turn-"
suite_delta = git(args.suite, "diff", "--name-only", landed, candidate).splitlines()
campus_delta = git(args.manifold, "diff", "--name-only", campus_base, campus_turn4).splitlines()
assert len(suite_delta) == 6 and all(p.startswith("contracts/GK-RMS-INTEG-01/") for p in suite_delta)
assert len(campus_delta) == 5 and all(p.startswith(campus_prefix+"4/") for p in campus_delta)

proof = "execution/RGA-01/RMS/proof/"
files = git(args.suite, "ls-tree", "-r", "--name-only", landed, "--", proof).splitlines()
modules = {Path(file).stem: file for file in files if file.endswith(".lean")}
proof_imports = {}
for module, file in sorted(modules.items()):
    source = git(args.suite, "show", f"{landed}:{file}")
    imports = [name for line in re.findall(r"^\s*import\s+([^\n]+)", source, re.M) for name in line.split()]
    assert all(name in modules for name in imports), (file, imports)
    proof_imports[module] = imports
assert modules.keys() == {"ClosedRingZ12", "HarmonicBaseline", "RMSProof", "RMSBackward", "Audit"}

print(json.dumps({"tag": "Source-stated", "suite_landed": landed, "suite_candidate": candidate,
                  "suite_candidate_delta": suite_delta, "manifold_turn_4_delta": campus_delta,
                  "rms_direct_imports": proof_imports}, indent=2))
