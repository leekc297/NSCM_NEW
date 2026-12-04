import sys, io, contextlib
sys.path.insert(0, 'tools/Harness/verify')
import facts_lockrules as F


def old(self, key, g, line):  # 종전 동작: source_guard 로 가드 전체 교체
    sg = self.source_guard(key, line)
    return sg if sg and '…' not in sg else g


F.Resolver.full_guard = old
buf = io.StringIO()
with contextlib.redirect_stdout(buf):
    try:
        F.selftest()
    except SystemExit:
        pass
fails = [l for l in buf.getvalue().splitlines() if l.startswith('FAIL')]
print(len(fails))
print('\n'.join(fails))
