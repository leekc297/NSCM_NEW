# SSP0005 미검증 결정 목록, 2026-12-02

| 결정 | 정할 내용 | 행 수 | 행 ID | 선택지 | 선택지별 결과 | 권장안 | 근거 경로:줄 |
|---|---|---|---|---|---|---|---|
| R-01 | SSP0005 조회조건 기준표 968행의 Plant Site(다중, ALL 버튼). AS-IS 화면의 조회조건은 Company, Division, Period, Day of the week, Input Value 이고 Plant Site 칸은 없음. TO-BE 화면도 Company 임 | 9 | V-fe598693, V-704a25d6, V-3eb21b5c, V-c851f50b, V-ebc184b9, V-c9bd2b82, V-4ee21f62, V-f6f2c4b9, V-b263da2c | ① 기준표 968행을 Company(단일)로 고침 ② Plant Site 를 새 조회조건으로 둠 | ① 9행이 다음 측정에서 Company 칸으로 판정됨. 바뀌는 파일 tools/Harness/rules/search_cond.csv 628행 ② 9행이 화면 기능 누락 오류가 됨. 바뀌는 화면 SSP0005 조회조건 | ① 기준표 968행을 Company(단일)로 고침 | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.Designer.cs:437, tools/Harness/rules/search_cond.csv:628 |
| R-02 | SSP0005 Division 40 조회조건 기준 화면(스냅샷) 승인. 기준표에는 Plant Site 가 있고 화면에는 없음. R-01 을 먼저 정해야 함 | 1 | V-dd7c2ad9 | ① R-01 ① 뒤 승인 ② 승인하지 않음 | ① 다음 측정부터 조회조건 모양을 이 화면과 비교함 ② 미검증으로 남음 | ① R-01 ① 뒤 승인 | Doc/verify/SSP0005/snap/snap_validate.csv 조회조건_Div_40(MISMATCH, 누락 Plant Site) |
| R-03 | SSP0005 Division 40 버튼 기준 화면(스냅샷) 승인. 기대 목록의 GET_SCP_PERIOD 는 화면 버튼이 아니고 기간 기본값을 가져오는 조회 코드임 | 1 | V-d9d87624 | ① 기대 목록에서 GET_SCP_PERIOD 를 빼고 승인 ② 승인하지 않음 | ① 다음 측정부터 버튼 모양을 이 화면과 비교함 ② 미검증으로 남음 | ① 기대 목록에서 GET_SCP_PERIOD 를 빼고 승인 | Doc/verify/SSP0005/snap/snap_validate.csv 버튼_Div_40(MISMATCH, 누락 GET_SCP_PERIOD), Doc/tobefacts/db/proc_meta.csv SSP0005 GET_SCP_PERIOD |
| R-04 | SSP0005 대조표 2행의 구현 위치 기입. 콤보 후처리 필터 0건 행(79줄), 편집 기본 켜짐 행(190줄) | 2 | T-9c47fb04, T-c02b5322 | ① 대조표에 구현 위치를 적음 ② 그대로 둠 | ① 2행이 다음 측정에서 판정됨. 바뀌는 파일 화면 폴더의 대조표 __asis-mapping__.md ② 미검증으로 남음 | ① 대조표에 구현 위치를 적음 | nscm-fe/features/shipping/src/pages/shipment-working-day/__asis-mapping__.md:79, 190 |

R-04 는 DB MODE 에서 화면 폴더 파일을 쓰지 않아 가이드로 남김. 가이드 Doc/verify/SSP0005/FE_GUIDE_20261202_0354.md

## 기준 원장 판단 대기

criteria.md(2026-12-01 20:13:36) 판단 대기 52건. 화면 요소와 묶인 기준이 이 화면에 있는지 정하는 항목이고 미검증 행과 1대1 이 아님.

| 정할 내용 | 건수 | 선택지 | 선택지별 결과 | 권장안 | 근거 경로 |
|---|---|---|---|---|---|
| 다른 화면 결함(Plant Site 콤보, 품목 팝업, 엑셀 올리기)에서 온 기준을 SSP0005 에 적용할지 | 52 | ① 이 화면 원문에 없는 기능이면 대상 아님 ② 적용 | ① 기준 원장에서 대상 아님으로 바뀜 ② 해당 기준이 확정으로 바뀌고 다음 측정 대상이 됨 | 근거 없음(52건을 하나씩 확인하지 않음) | Doc/verify/SSP0005/criteria/criteria.md 판단 대기 표 |

## 처리 중 판단(되돌리는 방법 포함)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| 기간을 거꾸로 넣은 조회(V-ce2c787d) | AS-IS 와 같은 동작으로 정상 판정 | SSP0005_ShipmentWorkingDay.cs 와 UsrDateRangePicker.cs 에 시작, 끝 비교 0건 | tools/E2E/lib/shellcheck.ts asisNone 분기 삭제 |
| 조회 전 일괄 입력 안내(MSG00135) | 문구 비교 없이 입력 전 차단 여부만 봄 | AS-IS 는 편집 모드 확인, TO-BE 는 편집 모드 단추 없음(CR-103) | tools/E2E/lib/btnmodal.ts judgeModalGuard cmp 값을 true 로 |
| 저장 시험 중단(03:17) | 일자 칸을 하나씩 저장하던 시험을 멈추고 복원 단계로 진행 | HQ00/40 일자 칸 362개가 저장 전 기록과 같고 수정자, 수정 시각 179행 복원됨 | 되돌릴 것 없음 |
| e2e_results.json 복구(03:45) | 03:38 쓰기 실패로 사라진 결과를 02:3x 사본과 최신 권한 결과로 합쳐 되돌림. 결과 파일을 손으로 합친 것이라 지시의 예외임. 사라진 5행은 03:40, V-fbce9494 는 04:17 에 다시 잼 | 사본 763건, 합친 뒤 765건 | Doc/verify/SSP0005 CheckList 재수행 |
