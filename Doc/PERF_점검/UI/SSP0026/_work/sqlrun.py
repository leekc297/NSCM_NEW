import sys, os, subprocess, time
sys.path.insert(0, os.path.abspath('tools/DbConn')); import dbconn
r = dbconn.resolve('tobe')
pkg = os.path.abspath('_artifacts/_deploy_packages/SSP0026_PERF_CLOUD_20261209/A_DB')
run = os.path.abspath('Doc/PERF_점검/UI/SSP0026/_work/run')
for name in sys.argv[2:]:
    log = os.path.join(run, '%s_%s.log' % (sys.argv[1], name))
    rn = os.path.join(run, '_runner.sql')
    open(rn, 'w', encoding='utf-8', newline='\n').write('SPOOL "%s"\n@"%s"\nSPOOL OFF\nEXIT\n' % (log, os.path.join(pkg, name + '.sql')))
    env = dict(os.environ, NLS_LANG='KOREAN_KOREA.AL32UTF8')
    t0 = time.time()
    p = subprocess.run(['sqlplus', '-S', '-L', '%s/"%s"@//%s:%s/%s' % (r['user'], r['password'], r['host'], r['port'], r['service']), '@' + rn],
                       cwd=run, env=env, capture_output=True, timeout=1200)
    print('== %s exit=%d %.1fs log=%s' % (name, p.returncode, time.time() - t0, os.path.relpath(log)))
    if p.returncode != 0:
        print(p.stdout.decode('utf-8', 'replace')[-3000:]); break
