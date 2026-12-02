# 대조표 ↔ 검증 추적표 v2 — SSP0014 (AS-IS SSP0014) · 2026-12-01T22:11:08

> 대조표의 **모든 행이 검증 대상**이다(제외·해당없음 행 = 사유 근거 검사 X-REASON). 행마다 카탈로그(`mapping_checks.csv`)가 정한 검사를 대상 단위 인스턴스로 묶어 판정한다.
> **NOT_RUN** = 검사기 있음·이 대상 미실행 · **TODO** = 검사기 미구현(검증 엔진 구현 대상) · **BLOCKED** = 대조표 상태 미구현(구현 엔진 대상 — 구현 후 검증) · REVIEW = 판정필요

- 대상: FE 대조표 93행 (nscm-fe\features\shipping\src\pages\shipment-model-pic\__asis-mapping__.md) · AS-IS 액션 377행(진입점 + 전 문장) = **470행** → 검사 인스턴스 **511개**
- 행 판정: 검증완료 307 · FAIL 122 · 미검증 26 · 해당없음 15
- 인스턴스 결과: PASS 356 · NA 92 · FAIL 37 · REVIEW 20 · ERROR 5 · NOPATH 1

## 검사별

| 검사 | 층 | 검사기 | PASS | FAIL | WARN | REVIEW | ERROR | NA | NOT_RUN | NOPATH | TODO | BLOCKED | 방법 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A5 | 정적 디자인 | 있음 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 표시 컬럼 구성 = 메타·AS-IS(Div·개인화·필수) |
| G4 | 정적 디자인 | 있음 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 조회조건 표시·라벨·활성 |
| H10 | 정적 디자인 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 메시지 표준(방식·코드 단일화) |
| H2 | 정적 디자인 | 있음 | 18 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 배경·글자색 규칙 |
| H3 | 정적 디자인 | 있음 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 셀 병합 = AS-IS |
| H4 | 정적 디자인 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 레이아웃·스크롤·크기 |
| H5 | 정적 디자인 | 있음 | 18 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 라벨 명칭 |
| I1 | 정적 디자인 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | LBL/MSG 언어별 등록 |
| SC1 | 정적 디자인 | 있음 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 조회조건 순서 = 기준표 |
| X-REASON | 정적 디자인 | 있음 | 15 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 제외·해당없음 사유·근거(룰·지시·원문·이동 위치) 존재 — 근거 없으면 사람 확인 |
| A1 | 동적 생성·조회 | 있음 | 2 | 0 | 0 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 같은 조건으로 AS-IS SP 논리를 TO-BE 데이터에 적용한 행수·키 집합과 비교 |
| A10 | 동적 생성·조회 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 조회 전 그리드 초기 상태(빈 그리드·헤더) = AS-IS |
| A6 | 동적 생성·조회 | 있음 | 1 | 0 | 0 | 0 | 1 | 0 | 0 | 1 | 0 | 0 | 결과 행 정렬 순서 — AS-IS 정렬 방식(SQL ORDER BY / 그리드·코드 정렬) 그대로 · 분기별 |
| G03-WIRE | 동적 생성·조회 | 있음 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | AS-IS 이벤트가 TO-BE 대조표·핸들러로 전부 연결 |
| G1 | 동적 생성·조회 | 있음 | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 조회조건 값 변경 → 조회 인자·결과 반영 |
| G6 | 동적 생성·조회 | 있음 | 6 | 0 | 0 | 0 | 0 | 4 | 0 | 0 | 0 | 0 | 조회조건 초기 기본값 = AS-IS Form_Load |
| X-LOC | 동적 생성·조회 | 있음 | 74 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 대조표 상태 구현 행의 구현 위치(파일:라인)가 TO-BE 소스에 실존 |
| X-REOPEN | 동적 생성·조회 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 화면 닫기·재오픈 시 오류·잔존 상태 없음 |
| X-ROW | 동적 생성·조회 | 있음 | 11 | 2 | 0 | 0 | 0 | 15 | 0 | 0 | 0 | 0 | 대조표 행이 서술한 동작을 화면에서 재현 |
| B1 | 콤보 후보 | 있음 | 4 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 콤보 후보 빈 행 없음 |
| B2 | 콤보 후보 | 있음 | 4 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 콤보 후보 중복 없음 |
| B3 | 콤보 후보 | 있음 | 1 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 콤보 후보 정렬 = AS-IS |
| B4 | 콤보 후보 | 있음 | 3 | 0 | 0 | 0 | 1 | 5 | 0 | 0 | 0 | 0 | 콤보 후보 집합 = AS-IS 원천+필터(같은 데이터에 AS-IS 논리 적용) |
| B6 | 콤보 후보 | 있음 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | ALL 옵션·다중선택 사양 |
| C1 | Cascade | 있음 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 상위 조회조건 변경 → 하위 후보 재조회·선택 초기화 |
| C2 | Cascade | 있음 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 그리드 셀 cascade 후보 |
| C3 | Cascade | 있음 | 0 | 0 | 0 | 0 | 0 | 12 | 0 | 0 | 0 | 0 | 연쇄 자동 채움 |
| C4 | Cascade | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 조회조건 변경 시 그리드 상태(초기화·유지) = AS-IS |
| C6 | Cascade | 있음 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 무변경 편집 종료 시 연쇄 미발동 |
| D1 | 편집·검증 | 있음 | 14 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 컬럼 편집 가능 여부(신규행·기존행) |
| D3 | 편집·검증 | 있음 | 14 | 0 | 0 | 0 | 0 | 6 | 0 | 0 | 0 | 0 | 행 값 기반 조건부 잠금 |
| D4 | 편집·검증 | 있음 | 0 | 0 | 0 | 0 | 0 | 10 | 0 | 0 | 0 | 0 | 신규행 기본값·자동세팅·Insert 전제 |
| D5 | 편집·검증 | 있음 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 셀 에디터 유형 |
| D6 | 편집·검증 | 있음 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | Insert 위치·상태 유지 |
| E3 | 편집·검증 | 있음 | 8 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 필수 입력 검증 |
| E4 | 편집·검증 | 있음 | 6 | 0 | 0 | 0 | 0 | 15 | 0 | 0 | 0 | 0 | 업무 검증·메시지 발생 조건(조건부 필수·중복·관계) |
| E5 | 편집·검증 | 있음 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 콤보 셀 후보 외 값 차단 |
| F1 | CRUD | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 저장 후 DB 반영(마커 행) |
| F2 | CRUD | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1회 저장(변경 감지) |
| F5 | CRUD | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | CRUD Status 표시 정합 |
| F6 | CRUD | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 저장 후 값 보존 |
| G5 | 팝업 | 있음 | 32 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 팝업 조건 연동(인자) |
| H6 | 팝업 | 있음 | 0 | 34 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 팝업 표준·열림 |
| M3 | 팝업 | 있음 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 팝업 내부 기능(조회·CRUD) · 팝업 목록 행수(조회조건 변경 후 포함) |
| M4 | 팝업 | 있음 | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 팝업 선택값 반영 |
| G3 | 공통 기능 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 조회조건 저장·복원 |
| K-SA | 공통 기능 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 조회영역 토글 |
| K4 | 공통 기능 | 있음 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 버튼 구성·조건별 노출 |
| J1 | 권한 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 권한 Division 노출 — 계정별 Division 후보·기본값 = 권한(단일 권한 자동 선택) |
| J2 | 권한 | 있음 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 권한별 버튼·기능 |
| DB-SYN | DB 실행·접근 | 있음 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | BE 계정 시노님·권한·대상 객체 |
| F4 | DB 실행·접근 | 있음 | 3 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 저장·조회 SQL 오류 0(BE 로그 DB 오류 0) |

## 층별

| 층 | PASS | FAIL | WARN | REVIEW | ERROR | NA | NOT_RUN | NOPATH | TODO | BLOCKED |
|---|---|---|---|---|---|---|---|---|---|---|
| 정적 디자인 | 85 | 1 | 0 | 0 | 0 | 4 | 0 | 0 | 0 | 0 |
| 동적 생성·조회 | 121 | 2 | 0 | 20 | 1 | 23 | 0 | 1 | 0 | 0 |
| 콤보 후보 | 16 | 0 | 0 | 0 | 1 | 14 | 0 | 0 | 0 | 0 |
| Cascade | 5 | 0 | 0 | 0 | 0 | 14 | 0 | 0 | 0 | 0 |
| 편집·검증 | 57 | 0 | 0 | 0 | 0 | 34 | 0 | 0 | 0 | 0 |
| CRUD | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 팝업 | 56 | 34 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 |
| 공통 기능 | 2 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| 권한 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| DB 실행·접근 | 8 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |

## FAIL 인스턴스

- H6|BTN:btnItemId — 원장 V-27dc9413 ASIS / 원장 V-c8cc2ced ASIS / 원장 V-ddcfd35a ASIS / 원장 EG-dc100d71 팝업 실측 SCM0002_ItembyDivisionPopup COND:Model BTN_ORDER / 원장 EG-7462c354 팝업 실측 SCM0 (대조표 3행)
- H6|ROW:D00-2-003 — 행 집계 — 대조표 D00-2-003 '§2 spdMain / CellDoubleClick(UserInfoPopup)' 의 H6 28요소: FAIL:28 · FAIL 요소: btnItemId — 원장 V-27dc9413 ASIS / 원장 V-c8cc2ced ASIS / 원장 V-ddcf (대조표 1행)
- X-REASON|ROW:D00-3-009 — [대조표 근거 없음] 요소 '§3 LockColumn / 348 ((0,max) 조회=전체 lock 뷰)' 제외 사유 '조회 직후 전체 lock(뷰 모드) 미이관(Edit 토글 제거). 키/이름/감사 13열은 여전히 컬럼메타 lock.' 에 룰·지시·AS-IS 원문·이동 위치 근거 없음 (대조표 1행)
- H6|COL:USER_ID — 원장 V-ceb0b8e0 ASIS / 원장 V-5b76aa66 ASIS / 원장 EG-2ed0d75b 팝업 실측 UserInfoPopup CELL:USER_ID BTN_ORDER / 원장 EG-7c132f49 팝업 실측 UserInfoPopup CELL:USER_ID NO_COL / 원 (대조표 16행)
- H6|COL:PART_LEADER — 원장 V-b877a560 ASIS / 원장 V-853fe327 ASIS / 원장 EG-fc6d04ac 팝업 실측 UserInfoPopup CELL:PART_LEADER BTN_ORDER / 원장 EG-38b19d0a 팝업 실측 UserInfoPopup CELL:PART_LEADER NO (대조표 14행)
- H6|COL:TEAM_LEADER — 원장 V-d914f74d ASIS / 원장 V-bb93253d ASIS / 원장 EG-dff23bec 팝업 실측 UserInfoPopup CELL:TEAM_LEADER BTN_ORDER / 원장 EG-eb49a255 팝업 실측 UserInfoPopup CELL:TEAM_LEADER NO (대조표 14행)
- H6|COL:MAIL_USER1 — 원장 V-12db2bb2 ASIS / 원장 V-4aa26436 ASIS / 원장 EG-44a30740 팝업 실측 UserInfoPopup CELL:MAIL_USER1 BTN_ORDER / 원장 EG-5750b181 팝업 실측 UserInfoPopup CELL:MAIL_USER1 NO_C (대조표 14행)
- H6|COL:MAIL_USER2 — 원장 V-076a035a ASIS / 원장 V-44f0058d ASIS / 원장 EG-4b9ecb8b 팝업 실측 UserInfoPopup CELL:MAIL_USER2 BTN_ORDER / 원장 EG-4cdbc254 팝업 실측 UserInfoPopup CELL:MAIL_USER2 NO_C (대조표 14행)
- H6|COL:MAIL_USER3 — 원장 V-9fb60038 ASIS / 원장 V-605cd346 ASIS / 원장 EG-4129ef6d 팝업 실측 UserInfoPopup CELL:MAIL_USER3 BTN_ORDER / 원장 EG-906290de 팝업 실측 UserInfoPopup CELL:MAIL_USER3 NO_C (대조표 14행)
- H6|COL:MAIL_USER4 — 원장 V-0d152377 ASIS / 원장 V-d39aabc2 ASIS / 원장 EG-371d5661 팝업 실측 UserInfoPopup CELL:MAIL_USER4 BTN_ORDER / 원장 EG-8b4e62c1 팝업 실측 UserInfoPopup CELL:MAIL_USER4 NO_C (대조표 14행)
- H6|COL:MAIL_USER5 — 원장 V-e214666a ASIS / 원장 V-f3bd4268 ASIS / 원장 EG-f7021f11 팝업 실측 UserInfoPopup CELL:MAIL_USER5 BTN_ORDER / 원장 EG-1ae2d46b 팝업 실측 UserInfoPopup CELL:MAIL_USER5 NO_C (대조표 13행)
- H6|ROW:MODAL:SsoUserModal — 행 집계 — 대조표 MODAL:SsoUserModal 'AS-IS UserInfoPopup(이미지셀 7 공유, SingleSelectYn)' 의 H6 28요소: FAIL:28 · FAIL 요소: btnItemId — 원장 V-27dc9413 ASIS / 원장 V-c8cc2ced ASIS (대조표 1행)
- H6|ROW:MODAL:ItemByDivisionModal — 행 집계 — 대조표 MODAL:ItemByDivisionModal 'AS-IS SCM0002_ItembyDivisionPopup(Model 검색, divisi' 의 H6 28요소: FAIL:28 · FAIL 요소: btnItemId — 원장 V-27dc9413 ASIS / 원장 V-c8 (대조표 1행)
- H6|ROW:A#3 — 행 집계 — 대조표 A#3 'spdMain.CellDoubleClick → UserInfoPopup' 의 H6 28요소: FAIL:28 · FAIL 요소: btnItemId — 원장 V-27dc9413 ASIS / 원장 V-c8cc2ced ASIS / 원장 V-ddcfd35a ASIS  (대조표 1행)
- H6|ROW:ProgressForm(FindData/SaveData) — 행 집계 — 대조표 ProgressForm(FindData/SaveData) '2' 의 H6 28요소: FAIL:28 · FAIL 요소: btnItemId — 원장 V-27dc9413 ASIS / 원장 V-c8cc2ced ASIS / 원장 V-ddcfd35a ASIS / 원장 EG-dc (대조표 1행)
- H6|ENTRY:SSP0014_ShipmentModelPIC.SpdMain_CellDoubleClick — 원장 V-ceb0b8e0 ASIS / 원장 V-5b76aa66 ASIS / 원장 V-b877a560 ASIS / 원장 V-853fe327 ASIS / 원장 V-d914f74d ASIS / 원장 V-bb93253d ASIS / 원장 V-12db2bb2 ASIS / 원장 V-4aa26436 (대조표 1행)
- H6|LEDGER:V-ceb0b8e0 — 원장 V-ceb0b8e0 (대조표 1행)
- X-ROW|ENTRY:SSP0014_ShipmentModelPIC.SpdMain_CellDoubleClick — 진입점 집계 83검사 — PASS:50 · FAIL:25 · NA:8 (대조표 56행)
- H6|LEDGER:V-5b76aa66 — 원장 V-5b76aa66 (대조표 1행)
- H6|LEDGER:V-b877a560 — 원장 V-b877a560 (대조표 1행)
- H6|LEDGER:V-853fe327 — 원장 V-853fe327 (대조표 1행)
- H6|LEDGER:V-d914f74d — 원장 V-d914f74d (대조표 1행)
- H6|LEDGER:V-bb93253d — 원장 V-bb93253d (대조표 1행)
- H6|LEDGER:V-12db2bb2 — 원장 V-12db2bb2 (대조표 1행)
- H6|LEDGER:V-4aa26436 — 원장 V-4aa26436 (대조표 1행)
- H6|LEDGER:V-076a035a — 원장 V-076a035a (대조표 1행)
- H6|LEDGER:V-44f0058d — 원장 V-44f0058d (대조표 1행)
- H6|LEDGER:V-9fb60038 — 원장 V-9fb60038 (대조표 1행)
- H6|LEDGER:V-605cd346 — 원장 V-605cd346 (대조표 1행)
- H6|LEDGER:V-0d152377 — 원장 V-0d152377 (대조표 1행)
- H6|LEDGER:V-d39aabc2 — 원장 V-d39aabc2 (대조표 1행)
- H6|LEDGER:V-e214666a — 원장 V-e214666a (대조표 1행)
- H6|LEDGER:V-f3bd4268 — 원장 V-f3bd4268 (대조표 1행)
- H6|LEDGER:V-27dc9413 — 원장 V-27dc9413 (대조표 1행)
- X-ROW|ENTRY:SSP0014_ShipmentModelPIC.btnItemId_Click — 진입점 집계 9검사 — PASS:3 · FAIL:3 · NA:2 · ERROR:1 (대조표 9행)
- H6|LEDGER:V-c8cc2ced — 원장 V-c8cc2ced (대조표 1행)
- H6|LEDGER:V-ddcfd35a — 원장 V-ddcfd35a (대조표 1행)

## TODO — 검증 엔진 구현 대상(검사기 없음)


## NOT_RUN — 검사기 있음·실행 필요(상위 200)

