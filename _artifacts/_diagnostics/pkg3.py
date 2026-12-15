"""python pkg3.py SSP0022|SSP0023|SSP0026 : 클라우드 이관 패키지(<화면>_PERF_CLOUD_20261214) 작성. 사내 DB 원문 == TOBE 확인 뒤 씀"""
import sys,json,re,pathlib
D=pathlib.Path(r'C:/Projects/NSCM/_artifacts/_diagnostics'); ROOT=D.parents[1]; S=sys.argv[1]; PK='PKG_'+S; H=D/f'{S}_PERF_20261214'
src=(D/'SSP0046_SSP0060_PERF_20261214/40_pkg.py').read_text(encoding='utf-8'); h=src[:src.index('# ---- SSP0046:')]
def rp(s,o,n): assert s.count(o)>=1,o; return s.replace(o,n)
TAB={'SSP0022':"'SSP_ANL_SHIP_CONFIRM', 'SSP_ANL_SHIP_PLAN_EE', 'SCM_MST_SITE_ITEM'",'SSP0023':"'SSP_ANL_SHIP_CONFIRM', 'SSP_ANL_SHIP_PLAN_EE', 'SSP_ANL_SHIP_CONFIRM_CHG_REQ_DE', 'SCM_MST_SITE_ITEM'",'SSP0026':"'SSP_ANL_SHIP_REQ_P', 'SCP_EGN_OTPT_SIPM_M', 'SCM_ITEM_M'"}[S]
h=rp(h,"'DM_PLN_MKT_FCST', 'SSP_ANL_SHIP_CONFIRM', 'SCP_ANL_PRODUCTION_PLAN', 'SCM_ITEM_M'\" if n=='SSP0046'",TAB+'" if True')
h=rp(h,"'^' not in o+w","'`' not in o+w"); h=rp(h,"A(q'^{o}^', q'^{w}^')","A(q'`{cut(o)}`', q'`{w}`')"); h=rp(h,"x.count(o)==1 and asis.count(w)==0","x.count(o)==1 and x.count(w)==0")
cut=lambda o:'\n'.join(re.sub(r'(^|\s)--.*$','',l) for l in o.split('\n'))            # 원문 쪽 -- 주석은 치환기가 넘어가므로 찾을 글에서 뺌
norm=lambda s:' '+' '.join(cut(s).split())+' '
g={'__file__':str(H/'40_pkg.py'),'cut':cut}
h=h.replace("J=json.load(open(H/'pairs.json',encoding='utf-8'))","J=None"); exec(h,g); rd=g['rd']
asis,tobe=rd(H/f'{PK}.BODY.ASIS.sql'),rd(H/f'{PK}.BODY.TOBE.sql')
P=json.load(open(H/'pairs.json',encoding='utf-8')); Q=[];p=0
for x in P:                                         # 위치 없는 쌍은 앞 쌍 다음에서 차례로 찾음
    o,w=(y.replace('\r\n','\n') for y in x[-3:-1] if 1) if len(x)==4 else (y.replace('\r\n','\n') for y in x[1:3])
    i=x[0] if len(x)==4 else asis.index(o,p); Q.append((i,o,w,x[3] if len(x)==4 else x[0])); p=i+len(o)
P=Q; t=[];p=0
for i,o,w,n in P: t+=[asis[p:i],w]; p=i+len(o)
assert ''.join(t)+asis[p:]==tobe,'쌍 적용 != TOBE'
L=asis.split('\n'); st=[0]
for l in L: st.append(st[-1]+len(l)+1)
import bisect
ln=lambda p:bisect.bisect_right(st,p)-1
G=[]
for i,o,w,n in P:
    a,b=ln(i),ln(i+len(o)-1)                         # 줄 범위(끝 포함)
    if G and a<=G[-1][1]+2: G[-1][1]=max(b,G[-1][1]); G[-1][2].append((i,o,w,n))
    else: G.append([a,b,[(i,o,w,n)]])
ok=lambda l:l.strip() and not re.search(r'(^|\s)--',l)
NA=norm(asis)
def text(a,b,ps):
    s,e=st[a],st[b+1]-1; t=[];p=s
    for i,o,w,n in ps: t+=[asis[p:i],w]; p=i+len(o)
    if p>e: e=st[ln(p)+1]-1
    return asis[s:e],''.join(t)+asis[p:e]
def grow(x):
    x[0]-=1
    while not ok(L[x[0]]): x[0]-=1
    x[1]+=1
    while not ok(L[x[1]]): x[1]+=1
def merge(G):
    M=[G[0]]
    for x in G[1:]:
        if x[0]<=M[-1][1]+1: M[-1][1]=max(M[-1][1],x[1]); M[-1][2]+=x[2]
        else: M.append(x)
    return M
for x in G: grow(x)
while True:
    G=merge(G); bad=[]
    for x in G:
        o,w=text(*x)
        if not(NA.count(norm(o))==1 and asis.count(w.strip())==0 and tobe.count(w.strip())==1): bad.append(x)
    if not bad: break
    for x in bad: assert x[1]-x[0]<400,x[:2]; grow(x)
PS=[]
for x in G:
    o,w=text(*x); PS.append([', '.join(dict.fromkeys(q[3] for q in x[2]))[:60].replace('*/','').strip(),o.strip(),w.strip()]); assert not re.search(r'(?m)^/\s*$',o+w)
    if S=='SSP0026': PS[-1][0]=f'{x[0]+1}줄'
base=asis; pre=[]
if S=='SSP0026':
    W=ROOT/'Doc/PERF_점검/UI/SSP0026/_work'; base=rd(W/'body_before.sql'); A,B=base.split('\n'),asis.split('\n'); assert len(A)==len(B)
    z=[i for i,(q,r) in enumerate(zip(A,B)) if q!=r]; i,j=z[0],z[-1]; r=1
    while True:
        while not(ok(A[i-r]) and ok(A[j+r])): r+=1
        o='\n'.join(A[i-r:j+r+1]).strip()
        if norm(base).count(norm(o))==1: break
        r+=1; assert r<80
    pre=[['12-09 결과 조회 힌트',o,'\n'.join(B[i-r:j+r+1]).strip()]]; print('12-09 줄',i+1,'앞뒤',r)
MK={'SSP0022':['SITEM','CONFIRM','INV','RES'],'SSP0023':['SITEM','CONFIRM','INV','RES','DTL','MODEL'],'SSP0026':['FG','FP','OPEN','RES']}[S]
marks=(['E20261209-SSP0026RUN'] if S=='SSP0026' else [])+[f'E20261214-{S}{x}' for x in MK]
CH={'SSP0022':"""-- 출하 요청 PSI 조회 P_SSP0022_GET_SHIPMENT_PSI. 인덱스, 힌트 추가 없음
-- 사이트 품목 뷰 SSP_MST_SITE_ITEM_EE_V : 문장마다 3~4번 읽던 것을 1번만 읽음
-- 출하확정 SSP_ANL_SHIP_CONFIRM : 표 전체를 읽던 것을 인덱스 1번 읽기로 조회 품목의 행만 찾아 읽음
-- 재고 날짜 틀, 결과 적재 : 날짜, 측정값을 곱하기 전에 품목 중복을 먼저 없앰. 공장 사이트 표를 행마다 다시 읽지 않음""",
'SSP0023':"""-- 전극 출하계획 본 조회 P_SSP0023_GET_SHIPMENT_PLAN, 상세 P_SSP0023_GET_SHIPMENT_PLAN_DETAIL. 인덱스, 힌트 추가 없음
-- 모델 조건 : 품목마다 다시 부르던 FN_GET_ITEM_LIKE_CONDITION 을 조회 시작 때 1번만 실행
-- 사이트 품목 뷰 SSP_MST_SITE_ITEM_EE_V : 한 문장에서 9번 읽던 것을 1번만 읽음
-- 출하확정 SSP_ANL_SHIP_CONFIRM : 인덱스 1번 읽기로 조회 품목의 행만 찾아 읽음. 재고 날짜 틀, 결과 적재는 품목 중복을 먼저 없앰
-- 상세 : 출하계획 SSP_ANL_SHIP_PLAN_EE 를 요청 행마다 다시 읽지 않고 1번만 읽음. 변경요청 표는 조회 기간 확정 건만 읽음""",
'SSP0026':"""-- Pack 출하 요청 조회 P_SSP0026_GET_SHIPMENT_REQUEST_PACK. 앞 패키지 SSP0026_PERF_CLOUD_20261209 적용 여부와 상관없이 이 파일 1개로 최신이 됨
-- 이번 변경에 새 힌트, 인덱스 없음. 12-09 변경의 NO_PUSH_PRED(IA) 1곳이 같이 들어 있음(이미 있으면 건너뜀)
-- 화면 열 때 조건이 빈 조회는 자료를 읽지 않음. 선적계획은 뷰 대신 원장 SCP_EGN_OTPT_SIPM_M 을 바로 읽음
-- 결과 조회는 품목, 사이트 중복을 먼저 없앤 뒤 이름을 붙임"""}[S]
HEAD="""DECLARE
  RC1 SYS_REFCURSOR; RC2 SYS_REFCURSOR; T0 NUMBER; L0 NUMBER; P0 NUMBER; V_PS VARCHAR2(8); V_FR VARCHAR2(8); V_TO VARCHAR2(8); V_MODEL VARCHAR2(100);
  FUNCTION ST(P_NM VARCHAR2) RETURN NUMBER IS V NUMBER;
  BEGIN
    EXECUTE IMMEDIATE 'SELECT M.VALUE FROM V$MYSTAT M, V$STATNAME N WHERE N.STATISTIC# = M.STATISTIC# AND N.NAME = :1' INTO V USING P_NM;
    RETURN V;
  EXCEPTION WHEN OTHERS THEN RETURN NULL;   /* V$ 조회 권한이 없으면 블록 수를 빈 값으로 표시 */
  END;
  PROCEDURE S0 IS BEGIN T0 := DBMS_UTILITY.GET_TIME; L0 := ST('session logical reads'); P0 := ST('physical reads'); END;
  PROCEDURE S1(P_TAG VARCHAR2) IS
    N1 NUMBER := 0; CUR_ID NUMBER;
  BEGIN
    CUR_ID := DBMS_SQL.TO_CURSOR_NUMBER(RC1);
    WHILE DBMS_SQL.FETCH_ROWS(CUR_ID) > 0 LOOP N1 := N1 + 1; END LOOP;
    DBMS_SQL.CLOSE_CURSOR(CUR_ID);
    DBMS_OUTPUT.PUT_LINE(P_TAG || ' ' || TO_CHAR((DBMS_UTILITY.GET_TIME - T0) / 100, 'FM9990.00') || '초, 행 ' || N1 || ', 읽은 블록 ' || (ST('session logical reads') - L0) || ', 디스크 블록 ' || (ST('physical reads') - P0));
    ROLLBACK;
  END;
"""
def run(rep,full):
    if S=='SSP0026':
        div="SELECT '40' AS DIV FROM DUAL"+(" UNION ALL SELECT '81' FROM DUAL UNION ALL SELECT '82' FROM DUAL" if full else '')
        return HEAD+f"""BEGIN
  V_FR := TO_CHAR(TRUNC(SYSDATE, 'IW'), 'YYYYMMDD');
  FOR C IN ({div}) LOOP
    FOR E IN (SELECT 59 AS N FROM DUAL{' UNION ALL SELECT 120 FROM DUAL' if full else ''}) LOOP
      V_TO := TO_CHAR(TRUNC(SYSDATE, 'IW') + E.N, 'YYYYMMDD');
      FOR K IN 1 .. {rep} LOOP
        S0;
        PKG_SSP0026.P_SSP0026_GET_SHIPMENT_REQUEST_PACK('pack', C.DIV, 'ALL', 'ALL', 'ALL', 'ALL', NULL, NULL, V_FR, V_TO, 'perfchk', NULL, RC1, RC2);
        S1('[Pack] 사업부 ' || C.DIV || ', ' || V_FR || '~' || V_TO || ', ' || K || '회차');
      END LOOP;
    END LOOP;
  END LOOP;
END;
/
"""
    mt={'SSP0022':'R','SSP0023':'P'}[S]
    if S=='SSP0022': call=f"""    FOR K IN 1 .. {rep} LOOP
      S0;
      PKG_SSP0022.P_SSP0022_GET_SHIPMENT_PSI(C.DIVISION_ID, C.COMPANY_ID, 'ALL', 'ALL', V_PS, V_FR, V_TO, NULL, NULL, NULL, 'perfchk', 'SSP0022', 'Shipment Request(Electrode)', 'Y', 'Y', 'N', 'N', 'N', 'N', RC1, RC2);
      S1('[PSI] 사업부 ' || C.DIVISION_ID || ', 회사 ' || C.COMPANY_ID || ', 기준일 ' || V_PS || ', ' || V_FR || '~' || V_TO || ', ' || K || '회차');
    END LOOP;
"""
    else:
        one=lambda m:f"PKG_SSP0023.P_SSP0023_GET_SHIPMENT_PLAN(C.DIVISION_ID, C.COMPANY_ID, NULL, V_PS, V_FR, V_TO, {m}, NULL, NULL, 'perfchk', 'SSP0023', 'Shipment Plan(Electrode)', 'Y', 'Y', 'N', 'N', 'N', 'N', RC1);"
        call=f"""    FOR K IN 1 .. {rep} LOOP
      S0;
      {one('NULL')}
      S1('[본 조회] 사업부 ' || C.DIVISION_ID || ', 회사 ' || C.COMPANY_ID || ', 기준일 ' || V_PS || ', ' || V_FR || '~' || V_TO || ', ' || K || '회차');
      S0;
      PKG_SSP0023.P_SSP0023_GET_SHIPMENT_PLAN_DETAIL(C.DIVISION_ID, C.COMPANY_ID, NULL, NULL, NULL, NULL, NULL, V_PS, V_PS, V_TO, 'N', 'Y', 'KO', 'SSP0023', 'Shipment Plan Detail', 'Y', 'N', 'N', 'N', 'N', 'perfchk', 'F', RC1);
      S1('[상세] 사업부 ' || C.DIVISION_ID || ', 회사 ' || C.COMPANY_ID || ', ' || K || '회차');
    END LOOP;
"""+(f"""    SELECT MAX(MODEL_ID) INTO V_MODEL FROM SSP_ANL_SHIP_PLAN_EE WHERE PLAN_START_YYYYMMDD = V_PS AND COMPANY_ID = C.COMPANY_ID AND DIVISION_ID = C.DIVISION_ID AND MEASURE_TYPE = 'P';
    S0;
    {one('V_MODEL')}
    S1('[본 조회, 모델 1개] 사업부 ' || C.DIVISION_ID || ', 모델 ' || V_MODEL);
""" if full else '')
    return HEAD+f"""BEGIN
  SELECT MAX(PLAN_START_YYYYMMDD) INTO V_PS FROM SSP_ANL_SHIP_PLAN_EE WHERE PLAN_START_YYYYMMDD <= TO_CHAR(SYSDATE, 'YYYYMMDD');
  V_FR := TO_CHAR(TO_DATE(V_PS, 'YYYYMMDD') - 12, 'YYYYMMDD'); V_TO := TO_CHAR(TO_DATE(V_PS, 'YYYYMMDD') + 55, 'YYYYMMDD');
  FOR C IN (SELECT DIVISION_ID, COMPANY_ID
              FROM (SELECT DIVISION_ID, COMPANY_ID, ROW_NUMBER() OVER (PARTITION BY DIVISION_ID ORDER BY COUNT(*) DESC, COMPANY_ID) AS RN
                      FROM SSP_ANL_SHIP_PLAN_EE WHERE PLAN_START_YYYYMMDD = V_PS AND MEASURE_TYPE = '{mt}' GROUP BY DIVISION_ID, COMPANY_ID)
             WHERE RN = 1{'' if full else " AND DIVISION_ID = '40'"} ORDER BY DIVISION_ID) LOOP
{call}  END LOOP;
END;
/
"""
out=g['build'](PK,base,pre+PS,marks,CH,run(1,False),run(2,True))
f=out/'95_PERF_CHECK.sql'; p=f.read_text(encoding='utf-8'); LIM=f"(SELECT GREATEST(LAST_DDL_TIME, SYSDATE - 10 / 1440) FROM ALL_OBJECTS WHERE OWNER = 'SCM_MGR' AND OBJECT_NAME = '{PK}' AND OBJECT_TYPE = 'PACKAGE BODY')"
p=rp(p,'10_PATCH 적용 전 1회, 적용 뒤 1회 실행해 결과 회신','10_PATCH 적용 뒤 1회 실행해 결과 회신'); p=rp(p,"AND OBJECT_TYPE = 'PACKAGE BODY')\n GROUP BY Q.PROGRAM_LINE#",f"AND OBJECT_TYPE = 'PACKAGE BODY')\n   AND Q.LAST_ACTIVE_TIME > {LIM}\n GROUP BY Q.PROGRAM_LINE#")
p=rp(p,'(상위 15 ·','(패키지 적용 뒤, 최근 10분 안에 실행된 문장 상위 15.').rstrip()+'\n'
v3=(ROOT/'_artifacts/_deploy_packages/SSP0046_PERF_CLOUD_20261214_V3/A_DB/95_PERF_CHECK.sql').read_text(encoding='utf-8'); p+=v3[v3.index('PROMPT === 4.'):].replace('PKG_SSP0046',PK)
f.write_text(p,encoding='utf-8',newline='\n')
for q in out.iterdir():
    t=q.read_text(encoding='utf-8'); bad=[l for l in t.split('\n') if len(l.encode())>2400]; print(q.name,len(t),'긴 줄',len(bad))
