# -*- coding: utf-8 -*-
"""AS-IS 실측(런처) 실패 기록 모음 (RT20261209_073122_4gl_60).

입력(읽기만 함)
  1. Doc/verify/<화면ID>/fixlist.csv            행마다 런처 표지 + 실패 표지가 같이 있는 행
  2. Doc/verify/<화면ID>/verify_ledger.csv      CheckList 원장. 같은 조건
  3. Doc/verify/<화면ID>/*.log                  run_verify 실행 로그 안 런처 실측 블록(asis_live_*.py 단계)의 실패 줄
  4. .vibe/logs/ 파일 이름에 asis, IIS 가 든 로그  런처, IIS Express 실행 로그의 실패 줄
  5. Doc/asislive/_summary.csv                  런처 일괄 표 status FAIL, ERROR 행
  6. Doc/asislive/<화면ID>/screen_bundle.json    런처 묶음 기록 status ERROR note, rc 0 아닌 단계
  5, 6 은 --no-asislive 로 뺄 수 있음.

출력
  Doc/VMO_ROLES/4gl/asis_measure_fail.csv
  열: 화면ID, 파일:라인, 출처, 실패 문구, 원인 분류, 분류 근거
  원인 분류: 서버 미기동, IIS 미등록 앱, FoxQuery 미정의, DB 연결, 기타

사용
  python tools/Role/4gl/asis_measure_fail.py                 27화면(_proof_backlog.md 화면별 표)
  python tools/Role/4gl/asis_measure_fail.py SCP0104 SSP0021 지정 화면만
  python tools/Role/4gl/asis_measure_fail.py --json          요약을 JSON 한 줄로 출력
종료코드 0 정상, 2 대상 화면 0개
"""
import csv
import glob
import io
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
OUT_REL = "Doc/VMO_ROLES/4gl/asis_measure_fail.csv"
CATS = ["서버 미기동", "IIS 미등록 앱", "FoxQuery 미정의", "DB 연결", "기타"]
SCREEN_RX = re.compile(r"(?<![A-Z0-9])((?:DMF|SCP|SSP|SCM|COM|DM|FP)\d{4,5}[A-Z]?)(?![0-9])")

# 런처 표지: 행, 줄이 AS-IS 런처 실측 이야기인지 가림.
# asis_live_rows.py, asis_live_ingest.py 같은 대조, 반입 단계는 런처 실행이 아니라 넣지 않음
# (asis_live_rows rc=3 = '판정 안 함 — 조건 다름', Doc/verify/SCP0104/_run_20261117_op.log:1016-1017)
LAUNCHER_RX = re.compile(
    r"런처|asis_live_(run|screen|batch|auto|scen\w*)\b|\[asis_live_auto\]|AsisLive\.Host|AS-IS 실측(?!\))|AS-IS 를 실제로 띄워|"
    r"화면 열기 실패|기본 실측 실패|\bIIS\b|(?<![\w-])8086(?!\w)|FoxDataService|GSCM\.Launcher", re.I)
# 실패 표지. '실패 0', '요청 실패 0' 은 실패 아님
FAIL_TEXT = (r"실패(?!\s*0(?!\d))|미기동|미응답|시간 초과|timed?\s?out|not found|미등록|미정의|refused|\[ERROR\]|"
             r"열지 못|띄우지 못|찾을 수 없|연결할 수 없|Exception|rc[ =]?[1-9]\d*\b")
FAIL_RX = re.compile(FAIL_TEXT + r"|\bERROR\b", re.I)
# CSV 행(fixlist, CheckList 원장)은 판정 칸 값 ERROR, '원 판정(ERROR)' 이 섞이므로 낱말 ERROR 는 실패 표지로 안 씀
# (Doc/verify/SCP0104/verify_ledger.csv:196 PASS 행, Doc/verify/SSP0060/verify_ledger.csv:3324 SP 미존재 행)
FAIL_ROW_RX = re.compile(FAIL_TEXT, re.I)

# 원인 분류 규칙. 위에서부터 먼저 맞는 것 1개
RULES = [
    ("서버 미기동", re.compile(
        r"미기동|미응답|로컬 서버|WinError 10061|actively refused|Connection refused|연결을 거부|"
        r"Unable to connect to the remote server|원격 서버에 연결할 수 없|IIS Express[^\n]{0,40}(실패|종료|못)", re.I)),
    ("IIS 미등록 앱", re.compile(
        r"HTTP\s*404|\(404\)|404\s*(Not Found|오류|찾을 수 없)|The resource cannot be found|리소스를 찾을 수 없|"
        r"미등록|nobin|GSCM\.(XIF\.DW|QA\.Common|SCP\.Popup)\.WSL|applicationhost", re.I)),
    ("FoxQuery 미정의", re.compile(
        r"FoxQuery|foxquery_missing|QueryId[^\n]{0,40}(없|not)|쿼리[^\n]{0,10}정의[^\n]{0,10}없|미정의", re.I)),
    ("DB 연결", re.compile(
        r"SqlException|Login failed|DB 연결|DB 접속|pymssql|OperationalError|\bORA-\d{4,5}|\bDPY-\d{4}|\bTNS\b|"
        r"network-related|네트워크 관련 또는 인스턴스|Timeout expired|AS-IS DEV DB[^\n]{0,40}(시간 초과|상한)|실행 시간 초과", re.I)),
]


def classify(text):
    """(분류, 근거 문구) — 규칙 순서대로 첫 일치. 없으면 ('기타', '')"""
    for cat, rx in RULES:
        m = rx.search(text or "")
        if m:
            return cat, m.group(0)[:60]
    return "기타", ""


def rel(path, root):
    return os.path.relpath(path, root).replace("\\", "/")


def clip(text, m=None, width=160):
    t = re.sub(r"\s+", " ", text or "").strip()
    if m is None or len(t) <= width * 2:
        return t[:width * 2]
    t0 = re.sub(r"\s+", " ", text)
    s = max(0, m.start() - width)
    return t0[s:m.end() + width].strip()


def screens_from_backlog(root):
    """_proof_backlog.md '## 화면별' 표 첫 칸. 27화면 기준 목록"""
    p = os.path.join(root, "Doc", "verify", "_proof_backlog.md")
    out, on = [], False
    if not os.path.exists(p):
        return out
    for line in io.open(p, encoding="utf-8-sig", errors="replace"):
        if line.startswith("## "):
            on = line.strip() == "## 화면별"
            continue
        if on:
            m = re.match(r"\|\s*([A-Z]{2,4}\d{4,5}[A-Z0-9_]*)\s*\|", line)
            if m:
                out.append(m.group(1))
    return out


def row_hit(text, fail_rx=None):
    """행 1개 판정: 런처 표지 + 실패 표지(앞뒤 300자 안)"""
    fail_rx = fail_rx or FAIL_ROW_RX
    for lm in LAUNCHER_RX.finditer(text):
        s, e = max(0, lm.start() - 300), lm.end() + 300
        fm = fail_rx.search(text, s, e)
        if fm:
            return fm
    return None


def scan_csv(path, sid, source, root):
    rows = []
    if not os.path.exists(path):
        return rows
    with io.open(path, encoding="utf-8-sig", errors="replace", newline="") as f:
        rd = csv.reader(f)
        start = 1
        for rec in rd:
            line_at, start = start, rd.line_num + 1
            if line_at == 1:
                continue                                  # 머리
            text = " | ".join(rec)
            fm = row_hit(text)
            if not fm:
                continue
            phrase = clip(text, fm)
            cat, why = classify(phrase)
            rows.append([sid, "%s:%d" % (rel(path, root), line_at), source, phrase, cat, why])
    return rows


RUNNER_RX = re.compile(r"asis_live_(run|screen|batch|auto|scen\w*)\.py|asis_env_check\.py|asis_iis", re.I)
BLOCK_START = re.compile(RUNNER_RX.pattern + r"|\[asis_live_auto\]|\[실측 \d+\]|AS-IS 런처 실측", re.I)
BLOCK_EDGE = re.compile(r"^(\[시간\] |\[세부 \d+/\d+\] |\$ )")
# 런처 버튼 실행 결과 줄 형식(Doc/verify/SCP0104/_asislive_sop_20261117.log:5)
BTN_FAIL_RX = re.compile(r"^\s+\S+ · 실패 · 팝업 \[")
# 파일 이름에 asislive 가 든 로그는 런처 출력만 담음 → 파일 전체를 런처 블록으로 봄
WHOLE_NAME_RX = re.compile(r"asislive|asis_live|iis", re.I)


def block_end(line):
    """실행 로그에서 런처 단계 밖으로 나가는 줄: 다음 단계 머리이면서 런처 실행기가 아님"""
    return bool(BLOCK_EDGE.search(line)) and not RUNNER_RX.search(line)


def scan_log(path, sid, source, root, whole=False, screens=None):
    """whole=True 면 파일 전체를 런처 블록으로 봄(IIS, 런처 전용 로그)"""
    rows = []
    try:
        f = io.open(path, encoding="utf-8", errors="replace")
    except OSError:
        return rows
    on = whole
    with f:
        for i, line in enumerate(f, 1):
            s = line.rstrip("\n")
            if not whole:
                if on and block_end(s):
                    on = False
                elif BLOCK_START.search(s) and not s.startswith("[시간]"):
                    on = True
            if not on and BTN_FAIL_RX.search(s):
                pass                                      # 런처 버튼 실행 결과 줄은 블록 밖이어도 수집
            elif not on and not LAUNCHER_RX.search(s):
                continue
            fm = FAIL_RX.search(s)
            if not fm:
                continue
            if not on and not BTN_FAIL_RX.search(s) and not row_hit(s, FAIL_RX):
                continue
            mid = sid
            if not mid:
                m = SCREEN_RX.search(s)
                mid = m.group(1) if m else "(공통)"
                if screens and mid != "(공통)" and mid not in screens:
                    continue
            phrase = clip(s, fm)
            cat, why = classify(phrase)
            rows.append([mid, "%s:%d" % (rel(path, root), i), source, phrase, cat, why])
    return rows


def find_line(path, needle):
    if not needle:
        return 1
    key = needle[:60]
    try:
        for i, line in enumerate(io.open(path, encoding="utf-8-sig", errors="replace"), 1):
            if key in line:
                return i
    except OSError:
        pass
    return 1


def scan_asislive(root, screens):
    rows = []
    summ = os.path.join(root, "Doc", "asislive", "_summary.csv")
    if os.path.exists(summ):
        with io.open(summ, encoding="utf-8-sig", errors="replace", newline="") as f:
            rd = csv.DictReader(f)
            start = 2
            for rec in rd:
                line_at, start = start, rd.line_num + 1
                if rec.get("id") not in screens or (rec.get("status") or "") not in ("FAIL", "ERROR"):
                    continue
                phrase = "status %s · exit %s · %s" % (rec.get("status"), rec.get("exit"), (rec.get("why") or "").strip())
                cat, why = classify(phrase)
                rows.append([rec["id"], "%s:%d" % (rel(summ, root), line_at), "런처 일괄 표", phrase, cat, why])
    for sid in screens:
        p = os.path.join(root, "Doc", "asislive", sid, "screen_bundle.json")
        if not os.path.exists(p):
            continue
        try:
            d = json.load(io.open(p, encoding="utf-8-sig"))
        except (OSError, ValueError) as e:
            rows.append([sid, "%s:1" % rel(p, root), "런처 묶음 기록", "screen_bundle.json 읽기 실패: %s" % e, "기타", ""])
            continue
        if d.get("status") == "ERROR":
            note = str(d.get("note") or "")
            phrase = "status ERROR · " + note
            cat, why = classify(phrase)
            rows.append([sid, "%s:%d" % (rel(p, root), find_line(p, note)), "런처 묶음 기록", phrase, cat, why])
        for st in d.get("steps") or []:
            if not st.get("rc"):
                continue
            phrase = "%s · rc %s · %s" % (st.get("step"), st.get("rc"), st.get("note") or "note 없음")
            cat, why = classify(phrase)
            rows.append([sid, "%s:%d" % (rel(p, root), find_line(p, str(st.get("step") or ""))), "런처 묶음 기록", phrase, cat, why])
    return rows


def collect(root, screens, asislive=True):
    rows = []
    sset = set(screens)
    for sid in screens:
        d = os.path.join(root, "Doc", "verify", sid)
        rows += scan_csv(os.path.join(d, "fixlist.csv"), sid, "fixlist", root)
        rows += scan_csv(os.path.join(d, "verify_ledger.csv"), sid, "CheckList 원장", root)
        for lg in sorted(glob.glob(os.path.join(d, "*.log"))):
            rows += scan_log(lg, sid, "실행 로그", root, whole=bool(WHOLE_NAME_RX.search(os.path.basename(lg))))
    for lg in sorted(glob.glob(os.path.join(root, ".vibe", "logs", "*"))):
        name = os.path.basename(lg)
        if not os.path.isfile(lg) or not re.search(r"asis|iis", name, re.I):
            continue
        m = SCREEN_RX.search(name)
        sid = m.group(1) if m else None
        if sid and sid not in sset:
            continue
        rows += scan_log(lg, sid, ".vibe 런처 로그", root, whole=bool(re.search(r"iis", name, re.I)), screens=sset)
    if asislive:
        rows += scan_asislive(root, screens)
    return rows


def summarize(rows, screens):
    by = {c: 0 for c in CATS}
    for r in rows:
        by[r[4]] += 1
    n = len(rows)
    uniq = len({(r[0], re.sub(r"\d+", "N", r[3])) for r in rows})
    per = {}
    for r in rows:
        per[r[0]] = per.get(r[0], 0) + 1
    return {"screens": len(screens), "rows": n, "unique_phrases": uniq, "by_cause": by,
            "etc_pct": round(by["기타"] * 100.0 / n, 1) if n else 0.0,
            "screens_with_fail": len([s for s in per if s != "(공통)"]), "per_screen": per}


def write_csv(rows, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with io.open(path, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["화면ID", "파일:라인", "출처", "실패 문구", "원인 분류", "분류 근거"])
        w.writerows(rows)


def main(argv):
    args = [a for a in argv if not a.startswith("--")]
    flags = [a for a in argv if a.startswith("--")]
    root = ROOT
    for a in flags:
        if a.startswith("--root="):
            root = os.path.abspath(a.split("=", 1)[1])
    out = os.path.join(root, OUT_REL)
    for a in flags:
        if a.startswith("--out="):
            out = os.path.abspath(a.split("=", 1)[1])
    screens = args or screens_from_backlog(root)
    if not screens:
        print("[ERROR] 대상 화면 0개 — Doc/verify/_proof_backlog.md '## 화면별' 표 확인")
        return 2
    rows = collect(root, screens, asislive="--no-asislive" not in flags)
    rows.sort(key=lambda r: (r[0], r[1]))
    write_csv(rows, out)
    sm = summarize(rows, screens)
    if "--json" in flags:
        print(json.dumps(sm, ensure_ascii=False))
    else:
        print("[asis_measure_fail] 화면 %d개 · 실패 행 %d건(문구 %d종) · 실패 있는 화면 %d개" % (
            sm["screens"], sm["rows"], sm["unique_phrases"], sm["screens_with_fail"]))
        print("  원인 분류: " + ", ".join("%s %d" % (c, sm["by_cause"][c]) for c in CATS))
        print("  기타 비율: %s%% (%d/%d)" % (sm["etc_pct"], sm["by_cause"]["기타"], sm["rows"]))
        print("  출력: " + rel(out, root))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
