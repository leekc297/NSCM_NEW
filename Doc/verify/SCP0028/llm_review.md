# SCP0028 AI 판정 검토 (2026-12-01 21:45:05)

- 대상 119행: 검토 17 · 검토 제외 102 · 미검토 0
- 인용 확인 17행 · 판정 반영 6행 · 엔진 보완 대상 3행 · 룰 등록 후보 0행
- 호출 2회(캐시 0) · 실패 0회 · 비용 4.7208 USD · 출처 Doc/verify/SCP0028/llm_usage.csv

| 행 | 규칙 | 지금 | 분류 | AI 판정 | 인용 | 반영 | 사유 | 근거 | 고칠 곳 |
|---|---|---|---|---|---|---|---|---|---|
| V-4121e73d | F1 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-970e2243 | F2 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-899509b0 | F4 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-be29b7a4 | F5 | FAIL | 확인불가 | FAIL | Y | N 판정 같음 | T-8e194f95 와 같은 측정 결과를 쓴 행이다. Insert 무동작과 기존행 Delete 무변화는 AS-IS 와 같지만, 기존행 LOT_SIZE 편집 뒤 CRUD_TYPE 빈 값은 원문만으로 결함 여부를 가릴 수 없다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:221 ; GSCM/06.UIL/GSCM.SCP. |  |
| V-7a589536 | F6 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-225e806d | H4 | 판정필요 | 확인불가 | 판정필요 | Y | N 판정 같음 | AS-IS 헤더와 칸 폭은 SetSheetHeaderColumn 이 기준정보에서 읽어 오므로 화면 코드만으로는 폭을 알 수 없습니다. TO-BE 헤더 15개 중 OPERATION_GROUP_ID(글자 68px, 칸 59px)와 SPLIT_YN(글자 67px, 칸 59px) 2개가 잘립니다. 같은 경우인 SCP0016 선례(사용자 지시로 판정 필요로 이관)에 따라 칸 폭은 사용자가 판정합니다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:186 |  |
| V-4633ca25 | H11 | 판정필요 | 실결함 | FAIL | Y | Y AS-IS 원문 인용 확인 | AS-IS SaveData 는 FoxAsyncProxy 의 ShowProgress 를 끄지 않으며, 기본값 True 는 dll 실측 기록에 따른 것이다. TO-BE 저장 함수에서 setProgress 를 찾았으나 없었고(일괄입력에만 있음), 저장 1.5초 지연 동안 로딩 표시 0회(조회 대조군 35회)이다. 허용 룰이 없고 사용자 판정은 SSP0020 FAIL 과 SCP0084 PASS, SCP0016 PASS 로 갈린다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:661 ; GSCM/06.UIL/GSCM.SCP. |  |
| V-57fd6f09 | E1 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS INCREMENT 칸은 최소값 0 으로 설정되어 있다. TO-BE 저장 검증은 INCREMENT 가 빈 값이거나 0 인 경우와 LOT_SIZE 보다 큰 경우만 막아 -1 이 저장 요청에 실린다. 룰 원장에서 '음수'와 '최소'로 찾았으나 이 차이를 허용하는 룰이 없었다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:188 ; GSCM/01.Framework/GSC |  |
| V-b4192f37 | E1 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS 는 Lot Size 칸을 최소값 0 인 숫자 칸으로 만들어 음수가 들어가지 않는다. TO-BE 에서 Lot Size 를 -1 로 바꾸면 Increment 도 -1 로 따라 바뀌어 Lot Size 와 Increment 비교 검사와 0 검사를 모두 통과한다. 그래서 -1 이 그대로 저장 요청에 실린다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:187 ; GSCM/01.Framework/GSC |  |
| V-6259d313 | E1 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS LOT_SIZE 칸은 최소값 0 이다. TO-BE 그리드(ShipmentLotSizeGrid.tsx)와 컬럼 설정(shipmentLotSize.columns.ts)을 읽었으나 최소값을 거르는 코드가 없어 -1 이 칸에 들어간다. 저장 검증도 LOT_SIZE 가 빈 값이거나 0 인 경우만 막는다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:187 ; GSCM/01.Framework/GSC |  |
| V-597f4433 | E1 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | AS-IS INCREMENT 칸은 최소값 0 이다. TO-BE 그리드(ShipmentLotSizeGrid.tsx)와 컬럼 설정(shipmentLotSize.columns.ts)을 읽었으나 최소값을 거르는 코드가 없어 -1 이 칸에 들어간다. 소수와 문자 입력은 실측에서 정상으로 기록되어 어긋난 항목은 음수 1건이다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:188 ; GSCM/01.Framework/GSC |  |
| V-86e7f1e2 | G1 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-a89007be | G1 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-1a428856 | MS1 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| V-a99ddb18 | H2 | ERROR | 검토 제외 |  | N | N 재측정 대상(데이터전제·엔진) — AI 판정 대상 아님 |  |  |  |
| V-356aae9e | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| V-483219d8 | E3 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| V-97b0fc4e | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-a9485a6a | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-c4a9dc2c | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-4ff698de | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| V-45ef80f7 | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-f3e94ee4 | C2 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| V-0be83995 | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-c145c351 | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-10c70824 | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-11288dde | F1 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-2fe30674 | H2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-bceb8955 | G4 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-ceffba08 | G4 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-d4d17834 | F1 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-4503ce3c | F1 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-6008a294 | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-ccd5dda0 | G4 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-c7287af7 | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-7d6db40c | F1 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| V-db0f51c6 | H6 | FAIL | 검토 제외 |  | N | N 스냅샷 승인 대기(snap_validate·snap_approve 경로) |  |  |  |
| AD-2af1bd7e | A6 | 판정필요 | 실결함 | FAIL | Y | Y AS-IS 원문 인용 확인 | Division 82 조회에서 공통 140행의 값은 모두 같으나 순서가 다르고, 첫 차이는 r85 의 ITEM_ID 로 AS-IS 는 EP096636PFBAA7A0, TO-BE 는 EP096636PFBA-AA0 이다. 정렬 키 6개는 같으나 AS-IS ITEM_ID 는 Latin1_General_CI_AS 콜레이션이고 TO-BE 는 NLSSORT BINARY_CI 라 하이픈이 든 ITEM_ID 의 위치가 다르다. CR-105 는 공통 행 순서 차이를 FAIL 로 | Doc/asisfacts/db/modules/dbo.SCP0028_GET_SHIPMENT_LOT_SIZE.sql:93 ; Doc/_legacy_source/DB_DDL/AsIs_LGCE_SCMDEV_Table_DDL |  |
| AD-16d3677c | A1 | ERROR | 검토 제외 |  | N | N 재측정 대상(AS-IS시간초과·사람) — AI 판정 대상 아님 |  |  |  |
| AD-94c828c1 | A7 | ERROR | 검토 제외 |  | N | N 재측정 대상(AS-IS시간초과·사람) — AI 판정 대상 아님 |  |  |  |
| AD-3eb6e91c | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(AS-IS시간초과·사람) — AI 판정 대상 아님 |  |  |  |
| AD-4fc793d7 | A6 | ERROR | 검토 제외 |  | N | N 재측정 대상(AS-IS시간초과·사람) — AI 판정 대상 아님 |  |  |  |
| AD-f1266f6f | A1 | ERROR | 검토 제외 |  | N | N 재측정 대상(AS-IS시간초과·사람) — AI 판정 대상 아님 |  |  |  |
| AD-ab35c7bf | A7 | ERROR | 검토 제외 |  | N | N 재측정 대상(AS-IS시간초과·사람) — AI 판정 대상 아님 |  |  |  |
| AD-f1c0069f | A5 | ERROR | 검토 제외 |  | N | N 재측정 대상(AS-IS시간초과·사람) — AI 판정 대상 아님 |  |  |  |
| AD-26bd623d | A6 | ERROR | 검토 제외 |  | N | N 재측정 대상(AS-IS시간초과·사람) — AI 판정 대상 아님 |  |  |  |
| T-ea1f18e5 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-666b17d1 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-e351edc9 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-0cc9c7d1 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-2907d478 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-023e949d | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-b3755ed5 | A1 | 판정필요 | 실결함 | FAIL | Y | Y AS-IS 원문 인용 확인 | AS-IS Model 돋보기 팝업은 SCM0002_GET_ITEM_BY_DIVISION_POPUP 으로 후보를 조회하고, TO-BE 는 MaterialByDivisionModal(COM0013)로 P_SCM0002_GET_MATERIAL_BY_DIVISION 을 조회한다. ShipmentLotSize.tsx 에서 P_SCM0002_GET_ITEM_BY_DIVISION_POPUP 은 주석(378줄)에만 있다. 소스 주석에 사용자 지시 2026-10-08 이 적혀  | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:246 ; GSCM/06.UIL/GSCM.SCM. |  |
| T-2c20a3fc | A6 | ERROR | 확인불가 | ERROR | Y | N 미검증 행은 NA(대상 없음 근거)만 반영 | AS-IS 의 Item 팝업(btnItemId)은 SCM0002_GET_ITEM_BY_DIVISION_POPUP 을 호출하므로 대상이 AS-IS 에 존재합니다. TO-BE 는 사용자 지시(2026-10-08)로 MaterialByDivisionModal(COM0013)로 교체했기 때문에 이 SP 를 호출하지 않습니다. 이 팝업 교체는 TO-BE 룰 원장에 등록돼 있지 않아 사람의 판정이 필요합니다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:246 ; GSCM/06.UIL/GSCM.SCM. | tools/Harness/verify/sort_check.py: 대조표가 TO-BE 짝을 P_SCM0002_GET_ITEM_BY_DIVISION_POPUP 으로 잡았는데, TO-BE 화면은 이 SP 를 호출하지 않아 실행 중 호출이 0건이고 정렬을 재지 못했습니다. |
| T-fad117f6 | F4 | ERROR | 확인불가 | ERROR | Y | N 미검증 행은 NA(대상 없음 근거)만 반영 | AS-IS의 Model 조회조건 팝업은 SCM0002_ItembyDivisionPopup이고, 이 팝업이 P_SCM0002_GET_ITEM_BY_DIVISION_POPUP을 씁니다. TO-BE는 사용자 지시(2026-10-08)에 따라 MaterialByDivisionModal(COM0013, P_SCM0002_GET_MATERIAL_BY_DIVISION)로 바꿔서 이 화면에서는 이 SP를 부르지 않습니다. 이 차이는 TO-BE 룰 원장에 SCP0028 항목으로 | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:246 | tools/E2E 의 _trace.spec W5 가 TO-BE 화면이 부르지 않는 AS-IS 팝업 SP를 호출 대상으로 기다려서 측정 경로가 생기지 않습니다(T7·T11). |
| T-59af1afb | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-a690e1a4 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-7b306e42 | H2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-c1421566 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-f4dca6bb | A6 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-98554096 | F4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-f2027c89 | H2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-916f876d | H2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-ec3bc4f9 | H2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-4f008f49 | H2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-f28a6054 | H2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-8e194f95 | F5 | FAIL | 확인불가 | FAIL | Y | N 판정 같음 | AS-IS InsertRow 는 본문이 비어 있고 DeleteButton 은 FlagI 신규행만 지우므로 TO-BE Insert 무동작과 기존행 Delete 무변화는 AS-IS 와 같고, 검사기가 누른 Delete 는 툴바가 아니라 일괄삭제 팝업 버튼이었다(팝업 SEARCH actionFlag D 호출 기록). 남은 쟁점은 기존행 LOT_SIZE 편집 뒤 CRUD_TYPE 이 빈 값으로 측정된 점인데, TO-BE 코드상 EditTracker 가 M 을 찍게 되어 | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:571 ; GSCM/06.UIL/GSCM.SCP. |  |
| T-730ab462 | H2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-4bd5c596 | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-81eb0db7 | H2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-9bafae9c | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-8c1a9dab | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-871717ab | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-14732ce2 | F4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-8c1cb108 | E3 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-1417e33a | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-9466f72f | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-0d12e24f | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-85737798 | A1 | 판정필요 | 검사기오판 | NA | Y | Y AS-IS 원문 인용 확인 | AS-IS 는 Insert, Delete 클릭 때 BaseForm 의 SecurityContext.CanInsert, CanDelete 로 권한을 확인한다. GSCM 에서 PR_GET_MNU 를, Doc/_legacy_source/DB_DDL 에서 PR_GET_MNU_BTN_AUTH 를 Grep 했고 둘 다 0건이다. PR_GET_MNU_BTN_AUTH 는 BE 매퍼 Auth.xml 이 부르는 TO-BE 공용 권한 조회라 같은 파라미터로 실행할 AS-IS SP  | GSCM/01.Framework/GSCM.Windows.Forms/UI/BaseForm.cs:3790 ; GSCM/01.Framework/GSCM.Windows.Forms/UI/BaseForm.cs:3828 ; ns | tools/Harness/verify/mapping_trace.py: 대조표 TO-BE 칸의 공용 권한 프로시저를 AS-IS 짝이 있는 조회 SP 로 보고 A1 골든 비교 행을 만들었다. |
| T-6c69b6ac | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-b31bbec5 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-3badcc5b | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-505b6f16 | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-5869ab26 | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-e57376d2 | A6 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-80e70b77 | F4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-7754adb7 | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-31170afd | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-e8824582 | H2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-b5cbb882 | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-6797ba6f | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-e3b75e51 | H2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-fa46d98c | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-f7a95dc6 | F4 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-c9e36f25 | G1 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-3ecb1c2d | A1 | 판정필요 | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-e691090a | H6 | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-c25bebfb | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-4f69770d | H2 | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-0adfea94 | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-0caf6c62 | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| T-4677b9e5 | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(검사기공백·엔진) — AI 판정 대상 아님 |  |  |  |
| T-b2cff1d9 | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-2a3f808e | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-a48de69e | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| T-cc3cc178 | E4 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 T-a48de69e 를 검토) |  |  |  |
| T-22025375 | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-0891c714 | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-7e1641ba | X-ROW | FAIL | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-4cec401b | X-ROW | ERROR | 검토 제외 |  | N | N 집계·상속 행(하위 행을 검토) |  |  |  |
| T-fdfe4318 | E4 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 T-e025353a 를 검토) |  |  |  |
| T-141a62a1 | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| T-e025353a | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| T-16ce7bee | E4 | ERROR | 검토 제외 |  | N | N 재측정 대상(미분류·엔진) — AI 판정 대상 아님 |  |  |  |
| T-a5c1bb0f | E4 | ERROR | 검토 제외 |  | N | N 중복 정리 구성원(대표 T-16ce7bee 를 검토) |  |  |  |
| EG-2644dff3 | H6 | FAIL | 실결함 | FAIL | Y | N 판정 같음 | Model 조회조건 팝업(TO-BE MaterialByDivisionModal)은 Close 버튼을 OK 버튼보다 먼저 그리고, buttonWrapper 스타일에 순서를 뒤집는 설정이 없어 화면에서도 Close, OK 순서입니다. CR-005 는 모든 팝업 버튼 순서를 OK, CLOSE 로 정하고 있어 오류입니다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:246 ; nscm-fe/features/mast |  |
| EG-ac06e957 | G4 | 판정필요 | 확인불가 | 판정필요 | Y | N 판정 같음 | AS-IS 팝업 조건은 Division, Site, Project, Model 4개이고 Division, Site, Project 는 비활성이다. TO-BE 는 Div, Operation Group, Material 을 쓰는 다른 팝업이고, 화면 소스 주석에 사용자 지시 2026-10-08 에 따른 변경이라고 적혀 있다. 룰 원장의 CR-096 은 호출 인자만 정하고 이 변경은 등록되어 있지 않아 사용자 확인이 필요하다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:246 ; GSCM/06.UIL/GSCM.SCM. |  |
| EG-01c8faf5 | A6 | 판정필요 | 검사기오판 | PASS | Y | Y AS-IS 원문 인용 확인 | 팝업 정렬 키 TO_SITE 의 AS-IS 원본은 I 분기 SCP_MST_BOD, D 분기 SCP_MST_SHIPMENT_LOT_SIZE 이고 두 표 모두 TO_SITE 가 NOT NULL 이라 NULL 위치를 비교할 행이 없다. 정렬 키 5개와 순서는 AS-IS 와 같고 I 분기 차등 실행 #25 에서 공통 966행의 순서가 일치했다. TO-BE SCP_MST_BOD 의 TO_SITE NULL 허용 여부는 DB 로 재지 않았다. | Doc/asisfacts/db/modules/dbo.SCM0002_GET_SHIPMENT_LOT_SIZE_POPUP.sql:61 ; Doc/asisfacts/db/modules/dbo.SCM0002_GET_SHIPM | tools/Harness/verify/sort_ci_check.py: key_source 가 별칭 없는 부분 질의(select distinct … TO_SITE from SCP_MST_BOD) 안의 TO_SITE 를 원본 표까지 잇지 못해, 이름이 같은 다른 표 TO_SITE 의 NUL |
| ES-9df30e6a | F1 | FAIL | 검사기오판 | PASS | Y | Y AS-IS 원문 인용 확인 | 첫 시도는 'Increment은 Lot Size 보다 클 수 없습니다.' 안내로 저장이 막혔고, 이 안내는 AS-IS checkValidSize 와 같은 검증이다. 재시도에서는 저장 2건, 재조회 반영, 원복이 모두 확인되었다. 요약 상태가 FLAKY 여서 오류 문구 없이 FAIL 로 기록되었다. | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:762 ; nscm-fe/features/ship | tools/Harness/verify/e2e_suite_ingest.py crud_verdict 가 FLAKY(재시도 통과)를 PASS 로 보지 않아 오류 문구가 빈 FAIL 을 만들고, tools/E2E/lib/crud.ts nextValue 가 LOT_SIZE 와의 크기 검증을 고려 |
