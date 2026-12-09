# -*- coding: utf-8 -*-
"""asis_measure_fail.py 시험. 화면 2개(SCP0104, SSP0021) 고정 표본 행을 임시 폴더에 두고 분류 결과를 대조함.
표본 문구 출처(2026-12-09 확인):
  Doc/verify/SCP0104/_run_20261117_op7.log:309   btnItem · 실패 · ... control not found
  Doc/verify/SCP0104/_run_20261117_op7.log:393   [OK] ... 실패 0 (수집 안 함)
  tools/AsisLive/asis_live_screen.py:322         로컬 서버(8086) 미응답
  Doc/asislive/SSP0021/screen_bundle.json        rc 124 시간 초과 3600s — 자동화 런처 종료
  Doc/asislive/_summary.csv                      화면 열기 실패: no response within 180s (cmd=open)
  Doc/verify/SCP0005/_rowrun_r8_1.log:28         소량 기준 404건 이하 (수집 안 함)
  Doc/VMO_ROLES/4gl/RT20261208_232102_4gl_24_*.md GSCM.XIF.DW.WSL 미등록
실행: python tools/Role/4gl/test_asis_measure_fail.py
"""
import csv
import io
import json
import os
import shutil
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import asis_measure_fail as M  # noqa: E402

FAILS = []


def check(name, got, want):
    ok = got == want
    print("%s %s: %s%s" % ("PASS" if ok else "FAIL", name, got, "" if ok else " (기대 %s)" % (want,)))
    if not ok:
        FAILS.append(name)


def put(root, relpath, text):
    p = os.path.join(root, relpath)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with io.open(p, "w", encoding="utf-8-sig" if relpath.endswith(".csv") else "utf-8", newline="") as f:
        f.write(text)


FIX_HEAD = "fix_id,row_id,target,symptom,layer\n"
LED_HEAD = "row_id,kind,target,detail,verdict\n"

SCP0104_LOG = "\n".join([
    "[세부 4/7] diff_ingest.py",
    "[diff_ingest] SCP0104: 원장 ASIS_DIFF 180행 · 실패 3",                    # 1 런처 블록 밖, 런처 표지 없음 → 수집 안 함
    "[세부 5/7] asis_live_auto.py",
    "[asis_live_auto] SCP0104: IIS Express 8086 이미 기동 중(건드리지 않음)",
    "$ C:\\Python3.11.5\\python.exe C:\\Projects\\NSCM\\tools\\AsisLive\\asis_live_run.py SCP0104",
    "[실측 4] 버튼 분기 실행(팝업·메시지·Excel 기록 후 닫기)",
    "      btnItem · 실패 · 팝업 [] · 대화상자 0 · 호출 0 · Excel 0 — InvalidOperationException: click:btnItem failed: InvalidOperationException: control not found",  # 7 기타
    "[ERROR] 로컬 서버(8086) 미응답 — VM 🖥 AS-IS IIS Start 후 다시 실행",       # 8 서버 미기동
    "[OK] SCP0104 AS-IS 런처 실측 묶음 · 단계 18 · 실패 0 · 1082s",            # 9 실패 0 → 수집 안 함
    "[시간] asis_live_screen.py · 시작 16:25:18 · 1141.0s · rc=0",            # 10 rc=0 → 수집 안 함
    "[세부 7/7] judge.py",
    "EGN FAIL DELETE 버튼 조회 전 기대 PR_GET_MNU_BTN_AUTH_DIV 없음",           # 12 블록 밖 → 수집 안 함
    "[세부 8/31] asis_live_rows.py",
    "[asis_live_rows] SCP0104: 판정 안 함 — AS-IS 실구동 조건과 TO-BE 시험 조건이 같지 않음",
    "[시간] asis_live_rows.py · 시작 15:20:38 · 0.1s · rc=3",                 # 15 대조 단계 rc=3 → 수집 안 함
    "",
])

SSP0021_LOG = "\n".join([
    "[세부 5/7] asis_live_auto.py",
    "[실측 2] 조회 실행",
    "   [stderr] SqlException: Login failed for user 'gscm_dev'",            # 3 DB 연결
    "[시간] asis_live_screen.py · 시작 10:00:00 · 3600.0s · rc=124",         # 4 rc=124 → 기타
    "[세부 6/7] judge.py",
    "",
])


def build(root):
    put(root, "Doc/verify/_proof_backlog.md",
        "# t\n\n## 화면별\n\n| 화면 | 검사 단위 |\n|---|---|\n| SCP0104 | 1 |\n| SSP0021 | 1 |\n\n## 끝\n| XXX0001 | 1 |\n")
    put(root, "Doc/verify/SCP0104/fixlist.csv", FIX_HEAD
        + "FX-1,V-1,호출,AS-IS 런처 실측 실패: GSCM.XIF.DW.WSL/FoxDataService.svc HTTP 404,ASIS\n"      # 2 IIS 미등록 앱
        + "FX-2,V-2,Plant,\"[사용자판정] FAIL — 후보 누락\n두 줄 행\",DB_META\n")                      # 3 런처 표지 없음
    put(root, "Doc/verify/SCP0104/verify_ledger.csv", LED_HEAD
        + "V-13ae8086,E,TEAM_NAME,저장 실패 안내 문구,PASS\n"                                    # 2 8086 은 행 id → 수집 안 함
        + "V-x,J,화면,AS-IS 를 실제로 띄워 조회 · 소량 기준 404건 이하 · 판정필요,REVIEW\n"        # 3 실패 표지 없음
        + "V-y,B,Plan Month,AS-IS 런처 실측 cboVersion items 27건과도 같음 · 원 판정(ERROR),PASS\n"  # 4 낱말 ERROR 만 → 수집 안 함
        + "V-z,D,저장,사유: SP 미존재(TO-BE/AS-IS 실측) — convert-sp 후속,ERROR\n")              # 5 런처 실패 아님
    put(root, "Doc/verify/SCP0104/_run_op7.log", SCP0104_LOG)
    put(root, "Doc/verify/SCP0104/_asislive_sop_20261117.log",
        "[SCP0104] 그룹 ADMIN · Division 81_ST\n"
        "   OnClickSaveButton · 실패 · 팝업 [] · 대화상자 0 · 호출 0 · Excel 0 — InvalidOperationException: control not found\n"  # 2 기타
        "   btnColumn · 실행 · 팝업 ['SCM002_CAPAColumnPopup'] · 대화상자 0 · 호출 1 · Excel 0\n")
    put(root, "Doc/verify/SSP0021/fixlist.csv", FIX_HEAD)
    put(root, "Doc/verify/SSP0021/verify_ledger.csv", LED_HEAD
        + "V-9,B,조회,\"AS-IS 실측: FoxQuery 'SSP0021.GET_LIST' 미정의로 런처 조회 실패\",ERROR\n")  # 2 FoxQuery 미정의
    put(root, "Doc/verify/SSP0021/_run_a.log", SSP0021_LOG)
    put(root, ".vibe/logs/2026-12-01T10-00-00_ASIS_IIS.log",
        "Successfully registered URL \"http://localhost:8086/\" for site \"AsisLocal\"\n"
        + "IIS Express 시작 실패: 포트 8086 사용 중\n")                                       # 2 (공통) 서버 미기동
    put(root, ".vibe/logs/2026-12-01T10-00-00_other.log", "런처 실패\n")                       # 이름에 asis, iis 없음 → 안 읽음
    put(root, ".vibe/logs/run_verify_SSP0021_asislive_20261113.log",
        "[세부 5/7] asis_live_auto.py\n[asis_live_auto] SSP0021: [ERROR] 런처 세션 시작 실패: ORA-12541 TNS:no listener\n")  # 2 SSP0021 DB 연결
    put(root, ".vibe/logs/run_verify_SCP0028_asislive_20261113.log", "[asis_live_auto] SCP0028: 런처 실패\n")  # 대상 밖 화면 → 안 읽음
    put(root, "Doc/asislive/_summary.csv",
        "id,title,status,exit,why\n"
        + "SSP0021,t,FAIL,3,화면 열기 실패: no response within 180s (cmd=open)\n"             # 2 기타
        + "SCP0104,t,OK,0,\n"
        + "FP00608,t,FAIL,3,화면 DLL 없음\n")                                                   # 대상 밖 화면
    put(root, "Doc/asislive/SSP0021/screen_bundle.json", json.dumps({
        "status": "PARTIAL", "steps": [
            {"step": "기본 실측", "rc": 0, "note": ""},
            {"step": "조건식 값으로 실행", "rc": 124, "note": "시간 초과 3600s — 자동화 런처 종료"}]},
        ensure_ascii=False, indent=1))
    put(root, "Doc/asislive/SCP0104/screen_bundle.json", json.dumps({
        "status": "ERROR", "note": "로컬 서버(8086) 미응답 — VM 🖥 AS-IS IIS Start 후 다시 실행", "steps": []},
        ensure_ascii=False, indent=1))


WANT = {
    ("SCP0104", "Doc/verify/SCP0104/fixlist.csv:2"): "IIS 미등록 앱",
    ("SCP0104", "Doc/verify/SCP0104/_run_op7.log:7"): "기타",
    ("SCP0104", "Doc/verify/SCP0104/_run_op7.log:8"): "서버 미기동",
    ("SCP0104", "Doc/verify/SCP0104/_asislive_sop_20261117.log:2"): "기타",
    ("SCP0104", "Doc/asislive/SCP0104/screen_bundle.json:3"): "서버 미기동",
    ("SSP0021", "Doc/verify/SSP0021/verify_ledger.csv:2"): "FoxQuery 미정의",
    ("SSP0021", "Doc/verify/SSP0021/_run_a.log:3"): "DB 연결",
    ("SSP0021", "Doc/verify/SSP0021/_run_a.log:4"): "기타",
    ("(공통)", ".vibe/logs/2026-12-01T10-00-00_ASIS_IIS.log:2"): "서버 미기동",
    ("SSP0021", ".vibe/logs/run_verify_SSP0021_asislive_20261113.log:2"): "DB 연결",
    ("SSP0021", "Doc/asislive/_summary.csv:2"): "기타",
    ("SSP0021", "Doc/asislive/SSP0021/screen_bundle.json:10"): "기타",
}


def main():
    # 분류 규칙 단위 시험
    check("분류 404 앱", M.classify("GSCM.SCP.Popup.WSL 호출 (404) Not Found")[0], "IIS 미등록 앱")
    check("분류 서버", M.classify("WinError 10061 actively refused")[0], "서버 미기동")
    check("분류 FoxQuery", M.classify("FoxQuery SCP0104.GET_X 없음")[0], "FoxQuery 미정의")
    check("분류 DB", M.classify("ORA-12541 TNS:no listener")[0], "DB 연결")
    check("분류 기타", M.classify("control not found")[0], "기타")
    check("실패 0 제외", M.FAIL_RX.search("단계 18 · 실패 0 · 1082s"), None)
    check("행 id 8086 제외", M.LAUNCHER_RX.search("V-13ae8086,E,TEAM_NAME"), None)

    root = tempfile.mkdtemp(prefix="amf_")
    try:
        build(root)
        check("27화면 목록 읽기", M.screens_from_backlog(root), ["SCP0104", "SSP0021"])
        out = os.path.join(root, "out.csv")
        rc = M.main(["--root=" + root, "--out=" + out])
        check("종료코드", rc, 0)
        with io.open(out, encoding="utf-8-sig", newline="") as f:
            rows = list(csv.reader(f))
        check("머리", rows[0], ["화면ID", "파일:라인", "출처", "실패 문구", "원인 분류", "분류 근거"])
        got = {(r[0], r[1]): r[4] for r in rows[1:]}
        for k, v in sorted(WANT.items()):
            check("행 %s %s" % k, got.get(k), v)
        extra = sorted(set(got) - set(WANT))
        check("기대 밖 행", extra, [])
        sm = M.summarize([r for r in rows[1:]], ["SCP0104", "SSP0021"])
        check("건수", sm["rows"], 12)
        check("기타 비율", sm["etc_pct"], 41.7)
        rc2 = M.main(["--root=" + root, "--out=" + out, "--no-asislive"])
        with io.open(out, encoding="utf-8-sig", newline="") as f:
            n2 = len(list(csv.reader(f))) - 1
        check("--no-asislive 건수", (rc2, n2), (0, 9))
    finally:
        shutil.rmtree(root, ignore_errors=True)
    print("결과: FAIL %d건" % len(FAILS) if FAILS else "결과: 전부 PASS")
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(main())
