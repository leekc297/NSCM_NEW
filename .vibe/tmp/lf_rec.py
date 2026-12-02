# -*- coding: utf-8 -*-
import datetime, re, sys
sys.stdout.reconfigure(encoding='utf-8')
D = r'C:\Projects\NSCM\Doc\verify\_checker_defects.md'
M = r'C:\Projects\NSCM\Doc\verify\_ENGINE_MASTER.md'
at = datetime.datetime.now().strftime('%m-%d %H:%M')
d, m = open(D, 'rb').read(), open(M, 'rb').read()
tn = 'T%d' % (max(int(x) for x in re.findall(rb'\bT(\d{3,4})\b', d + m) if int(x) < 1000) + 1)
assert tn == 'T766', tn
row = (f'| {tn} | L1 편집 기대 UNKNOWN 16칸(DMF0021 TEAM_INCHARGE, KWH_CELL, KWH_MODULE, KWH_PACK, DMF0049 CUTOFF_YYYYMMDD, BIZ_TYPE_NAME, DMS_CUSTOMER, ETC_DESCR 의 신규 행, 기존 행)과 '
       'L3 DMF0021 EditButton 13문장, InsertRow 6문장이 평가 재료 없는 곳인데 계속 진단 대상으로 나옴 | lockfacts_scan.py L1 예외 문구에 칸 이름이 없어 예외를 칸 단위로 못 걺. '
       '8칸은 AS-IS 그리드에 없음(메타 SHEET_COLUMNS, 제목 SP 저장 결과). L3 19문장의 칸 위치는 조회 결과 기간 칸 값 | lockfacts_scan.py L1 예외 문구 끝에 [칸 이름] 추가, '
       'lockfacts_scan_ignore.csv 4행 추가(DMF0021_SalesPlan.cs:2984~3022, 760~820, 912~918, 3213~3257, DMF0049_Sales_ETC_Reports.cs:969~978, SpreadInfo.cs:6423~6443 원문 확인). '
       f'VMO 20261130181534_SELF_2 | 12-01 12:55 selftest ALL PASS(칸 이름 2건 포함). L1 20 → 4, L3 44 → 25, 묶음 60 → 54, 예외 720 → 755, L2 82, L5 0 그대로. --regen-compare 51화면 바뀐 칸 0 |')
line = (f'- {at} 추가: 검사기 결함 {tn}(VMO 20261130181534_SELF_2). lockfacts_scan.py L1 예외 문구 끝에 칸 이름, lockfacts_scan_ignore.csv 26 → 30행. '
        'DMF0021, DMF0049 그리드에 없는 8칸의 UNKNOWN 16건과 DMF0021 근사 범위 19문장을 예외로 등록. L1 20 → 4, L3 44 → 25, 묶음 60 → 54, 예외 720 → 755. '
        '반영 직전 값이 안 작성 때(L1 54, L3 42, L2 88, L4 2)와 다름(그 뒤 다른 안 반영). 남은 L1 4건은 DMF0020(안 20261201013017_SELF_2). '
        'selftest ALL PASS, --regen-compare 51화면 바뀐 칸 0. engine_selfcheck 전체는 VMO 게이트에서 실행')
for p, body, txt in ((D, d, row), (M, m, line)):
    nl = b'\r\n' if body.endswith(b'\r\n') else b'\n'
    with open(p, 'ab') as f:
        f.write((b'' if body.endswith(b'\n') else nl) + txt.encode('utf-8') + nl)
    new = open(p, 'rb').read()
    print(p, new.startswith(body), nl, body.count(b'\r'), new.count(b'\r'))
