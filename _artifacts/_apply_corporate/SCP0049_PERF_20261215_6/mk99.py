import re, difflib
t=open('PKG_SCP0049_BODY.FRESH7.txt',encoding='utf-8').read()
a=t.index('[E20261215-SCP0049DS2]'); b=t.index('OPEN O_RC FOR V_MEXEC',a); r=t[a:b]
k1='SIM.ITEM_ID = T1.ITEM_ID AND SIM.COMPANY_ID = T1.COMPANY_ID AND SIM.DIVISION_ID = T1.DIVISION_ID AND SIM.SITE_ID = T1.SITE_ID'
k2='U.ITEM_ID = XA.ITEM_ID AND U.COMPANY_ID = XA.COMPANY_ID AND U.DIVISION_ID = XA.DIVISION_ID AND U.SITE_ID = XA.SITE_ID'
def rep(x,o,n,c):
    assert x.count(o)==c,(o[:40],x.count(o)); return x.replace(o,n)
x=r
x=rep(x,'                                , SCM_ITEM_M_SN SIM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */\n','',2)
assert len(re.findall(r' *AND T1\.[A-Z_]+ += SIM\.[A-Z_]+\(\+\)\n',x))==8; x=re.sub(r' *AND T1\.[A-Z_]+ += SIM\.[A-Z_]+\(\+\)\n','',x)
x=rep(x,"AND NVL(TRIM(SIM.ACTIVE_FLAG), 'Y') <> 'N'","AND NVL((SELECT TRIM(SIM.ACTIVE_FLAG) FROM SCM_ITEM_M_SN SIM WHERE "+k1+"), 'Y') <> 'N'   /* [E20261215-SCP0049ITEMPK] 품목 번호 조회(품목 마스터 전체 읽기 제거) */",2)
x=rep(x,'     , SCM_ITEM_M_SN UM   /* [E20261215-SCP0049ITEMJOIN] 품목 마스터 PK 바로 연결(품목 목록 하위 조회 제거) */\n','',1)
assert len(re.findall(r' *AND XA\.[A-Z_]+ += UM\.[A-Z_]+\(\+\)\n',x))==4; x=re.sub(r' *AND XA\.[A-Z_]+ += UM\.[A-Z_]+\(\+\)\n','',x)
x=rep(x,'     , UM.ITEM_CLASS\n','     , (SELECT U.ITEM_CLASS FROM SCM_ITEM_M_SN U WHERE '+k2+') AS ITEM_CLASS   /* [E20261215-SCP0049ITEMPK] */\n',1)
x=rep(x,"     , NVL(TRIM(UM.CELL_TYPE), '-') AS CELL_TYPE\n","     , NVL(TRIM((SELECT U.CELL_TYPE FROM SCM_ITEM_M_SN U WHERE "+k2+")), '-') AS CELL_TYPE   /* [E20261215-SCP0049ITEMPK] */\n",1)
x=rep(x,'THEN UM.ITEM_UOM','THEN (SELECT U.ITEM_UOM FROM SCM_ITEM_M_SN U WHERE '+k2+') /* [E20261215-SCP0049ITEMPK] */',1)
newfull=t[:a]+x+t[b:]
open('PKG_SCP0049_BODY.EXPECT_ITEMPK.txt','w',encoding='utf-8',newline='\n').write(newfull)
O=r.split('\n'); N=x.split('\n')
pairs=[]
for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,O,N,autojunk=False).get_opcodes():
    if tag=='equal': continue
    ctx=O[i1-1]; assert ctx==N[j1-1]
    old='\n'.join([ctx]+O[i1:i2])+'\n'; new='\n'.join([ctx]+N[j1:j2])+'\n'
    pairs.append((new,old))
# verify reverse in python
y=x
for new,old in pairs:
    assert y.count(new)==1,(new[:60],y.count(new)); y=y.replace(new,old)
assert y==r
def q(s):
    assert "~'" not in s
    parts=s.split('\n')
    return " || CHR(10) || ".join("q'~%s~'"%p for p in parts)
body=''
for i,(new,old) in enumerate(pairs,1):
    body+="    rep(%s,\n        %s, %d);\n"%(q(new),q(old),i)
print(len(pairs),'pairs')
open('rb_pairs.sqlpart','w',encoding='utf-8').write(body)
