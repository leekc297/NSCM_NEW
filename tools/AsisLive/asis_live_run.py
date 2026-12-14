# -*- coding: utf-8 -*-
"""AS-IS 실측 실행기 (2026-11-12 · 승인 플랜 velvet-conjuring-lake P0)

AS-IS GSCM 런처를 호스트(AsisLive.Host.exe)로 실제 구동해 화면 1개를 열고 조회한 뒤 증거를 남긴다.
  사용: python tools/AsisLive/asis_live_run.py <화면ID> [--find-timeout 200] [--rows 50] [--no-find] [--keep]
  산출: Doc/asislive/<ID>/run_<yyyymmdd_HHMMSS>/ (run.json · calls.json · controls.json · grids.json · shots/*.png · summary.md)
        Doc/asislive/<ID>/latest.json
  종료코드: 0 정상 · 2 FAIL(화면 열기·조회 실패) · 3 미측정(환경 미비 · 증거 일부 없음) · 5 로컬 서버(8086) 미기동
AS-IS 소스는 수정하지 않는다. 비밀번호는 읽지도 입력하지도 않는다(로그인 창 OK 만 누름).
"""
import argparse, datetime as dt, glob, json, os, re, shutil, socket, subprocess, sys, time

sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "Harness"))  # 2026-12-03 VMO 20261202234727_SELF_2: 프로젝트 루트 = tools/Harness/vibe_ctx.py(NSCM = 종전 tools/AsisLive/../.. 값)
import vibe_ctx  # noqa: E402
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "Harness", "verify"))
from query_limit import LIMIT_S  # noqa: E402  조회 1번 상한(초, 기본 300)
ROOT = vibe_ctx.project_root()
GSCM = os.path.join(ROOT, "GSCM")
LAUNCH_DIR = os.path.join(GSCM, "02.Launcher", "GSCM.Launcher", "bin", "Debug")
WSL_COPY = os.path.join(GSCM, "_asis_local", "04.WSL")
HOST_SRC = os.path.join(vibe_ctx.tools_root(), "AsisLive", "host", "AsisLiveHost.cs")
HOST_BIN = os.path.join(vibe_ctx.tools_root(), "AsisLive", "host", "bin", "AsisLive.Host.exe")
HOST_EXE = os.path.join(LAUNCH_DIR, "AsisLive.Host.exe")
CSC = r"C:\Program Files (x86)\Microsoft Visual Studio\2022\BuildTools\MSBuild\Current\Bin\Roslyn\csc.exe"
REFASM = r"C:\Program Files (x86)\Reference Assemblies\Microsoft\Framework\.NETFramework\v4.6.1"
PORT = 8086

for s in (sys.stdout, sys.stderr):
    try: s.reconfigure(encoding="utf-8", errors="replace")
    except Exception: pass

# 2026-12-13 VMO 20261211204055_SELF: 화면 열기 대기(초) = 2×(조회 상한+25)+70. 호스트 대기가 조회 상한+25초(기본 325초)가 됨
# 근거 SCP0095 run_20261211_190840(열기 중 조회 285,884ms, 115초에 실패), SCP0100 run_20261211_182233(SCP0100_GET_SITE 207,384ms)
OPEN_WAIT_S = 2 * (LIMIT_S + 25) + 70

STEP = {"i": 0, "n": 4}
def step(msg):
    STEP["i"] += 1
    print("[세부 %d/%d] %s" % (STEP["i"], STEP["n"], msg), flush=True)
def now(): return dt.datetime.now()
def ts(t=None): return (t or now()).strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]

def port_open(port):
    with socket.socket() as s:
        s.settimeout(2)
        return s.connect_ex(("127.0.0.1", port)) == 0

def build_host():
    """소스가 더 새로우면 컴파일하고, Launcher 폴더에 exe·config 를 맞춘다."""
    if not os.path.isfile(HOST_BIN) or os.path.getmtime(HOST_BIN) < os.path.getmtime(HOST_SRC):
        os.makedirs(os.path.dirname(HOST_BIN), exist_ok=True)
        refs = ["mscorlib", "System", "System.Core", "System.Drawing", "System.Windows.Forms", "System.Web.Extensions"]
        cmd = [CSC, "/nologo", "/target:winexe", "/platform:anycpu", "/optimize+", "/langversion:7.3", "/nostdlib+", "/noconfig",
               "/out:" + HOST_BIN] + ["/r:%s\\%s.dll" % (REFASM, r) for r in refs] + [HOST_SRC]
        r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode != 0:
            print("[ERROR] 호스트 컴파일 실패\n" + (r.stdout or "") + (r.stderr or "")); return False
    if not os.path.isfile(HOST_EXE) or os.path.getmtime(HOST_EXE) < os.path.getmtime(HOST_BIN):
        shutil.copy2(HOST_BIN, HOST_EXE)
    src_cfg = os.path.join(LAUNCH_DIR, "GSCM.Launcher.exe.config")
    if os.path.isfile(src_cfg):
        shutil.copy2(src_cfg, HOST_EXE + ".config")
    return True

def client_base_url():
    f = os.path.join(LAUNCH_DIR, "ClientConfig.xml")
    try:
        t = re.sub(r"<!--.*?-->", "", open(f, encoding="utf-8-sig", errors="ignore").read(), flags=re.S)
        m = re.search(r'<address\s+name="GSCM"\s+baseUrl="([^"]+)"', t)
        return m.group(1) if m else ""
    except OSError:
        return ""

def other_launchers():
    """실행 중인 다른 AS-IS 런처(GSCM.Launcher / AsisLive.Host) 목록 'name(pid)'."""
    try:
        out = subprocess.run(["tasklist", "/FO", "CSV", "/NH"], capture_output=True, text=True, encoding="cp949", errors="replace").stdout
    except OSError:
        return []
    res = []
    for line in out.splitlines():
        p = [x.strip('"') for x in line.split('","')]
        if len(p) > 1 and p[0].lower() in ("gscm.launcher.exe", "asislive.host.exe"): res.append("%s(%s)" % (p[0], p[1]))
    return res

class Host:
    def __init__(self, cmddir):
        self.cmddir = cmddir; self.seq = 0; self.proc = None; self.view = None
    def start(self):
        os.makedirs(self.cmddir, exist_ok=True)
        self.proc = subprocess.Popen([HOST_EXE, "--cmddir", self.cmddir], cwd=LAUNCH_DIR)
        try:  # 2026-11-20 사용자 지시: 실측 화면 방식(창 없이 실행·창 띄우기·녹화) — harness.json asisLiveView · tools/AsisLive/asis_view.py
            sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import asis_view; self.view = asis_view.start(self.proc.pid, self.cmddir)
        except Exception as e:
            print('[WARN] 실측 화면 방식 적용 실패(창 띄우기로 진행): %s' % e, flush=True); self.view = None
        t0 = time.time()
        while time.time() - t0 < 30:
            if os.path.isfile(os.path.join(self.cmddir, "_ready.txt")): return True
            if self.proc.poll() is not None: return False
            time.sleep(0.2)
        return False
    def send(self, cmd, timeout=120, **kw):
        # 2026-11-28 VMO ASISLIVE: DMF0081 run_20261112_214238 no response 원인 미기록
        # 호스트 대기 시간은 kw 'host_timeout' 으로 넘김(요청 파일 'timeout=' 줄). open 은 호스트 최대 대기(2×host_timeout+60초)가 파이썬 대기 안에 들게 맞춤
        if cmd == "open": timeout = max(int(timeout), OPEN_WAIT_S)
        if "host_timeout" in kw: kw["timeout"] = kw.pop("host_timeout")
        elif cmd == "open" and "timeout" not in kw: kw["timeout"] = max(30, (int(timeout) - 70) // 2)
        res = self._send(cmd, timeout, kw)
        if cmd == "open" and isinstance(res, dict) and not res.get("ok"):
            try:  # 실패 때 열린 창과 끝 대화상자 5건을 남겨 막은 창을 가림
                p = self._send("ping", 10, {}); d = self._send("dialogs", 10, {"from": 0})
                res["open_diag"] = {"forms": p.get("forms") if isinstance(p, dict) else None,
                                    "dialogs": (d.get("dialogs") or [])[-5:] if isinstance(d, dict) else None}
            except Exception as e:
                res["open_diag"] = {"error": str(e)[:200]}
        return res
    def _send(self, cmd, timeout, kw):  # kw = 요청 파일 줄(dict) · 'timeout' 키가 파이썬 대기 인자와 겹치지 않게 dict 로 받음
        self.seq += 1
        base = os.path.join(self.cmddir, "%03d" % self.seq)
        with open(base + ".tmp", "w", encoding="utf-8") as f:
            f.write(cmd + "\n" + "".join("%s=%s\n" % (k, v) for k, v in kw.items()))
        os.replace(base + ".tmp", base + ".req")
        t0 = time.time(); touch_lock(); t_touch = t0                 # 11-14: 잠금 갱신(갱신 없으면 15분 뒤 다른 실행이 잠금을 죽은 것으로 보고 런처를 하나 더 띄움)
        while time.time() - t0 < timeout:
            if time.time() - t_touch > 60: touch_lock(); t_touch = time.time()
            if os.path.isfile(base + ".res.json"):
                for _ in range(20):
                    try: return json.load(open(base + ".res.json", encoding="utf-8"))
                    except (ValueError, OSError): time.sleep(0.1)
            if self.proc.poll() is not None:
                err = os.path.join(self.cmddir, "_host_error.txt")
                return {"ok": False, "error": "host exited (code %s)%s" % (self.proc.returncode, (" · " + open(err, encoding="utf-8").read()[:400]) if os.path.isfile(err) else "")}
            time.sleep(0.2)
        return {"ok": False, "error": "no response within %ss (cmd=%s)" % (timeout, cmd)}
    def stop(self):
        if self.proc and self.proc.poll() is None:
            if self.view and hasattr(self.view, 'final_shot'): self.view.final_shot()   # 2026-11-26 캡처 방식: 실행기를 닫기 직전 1장
            self.send("quit", timeout=10)
            try: self.proc.wait(10)
            except subprocess.TimeoutExpired: self.proc.kill()
        if self.view:
            try:
                r = self.view.stop(); self.view = None
                print('[AS-IS 실측 화면] 방식 %s · 투명 처리한 창 %s%s' % (r.get('mode'), r.get('moved'), (' · 녹화 ' + os.path.relpath(r['gif'], ROOT)) if r.get('gif') else '') + ((' · 캡처 %s장 %s' % (r['captures'], os.path.relpath(r['cap_dir'], ROOT))) if r.get('captures') else ''), flush=True)
                if r.get('why'): print('[WARN] 실측 화면 방식: %s' % r['why'], flush=True)
            except Exception as e:
                print('[WARN] 실측 화면 방식 마무리 실패: %s' % e, flush=True)

# ───────────────────────── DbProfile 로그 → 호출 목록 ─────────────────────────
ENTRY = re.compile(r"^I (\d{4}-\d\d-\d\d \d\d:\d\d:\d\d\.\d+) \[TheOne\.Data\.DbProfile\]", re.M)
_PROFILE_DIRS = []
def profile_dirs():
    """DbProfile 로그가 쌓이는 폴더 — 서비스 폴더(|auto|) + Framework.config 가 따로 지정한 폴더(예: GSCM.FP.Common → C:\repo\Log\GSCM.FP_Common).
    11-12 발견: FP 화면 호출은 전부 FP.Common 서비스로 가는데 그 기록만 다른 폴더라 1차 일괄에서 빠졌다."""
    if _PROFILE_DIRS: return _PROFILE_DIRS
    extra = set()
    for cfg in glob.glob(os.path.join(WSL_COPY, "*", "Framework.config")):
        try: text = open(cfg, encoding="utf-8-sig", errors="replace").read()
        except OSError: continue
        for blk in re.findall(r'<logger\s+name="TheOne\.Data\.DbProfile".*?</logger>', text, re.S):
            m = re.search(r'name="Directory"\s+value="([^"]+)"', blk)
            if m and "|auto|" not in m.group(1): extra.add(m.group(1))
    _PROFILE_DIRS.extend([WSL_COPY] + sorted(extra))
    return _PROFILE_DIRS

def parse_dbprofile(since, until):
    calls = []
    day = {since.strftime("%Y-%m-%d"), until.strftime("%Y-%m-%d")}
    files = []
    for d in profile_dirs(): files += glob.glob(os.path.join(d, "**", "DbProfile_*.log"), recursive=True)
    for f in files:
        if not any(d in os.path.basename(f) for d in day): continue
        try: text = open(f, encoding="cp949", errors="replace").read()
        except OSError: continue
        service = os.path.basename(os.path.dirname(f))
        ms = list(ENTRY.finditer(text))
        for i, m in enumerate(ms):
            at = dt.datetime.strptime(m.group(1)[:26], "%Y-%m-%d %H:%M:%S.%f")
            if not (since <= at <= until): continue
            body = text[m.end(): ms[i + 1].start() if i + 1 < len(ms) else len(text)]
            def fld(name):
                x = re.search(r"^%s\s*:[ \t]*(.*)$" % re.escape(name), body, re.M)
                return x.group(1).strip() if x else ""
            def block(name, nxt):
                x = re.search(r"^%s\s*:[ \t]*\n(.*?)(?=^%s\s*:|\Z)" % (re.escape(name), re.escape(nxt)), body, re.M | re.S)
                return x.group(1).strip() if x else ""
            ptxt = block("PARAMETERS", "INLINE_QUERY")
            params = {}
            for pm in re.finditer(r"(\w+)=('(?:[^']|'')*'|NULL|[^,]*)(?:,\s*|$)", ptxt):
                v = pm.group(2).strip()
                params[pm.group(1)] = None if v == "NULL" else (v[1:-1].replace("''", "'") if v.startswith("'") else v)
            res = fld("RESULT"); rm = re.match(r"(-?\d+)\s*\((.*?)\)", res)
            em = re.match(r"([\d,\.]+)\s*msec", fld("EXECUTION_TIME"))
            fq = fld("FOXQUERY_ID")
            qtxt = block("QUERY", "PARAMETERS")
            sp = qtxt.split("\n")[0].strip() or fq.split(".")[-1]
            # FP.Common 형식: QUERY 에 "EXEC 프로시저 @인자=N'값',…" 이 통째로 있고 PARAMETERS 는 비어 있다(앞에 '---' 설명 줄이 붙기도 함)
            xm = re.search(r"(?im)^\s*EXEC(?:UTE)?\s+((?:\[?\w+\]?\.)*\[?\w+\]?)[ \t]*(.*)$", qtxt)
            if xm and (sp.startswith("-") or sp.upper().startswith("EXEC")):
                sp = xm.group(1).replace("[", "").replace("]", "")
                if not params:
                    for pm in re.finditer(r"@(\w+)\s*=\s*(N?'(?:[^']|'')*'|NULL|[^,\s]+)", xm.group(2)):
                        v = pm.group(2); v = v[1:] if v.startswith("N'") else v
                        params[pm.group(1)] = None if v == "NULL" else (v[1:-1].replace("''", "'") if v.startswith("'") else v)
            elif sp.startswith("-"):
                nl = [x.strip() for x in qtxt.split("\n") if x.strip() and not x.strip().startswith("-")]
                sp = (nl[0] if nl else sp)[:120]
            calls.append({"at": ts(at), "service": service, "foxquery_id": fq, "sp": sp,
                          "caller": fld("CALLER"), "exec_type": fld("EXECUTION_TYPE"), "rows": int(rm.group(1)) if rm else None, "rows_kind": rm.group(2) if rm else res,
                          "ms": float(em.group(1).replace(",", "")) if em else None, "params": params, "inline": block("INLINE_QUERY", "\x00")[:2000]})
    calls.sort(key=lambda c: c["at"])
    return calls

def wait_quiet(since, quiet_sec=3, max_sec=60):
    """DbProfile 에 새 호출이 quiet_sec 동안 없을 때까지 기다린다."""
    t0 = time.time(); last_n = -1; last_change = time.time()
    while time.time() - t0 < max_sec:
        n = len(parse_dbprofile(since, now()))
        if n != last_n: last_n = n; last_change = time.time()
        elif time.time() - last_change >= quiet_sec: return True
        time.sleep(1)
    return False

def _pid_alive(pid):
    """Windows 프로세스 생존 확인(OpenProcess + GetExitCodeProcess 259 = 실행 중). 확인 실패는 살아 있는 것으로 본다"""
    try:
        import ctypes
        h = ctypes.windll.kernel32.OpenProcess(0x1000, False, pid)
        if not h: return False
        c = ctypes.c_ulong(0); ctypes.windll.kernel32.GetExitCodeProcess(h, ctypes.byref(c)); ctypes.windll.kernel32.CloseHandle(h)
        return c.value == 259
    except Exception: return True


def note_lock_wait(tag, sec, owner, got):
    """2026-11-30 VMO 20261130100355_SELF: 잠금 대기가 1초를 넘으면 Doc/asislive/_lock_wait.csv 에 1행(시각 = 대기 끝). 쓰기 실패는 실측을 막지 않는다"""
    if sec <= 1: return
    try:
        import csv
        p = os.path.join(ROOT, "Doc", "asislive", "_lock_wait.csv"); new = not os.path.exists(p)
        with open(p, "a", encoding="utf-8", newline="") as f:
            w = csv.writer(f)
            if new: w.writerow(["at", "lock", "args", "wait_sec", "owner", "got"])
            w.writerow([ts()[:19], tag, " ".join([os.path.basename(sys.argv[0])] + sys.argv[1:]), "%.1f" % sec, owner, "Y" if got else "N"])
    except Exception: pass


def acquire_lock(tag):
    """동시 실행 잠금 — 실측 2개가 겹치면 DbProfile 시간 구간이 섞인다. 반환 False = 10분 대기 초과"""
    lock = os.path.join(ROOT, "Doc", "asislive", "_run.lock"); os.makedirs(os.path.dirname(lock), exist_ok=True); t_lock = time.time(); owner = ""
    while True:
        try:
            fd = os.open(lock, os.O_CREAT | os.O_EXCL | os.O_WRONLY); os.write(fd, ("%d %s %s" % (os.getpid(), tag, ts())).encode()); os.close(fd); break
        except FileExistsError:
            try:
                owner = open(lock).read().strip() or owner
                if time.time() - os.path.getmtime(lock) > 900: os.remove(lock); continue      # 15분 넘게 갱신 없는 잠금 = 죽은 실행
                if not _pid_alive(int(open(lock).read().split()[0])): os.remove(lock); continue   # 11-15: 소유 프로세스가 없는 잠금(중단된 실행) = 바로 정리
            except OSError: continue
            if time.time() - t_lock > 600:
                note_lock_wait(tag, time.time() - t_lock, owner, False); return False
            if int(time.time() - t_lock) % 30 == 0: print("[대기] 다른 AS-IS 실측 실행 중 — 끝나면 시작", flush=True)
            time.sleep(1)
    import atexit; atexit.register(lambda: os.path.exists(lock) and os.remove(lock))
    globals()["_LOCK"] = lock
    note_lock_wait(tag, time.time() - t_lock, owner, True)
    return True

def touch_lock():
    try: os.utime(globals().get("_LOCK"), None)
    except (OSError, TypeError): pass

def env_ready():
    """(code, why, base_url) — code 0 이면 준비됨"""
    if not port_open(PORT): return 5, "로컬 AS-IS 서버(%d) 미기동 — VM '🖥 AS-IS IIS Start' 먼저" % PORT, ""
    base = client_base_url()
    if "localhost:%d" % PORT not in base and "127.0.0.1:%d" % PORT not in base: return 3, "ClientConfig.xml 접속 주소가 로컬이 아님: %s" % base, base
    if not build_host(): return 3, "호스트 준비 실패", base
    return 0, "", base

MIN_MENU = 50  # 정상 실측 계정 메뉴 = 273개(2026-11-20 jaeuk.shin), Guest = 5개(2026-11-24 WJDF)


def live_user():
    """실측 로그인 계정 = tools/Harness/harness.json asisLiveUser(없으면 jaeuk.shin: 2026-11-20 실측 정상 계정, 메뉴 273개)"""
    try:
        h = json.load(open(vibe_ctx.harness_file(), encoding="utf-8-sig"))
        return str(h.get("asisLiveUser") or "jaeuk.shin").strip()
    except Exception:
        return "jaeuk.shin"

def warm_menu(user):
    """2026-11-26 AS-IS 메뉴 SP 데우기. 런처 메뉴 조회 UP_FX_GetGSCMAuthenticationMenuList 는 메뉴 아이콘(Icon) 68,681,092바이트를 읽는다.
       AS-IS 개발 DB 캐시가 식은 뒤 첫 호출은 256초(11-26 17:03 직접 실행)로, 런처 제한 30초를 넘겨 메뉴 0건 FAIL 이 난다(11-24 18:53 · 11-25 01:49·05:09 · 11-26 16:53~16:59 DbProfile).
       런처를 띄우기 전에 같은 SP 를 서버 안 임시 테이블로 한 번 실행해(결과를 받지 않음 · 캐시가 데워져 있으면 0.8초) 캐시를 데운다. 실패해도 실측은 계속한다.
       반환 (초, 행 수) 또는 (None, 사유)"""
    try:
        sys.path.insert(0, os.path.join(vibe_ctx.tools_root(), "DbConn")); import dbconn
        c = dbconn.connect("asis")
        try: c.timeout = 600
        except Exception: pass
        cur = c.cursor()
        cur.execute("SELECT ISNULL(DefaultGroupID, '') FROM dbo.TB_FX_User WITH (NOLOCK) WHERE UserID = ?", (user,)); g = (cur.fetchone() or [""])[0] or "ADMIN"
        t0 = time.time()
        cur.execute("""SET NOCOUNT ON;
CREATE TABLE #m (MenuID nvarchar(20), ProgramID nvarchar(20), PrntMenuID nvarchar(20), NavigatePath nvarchar(1000), Title nvarchar(250), Description nvarchar(250), Parameter nvarchar(250),
 ProgramPath nvarchar(500), ClassName nvarchar(500), SortOrder int, MenuLevel int, MenuAction int, CollapsedIconClass nvarchar(50), ExpandedIconClass nvarchar(50), Icon varbinary(max), Expanded bit, MenuVisible bit);
INSERT INTO #m EXEC dbo.UP_FX_GetGSCMAuthenticationMenuList @UserID = ?, @GroupID = ?, @ProgramId = '';
SELECT COUNT(*) FROM #m; DROP TABLE #m;""", (user, g))
        while cur.description is None and cur.nextset(): pass
        n = cur.fetchone()[0]; sec = round(time.time() - t0, 2); c.close()
        return sec, n
    except Exception as e:
        return None, "%s: %s" % (type(e).__name__, str(e)[:200])


def start_session(cmddir):
    """호스트 기동 → 로그인 → 메인 대기 → 최대화. 반환 (host|None, info, why)"""
    # 2026-12-11 8086 미기동이면 메뉴 데우기, 런처 기동 전에 사유 반환(종전: 'host exited (code 4294967295)' 만 남음)
    if not port_open(PORT): return None, {}, "로컬 AS-IS 서버(%d) 미기동 — VM '🖥 AS-IS IIS Start' 먼저" % PORT
    sec, n = warm_menu(live_user())
    if sec is None: print("[WARN] AS-IS 메뉴 SP 데우기 실패(실측은 계속): %s" % n, flush=True)
    else: print("[AS-IS 메뉴 데우기] UP_FX_GetGSCMAuthenticationMenuList %s초 · %s행%s" % (sec, n, " · 캐시가 식어 있었음(런처 제한 30초 초과 구간)" if sec > 30 else ""), flush=True)
    host = Host(cmddir); info = {"menu_warm_sec": sec, "menu_warm_rows": n}
    if not host.start(): return None, info, "호스트 기동 실패"
    want = live_user()
    r = host.send("login", timeout=90, user=want)
    if not r.get("ok"): host.stop(); return None, info, "로그인 창 처리 실패: " + str(r.get("error"))
    info["user_id"] = r.get("userId"); info["prev_user_id"] = r.get("prevUserId")
    r = host.send("wait_main", timeout=240)
    if not r.get("ok"): host.stop(); return None, info, "메인 화면 대기 실패: " + str(r.get("error"))
    info["main"] = {k: r.get(k) for k in ("title", "user", "menu_count")}
    # 메뉴 목록은 서버 조회로 채워진다(SP 수 초~수십 초) — 비어 있으면 화면을 열 수 없으므로 채워질 때까지 기다린다(2026-11-12 일괄 1차: 다시 띄운 세션의 메뉴 0건 → 169 화면 '메뉴에 없음')
    t0 = time.time(); n = info["main"].get("menu_count") or 0
    while n == 0 and time.time() - t0 < 90:
        time.sleep(3); n = len(host.send("menu", timeout=60).get("items") or [])
    info["main"]["menu_count"] = n
    if n == 0: host.stop(); return None, info, "메뉴 목록이 비어 있음(메뉴 조회 실패·권한 없음) — 화면을 열 수 없음"
    # 2026-11-24 18:45 사고: 계정 WJDF 가 Guest 로 로그인(메뉴 5개, 정상 계정 273개) → 실측 대상 0개. Guest 이거나 메뉴가 기준보다 적으면 원인을 적고 멈춘다
    who = str((info["main"] or {}).get("user") or "")
    if re.search(r"Login\s*:\s*Guest", who, re.I) or n < MIN_MENU:
        host.stop(); return None, info, "로그인 계정 %s = AS-IS %s(메뉴 %d개, 기준 %d개 이상). harness.json asisLiveUser 를 AS-IS 권한 계정으로 지정" % (info.get("user_id"), "Guest" if "Guest" in who else "권한 부족", n, MIN_MENU)
    host.send("maximize", timeout=30)
    if host.view: host.view.after_maximize()   # 창 없이 실행 = 최대화한 메인 창도 화면 밖으로
    return host, info, ""

_DBX = {"cx": None, "host": None}
def db_inflight():
    """이 PC 의 AS-IS 서비스(.Net SqlClient)가 AS-IS DB 에서 아직 실행 중인 요청 수 · 가장 오래된 요청의 경과 초. 조회 못 하면 (None, None).
    2026-11-12 2차에서 확인한 결함 보정: 서비스 호출 기록(DbProfile)은 호출이 끝나야 남으므로, 25초 넘게 걸리는 조회를 '호출 없음'으로 잘못 판정했다."""
    try:
        if _DBX["cx"] is None:
            sys.path.insert(0, os.path.join(vibe_ctx.tools_root(), "DbConn"))
            from dbconn import connect
            import socket
            _DBX["cx"] = connect("asis"); _DBX["cx"].autocommit = True; _DBX["host"] = socket.gethostname()
        cur = _DBX["cx"].cursor()
        cur.execute("select count(*), isnull(max(r.total_elapsed_time), 0) / 1000 from sys.dm_exec_requests r with(nolock) join sys.dm_exec_sessions s with(nolock) on s.session_id = r.session_id "
                    "where s.is_user_process = 1 and r.session_id <> @@spid and s.host_name = ? and s.program_name like '.Net SqlClient%'", _DBX["host"])
        r = cur.fetchone(); return int(r[0]), int(r[1])
    except Exception:
        try:
            if _DBX["cx"] is not None: _DBX["cx"].close()
        except Exception: pass
        _DBX["cx"] = None
        return None, None

def wait_db_clear(max_sec=1900, log=None):
    """앞 화면이 남긴 실행 중 요청이 끝날 때까지 기다린다(요청이 쌓여 DB 가 느려지는 것을 막는다). 반환 (기다린 초, 남은 요청 수)"""
    t0 = time.time(); n = None
    while time.time() - t0 < max_sec:
        n, _sec = db_inflight()
        if not n: break
        time.sleep(5)
    return round(time.time() - t0), n

def wait_find(host, t_find, dlg_before, find_timeout):
    """조회 완료 대기 — 상태바 신호 / 대화상자 뒤 정지 / 호출 없음 정지 중 먼저 오는 것. 반환 dict(signaled, time_status, total, how)"""
    t0 = time.time(); res = {"signaled": False, "time_status": "", "total": None, "how": "timeout"}
    while time.time() - t0 < find_timeout:
        r = host.send("wait_idle", timeout=30, wait=4)
        if not r.get("ok") and "host exited" in str(r.get("error")): res["how"] = "host_exited"; return res
        if r.get("signaled"): res.update(signaled=True, time_status=r.get("time_status"), total=r.get("total"), how="status"); return res
        cs = parse_dbprofile(t_find, now())
        last = max([c["at"] for c in cs], default=ts(t_find))
        idle = (now() - dt.datetime.strptime(last, "%Y-%m-%d %H:%M:%S.%f")).total_seconds()
        if (r.get("dialog_count") or 0) > dlg_before and idle >= 6: res["how"] = "dialog"; return res
        if idle >= 25 and time.time() - t0 >= 25:
            n, sec = db_inflight()                          # 끝나지 않은 조회가 있으면 계속 기다린다
            res["inflight_check"] = "미측정" if n is None else "ok"
            if n: res["inflight_max"] = max(res.get("inflight_max", 0), n); res["inflight_sec"] = sec; continue
            res["how"] = "no_signal"; return res
    n, sec = db_inflight()
    if n: res["how"] = "timeout_running"; res["inflight_sec"] = sec
    return res

def measure(host, sid, run_dir, a, run, scenario=None, close_after=False, prefill=None):
    """열린 세션에서 화면 1개 실측. run(dict)에 기록. 반환 (code, status, why)"""
    shots = os.path.join(run_dir, "shots"); os.makedirs(shots, exist_ok=True)
    def rec(name, r):
        run["steps"].append(dict(step=name, **{k: v for k, v in r.items() if k != "data"})); return r
    code, status, why = 0, "OK", ""
    dlg0 = (host.send("ping", timeout=20).get("dialog_count") or 0)
    t_open = now()
    r = rec("open", host.send("open", timeout=180, id=sid))
    run["gate"]["opened"] = bool(r.get("ok"))
    if not r.get("ok"):
        code, status, why = 2, "FAIL", "화면 열기 실패: " + str(r.get("error"))
    else:
        run["screen"] = {k: r.get(k) for k in ("form_type", "form_text", "assembly")}
        wait_quiet(t_open, 3, 60)
        rec("dump_load", host.send("dump", timeout=120, path=os.path.join(run_dir, "dump_load.json"), rows=a.rows))
        rec("shot_load", host.send("shot", timeout=60, path=os.path.join(shots, sid + "_01_load.png")))
        for st in (scenario or {}).get("set") or []:      # 조건 시나리오: 조회 전에 조회조건 값을 넣는다
            t_set = now()
            rs = rec("set", host.send("set", timeout=60, **{k: st[k] for k in ("name", "value", "prop", "index", "check", "only") if st.get(k) is not None}))
            if not rs.get("ok"): code, status, why = 3, "ERROR", "조건 설정 실패(%s): %s" % (st["name"], rs.get("error"))
            wait_quiet(t_set, 2, 30)
        if prefill and code == 0:                          # 2차: 필수 조건을 규칙으로 채운다(asis_live_fill.prefill) — 채운 내용은 전부 기록
            try: fills, left = prefill(host, sid)
            except Exception as ex: fills, left = [], ["채움 규칙 실행 중 예외: %s" % str(ex)[:200]]
            run["fills"], run["fill_left"] = fills, left
            if not run.get("scenario"): run["scenario"] = {"rule": "recent", "set": [f.get("set") for f in fills if f.get("set")]}
            else: run["scenario"]["then_fill"] = [f.get("set") for f in fills if f.get("set")]   # 시나리오 기록은 그대로 두고 채움은 따로
            if fills: rec("shot_fill", host.send("shot", timeout=60, path=os.path.join(shots, sid + "_01b_fill.png")))
        t_find = now()
        if not a.no_find and code == 0:
            dlg1 = (host.send("ping", timeout=20).get("dialog_count") or 0)
            r = rec("find", host.send("find", timeout=60))
            if not r.get("ok"): code, status, why = 2, "FAIL", "조회 실행 실패: " + str(r.get("error"))
            run["find"] = wait_find(host, t_find, dlg1, a.find_timeout)
            wait_quiet(t_find, 3, 60)
            rec("dump_find", host.send("dump", timeout=180, path=os.path.join(run_dir, "dump_find.json"), rows=a.rows))
            if not (scenario or {}).get("set"):                # 11-17 조건 시나리오가 아닌 기본 실측이 0행이면 조회 SP 재실행으로 데이터 있는 Division 을 찾아 다시 조회(asis_live_datafind)
                try:
                    import asis_live_datafind as DF
                    def _rows():
                        d = host.send("dump", timeout=180, rows=1).get("data") or {}
                        return sum(int(s.get("data_rows") or 0) for g in d.get("grids") or [] for s in g.get("sheets") or [])
                    def _refind():
                        t2 = now(); host.send("find", timeout=60); run["find"] = wait_find(host, t2, 0, a.find_timeout); wait_quiet(t2, 3, 60)
                    o_df = {}; n_df = DF.ensure_rows(host, sid, o_df, t_find, _rows, _refind)
                    if o_df.get("data_find"): run["data_find"] = o_df["data_find"]
                    if (o_df.get("data_find") or {}).get("found"):
                        rec("dump_find", host.send("dump", timeout=180, path=os.path.join(run_dir, "dump_find.json"), rows=a.rows))
                except Exception as ex:
                    run["data_find"] = {"error": "데이터 조건 탐색 실패: %s" % str(ex)[:200]}
            rec("shot_find", host.send("shot", timeout=60, path=os.path.join(shots, sid + "_02_find.png")))
        run["t_open"], run["t_find"] = ts(t_open), ts(t_find)
    run["dialogs"] = host.send("dialogs", timeout=20, **{"from": dlg0}).get("dialogs", [])
    def _sweep(step):                                      # 11-24 R71: 값 기록 뒤 런처가 띄운 팝업·경고창을 닫는다
        try: sw = host.send("sweep", timeout=150)
        except Exception as ex: sw = {"ok": False, "error": str(ex)[:200]}
        run["steps"].append(dict(step=step, ok=sw.get("ok"), left=sw.get("left"), dialogs_open=sw.get("dialogs_open"), closed=len(sw.get("closed") or []), error=sw.get("error")))
        run.setdefault("popups_closed", []).extend(sw.get("closed") or [])
        return sw
    _sweep("sweep")
    if close_after:
        rc = rec("close_screen", host.send("close_screen", timeout=60))
        if rc.get("open_screens") not in (0, None): run["close_left"] = rc.get("open_screens")
        sw = _sweep("sweep_after_close")
        if not sw.get("ok") or (sw.get("left") or 0) > 0 or (sw.get("dialogs_open") or 0) > 0:
            run["close_left"] = run.get("close_left") or {"left": sw.get("left"), "dialogs_open": sw.get("dialogs_open"), "error": sw.get("error")}
    return code, status, why

def collect(sid, run_dir, run, t0, t1, a, code, status, why):
    """서버 호출 기록·덤프 정리·요약·게이트. 반환 (code, status, why)"""
    shots = os.path.join(run_dir, "shots")
    calls = parse_dbprofile(t0, t1)
    t_open_s, t_find_s = run.get("t_open"), run.get("t_find")
    for c in calls:
        c["phase"] = "login" if not t_open_s or c["at"] < t_open_s else ("load" if a.no_find or c["at"] < t_find_s else "find")
    json.dump({"id": sid, "window": [ts(t0), ts(t1)], "source": "DbProfile_*.log (GSCM/_asis_local/04.WSL)", "note": "시간 구간으로 자름 — 같은 시간대에 다른 AS-IS 사용자가 있으면 섞일 수 있음",
               "mixed_risk": bool(run.get("other_launchers")), "other_launchers": run.get("other_launchers") or [],
               "calls": calls}, open(os.path.join(run_dir, "calls.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    dump = {}
    for name in ("dump_find.json", "dump_load.json"):
        p = os.path.join(run_dir, name)
        if os.path.isfile(p):
            try: dump = json.load(open(p, encoding="utf-8")); run["dump_used"] = name; break
            except ValueError: pass
    grids = dump.get("grids") or []
    json.dump({"id": sid, "from": run.get("dump_used"), "screen": dump.get("screen"), "controls": dump.get("controls") or [], "layout_items": dump.get("layout_items") or []},
              open(os.path.join(run_dir, "controls.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump({"id": sid, "from": run.get("dump_used"), "total": dump.get("total"), "time_status": dump.get("time_status"), "grids": grids},
              open(os.path.join(run_dir, "grids.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    sheets = [s for g in grids for s in (g.get("sheets") or [])]
    hdr_cols = sum(1 for s in sheets for c in (s.get("columns") or []) if any(h for h in (c.get("header") or [])))
    data_rows = sum(s.get("data_rows") or 0 for s in sheets); grid_rows = sum(s.get("rows") or 0 for s in sheets)
    pngs = [f for f in glob.glob(os.path.join(shots, "*.png")) if os.path.getsize(f) > 2000]
    scr_calls = [c for c in calls if c["phase"] in ("load", "find")]
    g = run["gate"]
    g["grid_headers"] = hdr_cols > 0; g["grid_rows"] = data_rows > 0; g["shots"] = len(pngs); g["calls"] = len(scr_calls)
    g["calls_with_params"] = sum(1 for c in scr_calls if c["params"])
    run["counts"] = {"controls": len(dump.get("controls") or []), "layout_items": len(dump.get("layout_items") or []), "grids": len(grids), "sheets": len(sheets),
                     "header_cols": hdr_cols, "data_rows": data_rows, "grid_rows": grid_rows, "calls_total": len(calls), "calls_screen": len(scr_calls),
                     "calls_find": sum(1 for c in scr_calls if c["phase"] == "find"), "dialogs": len(run.get("dialogs") or [])}
    fnd = run.get("find") or {}; scr = run.get("screen") or {}
    L = ["# AS-IS 실측 요약 — %s" % sid, "", "- 실행: %s ~ %s · 계정 %s · 상태 %s" % (run["started"], ts(t1), run.get("user_id"), status),
         "- 화면: %s (%s)" % (scr.get("form_text"), scr.get("form_type")),
         "- 조회 결과: %s · %s · 완료 판단 %s" % (fnd.get("total"), fnd.get("time_status"), fnd.get("how")),
         "- 조건: %s" % (("시나리오 " + json.dumps(run.get("scenario"), ensure_ascii=False)) if run.get("scenario") else "AS-IS 화면 기본값"), "", "## 호출된 SP (화면 로드·조회)", "",
         "| 시각 | 구간 | 서비스 | SP | 건수 | ms | 인자 |", "|---|---|---|---|---|---|---|"]
    for c in scr_calls:
        ps = ", ".join("%s=%s" % (k, v) for k, v in c["params"].items())[:300].replace("|", "/")
        L.append("| %s | %s | %s | %s | %s | %s | %s |" % (c["at"][11:], c["phase"], c["service"], c["sp"], c["rows"], c["ms"], ps))
    L += ["", "## 조회조건 (LayoutControl 라벨)", "", "| 라벨 | 컨트롤 | 필수 |", "|---|---|---|"]
    for it in dump.get("layout_items") or []:
        if it.get("control"): L.append("| %s | %s | %s |" % (it.get("label"), it.get("control"), "Y" if it.get("required") else ""))
    L += ["", "## 그리드", ""]
    for gr in grids:
        for s in gr.get("sheets") or []:
            vis = [c for c in s.get("columns") or [] if str(c.get("visible")) != "False"]
            L.append("- %s / %s: 행 %s · 컬럼 %s(보임 %s) · 헤더 %s단 · 고정 컬럼 %s" % (gr.get("name"), s.get("name"), s.get("rows"), s.get("cols"), len(vis), s.get("header_rows"), s.get("frozen_cols")))
    if run.get("other_launchers"):
        L += ["", "> 주의: 실행 중 다른 AS-IS 런처가 떠 있었음(%s) — 호출 기록에 그쪽 호출이 섞였을 수 있음" % ", ".join(run["other_launchers"])]
    if run.get("dialogs"):
        L += ["", "## 대화상자", ""] + ["- %s [%s] %s → %s" % (d.get("at"), d.get("caption"), " / ".join((d.get("text") or "").splitlines())[:200], d.get("action")) for d in run["dialogs"]]
    with open(os.path.join(run_dir, "summary.md"), "w", encoding="utf-8") as f:
        f.write(chr(10).join(L) + chr(10))
    if code == 0:
        miss = [k for k, ok in (("화면 열림", g.get("opened")), ("그리드 헤더", g["grid_headers"] or not grids), ("캡처", g["shots"] > 0), ("서버 호출 기록", g["calls"] > 0)) if not ok]
        if miss: code, status, why = 3, "ERROR", "증거 미측정: " + ", ".join(miss)
    return code, status, why

def rel(p): return os.path.relpath(p, ROOT).replace(os.sep, "/")

def save_run(sid, run_dir, run, code, status, why, links=True):
    run["status"] = status; run["why"] = why; run["ended"] = ts(); run["exit"] = code
    json.dump(run, open(os.path.join(run_dir, "run.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    json.dump({"id": sid, "run_dir": rel(run_dir), "status": status, "at": run["ended"]},
              open(os.path.join(ROOT, "Doc", "asislive", sid, "latest.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    if links:
        print("@@LINK 📂 AS-IS 실측 폴더|" + rel(run_dir))
        if os.path.isfile(os.path.join(run_dir, "summary.md")):
            print("@@LINK 📄 AS-IS 실측 요약|" + rel(os.path.join(run_dir, "summary.md")))
        print("[%s] %s AS-IS 실측 %s%s (exit %d)" % ("OK" if code == 0 else ("FAIL" if code == 2 else "ERROR"), sid, status, (" — " + why) if why else "", code), flush=True)
    return code

def new_run(sid, started):
    run_dir = os.path.join(ROOT, "Doc", "asislive", sid, "run_" + started.strftime("%Y%m%d_%H%M%S"))
    os.makedirs(os.path.join(run_dir, "shots"), exist_ok=True)
    return run_dir, {"id": sid, "started": ts(started), "tool": "asis_live_run.py", "steps": [], "status": "ERROR", "gate": {}}

def load_scenario(path):
    """조건 시나리오 JSON: {"name": "...", "set": [{"name": "<컨트롤 이름>", "value": "<값>"}, ...]} — 조회 전에 순서대로 넣는다"""
    if not path: return None
    with open(path, encoding="utf-8") as f: return json.load(f)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("id"); ap.add_argument("--find-timeout", type=int, default=200); ap.add_argument("--rows", type=int, default=50)
    ap.add_argument("--no-find", action="store_true"); ap.add_argument("--keep", action="store_true", help="끝나도 런처를 닫지 않음")
    ap.add_argument("--scenario", default="", help="조건 시나리오 JSON 경로")
    a = ap.parse_args()
    sid = a.id.strip().upper(); started = now()
    run_dir, run = new_run(sid, started)
    step("환경 점검 (로컬 서버 %d · 접속 주소 · 호스트)" % PORT)
    c0, w0, base = env_ready(); run["client_base_url"] = base
    if c0: return save_run(sid, run_dir, run, c0, "ERROR", w0)
    if not acquire_lock(sid): return save_run(sid, run_dir, run, 3, "ERROR", "다른 AS-IS 실측이 끝나지 않음(잠금 10분 대기 초과)")
    run["other_launchers"] = other_launchers()
    if run["other_launchers"]:
        print("[WARN] 다른 AS-IS 런처가 실행 중(%s) — 그 런처를 조작하면 호출 기록(calls.json)에 섞입니다" % ", ".join(run["other_launchers"]), flush=True)
    try:
        scenario = load_scenario(a.scenario); run["scenario"] = scenario
    except (OSError, ValueError) as e:
        return save_run(sid, run_dir, run, 3, "ERROR", "시나리오 파일을 읽지 못함: %s" % e)
    step("런처 기동·로그인 (저장된 값으로 OK)")
    host, info, why = start_session(os.path.join(run_dir, "_cmd")); run.update(info)
    if not host: return save_run(sid, run_dir, run, 2, "FAIL", why)
    try:
        step("화면 열기·조회·덤프·캡처 %s" % sid)
        code, status, why = measure(host, sid, run_dir, a, run, scenario)
    finally:
        if not a.keep: host.stop()
        ended = now()
    step("서버 호출 기록 수집·산출물 정리·게이트 판정")
    code, status, why = collect(sid, run_dir, run, started, ended, a, code, status, why)
    g, c = run["gate"], run["counts"]
    print("게이트: 열림=%s · 그리드 헤더 컬럼=%d · 데이터 행=%d · 캡처=%d · 화면 호출=%d(인자 있음 %d) · 대화상자=%d" % (
        g.get("opened"), c["header_cols"], c["data_rows"], g["shots"], c["calls_screen"], g["calls_with_params"], c["dialogs"]), flush=True)
    return save_run(sid, run_dir, run, code, status, why)

if __name__ == "__main__":
    sys.exit(main())
