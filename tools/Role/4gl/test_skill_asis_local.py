# -*- coding: utf-8 -*-
"""role-4gl-asis-local SKILL.md 근거 시험 (2026-12-08)

  사용: python tools/Role/4gl/test_skill_asis_local.py [SKILL.md 경로]
  기본 대상: .claude/skills/role-4gl-asis-local/SKILL.md, 없으면 tools/Role/4gl/skills/role-4gl-asis-local/SKILL.md
  시험: ① 머리 name, description ② 본문 백틱 경로 존재 ③ 인용 파일:라인 값 일치
  종료코드: 0 통과, 1 FAIL. 파일 읽기만 함.
"""
import os, re, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
for s in (sys.stdout, sys.stderr):
    try: s.reconfigure(encoding="utf-8", errors="replace")
    except Exception: pass

CANDS = [os.path.join(ROOT, ".claude", "skills", "role-4gl-asis-local", "SKILL.md"),
         os.path.join(ROOT, "tools", "Role", "4gl", "skills", "role-4gl-asis-local", "SKILL.md")]

# (파일, 줄, 줄에 있어야 하는 문자열)
LINE_FACTS = [
    ("GSCM/02.Launcher/GSCM.Launcher/bin/Debug/ClientConfig.xml", 5, 'baseUrl="http://localhost:8086/"'),
    ("GSCM/02.Launcher/GSCM.Launcher/ClientConfig.xml", 5, 'baseUrl="http://165.244.95.186/"'),
    ("GSCM/02.Launcher/GSCM.Launcher/GSCM.Launcher.csproj", 114, '<Content Include="ClientConfig.xml">'),
    ("GSCM/02.Launcher/GSCM.Launcher/GSCM.Launcher.csproj", 115, "PreserveNewest"),
    ("tools/AsisLocal/make_local_wsl.py", 15, '"GSCM", "04.WSL"'),
    ("tools/AsisLocal/make_local_wsl.py", 16, '"_asis_local", "04.WSL"'),
    ("tools/AsisLocal/make_local_wsl.py", 70, "apps.txt"),
    ("tools/AsisLocal/make_local_wsl.py", 73, '"nobin"'),
    ("GSCM/_asis_local/apps.txt", 12, "GSCM.QA.Common.WSL|"),
    ("GSCM/_asis_local/apps.txt", 19, "GSCM.SCP.Popup.WSL|"),
    ("GSCM/_asis_local/apps.txt", 23, "GSCM.XIF.DW.WSL|"),
    ("GSCM/_asis_local/applicationhost.config", 178, "*:8086:localhost"),
    ("tools/AsisLocal/asis_iis.cmd", 9, "/site:AsisLocal"),
    ("tools/AsisLocal/audit_foxquery.py", 18, "foxquery_missing.csv"),
    ("tools/AsisLocal/gen_foxquery_supplement.py", 18, '"_asis_local", "04.WSL", "FoxQuery"'),
    ("tools/AsisLocal/gen_foxquery_supplement.py", 19, '"--apply"'),
    ("tools/AsisLocal/gen_foxquery_supplement.py", 29, "foxquery_missing.csv"),
    ("tools/AsisLocal/skip_licx.targets", 5, '<EmbeddedResource Remove="**\\*.licx" />'),
    ("GSCM/_build_logs/build11_scp0041.log", 3378, "lc.exe"),
    ("GSCM/_build_logs/build11_scp0041.log", 3449, "오류 1개"),
    ("GSCM/_build_logs/build12_scp0041.log", 228, "오류 0개"),
    ("tools/AsisLocal/asis_env_check.py", 27, "PORT = 8086"),
    ("tools/AsisLocal/asis_env_check.py", 65, '"localhost:%d" % PORT'),
]

fails = []
def chk(ok, msg):
    print("[%s] %s" % ("OK" if ok else "FAIL", msg), flush=True)
    if not ok: fails.append(msg)

def lines_of(rel):
    return open(os.path.join(ROOT, rel), encoding="utf-8-sig", errors="replace").read().splitlines()

def main():
    skill = sys.argv[1] if len(sys.argv) > 1 else next((p for p in CANDS if os.path.isfile(p)), CANDS[0])
    chk(os.path.isfile(skill), "SKILL 파일 " + os.path.relpath(skill, ROOT))
    if not os.path.isfile(skill):
        return 1
    txt = open(skill, encoding="utf-8").read()
    m = re.match(r"---\n(.*?)\n---\n", txt, re.S)
    head = m.group(1) if m else ""
    chk(re.search(r"^name:\s*role-4gl-asis-local\s*$", head, re.M) is not None, "머리 name")
    chk(re.search(r"^description:\s*\S", head, re.M) is not None, "머리 description")
    # 본문 백틱 경로(GSCM/, tools/ 로 시작) 존재
    paths = sorted(set(p.split(":")[0] for p in re.findall(r"`((?:GSCM|tools)/[^`\s]+?)`", txt)))
    for p in paths:
        if "<" in p: continue
        chk(os.path.exists(os.path.join(ROOT, p)), "경로 존재 " + p)
    # 인용 값 일치
    for rel, ln, want in LINE_FACTS:
        try:
            ls = lines_of(rel)
            got = ls[ln - 1] if len(ls) >= ln else ""
            chk(want in got, "%s:%d 에 %s" % (rel, ln, want))
        except OSError as e:
            chk(False, "%s 읽기 실패 %s" % (rel, e))
    # apps.txt bin/nobin 건수, applicationhost 에 nobin 앱 없음
    apps = [l.split("|") for l in lines_of("GSCM/_asis_local/apps.txt") if l.strip()]
    nb = sorted(a[0] for a in apps if a[-1].strip() == "nobin")
    chk(sum(1 for a in apps if a[-1].strip() == "bin") == 20, "apps.txt bin 20줄")
    chk(nb == ["GSCM.QA.Common.WSL", "GSCM.SCP.Popup.WSL", "GSCM.XIF.DW.WSL"], "apps.txt nobin 3개 " + ",".join(nb))
    host = "\n".join(lines_of("GSCM/_asis_local/applicationhost.config"))
    chk(not any(("/" + n + '"') in host for n in nb), "applicationhost.config 에 nobin 앱 등록 없음")
    chk(len(re.findall(r'<application path="/GSCM\.[^"]+\.WSL"', host)) == 20, "applicationhost.config WSL 앱 20개")
    print("결과: FAIL %d건" % len(fails))
    return 1 if fails else 0

if __name__ == "__main__":
    sys.exit(main())
