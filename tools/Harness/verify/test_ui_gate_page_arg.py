"""ui_gate_runner.py --page 인자 확인 시험(2026-12-18 VMO 20261217011027_VISION).

표본
- --page ''  → 종료 1, '화면 폴더 값 없음'
- --page '.' → 종료 1, 'nscm-fe 페이지 폴더가 아님'
- --page nscm-fe/features/admin/src/pages/mail-setup → 폴더 확인 통과, 첫 줄 '[1/10]'
  (첫 줄까지만 보고 30초 안에 끊음)
"""
import pathlib
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parents[3]
RUNNER = ROOT / "_artifacts" / "_diagnostics" / "ui_gate_runner.py"
OK_PAGE = "nscm-fe/features/admin/src/pages/mail-setup"


def run_quick(page):
    r = subprocess.run(
        [sys.executable, "-u", str(RUNNER), "--menu", "TEST", "--page", page],
        capture_output=True, text=True, encoding="utf-8", errors="replace",
        timeout=30, cwd=str(ROOT),
    )
    return r.returncode, (r.stdout or "") + (r.stderr or "")


def first_line(page, limit=30):
    p = subprocess.Popen(
        [sys.executable, "-u", str(RUNNER), "--menu", "TEST", "--page", page],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, cwd=str(ROOT),
    )
    line = b""
    t0 = time.time()
    try:
        line = p.stdout.readline()
    finally:
        if p.poll() is None:
            # 하위 프로세스까지 끊음(Windows 는 taskkill /T, 그 외 kill)
            if sys.platform == "win32":
                subprocess.run(["taskkill", "/PID", str(p.pid), "/T", "/F"],
                               capture_output=True)
            else:
                p.kill()
        try:
            p.wait(timeout=10)
        except subprocess.TimeoutExpired:
            pass
    if time.time() - t0 > limit:
        return None
    return line.decode("utf-8", "replace").strip()


def main():
    fails = []

    rc, out = run_quick("")
    if rc != 1 or "화면 폴더 값 없음" not in out:
        fails.append(f"빈 값: rc={rc} out={out[:200]!r}")
    else:
        print("ok 빈 값 → 종료 1, 화면 폴더 값 없음")

    rc, out = run_quick(".")
    if rc != 1 or "nscm-fe 페이지 폴더가 아님" not in out:
        fails.append(f"'.': rc={rc} out={out[:200]!r}")
    else:
        print("ok '.' → 종료 1, nscm-fe 페이지 폴더가 아님")

    rc, out = run_quick("nscm-fe")
    if rc != 1 or "nscm-fe 페이지 폴더가 아님" not in out:
        fails.append(f"nscm-fe: rc={rc} out={out[:200]!r}")
    else:
        print("ok nscm-fe → 종료 1, nscm-fe 페이지 폴더가 아님")

    line = first_line(OK_PAGE)
    if not line or not line.startswith("[1/10]"):
        fails.append(f"정상 경로 첫 줄: {line!r}")
    else:
        print(f"ok 정상 경로 첫 줄: {line[:80]}")

    if fails:
        for f in fails:
            print("FAIL", f)
        sys.exit(1)
    print("PASS 4/4")


if __name__ == "__main__":
    main()
