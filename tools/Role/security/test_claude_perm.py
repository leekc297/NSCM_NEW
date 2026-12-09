# -*- coding: utf-8 -*-
"""claude_perm.py 시험. 실행: python tools/Role/security/test_claude_perm.py

가짜 저장소(임시 폴더)에 VibeManager js 1개(bypass 기본값 변수를 받는 CLI 1줄, acceptEdits CLI 1줄)를 만들고
1) settings deny 0건 = bypass 줄 high 1건, acceptEdits 줄 low
2) settings deny 1건 = 같은 bypass 줄 low, high 0건
3) --permission-mode 변수 인자는 앞 줄 변수 정의의 모드를 따름
4) 주석 줄, test 이름 파일은 행 0건
을 확인함.
"""
import csv
import json
import os
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import claude_perm  # noqa: E402

JS = "\n".join([
    "const READ_TOOLS = 'Read,Glob,Grep';",
    "// '--permission-mode', 'bypassPermissions' 주석 줄은 세지 않음",
    "function run(p) {",
    "  const mode = p.override || 'bypassPermissions';",
    "  const a = ['-p', '--permission-mode', mode, '--allowedTools', 'Read,Edit'];",
    "  return a;",
    "}",
    "function ro() { return ['-p', '--permission-mode', 'acceptEdits', '--allowedTools', READ_TOOLS]; }",
    "",
])


def make(root, deny):
    vm = os.path.join(root, "tools", "VibeManager")
    os.makedirs(vm)
    os.makedirs(os.path.join(root, ".claude"))
    with open(os.path.join(vm, "workbench.js"), "w", encoding="utf-8") as f:
        f.write(JS)
    with open(os.path.join(vm, "test-x.js"), "w", encoding="utf-8") as f:
        f.write("const m = 'bypassPermissions'; const permissionMode = m;\n")
    d = {"permissions": {"allow": ["Read"], "deny": deny}, "hooks": {}}
    with open(os.path.join(root, ".claude", "settings.json"), "w", encoding="utf-8") as f:
        json.dump(d, f)


def run_case(deny):
    with tempfile.TemporaryDirectory() as td:
        make(td, deny)
        out = os.path.join(td, "o.csv")
        claude_perm.main(["--root", td, "--out", out])
        with open(out, encoding="utf-8-sig") as f:
            return list(csv.DictReader(f))


def main():
    fails = []
    r0 = run_case([])
    byline = {r["파일:라인"]: r for r in r0}
    high = [r for r in r0 if r["위험도"] == "high"]
    if len(high) != 1 or high[0]["파일:라인"] != "tools/VibeManager/workbench.js:5":
        fails.append("deny 0건 high 1건(workbench.js:5) 기대, 결과 %s" % [r["파일:라인"] for r in high])
    r5 = byline.get("tools/VibeManager/workbench.js:5")
    if not r5 or r5["bypass"] != "Y" or "mode 변수" not in r5["비고"] or r5["위험도"] != "high":
        fails.append("workbench.js:5 변수 모드 bypass Y 기대, 결과 %s" % r5)
    if "tools/VibeManager/workbench.js:4" in byline:
        fails.append("모드 글자만 있고 권한 인자 없는 변수 정의 줄이 행으로 나옴")
    r8 = byline.get("tools/VibeManager/workbench.js:8")
    if not r8 or r8["위험도"] != "low" or r8["허용 도구"] != "Read,Glob,Grep":
        fails.append("workbench.js:8 acceptEdits low, 상수 풀이 기대, 결과 %s" % r8)
    if "tools/VibeManager/workbench.js:2" in byline:
        fails.append("주석 줄이 행으로 나옴")
    if any("test-x.js" in k for k in byline):
        fails.append("test 이름 파일이 행으로 나옴")

    r1 = run_case(["Bash(rm *)"])
    h1 = [r for r in r1 if r["위험도"] == "high"]
    rb = {r["파일:라인"]: r for r in r1}.get("tools/VibeManager/workbench.js:5")
    if h1 or not rb or rb["위험도"] != "low" or not rb["deny 적용"].startswith("Y"):
        fails.append("deny 1건 = bypass 줄 low 기대, 결과 high %d, 줄 %s" % (len(h1), rb))

    if fails:
        print("FAIL %d" % len(fails))
        for x in fails:
            print(" -", x)
        return 1
    print("PASS 6/6 (high 1건 판정, 변수 모드, 상수 풀이, 주석 제외, test 파일 제외, deny 있으면 low)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
