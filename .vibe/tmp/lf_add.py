# -*- coding: utf-8 -*-
import csv, datetime, io, sys
sys.stdout.reconfigure(encoding='utf-8')
P = r'C:\Projects\NSCM\tools\Harness\rules\lockfacts_scan_ignore.csv'
at = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
by = 'VMO 원문 확인'
META = r'메타 칸 순서에 없는 칸.*\[(?:%s)\]'
rows = [
    ['DMF0021', 'new_row|existing_row', META % 'TEAM_INCHARGE|KWH_CELL|KWH_MODULE|KWH_PACK',
     'AS-IS 그리드에 없는 칸. TEAM_INCHARGE 는 dbmeta SHEET_COLUMNS 에 없음, KWH_CELL, KWH_MODULE, KWH_PACK 은 VALID_YN=N(2024-04-09). 제목 SP dbo.DMF0021_GET_SPREAD_TITLE 저장 결과에 0행. '
     '잠금 문장은 GetColumnIndex != -1 검사 안(DMF0021_SalesPlan.cs:2984~3022)이고 GetColumnIndex 는 없으면 -1(SpreadInfo.cs:6423~6443)이라 실행되지 않음'],
    ['DMF0049', 'new_row|existing_row', META % 'CUTOFF_YYYYMMDD|BIZ_TYPE_NAME|DMS_CUSTOMER|ETC_DESCR',
     'AS-IS 그리드에 없는 칸. dbmeta SHEET_COLUMNS DMF0049 42행과 제목 SP dbo.DMF0049_GET_SPREAD_TITLE 저장 결과에 없음. '
     'CUTOFF_YYYYMMDD, BIZ_TYPE_NAME, DMS_CUSTOMER 잠금 문장은 GetColumnIndex != -1 검사 안(DMF0049_Sales_ETC_Reports.cs:969~978)이라 실행되지 않음. '
     'ETC_DESCR 는 CURRENCY 를 검사하는 cs:996~997 을 이 제외 근거에서 뺌(열 -1 동작 미확인)'],
    ['DMF0021', r'EditButton:\d+', r'^LOOP~ siMain\.LockRange\(i, (?:j|list_EDIT_(?:Week|Month)\[x\]), i, ',
     '시작 칸 j 와 list_EDIT_Week, list_EDIT_Month 의 칸 번호 = 조회 결과 기간 칸 목록(DMF0021_SalesPlan.cs:760~820, 912~918) 값. 같은 화면 EditButton 의 sValue, 권한 예외 행과 같은 근거. '
     'T764 반영 뒤 정적 칸 없음. 칸 순서로 평가할 재료 없음'],
    ['DMF0021', r'InsertRow:\d+', r'^LOOP~ siMain\.LockRange\(siMain\.ActiveRowIndex, siMain\.GetColumnIndex\(DefColumns\.MEASURE\) \+ 1, siMain\.ActiveRowIndex, i_EditStartCol',
     '끝 칸 i_EditStartCol = 조회 결과 기간 칸 목록과 this_YYYYMM, this_YYYYMMWW 칸 위치로 정해짐(DMF0021_SalesPlan.cs:3213~3257, 1796~1797). 같은 화면 InsertRow 의 i_EditStartCol 비교 예외 행과 같은 근거. '
     '칸 순서로 평가할 재료 없음'],
]
raw = open(P, 'rb').read()
assert raw.endswith(b'\n') and b'\r' not in raw and b'TEAM_INCHARGE' not in raw, 'state'
b = io.StringIO(newline='')
csv.writer(b, lineterminator='\n').writerows([r + [at, by] for r in rows])
open(P, 'ab').write(b.getvalue().encode('utf-8'))
new = open(P, 'rb').read()
assert new.startswith(raw)
rs = list(csv.reader(io.StringIO(new.decode('utf-8-sig'), newline='')))
print(at, len(rs), {len(r) for r in rs}, new.count(b'\r'))
