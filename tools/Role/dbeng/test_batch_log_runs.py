"""role-dbeng-batch-log-runs SKILL.md 3절 규칙으로 진행순서 표 3행 보정 값을 다시 계산해 비교함.
실행: python tools/Role/dbeng/test_batch_log_runs.py
"""
import itertools
import json
import sys
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

HERE = Path(__file__).resolve().parent


def to_min(mmss: str) -> Decimal:
    m, s = mmss.split(":")
    return Decimal(int(m)) + Decimal(int(s)) / Decimal(60)


def r1(v: Decimal) -> str:
    return str(v.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))


def calc(descs):
    mins = [to_min(d) for d in descs]
    return {"avg": r1(sum(mins) / len(mins)), "max": r1(max(mins)), "recent": r1(mins[-1])}


def main() -> int:
    fx = json.loads((HERE / "batch_log_runs_fixture.json").read_text(encoding="utf-8"))
    fail = 0
    for row in fx["rows"]:
        if "end_desc" in row:
            cases = [row["end_desc"]]
        else:
            cases = [list(c) for c in itertools.product(row["end_desc_values"], repeat=row["runs"])
                     if set(c) == set(row["end_desc_values"])]
        bad = [(c, calc(c)) for c in cases if calc(c) != row["expect"]]
        status = "PASS" if not bad else "FAIL"
        fail += bool(bad)
        sample = calc(cases[0])
        print(f"{status} 순위 {row['rank']} {row['target']} 경우 {len(cases)} 계산 {sample} 기대 {row['expect']}")
        for c, got in bad[:3]:
            print(f"  어긋남 {c} → {got}")
    print("결과", "PASS" if fail == 0 else f"FAIL {fail}행")
    return 1 if fail else 0


if __name__ == "__main__":
    sys.exit(main())
