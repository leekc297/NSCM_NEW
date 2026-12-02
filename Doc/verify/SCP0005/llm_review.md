# SCP0005 AI 판정 검토 (2026-11-30 23:11:19)

- 대상 101행: 검토 19 · 검토 제외 82 · 미검토 0
- 인용 확인 19행 · 판정 반영 6행 · 엔진 보완 대상 4행 · 룰 등록 후보 0행
- 호출 1회(캐시 0) · 실패 0회 · 비용 2.2231 USD · 출처 Doc/verify/SCP0005/llm_usage.csv

| 행 | 규칙 | 지금 | 분류 | AI 판정 | 인용 | 반영 | 사유 | 근거 | 고칠 곳 |
|---|---|---|---|---|---|---|---|---|---|
| V-d5a22e0f | M1 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | AS-IS Excel Form 버튼은 레이아웃에서 숨겨져 있고, 누르면 팝업 없이 DistributionRoute_ExcelForm.xls 파일을 바로 내려받는다. TO-BE 는 사용자 요구로 이 버튼을 노출했고, 팝업 없이 양식을 내려받으며 이번 시험에서도 호출 1건으로 다운로드가 실행됐다. 팝업 없는 양식 다운로드는 CR-095 가 허용한 동작이고 AS-IS 동작과도 같다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:1385 ; GSCM/06.UIL/GSCM.SCP |  |
| V-6f2db8d3 | F3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-ba8f9817 | F3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-5804ccc8 | F3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-5a4e9648 | F3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-7ac42873 | F3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-753a87af | F3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-cb7ed54f | F3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-3d0ea655 | F3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-d8ff8497 | F3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-087d756b | E3 | FAIL | 확인불가 | FAIL | Y | N 판정 같음 | AS-IS 는 필수 칸이 빈 행을 Check 칸에 Error-Required 로 표시하고, 뒤이은 요일·숫자 검사가 같은 칸을 덮어쓸 수 있습니다. TO-BE 는 이 파일을 오류 1건(Check 'Error-Number')으로 표시하고 MSG00657 알림으로 저장을 막아, 저장 차단은 AS-IS 와 같습니다. TO-BE 업로드 검증 SP(PKG_SCP0005 EXCEL_UPLOAD)가 To-be_v2_converted/06_Packages 에 없어 TO-BE  | GSCM/01.Framework/GSCM.Windows.Forms/UI/ExcelUploadForm2.cs:960 ; GSCM/01.Framework/GSCM.Windows.Forms/UI/ExcelUploadFor |  |
| V-4e4af2a4 | F1 | FAIL | 확인불가 | FAIL | Y | N 판정 같음 | PRIORITY 는 ROUTE_ID 7305 에서 '4'를 '5'로 바꾼 저장이 RESULT_CODE F 로 실패했고, 같은 행에 '99'를 넣은 저장·재조회는 일치했습니다. AS-IS SP 와 TO-BE 패키지에 같은 FROM·TO 구간의 PRIORITY 중복 검사(99020)가 있으나, 이 실패의 오류코드는 증거에 없어 중복 때문인지 확정할 수 없습니다. 증거 문장이 잘려 나머지 값 불일치 1건과 입력 경로 실패 4건의 컬럼을 알 수 없으므로 지금 결과를 유 | Doc/_legacy_source/DB_DDL/AsIs_LGCE_SCMDEV_SP6_DDL.sql:35459 ; Doc/_legacy_source/DB_DDL/AsIs_LGCE_SCMDEV_SP6_DDL.sql:35 |  |
| V-b3450ff5 | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(실저장필요·사람) — AI 판정 대상 아님 |  |  |  |
| V-b4651880 | H2 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS 는 Priority 가 1 미만이면 저장 때 Priority 칸을 오류색으로 칠하고 'Priority는 양의 정수입니다' 메시지를 띄웁니다. TO-BE 는 메시지만 띄우고 DistributionRoute.tsx 180줄에서 오류 칸 목록을 비워 색을 칠하지 않습니다. 이 차이를 허용하는 TO-BE 룰은 원장에 없고, 개발 소스 주석에만 적혀 있습니다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:1296 ; nscm-fe/features/shi |  |
| V-6221c680 | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-17e451a7 | H2 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS 는 저장할 때 FROM_CITY_NAME 이 비어 있으면 FROM_CITY_NAME~FROM_CITY 칸을 오류 색으로 칠하고 MSG00167 을 띄운 뒤 저장을 막습니다. TO-BE 는 useDistributionRouteValidation.ts 에 PRIORITY 와 요일 검사만 있고 FROM_CITY_NAME 검사가 없어, FROM_CITY 'ZZZZZ'·FROM_COUNTRY 'CA' 상태에서 저장 요청을 보냈고 색도 칠하지 않았습니다. 화면  | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:1303 ; GSCM/06.UIL/GSCM.SCP |  |
| V-0ac54e30 | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-4359821c | MS1 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| V-e63ff383 | H2 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS 는 저장할 때 TO_CITY_NAME 이 비어 있으면 TO_CITY_NAME~TO_CITY 칸을 오류 색으로 칠하고 MSG00167 을 띄운 뒤 저장을 막습니다. TO-BE 는 useDistributionRouteValidation.ts 에 PRIORITY 와 요일 검사만 있고 TO_CITY_NAME 검사가 없어, TO_CITY 'ZZZZZ'·TO_COUNTRY 'CA' 상태에서 저장 요청을 보냈고 색도 칠하지 않았습니다. 화면 소스에서 MSG0016 | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:1310 ; GSCM/06.UIL/GSCM.SCP |  |
| V-d3fca115 | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-6fa3501a | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-c683c022 | MS1 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| V-3134fc3e | E4 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS 는 저장 오류코드가 99010·99020 이면 MSG00043 '저장시 중복 오류가 발생하였습니다.'에 Route Id 를 붙여 띄웁니다. TO-BE 는 서버 문구 'DUP DATA.'·'DUP PRIORITY.'를 그대로 알림에 띄우고 Route Id 를 표시하지 않으며, MSG00043 은 서버 문구가 없을 때만 씁니다. 이 차이를 허용하는 룰은 TO-BE 룰 원장에 없고, SCP0037 사용자 판정은 저장 성공 메시지 MSG00004 건이라 원인 | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:812 ; GSCM/06.UIL/GSCM.SCP. |  |
| V-4a0b6271 | E4 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS 는 Excel Upload 창을 닫으면 업로드 여부와 관계없이 MSG00265 로 다시 조회할지 묻고, Yes 일 때 재조회합니다. TO-BE 는 업로드에 성공했을 때만 MSG00265 토스트를 띄우고 묻지 않고 재조회하며, Cancel 로 닫으면(handleClose) 메시지가 없습니다. 이 차이를 허용하는 룰은 TO-BE 룰 원장에 없습니다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:379 ; GSCM/06.UIL/GSCM.SCP. |  |
| V-e458f301 | MS1 | 판정필요 | 실결함 | FAIL | Y | Y AS-IS 원문 인용 확인 | AS-IS 는 업로드 창이 닫힌 뒤 MSG00265 「다시 조회하시겠습니까?」를 Yes/No 확인창으로 묻고, Yes 일 때만 다시 조회합니다. TO-BE 는 같은 번호 MSG00265 를 「Excel 업로드가 완료되었습니다. 재조회합니다.」라는 완료 알림으로 쓰고, 묻지 않고 항상 다시 조회합니다. 같은 문구의 TO-BE 번호 MSG01273 이 있는데 쓰지 않았고, 이 차이를 허용하는 TO-BE 룰도 없습니다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:381 ; GSCM/06.UIL/GSCM.SCP. |  |
| V-718e1a16 | H6 | FAIL | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-616b4d31 를 검토) |  |  |  |
| V-7cdbda05 | H6 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS 의 From/To 검색 버튼과 셀 팝업은 모두 SCM0002_CitybyCountry 를 열고, 버튼 순서는 Find, OK, Close 다. TO-BE 공용 RegionModal 은 Close 다음 OK 로 그려 AS-IS 와 CR-005(OK → CLOSE) 모두와 다르다. No 컬럼과 건수 표시는 맞다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:346 ; GSCM/06.UIL/GSCM.SCM. |  |
| V-616b4d31 | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-ac0769f6 | H6 | FAIL | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-7cdbda05 를 검토) |  |  |  |
| V-0e9099ba | H6 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-a46588cb | M3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-4cfc72f5 | H6 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-0e9099ba 를 검토) |  |  |  |
| V-cca901cb | H6 | FAIL | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-c9dc5aa7 를 검토) |  |  |  |
| V-c9dc5aa7 | H6 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS 의 From/To 검색 버튼과 셀 팝업은 모두 SCM0002_CitybyCountry 를 열고, 버튼 순서는 Find, OK, Close 다. TO-BE 공용 RegionModal 은 Close 다음 OK 로 그려 AS-IS 와 CR-005(OK → CLOSE) 모두와 다르다. No 컬럼과 건수 표시는 맞다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:346 ; GSCM/06.UIL/GSCM.SCM. |  |
| V-433764ba | E3 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-f8dede79 | M1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-ffb5feca | M1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-ac167c8b | H2 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-ef37f9e9 | H6 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-76ba2022 | M1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-660a833e | H5 | FAIL | 검토 제외 |  | N | N 기준 원장 같은 확인 구성원(C-cc03e5c3c2 대표를 검토) |  |  |  |
| V-a32c8abf | M1 | 판정필요 | 검토 제외 |  | N | N 기준 원장 같은 확인 구성원(C-9e9bb40653 대표를 검토) |  |  |  |
| V-5daefe3f | K4 | ERROR | 검토 제외 |  | N | N 스냅샷 승인 대기(snap_validate·snap_approve 경로) |  |  |  |
| T-78600da2 | F4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-117a91ca | H2 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-6d3ab193 | H2 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-5ab1639a | H2 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-c21ed709 | H2 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-ffd8cc98 | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-1254494a | H2 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-1b394e4f | H2 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-a2e01ea6 | H2 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-e999c1bd | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-d5588785 | E4 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-6221c680 를 검토) |  |  |  |
| T-9cd41abc | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| T-6263a42c | E4 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-6fa3501a 를 검토) |  |  |  |
| T-c0a47fd2 | H2 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-30dac365 | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-a696588b | E4 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-6221c680 를 검토) |  |  |  |
| T-3be03b11 | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| T-b0d11ff7 | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| T-643aee5e | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-6f3e294f | H2 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-d920ea16 | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-719d403c | F4 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| T-432b276b | X-ROW | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-e71343b5 | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-0aa76ea9 | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-a12fee3f | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-135e62f0 | E4 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-6fa3501a 를 검토) |  |  |  |
| T-ece1c98b | E4 | FAIL | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-3134fc3e 를 검토) |  |  |  |
| T-1169e814 | H2 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-daa63418 | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-3bee5a7f | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-2c4e7c8a | E4 | FAIL | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-4a0b6271 를 검토) |  |  |  |
| T-895bac8f | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-9e212130 | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-1a5e50b8 | X-ROW | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-fce350f2 | M4 | 판정필요 | 검사기오판 | NA | Y | Y AS-IS 원문 인용 확인 | AS-IS SCP0005_DistributionRoutePopup 은 이력을 보기만 하는 팝업입니다. 닫힌 뒤 처리 블록이 비어 있어서 메인 그리드 칸에 들어가는 값이 없습니다. 팝업 선택값 반영이라는 검사 대상이 AS-IS 에 없으므로 NA 입니다. 팝업이 열리지 않는 결함은 T-6d14c72c 와 EG-a1c25099 에서 따로 FAIL 로 처리합니다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:1103 ; GSCM/06.UIL/GSCM.SCP | tools/Harness/verify 의 추적 생성이 CellDoubleClick 으로 여는 팝업을 모두 M4 선택값 반영 대상으로 잡습니다. ShowDialog 뒤 블록에서 그리드 칸에 값을 넣는(SetValue) 코드가 있는 팝업만 대상으로 잡아야 합니다. |
| T-9343bbce | M4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-d6110a41 | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-6d14c72c | M3 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS 이력 팝업은 열릴 때 ROUTE_ID 로 SCP0005_GET_DISTRIBUTION_HISTORY_ROUTEID 를 호출해 변경 이력을 보여 줍니다. TO-BE 에는 이 팝업도 더블클릭 연결도 없어서, ROUTE_ID 를 더블클릭해도 10초 동안 대화상자 0개, 서버 호출 0건이었습니다. EG-a1c25099 와 원인이 같은 결함입니다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:1100 ; GSCM/06.UIL/GSCM.SCM |  |
| T-f440761d | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-004bd1d4 | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-9bf7f55b | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-6cba9e4a | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-70884df3 | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-ea530cd5 | F4 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| T-09365c5b | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-ec7da311 | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-b28fc636 | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| EG-b395018a | H6 | FAIL | 검토 제외 |  | N | N 중복 정리 구성원(대표 EG-09469e15 를 검토) |  |  |  |
| EG-09469e15 | H6 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS 도시 팝업 City by Country는 Find, OK, Close 순서로 버튼을 둔다. TO-BE는 From/To 검색 버튼과 FROM/TO Country·City 셀 더블클릭에서 모두 같은 공용 RegionModal을 여는데, 이 팝업은 Close, OK 순서로 그린다. AS-IS 순서와도 CR-005 OK → CLOSE 규칙과도 다르다. | GSCM/06.UIL/GSCM.SCM.Popup.UIL/SCM0002_CitybyCountry.Designer.cs:143 ; GSCM/06.UIL/GSCM.SCM.Popup.UIL/SCM0002_CitybyCoun |  |
| EG-813457a4 | H6 | FAIL | 검토 제외 |  | N | N 중복 정리 구성원(대표 EG-24dc66b9 를 검토) |  |  |  |
| EG-a1c25099 | M3 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS는 ROUTE_ID 칸을 더블클릭하면 행 상태와 관계없이 Route 이력 팝업 SCP0005_DistributionRoutePopup을 연다. TO-BE 그리드의 더블클릭 핸들러는 FROM/TO 도시 칸만 처리하고, ROUTE_ID 분기와 이력 팝업이 화면 폴더 어디에도 없다. TO-BE 매핑 문서는 AS-IS에 이 기능이 없다고 적었는데, 이는 원문 cs:1093~1104와 다르다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:187 ; GSCM/06.UIL/GSCM.SCP. |  |
| EG-9c573043 | D5 | 판정필요 | 실결함 | FAIL | Y | Y AS-IS 원문 인용 확인 | AS-IS는 Route Id 칸을 더블클릭하면 Route 이력 팝업(SCP0005_DistributionRoutePopup)을 엽니다. TO-BE 그리드의 더블클릭 처리는 From·To 도시 칸만 다룹니다. nscm-fe 전체에서 ROUTE_HIST·RouteHist를 찾았으나 이력 팝업 호출은 없었고, 이 차이를 허용하는 TO-BE 룰도 없습니다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0005_DistributionRoute/SCP0005_DistributionRoute.cs:187 ; GSCM/06.UIL/GSCM.SCP. |  |
| EG-e97f075b | H6 | FAIL | 검토 제외 |  | N | N 중복 정리 구성원(대표 EG-24dc66b9 를 검토) |  |  |  |
| EG-7b7aa573 | H6 | FAIL | 검토 제외 |  | N | N 중복 정리 구성원(대표 EG-24dc66b9 를 검토) |  |  |  |
| EG-24dc66b9 | H6 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS 도시 팝업 City by Country는 Find, OK, Close 순서로 버튼을 둔다. TO-BE는 From/To 검색 버튼과 FROM/TO Country·City 셀 더블클릭에서 모두 같은 공용 RegionModal을 여는데, 이 팝업은 Close, OK 순서로 그린다. AS-IS 순서와도 CR-005 OK → CLOSE 규칙과도 다르다. | GSCM/06.UIL/GSCM.SCM.Popup.UIL/SCM0002_CitybyCountry.Designer.cs:143 ; GSCM/06.UIL/GSCM.SCM.Popup.UIL/SCM0002_CitybyCoun |  |
| EG-a2cf8306 | A1 | 판정필요 | TOBE룰 | NA | Y | Y 등록 룰 CR-105 + 인용 확인 | 같은 조회 인자로 AS-IS 는 8,076행, TO-BE 는 8,080행이 나왔습니다. 공통 행 799칸의 값을 대조했을 때 불일치 컬럼은 0개이고, 남은 차이는 TO-BE 에만 있는 키 1개와 행 4건입니다. CR-105 에 따라 행·키 집합 차이는 판정에서 빼며, AS-IS 조회 SP 의 조건(TRANSPORT_MODE·VALID_YN·FROM/TO)과 정렬 키는 TO-BE 조회 프로시저에도 같은 구성으로 있습니다. | Doc/_legacy_source/DB_DDL/AsIs_LGCE_SCMDEV_SP6_DDL.sql:34765 ; Doc/_legacy_source/DB_DDL/AsIs_LGCE_SCMDEV_SP6_DDL.sql:34 |  |
| EG-c0692cbc | A1 | 판정필요 | TOBE룰 | NA | Y | Y 등록 룰 CR-105 + 인용 확인 | 조회조건 6개가 모두 빈 값이면 AS-IS SP 와 TO-BE 패키지 모두 조건 없이 SCP_MST_DISTRIBUTION_ROUTE 전체를 조회합니다. 공통 8,076행은 전 컬럼이 일치하고 TO-BE 에만 4행이 더 있으며, AS-IS 에만 있는 행은 0건입니다. CR-105 는 행·키 집합 차이를 판정에서 빼므로 해당없음이고, TO-BE 전용 4행의 ROUTE_ID 는 산출물에 없어 확인하지 않았습니다. | Doc/_legacy_source/DB_DDL/AsIs_LGCE_SCMDEV_SP6_DDL.sql:34765 ; Doc/_legacy_source/DB_DDL/AsIs_LGCE_SCMDEV_SP6_DDL.sql:34 |  |
