# -*- coding: utf-8 -*-
"""AS-IS 경로 메시지 실측 대조 (2026-11-15)

  python tools/AsisLive/asis_live_msg_cover.py [ID …]

대상  Doc/verify/<ID>/verify_ledger.csv 의 메시지 항목(E 계열, target = MSGnnnnn) 중
      근거가 '경로 메시지(저장 전 검증 아님 · Save 진입점에서 닿지 않음)' 인 행
기준  메시지 문구 = AS-IS TB_FX_MessageInfo.Ko ({0} 자리는 아무 글자) · 접속은 .env.asis 만 사용
관찰  Doc/asislive/<ID>/run_*/ 의 acts.json·run.json 에 기록된 대화상자 문구 전부(겹친 실행 overlap.json 제외)
산출  Doc/asislive/_msg_cover.csv (menu_id,row_id,target,handler,state,run,text)
      state = 실측 관찰(같은 처리기 실행에서 문구 일치) | 문구 관찰(다른 경로)(문구는 나왔으나 처리기 모름·다름)
            | 실측 관찰(문구 일치) | 미관찰(그 메시지를 낸 실행 없음) | 메시지 코드 아님(대상이 MSG 코드가 아님)
            | 도달 불가(실측+원문|원문) = Doc/asislive/_msg_unreachable.csv 에 근거와 함께 등록된 분기
            | 미실행(사용자 결정) =Doc/asislive/_user_decisions.csv 에 '실행 안 함'으로 등록된 처리기(11-15 SSP0003·SSP0200 승인·반려·취소 저장 경로)
종료  0 정상 · 3 AS-IS DB 접속 실패
"""
import csv, glob, io, json, os, re, sys, time, collections
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "Harness"))  # 2026-12-03 VMO 20261202234727_SELF_2: 프로젝트 루트 = tools/Harness/vibe_ctx.py(NSCM = 종전 tools/AsisLive/../.. 값)
import vibe_ctx  # noqa: E402
ROOT = vibe_ctx.project_root()
P = lambda *a: os.path.join(ROOT, *a)
S27 = "DMF0005 SCP0005 SCP0007 SCP0016 SCP0020 SCP0028 SCP0033 SCP0037 SCP0041 SCP0084 SCP0104 SCP0108 SCP0111 SCP0122 SCP0127 SCP0131 SSP0003 SSP0005 SSP0014 SSP0015 SSP0020 SSP0021 SSP0023 SSP0024 SSP0025 SSP0060 SSP0200".split()
RX_PATH = re.compile(r"— (\w+) 경로 메시지\(저장 전 검증 아님")


def messages():
    import pyodbc
    env = {}
    for l in io.open(P(".env.asis"), encoding="utf-8"):
        l = l.strip()
        if l and not l.startswith("#") and "=" in l: k, v = l.split("=", 1); env[k.strip()] = v.strip()
    cs = "DRIVER={%s};SERVER=%s,%s;DATABASE=%s;UID=%s;PWD=%s;TrustServerCertificate=yes" % (env.get("ASIS_DB_DRIVER", "ODBC Driver 17 for SQL Server").strip("{}"), env["ASIS_DB_HOST"], env["ASIS_DB_PORT"], env["ASIS_DB_NAME"], env["ASIS_DB_USER"], env["ASIS_DB_PASS"])
    cur = pyodbc.connect(cs, timeout=30, autocommit=True).cursor()
    cur.execute("SELECT MessageID, Ko, En FROM TB_FX_MessageInfo")
    return {r[0]: (r[1] or "", r[2] or "") for r in cur.fetchall()}


def to_rx(t):
    t = re.sub(r"\s+", " ", t.strip())
    parts = re.split(r"\{\d+\}", t)
    return re.compile(".*?".join(re.escape(x) for x in parts), re.S)


def observed(mid):
    """[(실행 폴더, 문구)]"""
    out = []
    scn = {}                                                    # 시나리오 ID → 원문 처리기(scenarios_src.csv). 셀 팝업·행 추가 실행은 acts 의 scenarios 로 처리기를 안다
    fs = P("Doc", "asislive", mid, "scenarios_src.csv")
    if os.path.exists(fs):
        for r in csv.DictReader(io.open(fs, encoding="utf-8-sig")): scn[r.get("scenario_id") or r.get("id") or ""] = r.get("method") or r.get("handler") or ""
    for d in sorted(glob.glob(P("Doc", "asislive", mid, "run_*"))):
        if not os.path.isdir(d) or os.path.exists(os.path.join(d, "overlap.json")): continue
        for fn in ("acts.json", "run.json"):
            f = os.path.join(d, fn)
            if not os.path.exists(f): continue
            try: j = json.load(io.open(f, encoding="utf-8"))
            except Exception: continue
            texts = []
            def walk(o, hd=None):
                if isinstance(o, dict):
                    # 11-15: 대화상자를 낸 처리기 — msgcell 은 handler, msgbtn 은 control(+_Click). 그 밖의 실행은 처리기 모름(None)
                    if o.get("kind") == "msgcell" and o.get("non_user_path"): hd = "(사용자 경로 아님) " + str(o.get("handler"))   # 11-16 잠긴 칸 값 지정 실행
                    elif o.get("kind") == "msgcell" and o.get("handler"): hd = o.get("handler")
                    elif o.get("kind") == "msgbtn" and o.get("control"): hd = o.get("handler") or (o.get("control") + "_Click")
                    elif re.fullmatch(r"OnClick(\w+Button)", str(o.get("control") or "")):   # BaseForm.OnClick<X>Button → 화면 재정의 <X>Button()
                        hd = re.fullmatch(r"OnClick(\w+Button)", o["control"]).group(1)
                    elif isinstance(o.get("scenarios"), list) and o.get("scenarios"):
                        hs = sorted({scn.get(x) for x in o["scenarios"] if scn.get(x)})
                        if len(hs) == 1: hd = hs[0]
                    for k, v in o.items():
                        if k in ("dialogs", "edit_dialogs") and isinstance(v, list):
                            for x in v: texts.append((x.get("text") if isinstance(x, dict) else x, hd))
                        else: walk(v, hd)
                elif isinstance(o, list):
                    for x in o: walk(x, hd)
            walk(j)
            out += [(os.path.basename(d), re.sub(r"\s+", " ", str(t)), h) for t, h in texts if t]
    return out


RX_WRITE = re.compile(r'FoxDataRequest\(\s*"([^"]*(?:SAVE|DELETE|_DEL_|INSERT|UPDATE|_SET_)[^"]*)"', re.I)


def save_path(mid, hd, tg):
    """11-16 실저장 경로 판별: 메시지가 저장·삭제 SP 요청 뒤에서만 나오면 (메서드, 줄, SP) — 아니면 None
    ① 처리기 본문에서 쓰기 SP 요청이 그 메시지 코드보다 앞 ② 처리기를 부르는(콜백 포함) 메서드 본문에서 쓰기 SP 요청이 그 호출보다 앞"""
    try:
        import asis_live_scen_run as S
    except Exception: return None
    fs = S.screen_src_file(mid)
    if not fs: return None
    src = io.open(fs, encoding="utf-8-sig", errors="replace").read(); rel = os.path.relpath(fs, ROOT).replace(os.sep, "/")
    b, ln = S._method_body(src, hd)
    if b is None: return None
    code = S._code_only(b); mpos = code.find(tg); w = RX_WRITE.search(code)
    if w and mpos >= 0 and w.start() < mpos: return (hd, "%s:%d" % (rel, ln), w.group(1))
    cmt = [(x.start(), x.end()) for x in re.finditer(r"/\*.*?\*/", src, re.S)] + [(x.start(), x.end()) for x in re.finditer(r"//[^\n]*", src)]
    for m in re.finditer(r"(?:override|private|protected|public)[^\n;{]*\b(\w+)\s*\([^)]*\)\s*\{", src):
        nm = m.group(1)
        if nm == hd or any(a <= m.start() < b for a, b in cmt): continue   # /* */ 주석 안 메서드 제외(주석 코드는 사실 아님)
        b2, l2 = S._method_body(src, nm)
        if b2 is None: continue
        c2 = S._code_only(b2); cp = re.search(r"\b%s\b" % re.escape(hd), c2)
        if not cp: continue
        w2 = RX_WRITE.search(c2)
        if w2 and w2.start() < cp.start(): return (nm, "%s:%d" % (rel, l2), w2.group(1))
        # QueryInfo 등록형(SCP0104): AfterExecuteSQLProc = this.<처리기> 와 QueryId = "…SAVE…" 가 같은 메서드
        if re.search(r"AfterExecuteSQLProc\s*=\s*(?:this\.)?%s\b" % re.escape(hd), c2):
            q = re.search(r'QueryId\s*=\s*"([^"]*(?:SAVE|DELETE|_DEL_|INSERT|UPDATE|_SET_)[^"]*)"', c2, re.I)
            if q: return (nm, "%s:%d" % (rel, l2), q.group(1))
    return None


def main():
    # 2026-12-01 R281: 목록에 없는 옵션이면 사용법만 출력(--help, -h 는 0, 그 밖 2). 종전에는 --help 도 AS-IS DB 에 접속하고 파일을 다시 썼음
    bad = [x for x in sys.argv[1:] if x.startswith("-")]
    if bad: print(__doc__); sys.exit(0 if set(bad) <= {"-h", "--help"} else 2)
    ids = [a.upper() for a in sys.argv[1:] if not a.startswith("-")] or S27
    try: msg = messages()
    except Exception as e: print("[ERROR] AS-IS DB 접속 실패: %s" % str(e)[:200]); return 3
    global EXCL
    try:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import asis_live_batch as _B; EXCL = set(_B.EXCLUDED)
    except Exception: EXCL = set()
    global UNR
    UNR = {}
    fu = P("Doc", "asislive", "_msg_unreachable.csv")
    if os.path.exists(fu):
        for r in csv.DictReader(io.open(fu, encoding="utf-8-sig")): UNR[(r["menu_id"], r["handler"], r["target"])] = r
    dec = {}
    fd =P("Doc", "asislive", "_user_decisions.csv")
    if os.path.exists(fd):
        for r in csv.DictReader(io.open(fd, encoding="utf-8-sig")): dec[(r["menu_id"], r["handler"])] = r
    rows = []; tot = collections.Counter(); per = collections.defaultdict(collections.Counter)
    for mid in ids:
        f = P("Doc", "verify", mid, "verify_ledger.csv")
        if not os.path.exists(f): continue
        obs = None
        for r in csv.DictReader(io.open(f, encoding="utf-8-sig")):
            mm = RX_PATH.search(r.get("evidence") or "")
            if not mm: continue
            if obs is None: obs = observed(mid)
            tg = (r.get("target") or "").strip(); hd = mm.group(1)
            if not re.fullmatch(r"MSG\d{5}", tg):
                st, run, txt = "메시지 코드 아님", "", ""
            else:
                ko, en = msg.get(tg, ("", ""))
                rx = [to_rx(x) for x in (ko, en) if x.strip()]
                hits = [(d, t, h) for d, t, h in obs if any(x.search(t) for x in rx)]
                same = next((x for x in hits if x[2] and x[2].lower() == hd.lower()), None)
                hit = same or (hits[0] if hits else None)
                if same: st, run, txt = "실측 관찰", same[0], same[1][:200]
                elif hit: st, run, txt = "문구 관찰(다른 경로)", hit[0], ("처리기 %s · " % (hit[2] or "모름")) + hit[1][:180]
                else: st, run, txt = "미관찰", "", ko[:120]
                dd = dec.get((mid, hd))
                if not same and mid in EXCL:
                    st, run, txt = "런처 제외", "", "asis_live_batch.EXCLUDED(사용자 결정 2026-11-12) · 문구 %s" % ko[:80]
                elif not same and (mid, hd, tg) in UNR:
                    u = UNR[(mid, hd, tg)]; st, run, txt = "도달 불가(%s)" % u["basis"], "Doc/asislive/_msg_unreachable.csv", u["evidence"][:200]
                elif not same and dd:
                    st, run, txt = "미실행(사용자 결정)", "Doc/asislive/_user_decisions.csv", "%s %s · %s · 문구 %s" % (dd["at"], dd["decision"], dd["reason"], ko[:80])
                if not same and st == "미관찰":
                    sv = save_path(mid, hd, tg)
                    if sv: st, run, txt = "미실행(실저장 경로)", "", "%s 의 %s 요청 뒤 메시지(%s) · 저장 시험 결정 전 미실행 · 문구 %s" % (sv[0], sv[2], sv[1], ko[:60])
            rows.append([mid, r.get("row_id"), tg, hd, st, run, txt]); tot[st] += 1; per[mid][st] += 1
    out = P("Doc", "asislive", "_msg_cover.csv")
    if sys.argv[1:] and os.path.exists(out):                  # 11-16 화면 지정 실행 = 그 화면 행만 바꾸고 나머지 화면 행은 유지(전체 덮어쓰기로 집계가 틀어진 일 방지)
        keep = [r for r in csv.reader(io.open(out, encoding="utf-8-sig")) if r and r[0] != "menu_id" and r[0] not in ids]
        rows = keep + rows
    with io.open(out, "w", encoding="utf-8-sig", newline="") as fo:
        w = csv.writer(fo); w.writerow(["menu_id", "row_id", "target", "handler", "state", "run", "text"]); w.writerows(rows)
    print("[실측 %s] 경로 메시지 원장 행 %d: %s" % (time.strftime("%Y-%m-%d %H:%M"), len(rows), ", ".join("%s %d" % kv for kv in tot.most_common())))
    for m in ids:
        if per[m]: print("  %s: %s" % (m, ", ".join("%s %d" % kv for kv in per[m].most_common())))
    print("@@LINK 📄 경로 메시지 실측 대조|%s" % out)
    return 0


if __name__ == "__main__":
    sys.exit(main())
