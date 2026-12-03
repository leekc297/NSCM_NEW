# -*- coding: utf-8 -*-
"""묶음6 그 밖(개선안 20261202234731_SELF_2) 경로 줄 목록. 사용: python -u scan.py <tag> → _b6o/scan_<tag>.txt"""
import os, re, sys
sys.stdout.reconfigure(encoding='utf-8')
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
DIRS = ['tools/Analysis', 'tools/Env', 'tools/CommonSync', 'tools/Recon']
ONE = ['tools/AsisFacts/verify/crosscheck.py', 'tools/TobeFacts/verify/crosscheck.py', 'tools/AsisLocal/asis_env_check.py',
       'tools/CloudPkg/cloud_pkg.py', 'tools/VibeManager/build_vsix.py']
PAT = re.compile(r"""'\.\.'|"\.\."|harness\.json|[Cc]:[\\/]+(Projects|Users)|\bNSCM\b|sys\.path|\bROOT\b\s*=|__dirname|vibe_ctx|vibe-ctx""")


def files():
    out = []
    for d in DIRS:
        for dp, dn, fn in os.walk(os.path.join(REPO, d)):
            dn[:] = [x for x in dn if x not in ('node_modules', '__pycache__')]
            for f in fn:
                if f.endswith('.py') or f.endswith('.js'):
                    out.append(os.path.relpath(os.path.join(dp, f), REPO).replace('\\', '/'))
    return sorted(out) + ONE


if __name__ == '__main__':
    tag = sys.argv[1]
    lines = []
    fl = files()
    for f in fl:
        for i, l in enumerate(open(os.path.join(REPO, f), encoding='utf-8', errors='replace').read().split('\n'), 1):
            if PAT.search(l):
                lines.append('%s:%d: %s' % (f, i, l.rstrip('\r')[:240]))
    open(os.path.join(HERE, 'scan_%s.txt' % tag), 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('파일 %d · 줄 %d' % (len(fl), len(lines)))
