# -*- coding: utf-8 -*-
"""자동화 런처(AsisLive.Host)의 보이는 창 수를 30초마다 기록 — 창 쌓임 재발 감시. 인자: 로그 경로 · 감시할 python PID 파일"""
import collections, ctypes, subprocess, sys, time
from ctypes import wintypes

u = ctypes.windll.user32
PROC = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)
GW_OWNER = 4
u.GetWindow.restype = wintypes.HWND


def host_pids():
    o = subprocess.run(["tasklist", "/FI", "IMAGENAME eq AsisLive.Host.exe", "/FO", "CSV", "/NH"], capture_output=True, text=True, errors="replace").stdout
    return [int(l.split('","')[1]) for l in o.splitlines() if l.startswith('"AsisLive')]


def _text(h):
    b = ctypes.create_unicode_buffer(200); u.GetWindowTextW(h, b, 200); return b.value


def _cls(h):
    b = ctypes.create_unicode_buffer(256); u.GetClassNameW(h, b, 256); return b.value


def windows(pid):
    """보이는 창마다 (제목, 클래스, 소유 창). 소유 창 = 제목, 제목이 없으면 [클래스], 소유 창이 없으면 빈 글"""
    out = []

    def cb(h, l):
        p = wintypes.DWORD(); u.GetWindowThreadProcessId(h, ctypes.byref(p))
        if p.value == pid and u.IsWindowVisible(h):
            ow = u.GetWindow(h, GW_OWNER)
            out.append((_text(h), _cls(h), (_text(ow) or "[%s]" % _cls(ow)) if ow else ""))
        return True
    u.EnumWindows(PROC(cb), 0)
    return out


def line(p, w, mx):
    """로그 한 줄. 2026-12-13 20261210071937_SELF: 제목 없는 창의 클래스와 소유 창을 덧붙임(종전에는 창 수와 제목만 있어 종류를 알 수 없었음)"""
    titles = " / ".join(sorted(set(t for t, _, _ in w if t)))[:300]
    un = collections.Counter((c, o) for t, c, o in w if not t)
    kinds = " / ".join("%s x%d (소유 %s)" % (c, n, o or "없음") for (c, o), n in un.most_common())[:600]
    return "%s pid %d 창 %d 최대 %d : %s | 제목 없음 %d%s\n" % (time.strftime("%H:%M:%S"), p, len(w), mx, titles, sum(un.values()), " : " + kinds if kinds else "")


def main():
    # 2026-12-01 R281: 첫 인자가 '-' 로 시작하면 사용법만 출력(--help, -h 는 0, 그 밖 2). 종전에는 --help 를 로그 경로로 썼음
    bad = [x for x in sys.argv[1:2] if x.startswith("-")]
    if bad: print(__doc__); sys.exit(0 if set(bad) <= {"-h", "--help"} else 2)
    log = sys.argv[1]; idle = 0; mx = 0
    while idle < 20:                                  # 호스트가 10분 동안 없으면 끝
        ps = host_pids()
        if not ps: idle += 1
        else:
            idle = 0
            for p in ps:
                w = windows(p); mx = max(mx, len(w))
                with open(log, "a", encoding="utf-8") as f:
                    f.write(line(p, w, mx))
        time.sleep(30)


if __name__ == "__main__":
    main()
