#!/usr/bin/env python3
"""Import Vietnamese instructions from PR #53 into phrase-cache."""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE_PATH = ROOT / "generated/phrase-cache.json"
DATASET = ROOT / "public/dataset/data/exercises.json"
PR_REF = "pr53-vi:data/exercises.json"
REPO = ROOT / "public/dataset"


def load_pr53_exercises():
    raw = subprocess.check_output(["git", "-C", str(REPO), "show", PR_REF])
    return json.loads(raw)


def main():
    cache = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
    cache.setdefault("names", {})
    cache.setdefault("steps", {})

    local = json.loads(DATASET.read_text(encoding="utf-8"))
    pr53 = {ex["id"]: ex for ex in load_pr53_exercises()}
    local_by_id = {ex["id"]: ex for ex in local}

    step_updates = 0
    for ex_id, ex in local_by_id.items():
        pr = pr53.get(ex_id)
        if not pr:
            continue
        steps_en = ex["instruction_steps"]["en"]
        steps_vi = pr["instruction_steps"].get("vi") or []
        if len(steps_en) != len(steps_vi):
            continue
        for en, vi in zip(steps_en, steps_vi):
            if vi and vi != en and cache["steps"].get(en) != vi:
                cache["steps"][en] = vi
                step_updates += 1

    CACHE_PATH.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Imported {step_updates} step translations from PR #53")
    print(f"Cache now has {len(cache['steps'])} steps, {len(cache['names'])} names")


if __name__ == "__main__":
    main()
