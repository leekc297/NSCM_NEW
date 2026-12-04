# -*- coding: utf-8 -*-
"""asis_live_scen_run.py --only= 계획 출력 시험: 목록 행 수 ↔ 실행 분기 수 (2026-12-03)"""
import os, subprocess, sys, time
ROOT = r"C:\Projects\NSCM"
T = os.path.join(ROOT, "tools", "AsisLive", "asis_live_scen_run.py")
print(time.strftime("%Y-%m-%d %H:%M:%S"), flush=True)
for m in ["SCP0005", "SCP0028", "SSP0014", "SSP0005", "DMF0042"]:
    for k, opt in (("run", []), ("conds", ["--conds"]), ("cells", ["--cells"])):
        rel = "Doc/asislive/%s/scen_only_%s.txt" % (m, k)
        p = os.path.join(ROOT, *rel.split("/"))
        n = len([x for x in open(p, encoding="utf-8-sig") if x.strip()]) if os.path.exists(p) else None
        r = lambda extra: subprocess.run([sys.executable, "-u", T, m] + opt + extra + ["--plan"], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", timeout=60)
        a = r([]); b = r(["--only=" + rel])
        pick = lambda s: " / ".join(x.strip() for x in s.stdout.splitlines() if "계획" in x or "only" in x) + ((" rc=%d ERR=%s" % (s.returncode, s.stderr.strip()[-200:])) if s.returncode else "")
        print("== %s %s 목록행=%s" % (m, k, n)); print("   전체: " + pick(a)); print("   only: " + pick(b), flush=True)
