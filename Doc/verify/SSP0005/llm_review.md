# SSP0005 AI 판정 검토 (2026-12-02 00:17:55)

- 대상 182행: 검토 29 · 검토 제외 153 · 미검토 0
- 인용 확인 29행 · 판정 반영 28행 · 엔진 보완 대상 27행 · 룰 등록 후보 0행
- 호출 4회(캐시 0) · 실패 0회 · 비용 7.2077 USD · 출처 Doc/verify/SSP0005/llm_usage.csv

| 행 | 규칙 | 지금 | 분류 | AI 판정 | 인용 | 반영 | 사유 | 근거 | 고칠 곳 |
|---|---|---|---|---|---|---|---|---|---|
| V-45ceb78a | F1 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-5c9fabe3 | F2 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-860976f4 | F4 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-2bc6b855 | F6 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-f140bab1 | H7 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-8cf4cffe | K1 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-a8f53080 | K3 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-9b59270b | D1 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-af14b50c | F3 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-8ef6d144 | H3 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-494abd53 | A10 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-70c10de0 | N1 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-6bee414b | K1 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-edb955cc | H4 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-f2bd7c17 | H4 | 판정필요 | 확인불가 | 판정필요 | Y | N 판정 같음 | DIVISION_ID 칸 폭은 AS-IS 와 TO-BE 칸 설정 모두 50 이고 헤더 글자도 Divison 으로 같다. CR-003 은 칸 폭이 헤더 문구 길이 이상이어야 한다고 정하고, 실측은 글자 50px 가 칸 47px 보다 크다. 글자가 실제로 잘려 보이는지는 화면을 띄워야 알 수 있어, SCP0016 헤더 글자 잘림의 사용자 판정대로 판정필요로 둔다. | Doc/asisfacts/screens/SSP0005/dbmeta_dbo_SCM_MST_SHEET_COLUMNS.csv ; Doc/tobefacts/db/sheet_columns.csv ; GSCM/06.UIL/GS |  |
| V-63c6cabf | K1 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-8bcce9c3 | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-ce9bc8df | H2 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-b263da2c | B1 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-9c955342 | G6 | 판정필요 | 검사기오판 | PASS | Y | Y AS-IS 원문 인용 확인 | AS-IS Division 은 체크한 항목이 없으면 ALL 이고, TO-BE Division 의 초기값도 ALL 이며 입력칸 안내 문구로 ALL 을 표시한다. 다중 선택 칸은 입력값이 비어 있어 검사기가 칸 글자의 마지막 줄에 있는 폭 없는 문자를 초기값으로 읽었다. 이 화면에 Year 조건은 없다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.Designer.cs:247 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_Shipmen | Doc/e2e/specs/_verify.spec.ts 의 valOf 가 폭 없는 문자(U+200B)를 값으로 읽고 placeholder ALL 을 읽지 않으며, tools/E2E/lib/shellcheck.ts 의 judgeInitVals 에 다중 선택 ALL 처리가 없다. |
| V-5564070a | L1 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-ce2c787d | E2 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-689c2134 | D1 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-b2cf061d | N1 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-2ff0e17f | H8 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-a66d06d4 | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-4245df49 | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-6524b70e | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-a66393ea | A3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-2e7a63b6 | A8 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-66b6fe9a | H11 | 판정필요 | 실결함 | FAIL | Y | Y AS-IS 원문 인용 확인 | AS-IS 는 저장 시작 때 진행 창(ProgressForm)을 띄우고 끝나면 닫는다. TO-BE 저장은 apiClient.post 를 직접 호출해 공통 로딩 집계(useIsFetching·useIsMutating)에 들어가지 않으며, ShipmentWorkingDay.tsx 의 postSave·handleSave 에서 로딩 표시 코드를 찾았으나 없었다. 같은 현상을 SSP0020 은 오류, SCP0084 는 오류 아님으로 사용자가 판정했고, 이 행은 AS-IS | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:438 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| V-e4f681b2 | F1 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| V-d8993ea0 | A7 | ERROR | 검토 제외 |  | N | N 재측정 대상(차등짝·엔진) — AI 판정 대상 아님 |  |  |  |
| V-fe598693 | B1 | 판정필요 | 검사기오판 | NA | Y | Y AS-IS 원문 인용 확인 | AS-IS 조회조건은 Company, Division, Period, Day of the week, Input Value 이고 Plant Site 컨트롤은 없다. 기준표 968행이 AS-IS 조건을 Plant Site 로 적어 검사기가 화면에 없는 라벨을 찾았다. 공백 후보 검사의 대상인 Plant Site 칸이 AS-IS 에 없으므로 해당없음이고 명칭은 H5 행에서 판정한다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.Designer.cs:437 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_Shipmen | tools/Harness/verify/ledger.py: search_cond.csv 968행의 Plant Site 를 AS-IS Designer 컨트롤과 대조하지 않고 조회조건 행으로 만든다. |
| V-704a25d6 | B2 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-3eb21b5c | B3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-c851f50b | B4 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-ebc184b9 | B6 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-c9bd2b82 | G1 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-4ee21f62 | G2 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-f6f2c4b9 | G7 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-0ac85697 | G1 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| V-8051ecab | G8 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-4c0fb1d3 | D1 | 판정필요 | 추출오류 | PASS | Y | Y AS-IS 원문 인용 확인 | AS-IS 편집 모드는 SwitchLock 으로 전 컬럼 잠금을 풀고 COMPANY_ID~DIVISION_ID 만 다시 잠그므로 D_ 일자 컬럼은 기존행에서 편집 가능하다. TO-BE 실측도 D_20261201 편집 가능이고 동적 일자 컬럼이 편집형으로 선언되어 있다. 사실 추출본에 D_ 컬럼의 편집 기대 행이 없어 검사기가 결론을 내지 못했다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:353 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD | tools/AsisFacts: edit_expect.csv 에 AddComboColumn 으로 만드는 D_ 동적 컬럼의 편집 기대 행을 만들지 않는다. |
| V-fbce9494 | G1 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-6f1aea63 | E4 | FAIL | 검사기오판 | PASS | Y | Y AS-IS 원문 인용 확인 | AS-IS Input 버튼의 차단(MSG00135)은 TO-BE 에서 Bulk Update 팝업의 OK 버튼으로 옮겨졌고, 조회 전 OK 를 누르면 MSG00719 안내 후 입력 처리를 하지 않는다. 검사기는 팝업을 여는 Bulk Update 버튼만 누르고 OK 를 누르지 않아 안내가 없다고 기록했다. 편집 모드 전환 버튼이 없는 것은 CR-103 으로 허용된 차이다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:673 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD | Doc/e2e/specs/_verify.spec.ts 의 버튼 모달 시험이 조회 전 구간에서 팝업을 연 뒤 OK 를 누르지 않고 모달 열림만으로 FAIL 을 준다. |
| V-23e055de | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-21c0cf89 | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-6b564042 | MS1 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| V-054016a3 | E3 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| V-e62ad7de | B4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-2ca77a75 | B4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-1b0b54e1 | J1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-fb5bed5d | B4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-41d1438e | B2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-c3ecf2ff | D4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-bc2567bd | J1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-d8d564f4 | K4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-005bcedc | K1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-c10a2744 | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-d8827278 | B4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-4b73fcf6 | G2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-77658cc1 | J2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-ceca4b3b | K4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-dfd93f3b | J1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-a2a1285f | B3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-27bf5b6f | D4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-54a57e6e | J1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-3cd7e941 | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-dd7c2ad9 | G4 | ERROR | 검토 제외 |  | N | N 스냅샷 승인 대기(snap_validate·snap_approve 경로) |  |  |  |
| V-d9d87624 | K4 | ERROR | 검토 제외 |  | N | N 스냅샷 승인 대기(snap_validate·snap_approve 경로) |  |  |  |
| V-34e1b890 | A5 | FAIL | 검토 제외 |  | N | N 스냅샷 승인 대기(snap_validate·snap_approve 경로) |  |  |  |
| T-13baf5a1 | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-a5619ed7 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-091637e9 | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-12b8f55f | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-ff291a6c | B3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| T-f5bf72f2 | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-35885c5c | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-380e4da0 | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-0dd5c195 | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-b355dd5a | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-57fe96b8 | E4 | FAIL | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-6f1aea63 를 검토) |  |  |  |
| T-05614873 | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-f5e2b116 | E4 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-23e055de 를 검토) |  |  |  |
| T-98c8f640 | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-59de933f | E4 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-21c0cf89 를 검토) |  |  |  |
| T-b1d67b1e | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-85585e48 | A1 | 판정필요 | 검사기오판 | PASS | Y | Y AS-IS 원문 인용 확인 | P_SSP0005_GET 은 API 이름이고 PROC_M 에서 PKG_SSP0005.P_SSP0005_GET_SHIPMENT_WORKING_DAY 로 연결된다. 그 프로시저의 골든 비교는 AS-IS 1행, TO-BE 1행, 공통 1행, 한쪽 전용 0행으로 PASS 이다. 검사기가 API 이름으로 골든 케이스를 찾아 케이스 없음으로 남겼다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:403 ; Doc/tobefacts/db/proc_meta.csv ; Doc/golden/SSP0005/_s | tools/Harness/verify/mapping_trace.py: A1 골든 매칭이 대조표의 API 이름을 proc_meta.csv 의 실제 프로시저 이름으로 바꾸지 않고 asis_sp 이름 끝부분과만 비교한다. |
| T-09965270 | A6 | 판정필요 | 검사기오판 | PASS | Y | Y AS-IS 원문 인용 확인 | P_SSP0005_GET 은 PROC_M 에서 PKG_SSP0005.P_SSP0005_GET_SHIPMENT_WORKING_DAY 로 연결되는 API 이름이다. AS-IS SP 는 DIVISION_ID, COMPANY_ID 순으로 정렬하고 같은 프로시저의 TO-BE 정렬 대조도 DIVISION_ID, COMPANY_ID 로 PASS 이다. 검사기가 API 이름을 TO-BE 전용 SP 로 보고 프로시저 위치를 찾지 못했다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:403 ; Doc/asisfacts/db/modules/dbo.SSP0005_GET_SHIPMENT_WORK | tools/Harness/verify/sort_check.py: TO-BE 전용 SP 후보를 proc_meta.csv 의 proc 열로만 찾고 API 이름을 실제 프로시저로 연결하지 않는다. |
| T-946840b0 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-3b42e295 | A6 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-bee0587c | DB-SYN | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-a65ef304 | B3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-5a5739c8 | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-68cec5a7 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-60360d2c | B3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-9c47fb04 | X-LOC | ERROR | 검사기오판 | NA | Y | Y AS-IS 원문 인용 확인 · 대상 없음(미검증 → NA) | 대조표 filterCalls 행은 AS-IS 에 클라이언트 필터 호출이 0건이라는 기록이고 상태는 '해당 없음'이다. AS-IS 소스 cs 와 Designer.cs 에서 'Filter' 를 Grep 하면 UnFilterInsertRow 설정(cs:124)과 컨트롤·시트의 FilterConditionText·FilterBar 속성만 나오고 DBUtils.Filter·RowFilter 호출은 없다. 구현할 AS-IS 대상이 없으므로 구현 위치 검사 대상이 아니다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:164 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD | tools/Harness/verify/mapping_trace.py 의 RX_EXCL_ST(540줄)가 '해당없음'만 받고 띄어 쓴 상태 값 '해당 없음'을 받지 않아 이 행이 제외 행이 아니라 X-LOC(구현 위치) 검사로 갔다. |
| T-127c883d | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-9de5d04a | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-bc60d5c7 | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| T-2f480fc2 | X-REASON | 판정필요 | TOBE룰 | NA | Y | Y AS-IS 원문 인용 확인 | AS-IS EditButton 은 SwitchLock 으로 편집 모드를 켜고 끄며 COMPANY_ID~DIVISION_ID 컬럼을 다시 잠근다. TO-BE 는 CR-093 에 따라 Edit 버튼으로 편집 모드를 켜지 않고 셀을 바로 편집하므로 SwitchLock 은 옮길 대상이 아니다. TO-BE 화면은 EDIT 권한(canEdit)으로 D_ 일자 컬럼의 편집 여부를 정하고, 대조표 G09 의 TO-BE 칸에도 편집모드 토글 폐기 사유가 적혀 있다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:353 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| T-2c52b78f | X-REASON | 판정필요 | TOBE룰 | NA | Y | Y AS-IS 원문 인용 확인 | AS-IS 는 조회 직후 LockColumn 으로 전 컬럼을 잠그고 EditButton 의 SwitchLock 으로 다시 푼다. TO-BE 는 CR-093·CR-084 에 따라 편집 모드 없이 조회 직후부터 편집하므로 조회 직후 전열 잠금은 옮길 대상이 아니다. TO-BE 그리드는 EDIT 권한이 없거나 D_ 일자 컬럼이 아니면 편집과 붙여넣기를 막는다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:420 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| T-ddb765d3 | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-0617b6ff | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-d194141f | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-ceb6464b | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-fa50d12f | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-c3c967c7 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-36da53a5 | A6 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-478f9e93 | DB-SYN | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-3444931c | DB-SYN | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-a2fe0c60 | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-47149aaf | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-f1fd1ab3 | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-6ca621f1 | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-7455bcc0 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-cb76e19d | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-27f42536 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-0ed1bf5b | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-60f035c4 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-c02b5322 | X-LOC | ERROR | TOBE룰 | NA | Y | Y AS-IS 원문 인용 확인 · 대상 없음(미검증 → NA) | AS-IS 는 조회 직후 전 컬럼을 잠그고 EditButton 의 SwitchLock 으로 풀기 때문에 '편집 기본 ON' 상태가 AS-IS 에 없다. 대조표 Δ2 행은 이 차이를 적은 의도적 차이 기록이고, 편집 모드 버튼 없이 셀을 바로 편집하는 차이는 CR-093 에 전 화면 룰로 등록되어 있다. AS-IS 요소의 구현 위치를 찾는 검사 대상이 아니다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:420 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| T-59a7f9dd | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-0bfd42f8 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-f1230888 | F3 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| T-a76983da | C3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-88160cf1 | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-7ba62a27 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-786258a9 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-db2a4710 | E4 | FAIL | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-6f1aea63 를 검토) |  |  |  |
| T-c61b1188 | E4 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-23e055de 를 검토) |  |  |  |
| T-f6d2008f | E4 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 V-21c0cf89 를 검토) |  |  |  |
| T-f612087f | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-a9ea136e | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-1ffdf93b | C3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-70e65c81 | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-8e5e0b55 | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-8e7c6673 | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-295cccf2 | B3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-3535dd59 | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-ddd4e063 | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-962cff00 | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-ce645cc0 | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-94eb5239 | C3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| T-542b856c | C3 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| T-6f1c508f | DB-SYN | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| T-8ce79c17 | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-dff0a06b | C3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-f727c20b | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| EG-08978f06 | G4 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| EG-d9145e85 | J2 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | [대표 EG-809a53fd 와 같은 증거] AS-IS DeleteButton 과 InsertButton 은 본문이 각각 주석 한 줄뿐이라 동작이 없다. TO-BE 는 hotkeyConfig 의 delete 와 insert 를 false 로 두어 두 버튼을 숨긴다. 기대값이 기능 있으면 노출이고 이 화면에는 기능이 없으므로 Div 81 비노출은 CR-070 에 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:342 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-809a53fd | J2 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | AS-IS DeleteButton 과 InsertButton 은 본문이 각각 주석 한 줄뿐이라 동작이 없다. TO-BE 는 hotkeyConfig 의 delete 와 insert 를 false 로 두어 두 버튼을 숨긴다. 기대값이 기능 있으면 노출이고 이 화면에는 기능이 없으므로 Div 81 비노출은 CR-070 에 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:342 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-a594e950 | J2 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| EG-634594c5 | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| EG-397e1a0f | J2 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | [대표 EG-15a9733a 와 같은 증거] AS-IS InsertButton 은 본문이 주석 한 줄뿐이라 눌러도 신규 행이 생기지 않는다. TO-BE 는 hotkeyConfig 의 insert 를 false 로 두어 Insert 버튼을 숨긴다. CR-070 은 기능 없는 버튼을 숨기면 PASS 로 정하므로 INSERT 권한이 있어도 조회 전후 비노출이 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:335 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-ffe74885 | K4 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | [대표 EG-4093ed61 와 같은 증거] AS-IS InsertButton 은 본문이 주석 한 줄뿐이라 눌러도 신규 행이 생기지 않는다. TO-BE 는 hotkeyConfig 의 insert 를 false 로 두어 Insert 버튼을 숨긴다. CR-070 은 기능 없는 버튼을 숨기면 PASS 로 정하므로 버튼 구성에서 Insert 가 조회 전후 없는 것이 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:335 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-d2fe62f7 | J2 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | [대표 EG-158532ce 와 같은 증거] AS-IS DeleteButton 은 본문이 주석 한 줄뿐이라 눌러도 행이 삭제되지 않는다. TO-BE 는 hotkeyConfig 의 delete 를 false 로 두어 Delete 버튼을 숨긴다. CR-070 은 기능 없는 버튼을 숨기면 PASS 로 정하므로 DELETE 권한이 있어도 조회 전후 비노출이 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:340 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-6586111e | K4 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | [대표 EG-035d24e0 와 같은 증거] AS-IS DeleteButton 은 본문이 주석 한 줄뿐이라 눌러도 행이 삭제되지 않는다. TO-BE 는 hotkeyConfig 의 delete 를 false 로 두어 Delete 버튼을 숨긴다. CR-070 은 기능 없는 버튼을 숨기면 PASS 로 정하므로 버튼 구성에서 Delete 가 조회 전후 없는 것이 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:340 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-42515862 | J2 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | [대표 EG-15a9733a 와 같은 증거] AS-IS InsertButton 은 본문이 주석 한 줄뿐이라 눌러도 신규 행이 생기지 않는다. TO-BE 는 hotkeyConfig 의 insert 를 false 로 두어 Insert 버튼을 숨긴다. CR-070 은 기능 없는 버튼을 숨기면 PASS 로 정하므로 INSERT 권한이 있어도 조회 전후 비노출이 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:335 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-5f851100 | K4 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | [대표 EG-4093ed61 와 같은 증거] AS-IS InsertButton 은 본문이 주석 한 줄뿐이라 눌러도 신규 행이 생기지 않는다. TO-BE 는 hotkeyConfig 의 insert 를 false 로 두어 Insert 버튼을 숨긴다. CR-070 은 기능 없는 버튼을 숨기면 PASS 로 정하므로 버튼 구성에서 Insert 가 조회 전후 없는 것이 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:335 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-158532ce | J2 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | AS-IS DeleteButton 은 본문이 주석 한 줄뿐이라 눌러도 행이 삭제되지 않는다. TO-BE 는 hotkeyConfig 의 delete 를 false 로 두어 Delete 버튼을 숨긴다. CR-070 은 기능 없는 버튼을 숨기면 PASS 로 정하므로 DELETE 권한이 있어도 조회 전후 비노출이 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:340 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-035d24e0 | K4 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | AS-IS DeleteButton 은 본문이 주석 한 줄뿐이라 눌러도 행이 삭제되지 않는다. TO-BE 는 hotkeyConfig 의 delete 를 false 로 두어 Delete 버튼을 숨긴다. CR-070 은 기능 없는 버튼을 숨기면 PASS 로 정하므로 버튼 구성에서 Delete 가 조회 전후 없는 것이 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:340 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-36e64c07 | J1 | 판정필요 | 검사기오판 | PASS | Y | Y AS-IS 원문 인용 확인 | AS-IS Division 후보는 UP_FX_GetCommonDataList 의 MyDivision 분기이며 ATTRIBUTE3 이 EE 인 사업부를 뺀다. Division EE(Electrode)는 ATTRIBUTE3 이 EE 이므로 AS-IS 에서도 후보에 나오지 않는다. TO-BE MyDivision 콤보 SQL 도 같은 조건을 써서 후보 81·40·82 는 AS-IS 조건과 맞고, 기대 후보에 EE 를 넣은 것이 잘못이다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:45 ; GSCM/01.Framework/GSCM.Windows.Forms/Class/Data.cs:362  | Doc/e2e/specs/eg_auth.spec.ts 의 DIV_FILTER 가 Data.Common(Data.Type.MyDivision) 으로 받는 화면에는 UP_FX_GetCommonDataList MyDivision 분기의 ATTRIBUTE3 <> 'EE' 조건을 기대 후보에 적 |
| EG-15a9733a | J2 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | AS-IS InsertButton 은 본문이 주석 한 줄뿐이라 눌러도 신규 행이 생기지 않는다. TO-BE 는 hotkeyConfig 의 insert 를 false 로 두어 Insert 버튼을 숨긴다. CR-070 은 기능 없는 버튼을 숨기면 PASS 로 정하므로 INSERT 권한이 있어도 조회 전후 비노출이 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:335 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-4093ed61 | K4 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | AS-IS InsertButton 은 본문이 주석 한 줄뿐이라 눌러도 신규 행이 생기지 않는다. TO-BE 는 hotkeyConfig 의 insert 를 false 로 두어 Insert 버튼을 숨긴다. CR-070 은 기능 없는 버튼을 숨기면 PASS 로 정하므로 버튼 구성에서 Insert 가 조회 전후 없는 것이 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:335 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-c6148723 | J2 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | [대표 EG-158532ce 와 같은 증거] AS-IS DeleteButton 은 본문이 주석 한 줄뿐이라 눌러도 행이 삭제되지 않는다. TO-BE 는 hotkeyConfig 의 delete 를 false 로 두어 Delete 버튼을 숨긴다. CR-070 은 기능 없는 버튼을 숨기면 PASS 로 정하므로 DELETE 권한이 있어도 조회 전후 비노출이 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:340 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-1ca102cc | K4 | 판정필요 | TOBE룰 | PASS | Y | Y AS-IS 원문 인용 확인 | [대표 EG-035d24e0 와 같은 증거] AS-IS DeleteButton 은 본문이 주석 한 줄뿐이라 눌러도 행이 삭제되지 않는다. TO-BE 는 hotkeyConfig 의 delete 를 false 로 두어 Delete 버튼을 숨긴다. CR-070 은 기능 없는 버튼을 숨기면 PASS 로 정하므로 버튼 구성에서 Delete 가 조회 전후 없는 것이 맞다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:340 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-f3ea711c | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| EG-ebf04f16 | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| EG-b8bfb785 | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| EG-bce7e7d8 | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| EG-84d3e691 | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| EG-60b14ede | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| EG-37030106 | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(재실행·자동) — AI 판정 대상 아님 |  |  |  |
| EG-be85b4af | D4 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| EG-434d8ee2 | D4 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| EG-49decbad | D4 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 EG-434d8ee2 를 검토) |  |  |  |
| EG-d4adfcfc | A1 | 판정필요 | TOBE룰 | NA | Y | Y AS-IS 원문 인용 확인 | 이 행의 차이는 AS-IS 0행, TO-BE 1행의 행 집합 차이이고 조회 인자는 Company AE00, 기간 20261125~20271121 이다. CR-105 는 행·키 집합 차이를 판정에서 빼고 해당없음으로 둔다. 2026-12-01 차등 검증에서 Company GM00 은 양쪽 1행이 전 컬럼 일치했고 AE00 은 양쪽 0행이었다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:403 ; GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingD |  |
| EG-2c4e83cb | I2 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| EG-fd4f5b54 | I2 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| EG-8fa997a6 | B4 | 판정필요 | 검사기오판 | PASS | Y | Y AS-IS 원문 인용 확인 | AS-IS Company 콤보는 SCM_MST_COMPANY_SN 을 활성 조건 없이 읽는다. TO-BE Company_SSP0005 도 같은 SCM_MST_COMPANY_SN 을 활성 조건 없이 읽고 정렬만 추가했다. 검사기가 AS-IS 에 없는 비활성 제외 기대를 조회조건 콤보에 적용했고, CR-059 도 조회조건은 전체 후보를 표시한다. | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0005_ShipmentWorkingDay.cs:46 ; GSCM/01.Framework/GSCM.Windows.Forms/Class/Data.cs:699  | tools/Harness/verify/master_sweep.py: 활성 컬럼 검사를 조회조건 콤보에도 적용하고 AS-IS 콤보 SQL 의 활성 조건 유무를 보지 않는다. |
| ES-b745a06c | J1 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
