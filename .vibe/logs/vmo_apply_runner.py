import subprocess, sys, time
mid = sys.argv[1]
out = '.vibe/logs/vmo_apply_20261211175433_%s.out' % mid
with open(out, 'w', encoding='utf-8') as fo:
    t0 = time.time()
    rc = subprocess.call([sys.executable, '-u', 'tools/Harness/verify/asis_live_auto.py', mid, '--mode', 'always'], stdout=fo, stderr=subprocess.STDOUT, timeout=1800)
open(out + '.rc', 'w').write('%s %d\n' % (rc, time.time() - t0))
