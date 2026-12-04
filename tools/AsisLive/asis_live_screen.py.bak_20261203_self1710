# -*- coding: utf-8 -*-
"""화면 1개의 AS-IS 런처 실측 묶음 — CheckList 작업 때 구동 (2026-11-13 · 사용자 지시
   "실제 AS-IS 런처 실행으로 필요한 데이터 취합 및 기준설정 부분은 화면별 CHECKLIST 작업 시 구동되도록")

  python tools/AsisLive/asis_live_screen.py <ID> [--force] [--no-buttons] [--after-basic]
      --after-basic  CheckList 체인용: 바로 앞 asis_live_auto.py 의 기본 실측에 행이 있으면 ③ 을 다시 하지 않는다
      환경변수 VERIFY_ASIS_LIVE(auto|always|off) · VERIFY_ASIS_LIVE_MAX_AGE_H(기본 24) — asis_live_auto.py 와 같은 기준
순서  ① 대상 여부(제외 화면이면 근거를 적고 끝)  ② 로컬 서버(8086) 응답
      ③ 기본 실측: 열기 → 필수 조건 최근 값 → 조회 → 화면·그리드 덤프·캡처·서버 호출   (asis_live_batch.py --fill recent --only <ID>)
      ④ 소스 분기 시나리오 도출·기준 연결                                               (asis_live_scen_src.py <ID>)
      ④-1 분기 판정 단위(정적·정적 우선·동적) 분류 → scen_units.csv · scen_only_<단계>.txt   (2026-11-24 R79 · classify)
      ⑤ 버튼 분기 실행: 조회·팝업 분기의 버튼 누르기 → 팝업·메시지·Excel 기록 후 닫기      (asis_live_scen_run.py <ID> --only=<동적 분기 목록>)
         ⑤~⑪ 런처 단계는 그 단계의 동적 분기만 넘기고, 0건이면 런처를 띄우지 않는다. 정적 분기는 scenarios_cov.csv 의 static_judge 열 = '정적 판정'
      ⑥ 분기 실행 현황                                                                   (asis_live_scen_cov.py <ID>)
      ⑦ TO-BE 조회 조건과 대조(TO-BE 호출 기록이 있을 때만)                              (asis_live_cond.py <ID>)
      ⑧ 분기별 AS-IS 실행 결과 ↔ TO-BE 대조표 판정 대조 · TO-BE 룰로 정의된 차이는 오류 아님   (asis_live_scen_cmp.py <ID>)
산출  Doc/asislive/<ID>/screen_bundle.json  {id, at, status, steps:[{step, rc, sec, note}], reused}
      status: OK(전 단계 실행) | PARTIAL(일부 단계 실패 — 단계별 rc 참조) | ERROR(실측 못 함 = 미검증) | NA(대상 제외 — 근거 기록)
재사용  기준 시간(기본 24시간) 안에 status OK 인 묶음이 있으면 다시 돌리지 않는다(--force 로 강제). 런처 구동은 화면당 수 분이 걸리기 때문.
동시 실행  런처·호출 기록은 PC 에 하나뿐 → 화면 단위 잠금(Doc/asislive/_screen.lock)으로 한 번에 한 화면만. 다른 화면이 돌고 있으면 최대 60분 기다린다.
종료코드  0 OK·NA·재사용 · 2 PARTIAL · 3 ERROR(미측정) · 5 로컬 서버 미기동      (CheckList 체인은 어느 코드든 계속 진행한다 — 미측정은 미검증으로 남는다)
누르지 않는 것  저장 계열·상태 변경 이름·파일/Excel 버튼(asis_live_scen_run.py 규칙). 저장 시나리오는 이 묶음에 없다.
"""
import json, os, re, socket, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(HERE, "..", "Harness"))  # 2026-12-03 VMO 20261202234727_SELF_2: 프로젝트 루트 = tools/Harness/vibe_ctx.py(NSCM = 종전 tools/AsisLive/../.. 값)
import vibe_ctx  # noqa: E402
ROOT = vibe_ctx.project_root()
P = lambda *a: os.path.join(ROOT, *a)
PY = sys.executable
for _s in (sys.stdout, sys.stderr):
    try: _s.reconfigure(encoding="utf-8", errors="replace")
    except Exception: pass

MATERIAL4 = {"FP02510", "FP02800N", "SCP0008", "SCP0038"}


def excluded(mid):
    """대상 제외 근거 — 목록의 단일 소스 = asis_live_batch.EXCLUDED (11-13 SSP0020 은 사용 화면으로 정정됨)"""
    if mid.startswith("FP"): return "FP 화면 전체 제외(사용자 결정 11-13)"
    if mid in MATERIAL4: return "Material 필수 화면 제외(사용자 결정 11-13)"
    try:
        src = open(os.path.join(HERE, "asis_live_batch.py"), encoding="utf-8").read()
        m = re.search(r"^EXCLUDED\s*=\s*\{([^}]*)\}", src, re.M)
        if m and mid in set(re.findall(r'"([A-Z0-9_]+)"', m.group(1))): return "제외 화면(소스 없음·미사용 예정 — asis_live_batch.EXCLUDED)"
    except Exception:
        pass
    return ""


def latest_run(mid):
    """가장 최근 기본 실측 (run.json, 경과 시간) — 없으면 (None, None)"""
    try:
        lt = json.load(open(P("Doc", "asislive", mid, "latest.json"), encoding="utf-8")); rd = lt.get("run_dir") or ""
        rd = rd if os.path.isabs(rd) else P(*re.split(r"[\/]", rd))
        run = json.load(open(os.path.join(rd, "run.json"), encoding="utf-8"))
        age = (time.time() - time.mktime(time.strptime(str(run.get("started"))[:19], "%Y-%m-%d %H:%M:%S"))) / 3600
        return run, age
    except Exception:
        return None, None


LOCK = P("Doc", "asislive", "_screen.lock")


def now(): return time.strftime("%Y-%m-%d %H:%M:%S")


def alive(pid):
    try:
        o = subprocess.run(["tasklist", "/FI", "PID eq %d" % pid, "/FO", "CSV", "/NH"], capture_output=True, text=True, errors="replace").stdout
        return ('"%d"' % pid) in o
    except Exception:
        return True


def lock(mid, wait_sec=3600):
    """화면 잠금. 11-15: 부모(asis_live_screen 묶음)가 같은 화면 잠금을 쥐고 부른 자식 단계는 기다리지 않는다(환경변수 ASIS_LIVE_LOCK_HOLDER = 부모 pid·화면).
    자식은 잠금 파일을 지우지 않는다(unlock 은 pid 가 같을 때만 지움)"""
    os.makedirs(os.path.dirname(LOCK), exist_ok=True); t0 = time.time(); told = 0
    hold = os.environ.get("ASIS_LIVE_LOCK_HOLDER", "").split()
    if len(hold) == 2:
        try:
            txt = open(LOCK, encoding="utf-8", errors="replace").read().split()
            if txt[:2] == hold and hold[1] == mid: return True
        except (OSError, IndexError):
            pass
    while True:
        try:
            fd = os.open(LOCK, os.O_CREAT | os.O_EXCL | os.O_WRONLY); os.write(fd, ("%d %s %s" % (os.getpid(), mid, now())).encode()); os.close(fd)
            os.environ["ASIS_LIVE_LOCK_HOLDER"] = "%d %s" % (os.getpid(), mid)   # 이 프로세스가 부르는 자식 단계에 전달
            return True
        except FileExistsError:
            try:
                txt = open(LOCK, encoding="utf-8", errors="replace").read().split()
                if not txt or not txt[0].isdigit() or not alive(int(txt[0])): os.remove(LOCK); continue
            except OSError:
                pass
            if time.time() - t0 > wait_sec: return False
            if time.time() - told > 60: print("[대기] 다른 화면의 AS-IS 실측이 도는 중(%s) — 끝나면 시작" % " ".join(txt[1:2]), flush=True); told = time.time()
            time.sleep(3)


def unlock():
    try:
        if os.path.exists(LOCK) and open(LOCK, encoding="utf-8", errors="replace").read().split()[:1] == [str(os.getpid())]: os.remove(LOCK)
    except OSError:
        pass


def port_ok(port=8086):
    s = socket.socket(); s.settimeout(3)
    try: s.connect(("127.0.0.1", port)); return True
    except OSError: return False
    finally: s.close()


def step(steps, name, args, timeout=2400):
    t0 = time.time(); print("\n[실측 %d] %s" % (len(steps) + 1, name), flush=True); note = ""
    try:
        p = subprocess.run([PY] + args, cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout); rc = p.returncode
        lines = [l for l in (p.stdout or "").splitlines() if l.strip()]
        for l in lines[-12:]: print("   " + l[:240], flush=True)
        if rc and (p.stderr or "").strip(): note = (p.stderr or "").strip().splitlines()[-1][:200]; print("   [stderr] " + note, flush=True)
    except subprocess.TimeoutExpired:
        rc = 124; note = "시간 초과 %ds — 자동화 런처 종료" % timeout; lines = []
        subprocess.run(["taskkill", "/F", "/IM", "AsisLive.Host.exe"], capture_output=True)       # 자동화용 런처만(사용자 런처 GSCM.Launcher.exe 는 건드리지 않는다)
        print("   [ERROR] " + note, flush=True)
    ent = {"step": name, "rc": rc, "sec": round(time.time() - t0, 1), "note": note}
    pl = batch_plan(lines)                                      # 11-28 R: 일괄 실측 '이번 대상 N개 · 계정 X' 줄을 남겨 실패 문구에 씀
    if pl: ent["plan"] = pl
    steps.append(ent)
    return rc


def batch_plan(lines):
    """asis_live_batch.py 출력의 '메뉴 화면 N개(…) · 이번 대상 N개 · 계정 X' 줄 → {menu, targets, user} · 없으면 None"""
    for l in lines or []:
        m = re.search(r"메뉴 화면 (\d+)개.*?이번 대상 (\d+)개 · 계정 (\S*)", l)
        if m: return {"menu": int(m.group(1)), "targets": int(m.group(2)), "user": m.group(3) if m.group(3) not in ("", "None") else ""}
    return None


def basic_fail_note(rc_b, opened, basic, plan, at):
    """기본 실측 실패 문구(11-28 20261128230407_REVIEW). rc 3·5 는 종전 문구 그대로.
       rc 0 이고 안 열림: 일괄 표(_summary.csv)에 이번 실행 행이 있으면 그 행의 status·why·measured_at,
       이번 실행 행이 없으면 일괄 실측 대상 수와 계정."""
    if rc_b in (3, 5): return "기본 실측 실패(rc %s) — 화면을 열지 못했거나 환경 미비" % rc_b
    basic = basic or {}; plan = plan or {}
    user = plan.get("user") or "미확인"
    fresh = bool(basic.get("measured_at")) and str(basic.get("measured_at")) >= at[:16]
    if fresh:
        return "기본 실측 실패: 화면 안 열림(일괄 표 status %s, why %s, opened %s, measured_at %s, rc %s)" % (
            basic.get("status") or "-", basic.get("why") or "-", basic.get("opened") or "-", basic.get("measured_at"), rc_b)
    if plan.get("targets") == 0:
        return "기본 실측 대상 0개(계정 %s, 메뉴 화면 %s개) — 이 계정 메뉴에 화면이 없어 열지 않음, rc %s" % (user, plan.get("menu", "-"), rc_b)
    extra = (", 일괄 표 읽기 오류 %s" % basic["error"]) if basic.get("error") else (", 일괄 표 마지막 행 %s" % basic.get("measured_at") if basic.get("measured_at") else "")
    return "기본 실측 실패: 일괄 표에 이번 실행 행 없음(대상 %s, 계정 %s%s, rc %s)" % (
        ("%s개" % plan["targets"]) if "targets" in plan else "미확인", user, extra, rc_b)


# 2026-11-24 규칙 R79(사용자 지시 11-16): 정적으로 판정할 수 있는 분기는 정적으로, 런처는 동적 확인이 필요한 분기만.
#   분기마다 판정 단위를 붙인다(scenarios_src.csv 열 기준 · 산출 Doc/asislive/<ID>/scen_units.csv)
#     정적      도달 경로 없음(UNREACHED) · 저장 분기(이 묶음은 저장을 누르지 않음, SP 원문 대조) · 조건 없는 초기 분기(기본 실측 덤프 + 원문)
#     정적 우선  서버 호출이 없고 분기 조건이 Division·그룹·조회 조건 값뿐(guard 원문·메타 값으로 판정) · 원문 위치(src)가 없으면 동적
#     동적      서버 호출 관찰점이 있거나 분기 조건이 행·셀 값, 화면 상태, 시트, 해석 못 한 조건(DATA·STATE·SHEET·OTHER)
#   런처 단계에는 그 단계 진입 경로의 동적 분기만 넘긴다(--only=<목록 파일>). 동적 분기가 0건인 단계는 런처를 띄우지 않는다.
#   분류 파일이 없으면(소스 분기 도출 실패) 종전대로 전 단계를 실행한다.
STATIC_AX = {"NONE", "DIVISION", "AUTH", "COND"}
RUN_KIND = {   # 단계 → 그 단계가 실행하는 진입 경로·축(진입 문자열 entry · 축 axes 기준)
    "run": lambda r: "button:" in r["entry"],
    "conds": lambda r: "COND" in r["ax"] or bool(re.search(r"event:[^|]*(CheckedChanged|SelectedIndexChanged|EditValueChanged|ValueChanged|ComboCloseUp)", r["entry"])),
    "cells": lambda r: bool(re.search(r"event:[^|]*(Cell\w*Click|CellDoubleClick|DoubleClick|ButtonClicked|ComboSelChange|_Click)", r["entry"])),
    "input": None,   # 2026-12-03 VMO 20261201103044_SELF: input·event 는 정규식 대신 그 단계 도구의 targets() 분기 ID 기준(stage_targets)
    "event": None,   #   종전 정규식은 Changed·CellChanged·.Change 를 못 봐 4화면 동적 대상 62개가 목록 밖이었음(12-01 10:28 측정)
    "values": lambda r: bool(r["ax"] & {"DIVISION", "AUTH", "COND"}),
}


def stage_targets(mid):
    """{"input": set, "event": set} = asis_live_scen_input.targets(시트 전환 + 셀 값 입력), asis_live_scen_event.targets(스크롤·키·붙여넣기)의 분기 ID.
       읽기 실패한 단계는 None(그 단계는 --only 없이 종전대로 실행)"""
    if HERE not in sys.path: sys.path.insert(0, HERE)
    res = {"input": None, "event": None}
    try:
        import asis_live_scen_input as SI
        t = SI.targets(mid); res["input"] = {x["id"] for x in t["input"]} | {i for l in t["tab"].values() for i in l}
    except Exception as ex:
        print("[판정 단위] %s input 대상 읽기 실패(%s) — 그 단계는 목록 없이 실행" % (mid, str(ex)[:120]), flush=True)
    try:
        import asis_live_scen_event as SE
        t = SE.targets(mid); res["event"] = {x["id"] for k in ("scroll", "key", "paste") for l in t[k].values() for x in l}
    except Exception as ex:
        print("[판정 단위] %s event 대상 읽기 실패(%s) — 그 단계는 목록 없이 실행" % (mid, str(ex)[:120]), flush=True)
    return res


def stage_lists(mid, dyn):
    """동적 분기 dyn([{id, entry, ax}]) → ({단계: [분기 ID] | None}, stage_targets 결과). 파일에 쓰지 않음(plan 시험이 부름)"""
    tg = stage_targets(mid); res = {}
    for k, fn in RUN_KIND.items():
        if fn is None: res[k] = None if tg.get(k) is None else [x["id"] for x in dyn if x["id"] in tg[k]]
        else: res[k] = [x["id"] for x in dyn if fn(x)]
    return res, tg


def unit_of(r):
    """분기 1행 → (판정 단위, 근거)"""
    ax = set(x for x in (r.get("axes") or "").split("+") if x); eps = (r.get("endpoints") or "").strip(); src = (r.get("src") or "").strip(" :")
    if (r.get("status") or "") == "UNREACHED": return "정적", "도달 경로 없음 · 원문 %s" % src
    if (r.get("type") or "") == "저장": return "정적", "저장 분기 · SP 원문 대조 %s" % (eps or src)
    if (r.get("type") or "") == "초기" and ax <= {"NONE"}: return "정적", "조건 없는 초기 분기 · 기본 실측 덤프 + 원문 %s" % src
    if eps: return "동적", "서버 호출 관찰 필요 %s" % eps[:120]
    if ax and ax <= STATIC_AX and src: return "정적 우선", "분기 조건 %s · guard 원문·메타 값 대조 %s" % ("+".join(sorted(ax)), src)
    return "동적", "실행 값 필요 축 %s" % ("+".join(sorted(ax)) or "없음")


def classify(mid):
    """scenarios_src.csv → scen_units.csv · 단계별 동적 분기 목록 파일. 반환 {단계: (건수, 목록 파일 상대 경로)} · 분류 못 하면 None"""
    import csv
    p = P("Doc", "asislive", mid, "scenarios_src.csv")
    if not os.path.exists(p): return None
    with open(p, encoding="utf-8-sig", newline="") as f: rows = list(csv.DictReader(f))
    if not rows: return None
    out = []; dyn = []
    for r in rows:
        u, why = unit_of(r); out.append({"scenario_id": r.get("scenario_id"), "unit": u, "why": why, "type": r.get("type"), "axes": r.get("axes"), "entry": r.get("entry"), "src": r.get("src")})
        if u == "동적": dyn.append({"id": r.get("scenario_id") or "", "entry": r.get("entry") or "", "ax": set((r.get("axes") or "").split("+"))})
    d = P("Doc", "asislive", mid)
    with open(os.path.join(d, "scen_units.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(out[0].keys())); w.writeheader(); w.writerows(out)
    res = {}; lists, tg = stage_lists(mid, dyn)
    for k, ids in lists.items():
        rel = "/".join(("Doc", "asislive", mid, "scen_only_%s.txt" % k))
        with open(P(*rel.split("/")), "w", encoding="utf-8") as f: f.write("\n".join(ids or []))
        # (동적 건수 | None = 대상 읽기 실패, 목록 파일, 그 단계 도구 대상 수 | None)
        res[k] = (None if ids is None else len(ids), rel, None if tg.get(k) is None else len(tg[k]))
    c = {u: sum(1 for x in out if x["unit"] == u) for u in ("정적", "정적 우선", "동적")}
    print("[판정 단위] %s 분기 %d · 정적 %d · 정적 우선 %d · 동적 %d · 단계별 동적 %s" % (mid, len(out), c["정적"], c["정적 우선"], c["동적"], " ".join("%s %s" % (k, "미확인" if v[0] is None else v[0]) for k, v in res.items())), flush=True)
    return res


def recheck_stage(mid, kind, rel):
    """input·event 단계 실행 직전 확인: scen_units.csv 의 동적 분기 ∩ 그 단계 도구 targets() → 목록 파일 다시 씀. 반환 (동적 건수 | None, 대상 수 | None)"""
    import csv
    try:
        with open(P("Doc", "asislive", mid, "scen_units.csv"), encoding="utf-8-sig", newline="") as f:
            dyn = [{"id": r.get("scenario_id") or "", "entry": r.get("entry") or "", "ax": set((r.get("axes") or "").split("+"))} for r in csv.DictReader(f) if r.get("unit") == "동적"]
    except OSError:
        return None, None
    tg = stage_targets(mid).get(kind)
    if tg is None: return None, None
    ids = [x["id"] for x in dyn if x["id"] in tg]
    with open(P(*rel.split("/")), "w", encoding="utf-8") as f: f.write("\n".join(ids))
    return len(ids), len(tg)


def mark_cov(mid):
    """scenarios_cov.csv 에 판정 단위 열을 붙인다(cov 열은 그대로). 정적·정적 우선 분기 = '정적 판정' + 원문·메타 대조 근거"""
    import csv
    pc = P("Doc", "asislive", mid, "scenarios_cov.csv"); pu = P("Doc", "asislive", mid, "scen_units.csv")
    if not (os.path.exists(pc) and os.path.exists(pu)): return
    with open(pu, encoding="utf-8-sig", newline="") as f: um = {r["scenario_id"]: r for r in csv.DictReader(f)}
    with open(pc, encoding="utf-8-sig", newline="") as f: rows = list(csv.DictReader(f))
    if not rows: return
    for r in rows:
        u = um.get(r.get("scenario_id") or "") or {}
        r["unit"] = u.get("unit", ""); r["unit_why"] = u.get("why", "")
        r["static_judge"] = "정적 판정" if r["unit"] in ("정적", "정적 우선") else ""
    keys = [k for k in rows[0].keys() if k not in ("unit", "unit_why", "static_judge")] + ["unit", "unit_why", "static_judge"]
    with open(pc, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=keys); w.writeheader(); w.writerows(rows)


def save(mid, out):
    d = P("Doc", "asislive", mid); os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "screen_bundle.json"), "w", encoding="utf-8") as f: json.dump(out, f, ensure_ascii=False, indent=1)


def main():
    # 2026-12-01 R281: 목록에 없는 옵션이면 사용법만 출력(--help, -h 는 0, 그 밖 3 = 이 도구의 인자 오류 코드). 종전에는 <ID> --오타 도 실측 묶음을 실행했음
    bad = [x for x in sys.argv[1:] if x.startswith("-") and x not in ("--force", "--no-buttons", "--after-basic")]
    if bad: print(__doc__); return 0 if set(bad) <= {"-h", "--help"} else 3
    av = sys.argv[1:]; ids = [a.upper() for a in av if not a.startswith("-")]
    if len(ids) != 1: print(__doc__); return 3
    mid = ids[0]; force = "--force" in av; buttons = "--no-buttons" not in av
    out = {"id": mid, "at": now(), "status": "", "steps": [], "reused": False}
    mode = os.environ.get("VERIFY_ASIS_LIVE", "auto"); max_age = float(os.environ.get("VERIFY_ASIS_LIVE_MAX_AGE_H", "24")); after = "--after-basic" in av
    if mode == "off": print("[건너뜀] %s VERIFY_ASIS_LIVE=off" % mid); return 3
    if mode == "always": force = True
    why = excluded(mid)
    if why:
        out.update(status="NA", note=why); save(mid, out); print("[NA] %s AS-IS 런처 실측 대상 아님 — %s" % (mid, why)); return 0
    bp = P("Doc", "asislive", mid, "screen_bundle.json")
    if not force and os.path.exists(bp):
        try: old = json.load(open(bp, encoding="utf-8"))
        except Exception: old = {}
        try: b_age = (time.time() - time.mktime(time.strptime(str(old.get("at"))[:19], "%Y-%m-%d %H:%M:%S"))) / 3600
        except Exception: b_age = 1e9
        # 2026-11-20 사용자 지시: 나이(24시간) 대신 원장 지문(tools/Harness/verify/asis_fp.py) — 원장이 같으면 오래돼도 재사용. VERIFY_ASIS_LIVE_MAX_AGE_H 를 지정했을 때만 나이도 본다
        sys.path.insert(0, P("tools", "Harness", "verify")); import asis_fp
        fp_ok, fp_why = asis_fp.same(mid, "bundle")
        age_ok = (b_age <= max_age) if os.environ.get("VERIFY_ASIS_LIVE_MAX_AGE_H") else True
        if not (old.get("status") == "OK" and fp_ok and age_ok) and old.get("status") == "OK": print("[새로 실측] %s 직전 묶음(%s)을 쓰지 않음 — %s" % (mid, old.get("at"), fp_why if not fp_ok else "지정한 나이 기준 %s시간 초과" % max_age))
        if old.get("status") == "OK" and fp_ok and age_ok:
            print("[재사용] %s 직전 묶음(%s · %.1f시간 전 · %s) — 런처는 다시 띄우지 않음 · 강제는 --force 또는 VERIFY_ASIS_LIVE=always" % (mid, old.get("at"), b_age, fp_why))
            # 런처를 쓰지 않는 단계는 매번 다시 한다 — CheckList 가 방금 새로 만든 대조표 추적·차등 검증 결과와 맞대야 하기 때문(11-13 SCP0028 전체 실행에서 재사용 시 대조가 빠진 것 보정)
            T = lambda n: os.path.join("tools", "AsisLive", n); st2 = []
            step(st2, "소스 분기 시나리오·대조표 연결 갱신", [T("asis_live_scen_src.py"), mid], 600)
            classify(mid)
            step(st2, "분기 실행 현황", [T("asis_live_scen_cov.py"), mid], 600); mark_cov(mid)
            if os.path.isdir(P("Doc", "verify", mid, "calls")): step(st2, "TO-BE 조회 조건 대조", [T("asis_live_cond.py"), mid], 600)
            step(st2, "분기별 AS-IS↔TO-BE 대조(TO-BE 룰 조회 포함)", [T("asis_live_scen_cmp.py"), mid], 600)
            step(st2, "그룹·Division 별 비교표", [T("asis_live_scen_matrix.py"), mid], 600)
            step(st2, "진입 경로 없는 분기 분류(현행 소스 원문 재검색)", [T("asis_live_scen_unreached.py"), mid], 600)
            step(st2, "분기 시나리오 명세(전 분기)", [T("asis_live_scen_spec.py"), mid], 600)
            if os.path.exists(P("Doc", "asislive", mid, "save_scenario.json")): step(st2, "AS-IS↔TO-BE 저장 인자 대조", [T("asis_live_save_cmp.py"), mid], 600)
            old["refreshed"] = {"at": now(), "steps": st2}; save(mid, old)
            return 0 if all(x["rc"] == 0 for x in st2) else 2
    if not port_ok():
        out.update(status="ERROR", note="로컬 서버(8086) 미응답 — VM 🖥 AS-IS IIS Start 후 다시 실행"); save(mid, out); print("[ERROR] " + out["note"]); return 5
    if not lock(mid):
        out.update(status="ERROR", note="다른 화면의 AS-IS 실측이 60분 넘게 끝나지 않음"); save(mid, out); print("[ERROR] " + out["note"]); return 3
    try:
        T = lambda n: os.path.join("tools", "AsisLive", n); st = out["steps"]
        run0, age0 = latest_run(mid); rows0 = ((run0 or {}).get("counts") or {}).get("data_rows") or ((run0 or {}).get("counts") or {}).get("grid_rows") or 0
        if after and run0 and str(run0.get("status")) == "OK" and age0 is not None and age0 <= max_age and rows0:
            # CheckList 체인: 바로 앞 asis_live_auto.py 가 만든(또는 재사용한) 기본 실측에 행이 있으면 그대로 쓴다 — 런처를 한 번 덜 띄운다
            st.append({"step": "기본 실측(열기·조회·덤프·호출)", "rc": None, "sec": 0, "note": "앞 단계 실측 사용(%s · 행 %s)" % (str(run0.get("started"))[:16], rows0)})
            print("\n[실측 1] 기본 실측 — 앞 단계 실측 사용(%s · 행 %s)" % (str(run0.get("started"))[:16], rows0), flush=True)
            out["basic"] = {"reused": True, "started": run0.get("started"), "rows": rows0}; rc_b = 0; reuse_basic = True
        else:
            # 실측이 없거나 조회 결과가 0행(필수 조건이 비어 조회가 안 된 경우 포함) → 필수 조건을 최근 값으로 채워 다시 측정
            reuse_basic = False
            rc_b = step(st, "기본 실측(열기·필수 조건 최근 값·조회·덤프·호출)", [T("asis_live_batch.py"), "--fill", "recent", "--find-timeout", "900", "--only", mid])
        opened = False                                           # 이번 실행에서 실제로 열렸는지 = 일괄 표의 이 화면 행(예전 실측 파일로 판단하지 않는다)
        try:
            if reuse_basic: raise StopIteration
            import csv
            with open(P("Doc", "asislive", "_summary.csv"), encoding="utf-8-sig", newline="") as f:
                row = next((r for r in csv.DictReader(f) if r.get("id") == mid), {})
            opened = str(row.get("opened", "")).strip().upper() in ("Y", "TRUE", "1") and str(row.get("measured_at", "")) >= out["at"][:16]
            out["basic"] = {k: row.get(k) for k in ("status", "why", "opened", "find_how", "total", "grid_rows", "calls_find", "dialogs", "measured_at")}
        except StopIteration:
            opened = True
        except Exception as ex:
            out["basic"] = {"error": str(ex)[:150]}
        if rc_b in (3, 5) or not opened:
            plan = next((s.get("plan") for s in reversed(st) if s.get("plan")), None)
            out.update(status="ERROR", note=basic_fail_note(rc_b, opened, out.get("basic"), plan, out["at"])); save(mid, out); print("[ERROR] " + out["note"]); return 3
        step(st, "소스 분기 시나리오 도출", [T("asis_live_scen_src.py"), mid], 600)
        units = classify(mid); out["units"] = {k: v[0] for k, v in units.items()} if units else None
        step(st, "분기 실행 현황(실행 전)", [T("asis_live_scen_cov.py"), mid], 600); mark_cov(mid)
        if buttons:
            def dstep(kind, name, args, timeout=2400):
                """동적 분기만 런처로 실행 — 그 단계의 동적 분기가 0건이면 런처를 띄우지 않는다(분류 못 했으면 종전대로 실행)"""
                if units is None: return step(st, name, args, timeout)
                n, rel, tot = units[kind]
                if RUN_KIND.get(kind) is None: n, tot = recheck_stage(mid, kind, rel)   # input·event: 실행 직전 갱신된 분기 실행 현황 기준으로 다시 확인
                if n is None: return step(st, name + " · 대상 목록 미확인", args, timeout)
                if not n:
                    why = "동적 분기 0건" if tot is None else "그 단계 도구 대상 %d개 중 동적 0건" % tot
                    st.append({"step": name, "rc": None, "sec": 0, "note": "%s — 정적 판정(Doc/asislive/%s/scen_units.csv) · 런처 실행 안 함" % (why, mid)})
                    print("\n[실측 %d] %s — %s, 정적 판정 · 런처 실행 안 함" % (len(st), name, why), flush=True); return None
                return step(st, "%s · 동적 분기 %d건" % (name, n), args + ["--only=" + rel], timeout)
            dstep("run", "버튼 분기 실행(팝업·메시지·Excel 기록 후 닫기)", [T("asis_live_scen_run.py"), mid])
            # "수정모드가 아니므로 …" 메시지를 낸 버튼은 수정 모드에서 다시 눌러야 그 분기가 실행된다(없으면 런처를 띄우지 않고 끝난다 · 닫을 때 저장하지 않음)
            dstep("run", "버튼 분기 실행 — 수정 모드 재실행", [T("asis_live_scen_run.py"), mid, "--edit"])
            dstep("conds", "조건 값 변경 분기 실행(콤보·체크 상자·체크 목록)", [T("asis_live_scen_run.py"), mid, "--conds"])
            dstep("cells", "셀 클릭·더블클릭 분기 실행(조건식이 요구하면 수정 모드에서 한 번 더)", [T("asis_live_scen_run.py"), mid, "--cells"])
            dstep("input", "셀 값 입력·시트 전환 분기 실행(수정 모드 첫 행 입력, 저장 없이 닫음)", [T("asis_live_scen_input.py"), mid])
            dstep("event", "스크롤·키 입력·붙여넣기 분기 실행(처리기 직접 호출, 저장 없이 닫음)", [T("asis_live_scen_event.py"), mid])
            dstep("values", "조건식에서 도출한 Division·그룹·조회 조건 값으로 실행", [T("asis_live_scen_values.py"), mid, "--run"], 3600)
            step(st, "저장 정의 초안 생성(SP 원문·DB 키·그리드 열)", [T("asis_live_save_draft.py"), mid], 600)
            if not os.path.exists(P("Doc", "asislive", mid, "save_scenario.json")):
                step(st, "저장 정의 초안 연습 실행(셀 입력·변경 표시 확인, 저장 안 함)", [T("asis_live_save.py"), mid, "--draft", "--dry"])
        step(st, "분기 실행 현황", [T("asis_live_scen_cov.py"), mid], 600); mark_cov(mid)
        if os.path.isdir(P("Doc", "verify", mid, "calls")): step(st, "TO-BE 조회 조건 대조", [T("asis_live_cond.py"), mid], 600)
        else: st.append({"step": "TO-BE 조회 조건 대조", "rc": None, "sec": 0, "note": "TO-BE 호출 기록(Doc/verify/%s/calls) 없음 — 건너뜀" % mid})
        step(st, "분기별 AS-IS↔TO-BE 대조(TO-BE 룰 조회 포함)", [T("asis_live_scen_cmp.py"), mid], 600)
        step(st, "그룹·Division 별 비교표", [T("asis_live_scen_matrix.py"), mid], 600)
        step(st, "진입 경로 없는 분기 분류(현행 소스 원문 재검색)", [T("asis_live_scen_unreached.py"), mid], 600)
        step(st, "분기 시나리오 명세(전 분기)", [T("asis_live_scen_spec.py"), mid], 600)
        if os.path.exists(P("Doc", "asislive", mid, "save_scenario.json")): step(st, "AS-IS↔TO-BE 저장 인자 대조", [T("asis_live_save_cmp.py"), mid], 600)   # 저장 실행 자체는 묶음에 넣지 않는다(DB 에 쓰는 작업 — 메뉴로 따로)
        bad = [s for s in st if s["rc"] not in (0, None)]
        out["status"] = "OK" if not bad else "PARTIAL"; out["end"] = now()
        if out["status"] == "OK":  # 2026-11-20 이 묶음이 어느 원장 기준인지 남김(다음 실행 재사용 판단 · asis_fp.py)
            try:
                sys.path.insert(0, P("tools", "Harness", "verify")); import asis_fp; asis_fp.record(mid, "bundle", "screen_bundle")
            except Exception as _e: print("[원장 지문 기록 실패] %s" % _e)
        save(mid, out)
        print("\n[%s] %s AS-IS 런처 실측 묶음 · 단계 %d · 실패 %d%s · %ds" % (out["status"], mid, len(st), len(bad), (" (" + ", ".join("%s rc=%s" % (s["step"][:14], s["rc"]) for s in bad) + ")") if bad else "", sum(s["sec"] for s in st)))
        print("@@LINK 📂 AS-IS 실측|Doc/asislive/%s" % mid)
        return 0 if not bad else 2
    finally:
        unlock()


if __name__ == "__main__":
    sys.exit(main())
