import csv, sys
want = {('tools/AsisFacts/agent.ps1', '28'), ('tools/Harness/new-screen.ps1', '10'),
        ('tools/E2E/playwright.config.ts', '51'), ('tools/E2E/lib/condeval.ts', '38'),
        ('.claude/hooks/check-plan-before-test.ps1', '31'), ('.claude/hooks/check-work-mode.ps1', '15')}
rows = list(csv.reader(open(sys.argv[1], encoding='utf-8-sig')))[1:]
got = {(r[1], r[2]) for r in rows}
hit = sorted(want & got)
print('rows', len(rows), 'hit', len(hit))
print('miss', sorted(want - got))
for r in rows:
    if (r[1], r[2]) in want:
        print(r[1], r[2], r[3], '|', r[5], '|', r[6], '|', r[7], r[8], r[9], '|', r[10])
