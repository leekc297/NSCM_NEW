from lib200 import *
H='eunjung_heo'
def run(name,commit,**kw):
    c=conn(); u=kw.get('user',USER)
    try:
        print('\n==',name); r=draft(c,**kw); print('회신',r)
        c2=conn()
        print('저장 세션 ',brief(c)); print('다른 세션 ',brief(c2)); print('하단(저장 세션)',bottom(c,u)); print('하단(다른 세션)',bottom(c2,u))
    finally:
        c.rollback(); print('복원',restore(c))
run('A 수정 2행, 2번째 행 운송수단 오류(X)',1,flag='U',trans='SEA^ZZZ')
run('B 수정 2행, 1번째 행 운송수단 오류(X)',1,flag='U',trans='ZZZ^SEA')
run('C 수정 2행, 2번째 행 실행 오류(F)',1,flag='U',trans='SEA^SEA',qty='108300^abc')
run('D 신규 2행, 2번째 행 운송수단 오류(X)',0,flag='I',trans='SEA^ZZZ',user=H)
run('E 신규 2행, 2번째 행 실행 오류(F)',0,flag='I',trans='SEA^SEA',qty='108300^abc',user=H)
