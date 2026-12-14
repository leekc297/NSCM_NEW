p='tools/Harness/verify/facts_lockrules.py'
s=open(p,encoding='utf-8',newline='').read()
nl='\r\n' if '\r\n' in s else '\n'
def rep(a,b):
    global s
    a=a.replace('\n',nl); b=b.replace('\n',nl)
    assert s.count(a)==1,(s.count(a),a[:80])
    s=s.replace(a,b)
rep("""주석 뺀 '<ctl>.SwitchLock()'(인자 없음) 호출이 있는가(DMF0045 EditButton:444 → :453)\"\"\"
""","""주석 뺀 '<ctl>.SwitchLock()'(인자 없음) 호출이 있는가(DMF0045 EditButton:444 → :453).
        VMO 20261204001506_SELF: SwitchLockEx() 도 같은 전환(숨김이면 보이게, 보이면 숨김 · SpreadInfo.cs:9708~9760 · SSP0015 EditButton:1785 → :1795)\"\"\"
""")
rep(r"""return any(re.search(r'\b[\w.]+\.SwitchLock\(\s*\)', t) for i, t in ml_ if i < ck_)""",
    r"""return any(re.search(r'\b[\w.]+\.SwitchLock(?:Ex)?\(\s*\)', t) for i, t in ml_ if i < ck_)""")
rep(r"""            if mg_:
                is_act = bool(re.fullmatch(r'[\w.]+\.GetColumnFromTag\(\s*null\s*,\s*CAppSetting\.StringAction\s*\)\.Index', ix_))
""",r"""            if mg_:
                # VMO 20261204001506_SELF(SSP0015 EditButton:1790 'int xCol1 = 0;' · :1791 'xCol1 = fps.ActiveSheet.GetColumnFromTag(null, CAppSetting.StringAction).Index;//…' · :1795):
                #   <ix> 가 변수면 메서드 안 대입이 0 초기화와 나머지 1종일 때 그 식으로 바꿔 본다. 여러 줄, ref, out, 다른 식이 섞이면 RAW 유지
                if re.fullmatch(r'[A-Za-z_]\w*', ix_):
                    as_ = {e for _, e in self.assigns(key, ix_)} - {'0'}
                    ix_ = (as_.pop() or '') if len(as_) == 1 else ''
                is_act = bool(re.fullmatch(r'[\w.]+\.GetColumnFromTag\(\s*null\s*,\s*CAppSetting\.StringAction\s*\)\.Index', ix_))
""")
rep("""    chk('SELF_2 EditButton 밖 Columns.Get 형 = RAW', 'RAW(' in R4.atom(('C', 'Other'), g_ + ' == false'))
""","""    chk('SELF_2 EditButton 밖 Columns.Get 형 = RAW', 'RAW(' in R4.atom(('C', 'Other'), g_ + ' == false'))
    # VMO 20261204001506_SELF: Columns.Get(<변수>) 형(SSP0015 EditButton:1785 SwitchLockEx → :1790, 1791 대입 → :1795 검사)
    v_ = 'fps.ActiveSheet.Columns.Get(xCol1).Visible == true'

    def a1506(sw='siMain.SwitchLockEx();', asg='xCol1 = fps.ActiveSheet.GetColumnFromTag(null, CAppSetting.StringAction).Index;//좌표 구하기', extra='', m='EditButton', cond=v_):
        s_ = ['protected override void EditButton()', '{', '    ' + sw, '    int xCol1 = 0;', '    ' + asg, '    ' + extra, '    if (' + v_ + ')', '    {', '    }', '    siDetail.SwitchLock();', '}']
        return Resolver(s_, {('C', 'EditButton'): (1, 11), ('C', 'Other'): (1, 11)}, []).expr(('C', m), cond)
    chk('SSP0015 EditButton:1795 변수 형 · 앞 SwitchLockEx = 수정 모드(TRUE)', a1506() == 'TRUE')
    chk('SSP0015 변수 형 else = FALSE', a1506(cond='else of (' + v_ + ')') == 'FALSE')
    chk('변수 형 · 앞 전환 없음(주석·검사 뒤 전환) = T684 방향(FALSE)', a1506(sw='//siMain.SwitchLockEx();') == 'FALSE')
    chk('변수 형 대조: 다른 칸 · 다른 대입 섞임 · ref 전달 · 0 초기화만 · EditButton 밖 = RAW 유지', all('RAW(' in x_ for x_ in (
        a1506(asg='xCol1 = fps.ActiveSheet.GetColumnFromTag(null, "QTY").Index;'), a1506(extra='xCol1 = 3;'), a1506(extra='SetCol(ref xCol1);'), a1506(asg=''), a1506(m='Other'))))
""")
open(p,'w',encoding='utf-8',newline='').write(s)
