# -*- coding: utf-8 -*-
"""VMO 20261201083449_SELF 검증: 실자료를 임시 사본으로 복사하고 두 도구를 사본 루트에서 실행
  python run_copy.py <tag>   (tag = before | after)
"""
import os, sys, shutil, subprocess, hashlib, json, glob, tempfile, traceback

REPO = r"C:\Projects\NSCM"
TAG = sys.argv[1]
T = os.path.join(tempfile.gettempdir(), "vmo_83449_" + TAG)
shutil.rmtree(T, ignore_errors=True)
for mid in ("SSP0021", "SCP0028"):
    shutil.copytree(os.path.join(REPO, "Doc", "asislive", mid), os.path.join(T, "Doc", "asislive", mid))
    for sub in ("asis_live", "diff", os.path.join("eg", "popup")):
        s = os.path.join(REPO, "Doc", "verify", mid, sub)
        if os.path.isdir(s): shutil.copytree(s, os.path.join(T, "Doc", "verify", mid, sub))
os.makedirs(os.path.join(T, "tools", "Harness", "rules"))
shutil.copy(os.path.join(REPO, "tools", "Harness", "rules", "tobe_rule_registry.csv"), os.path.join(T, "tools", "Harness", "rules"))
OUT = ("scenario_matrix.csv", "scenario_compare.csv", "scenario_compare_summary.json")
for mid in ("SSP0021", "SCP0028"):
    for f in OUT:
        p = os.path.join(T, "Doc", "asislive", mid, f)
        if os.path.exists(p): os.remove(p)
# 모듈을 불러 P 를 사본 루트로 바꿔 실행(실제 폴더에 쓰지 않음)
sys.path.insert(0, os.path.join(REPO, "tools", "AsisLive"))
res = {"root": T}
for modname in ("asis_live_scen_matrix", "asis_live_scen_cmp"):
    m = __import__(modname)
    m.ROOT = T; m.P = lambda *a: os.path.join(T, *a)
    for mid in ("SSP0021", "SCP0028"):
        try:
            r = m.one(mid); res["%s %s" % (modname, mid)] = "rc 0 " + json.dumps(r, ensure_ascii=False)[:300]
        except Exception as e:
            res["%s %s" % (modname, mid)] = "rc 1 %s: %s @ %s" % (type(e).__name__, e, traceback.extract_tb(e.__traceback__)[-1].lineno)
for mid in ("SSP0021", "SCP0028"):
    for f in OUT:
        p = os.path.join(T, "Doc", "asislive", mid, f)
        res["file %s/%s" % (mid, f)] = hashlib.md5(open(p, "rb").read()).hexdigest() if os.path.exists(p) else "없음"
for k, v in res.items(): print(k, "=", v)
