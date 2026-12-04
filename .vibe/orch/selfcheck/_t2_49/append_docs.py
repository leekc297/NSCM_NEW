# -*- coding: utf-8 -*-
"""20261202064323_SELF_2 문서 기록: LF 파일 끝에 1행씩 붙임(바이너리 쓰기 · 줄끝 유지)"""
ROOT = 'C:/Projects/NSCM/Doc/verify/'
CD = ('| T832 | DMF0049 EditButton:419, InsertRow:1068 의 칸 위치 검사 siMain.GetColumnIndex("M_" + nowYYYYMM) > siMain.GetColumnIndex(DefColumns.MEASURE) + 1 이 RAW 로 남음 '
      '| 원문 :417, :1066 if 의 두 번째 && 절이고 바로 안 :419, :1068 LockRange(iRow, MEASURE + 1, iRow, M_현재월 - 1, true) 가 잠그는 칸 c 는 MEASURE + 1 <= c <= M_현재월 - 1 이라 그 칸에서는 검사가 항상 참임. atom 에 이 모양 해석 없음 '
      '| facts_lockrules.py colpos_range_guard 추가. 원자가 X.GetColumnIndex(A) > X.GetColumnIndex(B) + 1 이고 지금 잠금 문장이 같은 X 의 LockRange, LockRange2(r, X.GetColumnIndex(B) + 1, r, X.GetColumnIndex(A) - 1, …) 이며 '
      'own_if 바로 바깥 if 조건(|| 없음)의 && 절에 그 원자가 있을 때만 TRUE. 공백 빼고 비교. else 쪽 :423, :1072(끝 칸 GetMaxColumnIndex)는 RAW 유지. VMO 20261202064323_SELF_2 '
      '| 2026-12-03 20:52 facts_lockrules selftest ALL PASS(TRUE 1건, 대조 7건 RAW 유지), 분기 없으면 RAW 확인. DMF0049 재생성 실패 0, 행 수 차이 0, 바뀐 칸 1(MDF Reports.<DYNAMIC:LOOP> 조건 문구, COND/COND 유지), RAW 원자 28 → 26. '
      '52화면 재생성 실패 0, 행 수 차이 0. lockfacts_scan 묶음 4 → 2(남은 EditButton:423, InsertRow:1072). engine_selfcheck PASS |\n')
EM = ('- 12-03 20:57 추가: 검사기 결함 T832(VMO 20261202064323_SELF_2). facts_lockrules.py 가 DMF0049 EditButton:419, InsertRow:1068 의 M_ 현재월 > MEASURE + 1 검사를 잠금 범위(MEASURE + 1 ~ M_ 현재월 - 1)로 참 처리. '
      'DMF0049 RAW 원자 28 → 26, 바뀐 칸 1(COND/COND 유지), 52화면 재생성 실패 0, 행 수 차이 0. lockfacts_scan 묶음 4 → 2(else 쪽 :423, :1072 남음). engine_selfcheck PASS\n')
for name, row in (('_checker_defects.md', CD), ('_ENGINE_MASTER.md', EM)):
    p = ROOT + name
    b = open(p, 'rb').read()
    if b'VMO 20261202064323_SELF_2' in b and (b'T832' in b):
        print(name, 'already has T832'); continue
    assert b.endswith(b'\n') and b'\r\n' not in b
    with open(p, 'ab') as f:
        f.write(row.encode('utf-8'))
    b2 = open(p, 'rb').read()
    print(name, 'lines', b.count(b'\n'), '->', b2.count(b'\n'), 'CR', b2.count(b'\r'), 'ctrl08', b2.count(b'\x08'))
