"""batch_duration_rank.py 시험.

1) 2026-12-04 1545 회신 고정 입력으로 표를 만들어 진행순서_20261204.md 1~13위 9칸과 대조함
2) 보정 규칙 자기 시험(합성 회차): END 설명 [분:초] 우선, 첫 START ~ END 계산, START 2번 묶음, 같은 값 같은 순위
실행: python tools/Role/dbeng/test_batch_duration_rank.py
"""
import json
import sys
import tempfile
from datetime import datetime
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import batch_duration_rank as bdr  # noqa: E402

FIXTURE = HERE / "batch_duration_rank_fixture_20261204_1545.json"
KEYS = ["rank", "target", "runs", "avg", "max", "last", "err", "open", "note"]


def parse_table(md: str) -> list[dict]:
    rows = []
    for ln in md.splitlines():
        if ln.startswith("| ") and not ln.startswith("| 순위"):
            rows.append(dict(zip(KEYS, [c.strip() for c in ln.strip().strip("|").split("|")])))
    return rows


def case_1545() -> int:
    fx = json.loads(FIXTURE.read_text(encoding="utf-8"))
    with tempfile.TemporaryDirectory() as td:
        out = Path(td) / "out.md"
        rc = bdr.main(["--json", str(FIXTURE), "--out", str(out)])
        if rc != 0:
            print(f"FAIL 생성기 종료 코드 {rc}")
            return 1
        got = parse_table(out.read_text(encoding="utf-8"))
    fail = 0
    for i, exp in enumerate(fx["expect_top13"]):
        g = got[i] if i < len(got) else {}
        diff = [k for k in KEYS if g.get(k) != exp[k]]
        fail += bool(diff)
        print(("PASS" if not diff else "FAIL"), f"{exp['rank']}위 {exp['target']}",
              "" if not diff else " ".join(f"{k}: 기대 {exp[k]!r} 결과 {g.get(k)!r}" for k in diff))
    print(f"1545 회신 대조 1~13위: 일치 {13 - fail}/13, 생성 행 {len(got)}")
    return fail


def T(h, m, s=0):
    return datetime(2026, 12, 1, h, m, s)


def case_rules() -> int:
    fail = 0

    def check(label, cond, detail=""):
        nonlocal fail
        fail += not cond
        print(("PASS" if cond else "FAIL"), label, detail)

    # END 설명 [분:초] 가 START ~ END 보다 먼저
    r = bdr.Run(start=T(10, 0), end=T(10, 9), end_type="END", end_mmss=bdr.mmss_from_desc("Process Complete [02:30]"))
    check("END 설명 [분:초] 우선", bdr.run_minutes(r) == bdr.Decimal("2.5") and r.method == "desc", str(bdr.run_minutes(r)))
    # 설명 없음 → 첫 START ~ END 초 단위
    r = bdr.Run(start=T(10, 0, 0), end=T(10, 1, 30), end_type="END")
    check("첫 START ~ END 계산", bdr.run_minutes(r) == bdr.Decimal("1.5") and r.method == "start_end")
    # 대괄호 없는 시각은 [분:초] 로 읽지 않음
    check("시각 13:29:12 를 소요로 읽지 않음", bdr.mmss_from_desc("13:29:12 END") == "")
    # 호출 1번 START 2번: 첫 START(END 없음) 10초 뒤 START → END
    t = bdr.Target("P", runs=[bdr.Run(start=T(9, 0, 0)), bdr.Run(start=T(9, 0, 10), end=T(9, 4, 0), end_type="END")])
    s = bdr.summarize(t, 60, set())
    check("START 2번 묶어 1회차", s["runs"] == 1 and s["open"] == 0 and str(s["avg"]) == "4.0", str(s))
    # 간격이 길면 묶지 않고 미종료 1회차로 남김
    t = bdr.Target("P", runs=[bdr.Run(start=T(9, 0, 0)), bdr.Run(start=T(11, 0, 0), end=T(11, 4, 0), end_type="END")])
    s = bdr.summarize(t, 60, set())
    check("간격 2시간 START 는 묶지 않음", s["runs"] == 2 and s["open"] == 1, str(s))
    # 프로그램 지정이면 간격과 무관하게 묶음
    s = bdr.summarize(t, 60, {"P"})
    check("--double-start 지정 대상은 묶음", s["runs"] == 1 and str(s["avg"]) == "124.0", str(s))
    # ERROR 회차는 오류 회차, 소요에 포함
    t = bdr.Target("Q", runs=[bdr.Run(start=T(8, 0), end=T(8, 3), end_type="ERROR")])
    s = bdr.summarize(t, 60, set())
    check("ERROR 회차 집계", s["err"] == 1 and s["done"] == 1)
    # 같은 평균, 같은 최대 = 같은 순위, 다음 순위 건너뜀
    tm = {n: bdr.Target(n, summary={"runs": 1, "done_runs": 1, "avg_min": a, "max_min": m, "last_min": m})
          for n, a, m in [("A", "1.0", "1.0"), ("B", "1.0", "1.0"), ("C", "0.5", "0.5")]}
    rows = bdr.rank_rows(["C", "B", "A", "Z"], tm, 60, set())
    got = [(s["target"], s["rank"]) for s in rows]
    check("같은 값 같은 순위", got == [("A", 1), ("B", 1), ("C", 3), ("Z", 4)], str(got))
    # [L2] 탭 구분 txt + [L1] END 설명 csv 입력 경로
    with tempfile.TemporaryDirectory() as td:
        runs = Path(td) / "l2.txt"
        runs.write_text("PROGRAM_NAME\tSTART_DATE\tEND_DATE\tEND_TYPE\tELAPSED_MIN\n"
                        "PR_X\t2026-12-01 09:00:00\t2026-12-01 09:05:00\tEND\t5\n"
                        "PR_X\t2026-12-01 10:00:00\t\t\t\n", encoding="utf-8")
        desc = Path(td) / "l1.csv"
        desc.write_text("PROGRAM_NAME,EVENT_DATE,DESCRIPTION\nPR_X,2026-12-01 09:05:00,Done [03:00]\n", encoding="utf-8")
        out = Path(td) / "o.md"
        rc = bdr.main(["--runs", str(runs), "--end-desc", str(desc), "--targets", "PR_X,PR_Y",
                       "--domain", "SCP", "--date", "20261201", "--out", str(out)])
        got = parse_table(out.read_text(encoding="utf-8")) if rc == 0 else []
        check("txt, csv 입력 경로", rc == 0 and got[0]["avg"] == "3.0" and got[0]["open"] == "1"
              and got[0]["note"] == "END 설명 03:00" and got[1]["target"] == "PR_Y", str(got))
    return fail


def main() -> int:
    f1 = case_1545()
    f2 = case_rules()
    print("결과", "PASS" if not (f1 or f2) else f"FAIL 대조 {f1}행, 규칙 {f2}건")
    return 1 if (f1 or f2) else 0


if __name__ == "__main__":
    sys.exit(main())
