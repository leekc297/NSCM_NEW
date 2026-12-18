# -*- coding: utf-8 -*-
"""60_gen_all.py 를 바탕으로 98_gen_small_pkg.py(SMALL 전용 패키지 생성기)를 만듦"""
s = open('60_gen_all.py', encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70]); s = s.replace(a, b)
def cut(a, b, keep_b=True, ins=''):
    global s
    i = s.index(a); j = s.index(b, i)
    s = s[:i] + ins + (s[j:] if keep_b else s[j + len(b):])
rep('''"""CREATE_DATA 속도 개선 클라우드 일괄 패키지 생성(1차 해시 힌트 3곳 + TACT_TIME 바뀐 행만 반영).
A() 치환 프로시저는 SSP0060 패키지 것 재사용, 치환 목록은 20_build_tobe.py, 52_build_tact.py 의 R. 생성 전 FRESH-GATE(사내 DB 원문 = TOBE)"""''',
'''"""PR_SCP_ANL_PSI_GLOBAL_SMALL 속도 개선 클라우드 패키지 생성(교체 7곳). 98a_make_gen.py 가 60_gen_all.py 에서 만듦
A() 치환 프로시저는 SSP0060 패키지 것 재사용, 치환 목록은 91_build_small.py 의 R. 생성 전 FRESH-GATE(사내 DB 원문 = ASIS 또는 TOBE)"""''')
rep("PKG = 'SCP_CREATE_DATA_PERF_CLOUD_20261217'", "PKG = 'SCP_ANL_PSI_GLOBAL_SMALL_PERF_CLOUD_20261217'")
rep("BK = 'ZB_CRTDATA_PERF_20261217'\nGT = 'GT_ANL_TACT_TIME_NEW'\n", "BK = 'ZB_GSMALL_PERF_20261217'\n")
cut("SRCINFO = {", "assert len(NAMES) == 4 and len(RL['PR_SCP_ANL_TACT_TIME']) == 11\n", keep_b=False, ins="""SRCINFO = {'PR_SCP_ANL_PSI_GLOBAL_SMALL': ('2026-12-14 10:46:30', '2026-12-17 15:25')}
MKS = ['[E20261217-GSMALL]']
g1 = runpy.run_path(str(H / '91_build_small.py'), run_name='__x__')
RL = {'PR_SCP_ANL_PSI_GLOBAL_SMALL': list(g1['R'])}
NAMES = list(RL)
assert len(NAMES) == 1 and len(RL['PR_SCP_ANL_PSI_GLOBAL_SMALL']) == 7
""")
rep("    assert db.rstrip() == t.rstrip(), 'FRESH-GATE 불일치 ' + n\n",
    "    assert db.rstrip() in (t.rstrip(), a.rstrip()), 'FRESH-GATE 불일치 ' + n\n    print('FRESH-GATE', n, 'TOBE' if db.rstrip() == t.rstrip() else 'ASIS')\n")
rep("GTDDL = (H / '51_GT_ANL_TACT_TIME_NEW.sql').read_text(encoding='utf-8').strip()\nassert \"'\" not in GTDDL\n", "")
cut('GTSTATE = f"""', 'CALLERS = f"""')
rep("-- CREATE_DATA 속도 개선 적용 전 확인. 조회만 함", "-- PR_SCP_ANL_PSI_GLOBAL_SMALL 속도 개선 적용 전 확인. 조회만 함")
rep("PROMPT === 2. 대상 4개 상태", "PROMPT === 2. 대상 상태")
cut("PROMPT === 3. 새 임시 표 {GT}", "PROMPT === 4. 부르는 객체 상태")
rep("PROMPT === 4. 부르는 객체 상태\n{CALLERS}PROMPT === 5. 지금", "PROMPT === 3. 부르는 객체 상태\n{CALLERS}PROMPT === 4. 지금")
rep("-- 클라우드 대상 4개 원문을 파일로 받음.", "-- 클라우드 대상 원문을 파일로 받음.")
rep("CRTDATA_CLOUD_SRC_20261217.txt", "GSMALL_CLOUD_SRC_20261217.txt", 2)
cut("import re as _re\n", "find = ''\n", ins="EXTRA = {}\n")
rep('stamps += f"-- SOURCE-FRESH: NEW-OBJECT SCM_MGR.{GT} TABLE FETCHED=2026-12-17 13:05 DB=ZIOUI1\\n"\n', "")
rep("gtsql = GTDDL.replace('\\n', '\\n      ')\n", "")
cut('patch = f"""{stamps}', "-- 원문은 {BK} 에 보관.", ins='''patch = f"""{stamps}-- PR_SCP_ANL_PSI_GLOBAL_SMALL 속도 개선. PROCEDURE {K}개, 바꿀 곳 {TOT}곳. 바꿀 곳을 먼저 전부 찾고 나서 컴파일함. 인덱스, 표 추가 없음
-- 띄어쓰기, 줄바꿈, -- 주석 줄 차이는 넘어가고 낱말 순서가 같은 곳을 찾음. 이미 바뀐 곳은 건너뛰고, 나머지 중 하나라도 1곳으로 정해지지 않으면 바꾸지 않고 멈춤
-- [E20261217-GSMALL] 1. Cell BOM 적재 : SCM_MODEL_COMP_TEMP 전체 읽기 대신 Parent 품목 색인(DIVISION_ID, PARENT_ITEM_ID) 경로
--                    2. 재고일수 : GT_APGS_TBL_DIO 부등호 자기 조인을 정렬 한 번으로 바꿈
--                    3. ATTRIBUTE9 MERGE, ATTRIBUTE10 UPDATE 3개를 GT_APGS_PSI_GLOBAL_SMALL2 입력 1번으로 합침
--                    4. TRANSPORT_MODE_LINE MERGE : 뷰 먼저 읽고 해시 조인(동적 표본 0 에서 GT 행마다 뷰 재실행 방지)
''')
cut("  SELECT COUNT(*) INTO N FROM ALL_TABLES WHERE OWNER = 'SCM_MGR' AND TABLE_NAME = '{GT}';", "END;\n/\n\nDECLARE\n  SRC   CLOB;")
rep("06_WAIT_CHECK 3번으로 세션 확인, 배치가 끝난 뒤 10_PATCH 다시 실행", "00_PRECHECK 4번으로 세션 확인, 배치가 끝난 뒤 10_PATCH 다시 실행")
rep("PROMPT === 2. 새 임시 표 {GT} (1행, TEMPORARY Y, DURATION SYS$TRANSACTION, COL_CNT 21)\n{GTSTATE}PROMPT === 3. 부르는 객체 상태", "PROMPT === 2. 부르는 객체 상태")
rep("PROMPT === 4. 보관한 원문", "PROMPT === 3. 보관한 원문")
rep("-- 보관 표 {BK} 의 원문으로 되돌림. 새 임시 표 {GT} 는 남김(원문은 쓰지 않음)", "-- 보관 표 {BK} 의 원문으로 되돌림")
assert '{GT}' not in s and 'GTSTATE' not in s and 'TACT' not in s and 'g2[' not in s, [l for l in s.split('\n') if 'GT}' in l or 'GTSTATE' in l or 'TACT' in l]
open('98_gen_small_pkg.py', 'w', encoding='utf-8').write(s); print('written', len(s))
