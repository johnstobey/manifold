"""Check native outputs from the predeclared positive and negative PV/1 inputs."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import runpy
import subprocess
import tempfile


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run_check(runtime, lane, fixtures):
    binary = runtime / "codex-native"
    hashes = {"binary": sha(binary), "positive_spec": sha(fixtures / "SPEC.json"),
              "negative_spec": sha(fixtures / "REJECT.json"), "text": sha(fixtures / "text.txt")}
    report = json.loads((lane / "report.json").read_bytes())
    rejected = json.loads((lane / "reject.json").read_bytes())
    assert report["engine"]["binary_sha256"] == hashes["binary"]
    assert rejected["engine"]["binary_sha256"] == hashes["binary"]
    assert report["spec_sha256"] == hashes["positive_spec"]
    assert rejected["spec_sha256"] == hashes["negative_spec"]
    assert report["sources"]["S"]["sha256"] == hashes["text"]
    assert report["summary"] == {"PASS": 2, "FAIL": 0, "ERROR": 0}
    assert rejected["summary"] == {"PASS": 0, "FAIL": 1, "ERROR": 0}
    assert not list((lane / "reject-z12x").glob("*.z12x"))
    assert [claim["id"] for claim in report["claims"]] == ["opp", "sq"]
    expected = {
        "opp": [(0, 6, 6, 200, 195)],
        "sq": [(1, 4, 3, 200, 207), (4, 7, 3, 207, 214),
               (7, 10, 3, 214, 221), (10, 1, 3, 221, 228)],
    }
    validate = runpy.run_path(str(runtime / "z12x_bridge.py"))["validate"]
    traces = {}
    for claim in report["claims"]:
        key = claim["id"]
        witness = claim["witness"]
        assert claim["status"] == "PASS" and witness["status"] == "AGREE"
        with tempfile.TemporaryDirectory() as work:
            request = Path(work) / "input.txt"
            request.write_text(witness["obsidian"], encoding="utf-8")
            native = subprocess.run([str(binary), "--language", "obsidian", "--input", str(request)],
                                    capture_output=True, check=True)
        steps = json.loads(native.stdout)["steps"]
        trace = [tuple(step[field] for field in ("before", "after", "delta", "atp_before", "atp_after"))
                 for step in steps]
        assert trace == expected[key] and all(step["anchor_matches"] for step in steps)
        assert [(step["before"], step["after"], step["delta"], step["atp_delta"])
                for step in witness["engine_steps"]] == [(a,b,d,v-u) for a,b,d,u,v in trace]
        rk3 = lane / "rk3" / (key + ".rk3")
        z12x = lane / "z12x" / (key + ".z12x")
        overlay = z12x.read_text(encoding="utf-8")
        validated = validate(overlay)
        declared_spec = re.search(r'\(spec-sha256 "([0-9a-f]{64})"\)', overlay)
        assert declared_spec and declared_spec[1] == hashes["positive_spec"]
        assert validated["engine_status"] == "AGREE" and validated["steps"] == len(trace)
        assert validated["rk3_sha256"] == witness["rk3_sha256"] == sha(rk3)
        assert claim["z12x"]["sha256"] == sha(z12x)
        traces[key] = {"trace": trace, "rust_stdout_sha256": hashlib.sha256(native.stdout).hexdigest(),
                       "rk3_sha256": sha(rk3), "z12x_sha256": sha(z12x)}
    return {"hashes": hashes, "traces": traces,
            "positive_report_sha256": sha(lane / "report.json"),
            "negative_report_sha256": sha(lane / "reject.json")}


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("bundled_runtime", type=Path)
parser.add_argument("bundled_output", type=Path)
parser.add_argument("rebuilt_runtime", type=Path)
parser.add_argument("rebuilt_output", type=Path)
args = parser.parse_args()
fixtures = Path(__file__).resolve().parent / "runtime-fixture"
bundled = run_check(args.bundled_runtime, args.bundled_output, fixtures)
rebuilt = run_check(args.rebuilt_runtime, args.rebuilt_output, fixtures)
assert bundled["hashes"]["binary"] != rebuilt["hashes"]["binary"]
assert bundled["traces"] == rebuilt["traces"]
print(json.dumps({"tag": "Source-stated", "bundled": bundled, "rebuilt": rebuilt}, indent=2))
