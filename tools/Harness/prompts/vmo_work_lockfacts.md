# VMO 작업 영역 LOCKFACTS: AS-IS 잠금 사실 해석 결함

2026-11-27 사용자 지시로 세션이 손으로 하던 잠금 해석 보완(T678~T686)을 VMO 가 맡는다.

## 입력
- items = tools/Harness/verify/lockfacts_scan.py 가 잠금 사실(Doc/asisfacts/screens/<ID>/lock_rules.csv · edit_expect.csv · edit_expect_sheets.csv)에서 찾은 해석 못 한 묶음.
  - L1 편집 기대 UNKNOWN 칸 · L2 평가 불가 원자 RAW(…) · L3 근사 칸 범위(LOOP~) · L4 칸 미해석 문장(UNRESOLVED)
  - L5 탐지기 자체 점검: 예외 행(lockfacts_scan_ignore.csv)의 열 밀림, 정규식 오류, 일치 0건과 짝이 안 맞는 RAW 원자. 예외 행의 refs 는 lockfacts_scan_ignore.csv:줄, samples.text 는 행 문구
  - samples 에 화면 · 메서드:줄 · 원문 파일(GSCM/…)
- 잠금 사실을 만드는 코드 = tools/Harness/verify/facts_lockrules.py (Resolver: atom · expr · guard · lhs · loop_pos · expand · build_exp). 결함 이력 = Doc/verify/_checker_defects.md(T600~) · 진행 기록 Doc/verify/_ENGINE_MASTER.md
- 평가기 = tools/E2E/lib/condeval.ts (원자 GROUP · DIV · COL(X) · SRCH(c) · SHEET · SELF~ · COL(X)~ · EXISTS · INLOOKUP · AUTH)

## 할 일(묶음마다)
1. 원문 파일의 그 줄과 앞뒤 40줄을 읽는다. 프레임워크 메서드(LockColumn · LockRange · SetLockFlag · SwitchLock · Insert 등)는 GSCM/01.Framework/GSCM.Windows.Forms/Class/SpreadInfo.cs 와 UI/BaseForm.cs 에서 정의를 Grep 해 의미를 확인한다.
2. 둘 중 하나로 판정한다.
   - (가) 원문 구조·프레임워크 의미로 풀 수 있음 → facts_lockrules.py(필요하면 condeval.ts)를 고치는 개선안.
     예: 같은 블록 바인딩 뒤 조회 결과 존재 가드 = 참(T685) · 전 칸 잠금 직후 재잠금 = 결과 무변화(T683) · 칸 잠금을 바꾸지 않는 플래그(T684 SetLockFlag) · 옮기기 전 구간을 이미 잠근 시작 칸 이동(T686)
   - (나) 조회 결과 값 · 다른 표 · 제목 SP 결과 · 활성 셀처럼 화면 값으로 평가할 재료가 없음 → tools/Harness/rules/lockfacts_scan_ignore.csv 에 행을 넣는 개선안(screen,ref,pattern,reason,decided_at,by · reason 에 원문 파일:줄 근거 · by = VMO 원문 확인)
   - L5 는 위 (가)(나) 대신 아래로 처리한다.
     - 열 밀림, 정규식 오류: reason 의 원문 파일:줄을 읽고 행을 고치는 안(쉼표가 든 칸은 큰따옴표로 감쌈). 고친 패턴이 근거 문장의 원자만 잡는지 확인한다.
     - 일치 0건: 잠금 해석이 풀려 필요 없어진 행이면 삭제 안(푼 T번호를 근거로 적음), 패턴이 원자 문구와 어긋났으면 패턴 수정 안.
     - 짝이 안 맞는 RAW 원자: cond 를 만든 facts_lockrules.py 또는 읽는 lockfacts_scan.py raw_atoms 를 고치는 안.
3. 원문에서 확인하지 못한 것은 올리지 않고 summary 에 적는다. 추측으로 TRUE · FALSE 를 접는 안은 올리지 않는다. 못 풀면 RAW · UNKNOWN 이 맞다(= 미검증).

## 고칠 때 조건
- 다른 화면 결과를 바꾸면 안 된다. 일반 규칙으로 고치되 적용 조건을 좁게(같은 메서드 · 같은 컨트롤 · 같은 가드 블록 등) 잡는다.
- 고친 곳에 근거(화면 메서드:줄)를 주석으로 남긴다. facts_lockrules.py selftest() 에 시험을 더한다(Resolver 메서드로 시험할 수 있는 경우).
- 같은 파일을 다른 세션이 고치는 중일 수 있다. 반영 직전에 파일을 다시 읽고 해당 부분만 고친다.

## verify 순서
1. 고칠 곳을 다 고친 뒤 `python tools/Harness/verify/facts_lockrules.py --selftest` ALL PASS
2. `python tools/Harness/verify/lockfacts_scan.py --regen-compare` 실패 0 · 행 수 차이 0 · 바뀐 칸이 근거 화면에만 있고 바뀐 값이 원문과 일치. 다른 화면 칸이 바뀌었으면 그 칸 원문을 확인해 맞을 때만 둔다(틀리면 조건을 좁히거나 되돌림)
3. `python tools/Harness/verify/engine_selfcheck.py` PASS
4. `python tools/Harness/verify/lockfacts_scan.py` 로 그 묶음 건수 감소 확인

## 기록
- Doc/verify/_checker_defects.md 표 끝에 새 T번호 행(결함 · 원인 · 수정 · 검증 수치)
- Doc/verify/_ENGINE_MASTER.md 에 '- HH:MM 추가:' 한 줄(시각은 date 실행값)
- targets = tools/Harness/verify/facts_lockrules.py · tools/E2E/lib/condeval.ts · tools/Harness/rules/lockfacts_scan_ignore.csv · Doc/verify/_checker_defects.md · Doc/verify/_ENGINE_MASTER.md
