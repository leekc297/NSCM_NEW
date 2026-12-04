# -*- coding: utf-8 -*-
"""plan 시험(쓰기 없음): 화면마다 asis_live_screen 의 input/event 단계 목록 행 수 ↔ scen_input/scen_event targets 중 동적 분기 수
   python -u plan_test.py [ID ...]   (생략 = scen_only_input.txt 가 있는 화면)"""
import csv, glob, os, sys
ROOT = r"C:\Projects\NSCM"; AL = os.path.join(ROOT, "tools", "AsisLive")
sys.path.insert(0, AL)
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding="utf-8", errors="replace")
    except Exception: pass
import asis_live_screen as S
import asis_live_scen_input as I
import asis_live_scen_event as E
csv.field_size_limit(10 ** 8)

ids = [a.upper() for a in sys.argv[1:]] or sorted(os.path.basename(os.path.dirname(p)) for p in glob.glob(os.path.join(ROOT, "Doc", "asislive", "*", "scen_only_input.txt")))
bad = 0
for mid in ids:
    with open(os.path.join(ROOT, "Doc", "asislive", mid, "scenarios_src.csv"), encoding="utf-8-sig", newline="") as f: rows = list(csv.DictReader(f))
    dyn = [{"id": r.get("scenario_id") or "", "entry": r.get("entry") or "", "ax": set((r.get("axes") or "").split("+"))} for r in rows if S.unit_of(r)[0] == "동적"]
    ti = I.targets(mid); te = E.targets(mid)
    t_in = {x["id"] for x in ti["input"]} | {i for l in ti["tab"].values() for i in l}
    t_ev = {x["id"] for k in ("scroll", "key", "paste") for l in te[k].values() for x in l}
    dids = {x["id"] for x in dyn}
    want = {"input": sorted(t_in & dids), "event": sorted(t_ev & dids)}
    if hasattr(S, "stage_lists"):
        got = S.stage_lists(mid, dyn)[0]
    else:
        got = {k: [x["id"] for x in dyn if S.RUN_KIND[k](x)] for k in ("input", "event")}
    for k in ("input", "event"):
        g = got.get(k); ok = g is not None and sorted(g) == want[k]
        bad += 0 if ok else 1
        print("%s %-7s %-5s 목록 %s행 · 대상 %d개 중 동적 %d개 · 목록 밖 동적 %d개 · 목록에만 %d개" % (
            "PASS" if ok else "FAIL", mid, k, "없음" if g is None else len(g), len(t_in if k == "input" else t_ev), len(want[k]),
            len(set(want[k]) - set(g or [])), len(set(g or []) - set(want[k]))))
print("결과 화면 %d · 불일치 %d" % (len(ids), bad))
sys.exit(1 if bad else 0)
