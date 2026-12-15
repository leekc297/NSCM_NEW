# 클라우드 이관 패키지 SSP0046 V2. 앞 패키지(12-09, 12-14) 적용 여부와 무관하게 10_PATCH 1개로 최신이 되게 앞 변경 + 이번 변경을 차례로 담음
import pathlib,json,shutil
B=pathlib.Path(__file__).resolve().parent; D0=B.parent/'SSP0046_SSP0060_PERF_20261214'; src=(D0/'40_pkg.py').read_text(encoding='utf-8')
head,rest=src[:src.index('# ---- SSP0046:')],src[src.index('# ---- SSP0046:'):src.index("R46=lambda")]
# 1단계(앞 패키지) 치환 쌍 : 옛 폴더 기준으로 계산
g0={'__file__':str(D0/'40_pkg.py')}; exec(head+rest,g0); before,mid,S1=g0['before'],g0['rd'](D0/'PKG_SSP0046.BODY.TOBE.sql'),g0['PS46']
g={'__file__':str(B/'40_pkg.py')}; h=head.replace("dt='20261214'","dt='20261214_V2'")
h=h.replace("assert x.count(o)==1 and asis.count(w)==0 and tobe.count(w)==1 and","assert x.count(o)==1 and x.count(w)==0 and")
NEW=['GATE','BOH','DEPT','PVT','NICK','STK']; marks=['E20261209-SSP0046MKT','E20261214-SSP0046BOD']+['E20261214-SSP0046'+x for x in NEW]
cond=' AND '.join(f"DBMS_LOB.INSTR(SRC, '[E20261214-SSP0046{x}]') > 0" for x in NEW)
h=h.replace("'^' not in o+w","'`' not in o+w").replace("A(q'^{o}^', q'^{w}^')","A(q'`{o}`', q'`{w}`')"); assert "q'`{o}`'" in h and "'`' not in" in h
o="{calls}\n\n  IF BAD > 0 THEN"; assert h.count(o)==1; h=h.replace(o,"  IF "+cond+" THEN\n    W('[건너뜀] 이번 변경이 모두 들어 있음');\n  ELSE\n{calls}\n  END IF;\n\n  IF BAD > 0 THEN")
exec(h,g); a=g['rd'](B/'PKG_SSP0046.BODY.ASIS.sql'); assert a==mid,'앞 패키지 결과 != 이번 원문'
P=json.load(open(B/'pairs.json',encoding='utf-8')); P=[[n,o.replace('\r\n','\n'),w.replace('\r\n','\n')] for n,o,w in P]
g['build'].__globals__['S1']=S1
# trim 은 before 본문 기준이므로 2단계 쌍은 미리 앞뒤를 맞춤
def run(rep,days): return f"""DECLARE
  V_FR VARCHAR2(8); V_TO VARCHAR2(8);
  RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR; T0 NUMBER; L0 NUMBER; P0 NUMBER; N1 NUMBER; CUR_ID NUMBER; V_AP VARCHAR2(20);
  FUNCTION ST(P_NM VARCHAR2) RETURN NUMBER IS V NUMBER;
  BEGIN
    EXECUTE IMMEDIATE 'SELECT M.VALUE FROM V$MYSTAT M, V$STATNAME N WHERE N.STATISTIC# = M.STATISTIC# AND N.NAME = :1' INTO V USING P_NM;
    RETURN V;
  EXCEPTION WHEN OTHERS THEN RETURN NULL;   /* V$ 조회 권한이 없으면 블록 수를 빈 값으로 표시 */
  END;
BEGIN
  SELECT MARK_EXPR INTO V_AP FROM (SELECT __MARK__ AS MARK_EXPR FROM DUAL);
  DBMS_OUTPUT.PUT_LINE('[적용 여부] ' || V_AP || ' ({'Y'*len(marks)} = 적용됨)');
  FOR D IN ({' UNION ALL '.join(f"SELECT {x} AS N FROM DUAL" for x in days)}) LOOP
    V_FR := TO_CHAR(SYSDATE - D.N, 'YYYYMMDD'); V_TO := TO_CHAR(SYSDATE - D.N + 55, 'YYYYMMDD');
    FOR C IN (SELECT 'Pack Biz' AS SHT, '81' AS DIV FROM DUAL UNION ALL SELECT 'Pack Biz', '82' FROM DUAL UNION ALL SELECT 'Cell Biz', '81' FROM DUAL UNION ALL SELECT 'Cell Biz', '82' FROM DUAL UNION ALL SELECT 'Cell Biz', '40' FROM DUAL) LOOP
      FOR K IN 1 .. {rep} LOOP
        T0 := DBMS_UTILITY.GET_TIME; L0 := ST('session logical reads'); P0 := ST('physical reads');
        PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST(C.SHT, C.DIV, 'ALL', 'ALL', 'ALL', NULL, NULL, 'ALL', V_FR, V_TO, 'perfchk', RC1, RC2);
        CUR_ID := DBMS_SQL.TO_CURSOR_NUMBER(RC1); N1 := 0;
        WHILE DBMS_SQL.FETCH_ROWS(CUR_ID) > 0 LOOP N1 := N1 + 1; END LOOP;
        DBMS_SQL.CLOSE_CURSOR(CUR_ID);
        DBMS_OUTPUT.PUT_LINE('[조회] ' || C.SHT || ', ' || C.DIV || ', ' || V_FR || '~' || V_TO || ', ' || K || '회차 ' || TO_CHAR((DBMS_UTILITY.GET_TIME - T0) / 100, 'FM9990.00') || '초, 행 ' || N1
                             || ', 읽은 블록 ' || (ST('session logical reads') - L0) || ', 디스크 블록 ' || (ST('physical reads') - P0));
        ROLLBACK;
      END LOOP;
    END LOOP;
  END LOOP;
END;
/
"""
mk=' || '.join(f"NVL(MAX(CASE WHEN INSTR(S.TEXT, '[{m}]') > 0 THEN 'Y' END), 'N')" for m in marks); MARK=f"(SELECT {mk} FROM ALL_SOURCE S WHERE S.OWNER = 'SCM_MGR' AND S.NAME = 'PKG_SSP0046' AND S.TYPE = 'PACKAGE BODY')"
# trim 이 asis.index(o) 를 쓰므로 2단계 쌍의 앞 공백을 여기서 맞춤(빼는 공백은 같은 것만)
def fit(o,w):
    i=0
    while i<min(len(o),len(w)) and o[i]==w[i] and o[i] in ' \n': i+=1
    j=0
    while j<min(len(o),len(w))-i and o[-1-j]==w[-1-j] and o[-1-j] in ' \n': j+=1
    return o[i:len(o)-j],w[i:len(w)-j]
P=[[n,*fit(o,w)] for n,o,w in P]
def wid(n,o,w):   # 지우기만 하는 쌍은 새 글이 원문에도 있어 '이미 바뀜' 으로 잘못 보므로 앞뒤 1줄씩 넓힘
    while a.count(w) or o.startswith('--'):
        i=a.index(o); e=i+len(o); p=a.rindex('\n',0,a.rindex('\n',0,i))+1; q=a.index('\n',e+1) if a[e]=='\n' else a.index('\n',e); o,w=a[p:i]+o+a[e:q],a[p:i]+w+a[e:q]
        while o[0]==' ': o,w=o[1:],w[1:]
    assert a.count(o)==1,n; return [n,o,w]
P=[wid(*x) for x in P]
for n,o,w in P: assert o[0] not in ' \n' and w[0] not in ' \n' and o[-1] not in ' \n' and w[-1] not in ' \n',(n,o[:30],w[:30])
out=g['build']('PKG_SSP0046',before,[list(x) for x in S1]+P,marks,"""-- 앞 패키지 SSP0046_PERF_CLOUD_20261214 적용 여부와 상관없이 이 파일 1개로 최신이 됨(앞 변경 중 이미 들어 있는 곳은 건너뜀)
-- 재고 기준일 : SSP_DNM_STOCK_C 3일치를 모두 읽던 것을 최근 일자부터 1행에서 멈춤. 재고 임시 표는 81 만 담음
-- 닉네임 : 품목 마스터 SCM_ITEM_M 전체 읽기 2번 → 화면에 나올 품목만 기본키로 읽음
-- MKT_FCST : 대상이 없으면 BOD 뷰를 쓰는 4문장을 실행하지 않음
-- WH_BOH_PLAN, WH_BOH_REQ : 달력 × 계획 부등호 조인 2번 → 일자별 누적 합계 1번
-- 화면 칸 펼치기 : 행마다 SCM_MST_SITE 조회를 빼고, 주 단위로 먼저 더한 뒤 펼침
-- 부서 뷰 SCM_MST_SITE_ITEM_DEPT_V 1곳은 팀 조건이 있을 때만 읽음. 힌트 없음""",run(1,[1]).replace('__MARK__',MARK),run(2,[0,1]).replace('__MARK__',MARK))
shutil.copy(B.parents[2]/'_artifacts/_deploy_packages/SSP0046_PERF_CLOUD_20261214/A_DB/20_INDEX.sql',out/'20_INDEX.sql'); print(sorted(x.name for x in out.iterdir()))
