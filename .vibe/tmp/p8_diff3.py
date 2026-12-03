import sys
sys.path.insert(0, 'tools/Harness/verify')
import chkspeed_scan as c
d = 'Doc/verify/SSP0005'
rs = c.runs_of(d); run_at, rows = rs[-1]; t0, end = c.span(run_at, rows)
recs = list(c.rjl(d + '/_test_timing.jsonl'))
cw = c.cond_waits(d, run_at, rows)
a = sum(sum(w.values()) for _, _, w, _, _, _ in cw)
def s(sel, whys):
    return sum(c.num(w.get('sec')) for x in sel for w in x.get('waitWhy') or [] if isinstance(w, dict) and w.get('why') in whys)
win = [x for x in recs if c.local(x.get('at')) and t0 <= c.local(x.get('at')) <= end and x.get('status') in ('passed', 'failed', 'timedOut')]
day = [x for x in recs if str(x.get('at', ''))[:10] in ('2026-12-01', '2026-12-02')]
out = [x for x in day if not (t0 <= c.local(x.get('at')) <= end)]
print('방법1 탐지기 cond_waits 합', round(a, 1), '시험', len(cw))
print('방법2 기록 직접 합(실행 구간, rows+noResp)', round(s(win, ('rows', 'noResp')), 1), '시험', len(win))
print('손 합산 재현(12-01~02 기록 전체, rows)', round(s(day, ('rows',)), 1), '시험', len(day), '조회', sum(int(c.num((x.get('n') or {}).get('search'))) for x in day))
print('분해: 구간 rows', round(s(win, ('rows',)), 1), '+ 구간 밖 rows', round(s(out, ('rows',)), 1), '구간 밖 시험', len(out), '구간 밖 vrun', sorted({x.get('vrun') or '(없음)' for x in out}))
