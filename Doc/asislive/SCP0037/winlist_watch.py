# -*- coding: utf-8 -*-
"""AsisLive.Host 창 목록 기록(창 클래스, 소유 창) · 2026-12-10 VMO 개선안 20261203090810_SELF

배경  Doc/asislive/_scen_run_windows.log:212~213(2026-11-13 11:38:58 창 10, 11:39:28 창 6)은 창 수와 제목만 적어
      SCP0037 btnItemId 실행 때 생긴 제목 없는 창의 종류를 알 수 없었음.
기록  창마다 hwnd, 클래스, 제목, 보임 여부, 크기, 소유 창(hwnd, 클래스, 제목), 부모 창. 소유 창 제목 = 그 창을 띄운 폼.
사용  python Doc/asislive/SCP0037/winlist_watch.py [--pid N] [--every 2] [--minutes 10] [--once] [--all] [--out 파일]
        --pid 없으면 AsisLive.Host.exe 전부 · --all 이면 보이지 않는 창도 적음 · 기본 출력 Doc/asislive/SCP0037/winlist_<시각>.jsonl
      SCP0037 btnItemId 1회 실행과 같이 띄움:
        python Doc/asislive/SCP0037/winlist_watch.py --every 2 --minutes 10
        python tools/AsisLive/asis_live_scen_run.py SCP0037 --group ADMIN
      창을 조작하지 않고 읽기만 함(EnumWindows, GetWindow, GetClassName).
"""
import ctypes, json, os, subprocess, sys, time
from ctypes import wintypes

u = ctypes.windll.user32
PROC = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
GW_OWNER = 4
HERE = os.path.dirname(os.path.abspath(__file__))
u.GetParent.restype = wintypes.HWND
u.GetWindow.restype = wintypes.HWND


def host_pids():
    o = subprocess.run(["tasklist", "/FI", "IMAGENAME eq AsisLive.Host.exe", "/FO", "CSV", "/NH"], capture_output=True, text=True, errors="replace").stdout
    return [int(l.split('","')[1]) for l in o.splitlines() if l.startswith('"AsisLive')]


def _text(h):
    b = ctypes.create_unicode_buffer(256); u.GetWindowTextW(h, b, 256); return b.value


def _cls(h):
    b = ctypes.create_unicode_buffer(256); u.GetClassNameW(h, b, 256); return b.value


def _hv(h):
    return int(h or 0)


def info(h):
    r = wintypes.RECT(); u.GetWindowRect(h, ctypes.byref(r))
    ow = u.GetWindow(h, GW_OWNER); pa = u.GetParent(h)
    return {"hwnd": _hv(h), "class": _cls(h), "title": _text(h), "visible": bool(u.IsWindowVisible(h)),
            "rect": [r.left, r.top, r.right - r.left, r.bottom - r.top],
            "owner": {"hwnd": _hv(ow), "class": _cls(ow), "title": _text(ow)} if ow else None,
            "parent": _hv(pa) if pa and pa != ow else 0}


def windows(pid, all_=False):
    out = []

    def cb(h, l):
        p = wintypes.DWORD(); u.GetWindowThreadProcessId(h, ctypes.byref(p))
        if p.value == pid and (all_ or u.IsWindowVisible(h)): out.append(info(h))
        return True
    u.EnumWindows(PROC(cb), 0)
    return out


def arg(av, name, default):
    return av[av.index(name) + 1] if name in av and av.index(name) + 1 < len(av) else default


def main(av):
    if "-h" in av or "--help" in av: print(__doc__); return 0
    pid = int(arg(av, "--pid", "0")); every = float(arg(av, "--every", "2")); minutes = float(arg(av, "--minutes", "10"))
    once = "--once" in av; all_ = "--all" in av
    out = arg(av, "--out", os.path.join(HERE, "winlist_%s.jsonl" % time.strftime("%Y%m%d_%H%M%S")))
    end = time.time() + minutes * 60; last = None; n = 0
    while True:
        ps = [pid] if pid else host_pids()
        for p in ps:
            ws = windows(p, all_)
            key = json.dumps([(w["class"], w["title"], w["owner"] and w["owner"]["hwnd"]) for w in ws], ensure_ascii=False)
            if once or key != last:                     # 목록이 바뀐 때만 한 줄(창 수, 클래스, 소유 창)
                rec = {"at": time.strftime("%Y-%m-%d %H:%M:%S"), "pid": p, "count": len(ws),
                       "untitled": sum(1 for w in ws if not w["title"]), "windows": ws}
                with open(out, "a", encoding="utf-8") as f: f.write(json.dumps(rec, ensure_ascii=False) + "\n")
                n += 1; last = key
        if once or time.time() > end: break
        time.sleep(every)
    print("기록 %d줄 · %s" % (n, out))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
