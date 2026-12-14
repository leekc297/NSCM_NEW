import sys, re, time
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
p = sys.argv[1]; mode = sys.argv[2]
text = open(p, encoding='utf-8').read()
c = dbconn.connect('asis'); c.timeout = 280; c.autocommit = True
cur = c.cursor()
def drain():
    out = []
    while True:
        try:
            if cur.description: out.append(cur.fetchall())
        except Exception: pass
        if not cur.nextset(): break
    return out
# strip block comments to find real batches
batches = re.split(r'(?im)^\s*GO\s*$', text)
if mode == 'noexec':
    ok = err = 0
    for i, b in enumerate(batches, 1):
        body = re.sub(r'/\*.*?\*/', '', b, flags=re.S)
        if not re.sub(r'--[^\n]*', '', body).strip(): continue
        first = [l for l in re.sub(r'--[^\n]*', '', body).splitlines() if l.strip()][0].strip()[:60]
        try:
            cur.execute('SET NOEXEC ON;'); cur.execute(b); drain(); ok += 1; print('OK ', i, first)
        except Exception as e:
            err += 1; print('ERR', i, first, '=>', str(e)[:300])
        finally:
            try: cur.execute('SET NOEXEC OFF;')
            except Exception: pass
    print('batches ok', ok, 'err', err)
else:
    b = [x for x in batches if '-- 1-2 재고 복사' in x][0]
    b = b.replace('BEGIN TRAN;', '').replace('COMMIT TRAN;', '')
    b = re.sub(r'EXEC dbo\.PR_SCM_SYS_LOG_BATCH[^\n]*', 'SET @NOW = @NOW;', b)
    i1 = b.index('/* 룩업 IF_STOCK_CHECK'); i2 = b.index('END TRY')
    b = b[:i1] + b[i2:]
    # target-table INSERT -> temp copy
    b = b.replace("INSERT INTO ' + QUOTENAME(@DB) + N'.dbo.' + QUOTENAME(@TBL) + N' (' + @COLS + N')",
                  "IF OBJECT_ID(N''tempdb..#CHK'') IS NOT NULL DROP TABLE #CHK; SELECT TOP 0 * INTO #CHK FROM ' + QUOTENAME(@DB) + N'.dbo.' + QUOTENAME(@TBL) + N'; INSERT INTO #CHK (' + @COLS + N')")
    # count from #CHK instead of real table
    b = b.replace("(SELECT COUNT(*) FROM ' + QUOTENAME(@DB) + N'.dbo.' + QUOTENAME(@TBL) + N' S\n                     WHERE", "(SELECT COUNT(*) FROM #CHK S\n                     WHERE")
    assert '#CHK' in b
    if len(sys.argv)>3: b = b.replace('BEGIN TRY', 'DELETE FROM #STOCK_TARGET WHERE SEQ <> '+sys.argv[3]+';\nBEGIN TRY', 1)
    t = time.time()
    try:
        cur.execute(b); res = drain()
        print('run ok', round(time.time()-t,1), 's')
        for rs in res:
            for r in rs: print('  ', tuple(r))
    except Exception as e:
        print('run ERR', round(time.time()-t,1), str(e)[:500])
