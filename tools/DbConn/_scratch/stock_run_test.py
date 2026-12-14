import sys, re, time
sys.path.insert(0, 'C:/Projects/NSCM/tools/DbConn')
import dbconn
p, seq = sys.argv[1], sys.argv[2]
target = sys.argv[3] if len(sys.argv) > 3 else None
text = open(p, encoding='utf-8').read()
c = dbconn.connect('asis'); c.timeout = 290; c.autocommit = True
cur = c.cursor()
b = [x for x in re.split(r'(?im)^\s*GO\s*$', text) if '-- 1-2 재고 지우고 복사' in x][0]
b = b.replace('BEGIN TRAN;', '').replace('COMMIT TRAN;', '')
b = re.sub(r'EXEC dbo\.PR_SCM_SYS_LOG_BATCH[^\n]*', 'SET @NOW = @NOW;', b)
i1 = b.index('/* 룩업 IF_STOCK_CHECK'); i2 = b.index('END TRY'); b = b[:i1] + b[i2:]
n0 = len(b)
b = b.replace('SET @TGT  = @FULL;', "SET @TGT  = N'#CHK';")
b = b.replace("SET @BAKN = N'OBJECT_ID(N''' + @BAKO + N''', N''U'')';", "SET @BAKN = N'OBJECT_ID(N''tempdb..#BAK'')'; SET @BAKO = N'#BAK';")
b = b.replace("            IF OBJECT_ID(N''tempdb..#L'') IS NOT NULL DROP TABLE #L;",
  "            IF OBJECT_ID(N''tempdb..#CHK'') IS NOT NULL DROP TABLE #CHK; SELECT * INTO #CHK FROM ' + @FULL + N' WHERE ' + QUOTENAME(@DCOL) + N' = ' + @DLIT + N';\n"
  "            IF OBJECT_ID(N''tempdb..#L'') IS NOT NULL DROP TABLE #L;")
b = b.replace("FROM #L L;';", "FROM #L L; SELECT (SELECT COUNT(*) FROM #BAK) AS BAK_ROWS, (SELECT COUNT(*) FROM #CHK) AS CHK_ROWS, (SELECT COUNT(*) FROM #CHK WHERE ' + QUOTENAME(@CBCOL) + N' = N''STOCK_FORCED'') AS FORCED_ROWS;';")
assert b.count('#CHK') >= 3 and '#BAK' in b
pre = 'DELETE FROM #STOCK_TARGET WHERE SEQ <> ' + seq + ';\n'
if target: pre += "UPDATE #STOCK_TARGET SET TARGET = '" + target + "';\n"
b = b.replace('BEGIN TRY', pre + 'BEGIN TRY', 1)
t = time.time()
try:
    cur.execute(b)
    while True:
        try:
            if cur.description:
                print([d[0] for d in cur.description])
                for r in cur.fetchall(): print('  ', tuple(r))
        except Exception: pass
        if not cur.nextset(): break
    print('run ok', round(time.time()-t,1), 's')
except Exception as e:
    print('run ERR', round(time.time()-t,1), str(e)[:600])
