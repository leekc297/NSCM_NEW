import pathlib,shutil
O=pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SSP0023_PERF_CLOUD_20261214/A_DB'); N=pathlib.Path(r'C:/Projects/NSCM/_artifacts/_deploy_packages/SSP0023_PERF_CLOUD_20261215/A_DB'); N.mkdir(parents=True,exist_ok=True)
rd=lambda p:pathlib.Path(p).read_text(encoding='utf-8')
def wr(n,s): (N/n).write_text(s,encoding='utf-8',newline='\n')
def rp(s,o,n,c=1): assert s.count(o)==c,(o,s.count(o)); return s.replace(o,n)
s=rd('new10.sql')
s=rp(s,'-- SOURCE-FRESH: SCM_MGR.PKG_SSP0023 PACKAGE BODY LAST_DDL=2026-12-14 18:51:18 FETCHED=2026-12-14 18:53 DB=ZIOUI1',
 '-- SOURCE-FRESH: SCM_MGR.PKG_SSP0023 PACKAGE BODY LAST_DDL=2026-11-30 19:51:02 LINES=7201 FETCHED=2026-12-15 DB=클라우드(05_SOURCE_DUMP 회신 1~5000줄)\n'
 '-- 12-14 판(SSP0023_PERF_CLOUD_20261214)을 대신함. 12-14 판은 모델 조건 10곳이 클라우드 원문 줄 끝 주석(/* 조회조건 ALL 은 조건 없음 */)과 달라 멈춤. 이 판은 10곳을 클라우드 원문 주석을 넣어 다시 만듦. 나머지 24곳은 같음\n'
 '-- 적용 뒤 PACKAGE BODY 는 7307줄(7201 + 106)이 됨')
wr('10_PATCH.sql',s)
x=rd(O/'00_PRECHECK.sql')
x=rp(x,"CASE O.OBJECT_TYPE WHEN 'PACKAGE BODY' THEN '7289 / 380238' END AS CORP_LINES_CHARS","CASE O.OBJECT_TYPE WHEN 'PACKAGE BODY' THEN '7201' END AS CLOUD_DUMP_LINES")
x=rp(x,'PROMPT === 2. 대상 PKG 상태 (2행 VALID.','PROMPT === 2. 대상 PKG 상태 (2행 VALID. BODY 줄 수가 CLOUD_DUMP_LINES 와 같으면 12-15 회신 원문과 같은 판.')
wr('00_PRECHECK.sql',x)
x=rd(O/'90_VERIFY.sql')
x=rp(x,"CASE O.OBJECT_TYPE WHEN 'PACKAGE BODY' THEN '7289 / 380238' END AS CORP_LINES_CHARS","CASE O.OBJECT_TYPE WHEN 'PACKAGE BODY' THEN '7307' END AS EXPECT_LINES")
x=rp(x,'BODY 의 LINES_CHARS 가 CORP_LINES_CHARS 와 같으면 원문(CR 제외)이 사내 적용본과 같음)','BODY 줄 수가 EXPECT_LINES 와 같으면 34곳 적용. 클라우드 원문 주석이 남아 사내 적용본 줄 수 7289 과 다름)')
wr('90_VERIFY.sql',x)
x=rd(O/'05_SOURCE_DUMP.sql'); x=rp(x,'SSP0023_CLOUD_BODY_20261214.txt','SSP0023_CLOUD_BODY_20261215.txt',2); wr('05_SOURCE_DUMP.sql',x)
for f in ('95_PERF_CHECK.sql','99_ROLLBACK.sql'): shutil.copyfile(O/f,N/f)
print(sorted(p.name for p in N.iterdir()))
