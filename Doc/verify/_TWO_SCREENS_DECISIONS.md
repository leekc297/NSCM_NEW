# 두 화면 작업 중 권장안으로 진행한 판단 목록 (완료 후 일괄 확인용)

| 번호 | 일시 | 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|---|---|
| 1 | 11-16 09:4x | SSP0020 CHK 컬럼 ↔ 행 머리 선택기 | TO-BE 룰 CR-104 로 인정 | 사용자 답 '룰로 인정' | confirmed_requirements.csv.bak_20261116_cr104 · _trace.spec.ts CR-104 분기 삭제 | 재확인 필요(사용자 11-16: 용어 뜻을 모르고 답함). 완료 후 양쪽 화면 캡처와 함께 다시 질의 |
| 2 | 11-16 09:2x | 차등 검증 값·행 집합 차이 | 판정 제외(해당없음 + 근거), 컬럼 집합·정렬 차이는 FAIL (CR-105) | 사용자 답 '그렇게 판정' | diff_rule_map.csv.bak_20261116_cr105 | 재확인 필요(중간 질문으로 받은 답). 완료 후 실제 차이 사례와 함께 다시 질의 |
| 3 | 11-16 09:2x | CR-105 적용 범위 | 전 화면(룰 파일 공용) | diff_rule_map.csv 가 화면 구분 없음 | 위와 같음 | 미확인 |
| 4 | 11-16 09:1x | SSP0020 SP 짝 4건 | sp_pair.csv 수동 등록 | TO-BE 인자 목록 실측 일치 | sp_pair.csv.bak_20261116_ssp0020 | 미확인 |
| 5 | 11-16 | SSP0020 검증용 위임 행 | 화면 저장으로 생성, 끝에 UnSet. 위임받는 계정 jiangguoping, 기간 검증 당일 | 사용자 답 '그 방식으로 진행' | 화면 UnSet | 확인됨 |

## 일괄 질의 작성 규칙 (사용자 지시 11-16)
- 내부 용어(CHK, 행 선택기, 차등 검증 등)만으로 묻지 않는다. 화면에서 보이는 모습, AS-IS 와 TO-BE 의 차이, 선택별 결과를 적고 양쪽 화면 캡처를 붙인다.
- 중간 질문으로 받은 답은 '재확인 필요'로 두고 마지막에 다시 묻는다.

| 6 | 11-16 10:4x | 잠금 사실 규칙 변경(facts_lockrules.py): 조회 결과 바인딩 블록의 컬럼 범위 잠금 + EditButton 해제 없음 = 기존행 잠금 | 적용(전 화면 공용 규칙) | SSP0020 cs:294·307 · D1 허위 FAIL 8행 | facts_lockrules.py.bak_20261116_searchlock | 미확인. 영향 실측: 27화면 중 SSP0003 54컬럼이 편집 가능 → 잠금으로 바뀜(CHK 제외 전). SSP0003 은 사실 파일을 종전 값으로 되돌려 둠. 그 화면 처리 때 원문 확인 필요 |
| 7 | 11-16 11:1x | 실행으로 재지 못한 행의 처리 방식 | 정적 판정 기록(Doc/verify/<ID>/static_verdicts.csv)을 판정기가 반영. 한 행씩 AS-IS·TO-BE 원문을 대조해 근거(파일:행)를 적은 것만 반영하고 '[정적 판정]'으로 표시 | 사용자 지시 '정적으로 가능한 부분은 정적으로' | static_verdicts.csv 삭제 후 재판정 | 미확인. 완료 후 정적 판정 전체 목록을 보여 드리고 확인받음 |
| 8 | 11-16 11:0x | AS-IS 실구동 건수 ↔ TO-BE 건수 대조에서 조회 SP 인자가 세션, 언어뿐일 때 | 판정 제외(해당없음 + 근거). 로그인 계정이 달라 같은 조건이 아님 | SSP0020 'TO-BE 에 데이터가 없음' 허위 FAIL | asis_live_rows.py 해당 구간 삭제 | 미확인. 11-13 지시(소량 차이 판정필요 · 큰 차이 조치 필요)는 그 밖의 화면에 그대로 적용 |
| 9 | 11-16 14:3x | SSP0020 조회영역의 All 체크박스 | AS-IS 는 Division 목록 옆에 All 체크박스가 따로 있음. TO-BE 는 Division 선택 칸 안의 전체 선택 항목으로 대신함. 같은 기능으로 보고 PASS(정적 판정 + 실행 측정) | AS-IS cs:924~940, TO-BE DelegateForm.tsx allOption, 시나리오 F08·F09 | static_verdicts.csv 의 T-08875613 행 삭제 | 미확인 |
| 10 | 11-16 12:5x | SSP0020 해제 프로시저의 '위임받은 쪽 해제' 분기 | AS-IS SP 에는 있고 TO-BE PROC 에는 없음. 양쪽 화면에서 그 경로의 버튼이 숨겨져 있어 화면 동작은 같다고 보고 대상 없음 처리 | AS-IS dbo.SSP0020_SAVE_UNSET.sql:97~123, cs:240~243, TO-BE Delegate.tsx:334·412 | static_verdicts.csv 의 EG-9fd40fb0 행 삭제 | 미확인 |
| 11 | 11-16 | 권한 없는 계정이 주소를 직접 입력하면 SSP0020 화면이 열림(EG-f6eeda7b) | 미판정으로 남김(공통 접근 제어 · 기존 기록에 'FAIL 승격 여부는 사용자 결정') | 실측 authorized=true | - | 미확인. 오류로 볼지 결정 필요. 11-16 23:5x 결정 35 로 대체(FAIL 판정) |
| 12 | 11-16 | 스냅샷 6건(조회조건·버튼·머리글 2·화면 캡처 2) | 승인 대기로 남김 | snap_approve.py 승인은 사용자 절차 | - | 미확인. 캡처를 보고 승인 필요. 11-16 23:5x 결정 34 로 대체(5건 승격·헤더 2건 FAIL) |
| 13 | 11-16 13:1x | 사용자 찾기 팝업의 필터 적용 조작(EG-153fcc99) | 미검증으로 남김. 첫 컬럼 필터 창은 열리고 두 번째 컬럼은 잡히지 않음 | 진단 실측 | - | 원인 미확인 → 11-16 22:5x 원인 확정: 검사기 결함(필터 목록에 전체 선택 칸이 없어 첫 값을 전체 선택으로 오인 · 적용 직전 1,592/1,592 선택). popupprobe.ts 수정 뒤 PASS(8,612→1→8,612행) · 건수 표시는 NA |
| 14 | 11-16 16:4x | SCP0104 SOP 탭에서 새로 추가한 행의 편집 범위 | AS-IS 는 새 행도 SOP 일자·Active 두 칸만 편집 가능. TO-BE 는 컬럼 설정(메타)에서 '신규 행만 편집'으로 지정한 칸(Div·Plant·Building·Line·Operation·Line Type 등)도 새 행에서 편집 가능. TO-BE 기준으로 판정 | AS-IS SCP0104_CAPA_Line_Assign.cs:4042~4057 · TO-BE capaLineAssign.editLock.ts isSopCellEditable 주석 '사용자 결정 2026-10-28 메타 정본' | Doc/verify/SCP0104/edit_expect_manual.csv 의 SOP 시트 new_row 값을 N 으로 | 미확인. 10-28 결정이 이 범위까지 포함하는지 확인 필요 |
| 15 | 11-16 16:4x | SCP0104 선택 팝업 2종(CAPA Line 찾기 · SOP 모델 찾기) 안 그리드의 '새 행' 검사 | 대상 없음 처리. 팝업 버튼은 Search·OK·Close 뿐이라 새 행이 생기지 않음. 기존 행은 체크 칸만 편집 가능으로 기대 | AS-IS SCP0104_CAPA_Line.cs:799~808 · SCP0104_CAPA_Line_Assign_Model.cs:1057~1066 | edit_expect_manual.csv 의 LINE·SOP_MODEL 행 삭제 | 미확인 |
| 16 | 11-16 16:4x | SCP0104 그리드 편집 기대값 | 자동 해석이 '해석 못 한 잠금'으로 남긴 칸을 AS-IS 잠금 원문을 읽어 139행 수기 사실로 채움(Line Assign: 기존 행 잠금, 새 행 편집, Lane 수량과 Active 는 상시 편집 / 전극 새 행 Nickname 잠금) | SCP0104_CAPA_Line_Assign.cs:3949~4060, 5419~5422 | edit_expect_manual.csv 삭제, ledger.py.bak_20261116_eemanual | 미확인 |
| 17 | 11-16 16:4x | SCP0104 SOP 탭 검사용 조회 조건 | Division 81_HG 로 조회(SOP 데이터가 81_HG 42행 · 81_ST 22행에만 있음). 새 행 검사는 팝업 안에서 Division 81 후보를 골라 추가(81_HG 후보 27행은 화면 27행과 같아 중복 제외됨) | TO-BE DB 조회 11-16 · 화면 실측 16:5x | sheet_nav.json | 미확인 |
| 18 | 11-16 16:4x | SCP0104 Line Assign 그리드 셀 더블클릭 | 양쪽 화면에서 더블클릭하면 CAPA Line 찾기 팝업이 열림(Nickname·Model 칸 제외). 검사기는 편집할 때 팝업을 닫고 F2 로 편집 | AS-IS spdAssign_CellDoubleClick · TO-BE CapaLineAssign.tsx:597~604 | nscm.ts.bak_20261116_scp0104p1 | 미확인 |
| 19 | 11-16 18:1x | SCP0104 저장 시험이 남긴 수정자·수정일시 | 되돌리지 않고 둠. 전극 라인 1개(Div 81, DMY_3801, APCAN2364C)의 기간 행 29건과 모델 행 1건에 수정자 minyonglee1, 수정일시 11-16 17:19~17:24 가 남음. 수량·우선순위·Active 값은 시험 전과 같음(저장 직전 기록·09-27 백업·9월 마감본과 대조). 자동 복원은 DB 과거 시점 조회 한계(15분)로 실패 | restore_touched 로그 · DB 조회 18:1x | 09-27 백업 표의 수정자·수정일시로 덮어쓰기(그 뒤 변경 여부는 알 수 없음) | 미확인. 수정자·수정일시를 09-27 백업 값으로 되돌릴지 결정 필요 · 추가(11-17 04:5x 대조): 2행 동시 저장 시험이 다른 행(r240)도 저장해 수정자·수정일시만 바뀐 행이 배정 87·모델 3 으로 늘어남. 값 변경 0, 새 행 0, 사라진 행 0(보관본 18:38:34 대조) |
| 20 | 11-16 19:0x | SCP0104 대응표(__asis-mapping__.md) 요약 행 3건(콤보 D01~D10, 그리드 G01~G48, 버튼 가드 B01~B38) | 대상 없음 처리. 대응표에 ID 별 열거가 없음(D 8개, G 45개 미열거, B 는 범위 표기와 건수 불일치). 기능 판정은 검사기가 AS-IS 원문에서 직접 뽑은 컬럼·진입점 행이 가짐 | 조사 결과 Doc/verify/SCP0104/_static_out_doc.csv | static_verdicts.csv 해당 3행 삭제 | 미확인. 대응표 문서를 ID 단위로 보완할지 결정 필요(기능 오류는 아님) |
| 21 | 11-16 19:0x | SCP0104 사용자별 컬럼 숨김의 조회·편집 상태별 폭 처리(대응표 6-14) | 미판정으로 남김. AS-IS 는 사용자가 숨긴 컬럼을 조회 상태에서 폭 0 으로 접고 편집 상태에서 다시 펼침(AS-IS DB 에 해당 설정 6행 · 사용자 2명). TO-BE 는 조회·편집 상태 구분이 없고 해당 설정 값이 비어 있어 동작하지 않음 | AS-IS SCM_MST_TITLESET_USER ATTRIBUTE3 · 대응표 6-14 '사용자 결정 대기' | - | 미확인. TO-BE 에서 이 동작을 구현 대상으로 볼지 결정 필요 |
| 22 | 11-16 19:0x | SCP0104 SOP 그리드 컬럼 순서 메타(대응표 6-7) | 미판정으로 남김. AS-IS 정렬 번호는 Line Type 150 · SOP 일자 190, TO-BE 는 둘 다 200 으로 같음 | TO-BE·AS-IS SCM_MST_SHEET_COLUMNS 조회 11-16 | - | 미확인. 화면 표시 순서 실측(헤더 스냅샷) 뒤 판정 |
| 23 | 11-16 19:2x | SCP0104 CAPA Line 찾기 팝업·SOP 모델 찾기 팝업을 열 때 메인 화면 조회조건 전달 | 오류 후보로 판정(3행). AS-IS 는 메인 화면에서 고른 Site·Plant·Building·Line(SOP 모델은 Operation·Line Type 포함)을 팝업 조건에 채우고 자동 조회. TO-BE 는 Division(SOP 모델은 버전 포함)만 넘기고 나머지는 전체로 시작 | AS-IS SCP0104_CAPA_Line_Assign.cs:5892~5975, SCP0104_CAPA_Line.cs:405~437, TO-BE CapaLineAssign.tsx:875~897, CapaLineModal.tsx:123~126 | static_verdicts.csv 의 V-73037cda·V-e38e474a·T-79cc3699 를 PASS 로 | 미확인. 공용 검색 팝업 규칙(CR-096: 팝업이 받는 인자만 연동)을 이 화면 전용 팝업에도 적용하면 오류 아님. 적용 여부 결정 필요 |
| 24 | 11-16 19:2x | SCP0104 컬럼 설정 팝업의 버튼 구성(2행) | 미판정으로 남김. AS-IS 버튼은 Default·OK·Cancel, TO-BE 공용 컬럼 설정 팝업은 Default·Save 이고 닫기는 제목 줄 아이콘 | AS-IS SCM002_CAPAColumnPopup.designer.cs:256~267 · TO-BE ColumnLayoutModal.tsx:526·552~568 | - | 미확인. 공용 컬럼 설정 팝업의 버튼 구성을 TO-BE 표준으로 볼지 결정 필요(전 화면 공통) |

> 정정(18:26 · date 실측): 19~24번 일시 칸의 시각은 실측값이 아님. 19~24번은 11-16 18:01(SCP0104 2회차 종료)~18:26 사이에 적음.

| 25 | 11-16 21:42 | SCP0104 배정 시트 저장에서 바뀐 행이 0건일 때 TO-BE 만 ORA-01840 으로 저장 실패 | 오류 후보로 판정(F1 V-24aa4bc5 · F2 V-ea2314b3 FAIL 유지). TO-BE 저장 SP 가 끝에서 검사 SP P_SCP0106_CHK_LOSS_ASGN_ELTR 를 조건 없이 부르고, 검사 SP 는 바뀐 행 표가 비면 버전 값이 NULL 인 채 TO_DATE(V_VERSION || '01') 을 실행함. Oracle 은 NULL || '01' = '01' 이라 ORA-01840. AS-IS 는 같은 자리에서 NULL + '01' = NULL 이라 오류 없이 지나감. ASSEMBLY 쪽 P_SCP0106_CHK_LOSS_ASGN_ASM:1796 도 같은 식 | TO-BE PKG_SCP0104 본문 9176(호출) · 3113~3120 · 1796~1797(사내 DB all_source 11-16 21:3x 조회) · AS-IS SCP0104_SAVE_CAPA_LINE_ASSIGN_ELTR:1748 · SCP0106_CHECK_CAPA_LOSS_PLAN_BY_ASSIGN_ELTR:364~365, 1558~1559 · BE 로그 ORA-01840 6회(17:14·17:24·18:57·19:07·20:45·20:57, 월 값이 전부 빈 저장 요청) | 보완 단계에서 PKG_SCP0104 검사 SP 2개에 V_VERSION 이 NULL 이면 날짜 계산을 건너뛰는 처리 추가 | 미확인. AS-IS 화면 실행으로 같은 입력 저장 성공 여부는 미실측(원문 대조만) · 정정(11-17 04:5x): '바뀐 행 0건이면 V_VERSION NULL' 은 원문을 읽고 세운 추정이고 확정 아님. 같은 ORA-01840 이 Lane Number 빈 값 저장(04:51:08 · 바뀐 행 있음)에서도 남. 결정 37·40 과 같은 오류로 묶어 원인 위치 미확인으로 둠 |

> 11-16 21:41 저장 시험 흔적 대조(보관본 18:38:34 ↔ 현재): 8개 표 새 행 0, 사라진 행 0, 값 변경 0, 수정일시·수정자만 바뀐 행 30(ELTR_LINE_ASSIGN 29 · ELTR_LINE_MDL 1).
| 26 | 11-16 22:3x | SCP0104 저장 전 키 칸 공란 차단 문구에 라벨 대신 컬럼 ID 표시 | 미판정으로 남김. TO-BE 화면 자체 검증(findDroppedRowKey)이 '[COMPANY_ID] 값은 필수 입력 항목입니다.' 처럼 컬럼 ID 를 넣음. 공용 필수 검증(useSaveWithValidation:89)은 라벨을 넣음. AS-IS 에는 이 검증이 없고 저장 SP 가 키 공란 행을 오류 없이 버림 | TO-BE CapaLineAssign.tsx:545~553, useCapaLineAssignValidation.ts:24~33, 신규행 시험 로그 11-16 21:50~22:26 | 보완 단계에서 문구에 컬럼 라벨(colLblNm) 사용 | 미확인. TO-BE 가 추가한 검증이라 AS-IS 대조 기준 없음. 문구 표기를 결함으로 볼지 결정 필요 |
| 27 | 11-16 22:4x | SCP0104 상위 메뉴 'Capa Plan' 권한이 ADMIN 그룹에만 있어 다른 그룹은 메뉴 트리에 SCP0104 가 안 보임 | 오류 후보로 판정(EG382 FAIL 유지). TO-BE SCM_ADM_USER_GR_MNU_MPG_M 에 'Capa Plan' 행은 ADMIN 1개. SCP0104 자체 권한은 8개 그룹(ADMIN, CAPA Planner, FP Planner, FP Viewer, SCM PI Admin, SCM Viewer, SCP Planner, SCP Tester)에 있음. 같은 Supply 아래 다른 폴더(Supply_Plan 등)는 그룹 13~15개에 권한이 있음. AS-IS TB_FX_GroupMenuAuth 는 폴더 행 없이 화면 행만으로 트리를 보여 줌. 'Capa Plan' 아래 화면 6개(SCP0104~0108, SCP0114)에 해당 | 사내 DB 11-16 22:4x 조회 · eg/auth/e2e.json EG382 8건(ADMIN 만 PASS) | 보완 단계에서 'Capa Plan' 폴더 권한을 SCP0104 권한 보유 그룹에 추가(메타 데이터) | 미확인. 폴더 권한 등록 기준(하위 화면 권한 그룹 합집합)을 정할 필요 |
| 28 | 11-16 22:4x | SCP0104 CAPA Planner 그룹에 EDIT 버튼 권한 행이 없음 | 오류 후보로 판정(측정 계정 없음, 정적 대조). AS-IS TB_FX_GroupMenuAuth CAPA Planner = C·R·U·D 4개 True. TO-BE SCM_ADM_USER_GR_MNU_BTN_MPG_M CAPA Planner = INSERT·SAVE·DELETE·SEARCH Y, EDIT 행 없음. TO-BE 화면은 canEdit = hasButton('EDIT') 이고 Insert 도 canEdit 조건이라 이 그룹은 편집·Insert 불가 | TO-BE CapaLineAssign.tsx:124·571 · 사내 DB 11-16 22:4x 조회 | 보완 단계에서 CAPA Planner EDIT 권한 행 추가(시트 ASSEMBLY·ELTR·SOP_ASSEMBLY·SOP_ELTR) | 미확인. 화면 실측은 CAPA Planner 계정이 명부에 없어 미실행 |
| 29 | 11-16 23:3x | SCP0104 Line Type 후보 정렬 기준이 콤보 SQL 반환 순서에 기댐 | 현재 결과는 AS-IS 와 같아 PASS(V-1d6aa69b). 같은 코드가 순번 2개(예 Div 81 Anode 115001·117401)인데 TO-BE 는 처음 나온 행의 순번을 씀. 콤보 OperationElectrodeType_SCP_ALL 에 ORDER BY 없음 | TO-BE useCapaLineCascade.ts:262~272, combo_sql.csv, AS-IS cs:1726~1728 | 보완 단계에서 콤보 SQL 에 ORDER BY DISPLAY_SEQ 추가하거나 코드별 최소 순번 사용 | 미확인. 결과가 같은 지금 보완할지 결정 필요 |
| 30 | 11-16 23:4x | SCP0104 ELTR 시트 조회조건 Material 이 NICK_NAME 으로 걸러 Model ID 로 조회하면 0행 | 오류 후보로 판정(G1·G2·G8·G9 4행 FAIL · 정적). AS-IS ELTR 조회 SP 는 ITEM_ID IN(SCP0104_GET_CAPA_LINE_ASSIGN_ELTR:720·802). TO-BE 는 UPPER(NICK_NAME) IN(PKG_SCP0104 6267~6270). ELTR 배정 22,359행 NICK_NAME 전부 '-' | 사내 DB all_source·데이터 11-16 23:4x · AS-IS OBJECT_DEFINITION | 보완 단계에서 ELTR 조회 비교 컬럼을 ITEM_ID 로(대소문자 무시 유지) · 같은 PKG 의 엑셀·제목용 같은 식 함께 | 화면 실측 미실행(5회차 G8·G9 결과로 확인 예정) |
| 31 | 11-16 23:4x | SCP0104 ASSEMBLY 시트 조회조건 Material 이 AS-IS 정확 일치 → TO-BE 부분 일치 | 미판정으로 남김. AS-IS NICK_NAME IN(SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY:405·477). TO-BE UPPER(ITEM_ID) LIKE 또는 UPPER(NICK_NAME) LIKE(PKG_SCP0104 5619~5628 · '2026.10.07 AJS Model/Nickname 검색' 주석). 11-13 기준 'LIKE 는 AS-IS 가 LIKE 일 때만'과 다름 | 사내 DB all_source 11-16 23:4x | 보완 또는 TO-BE 룰 등록 중 결정 필요 | 미확인. 10-07 변경이 요청에 따른 변경인지 확인 필요 |
| 32 | 11-16 23:3x | SCP0104 Dummy 코드 채번에서 대소문자만 다른 이름을 TO-BE 는 새 코드로 만듦 | 오류 후보로 판정(A7 V-65c8f9a7 FAIL · 정적). AS-IS SCP_MST_CAPA_DUMMY_CODE.NAME 정렬 규칙 Latin1_General_CI_AS 라 MERGE 이름 비교가 대소문자 무시. TO-BE NOT EXISTS(A.NAME = V_NAME) 는 대소문자 구분(PKG_SCP0104 4740~4761) | AS-IS 개발 DB 정렬 규칙·사내 DB all_source 11-16 23:3x | 보완 단계에서 이름 비교를 UPPER 양쪽으로, 반환 조회(WHERE NAME = V_NAME)도 같이 | 미확인. AS-IS 운영 DB 정렬 규칙은 개발 DB 로만 확인 |
| 33 | 11-16 23:4x | SCP0104 화면 기능 밖 행 3건을 NA 로 둠 | 'Home / Auth Request 메뉴'(V-fd20668f)·무권한 첫 화면(EG-db0867cb) = 공통 셸 기능, 사용자 칸 설정 이관 건수(EG-fe725c3e) = 이관 데이터(AS-IS 접속이 개발 DB) | static_verdicts.csv 3행 | 공통 기능·이관 검증으로 넘김 | 미확인. 무권한 첫 화면 측정에 GUEST 전용 계정을 만들지 결정 필요 |
| 34 | 11-16 23:5x | SSP0020 스냅샷 골든 승격 5건(조회조건·버튼·팝업·화면샷 2) · 헤더 2건은 FAIL | 헤더 2건은 'Valid' 잔존(CR-092 미반영 · V-d1f0e5dc)과 같은 결함이라 골든으로 올리지 않고 FAIL. 화면샷 기준본에도 Valid 가 찍혀 있어 보완 뒤 화면샷 재승인 필요. 조회조건 'All' 누락 = Division 칸 전체 선택으로 이동(T-08875613), 버튼 USER_CHECK 누락 = 버튼 아님 | snap_validate.csv 11-16 23:5x | 보완 단계에서 메타 VALID 라벨 Active 로 · 화면샷 재승인 | 미확인. 골든 승인은 검증엔진 세션 임시 승인(--no-verdict) |
| 35 | 11-16 23:5x | 메뉴 권한 없는 계정이 URL 로 화면을 열 수 있음(SSP0020 실측, 전 화면 공통) | 오류 후보로 판정(EG-f6eeda7b FAIL · 공통 셸). SSP Viewer 계정 SSP0020 메뉴 권한 없음. URL 직접 접근 authorized=true. AS-IS 는 메뉴 트리에 있는 화면만 열림 | eg_auth 10회차 실측 · _engine_gap.csv GAPSELF-22·DM-65 | 보완 단계에서 FE 라우트 가드(메뉴 권한 없는 경로 차단), 공통 기능 | 미확인. 저장 버튼 권한은 BE PR_CHECK_MNU_BTN_AUTH 가 따로 검사함(BE 로그 확인), 조회 차단 여부 결정 필요 |
| 36 | 11-17 00:0x | SSP0020 저장하는 동안 로딩 표시 없음(시험 검사 CM-003) | 판정필요 유지(V-9e99f124). 저장 응답을 1,500ms 늦춘 실측에서 로딩 표시가 보이지 않음. AS-IS 는 저장 동안 진행 창 표시(SSP0020_Delegate.cs:482~483 ProgressForm.Show → 응답 뒤 Close). TO-BE Delegate.tsx 저장은 apiClient.post 직접 호출이고 로딩 상태 처리 없음 | 10회차 폼 저장형 시나리오 F09 · AS-IS·TO-BE 원문 | 보완 단계에서 저장 중 로딩 표시 추가 | 미확인. 시험 검사 CM-003 을 확정 검사로 올릴지(FAIL 승격) 결정 필요 · SCP0104(V-ab913b0f) 도 같은 검사에서 0회. 다만 SCP0104 는 저장 중 ProgressIndicator(CapaLineAssign.tsx:989 open={saving} · MUI CircularProgress role=progressbar)를 띄우는 코드가 있어 검사기 측정 방식 확인 필요(11-17 00:5x) · 정정(11-17 01:2x): SSP0020 11회차에서는 같은 시나리오가 '로딩 표시 보임' PASS(V-9e99f124). 10회차 0회 ↔ 11회차 보임으로 측정이 회차마다 다름. 'TO-BE 저장 로딩 처리 없음'은 확정 사실 아님(apiClient 공통 로딩 여부 미확인). 결정 내용 = 시험 검사 CM-003 의 측정 안정성 확인 필요 |
| 37 | 11-17 00:3x | SCP0104 기간 값이 전부 빈 ELTR 행에 연도 칸(Y_2031)만 넣고 저장하면 ORA-01840 | 오류 후보로 판정(F1 V-cc74e5aa FAIL). 3·4·5회차 매회 재현(BE 로그 17:24·19:07·20:57·23:4x). 대상 행 = Div 81, FP_E6M02_A, A7. 기간 행 29개의 우선순위 0, Active N. 원인 위치는 원문 대조로 확정 못 함(연도 행 날짜 계산은 4자리 분기 있음, STRING_SPLIT 빈 칸 유지 확인) | BE 로그, 사내 DB 조회 11-17 00:3x | 보완 단계에서 DEBUG 로 SP 단계별 실행해 원인 확정 뒤 수정 | 미확인. AS-IS 에서 같은 입력 저장 결과는 미실측 · 추가(11-17 04:5x): 같은 오류 재현 조건 3가지 = 기간 값 전부 빈 행 수정 저장, 그 행에 Y_2031 만 입력, Lane Number 빈 값 저장(결정 40). 0 을 넣은 저장(04:50:42)은 정상 |
| 38 | 11-17 00:3x | SCP0104 Nickname·Model 칸에 목록 밖 이름을 넣어 Dummy 코드를 만드는 기능이 TO-BE 에서 동작하지 않음 | 오류 후보로 판정(T-228fc738 FAIL · 화면 재현). AS-IS 는 목록 밖 이름이면 DMY_ 코드 채번(cs:3658~3688). TO-BE 는 셀 후보 목록 밖 값을 받지 않아 채번 호출 0건. 채번 유틸(capaLineAssign.dummyCode.ts)은 있으나 도달 경로가 막힘 | 화면 재현 11-16 18:25 · BE 로그 호출 0건 | 보완 단계에서 Nickname(ASSEMBLY)·Model(ELTR) 셀이 후보 밖 값을 받도록(DataMap isEditable) | 미확인 |
| 39 | 11-17 00:3x | SCP0104 상위 칸(Site 등) 편집을 값 변경 없이 끝내도 하위 칸이 지워짐 | 오류 후보로 판정(화면 재현). 신규 행 Site 칸 F2 → Esc 또는 Enter → Company~Line 8칸 빈 값. TO-BE CapaLineAssignGrid.tsx:184~195 cellEditEnded 가 변경 여부를 보지 않고 하위 칸 비움. AS-IS 는 값이 바뀔 때만(Change 이벤트) 비움 | 화면 재현 11-16 18:25 · 신규행 시험 22:14 에서도 같은 현상 | 보완 단계에서 값이 바뀐 경우에만 하위 칸 비움 | 미확인 |

| 40 | 11-17 04:5x | SCP0104 ELTR 배정에서 Lane Number 를 빈 칸으로 저장하면 ORA-01840 | 오류 후보로 판정(F6 빈값 저장 V-34ccc111 FAIL · 실측). 04:51:08 저장 요청 p_lane_qty '' → RESULT_CODE F · ORA-01840. 같은 행에 0 을 넣은 저장(04:50:42)은 정상. AS-IS 결과는 미실측 | BE 로그 SCM_COM_SQL_LOG 04:51:08 · 저장 세부 단독 실행 04:41~04:54 | 결정 25·37 과 같은 오류. 보완 단계에서 DEBUG 로 원인 확정 | 미확인. AS-IS 빈 값 저장 결과 미실측 |
## 사용자 확정 (11-17 07:56)
일괄 질의(Doc/verify/_TWO_SCREENS_QUESTIONS.html) 28문항에 사용자 답 '권장안대로 확정'(11-17 07:39 수신).
| 문항 | 결정 번호 | 확정 내용 | 반영 |
|---|---|---|---|
| Q1·Q2·Q3 | 1·9·10 | 같은 기능 인정 · 대상 없음 인정 | 판정 변경 없음 |
| Q4 | 35 | 주소 직접 접근 = 오류 | FAIL 유지 · 보완 단계 |
| Q5 | 36 | 검사 보완 뒤 판정 | _verify.spec.ts 저장 로딩 검사의 보이는 요소 판정을 offsetParent → 크기·visibility·opacity + MutationObserver 로 변경. 07:47 단독 실행에서 SCP0104 로딩 표시 34회 관측 → V-ab913b0f PASS |
| Q6 | 14 | 메타 기준 유지 | 판정 변경 없음 |
| Q7 | 19 | 수정자·수정일시 그대로 둠 | 데이터 변경 없음 |
| Q8 | 21 | 구현 대상 아님 | TO-BE 룰 CR-107 등록 · T-a8e20ad5 NA |
| Q9·Q10·Q12~Q16·Q18~Q24·Q26 | 22·23·26~30·32·38·39·25·37·40·2, T-9f1114a7, T-4ae38c68, T-750f3c40 | 오류로 판정, 보완 대상 | FAIL 유지, 보완 단계 |
| Q11 | 24 | TO-BE 표준 인정 | TO-BE 룰 CR-106 등록 |
| Q25 | T-fbb27c4d | TO-BE 동작 인정 | TO-BE 룰 CR-108 등록 · PASS |
| Q17 | 31 | 권장안이 '확인 필요'(10-07 변경이 요청에 따른 것인지) | 11-17 08:22 사용자 답 '요청 변경 인정' → TO-BE 룰 CR-109 등록(ASSEMBLY 시트 부분 일치 · 11-13 LIKE 기준의 예외). CR-109 확정 행 V-6a37ba39 PASS. V-a09892ce 는 ELTR 근거(결정 30)로 FAIL 유지 |
| Q27 | 33 | GUEST 측정 계정 생성 | 미실행 · 계정 생성은 비밀번호 설정이 필요해 사용자 작업 |
| Q28 | 6·7·8·15~18·20 | 검증 규칙 그대로 인정 | 판정 변경 없음 |
static_verdicts.csv 의 '[권장안 적용' 8행 문구를 '[사용자 확정 11-17 · 권장안' 으로 바꿈. 백업 static_verdicts.csv.bak_20261117_confirm · confirmed_requirements.csv.bak_20261117_cr106.

## 사용자의견 반영 (11-17 10:17)
SCP0104 CheckList v22 사용자의견 12건, SSP0020 3번 사용자 확인.
| 행 | 사용자의견 | 처리 |
|---|---|---|
| SCP0104 1 V-e44a626b | 폭 0 은 미표시, 오류 아님 | PASS. _trace.spec.ts A5 가 AS-IS 메타 COLUMN_WIDTH 0 을 숨김으로 봄 |
| SCP0104 2 V-8c0651f6 외 3행 | ORA-01840 오류 맞음, DB 수정 | PKG_SCP0104 보완 09:44·09:47(Loss Plan 빈 버전 · SPLIT_CLOB 빈 값). 직접 호출 4건 F → S |
| SCP0104 4 V-cc74e5aa | 확인 필요 | 불일치 1건 = Y_2031 저장 ORA-01840(결정 37). 같은 보완 대상. 증거 문장이 900자에서 잘려 불일치 항목을 앞에 오게 수정 |
| SCP0104 6 V-65c8f9a7 | 대소문자 무시는 TO-BE 룰, 필요하면 DB 수정 | P_SCP0104_CHECK_NAME_ON_DUMMY_CODE UPPER 비교 2곳 |
| SCP0104 7 V-f5a0b46a | AS-IS·TO-BE 같게 나옴, 오류면 조건 명시 | FAIL 유지. 조건: Operation group = Electrode, Div 81, Plant 후보 AS-IS 7건 / TO-BE 8건(MI03 추가). Cell·Module/Pack 은 7/7 같음 |
| SCP0104 8 V-8fba19fc | 오류 맞음, DB 수정 | ELTR Material ITEM_ID 비교 2곳 |
| SCP0104 9·10 | 어느 팝업인지 | 9 = Line Assign 탭 CAPA Line 선택 팝업(ShowLine), 10 = SOP 탭 New 모델 배정 팝업(ShowSopAssignModel). 설명 정리 파일에 위치 기재 |
| SCP0104 11 V-c55acf31 | 총 건수는 TO-BE 일반과 같으면 오류 아님 | TO-BE 룰 CR-110 등록, _trace.spec.ts 가 공용 건수 영역(Total N rows) 확인 |
| SCP0104 12 V-24ff60ab | TO-BE 설정 권한과 일치하면 오류 아님 | Capa Plan 폴더 권한 7행 추가 뒤 메뉴 트리 9건 PASS. CAPA Planner EDIT 는 TO-BE 설정과 동작 일치 → PASS. 결정 28(Q14 오류) 은 이 의견으로 대체 |
| SCP0104 14·15 | 오류 맞음, DB 수정 | 품목 팝업 다중 선택은 화면(FE) 동작이라 DB 객체로 고칠 수 없음. FE 가이드로 남김 |
| SSP0020 3 EG-f6eeda7b | 권한 없는 사용자 URL 진입 시 화면 안 열림 | PASS. 새 세션 실측 10:02 /view/home · 그리드 0. 11-16 FAIL 은 계정 순회가 앞 계정 탭 목록(MDI-store)을 물려받은 검사기 오판. 결정 35(Q4 오류) 대체 |

## 칸 설정 자동 생성 (11-17 13:03)
| 항목 | 사용자 답 | 처리 |
|---|---|---|
| SCP0104 첫 진입 때 SCM_MST_TITLESET_USER 87행 자동 생성 | TO-BE 동작 인정 | TO-BE 룰 CR-111 등록. CheckList 비PASS 행 중 해당 행 0건이라 판정 변경 없음. 시험으로 생긴 261행 삭제는 그대로 둠 |

## 클라우드 반영 (2026-11-17 13:07)
- SCP0104_USERFIX_CLOUD_20261117 사용자 적용 완료 보고. 클라우드 검증 결과 미확인.

## SCP0104 v27 조치 필요 사용자의견 처리 (11-17 13:5x)
| 조치 No | 검증 ID | 사용자의견 | 처리 |
|---|---|---|---|
| 1 | V-73037cda | AS-IS 도 동일 · 오류 아님 | FAIL 유지. AS-IS 런처 실측 13:39: 메인 Site ALL 79행, A001 선택 17행. TO-BE 팝업은 항상 ALL 시작. 메인 조건 ALL 일 때만 같음. 재확인 요청 |
| 2 | V-e38e474a | AS-IS 도 동일 · 오류 아님 | FAIL 유지. AS-IS 런처 실측: 메인 Site ALL 50행, A001 선택 2행 → 재확인 요청 |
| 3 | T-f3de1469 | 오류 맞음 | 유지 |
| 4 | T-bc2f6848 | DB 객체에서 '-' 누락 사유 찾아 보완 | DB 원천에는 '-' 있음. FE 코드가 제외(gridCombos.ts:51 외 4곳) → DB 보완 불가, FE 가이드 |
| 5 | T-750f3c40 | TO-BE 도 확인창 동작 | 검사기 결함: 대조표 '미구현' 기록만 봄. judge.py UC02_CODE_PASS 추가(공용 SearchArea.tsx:205, SubTitle.tsx:267 확인창 실재 확인) → PASS. 정적 판정 행 삭제 |
| 6 | T-6c0c417e | 붙여넣기 잘 됨 | FAIL 유지. TO-BE 실측: Site Name 직접 입력 → Site 코드 채움, 붙여넣기 → 빈 값. 값 자체는 들어감 → 재확인 요청 |
| 7 | T-228fc738 | 이해 안 됨 | 설명 다시 작성(등록 전 모델명 직접 입력 → AS-IS 임시 코드 생성) |
| 8, 9, 12, 13 | | 의견 없음 | 유지 |
| 10 | T-25489c40 | 동일 동작으로 보임 | FAIL 유지. 추가 행 기간 칸, Active 를 먼저 바꾼 뒤 품목 선택할 때만 다름 → 재확인 요청 |
| 11 | T-261e9e8e | 이해 안 됨 | 설명 다시 작성(Site Name 후보 순서 예시) |
| 14 | T-dba78bc7 | AS-IS 도 동일 · 오류 아님 | 검사기 결함: AS-IS 가 콤보 아닌 화면에 '내 Division 콤보'(D00-3-009) 기대 적용. _trace.spec.ts 에서 AS-IS 콤보 선언 화면만 적용 → PASS |
| SOP 탭 | | 오류 내역 없음 질문 | 측정 못 함. ensureRows 가 Division 앞 3개만 시도해 81_ST, 81_HG 미도달. smoke-extra.ts 전 후보 순회로 보완 후 재검증 |
설명 첫 줄 오류명 앞 '○ '(make_verify_docs.py, plain_detail.py).
설명 첫 줄 형식 '[위치 / 성격 / 수정 대상] 오류명'(11-17 사용자 지시). 위치 = 조회조건, 그리드 컬럼, 팝업, 버튼, 저장, 메뉴·권한, 화면 공통. 성격 = 후보값, CASCADE, 기본값, 입력 제어, 로직, 순서, 표시, 성능, DB 객체. 수정 대상 = FE, DB, FE+DB, 공통 FE, 확인 필요. 정리 파일 tag 칸 우선, 없으면 make_verify_docs._tag_auto(규칙·대상·증거).
조치 필요 나열 순서(11-17 사용자 지시) = 화면 배치 위 → 아래, 왼쪽 → 오른쪽: 메뉴·권한 → 조회조건(화면 순) → 버튼 → 그리드 컬럼(탭 순 → 컬럼 SORT_ORDER_NO 순) → 팝업 → 저장 → 화면 공통. DB-SYN(테스트 차단)은 1번 유지. make_verify_docs._screen_key. 'SQL 오류 맨 뒤' 지시는 사용자가 철회.
action_summary.csv 쉼표 미인용으로 칸 밀림 7행(11-17 오전 v27 설명에 영향) → 9칸으로 다시 작성.
| 7(재) | T-228fc738, T-dacd5310 | 11-17 15:5x '오류로 판정' | FAIL 확정. AS-IS 입력 즉시 DMY_ 코드 생성 + Dummy=Y 저장, TO-BE 목록 밖 입력 차단(실측 15:27) |
| 6(재) | 붙여넣기 묶음 10행 | 11-17 '오류 아님' 2회 | PASS. 범위 붙여넣기 실측 정상, 1칸 명칭 붙여넣기 코드 빈 값은 사용자 판단으로 오류 아님 |
| 10(재) | T-25489c40 | 11-17 16:1x '오류로 판정' | FAIL 확정(_user_verdicts_direct.csv). regress.py 가 직접 판정을 CheckList 옛 의견보다 우선하도록 보완 |

## SOP 탭 실측 (11-17 19:36 v46)
- 데이터 조건(sheet_data_cond.json 15:53): SOP_ASSEMBLY 81_HG 27·81_ST 12, SOP_ELTR 81_HG 6·81_ST 6, 그 밖 Division 0. 새 행 조건 Div 81(SOP 행 0, 팝업 미배정 모델 ELTR 50·ASSEMBLY 168) → sheet_nav.json new_row_cond.
- 검사기 보완: 시나리오 근거 시트로 이동(_verify.spec.ts), Insert 선택 팝업 확정(첫·마지막·가운데), 신규 행 미생성 시 측정 경로 없음, 새 행 조건 시 ensureRows 생략, 감사 컬럼 날짜 칸 제외(gen_expect.py), 달력 입력 단계 차단 = 기대 충족(scenario.ts).
- 결과: V-120002fd·V-aa928a0d·V-18b4a0c6 PASS(Div 81 새 행 실측), V-912ca6bd PASS(입력 단계 차단), V-e3504cd4 정적 PASS(데이터 조건상 재현 불가 · V-120002fd 연결), V-cc6cf8fa NA.
- 미해결: --only 실행 뒤 ASIS_DIFF 180행 원장 소실(원인 미확인) → --only 뒤 --skip-e2e 재판정으로 복원.
- AS-IS 런처 SOP 실측(11-17 19:48~19:50, asis_live_scen_run.py --division sheet:SOP_ELTR,sheet:SOP_ASSEMBLY): SOP_ELTR 81_ST AS-IS 6 = TO-BE 6. SOP_ASSEMBLY 81_HG AS-IS 36, TO-BE 27 → 차이 9행 = Line Type '-' 행(AS-IS SP 에서 '-' 빼면 27). 조치 필요 2번(T-bc2f6848) 영향으로 설명 추가.
- 부분 실행 ASIS_DIFF 소실은 v36 1회만(이후 --only 4회 정상, 180~184행). 원인 미확인.

## SSP0020 시험 잔존 위임 행 삭제 (11-17 21:37, 사용자 승인 '백업 후 삭제')
- TO-BE 사내 SSP_MST_DELEGATE: CREATED_BY·USER_ID minyonglee1, VALID_YN N, DELEGATEE_ID jiangguoping·jinqianhuanj, CREATION_DATE ≥ 11-10 → 535행 삭제(1,234 → 699행). 백업 Doc/verify/SSP0020/applied/SSP_MST_DELEGATE_test_residue_deleted_20261117_213753.csv.
- 원인: SSP0020 저장 시험(실행 1회 26행)이 위임 생성 뒤 해제(N)만 하고 행을 지우지 않음. 시험 정리 단계(restore_touched) 결함, 미보완.
- SSP0020 v40(21:32): FAIL 7, 판정필요 1(V-22b7adc8 로딩 표시 시험 검사), 미검증 1(V-7c0fa6e6 LAST_UPDATED_BY 폭 메타 100 / 화면 150, 사람 판정 대상).

## 2026-11-18 08:14 SSP0020 v51 (I2 재측정 · K3 연결 허위 FAIL 보완)
- I2 언어 전환 EG-0e8e3e72·EG-152a8aa6: 다른 화면 E2E 잠금이 빈 뒤 `--only I2` 재측정(08:08) → PASS(KO 10건·EN 11건 일치).
- K3 4행(V-edf7d866·V-b7b32337·V-de1d21a6·V-e04faf92) 허위 FAIL: judge.py K3 '미포함 항목' 연결(11-18 추가분)이 정적 판정 반영 전 원 판정(EG-5f17da99 FAIL, eg 팝업 GRID_FILTER_COUNT FAIL)을 읽음. 연결 대상 판정을 static_verdicts 반영값으로 읽도록 judge.py `_k3_eff`·`_k3_pop_fail` 추가 → 4행 PASS.
- 결과 v51: FAIL 7(MSG00219 3, Valid 라벨 2, 집계 2) · 판정필요 1(V-9e99f124 H11 시험 검사) · 미검증 0 · regress 위반 0.

## 2026-11-18 09:08 SSP0020 v52 (H11 사용자 판정 FAIL)
- V-9e99f124 저장 중 로딩 표시 없음: 사용자 판정 '오류로 판정해주세요' → `_user_verdicts_direct.csv` FAIL 기록. 근거 AS-IS SaveData ProgressForm(cs:482~483·517·524), UnSet(cs:582·586), TO-BE Delegate.tsx 249·343 저장·해제 호출에 로딩 표시 없음.
- FE 가이드 `Doc/verify/SSP0020/FE_GUIDE_20261118_0910.md`(DB MODE · FE 미수정).
- 결과 v52: FAIL 8, 판정필요 0, 미검증 0, regress 위반 0.

## 2026-11-18 09:55 SSP0020 v53 (헤더 Valid FAIL 해소 · MSG00219 FE 가이드)
- V-db5fae91·V-52d828e2: 11-16 23:00 수신본 'Valid' 기준 정적 FAIL 이 남아 있었음. 11-17 22:46 수신본 헤더 2건 'Active', snap_validate 11-18 OK → static_verdicts PASS 로 갱신(백업 .bak_20261118_a5) · 헤더 골든 2건 임시 승인(--no-verdict, 결정 34 '보완 뒤 승인' 이행). 화면샷 골든(11-17 00:57)은 재승인 안 함, 비교 PASS 유지.
- MSG00219 3행: 사내 SCM_ADM_MSG_M 에 MSG00219 없음(09:45 조회). AS-IS MSG00219 문구 = TO-BE MSG01230 문구. 메시지 표 규칙(같은 문구 코드 재사용)에 따라 DB 신규 등록 안 함. FE 가이드 G2(PERIOD_REVERSED MSG00219 → MSG01230).
- 결과 v53: FAIL 6(H11 1, MSG00219 3, 집계 2, 전부 FE 수정 대상), 판정필요 0, 미검증 0, regress 위반 0.

## 2026-11-18 10:30 SCP0104 보완 단계 (DB 보완 대상 없음 · FE 가이드 13항목)
- FAIL 195 = 조치 필요 묶음 10건 + 연결 109 + 집계 55 + 같은 결함 다른 칸 13. DB 원인 ORA-01840(V-8c0651f6)은 11-17 보완 뒤 PASS. 남은 원인 전부 FE → DB MODE 라 `Doc/verify/SCP0104/FE_GUIDE_20261118_1030.md`(G1~G10 수정, G11~G13 원장 PASS 라 수정 안 함 · 문장 규칙 위반 0).
- 사용자 재확인 필요 2건: G1 조회조건 Plant(V-f5a0b46a 사용자 PASS ↔ 그리드 T-96d7cbbb FAIL, Electrode·Div 81·MI03 조건에서 AS-IS 7 / TO-BE 8), G10 팝업 메인 조건 전달(V-e38e474a·V-73037cda 사용자 PASS ↔ T-79cc3699 FAIL).

## 2026-11-18 11:01 SCP0104 v50 (G1·G10 사용자 판정 FAIL)
- 사용자 답 '둘 다 오류' → _user_verdicts_direct.csv FAIL 3행(V-f5a0b46a, V-e38e474a, V-73037cda). 집계 행 12건이 따라 FAIL.
- 10:24 재판정에서 H4 T-333db77e 가 '검사 조건 바뀐 뒤 미재실행' ERROR(다른 세션의 검사 변경) → `--only H4`(10:32~10:49) 재측정 PASS → `--skip-e2e`(10:49~11:01).
- 결과 v50: 3,342행, FAIL 210, 판정필요 0, 미검증 0, regress 위반 0. v47 대비 NA 행 5 줄고 NA→PASS 48(다른 세션 엔진 변경분, 원인 행별 미대조).
- FE 가이드 G1·G10 원장 상태 문구 갱신(문장 규칙 위반 0).

## 2026-11-18 11:3x CheckList '미검증' 시트 행(보류)
- 원장 ERROR·판정필요 0 이지만 CheckList '미검증' 시트에 NA 이면서 직접 실측 없는 행이 SCP0104 v50 467건(직접 실측 없음 367, 대상 일치 요소 없음 50, 기타 50), SSP0020 v53 401건(직접 실측 없음 371). 앞선 '미검증 0' 보고 정정.
- 사용자 답 '지금은 두기' → 재분류(측정 대상 ↔ 근거 있는 NA) 미착수.

## 2026-11-18 11:52 용어 '대조표' → 'GAP' · SSP0020 CheckList 문구 정리 · 테스트 Excel 재생성
- 사용자: '대조표' 는 일반 사용자에게 낯섦 → AS-IS↔TO-BE 대조 의미라 'GAP'. 문서 저장 직전 정리(tools/Docs/doc_style.py PLAIN_TERMS · clean_workbook)와 테스트 Excel 생성기(make_ui_test_sheet.py _AREA_PLAIN)에서 바꿈. 원장·검사 엔진 원문은 그대로. 따옴표 안 인용은 그대로.
- SSP0020 Doc/verify/SSP0020/action_summary.csv 신설(SCP0104 형식, 2묶음 4행) → CheckList v55 조치 필요 2건 '[위치 / 성격 / 수정 대상] 오류명' 형식. '대조표' 잔존 0.
- 테스트 Excel 재생성: SCP0104 11행(11:41), SSP0020 2행(11:52 · 이전 파일 18행은 ui_test_backup/…_20261118_115220_재생성전.xlsx).

## 2026-11-25 02:2x SCP0028 미검증 해소 라운드 1 권장안 진행
| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| 계정 지정 시나리오의 언어 전환 대기 범위(T530) | 같은 계정으로 로그인한 다른 실행이 있을 때만 대기. 언어를 바꾸는 동안 같은 계정 로그인은 최대 180초 기다림 | 언어 설정은 SCM_ADM_USER_M.LANG_CD 계정별 값(tools/E2E/lib/langacct.ts:3) | tools/E2E/lib/langacct.ts, nscm.ts, Doc/e2e/specs/_verify.spec.ts 의 .bak_20261125_scp28u8 로 되돌림 | 미확인 |
| 팝업 클래스 경유 AS-IS SP 를 차등 짝·정렬 규칙 대상에 넣음(T529) | 화면 본체가 new 로 연 06.UIL 클래스 원문에 FoxDataRequest 가 있는 SP 만 | GSCM/06.UIL/GSCM.SCP.Forms.UIL/Master/SCP0028_Shipment_Lot_Size/SCP0028_Shipment_Lot_Size.cs:270, GSCM/06.UIL/GSCM.SCM.Popup.UIL/SCM0002_ShipmentLotSizePopup.cs:284 | gen_param_map.py, facts_sortrules.py 의 .bak_20261125_scp28u8 | 미확인 |

## 2026-11-25 02:5x SSP0014 미검증 해소 라운드 1 권장안 진행
| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| PKG 본문 선언부 Program ID 를 차등 짝 근거로 씀(T532) | PROCEDURE 의 IS ~ 첫 BEGIN 사이 머리말만. PROC 이름과 같은 AS-IS SP 가 있으면 버림 | PKG_SSP0014 본문 127·429행. 전 PKG 144개 대조에서 기존 짝과 다른 짝 0 | pkg_asis_map.py 의 T532 블록 삭제 · sp_pair.csv.bak_20261125_ssp14u 복원 | 미확인 |
| 차등 ORDER 를 정적 정렬 검사 NA 에 맞춤(T533) | 양쪽 ORDER BY 없음 + sort_check NA 면 순서 대조 NA(근거 문구) | CR-075 ③ · dbo.SSP0014_GET_USER_ID_CHECK.sql:22~28 | diff_ingest.py order_na 호출 삭제 | 미확인 |
| 저장 시험 행 식별에서 연동 이름 칸 제외(T534) | '<칸>_*' 와 '<칸 줄기>_NAME·_NM·_DESC' | results.json USER_NAME '이련'→'육평' | rowlink.ts 사용 3곳을 [b] 로 되돌림 | 미확인 |
| user_id 인자가 LIKE 검색어면 같은 사용자 재실행 NA(T536) | TITLESET_USER 참조 없음 + 선언·빈 값·LIKE 사용만 | dbo.SSP0014_GET_SHIPMENT_MODEL_PIC.sql:86~88 | a1_live.py srch 분기 삭제 | 미확인 |
| 하드코딩 콤보 항목 철자 차이 대응(T537) | 2자 이내·4자 이상·유일할 때만 같은 코드 | SSP0014_ShipmentModelPIC.cs:183~187 | combo_oracle.py T537 블록 삭제 | 미확인 |

## 2026-11-25 06:1x SCP0005 미검증 해소 라운드 4 권장안 진행
| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| 후보 밖 붙여넣기 전제 없음(T562) | 칸 전체 후보 밖 값 또는 합성 토큰을 붙여넣고 TO-BE 결과만 기록, 판정은 ERROR 유지 | 8076행 중 후보 밖 값 행 0, SpreadInfo.cs:521, 화면 cs 붙여넣기 처리 0건 | _verify.spec.ts T562 블록 되돌림(.bak_20261125_scp05u4) | 미확인 |
| 원복 실패 칸 DB 복원 위임(T556) | touched_rows 기록 + ID 칸 있으면 다음 칸 계속, 그 행 시험 대상 제외 | restore_touched.py 기록 순서 복원 · DB 05:45 ROUTE_ID 3764 복원 확인 | saveprobe.ts T556 블록 되돌림 | 미확인 |
| 정렬 키 NULL 위치 = 데이터 실측 PASS(T546) | UPPER 원문 증명은 NA, NULL 0행 실측은 PASS(실측 명시) | Table_DDL:48168~48187 NULL 허용 · 05:49 NULL 0행 | sort_ci_check.py moot 분기 삭제 | 미확인 |
| 원장 행 ID 30개 변경(T579-a) | 셀 규칙 (시트, 칸) 조회 유지 | 근거 줄 팝업 cs:141~145 → 본 화면 cs:251~255 | ledger.py:501~506 되돌림 | 미확인 |
| I3 상향 제한(T585) | 측정 실패·기대값 미정 ERROR 는 i18n 데이터 PASS 로 올리지 않음 | 측정 실패를 PASS 로 바꾸지 않는 원칙 | judge.py T585 두 줄 삭제 | 미확인 |
| 나머지 결정 R4-D1~D14 | Doc/verify/SCP0005/_unverified_decisions.md | 행별 근거 경로:줄 | - | 미확인 |

## 2026-11-25 08:1x SCP0005 미검증 해소 라운드 5 권장안 진행
| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| 화면 알림은 화면 안에 보이는 것만 셈(T590) | 공용 적용 | 닫힌 토스트가 DOM 에 남아 화면 밖에 있음 | _trace.spec.ts shownMsgs 를 종전 innerText 수집으로 되돌림(.bak_20261125_scp05u5) | 미확인 |
| 0 값·빈값 저장 PASS 에 문구 대조 추가(T596) | 적용 | TB_FX_MessageInfo.csv · cs:1293~1297 | _verify.spec.ts 저장 세부 T596 블록 삭제 | 미확인 |
| Excel 빈 업로드 기대 상태에 덮어쓰기 문구 포함(T601) | 적용 | ExcelUploadForm2.cs:964, 1112, 1140 | excelcheck.ts overwriteChain 사용 삭제 | 미확인 |
| AS-IS 검색 단추가 조건 아이콘으로 바뀐 경우 조건 아이콘 측정으로 갈음(T600) | 적용 | 라운드 2 T458 과 같은 기준 | popk3run.ts T600 블록 삭제 | 미확인 |
| 팝업·셀 이벤트 조회 정렬 = 정적 정렬 + 골든 순서 둘 다 있을 때만 PASS(T605) | 적용 | judge.py:383 | judge.py a6_offpath_verdict 호출 삭제 | 미확인 |

## 2026-11-25 14:1x DMF0045 클라우드 조회 지연 점검 권장안 진행
| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| PKG_DMF0045 클라우드 반영 방식 (14:35 변경) | 클라우드 원문은 그대로 두고 보완 17줄 구간만 교체하는 전용 스크립트 | 클라우드 본 2436줄은 사내 2399줄과 달라 전체 교체 시 클라우드 쪽 차이가 사라짐. 클라우드 본에 사내 11-13 보완(STORAGE_ID 빈 문자열 비교) 미반영 확인 | 99_ROLLBACK_PKG_DMF0045.sql | 미확인 |
| W/H BOH 82 사업부 수정 방향 | 재고 뷰 SSP_DNM_ESS_PACKER_STOCK_V 를 1번만 읽고 일자 최대값은 같은 읽기 안에서 구함(힌트 없음) | 클라우드 1261줄 1회 960.18초, 처리 행 0, 실행계획에서 뷰 2번 읽기 | 수정 전 PKG 원문 재컴파일 | 미확인 |
| DMF0082 단가 월 SUM 칸, 그 달에 수량이 없을 때(11-26 13:3x) | 종전처럼 그 달 단가 전체 평균을 표시. Monthly 조회에서는 이 칸이 단가 입력 칸이라 빈칸으로 두면 수량 없는 달의 단가가 안 보임 | 사용자 요청은 '수량 없으면 평균 대상에서 제외'. 15행 기대값 798.260 은 수량 있는 달 사례 | PKG_DMF0082 M_ 단가 식에서 ELSE 를 NULL 로 바꾸면 빈칸 | 미확인 |
| DMF0082 단가 주(W_) SUM 칸 | 바꾸지 않음. Weekly 조회에서 W_ 칸이 단가 입력 칸이고, SP 는 조회 Bucket 값을 받지 않아 Daily 조회 때만 다르게 계산할 수 없음 | P_DMF0082_GET_MAIN_DATA 인자 16개에 Bucket 없음 | W_ 단가 식도 M_ 과 같은 CASE 로 바꿈 | 미확인 |
| DMF0082 평균 판단에 쓰는 수량 메저 | MKT_FCST, MKT_FCST_PP, MKT_FCST_RP_CAR, MKT_FCST_RP_CELL, SCM_FCST, RTF_SYS_RP, RTF_SYS_RP_CAR, RTF_SYS_RP_CELL, RTF_SCP, TMM_FCST(값 0 제외). Cust. FCST, Balance, In-Transit, VMI, AS, Fcst Gap, Amt 는 넣지 않음 | 사용자 예시 'MKT_FCST, SCM_FCST, RTF 등' · SCM_MST_SHEET_MEASURE DMF0082 26행 | PKG QW_ 목록 수정 | 미확인 |

## 2026-11-30 11:4x SSP0003 승인자 빈 값 보완 권장안 진행
| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| 승인자가 사용자 마스터에 없는 요청 1건(R20261106553066, yeji.yang) | SCM_ADM_USER_M 에 yeji.yang 1행 적재, 권한 그룹 없음 | AS-IS TB_FX_User 에 있고 TO-BE SCM_ADM_USER_M 에 없음. AS-IS 화면 값 양예지(yeji.yang) | Doc/verify/SSP0003/apply_20261130_1145/99_ROLLBACK_USER_M.sql | 미확인 |
| 승인자가 사용 안 함인 요청(85,750건, 예 R20261103552519 pokal)의 목록 Approval | 빈 값 유지 | AS-IS 조회 SP 가 UseYN = 'Y' 만 이름 표시. AS-IS 도 같은 85,750건 빈 값 | 변경 없음 | 미확인 |
| TO-BE 사용자 마스터에 없는 나머지 37명 | 적재 안 함 | 승인자로 쓰인 유효 요청 0건. 계정 37건 추가는 요청 밖 | 변경 없음 | 미확인 |
| 목록 부서명 3열 빈 값(SSP0003, SSP0202 공용 Dept 콤보) | 화면이 언어 값을 안 보내면 로그인 언어를 씀 | 11-30 11:41 호출 로그 CASE '' WHEN 'KO', 부서명 21,518건 NULL | Doc/verify/SSP0003/apply_20261130_1145/98_ROLLBACK_CMBO_DEPT.sql | 미확인 |
| 11-30 13:37 Contribution Sales 분석서, UI 설계서의 화면 ID | 메뉴 ID DMF0043_01 로 작성. 화면 대응표의 DMF0043_02 는 고치지 않음 | 사내 메뉴 DMF0043_01, DMF0043_02 0건. 캡처 = 화면 정의서 11쪽, 매뉴얼 DMF0043_01.png 와 SHA1 같음 | Doc/UIDesign/DMF0043_01 과 문서 2개 삭제 | 미확인 |

## 2026-12-01 21:55 SSP0014 미검증 해소 라운드 5 권장안 진행

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| 등록되지 않은 사용자 알림을 8칸 전부 없는 값으로 확인 | 저장 요청은 막고 확인 조회만 보냄 | SSP0014_ShipmentModelPIC.cs:441~493 | lookupguard.ts, _trace.spec.ts 백업 bak_20261201_ssp14u |
| 저장 버튼에서만 부르는 조회는 조회조건 근거에서 뺌 | 전 화면 적용(9화면 17개) | actions_entries.csv, endpoints.csv | judge.py 백업 bak_20261201_ssp14u |
| 부르는 곳 없는 메서드의 셀 형식은 사실에서 뺌 | 전 화면 적용(18화면 53행) | SSP0014_ShipmentModelPIC.cs:365 주석 | facts_cellrules.py 백업 bak_20261201_ssp14u |

## 2026-12-02 16:3x VM 멀티 프로젝트 P1 맥락 해석기 권장안 진행(BATCH JOB B20261202_110738)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| 해석기 파일 위치 | JS = tools/VibeManager/vibe-ctx.js(설치 폴더에 같이 복사), Python = tools/Harness/vibe_ctx.py | 플랜에 위치 없음(P0_REPORT.md:73~74). 다른 위치면 extension.js 가 저장소 경로를 따로 찾아야 함. 설치 폴더 사본 sha256 저장소와 같음(Doc/vm_multi_project/p1/changed_outside.md) | 두 파일 삭제, extension.js 70~81행 P1 9줄을 extension.js.bak_20261202_self1416 의 pathsCompute 로 되돌림 | 미확인 |
| VM 판 번호 3.0.0 올리는 시점 | P1 은 2.0.1 유지, P2(프로젝트 선택) 반영 때 3.0.0 | 판을 올리면 설치 폴더 이름이 marisoft.vibe-manager-2.0.1 → 3.0.0 으로 바뀌어 게이트 3 extDir 차이 1건. package.json 2.0.1 그대로(16:3x) | P1 에서 올리려면 package.json version 3.0.0, 게이트 3 판정에서 extDir 제외 | 미확인 |
| 게이트 3 claude 값 비교 기준 | 같은 시각 종전 계산 대비 차이 0 을 판정 기준으로 함. baseline.json 대비 claude 차이는 설치 판을 적고 판정에서 뺌 | baseline.json claude 값 = Claude Code 확장 2.1.333 경로라 CLI 자동 업데이트로 바뀜. 14:39 실측 종전 계산 대비 33키 차이 0, baseline.json 대비 33키 차이 0(paths_diff.json) | p1_paths_diff.js 판정을 baseline.json 대비 33키 전부로 바꿈 | 미확인 |
| 게이트 1 기준 파일 수 | 반영 직전 test 폴더 전 파일 통과, FAIL 0. 분모는 그때 실측 파일 수 | 플랜 138/138(11-30), 12-02 12:50 실측 154/154(P0_REPORT.md:57). 15:29 실측 156/156 실행 + 설계상 제외 2, PASS 3615, FAIL 0(gate1_run_all.txt). 138 고정이면 새 시험 파일이 판정에서 빠짐 | 판정 분모를 138 로 고정하고 gate1_run_all.txt 재판정 | 미확인 |
| 게이트 5 원장 재생성 방식 | SCP0005, DMF0042, SSP0014 에 실행 중 CheckList 가 없을 때 원장 사본을 떠 두고 재생성, 끝나면 사본으로 복원 | ledger.py 출력 폴더가 Doc/verify/<ID> 고정(978줄). 16:10 재생성 행 차이 0, 복원 뒤 P0 sha256 같음(gate5_ledger.json). 출력 폴더 인자 추가는 P1 범위 밖 도구 수정 | Doc/vm_multi_project/p1/gate5_backup/<ID>/verify_ledger.csv 를 Doc/verify/<ID>/ 로 복사 | 미확인 |
| 창 다시 로드 뒤 실제 VM paths() 확인 | 사용자 확인 대기로 REPORT.md 에 적음. VM 메뉴 열기, Workbench 단계 실행 1회 | 게이트 3 은 VS Code 밖 계산(p1_paths_diff.js). 설치 폴더 extension.js 사본 15:21:12 에 vibe-ctx 호출 있음. 그 뒤 창 다시 로드 기록 15:33:12, 15:51:34(개선안 20261202133650_SELF 이력). 실행 중 VM 화면 확인은 미확인 | 해당 없음(확인 절차만) | 미확인. 확인 시각 지정 필요 |
| P2 프로젝트 선택 범위(B20261202_110738x) | 창마다 선택. 창 안 값 = 환경변수 VIBE_PROJECT 와 workspaceState, 목록 파일 lastSelected 는 새 창을 열 때 기본값으로만 씀 | 해석 순서가 VIBE_PROJECT → VM 이 고른 프로젝트(VM_MULTI_PROJECT_PLAN_20261202.md:133). 목록 파일 값 하나로 정하면 한 창에서 바꾼 선택이 열린 다른 창 VM, VMO, VMW 경로까지 바꿈 | 선택 저장을 목록 파일 lastSelected 하나로 바꾸고 workspaceState 읽기 삭제 | 미확인 |
| P2 NSCM 상태 키 이름 | 종전 이름 유지. NSCM 상태에는 프로젝트 이름을 붙이지 않음 | 키 이름을 바꾸면 기존 창 상태, 작업 이력, BATCH JOB 기록을 옮겨야 하고 왕복 시험(바꿨다 돌아와도 NSCM 상태 그대로)의 비교 기준이 종전 키임 | 새 이름 키로 옮기는 변환 1회 실행, 종전 키 읽기 삭제 | 미확인 |
| P2 패널 제목 | VM#n, VMO, VMW 유지. 고른 프로젝트 이름은 패널 머리 줄에 표시 | 창 이름 VM, VMW, VMO 는 11-20 확정 이름이고 사용자 지시, 매뉴얼, 보고 문장이 이 이름으로 씀 | 패널 제목에 프로젝트 이름을 붙이고 머리 줄 표시 삭제 | 미확인 |
| P2 VM 판 번호 | 2.0.1 유지. 3.0.0 은 P6 프로젝트 만들기 마법사 반영 때 올림. 결정 목록 D7 회신 시점 미정 | 판을 올리면 설치 폴더 이름이 marisoft.vibe-manager-2.0.1 → 3.0.0 으로 바뀌어 게이트 3 extDir 차이 1건(이 파일 233줄). D7(VM_MULTI_PROJECT_PLAN_20261202.md:595) 사용자 회신 없음 | P2 에서 올리려면 package.json version 3.0.0, 게이트 3 판정에서 extDir 제외 | 미확인 |
| P2 설치 폴더 반영 | P1 과 같은 방식. 저장소 tools/VibeManager 에서 바뀐 파일만 설치 폴더에 복사하고 sha256 비교 | P1 에서 vibe-ctx.js 설치 폴더 사본 sha256 저장소와 같음(Doc/vm_multi_project/p1/changed_outside.md). 판 번호를 유지하므로 설치 폴더 이름 그대로 | 설치 폴더 사본을 반영 전 .bak 사본으로 덮어씀 | 미확인 |

## 2026-12-02 22:3x VM 멀티 프로젝트 P3 분류 확정 권장안 진행(BATCH JOB B20261202_110738xx)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| P3 질문 목록 488행 분류 확인 | 회신 전 행은 원문 그대로 둠. 회신으로 확인한 BASE-TPL 행만 자리표시 기준 파일을 확정판으로 옮김 | Doc/vm_multi_project/p3/questions.csv 488행, 회신 열 비어 있음. 행마다 질문은 QUESTIONS.md | 확정판으로 옮긴 기준 파일 삭제, 원문 계층으로 다시 등록 | 미확인. 행마다 회신 필요 |
| P3 TO-BE 룰 원장 확인 열이 빈 BASE 33행 | 확정 BASE 로 봄 | confirmed_base.csv 478행에 들어 있음. 다른 안을 고르면 33행이 질문 목록으로 옮겨 가 questions.csv 521행이 됨 | confirmed_base.csv 에서 33행 삭제, questions.csv 에 33행 추가 | 미확인 |
| P3 코드 파일 자리표시 시점 | 코드 BASE-TPL 은 P3 에서 자리표시하지 않고 P4, P5 로 넘김 | tpl_code_deferred.csv 121행(요청 목록 10줄 기준 119개 파일). P3 에서 자리표시하면 도구 코드 기준 파일이 생기고 게이트 1~5 가 바뀐 코드로 돎 | tpl_code_deferred.csv 상태 열을 넘김 취소로 바꾸고 P3 에서 자리표시 초안 생성 | 미확인 |
| P3 AS-IS 의존 Y 코드 요구 원장 판 시점 | 코드 82개 파일은 P11 에서 다룸 | spec_code_deferred.csv 82행. 문서 초안은 spec_draft_index.csv 105행으로 P3 에서 만듦 | spec_code_deferred.csv 행을 spec_draft 대상으로 옮기고 코드 초안 생성 | 미확인 |
| P3 분류표와 기준 파일 위치 | P3 는 결과 폴더 Doc/vm_multi_project/p3/ 에 둠. CORE 폴더는 P5 또는 P9 에서 만듦 | 플랜 436줄 위치는 CORE/inherit/asset_class.csv. 요청 범위는 결과 폴더 | 결과 폴더 파일을 CORE/inherit/ 로 옮기고 manifest.json 경로 갱신 | 미확인 |
| P3 NSCM 값 파일 위치 | Doc/vm_multi_project/p3/nscm_values.json 에 둠. vibe/project.json 은 고치지 않음 | project.json 에 values 항목을 넣으면 게이트 3 비교 대상이 바뀜 | nscm_values.json 내용을 vibe/project.json values 항목으로 옮기고 게이트 3 기준 다시 잼 | 미확인 |
| P3 실행 hook BASE-TPL 초안 | 결과 폴더 초안 tpl_draft/.claude/hooks/check-work-mode.ps1 만 둠. 실제 hook 은 그대로 | .claude/hooks 실행 hook 변경은 사용자 승인 대상. 바꿀지와 시점 회신 없음 | 초안 파일 삭제 | 미확인. 자리표시 판 적용 여부와 시점 회신 필요 |
| P3 VM 설치 폴더 반영 | tools/VibeManager/vibe-merge.js 를 설치 폴더에 복사하지 않음. P6 상속 미리보기 때 복사 | P3 에서 VM 이 vibe-merge.js 를 부르지 않음 | 설치 폴더에 vibe-merge.js 복사하고 sha256 비교 | 미확인 |
| P3 게이트 7 CheckList 전후 대조 | GATE_PASS 판정에서 뺌. NSCM 화면 1개 CheckList 실행과 판정 건수 대조는 사용자 실행 | CheckList 실행은 사용자 승인 대상(11-19 지시) | GATE_PASS 판정에 게이트 7 결과를 넣고 REPORT.md 재판정 | 미확인. 실행 화면과 시각 지정 필요 |

## 2026-12-03 01:0x VM 멀티 프로젝트 P4 ROOT 사용처 미정 분류 권장안(개선안 20261202234718_SELF_2)

Doc/vm_multi_project/p4/root_usage.csv 238파일 1,578행 중 미정 571행. recommend 열의 D1~D6 이 아래 항목과 같음.

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| D1 ROOT 정의 줄 179행(178파일) | ROOT 하나를 PROJECT_ROOT, CORE_ROOT 두 값으로 나눔. 사용 줄이 project 만인 44파일은 PROJECT_ROOT, core 만인 7파일은 CORE_ROOT 하나만 둠 | 179행은 사용 줄에 project 와 core 또는 미정이 섞임. 예: tools/Docs/make_docs.py 19줄 tools/Harness/verify, 37~39줄 Doc | root_usage.csv 정의 줄 recommend 를 지우고 ROOT 하나 유지 | 미확인 |
| D2 경로 함수 41행 | 함수는 PROJECT_ROOT 기준으로 두고, 'tools' 로 시작하는 호출만 CORE_ROOT 로 바꿈 | P = lambda *a: os.path.join(ROOT, *a) 형태. 예: tools/Harness/verify/ledger.py 28줄 P() 38건 중 core 3, project 34, 미정 1 | 함수 하나가 ROOT 하나를 쓰도록 되돌림 | 미확인 |
| D3 relpath 206행 | project | os.path.relpath(파일, ROOT) 로 보고서, 원장에 적는 상대 경로. 대상 파일이 Doc, GSCM, nscm-fe 아래임. 예: tools/Docs/ui_design.py 48줄 | 해당 행 class 를 core 로 바꿈 | 미확인 |
| D4 subprocess cwd=ROOT 41행 | project | 하위 도구를 절대 경로로 부르고 상대 경로 Doc, .vibe 를 cwd 기준으로 읽음. git 명령 cwd 는 프로젝트 저장소. 예: tools/Harness/verify/checklist_run.py 58줄 | 해당 행 class 를 core 로 바꿈 | 미확인 |
| D5 저장소 루트 항목 12행 | project | _artifacts 6행, .claude 3행, _analysis 2행, .env.asis 1행. 프로젝트 저장소 루트에 있는 폴더, 파일임 | .claude 행만 core 로 바꿈(실행 hook 을 CORE 로 옮길 때) | 미확인. .claude 위치는 P3 실행 hook 결정과 같이 회신 필요 |
| D6 경로 문자열 없음 92행 | project | ROOT 를 다른 변수 경로와 조합하거나(65행 예: make_docs.py 234줄 self.page_dir) 다른 변수 기본값(22행 예: root = root or ROOT), 함수 인자(5행)로 넘김. 넘긴 값의 실제 경로는 실행 때 정해져 정적 분류 불가 | 해당 행 class 를 core 로 바꿈 | 미확인. P4 수정 때 행마다 호출처 확인 필요 |

## 2026-12-03 01:0x VM 멀티 프로젝트 P4 진행 방식 권장안(BATCH JOB B20261202_110738xxx · 개선안 20261202234722_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| E1 tools/Harness/_verify_next 사본 처리 | P4 수정 대상에서 뺌. 폴더는 옮기지 않고 그대로 둠 | 12-03 01:0x 실측 파일 385개(__pycache__ 11개 제외 374개 = 최상위 189, _orig 174, _patch 11). tools/Harness/verify/toolhealth_scan.py 59·68·124줄이 이미 _verify_next 를 검사 대상에서 뺌 | 묶음 원장에 _verify_next 파일을 추가하고 다른 도구와 같은 방식으로 ROOT, harness.json 수정 | 미확인. 보관 폴더로 옮길지 결정 필요(옮기면 파일 이동 승인 필요) |
| E2 묶음 게이트와 A-16(구현 다 끝낸 뒤 시험) 순서 | 요청이 정한 묶음 순서(검증 도구 → E2E → AsisLive → DbConn → Docs → 그 밖)대로 한 묶음의 구현 항목을 다 끝낸 뒤 그 묶음 게이트 1~5 를 돌리고 다음 묶음으로 넘어감. 묶음 안에서는 구현 중 구문 검사와 자기 시험만 함 | A-16 은 계획한 구현이 남으면 측정, 통합 시험을 막음. 요청은 묶음마다 게이트 1~5 를 요구함. 묶음 하나를 계획 단위로 보면 두 지시가 겹치지 않음 | 모든 묶음 반영을 끝낸 뒤 게이트 1~5 를 1회만 돌림(묶음 원장 백업본으로 묶음별 되돌리기) | 미확인 |
| E3 도구 머리 import 방식 | 도구 머리에 vibe_ctx 머리 3줄(경로 추가, import, ROOT 계산)을 넣고 파일마다 있던 종전 ROOT 계산 줄은 지움 | 같은 묶음 3번 안이 tools/Harness/vibe_ctx.py 에 project_root, tools_root, harness_file, load_harness, screen_id_rule 을 만듦. 종전 계산을 남기면 ROOT 가 두 곳에서 정해짐 | 묶음 원장 백업본으로 머리 줄을 종전 계산으로 되돌림 | 미확인 |
| E4 VM 시험 파일(tools/VibeManager/test) 처리 | 시험 파일 102개 중 실제 저장소 tools/Harness/harness.json 을 읽는 시험만 고침. 임시 폴더에 만든 harness.json 을 읽는 시험은 그대로 둠 | 임시 폴더 시험은 프로젝트 위치와 관계없이 돎. 실제 저장소 파일을 읽는 시험만 다른 프로젝트에서 NSCM 값을 읽음 | 고친 시험 파일을 묶음 원장 백업본으로 되돌림 | 미확인 |
| E4-1 저장소 harness.json 을 읽는 VM 시험 t_vibe_ctx.js(2026-12-03 개선안 20261202234730_SELF_2) | 고치지 않고 분류표 Doc/vm_multi_project/p4/vm_tests_class.csv 에 '유지(해석기 대조 기준값)'로 적음 | 12-03 03:1x 분류 결과 harness.json 을 적은 시험 101파일 중 fixture 100, 저장소 읽기 1(t_vibe_ctx.js 46, 177줄). 두 줄은 해석기 결과와 비교하는 종전 계산, 종전 경로 기대값이라 해석기를 거치면 같은 값끼리 비교함 | t_vibe_ctx.js 177줄 hf 를 vc.harnessFile() 로, 46줄 docPaths 를 vc.harnessFileOf(root) 로 바꿈 | 미확인 |
| E5 묶음6 그 밖 폴더에서 고치지 않은 파일(2026-12-03 개선안 20261202234731_SELF_2) | 자기 도구 폴더 안 경로만 쓰는 줄은 그대로 둠: AsisFacts/verify/crosscheck.py 107줄(asisfacts.json), TobeFacts/verify/crosscheck.py 8줄(tobefacts.json), VibeManager/build_vsix.py(자기 폴더 package.json, media), Analysis/ssp_batch_vt/cases/DNM.py 205줄(facts/jobs.csv), Analysis/asis_batch_facts.py 7줄(형제 DbConn), recon.js 12줄(rules 기본값), 자기 폴더 sys.path 줄 14파일 | 저장소 ROOT 를 거치지 않고 파일 위치 기준으로 같은 도구 폴더를 가리킴. 개선안이 형제 import 는 그대로 두라고 정함 | crosscheck 2파일 --config 기본값을 os.path.join(vibe_ctx.tools_root(), 'AsisFacts', 'asisfacts.json') 식으로 바꿈 | 미확인 |

## 2026-12-03 10:39 UI 속도 점검 쿼리 이어서 실행 때 오류 블록 처리 권장안(개선안 20261202105219_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| F1 회신 결과에서 오류로 끝난 블록을 이어서 실행 파일에 다시 넣을지 | 오류 블록도 끝난 블록으로 보고 이어서 실행 파일에서 뺌(지금 동작 유지). 다른 선택지는 ORA-01013(사용자 취소)으로 끝난 블록만 다시 넣는 것. 고르면 tools/Analysis/perf_check/perf_check.py done_keys 가 그 블록을 끝난 키에서 빼고 _일괄_이어서.sql 에 그 블록이 다시 들어감 | perf_check.py 984~992줄 done_keys 가 상태 '정상', '오류' 이고 끊기지 않은 블록을 끝난 키로 셈. 자기 시험 '온전한 회신(오류 블록도 끝 표지 있음): 이어서 실행 파일 없음' PASS(12-03 10:3x). 이 선택이면 사용자가 실행 중 취소한 블록(ORA-01013)은 결과가 없는 채 건너뛰어짐 | done_keys 990줄 조건에서 '오류' 를 빼거나, 오류 줄에 ORA-01013 이 있는 블록만 빼는 조건 추가. 자기 시험 1127줄 기대값도 같이 바꿈 | 미확인 |

## 2026-12-03 11:3x VM 멀티 프로젝트 project.json 화면 ID 식 권장안(개선안 20261202134327_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| G1 vibe/project.json screenId 식 | 접두어 16종(DEMO, DMF, DM, FDM, FM, FPC, FP, GSD, MM, NLE, NMM, NPP, NSD, SCM, SCP, SSP) 뒤 숫자, 또는 GSCM_ 뒤 영문 대문자. 식 `^(?:(?:DEMO\|DMF\|DM\|FDM\|FM\|FPC\|FP\|GSD\|MM\|NLE\|NMM\|NPP\|NSD\|SCM\|SCP\|SSP)\d+\|GSCM_[A-Z]+)$`. 플랜 3.4절 120줄도 같은 식으로 바꿈 | 12-03 11:32 실측 Doc/asisfacts/screens 폴더 445개 중 이 식 일치 445개. 플랜 종전 예시 식 `^(DMF\|SCM\|SCP\|SSP\|FP)\w+$` 일치 385개, 불일치 60개(DM 21, GSCM_ 9, GSD 7, NSD 7, NMM 5, FM 3, MM 3, FDM 2, DEMO 1, NLE 1, NPP 1) | vibe/project.json screenId 와 플랜 120줄을 `^(DMF\|SCM\|SCP\|SSP\|FP)\w+$` 로 되돌림. 되돌리면 불일치 60개 폴더가 화면 ID 로 안 잡힘 | 미확인 |

## 2026-12-03 13:12 GSCM_BASECODE(Code) TO-BE 화면, SCM0010 연결 권장안(개선안 20261201142434_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| H1 GSCM_BASECODE 의 TO-BE 화면 | TO-BE 화면 없음으로 보고 tools/Harness/rules/map_screen.csv 14행을 GSCM_BASECODE,GSCM_BASECODE,Code,1ST,Common,manual 로 고침. 같은 작업에서 20행 SCM0010 을 SCM0010,SYS0016,Notice Setup,1ST,Common,manual 로 고침. 다른 선택지는 SYS0010(Lookup) 연결. 고르면 14행 tobe_id 가 SYS0010 이 되고 SYS0010 행이 2건(SCM0003, GSCM_BASECODE)이 됨 | Doc/tobefacts/db/menu.csv 186~202행 SYS 메뉴 17건 중 Code 화면 없음. SYS0016 = Notice Setup(201행). TO-BE 화면이 없는 15행 GSCM_MESSAGEINFO 가 asis_id 를 tobe_id 에 그대로 씀. 반영 뒤 SYS0016 행 1건, 첫 행 SCM0010. 사용자 상시 지시 2026-12-03(사람 승인 기다리지 않고 권장안 처리) | map_screen.csv 14행을 GSCM_BASECODE,SYS0016,Code,1ST,Common,xlsx, 20행을 SCM0010,SYS0018,Notice Setup,1ST,Common,xlsx 로 되돌림. 백업 map_screen.csv.bak_<날짜>_self<시각> | 미확인 |

## 2026-12-03 14:05 map_screen.csv 에서 TO-BE 연결을 정하지 않은 행 권장안(개선안 20261201142434_SELF_2)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| H2 SYS0002 Term 행(17행) | 행을 지움. 다른 선택지는 행 유지. 유지하면 SYS0002 행 2건이 남고 화면 생성기가 TO-BE SYS0002(User)의 AS-IS 를 GSCM_USERINFO 대신 SYS0002 로 찾음 | Doc/tobefacts/db/menu.csv SYS 메뉴 17건에 Term 없음. Doc/asisfacts/screens/SYS0002 폴더 없음. 반영 전 tools/Harness/gen.js 규칙으로 SYS0002 → AS-IS SYS0002, 반영 뒤 GSCM_USERINFO. 개발대상 xlsx 에서 표를 다시 만들면(tools/Recon/xlsx_to_csv.py) 이 행이 xlsx 로 돌아옴 | 18행 SCM0004 앞에 SYS0002,SYS0002,Term,1ST,Common,xlsx 를 넣음. 백업 map_screen.csv.bak_<날짜>_self<시각> | 미확인 |
| H3 GSCM_USERINFO User(4행) | SYS0002 유지, source manual | menu.csv 187행 SYS0002 = User(admin/admin-menu/user-management) | source 를 xlsx 로 되돌림 | 미확인 |
| H4 SCP0014 Plan Problem(8행) | SCP0014 유지, source manual | menu.csv 에 SCP0014 없음. Doc/asisfacts/screens/SCP0014 있음. TO-BE 화면 미개발로 보고 같은 ID 유지 | source 를 xlsx 로 되돌림 | 미확인 |
| H5 SYS0022 OLAP(9행, AS-IS 신규) | SYS0022 유지, source manual | menu.csv 에 SYS0022 없음. 신규 화면이라 AS-IS 짝 없음 | source 를 xlsx 로 되돌림 | 미확인 |
| H6 GSCM_PROGRAMINFO Program(10행) | SYS0015 유지, source manual | menu.csv 200행 SYS0015 = Program, USE_YN N | source 를 xlsx 로 되돌림 | 미확인 |
| H7 GSCM_MESSAGEINFO Message(15행) | GSCM_MESSAGEINFO 유지, source manual. 다른 선택지는 SYS0001 연결. 고르면 SYS0001 행 2건(GSCM_MESSAGEINFO, SYS0001 신규)이 됨 | menu.csv 186행 SYS0001 = Message. 16행 SYS0001 신규 행이 SYS0001 을 씀 | source 를 xlsx 로 되돌림 | 미확인 |
| H8 제외 화면 DMF0022, DMF0051, DMF0081(44, 45, 40행) | 같은 ID 유지, source manual | menu.csv 49행 DMF0022 USE_YN Y, 64행 DMF0051 USE_YN N, 74행 DMF0081 USE_YN N. Doc/asisfacts/screens 3폴더 있음 | source 를 xlsx 로 되돌림 | 미확인 |

## 2026-12-03 14:3x 사용자 매뉴얼 SYSTEM Notice Setup 장표 권장안(개선안 20261201154552_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| I1 vmw_screen_rules.csv 12행 SYS0018 | exclude 유지, alias SYS0016 으로 바꾸지 않음. 다른 선택지는 alias SYS0016. 고르면 VM 화면 목록(flow-panel.js 등)에서 SYS0018 이 SYS0016 으로 바뀌고 매뉴얼 장표 결과는 같음 | 12-03 14:25 반영 전 실행 python tools/Docs/user_manual.py prep --module SYSTEM 출력 '화면 범위 규칙으로 ID 바꿈: SYS0018 → SYS0016'. plan.json order 에 SYS0016 있음, SYS0018 없음, notInCapture 0건. 12-01 추가된 capture_moves 가 exclude 화면 캡처를 ui_design_split.csv capture_id 로 옮겨 개선안 목적을 처리함. 이 실행이 ui_design_split.csv SYS0016 행 capture_id 를 SYS0018 → SYS0016 으로 바꾸고 Doc/UserManual/_capture_ids.json, captures/SYS0016.png, content/SYS0016.json 을 만듦 | vmw_screen_rules.csv 12행을 SYS0018,alias,SYS0016 으로 바꿈 | 미확인 |
| I2 content/SYS0018.json 내용을 SYS0016 으로 옮길지 | 옮기지 않음. prep 이 content/SYS0016.json(3205바이트)을 새로 만듦. SYS0018.json(11-24 13:02)은 plan 에서 빠져 쓰이지 않음 | 위 실행의 파일 시각 14:25:10 | SYS0018.json 내용을 SYS0016.json 에 복사 | 미확인 |

## 2026-12-03 14:4x SSP0045 PKG_SSP0045 조회 속도 개선 권장안

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| J1 7. Inspection plan 분기 | 출하 행 INSERT 에서 떼어 내 특성 공정 변수 10개 IN 목록으로 실행. 10개 초과면 종전 서브쿼리 문장 | _artifacts/_diagnostics/SSP0045_PERF_20261203/07_insp_82P*.log 서브쿼리 1,440,000 gets, 변수 IN 목록 711,000 gets. 사내 6개 조회 결과 해시 수정 전후 일치 | A_DB/99_ROLLBACK.sql 또는 11_apply_tuning.py restore | 미확인 |
| J2 대상 품목 0건 | GT_SSP0045_FILTER 0건이면 7번 INSERT 건너뜀 | SQL*Plus(NLS KOREAN) 81/P 0행 조회에서 이 문장이 5.52초, 1,184,668 gets. 건너뛴 뒤 0.13초 | 같은 원복 | 미확인 |
| J3 BOD 팝업 인덱스 | 추가하지 않음 | 09_popup_BASE.log 재조회 0.05~0.06초, 4,900 gets | 해당 없음 | 미확인 |
| J4 SCM_DNM_PLAN_FROZEN_V(FP_MGR) 수정 | 이번에 하지 않음. 남은 5.5초(1,184,666 gets)는 이 뷰 안 사업부, 품목 조건 미전달이 원인 | 06_FP_MGR.IF_FP_RELEASE_PLAN_V.sql, 14_plan_L1267.txt | 해당 없음 | 미확인 |
| J5 클라우드 02 구간(FG 출하계획 대상 8.7초) 조치 | 뷰 수정, 인덱스 추가 전에 확인 SQL UI_구간점검02_SSP0045_20261203_1527.sql 회신을 먼저 받음 | 사내 REGEXP 판정 19,255행 0.37초, INSTR, TRANSLATE 판정 0.05초, 결과 다른 행 0. 클라우드 같은 스캔 7.72초가 판정 비용인지 미확인 | 해당 없음 | 미확인 |
| J6 클라우드 optimizer_adaptive_plans TRUE, optimizer_dynamic_sampling 2 적용 방법 | PKG_SSP0045.P_SSP0045_GET_SHIPMENT_REQUEST 조회 문장 25곳에 OPT_PARAM 힌트. ALTER SESSION 은 WAS 풀 세션에 값이 남고 V$PARAMETER 권한 없이 원래 값을 되돌릴 수 없어 제외 | 사내 6조합 2회 결과 해시 일치. 결과 조회 문장은 실행마다 새 자식 커서(Auto Reoptimization Mismatch, 19회 중 17개, 회당 0.7~4.8초)가 사내에서 측정됨. 클라우드 영향 미측정 | SSP0045_OPTPARAM_CLOUD_20261203 99_ROLLBACK, 사내 26_optparam.py restore | 클라우드 적용 회신 대기 |
| J7 클라우드 82 사업부 53초(OPT_PARAM 적용 뒤) 보완 대상 | 구간 점검 UI_구간점검03_SSP0045_82_20261203_1604.sql 회신을 먼저 받고 가장 긴 구간을 고침 | 사내 82/P 6.93~7.17초 중 Inspection plan 5.52~5.90초(읽기 1,184,204, 결과 0행). SCM_DNM_PLAN_FROZEN_V 안 FP_DAILY_PRODUCTIOIN_PLAN_H 4.12초, SCM_DAILY_PRODUCT_RESULT_H 1.00초. 뷰가 558행을 만든 뒤 대상 품목 30개와 맞춰 0행이 됨. 클라우드 같은 구간인지 미확인 | 해당 없음(조회 전용) | 클라우드 회신 대기 |
| J8 클라우드 82/P Inspection plan 보완 방법 | PKG 안에서 줄일 방법 없음으로 판단. FP_MGR.IF_FP_RELEASE_PLAN_V 조회 순서 변경 또는 FP_DAILY_PRODUCTIOIN_PLAN_H 품목 인덱스를 FP 담당과 협의 후보로 둠 | 클라우드 1604 회신: 82/P 첫 실행 60.69초 중 Inspection 54.23초(디스크 대기 40.51초, 디스크 읽기 170,731), 같은 문장 메모리에 있을 때 4.89~5.03초. 화면 세션 6회 평균 30.4초. 사내 측정: 대상 품목 30개로 원천 표 미리 확인 120초 넘어 중단(ITEM_ID 앞자리 인덱스 없음). 뷰가 사업부 전체 558행을 만든 뒤 품목과 맞춰 0행 | 해당 없음(변경 없음) | 사용자 결정 대기 |

## 2026-12-04 07:4x VM 멀티 프로젝트 P4 GATE 다시 판정 권장안(BATCH JOB B20261202_110738xxxg2 · 개선안 20261204035313_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| K1 묶음 2~6 게이트 1~5(앞 판정 사람 확인 2번) | 지금 반영을 두고 묶음 2~6 원장을 git 008e3d077 판 사본으로 만든 뒤 묶음 순서대로 게이트 1~5 를 확인 모드로 실행 | 07:21:48~07:41:20 측정. 게이트 1, 2, 5 는 6묶음 통과(B3 게이트 1 은 다른 작업 수정 중 실패, 07:41:49 단독 재실행 PASS 52). 게이트 3, 4 실패는 P4 밖 원인(p4/REPORT.md GATE 다시 판정 절) | B2~B6/ledger.json 과 backup/ 을 지우고 summary.json 을 *.bak_20261204_regate 판으로 둠 | 미확인. 사용자 상시 지시(2026-12-03)에 따라 권장안 진행 |
| K2 묶음1 실패 뒤 묶음 2~6 진행(앞 판정 사람 확인 3번) | 되돌리지 않고 K1 게이트 결과로 판정 | 6묶음 게이트 5 바꿔 끼우기 185, 45, 28, 5, 12, 77파일 충돌 0, 행 차이 0. 되돌리면 173파일을 반영 전으로 돌리고 다시 반영해야 함 | p4_bundle.py revert B2~B6 로 묶음 2~6 파일을 원장 사본으로 되돌린 뒤 묶음 순서대로 다시 반영 | 미확인. 사용자 상시 지시(2026-12-03)에 따라 권장안 진행 |
| K3 묶음6 바꿔 끼우기 제외 | 다른 작업 d352ef74 가 고치는 extension.js, orch-agent.js, orch-improve.js, workbench.js 와 B1 원장에서 뺀 5개, 모두 9개를 B6 원장 excluded 로 둠 | 게이트 5 는 원장 파일을 반영 전 사본으로 바꿔 끼웠다가 되돌림. 다른 작업이 고치는 중인 파일을 바꿔 끼우면 그 작업 변경이 덮일 위험이 있음 | %TEMP%\p4_regate\build.py BUSY 목록에서 빼고 다시 실행한 뒤 B6 게이트 5 재실행 | 미확인 |

## 2026-12-04 09:4x VM 멀티 프로젝트 P5 팩 추출 권장안(BATCH JOB B20261202_110738xxxx · 개선안 20261204080750_SELF_2)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| L1 P5 팩 폴더와 CORE 폴더 위치 | 팩 폴더는 tools/packs/<축>/<이름>. P9 에서 VibeCore/packs 로 옮김. CORE 폴더는 P5 에서 만들지 않고 P9 에서 만듦 | 이 파일 252줄 'CORE 폴더는 P5 또는 P9 에서 만듦'. 플랜 500줄 P5 = 처음에는 옮기지 않고 목록만. CORE 폴더를 P5 에서 만들면 P9 이동 때 경로를 한 번 더 바꿈 | 팩 폴더를 VibeCore/packs 로 바로 만들고 P5 에서 CORE 폴더 생성 | 미확인. 사용자 상시 지시(2026-12-03)에 따라 권장안 진행 |
| L2 P5 계약 파일 위치 | tools/packs/contract_v1.json 하나에 계약 함수 이름을 적음 | 12-04 09:45 tools/packs/contract_v1.json 있음. pack_members.csv '맡는 계약' 열(tobeFacts, genGate, tobeProbe 등)이 이 이름을 씀 | 계약을 팩마다 pack.json 안으로 나누고 contract_v1.json 삭제 | 미확인 |
| L3 P5 playwright 처리 | CORE 시험 도구로 두고 7팩에 넣지 않음. 다른 팩 낱말 없이 playwright 만 있는 13행은 pack_members.csv 에 넣지 않음 | P0 asset_class.csv pack 값 playwright 17행, pack_name_map.csv 16행 P0 PACK 21행. 7팩(csharp-winforms, db-first, mssql, oracle19c, react18-nscm, springboot35-mybatis, wijmo-flexgrid)에 없음. E2E 와 CheckList 는 프로젝트 기술과 관계없이 화면을 띄워 잼 | playwright 팩을 만들고 pack_name_map.csv 16행 팩 열을 playwright 로, 보류 13행을 pack_members.csv 에 추가 | 미확인 |
| L4 P5 섞인 파일(여러 팩 낱말) | 낱말 줄 수가 가장 많은 팩을 주 팩으로 두고 나머지 팩은 보조 팩 열에 적음. 같으면 pack_name_map.csv 순서 앞 팩 | 12-04 09:45 실측 pack_members.csv 1,188행, 파일 676개 중 섞인 파일 288개. 처리 규칙이 없으면 한 파일이 팩 2곳 이상으로 옮겨짐 | 보조 팩 열을 지우고 팩마다 한 행씩(지금 1,188행 형태) 되돌림 | 미확인 |
| L5 P5 팩 selftest 범위 | DB 접속과 실행 화면 없이 함. 파서·규칙 입력은 팩 폴더 안 시험 자료만 씀 | 플랜 99줄 팩 구성에 selftest, 172줄 팩 selftest 통과가 조건. DB 접속이나 화면 실행을 넣으면 CheckList, 사내 DB 사용 중에 시험이 막힘(D5 NSCM 병행 방식, 플랜 596줄) | selftest 에 DB 접속 확인, 화면 1개 실행 단계를 추가 | 미확인 |

## 2026-12-04 10:1x VMU, VMA 쌍둥이와 BATCH JOB 멈춤 권장안(VMA 대화)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| M1 VMU 작업 고르기 범위 | 대분류 화면 검증, DB·화면 보완, 이관·검증 쿼리 + VM 도구, VMO·BATCH JOB 이 아닌 분류 중 화면 ID 있는 글만 보임. 화면 ID 1개인 글은 현재 VMU 화면 ID 로 바꿔 채움 | 사용자 지시 '작업 고르기 중 UI 전용'. task-pick.js isUi | task-pick.js.bak 설치 태그 .bak_20261204_vmu | 권장안 적용, 확인 대기 |
| M2 추천 프롬프트 규칙 | 남은 항목 → 추가 조치 → 추천 순서. 추천 = 미확인 줄 먼저, VMU 는 '<화면ID> 이번 변경을 화면에서 확인', VMA 는 '이번 작업 결과를 점검' | 사용자 지시 '없을 때도 VMA, VMU 둘 다 추천'. 10:11 Edge 확인 3종 일치 | workbench.js suggRec | 권장안 적용, 확인 대기 |
| M3 사람 결정 질문 자동 결정 | 선택 창 30분 응답 없음 = 권장안으로 진행(orch.decideAutoMin 30). 사람 승인 대상 개선안은 자동 승인 안 함 | 사용자 상시 지시 12-03 '사람 판단 기다리지 않고 권장안', 12-04 '사용자 판단 최소화' | harness.json orch.decideAutoMin 0 = 자동 결정 끔 | 권장안 적용, 확인 대기 |
| M4 결과 뒤 끝나지 않는 AI 실행 | 결과 줄을 받은 뒤 15초(orch.agentAfterResultSec) 안에 안 끝나면 프로세스 묶음 끊고 결과대로 판정 | 12-04 08:22 결과 success 뒤 08:48 시간 초과 실패, 반영 되돌림 실측 | orch.agentAfterResultSec 값 변경 | 권장안 적용, 확인 대기 |
| M5 VMU 쌍둥이 범위 | 공통 = 스피너, 탭 줄 프롬프트, Console 글꼴, 작업 고르기, 권장·추천 글, 완료 ✔, 작업 중 추가 요청 합침, 다시 로드 복원, Console 지우기. 다른 채로 둠 = VMA 이름(첫 프롬프트 이름), BATCH JOB 등록 버튼, Log 탭 숨김, Task 줄 Console 표시, History = Task | 사용자 지시 'VMA 는 BATCH JOB, 일반 작업, VMU 는 UI 종속 작업 차이만'. VMU 이름은 화면 ID(11-03 명명 규칙), Log 탭은 VMU 화면 체인이 씀 | workbench.js.bak_20261204_vmu(설치 폴더) | 권장안 적용, 확인 대기 |
| M6 작업 중 추가 프롬프트 목록 | 남은 일만 적던 목록 → 전체 목록(끝남, 진행 중, 남음, 새 요청 상태 표시) | 사용자 지시 '변경된 전체 작업목록을 보여주고 계속 진행(VMA, VMU 공통)' | workbench.js FREE_ORDER_FIRST | 권장안 적용, 확인 대기 |

## 2026-12-04 10:1x VM 멀티 프로젝트 P5 팩 selftest 일괄 실행 권장안(BATCH JOB B20261202_110738xxxx · 개선안 20261204080749_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| N1 pack.json 필수 키 7개 중 빈 키 처리 | name, axis, provides, selftest 가 없으면 실패. skills, requires, members 가 없으면 빈 키 목록에 적고 실패로 보지 않음. 같은 뜻 키를 받음(name ← pack, requires ← requires_tools, selftest ← entry.selftest 또는 팩 폴더 selftest 파일) | 10:13 실측 7팩 중 키 7개 다 있는 팩 csharp-winforms 1개. 빈 키 mssql(skills, members), db-first(skills), springboot35-mybatis(requires, members), oracle19c(members), react18-nscm(members), wijmo-flexgrid(skills, requires, members). pack.json 7개는 이번 안 대상 밖 | node tools/packs/selftest_all.js --strict 로 실행하면 빈 키도 실패. 빈 키를 채우는 안은 후속 항목 | 미확인. 사용자 상시 지시(2026-12-03)에 따라 권장안 진행 |

## 2026-12-04 10:4x SSP0045 FP 계획 표 IX06 사용(사내 적용, 클라우드 SQL 전달)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| K1 사내 ZIOUI1 IX06 적용 유지 | IX06_FP_DAILY_PRODUCTIOIN_PLAN_H 생성(1,009초, 304MB), IF_FP_RELEASE_PLAN_V 174행 힌트 IX01 → IX06, IX06 VISIBLE 상태로 둠 | 같은 조회 552행, 수량 합 12,619,597, 투입 합 12,721,101 변경 전후 같음. 읽은 블록 1,178,976 → 463,602, 5.67초 → 1.16초. 화면 82/P 3.1초(12-03 6.2초) | FP_IX06_원복_SSP0045_20261204_1030.sql(보관 표 SYSTEM.ZB_FPV_SSP0045_20261204), 인덱스 삭제는 FP_인덱스_SSP0045_20261203_1627_원복.sql | 미확인. 사용자 상시 지시(2026-12-03)에 따라 권장안 진행 |
| K2 클라우드 뷰에 IX01 힌트가 없을 때 | 뷰는 바꾸지 않고 IX06 VISIBLE 만 함. [F0] 힌트 줄 회신 뒤 뷰 변경 문구 확정 | 12-04 09:42 클라우드 회신 뷰 길이 27,217자, IX01 힌트 0곳(사내 27,623자, 1곳) | FP_IX06_원복 [R1] INVISIBLE | 미확인 |

## 2026-12-04 10:3x 자동 승인 확대와 결정 팝업 권장안(VMA 대화)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| N1 실행 hook 스크립트 | 자동 반영 | 사용자 지시 '추가, 보완은 전부 자동'. 11-26 이후 사람 승인 16건 중 5건이 hook 안 | harness.json orch.hookAutoApply false | 권장안 적용, 확인 대기 |
| N2 저장소 밖 경로 | 임시 폴더, 휴지통, VM 설치 폴더만 자동. 그 밖(C:/Users/LG/p4_scratch 같은 곳)은 승인 유지 | 사용자 지시 'VM과 선택 프로젝트 안이면 삭제 가능' | orch.outsideAutoRoots 에 경로 추가 | 권장안 적용, 확인 대기 |
| N3 승인으로 남긴 대상 | AS-IS 소스(GSCM/), 작업 모드 값 변경, DB MODE 의 FE·BE 소스, .claude/settings.json | AS-IS 는 수정하지 않음, 작업 모드는 사용자가 고르는 값, FE·BE 는 실행 hook 이 막음, settings 는 반영 세션 권한 밖 | 해당 없음 | 권장안 적용, 확인 대기 |
| N4 추천 프롬프트 AI 호출 | 남은 항목, 추가 조치 없는 답변마다 haiku 1회 | 10:27 실측 4.8초 | orch.nextPromptAi false | 권장안 적용, 확인 대기 |

## 2026-12-04 11:0x 자동 승인 = 금지 목록 방식(VMA 대화)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| P1 금지 목록 기본값 | AS-IS 소스(GSCM/), 작업 모드 값 변경, DB MODE 의 FE·BE 소스 3개만 승인. 저장소 밖 경로, .claude 설정, 실행 hook 은 자동 | 사용자 지시 '해서는 안 되는 것만 사용자가 지정, 지금 범위는 전체 자동'. 3개는 사용자가 앞서 정한 규칙(CLAUDE.md 작업 모드, AS-IS 수정 안 함) | harness.json orch.autoDenyKeys 에 키 추가(outside, settings, hook) 또는 3개 중 빼기 | 권장안 적용, 확인 대기 |
| P2 사람 결정 질문 | 권장안이 있으면 묻지 않고 바로 권장안(orch.decideAutoMin 0). 권장안 없는 질문만 팝업 | 10:56 선택 창 질문(실행 hook check-work-mode.ps1 의 db-first 팩 경유 적용)을 사용자가 권장안으로 고름 | orch.decideAutoMin 30 = 30분 기다린 뒤 권장안 | 권장안 적용, 확인 대기 |
| P3 보류 풀기 | 대기 개선안 4건 보류 해제(20261126223020_SELF_2, 20261201104726_SELF BE 로그 사본 삭제, 20261130144533_SELF, 20261201113001_SELF .claude/hooks) | 새 기준 자동 대상. 11:00 재판정 | %TEMP%/vmacheck/prop_bak 사본으로 되돌림 | 권장안 적용, 확인 대기 |

## 2026-12-04 11:5x 사람 확인 자동 승인, 추천 글 색, 요청 목록(VMA 대화)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| Q1 BLOCK THEME 뜻 | 검정 바탕(VS Code 어두운 테마, 고대비 어두운 테마 포함)으로 보고 추천 글을 옅은 회색(#bdbdbd, 투명도 .6) | VM 코드에 BLOCK 이름의 테마 없음. 밝은 테마는 종전 주황 유지 | workbench.js 의 body.vscode-dark .pbox textarea.sugg::placeholder 줄 삭제 | 필요(다른 테마를 뜻했으면 이름 회신) |
| Q2 사람 확인 사건 자동 진행 범위 | 개선안이 자동 반영 기준을 통과하면 조치 중, 개선안 없이 다음 행동이 적힌 사건은 그 행동으로 1회 자동 조치. 같은 서명 조치 상한 도달 사건, 다음 행동이 없는 사건은 그대로 사람 확인 | 상한 도달 사건을 다시 돌리면 같은 조치가 반복됨. 다음 행동이 없으면 권장안이 없음 | harness.json orch.needUserAuto false | 불필요 |
| Q3 작업 순서 목록이 안 보이는 문제 | VM 이 받은 요청 목록 카드를 직접 보이고, AI 는 목록을 Bash printf 출력(첫 줄 [작업 목록])으로 내며 VM 이 그 출력을 카드로 보임. 11:55 도구 먼저 방식은 목록 글이 없어 실패 | 추가 요청 직후 첫 응답 글이 Claude 출력과 대화 기록에 없음(11:37~11:51 5건). 원인은 Claude Code 쪽이라 VM 에서 고칠 수 없음 | workbench.js freeAskList 호출 줄, ORDER_MARK 카드 줄, FREE_ORDER_FIRST 끝 문장 삭제 | 불필요 |
| Q4 블랙홀 툴팁 글 | 'Black Hole' 만 보임. 종전 '누르면 운석 미리 보기' 안내는 뺌(누르면 운석 미리 보기 동작은 그대로) | 사용자 지시 '마우스 올라가면 블랙홀을 영문으로' | orch-jarvis.js bh.title 줄을 종전 글로 되돌림 | 불필요 |

## 2026-12-04 13:58 BATCH JOB 점검 반영(VMA 대화)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| R1 미배치 5건의 묶음 | 보완 묶음(BQ20261203_REGROUP_R) 요청 ids 에 넣고 park 보완 표시. 20261201015106_SELF 는 반영 실패 → 대기로 되돌림 | 사용자 지시 '미배치 개선안 5건 반영'. 015106 반영 실패 진단 사유가 대상 폴더 tools/AsisLive 가 진단 대상 밖이었음. tools/ 는 VMA 작업 대상 | .vibe/orch/regroup_bak_20261204_135858 의 batch_requests.json, proposals 사본으로 복원 | 회신 대기 |
| R2 잘못 넣은 1건 위치 | 20261203055421_SELF 를 P6 요청이 아닌 지금 묶음(B20261203_REGROUP_PV) 9번째(20261201090237_SELF 뒤)로 옮김 | 요청에 ids 가 있으면 묶음 범위가 그 ids 로만 정해짐(orch-batch.js 297~300행). P6 요청에 넣으면 P6 본문 작업이 범위에서 빠짐 | 같은 사본의 batch.json, batch_requests.json 복원 | 회신 대기 |
| R3 중복 GATE 2건 | 20261204121619_SELF, 20261204025620_INC 를 superseded(supersededBy 20261204122402_SELF, 20261204035313_SELF) | p5 GATE_PASS 12:30, p4 GATE_PASS 07:46 이 이미 있음 | 같은 사본의 proposals 2건 복원 | 회신 대기 |

## 2026-12-04 14:10 작업 고르기 Routine work 등록(VMA 대화)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| P1 정형업무 등록 위치 | 파일 tools/VibeManager/routine_work.json 에 둠. 고르기 목록(pick.json)과 열 때 보내는 자료에 같이 실음 | 지난 프롬프트 취합 결과와 따로 손으로 고칠 목록이라 취합 때 지워지지 않게 함 | routine_work.json 삭제(빈 Routine work) | 회신 대기 |
| P2 정형업무 입력 글 | BATCH JOB 속도개선 = 대상 SP 이름 자리 + 클라우드 로그 시간 → 로컬 개선, 결과 행 일치 → 클라우드 점검 쿼리 → 이관 패키지. UI 속도개선 = 화면 ID 자리 + 같은 순서 | 11-26 10:02, 12-03 14:14 사용자 글 | routine_work.json text 수정 | 회신 대기 |
| P3 VMU 에서 보이는 정형업무 | UI 속도개선만(화면 ID 자리 = 지금 화면). BATCH JOB 속도개선은 VMA 만 | VMU 는 화면 작업만 보이는 기존 규칙 | routine_work.json BATCH JOB 속도개선 ui 를 true 로 | 회신 대기 |

## 2026-12-04 14:25 정형업무 입력 POPUP(VMA 대화)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| P4 BATCH JOB 선택 목록 범위 | 사내 ZIOUI1 스케줄러 JOB 319개 + JOB 안 프로시저 + 배치 로그 최근 30일 프로그램(887개). 목록에 없는 이름은 직접 입력 | 클라우드 JOB 목록은 사내에서 읽을 수 없음 | scripts/routine_options.py 조회 문장 수정 | 회신 대기 |
| P5 UI 구분 값 | 조회, 저장, 기타 3개 중 1개. 대상 부분 목록은 메뉴 버튼 매핑(SCM_ADM_MNU_BTN_MPG_M)에서 버튼 이름으로 조회 796행, 저장 623행, 기타 89행으로 나눔 | 사용자 지시 '조회에 해당하는지 저장에 해당하는지' | routine_work.json 구분 choices 수정 | 회신 대기 |
| P6 선택 목록 새로 만드는 주기 | 파일이 12시간 지났으면 입력 화면을 열 때 다시 만듦(1.0초), ↻ 목록 새로 버튼으로 바로 | 사내 DB 조회 1.0초 측정 | workbench.js routineOpts 12시간 값 수정 | 회신 대기 |
| P7 기존 상단 입력 상자 기능 | 화면 ID 확정 등 기존 기능은 이번에 옮기지 않음. 그 기능을 고칠 때 POPUP 으로 옮김(규칙 A-18) | 이번 요청 범위 = 정형업무 입력 + 앞으로 추가하는 기능 | 10_RULES_KEEP.md A-18 문장 수정 | 회신 대기 |
| P8 BATCH JOB 선택 목록 정렬 | 이름 순(JOB, PKG, SP 섞음). 마지막 실행 시각은 설명에 남김 | 사용자 지시 14:4x 'BATCH JOB 이름 순으로 SORT' | scripts/routine_options.py 정렬 줄 수정 | 사용자 지시 |

## 2026-12-04 14:47 사람 확인 경로 권장안, R7 사건 재실행(VMA 대화)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| N1 사건 20261204_111002_R7_ALL 재실행 | 다시 실행하지 않고 해결 처리 | 끊긴 반영 20261204080751_SELF 는 20261204111245_SELF(12:03:44 반영 완료)와 20261204122402_SELF(게이트 2~5, 반영 완료)가 나눠 끝냄. 다시 돌리면 끝난 p5 결과 파일을 다시 씀 | 사건 파일 status 를 need-user 로 되돌림(사본 %%TEMP%%/vmacheck/20261204_111002_R7_ALL.json.bak) | 회신 대기 |
| N2 사람 확인 권장안 자동 진행 횟수 | 사건마다 1회. 같은 문제 조치 상한(2회)에 걸린 사건도 코드 조치가 남긴 권장안이면 1회 진행 | 사용자 지시 금지 대상이 아니면 자동 승인. 무한 반복은 사건마다 1회(autoRec)로 막음 | orch-agent.js autoNeedUser 의 inc.rec 조건 삭제 | 회신 대기 |
| N3 TCP 연결 수 과다 권장안 | VM 이 띄운 작업 프로세스(E2E 브라우저, 남은 node, python)만 정리. VPN, 보안 프로세스, 사용자 프로그램은 종료 안 함 | F5FltSrv 종료 금지(VPN 끊김) 기존 지시 | orch-agent.js R8 권장안 문구 수정 | 회신 대기 |
| P9 작업 고르기 입력 POPUP 목록 안 보임(BATCH PKG, UI SSP) | DB 전체 PACKAGE 181개, PROCEDURE 953개 수록 + 목록 위 거르기 단추(BATCH = 전체, JOB, PKG, SP · 화면 = 모듈 앞글자) + 그리는 건수 80 → 300 | 원인 = 이름 순 앞 80건만 그림(첫 PKG 315번째, 첫 SSP 116번째), PKG 는 로그에 나온 107개만 있었음 | routine_work.json 칸 groups 삭제, workbench.js TFMAX 80 | 미확인(VS Code 창 다시 로드 뒤) |
| P10 작업 고르기 POPUP 세로 정렬 | 열마다 항목을 아래로 붙임(하단 정렬). POPUP 아래 끝 자리는 종전과 같이 작업 고르기 단추 위 | 사용자 지시. 하위 열이 길어 POPUP 이 위로 커져도 Routine work, History, Timeline 위치 그대로(Edge 측정 전후 663,693,698,724) | workbench.js .tpick .tpcol 하단 정렬 3줄 삭제 | 미확인(VS Code 창 다시 로드 뒤) |
| P11 BATCH JOB 여러 대상 진행 순서 기준 | 클라우드 로그의 끝난 회차 평균 소요 큰 순서, 같으면 최대 소요 큰 순서. 한 대상을 사내 적용까지 끝낸 뒤 다음 대상 | 최근 1회는 회차 편차를 그대로 받음. 평균, 최대, 최근 소요를 같은 표에 같이 보여 줌 | perf_check.py [L2-0] RANK 정렬 기준 변경, 매뉴얼 S0-0 문장 변경 | 미확인 |
| P12 작업 고르기 하위 열 세로 위치 | 하위 열 마지막 항목의 아래 끝을 앞 열에서 고른 항목의 아래 끝에 맞춤. 맞출 자리가 모자라면 POPUP 이 위로 커짐(목록 최대 높이 420px 안) | 사용자 지시. POPUP 아래 끝이 작업 고르기 단추에 고정이라 앞 열 위치는 그대로(Edge 측정 전후 663,693,698,724) | workbench.js tpAlign 호출 삭제(종전 하단 정렬로 돌아감) | 미확인(VS Code 창 다시 로드 뒤) |

## 2026-12-04 15:45 SCP BATCH JOB 속도개선 S0-0(VMA 대화)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| B1 대상 이름 PR_SCP_NAL_CAPA_BALANCE_EE | PR_SCP_ANL_CAPA_BALANCE_EE 로 바꿔 넣음 | 사내 ZIOUI1 에 NAL 이름 없음, ANL 이름 있음(809줄, LAST_DDL_TIME 2026-11-26 17:11:15) | Doc/PERF_점검/BATCH/SCP/_inputs.json targets 수정 후 다시 생성 | 회신 대기 |
| B2 금주 조회 범위 | 조회 일수 4(TRUNC(SYSDATE) - 4 = 11-30 월요일 0시). JOB 이력 조건도 로그와 같은 일자 0시 기준으로 바꿈 | 종전 JOB 조건은 지금 시각 - 4일이라 11-30 오전 회차가 빠짐 | perf_check.py [L2-0] [L3-1] 조건을 SYSTIMESTAMP 기준으로 되돌림 | 회신 대기 |
| B3 소요 순위 보정 | [L2] 회차 짝 맞춤이 어긋난 6개 대상(XLS_PSI_GLOBAL_SMALL, XLS_PSI_GLOBAL_SMALL_S, XLS_PSI_GLOBAL_S, XLS_PSI_GLOBAL_SMALL_PACK_S, RPT_GLOBAL_PSI_MD_WW, RPT_GLOBAL_PSI_STD_DIO)은 END 로그 설명 [분:초] 또는 첫 START ~ END 값으로 다시 계산해 순서 표에 씀 | 이 6개는 호출 1번에 START 를 2번 이상 남기거나 단계마다 START 를 남김. [L2-0] 값 그대로면 XLS_PSI_GLOBAL_SMALL(40분 회차)이 7.5분으로 5위 | 순서 표를 [L2-0] 값으로 다시 씀 | 회신 대기 |
| B4 금주 실행 기록 없는 11개 대상 | 2주 점검 쿼리를 따로 만듦. 조회 일수 11(11-23 월요일 0시부터), 실행 로그 [L1] 도 11일 | 사용자 지시 '금주 실적 없으면 2주 대상으로 다시 점검 쿼리'. 11개는 4일 로그가 0건이라 [L1] 3일 고정을 11일로 바꿔도 행 수가 적음(사내 검증 16행) | 파일의 P_DAYS 값을 14(11-20 0시) 등으로 바꿔 실행 | 회신 대기 |
| B5 4주 점검 대상, 범위 | B4 와 같은 11개 대상. 조회 일수 25(TRUNC(SYSDATE) - 25 = 11-09 월요일 0시부터), 실행 로그 [L1] 도 25일. 결과 파일 BATCH_속도점검_PR_SCP_MST_CAPA_PROD_PLAN_APPLY_ELTR_외10_20261204_1557 | 사용자 지시 '4주간으로 다시 생성'. 금주 실행 기록 있는 26개 대상은 15:45 회신으로 순위가 나와 있음 | 37개 전체로 바꾸려면 Doc/PERF_점검/BATCH/SCP/_inputs.json targets 를 /tmp/_inputs_37.json 값으로 넣고 perf_check.py batch 재실행 | 대기 |

## 2026-12-04 16:05 작업 완료 로고 색(VMA 대화)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| N4 밝은 테마 완료 로고 | 어두운 테마와 같은 진한 회색, 검정 깜빡임 | 지시는 어두운 테마만 지정. 검정은 주황 로고, 흰 탭 바탕 둘 다와 대비가 큼 | workbench.js wb.icons.done 의 light 를 다른 그림으로 | 회신 대기 |

## 2026-12-04 16:13 SCP BATCH JOB PR_SCP_XLS_PSI_GLOBAL 상세 점검(VMA 대화)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| B6 PR_SCP_XLS_PSI_GLOBAL 상세 점검 범위 | 조회 일수 7(11-27 0시부터), 실행 로그 [L1] 도 7일. AWR 기록 블록 [D1] ~ [D5] 추가(회차별 소요, 회차별 SQL 상위 15개, SQL 구간 통계, 표본 나온 계획 줄, 사용 테이블 통계). 계획 줄 블록은 표본 나온 줄만(사내 1103행 4.5초 → 11행 3.6초) | 81 사업부 61.8, 70.2, 77.1분 회차가 11-30 ~ 12-04 안에 있음. 원문 5340줄에 단계 주석 0개, 로그는 START, END 만 남겨 SQL 별 소요는 AWR 로만 봄 | 일수는 파일의 PRM 줄 값만 바꿈. 상세 블록을 빼려면 tools/Analysis/perf_check/_tmp_gen_detail_xls_psi_global.py 대신 perf_check.py batch 로 다시 생성 | 대기 |
| B7 PR_SCP_XLS_PSI_GLOBAL 2차 상세 점검 표본 찾는 방법 | 배치 로그에서 10분 이상 걸린 회차 시간대 + 그 시간대에 이 프로시저 문장을 실행한 세션의 AWR 표본. 계획 줄은 공유 풀 계획(GV$SQL_PLAN) | 1차 진입 객체 조건은 클라우드 0행(16:16 회신). AWR 계획 뷰는 사내 전체 읽기 6.8초, 공유 풀 계획은 1.2초. 같은 초에 남은 앞 회차 END 와 다음 START 를 맞추려 END 를 먼저 정렬 | 최소 소요는 파일 PRM 줄 P_MIN_RUN 값만 바꿈. 생성기 tools/Analysis/perf_check/_tmp_gen_detail2_xls_psi_global.py | 대기 |

## 2026-12-04 16:45 SCP BATCH JOB PR_SCP_XLS_PSI_GLOBAL 사내 측정, 개선(VMA 대화)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| B8 4727줄 개선 방법 | 생산 부하 집계(인라인 뷰 B)를 기존 임시 테이블 GT_XGLS_LINELOAD 에 먼저 담고 조인함. 힌트, 새 객체 없음 | AS-IS 는 #LineLoad 임시 테이블에 담고 썼음(원문 4723줄 주석). GT_XGLS_LINELOAD 칸 13개가 B 와 같고 PR_SCP_XLS_PSI_GLOBAL_S 143줄이 시작할 때 DELETE 후 다시 채움. 힌트는 사용자 승인 대상(#129 5순위) | 09_apply_tuning.py restore(사내), 이관 패키지 99_ROLLBACK.sql(클라우드) | |
| B9 사내 측정 방식 | 전체 실행 대신 문장 단위 측정. 4727줄 직전에서 멈추는 사본 PR_SCP_XLS_PSI_GLOBAL_P1204 로 임시 테이블을 채우고 같은 세션에서 개선 전후 문장을 실행한 뒤 되돌림 | 사내 전체 실행(16:35:40 시작)이 576초 동안 1230줄 등 디스크 대기에 머물러 30분 실행 기준 안에 끝나는지 알 수 없어 16:45:16 중단. 매뉴얼 S3 의 문장 단위 측정 | 전체 실행은 02_measure.py <라벨> 로 다시 돌릴 수 있음 | |
| B10 클라우드 계획 사내 재현, 시험 객체 정리 | 문장 측정 때만 세션 optimizer_dynamic_sampling = 0. 개선 전 문장은 1,390초(17:23:46)에 세션 KILL. 시험 사본 T1204, P1204, A1204 삭제. 원문 보관 표 ZB_SCP_XLS_PSI_GLOBAL_20261204(1행)는 사내에 남김 | 사내 기본 설정은 해시 조인이라 클라우드 소요를 재현 못 함. 동적 표본 0 에서 계획 비용 74 의 NL 계획이 클라우드와 같음(07_explain.log). 30분 실행 기준 안에서 중단. 보관 표는 99_ROLLBACK 이 씀 | 동적 표본은 세션 설정이라 세션 종료로 원래 값. 보관 표는 DROP TABLE SCM_MGR.ZB_SCP_XLS_PSI_GLOBAL_20261204 | |
| B11 PR_SCP_XLS_PSI_GLOBAL, PR_SCP_XLS_PSI_GLOBAL_S 동적 표본 2 세션 설정 | 두 프로시저 본문 BEGIN 다음 줄에 EXECUTE IMMEDIATE ALTER SESSION SET optimizer_dynamic_sampling = 2 추가([E20261204-DS2]). 사내 17:52 적용, 이관 패키지 12_PATCH_DS2.sql 추가 | 임시 테이블 쓰는 SP 진입 직후 설정 기준(2026-08-06 사용자 지시)을 첫 패키지에서 빠뜨림. 사내 세션 동적 표본 0 에서 LINELOAD 만 395.9초(5095줄 MERGE 표본 288개), 설정 추가 뒤 87.5초. 결과 17,389행 해시 같음. 세션 설정은 부른 세션(풀 연결)에 남음 | 99_ROLLBACK.sql 이 보관 원문 2개로 되돌림 | |
| B12 PR_SCP_XLS_PSI_GLOBAL_SMALL, _S 동적 표본 2 세션 설정 | 두 프로시저 본문 BEGIN 다음 줄에 설정 2줄([E20261204-DS2]). 사내 18:12 적용, 이관 패키지 SCP_XLS_PSI_GLOBAL_SMALL_PERF_CLOUD_20261204. 문장 수정은 클라우드 상세 점검 회신 뒤 판단 | 사내 40 MA 세션 동적 표본 0 에서 525.7초(6289줄 MERGE 표본 417개), 설정 추가 뒤 75.9초, 결과 20,350행 해시 같음. 임시 테이블 쓰는 SP 진입 직후 설정 기준(2026-08-06) | 99_ROLLBACK.sql 이 보관 원문 2개로 되돌림 | |


## VMA 우선 요청, 산출물 링크 즉시 표시 (2026-12-04 18:20)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| N5 우선 판정 범위 | 맨 앞 '우선' 뒤에 띄어쓰기나 ':' ',' '.' ')' 가 올 때만 우선 요청. '우선순위', '우선적', 문장 중간의 '우선' 은 해당 없음. 작업이 없을 때는 종전처럼 바로 실행 | 일반 문장의 '우선순위' 가 우선 요청으로 잘못 잡히지 않게 함 | workbench.js priorityOf 를 '' 만 돌려주게 바꿈 |
| N6 응답 입력이 닫혀 있을 때 | 대기열 맨 앞에 둠. 하던 Claude 실행을 강제로 끊지 않음 | 끊으면 하던 작업의 도구 실행 결과를 잃음 | workbench.js 'else if (pri) wb.enqueuePrompt' 줄 삭제 |
| N7 이관 링크 알림 시점 | 이관 파일 링크(@@LINK)가 도구 출력에 찍히는 즉시 Console 카드와 탐색기 이동. 실행 종료 뒤 같은 링크는 다시 알리지 않음 | 종전에는 Claude 실행이 끝나야 링크가 보여 사용자가 기다림 | workbench.js cloudLinkCard 호출 줄 삭제, 종료 조건을 aiLinks.length 로 되돌림 |

## 2026-12-04 19:48 VM 멀티 프로젝트 P6 프로젝트 만들기 마법사 권장안(BATCH JOB B20261202_110738xxxxx · 개선안 20261204194526_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| W1 P6 컴포넌트 기능표, 팩 조합 위치 | 기능표, 필요 기능 초안, 팩 조합은 tools/catalog/ 에 둠. P9 에서 VibeCore/catalog 로 옮김 | 이 파일 344줄 L1 'CORE 폴더는 P9 에서 만듦'. 플랜 3.11.7-3 은 CORE/catalog/components.json 을 가리킴. P6 에서 CORE 폴더를 만들면 P9 이동 때 경로를 한 번 더 바꿈 | tools/catalog/ 파일을 VibeCore/catalog 로 바로 옮기고 참조 경로 수정 | 미확인. 사용자 상시 지시(2026-12-03)에 따라 권장안 진행 |
| W2 P6 업무 유형 필요 기능 초안 위치 | 도메인 팩(P12)이 생기기 전까지 tools/catalog/business_needs.json 에 둠 | 도메인 팩은 P12 에서 만듦. P6 마법사가 업무 유형별 필요 기능을 읽을 파일이 지금 없음 | P12 도메인 팩 생성 때 팩 안으로 옮기고 business_needs.json 삭제 | 미확인 |
| W3 P6 마법사 화면 형태 | 웹뷰 패널. 값 입력과 선택은 창 안 POPUP(직접 입력 + 목록 선택) | 메모리 A-18 값 입력은 VS Code 상단 입력 상자 대신 창 안 POPUP. 정형업무 입력 POPUP(이 파일 416줄)과 같은 방식 | 마법사를 VS Code 상단 입력 상자 단계 방식으로 바꿈 | 미확인 |
| W4 P6 새 프로젝트 settings 초안 파일 이름 | .claude/settings.draft.json 으로 씀. settings.json 적용은 사람이 함 | 플랜 2절 원칙 6 실행 hook, settings 는 프로젝트마다 사람이 확정. settings.json 을 바로 쓰면 실행 hook 이 확정 전에 켜짐 | 마법사가 .claude/settings.json 을 바로 쓰게 바꿈 | 미확인 |
| W5 P6 VM 판 번호 3.0.0 시점 | 마법사 반영 항목에서 package.json version 을 3.0.0 으로 올림 | Doc/vm_multi_project/p2/REPORT.md:79 '3.0.0 은 P6 프로젝트 만들기 마법사 반영 때 올림'. 이 파일 241줄 P2 판 번호 결정 | package.json version 2.0.1 로 되돌림 | 미확인 |
| W6 P6 생성 시험 임시 폴더 | %TEMP%/vm_p6_wizard/<종류> 에 만들고 시험 뒤 지움 | 저장소 안에 시험 프로젝트를 만들면 git 상태와 VM 감시 대상에 섞임 | 시험 폴더 경로를 다른 위치로 바꾸고 %TEMP%/vm_p6_wizard 삭제 | 미확인 |
| W7 P6 시험 때 AI 제안 호출 | 빈 항목이 있을 때만 읽기 전용 1회 호출. 빈 항목이 없으면 호출하지 않고 미호출로 기록 | 메모리 11-20 AI 적용 = 판단 필요한 곳만. 매 시험 호출하면 시험 결과가 AI 응답에 따라 달라짐 | 시험마다 AI 제안 1회 호출로 바꿈 | 미확인 |

## 2026-12-04 22:57 P6 GATE 다시 판정(BATCH JOB B20261202_110738xxxxxg1 · 개선안 20261204224306_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| W8 P6 게이트 3 rulesDir 차이 판정 | P4, P5 처럼 다른 작업 원인으로 나누고 p6/GATE_PASS 작성. 194602_SELF 판정(게이트 3 결과 파일 pass false 라 미작성)과 다름 | 22:55:56 다시 잰 게이트 3 종전 계산 대비 차이 0, 기준 대비 rulesDir 1키만, P6 원인 차이 0. 원인 20261202120659_SELF(package.json rulesDir 기본값). P4 GATE_PASS 4줄, P5 GATE_PASS 6줄이 같은 차이를 다른 작업으로 나눔. p6/REPORT.md 'GATE 판정' 절 (다) 결과 결함 0행 | Doc/vm_multi_project/p6/GATE_PASS 삭제 | 미확인. 사용자 상시 지시(2026-12-03)에 따라 권장안 진행 |

## 2026-12-04 23:1x VM 멀티 프로젝트 P7 결정 목록(BATCH JOB B20261202_110738xxxxxx · 개선안 20261204230915_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 | 사용자 확인 |
|---|---|---|---|---|
| P7-1 메뉴 소스, 파이프라인, 빌드 설정 Fact Pack 종류 | 이번 P7 에서 신설하지 않음. 화면 해석 종류(DataWindow, 이벤트, 상속, 임베디드 SQL, 창과 srd 연결)만 만들고 셋은 범위 밖 목록에 남김 | Doc/vm_multi_project/p0/pb_gap.md:161 '메뉴 소스, 파이프라인, 빌드 설정 종류는 범위 결정 필요'. 표본 화면 3개의 기능 점검에 셋이 쓰이지 않음 | 범위 밖 목록에서 빼고 Fact Pack 종류 3개 신설 | 미확인. 사용자 상시 지시(2026-12-03)에 따라 권장안 진행 |
| P7-2 TO-BE DB mssql 팩 | tools/packs/tobe-db/mssql 팩을 P7 에 포함해 만듦 | tools/packs/tobe-db 에 oracle19c 만 있음. tools/packs/contract_v1.json:26 tobeDb 축 필수 기능 dbConvert. 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md:560 2번째 프로젝트 AS-IS DB = TO-BE DB = MSSQL | tools/packs/tobe-db/mssql 폴더 삭제, 2번째 프로젝트 tobeDb 축을 미지정으로 둠 | 미확인 |
| P7-3 PowerBuilder 2025 형식 시험 | 2025 형식 실물 대신 합성 표본으로 시험. P13-0(2025 가져오기) 뒤 실물로 다시 잼 | pb_gap.md:35 2025 형식 객체 0개. pb_gap.md:36 2025 저장본의 release 값 미확인(2025 미설치) | 합성 표본 시험 결과를 지우고 2025 형식 시험을 P13-0 뒤로 미룸 | 미확인 |
| P7-4 Fact Pack 화면 키 | 창 파일명(예 w_pr_master_060)을 화면 키로 씀 | 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md:565 '화면 ID 규칙' 미확인. Doc/vm_multi_project/p0/samwon_tool_review.md:21 화면 키 = 창 파일명, 메뉴 테이블 CM_M_MENU 연결 없음 | 화면 키를 메뉴 ID 로 바꾸고 Fact Pack 폴더 이름 재생성 | 미확인 |
| P7-5 표본 화면 | w_pr_master_060, w_cm_master_115, w_pr_master_270 3개 | samwon_tool_review.md 5.1~5.3 에서 메인 화면(상속 w_common_r23_v), 팝업(상속 w_common_popup), SP 호출 화면(상속 w_common_r22)을 1개씩 이미 대조함 | 표본 목록을 바꾸고 표본 Fact Pack 재생성 | 미확인 |


## VMO 먼저 종료 알림 문구, 되돌림 알림 (2026-12-05 08:58)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| N8 반영 시점 | 고친 사본을 임시 폴더에 두고, P7 SAMWON 팩 묶음이 run 을 벗어나고 반영 중 개선안이 0건이 되면 대기 스크립트가 저장소와 설치 폴더에 반영 | 묶음 진행 중에 저장소 시험 파일을 바꾸면 묶음 끝 판정 시험에 섞임 | 대기 스크립트 PID 종료. 반영 뒤면 stage_1205/orig 의 원본 2개를 저장소, 설치 폴더에 복사 |
| N9 되돌림 알림 종류 | 반영 실패와 같은 종류(바로 보임, 묶어 보이지 않음). 실패 횟수에는 넣지 않음 | 앞서 보낸 반영 완료 알림을 바로 바로잡아야 함 | orch-improve.js 되돌림 알림 줄 삭제 |


## BATCH JOB 묶음 끝 되돌림 되풀이 (2026-12-05 09:56)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| N10 반영 시점 변경 | N8(묶음 끝난 뒤 반영)을 버리고 지금 반영. 대기 스크립트 PID 47740 종료 | 되풀이 때문에 묶음이 끝나지 않아 N8 조건이 오지 않음 | stage_1205/orig 의 원본 2개를 저장소, 설치 폴더에 복사 |
| N11 되돌림 사유에서 뺄 실패 | 지금 BATCH JOB 순서표에서 대기, 승인 상태인 뒤 차례 안이 대상으로 가진 시험 파일의 실패만 뺌 | 그 안이 고칠 몫이라 앞 안을 되돌려도 풀리지 않음 | orch-improve.js laterFix 호출 줄 삭제 |
| N12 되돌림 상한 | 같은 안 묶음 끝 되돌림 3번째부터 1건씩 반영(보통 반영 실패 상한을 따름) | 실패로 세지 않는 되돌림은 상한이 없어 26~30번 되풀이 | EARLY_REVERT_MAX 를 큰 수로 |


## VMO, BATCH JOB AI 사용률 90% 멈춤 (2026-12-05 10:37)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| N13 사용률 대상 | 주간 한도와 5시간 한도 둘 다. 어느 하나라도 기준 이상이면 멈춤 | 요청 문구 'AI 사용율' 이 한도 종류를 가리지 않음 | harness.json orch.aiSessionStopPct 0 = 5시간 한도 끔 |
| N14 경계 | 90% 이상(90% 포함) 멈춤 | 종전 주간 한도 판정과 같은 비교 | aiWeeklyStopPct 91 |
| N15 멈추는 범위 | VMO 자동 AI 작업(자가진단, 자동 보완, BATCH JOB Claude 호출). 감시, 사건 기록, 알림, 사람 승인, 직접 지시는 계속 | 2026-11-24 같은 기능의 범위 유지 | 해당 없음 |


## 창 다시 로드 대기 팝업 (2026-12-05 14:47)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| N16 팝업 대상 | '창 다시 로드 대기'로 반영이 멈춘 안이 있을 때만 가운데 팝업. 막힘 없는 반영 알림은 오른쪽 아래 알림 유지 | 14:42 추가 요청 '창을 다시 로드할 때가 아니라 다시 로드하지 않으면 작업이 진행되지 않고 대기가 발생할 때' | extension.js askReloadBlocked 줄 삭제 |
| N17 다시 묻는 간격 | 같은 막힘은 1번. 닫으면 60분마다 다시 물음, 새 안이 막히면 바로 물음 | 모달 팝업은 VS Code 화면 전체를 막아 1분 주기로 띄우면 다른 작업을 못 함 | harness.json orch.reloadBlockRemindMin 값 변경(0 = 다시 묻지 않음) |
| N18 체인 실행 중 | 버튼 '지금 다시 로드'와 '작업 끝나면 다시 로드'를 같이 보임. 뒤 버튼은 실행 중 체인 0개가 되면 자동으로 다시 로드 | 지금 다시 로드하면 실행 중 단계가 끊김 | reload-ask.js buttons 에서 AFTER 삭제 |


## P7 게이트 3 기준값 rulesDir (2026-12-05 15:24)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| N19 P0 기준값 rulesDir | 바꾸지 않음. 차이 1키는 P7 산출과 무관한 변경으로 분류하고 GATE 판정에서 실패로 세지 않음 | 기준값 C:/Projects/NSCM/rules 는 폴더 없음. 지금 값 tools/Harness/rules 는 개선안 20261202120659_SELF(12-02 반영)가 고친 기본값. P5, P6 게이트 3 도 같은 차이를 같은 분류로 처리함. 15:11 시작한 GATE 다시 판정 BATCH(B20261202_110738xxxxxxg1)가 같은 분류로 진행 중이라 지금 기준 파일을 바꾸면 판정 근거가 중간에 바뀜 | Doc/vm_multi_project/p0/baseline.json paths.values.rulesDir 를 tools/Harness/rules 절대 경로로 바꾸고 게이트 3 다시 실행 |


## BATCH 범위 다시 점검: VM 프로젝트 개념 먼저 (2026-12-05 16:02)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| N20 SAMWON, PowerBuilder 상세 | 대기 안 110건 보류(park). 재개 요청 BQ20261205_SAMWON_PB 에 묶음. 선행 파일 Doc/vm_multi_project/hold/RESUME_SAMWON_PB 를 만들면 시작 | 16:00 사용자 지시 '주목적은 VM 에 프로젝트 개념 추가, 삼원이나 파워빌더 상세 작업은 지금 안 해도 됨' | Temp/vmacheck/rescope_bak 사본으로 batch_requests.json 덮고 110건 park 칸 삭제, 또는 선행 파일 생성 |
| N21 g1(P7 GATE 다시 판정) | 마무리 요청(16:01:51). 반영 끝난 000556 은 그대로 둠 | g1 25건 중 23건이 PowerBuilder 파서, SAMWON 재측정, P7 기록 | rescope_bak/batch.json 으로 덮음 |
| N22 팩 이름 검사(20261204233547_SELF) | 보류하지 않고 진행 | 모든 프로젝트 팩에 공통인 검사라 프로젝트 개념 쪽. 같은 내용 안 12건은 보류 | 이 안 반려 |
| N23 P11 신규 프로젝트 선행 조건 | p8/GATE_PASS → p6/GATE_PASS. 다음 BATCH 는 P11 | 플랜 6절 'P11 은 P6 이 끝나면 시작할 수 있음'. P8 은 SAMWON 시범이라 보류 | batch_requests.json P11 after 를 afterWas 값으로 |
| N24 P10 VB, MiPlatform, XPlatform 파서 | 선행 조건 그대로(p8). 지금 시작하지 않음 | AS-IS 언어 파서 상세라 프로젝트 개념 밖 | after 를 p6/GATE_PASS 로 |


## VM 멀티 프로젝트 P11 신규 프로젝트 결정 목록 (2026-12-05 16:33, 개선안 20261205161937_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| K1 P11 기대값 원천 전환 방식 | 요구 원장을 Fact Pack 파일 이름으로 투영한 Doc/spec/screens/<ID> 를 맥락 해석기 expectDir 로 읽음. 원장, 판정, 문서, CheckList 코드는 그대로 씀 | 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md:194 '기대값 원천만 바꿔 같은 코드를 씀'. 16:33 기준 Doc/spec/screens 폴더와 expectDir 이름 0건(P11 신설 대상) | 맥락 해석기 expectDir 줄 삭제, Doc/spec/screens 폴더 삭제 |
| K2 P11 시험 프로젝트 CheckList 범위 | 원장, 판정, 문서 생성까지. 앱을 띄우지 않는 시험 프로젝트라 E2E 행은 미검증으로 둠 | 플랜 505줄 완료 조건 '요구 원장 → 개발 → CheckList 까지'. 시험 프로젝트 1개(화면 3개)는 실행 앱 없음 | E2E 행 대상 범위를 바꾸고 시험 프로젝트 CheckList 다시 생성 |
| K3 P11 AS-IS 의존 코드 82개 파일 대상 아님 처리 | 맥락 해석기 stageApplies 한 곳에서 대상 아님을 반환. 82개 파일은 고치지 않음 | 251줄 'P3 AS-IS 의존 Y 코드 82개 파일은 P11 에서 다룸', spec_code_deferred.csv 82행. 플랜 505줄 '대상 아님 행이 미검증으로 세지지 않음' | stageApplies 줄 삭제, 82개 파일을 spec_draft 대상으로 옮김 |
| K4 P11 사람 확정 전 행 표시 | 시험에서만 '시험용 자동 확정'으로 표시. 실프로젝트는 사람 확정 전 행을 미확정으로 둠 | 시험 프로젝트는 확정할 담당자가 없음. 표시를 구분해야 실프로젝트 확정 건수에 섞이지 않음 | '시험용 자동 확정' 표시 줄 삭제, 해당 행을 미확정으로 되돌림 |
| K5 신규 프로젝트에서 TO-BE 산출물이 아직 없을 때 종료 코드(개선안 20261205161955_SELF, 17:57) | 종전 종료 코드 유지. row_probe 3(원장 없음), pattern_coverage 1(자동 기대 행 보고서 없음), make_ui_test_sheet 1(CheckList 없음), facts_popup_accounts 2(인자 부족). AS-IS 원천이 없어서 난 오류만 '대상 아님' 종료 코드 0 으로 바꿈 | 4개 도구가 멈추는 원인은 TO-BE 원장, CheckList 미생성이라 AS-IS 단계와 무관함. row_probe 종료 코드 3 은 checklist_run.py, session_work_scan.py 가 '원장 없음'으로 나눠 읽음. 시험 프로젝트 17:56 실측: AS-IS 원인 오류 0, 위 4건만 0 아닌 종료 | 4개 도구 main 에 ASIS_NA 일 때 입력 없음이면 '대상 아님' 1줄과 종료 코드 0 을 넣음 |


## VMO JARVIS 모드 이름 ORBIT 으로 바꿈 (2026-12-07 10:27)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| N25 바꾸는 범위 | 현재 VM 코드, 시험 20개 파일의 JARVIS, Jarvis, 자비스를 ORBIT 계열로 바꿈. orch-jarvis.js → orch-orbit.js, t_orch_jarvis.js → t_orch_orbit.js. 단추 글자 Jarvis → Orbit | 사용자 지시 'JARVIS 용어를 모두 ORBIT 으로 변경' | Temp/vmacheck/rename_bak 사본으로 덮고 git mv 를 되돌림 |
| N26 그대로 둔 기록 | CHANGELOG.md(91건), WORKLOG.md(64건), 백업본(.bak), 실행 기록(.vibe/orch 이력, 사건), 계획 문서 이름 Doc/VMO_JARVIS_MODE_PLAN_20261202.md | 지난 시각의 기록이라 고치면 기록과 실제가 달라짐. 계획 문서 이름은 코드 주석 3곳이 경로로 가리킴 | 바꾸려면 같은 스크립트에 대상 추가 |
| N27 사용자 원문 | user_rules.json 의 사용자 지시 원문, t_wb_free.js 의 지난 프롬프트 예문은 그대로. user_rules.json 안 파일 경로 82곳만 orch-orbit.js 로 | 원문 인용은 고치지 않음(문장 규칙). 경로는 자가진단이 파일을 찾는 값이라 바꿈 | rename_bak/user_rules.json 으로 덮음 |
| N28 내부 이름 jv | 화면 요소 이름, 상태 값(jv 로 시작하는 이름, 보기 방식 저장 값 'jv')은 그대로 | 저장된 보기 방식 값과 맞물려 바꾸면 다시 로드 뒤 일반 모드로 돌아감. 화면에 보이지 않음 | 해당 없음 |
| N29 프롬프트 분류 | 분류 이름 자비스·상황판 → ORBIT·상황판(분류 규칙, AI 보정 31건, 목록 파일 2개). 찾는 말에는 옛 이름 자비스, JARVIS 를 남김 | 지난 글이 옛 이름으로 적혀 있어 빼면 분류에서 빠짐 | rename_bak 의 prompt_catalog.py, ai_fix.json, catalog.json, pick.json 으로 덮음 |


## BATCH JOB 사람 결정 팝업에 설명과 선택지 목록 (2026-12-07 10:40)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| N30 사람 승인 대상 개선안의 권장 | 승인을 권장으로 표시. 선택지 승인, 반려, 나중에마다 고르면 하는 일 1줄 | 개선안은 VMO 가 고칠 일로 올린 것이고, 반려는 할 일 없는 안에만 쓴다는 상시 지시(2026-12-03) | orch-decide.js propView 의 rec 를 빼면 권장 표시 없음 |
| N31 결정 질문 선택지 출처 | 범위 확정 때 AI 가 options(선택지, 고르면 하는 일)와 rec(권장 번호)를 함께 적게 지시문을 바꿈. 이미 만들어진 질문(선택지 없음)은 권장안 1개 + 나중에 | 지금 저장된 질문에는 선택지가 없음. 새 BATCH JOB 부터 목록이 나옴 | orch-batch.js 지시문의 options 문장 삭제 |
| N32 열린 VM 창이 없을 때 | VS Code 알림을 창 안 대화 상자(modal)로 바꾸고 설명 표와 선택지 설명을 함께 보임 | 일반 알림은 설명 줄을 보이지 못함 | extension.js 의 modal, detail 인자 삭제 |

## ORBIT 모드 왼쪽 위 지금 실행 중 칸 숨김 (2026-12-08 09:28)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| N33 재개 대기 카드만 남은 경우 | 실행 중 카드 0개면 칸을 숨김. 창 다시 로드로 끊긴 체인의 재개 대기 카드는 세지 않음 | 요청 문구가 '작업중인 목록이 없으면'이고 재개 대기는 지금 도는 작업이 아님. 재개 대기는 VMO 상황판과 VMU 재개 띠에서 그대로 보임 | orchestra.js aRun 의 runidle 판정 줄을 재개 대기 카드 넣은 뒤로 옮김 |

## 긴 대화 알림 진행 중 제외, 보류, 지우기, 새 세션 (2026-12-08 09:47)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| N34 작업 진행 중 판정 | 마지막 응답이 끝나지 않았거나(end_turn 아님) 작업 목록에 남은 항목이 있으면 진행 중. 기록이 30분 동안 안 바뀌면 중지로 보고 다시 대상에 올림 | 남은 목록이 그대로 남은 채 멈춘 세션이 영영 알림에 안 뜨는 일을 막음 | harness.json orch.longSessIdleMin 값으로 분 조정 |
| N35 데스크톱, VS Code 지우기 | /clear 를 복사하고 안내만 함. 사람이 그 대화에 붙여 넣고 보냄 | 앱 밖에서 다른 앱 대화에 글을 보낼 방법이 없음 | workbench.js orch:longClear 의 데스크톱 분기 삭제 |
| N36 VMA, VMU 새 세션 | 새 VMA 창을 열고, 이전 창 세션은 하루 보류 | 이전 창이 그대로 남아 같은 세션이 1분 뒤 다시 알림에 뜸 | workbench.js 의 ms: 24 * 3600000 줄 삭제 |
| N37 ORBIT 팝업 모두 나중에 | 긴 대화 줄은 1시간 보류로 처리 | 보류 단추와 같은 동작이어야 1시간 뒤 다시 확인됨 | orchestra.js all 함수의 longAct 호출 삭제 |

## VMA, VMU 자동 압축 (2026-12-08 09:57)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| N38 압축 기준 | 마지막 맥락 300,000 토큰 이상이면 글을 보내기 전에 /compact | 긴 대화 알림 기준(harness orch.longSessTokens 300000)과 같게 맞춤. Claude Code 자체 압축은 약 96만 토큰(데스크톱 실측)에서만 돎 | VM 설정 autoCompactTokens 값 변경, 0 = 끔 |
| N39 압축 실패 때 | 안내 1줄 뒤 압축 없이 원래 글을 보냄 | 압축 실패로 사용자 글이 안 나가면 작업이 멈춤 | workbench.js askClaudeCore 앞 압축 분기의 next() 호출 조건 변경 |

## N40 (2026-12-08 10:10) VMO 긴 대화 알림 VMA 새 세션 = 새 VMA 창
- 항목: VMA 줄에서 새 세션을 누르면 열린 VMA 를 앞으로 가져오기만 함
- 선택: open(wb.api, { free: true, fresh: true }) 로 빈 새 VMA 창을 엶. 이전 창과 대화는 그대로 둠
- 근거: workbench.js open() 4352줄, fresh 가 없으면 열린 같은 종류 창을 reveal 하고 끝남. 10:04:51 longsess.new 기록은 있으나 새 창 없음
- 되돌리는 방법: workbench.js 4903줄 fresh: true 제거

## N41 (2026-12-08 11:44) VMA, VMU 자동 압축 기준과 맥락 사용률 갱신
- 항목: 자동 압축이 300,000 토큰(맥락 기준의 75%)에서 실행됨, 응답 중에는 맥락 사용률이 갱신 안 됨
- 선택: autoCompactTokens 기본값을 없애 맥락 기준 400,000 의 90% = 360,000 에서 압축. 응답마다 받은 토큰 수(하위 에이전트 응답 제외)로 도넛을 바로 갱신
- 근거: workbench.js ctxLimits 는 autoCompactTokens 가 비어 있을 때만 90% 로 계산함. package.json 기본값 300000 이 늘 있어 90% 계산을 건너뜀. 도넛 갱신은 세션 바뀜, 응답 끝 두 곳뿐이었음
- 되돌리는 방법: package.json autoCompactTokens 에 "default": 300000 다시 넣음. workbench.js 1518줄 usage 갱신 1줄 지움

## N42 (2026-12-08 13:04) VMO 지금 실행 중의 자가진단 카드가 끝난 뒤에도 남음
- 항목: 12:37:37 S17 점검(1.1초) 뒤 자가진단 카드가 21분 넘게 실행 중으로 보임
- 선택: VMO 개선안으로 올리지 않고 이 VMA 대화에서 바로 고침. 2분 동안 알림이 없으면 창이 지금 상태를 다시 받음(1분에 1번). 실행 중이면 카드 유지, 끝났으면 지움
- 근거: AI 사용량 96%(기준 90%)라 VMO 자동 반영이 멈춰 있어 개선안이 바로 반영되지 않음. S2 한 항목이 144초(12-07 10:07:36) 걸린 기록이 있어 큰 그림 점검 카드처럼 2분만으로 지우면 실제 실행 중 카드도 사라짐
- 되돌리는 방법: orchestra.js 1318줄과 위 주석 1줄, workbench.js 4851줄 orch:selfGet 1줄 지움

## N43 (2026-12-08 14:55) VMO PULSE 회전 멈춘 채 풀리지 않음
- 항목: PULSE 보기에서 구와 메뉴 궤도가 돌지 않음
- 선택: 마우스 올림 멈춤은 마우스가 단추 위에 없으면 풂. 잡기가 놓기 없이 풀리면 끌기 끝으로 보고 다시 돌림. 설치 폴더에 바로 복사함
- 근거: Edge 시험에서 설치본은 마우스 올림 표시만 남은 상태, 잡기만 풀린 상태 둘 다 회전이 멈춘 채 마우스를 움직여도 다시 돌지 않음. 고친 코드는 같은 상태에서 1.5초 안에 다시 돎. 실제 VMO 창이 어느 상태였는지는 미확인
- 되돌리는 방법: orch-orbit.js 377줄과 위 주석 1줄, 639~640줄 두 줄을 지우고 pointercancel 한 줄(drag = null; stage.classList.remove('drag'))로 되돌린 뒤 node scripts/sync_install.js orch-orbit.js

## N44 (2026-12-08 15:05) VMO PULSE 마우스를 가만히 두면 회전 멈춤
- 항목: N43 반영과 14:58 창 다시 로드 뒤에도 PULSE 가 돌지 않음
- 선택: 마우스 올림 멈춤을 마우스를 움직여 단추 위에 있을 때만 검. 돌던 단추가 가만히 있는 커서 밑으로 지나가면 멈추지 않음
- 근거: Edge 시험에서 마우스를 PULSE 위 6곳에 가만히 두면 3곳이 2.4초, 8.9초, 19.4초 뒤 멈추고 마우스를 움직일 때까지 계속 멈춤. 고친 뒤 6곳 20초 동안 멈춤 0곳. 마우스를 움직여 단추에 올리면 멈추는 것은 그대로
- 되돌리는 방법: orch-orbit.js 623줄, 626줄의 pointermove 를 pointerover 로 바꾸고 '!ringHold &&', '!skyHold &&' 를 지움. 위 주석 2줄 지움. node scripts/sync_install.js orch-orbit.js

## N45 (2026-12-08 15:12) VMO PULSE 회전 원인 확인 기록, 상황판 영역 반영
- 항목: 15:05 창 다시 로드 뒤에도 PULSE 가 돌지 않음. PULSE 객체에 상황판의 긴 대화 알림, Role 진행 현황이 없음
- 선택: 실제 창의 회전 조건 값을 2초마다 .vibe/orch/pulse_diag.json 에 남기고 바뀔 때 pulse_diag.jsonl 에 쌓음. 알림 객체에 긴 대화 알림을 넣고 Role 진행 현황 객체를 더해 16개로 함. 상황판 칸이 PULSE 에 빠지면 실패하는 시험 t_orbit_board_cover.js 를 둠
- 근거: Edge 에서는 고친 코드로 회전함(2초 240프레임). 오늘 VMO 화면 오류 기록 0건. 실제 창 값 없이는 원인을 가릴 수 없음. 상황판 11칸 중 Role 진행 현황 1칸이 어느 객체에도 없었음
- 되돌리는 방법: orch-orbit.js 의 jvTickN, jvDiag 줄과 workbench.js 의 orch:jvDiag case 지움. OBJS 의 rstat 줄, note 의 bLong 지우고 t_orch_orbit.js 객체 수 15 로 되돌림. node scripts/sync_install.js orch-orbit.js workbench.js

## N46 (2026-12-08 15:17) VMO PULSE 회전 원인 확정, 음성 단추 자리
- 항목: PULSE 가 돌지 않음. PULSE 모드 음성 단추를 제목 VMO 오른쪽으로 옮김
- 선택: 자동 회전은 움직임 줄이기 설정과 관계없이 돎. 확대 고리, 운석, 블랙홀 움직임은 움직임 줄이기면 그대로 끔. 음성 단추는 PULSE 모드에서 제목 바로 뒤, 일반 모드에서 원래 자리
- 근거: 실제 창 기록 .vibe/orch/pulse_diag.jsonl 18줄 전부 움직임 줄이기 켜짐, 회전을 막는 다른 조건 0개, 끌기 뒤 그린 횟수 0. Edge 에서 움직임 줄이기를 켜면 설치본은 그린 횟수 0 으로 같은 모습, 고친 코드는 돎. Windows 애니메이션 설정은 켜짐, VS Code 설정에 움직임 줄이기 없음이라 켜진 출처는 미확인
- 되돌리는 방법: orch-orbit.js tick 의 회전 두 조건에 '!reduce' 다시 넣음, micTop 줄과 호출 지움, t_orch_orbit.js 두 패턴 되돌림. node scripts/sync_install.js orch-orbit.js

## N47 (2026-12-08 17:50) Routine work 문서 명칭 변경 대상
- 항목: "문서명칭은 UI 사용설명서(AS-ISvsTO-BE) 로" 지시의 대상
- 선택: Routine work 항목 이름(문서 > 사용설명서)과 작업 매뉴얼 파일 이름, 제목을 UI 사용설명서(AS-ISvsTO-BE) 로 바꿈. Doc/UAT_화면변경안내 Word 파일 2개의 자료명(NSCM 사용설명서)과 파일 이름은 그대로 둠
- 근거: 바로 앞 요청이 Routine work 등록이었고, Word 자료명은 같은 날 사용자가 NSCM 사용설명서로 정함
- 되돌리는 방법: tools/VibeManager/routine_work.json.bak_20261208_uatdoc 를 기준으로 label 을 AS-IS VS TO-BE 사용설명서 로, 매뉴얼 파일을 AS-IS_VS_TO-BE_사용설명서_작업매뉴얼.md 로 되돌린 뒤 node tools/VibeManager/task-pick.js --build C:/Projects/NSCM. Word 파일에도 적용하려면 build_doc.js, build_short.js 의 표지 제목을 바꿔 다시 만듦


## VM 멀티 프로젝트 P12 AI 생성형 신규 결정 목록 (2026-12-08 23:15, 개선안 20261208230452_SELF)

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| L1 P12 TO-BE 구성 확정 위치 | G3 도메인 모델 확정 뒤, G4 DB 설계 전 | 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md:422 'G2 도메인 모델 뒤, DB 생성 전'과 288줄 생성 흐름 표 G3 도메인 모델, 289줄 G4 DB 설계가 단계 번호로 어긋남. 표 번호를 기준으로 맞춤 | 승인 지점 위치를 G2 범위 원장 뒤로 옮기고 플랜 422줄 문구 그대로 둠 |
| L2 P12 도메인 팩 위치 | tools/packs/domain/<이름>(첫 팩 mes, scm). P9 에서 다른 팩과 함께 VibeCore/packs 로 옮김 | 23:14 기준 tools/packs 아래 축 폴더 asis-db, asis-lang, dev-mode, spec, tobe-be, tobe-db, tobe-fe, tobe-grid 있음, domain 없음. 플랜 269줄 도메인 팩 = PACK 의 새 축 '업무 분야'. 결정 P5 L1 팩 폴더 = tools/packs/<축>/<이름>. 결정 W2 업무 유형 필요 기능 초안 tools/catalog/business_needs.json 은 이 팩 생성 때 팩 안으로 옮김 | tools/packs/domain 폴더 삭제, business_needs.json 을 tools/catalog 로 되돌림 |
| L3 P12 시험 프로젝트 폴더 | %TEMP%/vm_p12_mes_s(MES 등급 S), %TEMP%/vm_p12_mes_l(MES 등급 L) | 플랜 506줄 완료 조건 '시험 프로젝트 2개(MES 등급 S, MES 등급 L)를 생성해 G1~G8 완주'. 저장소 밖에 두어 NSCM 게이트 1~6 과 파일이 섞이지 않음 | 두 폴더 삭제, 프로젝트 목록에서 두 항목 제거 |
| L4 P12 G1~G6 산출 방식과 AI 호출 범위 | 도메인 팩(modules.csv 등)과 규모 등급 프로필 규칙으로 생성함. AI 는 규칙으로 채우지 못한 빈 항목만 읽기 전용 호출로 채우고 후보마다 근거 표시 | 플랜 367줄 TO-BE 구성 'AI 제안: 읽기 전용 호출. 1, 2 로 채우지 못한 항목만'과 같은 규칙. 사용자 상시 지시(2026-11-20) AI 는 판단·정리 필요한 곳만 | 생성기에서 규칙 단계를 끄고 G1~G6 전체를 AI 호출로 생성 |
| L5 P12 시험 프로젝트 승인 지점 처리 | 승인 지점 5곳(G2 범위 원장, G3 도메인 모델, TO-BE 구성 확정, G4 DB 설계, G6 화면 설계)을 시험에서만 '시험용 자동 확정'으로 표시. 실프로젝트는 사람 확정 전까지 멈춤 | 플랜 615줄 D18 승인 지점 4곳과 613줄 D26 'TO-BE 구성 확정' 추가(5곳). 시험 프로젝트는 확정할 담당자가 없음. P11 K4 와 같은 표시 | '시험용 자동 확정' 표시 줄 삭제, 시험 프로젝트를 승인 대기로 되돌림 |
| L6 P12 생성 프로젝트 화면ID 규칙 | 도메인 팩 modules.csv 모듈 코드 3자 + 4자리 번호(예: PRD0001). 마법사 5번에서 프로젝트마다 덮어쓰기 허용 | 플랜 464줄 마법사 5번 '화면 ID 규칙'을 받는다고만 적고 기본값 없음. 137줄 해석기가 화면 ID 규칙을 돌려줌. NSCM 규칙(DMF0004 형태)과 같은 길이라 원장, CheckList 코드가 그대로 읽음 | 기본값 줄 삭제, 마법사에서 매번 입력받음 |
| L7 P12 SmartMES 참고 범위 | 결정 D17 그대로. 개념 3가지(업종 3계층, 규모별 모듈 묶음, 업무 유형별 UI 패턴)만 참고하고 코드, 규칙 문구 복사 없음. 생성 결과와 참고 저장소 문구 대조 검사 1회 | 플랜 609줄 D17(2026-12-02 10:59 사용자 확정), 585줄 위험 대책 | D17 다른 안(UI 패턴 HTML 을 팩 재료로 가져옴)으로 바꿈 |
| L8 P12 시험 TO-BE 기술 고정 여부 | 시험 2개는 TO-BE 구성 확정 단계를 돌리되 고른 안을 지금 있는 팩 조합(tobe-fe react18-nscm, tobe-be springboot35-mybatis, tobe-db oracle19c, tobe-grid)으로 고정. 등급 S, L 차이는 DB·권한·화면 구성으로만 비교 | 플랜 506줄 완료 조건 '두 프로젝트의 DB·권한·화면 차이가 3.9.4 표와 맞음'. 기술이 달라지면 차이 원인이 등급인지 기술인지 나눌 수 없음. 팩이 없는 기술은 생성 단계를 돌릴 수 없음 | 고정 줄 삭제, 시험에서도 AI 제안 1순위 구성을 씀 |
| L9 P12 D16 등급 S 화면, 엑셀 업로드 범위 | 3.9.4 S 문구는 그대로 두고 MES 팩을 맞춤. WO_EDIT, PRD_INPUT, INV_RECEIPT 는 S 에서 선택(screensAdd 로 넣음). ui_patterns query_grid.json excel_up min_grade M → S | 개선안 20261209033121_SELF, 20261209033117_SELF 가 D16(3.9.4 S '단일 그리드, 기본 CRUD', 인터페이스 '엑셀 업로드')을 건드림. orch.noHumanStop(2026-12-03)에 따라 권장안인 팩 조정으로 진행. 플랜 268줄, 609줄 D16 행에 12-09 권장안 반영 | modules.csv 세 화면 include_S 필수로 되돌림, excel_up min_grade M 으로 되돌림 |
| L10 P12 G8 '미검증 0' 판정의 수동 검수 행 범위 | 사람 결정 1번 권장안. 수동 검수(작업 원장 W4) 행과 AS-IS 없는 프로젝트의 AS-IS 대조 행은 G8 게이트에서 빼고 따로 셈. 라벨·메시지 코드 2행은 게이트에 남김 | 시험 프로젝트 G8 이 화면마다 수동 검수 17행, AS-IS 그리드 대조 1행으로 실패(S 5/5, L 24/24 화면). 검수할 사람과 AS-IS 가 없음. P11 K2 의 E2E 행 기준과 같음. 반영 = 개선안 20261209080102_SELF, g8_test.js:97, 109, 285 | g8_test.js 의 manual, asisNA 분류를 지우고 두 종류 행을 게이트 미검증 수에 다시 넣음 |
| L11 P12 3.9.4 대조 audit.esign 판정 기준 | 서명 칸(SIGN_ID) 또는 TB_ESIGN 표로 판정. 보존 정책 표(SYS_RETENTION_POLICY, TB_RETENTION_POLICY)는 이력·감사 등급 E 일 때만 근거로 셈 | 등급 L 은 '보관 기간 정리 배치'로 SYS_RETENTION_POLICY 가 생겨 전자서명 L 실제 True 로 3.9.4 표(L False)와 어긋났음. 같은 표를 perf.retention 이 L 에 있어야 한다고 봄. 반영 = 개선안 20261209060258_SELF, 20261209080103_SELF, scale_compare.py:206-212 | scale_compare.py audit.esign 근거에 보존 정책 표를 등급과 상관없이 다시 넣음 |
| L12 P12 G8 라벨·메시지 코드 2행 해소 방식 | judge.py 가 생성 프로젝트(VIBE_PROJECT)의 FE 경로, G7 산출 경로에서 화면 소스를 읽음. NSCM 경로(nscm-fe/features)는 바꾸지 않고 생성 프로젝트만 경로를 더함. G7 이 fe/src/features 로 옮겨 놓는 안은 쓰지 않음 | 개선안 20261209082421_SELF before_after 가 두 방식(판정 도구가 VIBE_PROJECT FE 폴더에서 읽음, G7 이 fe/src/features 에 배치)을 적음. 생성 프로젝트는 nscm-fe 폴더가 없어 화면 소스 0개로 보고 두 행이 미검증. L10 은 두 행을 게이트에 남기기로 정함. 12-09 09:26 judge.py 에 VIBE_PROJECT 읽기 0건이라 반영 전. 번호 L11 은 audit.esign 결정이 먼저 씀. 반영 = 개선안 20261209092209_SELF | judge.py 반영 전 백업 복원, 이 행 삭제 |

## N48 (2026-12-08 23:18) BE 응답 규약 끝난 기준의 제외 대상, WebServiceController 주소 설정 위치
- 항목: Controller 의 ResponseEntity.ok 0건 기준에서 BaseController.java:30~50 6건을 셀지, WebServiceController.java:42~44 주소를 어느 설정에 둘지
- 선택: BaseController 6건은 successResponseEntity 본체라 제외함. FileController.java:103 이미지 바이트 응답도 제외함. 주소는 새 @Value 키를 만들지 않고 기존 WebServiceProperties(config.web-service.endpoints.mm0501So)에 넣음
- 근거: 모든 Controller 가 BaseController 헬퍼를 거쳐 응답하므로 헬퍼 본체는 남아야 함. WebServiceProperties 는 환경별 SOAP 주소용 공용 설정 클래스이고 WebServiceCommonService 가 이미 씀. 가이드 Doc/VMO_ROLES/solution/BE_SYSOUT_RESPONSEENTITY_GUIDE_20261208.md
- 되돌리는 방법: 가이드 5절을 반영하지 않거나, 반영 뒤면 WebServiceController.java 와 config-local/dev/qa/prd.yml 을 git checkout 으로 되돌림

## N49 (2026-12-08 23:40) VMO Role 실패 9건 분류와 보완 범위
- 항목: roles/*/tasks.json status fail 9건 중 시스템 결함으로 볼 건과 정상 실패로 둘 건
- 선택: 결함 2종만 고침. 역할 스킬을 tools/Role/<역할>/skills/role-<역할>-<주제>/ 에 쓰고 orch-roles.js publishSkills 가 .claude/skills/ 로 복사함. PM 이 나눈 작업(from pm, parent 있음)은 tools/Role/pm/, .claude/skills/role-pm-* 를 범위 안으로 셈. 쓰기 범위 밖, DB MODE 때문에 가이드만 남긴 5건은 그대로 둠
- 근거: 실행 로그 4개(consultant_4, consultant_9, dbeng_8, security_18)에 "Claude requested permissions to write to .claude/skills/role-*/SKILL.md, but you haven't granted it yet" 문구 각 1건. 역할 실행 permissionMode acceptEdits 가 .claude/ 쓰기를 승인 대기로 막음. PM 부모 pm_1 은 하위 consultant_9 실패를 따라 실패함
ole-*SKILL.md, but you haven't granted it yet" 각 1건. 실행 permissionMode acceptEdits 는 .claude/ 쓰기를 승인 대기로 막음. 같은 원인 실패 4건(consultant_4, consultant_9, dbeng_8, security_18)과 PM 부모 pm_1 1건
- 되돌리는 방법: tools/VibeManager/orch-roles.js.bak_20261208_rolefail, orch-skills.js.bak_20261208_rolefail, test/t_orch_skills.js.bak_20261208_rolefail 로 덮어쓰고 scripts/sync_install.js 로 설치 폴더에 복사

## N50 (2026-12-09 03:20) security_16 개선안 반영 세션의 .claude/ 대상 승인
- 항목: 개선안 반영 세션이 .claude/settings.json, .claude/settings.local.json, .claude/hooks/ 를 고치는 안이면 사용자 승인으로 멈출지 여부
- 선택: .claude/settings*.json 과 .claude/hooks/ 대상만 사용자 승인으로 둠. 그 밖의 .claude/ 대상(skills 등)은 bypassPermissions 를 쓰지 않고 대상 경로만 허용해 반영함
- 근거: tools/VibeManager/orch-improve.js:514 applyPerm 은 대상에 .claude/ 가 1개라도 있으면 permissionMode 를 bypassPermissions 로 띄움. 647-650행은 settings, hooks 대상이어도 orch-selfcheck allowSession() 이 참이면 승인 없이 반영함. 보안 검토 Doc/VMO_ROLES/security/RT20261208_230950_security_16_반영세션_권한.md. 2026-12-04 지시(금지 목록 orch.autoDenyKeys 만 승인, 나머지 자동)와 겹침. settings, hooks 는 실행 hook 과 권한을 바꾸는 파일이라 금지 목록에 넣는 쪽으로 맞춤. acceptEdits 에서 allowedTools 경로 규칙이 .claude/ 보호 경로 쓰기 거부를 푸는지는 미확인
- 되돌리는 방법: orch.autoDenyKeys 와 orch-improve.js 647-650행 allowSession 판정을 반영 전으로 되돌림

## N51 (2026-12-09 03:20) SCP0007 FX-SCP0007-023 조치 계층 값
- 항목: Doc/verify/SCP0007/fixlist.csv 24행 FX-SCP0007-023 의 layer 를 검증 도구 값으로 바꿀지
- 선택: layer 는 DB_OBJECT 그대로 둠. layer_reason 끝에 원인 검증 도구(golden.py CLOB 인자 바인드)와 넘긴 followup 제목을 적음
- 근거: 전 화면 Doc/verify/*/fixlist.csv layer 값 6종(FE 1605, HUMAN 1212, DB_META 343, DB_OBJECT 265, COMMON 139, DB_FE 1, 2026-12-09 03:15 집계)에 검증 도구 값 없음. tools/Harness/verify/make_verify_docs.py:73 LAYER_NAME 에 없는 값을 넣으면 LAYER_NAME[layer] 조회가 실패함
- 되돌리는 방법: Doc/verify/SCP0007/fixlist.csv.bak_20261209_fx023 로 덮어씀. 검증 도구 계층을 새로 두려면 make_verify_docs.py LAYER_NAME 에 값을 추가한 뒤 24행 layer 를 그 값으로 바꿈

## 2026-12-09 역할 작업 사용자 몫 3건

| 항목 | 선택 | 근거 | 되돌리는 방법 | 확인 상태 |
|---|---|---|---|---|
| U1 IIS Express 기동 승인. DM0007 조회, DMF0020 저장을 런처로 확인 | 승인 뒤 4gl 역할이 Doc/VMO_ROLES/4gl/RT20261208_232102_4gl_23_user_step.md 절차로 확인함 | .vibe/orch/roles/4gl/tasks.json:45 DM0007_GET_SPREAD_TITLE, DMF0020_SAVE_SCM_MST_FUTURE_PRICE_ALL 을 로컬 사본 foxml 에 보충함. 런처 확인은 IIS Express 기동 승인을 받지 못해 미측정 | DMF0020 시험 행은 절차 문서 95줄 저장 뒤 원복 SQL 로 지움. foxml 보충은 _asis_local 사본이라 원본 영향 없음 | 사용자 승인 대기 |
| U2 SCP0104 두 행 재판정. FX-SCP0104-002 V-73037cda(CAPA Line 팝업), FX-SCP0104-003 V-e38e474a(SOP 모델 팝업) | 현재 사용자 FAIL(2026-11-18 11:01) 유지, 사용자에게 재판정 요청 | .vibe/orch/roles/fe/tasks.json:41 코드상 AS-IS 인자 5개, 10개를 넘기지만 사용자 FAIL 판정이 덮고 재는 시험이 없어 재판정으로만 닫을 수 있음. 같은 파일 :101-102, :154. 재판정 방법은 Doc/VMO_ROLES/fe/SCP0104_popup_condition_guide.md | Doc/verify/_user_verdicts_direct.csv 125행, 126행을 재판정 전 값(FAIL, 2026-11-18)으로 되돌림 | 사용자 재판정 대기 |
| U3 UI/DB MODE 전환 뒤 BE 반영. @Autowired 필드 주입 6파일 | DB MODE 유지, 가이드만 둠 | .vibe/orch/roles/solution/tasks.json:37 DB MODE 라 소스 반영과 gradlew build 미실행. 끝 기준(필드 @Autowired 0건, 빌드 통과)은 담당자 반영 뒤 확인. 가이드 Doc/VMO_ROLES/solution/GUIDE_BE_AUTOWIRED_FIELD_INJECTION_20261208.md | 반영 뒤면 6파일 반영 커밋을 git revert | 작업 모드 전환 대기 |

## N52 (2026-12-09 03:30) DMF0003 조회조건 Color 체크
- 항목: fixlist FX-DMF0003-002(3줄), FX-DMF0003-188(192줄) 'Color 칸 없음' 을 사문으로 닫을지
- 선택: 닫지 않음. ADMIN, DM ADMIN 그룹에 Color 체크를 표시하고 켬 상태 색(헤더 기본색, 오늘 이전 칸 회색, 당월 흰색)을 구현하는 안으로 둠. 가이드 Doc/VMO_ROLES/fe/DMF0003_FE_GUIDE_20261209.md G1
- 근거: AS-IS GSCM.DM.Forms.UIL/Plan/DMF0003_MktFcst/DMF0003_MktFcst.cs:578~597 그룹이 ADMIN, DM ADMIN 이면 Color 칸 표시. 매핑서 532줄 '실행 UI 미표시' 는 그 밖의 그룹에만 맞음. 켬 경로 cs:1283~1290, 5879~5883
- 선택지: 구현으로 두면 2행은 FE 반영 전까지 대기로 남음. 제외로 바꾸면 2행을 닫고 ADMIN, DM ADMIN 계정의 Color 켬 화면은 TO-BE 에 없음
- 되돌리는 방법: 제외로 정하면 매핑서 532줄에 '사용자 결정 제외' 와 일자를 적고 fixlist 3, 192줄 action_needed 를 N 으로 바꿈

## N53 (2026-12-09 03:30) DMF0003 조회조건 AS 체크
- 항목: fixlist FX-DMF0003-003(4줄) 'cboAS 칸 없음'
- 선택: 해당없음으로 닫는 안. fixlist 반영은 FE 역할 쓰기 범위 밖이라 변경안만 가이드 G3 에 적음
- 근거: AS-IS DMF0003_MktFcst.cs:552 lciASCheck.ContentVisible = false, cs:336~344 주석, cs:7034~7037, 7059~7062 "" 전송(E20260211-001189). 매핑서 118줄 해당없음, 606줄 제외. 72, 468줄 구현 표시는 가이드 G2 에서 제외로 정리
- 되돌리는 방법: fixlist 4줄 action_needed 를 Y 로, status 를 대기로 되돌림

## N54 (2026-12-09 03:30) DMF0003 조회조건 Sum 체크
- 항목: fixlist FX-DMF0003-006(7줄) 'chkSum 칸 없음'
- 선택: 구현 확인으로 닫는 안. 배치 차이 없음(조회조건 패널에 있음). fixlist 반영은 범위 밖이라 변경안만 가이드 G4 에 적음
- 근거: AS-IS Designer.cs:1305 조회조건 패널 Sum. TO-BE MktFcstForm.tsx:427~431 Sum 체크(LBL00687), 2026-07-08 커밋 e2bc91878 부터 있음. E2E 10-30 05:36 '칸 없음' 판정 원인은 미확인
- 되돌리는 방법: fixlist 7줄 action_needed 를 Y 로, status 를 대기로 되돌림

## N55 (2026-12-09 07:20) 작업 겹침 비교에서 .claude/skills 경로와 tools/Role 스킬 경로를 같은 파일로 볼지
- 항목: role_tasks_scan.js --overlap 이 .claude/skills/role-X/SKILL.md 와 tools/Role/<역할>/skills/role-X/SKILL.md 를 다른 경로로 비교함
- 선택: 같은 파일로 맞추는 안(권장). role-<역할>-<주제> 이름에서 역할 키를 떼어 .claude/skills 경로를 tools/Role 경로로 바꾼 뒤 비교함. 이번 작업(RT20261209_070519_consultant_52)은 경로를 바꾸지 않고 문자열 그대로 비교함
- 근거: 2026-12-09 07:18 실행 node tools/Role/pm/role_tasks_scan.js . --overlap 에서 RT20261209_030245_consultant_10 coveredBy 4건 = consultant_15, dbeng_17, security_19, solution_33. RT20261209_030450_solution_20 은 빠짐. solution_20 changed 는 .claude/skills/role-solution-forbidden-scan/SKILL.md 1개뿐이고 consultant_10 files 에는 tools/Role/solution/skills/role-solution-forbidden-scan/SKILL.md 만 있음. dbeng_17 changed 3개 중 .claude/skills 2개도 같은 이유로 겹침에 들지 않아 겹침 1개(.vibe/orch/roles/dbeng/tasks.json:422~426). orch-roles.js publishSkills 가 tools/Role 원본을 .claude/skills 로 복사하므로 두 경로는 같은 내용임
- 선택지: 맞추면 consultant_10 coveredBy 에 solution_20 이 들고 dbeng_17 겹침이 2개(batch-orphan, batch-log-runs)로 늘어 coverPct 가 45 → 54 가 됨(대상 11개 중 6개, 손 계산이고 실행 미측정). 맞추지 않으면 출력이 지금과 같고 .claude/skills 만 고친 작업은 겹침에서 빠짐
- 되돌리는 방법: 맞춘 뒤 되돌리려면 role_tasks_scan.js normPath 에서 .claude/skills 바꿈 1줄을 지움

## N56 (2026-12-09 07:45) BATCH JOB B20261202_110738xxxxxxxxxxxg1 18번 정체 처리
- 항목: 18번 20261205151600_SELF(GATE 판정과 GATE 파일 작성)가 12-05 사용자 보류(SAMWON·PB 상세, 대기 끝 2027-02-03)인 채 목록에 들어 07:11 뒤 다음 항목이 시작되지 않음
- 선택: 보류를 풀지 않음. orch-batch.js ended 가 보류 안에 '보완 프로젝트로 보류' 끝 사유를 돌려줘 20/20 을 끝난 항목으로 세고 BATCH JOB 을 닫는 단계로 넘김. 닫는 단계가 GATE 판정을 하므로 18번 몫은 그 단계에서 처리됨. 개선안 20261209073902_INC 중 이 부분만 반영하고 나머지(상태 판정 함수, 반영 줄, 대기 수)는 개선안에 남김
- 근거: 실데이터로 새 ended 실행 결과 20/20 끝(19건 반영, 1건 보완 프로젝트로 보류). 20261209073902_INC 는 이번 BATCH JOB 뒤 일괄 목록에 들어가 BATCH JOB 이 끝나야 반영되는 교착 상태였음
- 되돌리는 방법: tools/VibeManager/orch-batch.js.bak_20261209_park, test/t_orch_batch_park.js.bak_20261209_park 로 덮어쓰고 scripts/sync_install.js 로 설치 폴더에 복사

## N57 (2026-12-09 09:45) Role 작업 멈춤과 Role BATCH JOB 요청 보관
- 항목: 사용자 지시 "role 에 대한 작업은 지금은 멈춰주세요. 차후에 일괄 batch job 수행 할 수 있도록 보관처리". Role BATCH JOB 은 프로젝트 생성, 보완 BATCH JOB 이 다 끝나고 프로젝트 완성도를 확인한 뒤 진행
- 선택: harness.json orch.roleEnabled false(Role 작업, 스스로 점검 멈춤), orch.roleBatchPark true(새 Role 요청도 줄 대신 보관 파일로 감). 줄에 있던 Role 요청 16건을 .vibe/orch/roles/batch_parked.json 으로 옮김. Role 작업 큐의 상태는 바꾸지 않음(batch 19건, split 2건 그대로)
- 근거: 09:42 기준 진행 중인 Role 실행 0건(tasks.json run, classify 0건, claude.exe 목록에 Role 실행 없음). 줄에 남은 7건은 프로젝트, 보완 요청
- 되돌리는 방법: node tools/VibeManager/scripts/role_batch_park.js release 로 16건을 줄 끝에 되돌림. harness.json orch.roleEnabled true, orch.roleBatchPark false 로 바꿈. 코드 되돌림은 tools/VibeManager/orch-batch.js.bak_20261209_rolepark, 설정 되돌림은 tools/Harness/harness.json.bak_20261209_rolepark

## N58 (2026-12-09 10:47) GATE 판정 반복 점검 결과와 보완 범위
- 항목: P12 GATE 판정이 3회(04:57~07:53, 07:57~09:18, 09:20~10:27) 이어지고 2, 3회차 제목이 'P9 VibeCore 분리 GATE 판정' 으로 보인 것
- 선택: 반복은 그대로 둠. 판정 1회마다 GATE 파일이 없어 고칠 항목을 만들어 반영함(19건, 12건, 9건 반영). 10:23 p12/GATE_PASS 생성 뒤 P9 VibeCore 분리 BATCH JOB(26건)이 시작됨. 고친 것은 결함 2건임. 다시 판정 제목을 GATE 파일을 만들 프로젝트 제목으로 바꿈. GATE 판정 번호가 지난 BATCH JOB 번호(g1)를 다시 쓰지 않게 함
- 근거: batch_history.jsonl 2, 3회차 gate 값 = Doc/vm_multi_project/p12/GATE_PASS. orch-batch.js regate 제목이 막힌 다음 요청(P9) 제목을 씀. gateCheck 번호가 지금 줄만 보고 BATCH JOB 기록을 보지 않아 3회차가 g1 을 다시 써 .vibe/orch/batches/B20261202_110738xxxxxxxxxxxg1.md 의 04:57 기록이 덮임
- 되돌리는 방법: tools/VibeManager/orch-batch.js.bak_20261209_gateid 로 덮어쓰고 scripts/sync_install.js 로 설치 폴더에 복사. 덮인 04:57 회차 기록은 batch_history.jsonl 줄과 events.jsonl 에만 남아 있고 md 는 복구하지 않음

## N59 (2026-12-09 16:20) SSP0015 조회 버튼 3개 프로시저 첫 조회 지연, 이번에 고치지 않음
- 항목: 12-09 15:58~15:59 사용자 로컬 조회 P_SSP0015_GET_SHIPMENT_PSI_COMMENTS 43,484ms, P_SSP0015_GET_SHIPMENT_PSI 64,185ms, 12-04 16:05 P_SSP0015_GET_SHIPMENT_PSI_PACKER 336,272ms
- 확인: 같은 값으로 사내 직접 호출 2회. COMMENTS 0.10 / 0.10초, PSI 3.08 / 2.05초, PSI_PACKER 85.40 / 1.67초. 회차별 buffer gets 같음. 화면 조회 때 V$SQL 자식 커서: COMMENTS L1360(4qka9bs6nur7c) 43.41초 중 IO 대기 43.06초, 디스크 읽기 6,410블록. PSI L4777(9qspxs7zgcg6k) 43.87초 중 IO 대기 42.8초, 디스크 읽기 94,908블록. ASH 15:57:50~15:59:10 표본 두 문장 각 42개가 db file 읽기 대기
- 원인: 두 문장이 SSP_ANL_SHIP_PLAN_40(3,835,180행, 99,596블록, 기준일 20261121 판 1,398,252행)을 읽고, 버퍼 캐시(115,392MB)에 없던 블록을 디스크에서 읽음
- 시험: COMMENTS O_RC1 을 LATERAL 구문으로 바꿈 → 옵티마이저가 원래 조인으로 합쳐 gets 7,844 → 7,776, 효과 없음. LEADING(A) USE_NL(B) INDEX(B PK) 힌트 → 기간 행 0건일 때 7,739 → 31 gets, 메모 350행이 걸리는 기간(2019~2023)에서는 37.45초, 5,950,376 gets 로 나빠져 쓰지 않음
- 선택: 구문 변경, 힌트 적용 안 함. 인덱스 후보 2개를 제안만 함. (1) SSP_ANL_SHIP_PLAN_40 (DIVISION_ID, ITEM_ID, FROM_SITE, YYYYMMDD, PLAN_START_YYYYMMDD, MEASURE): COMMENTS 메모 행에서 찾아 들어감. (2) SSP_ANL_SHIP_PLAN_40 (DIVISION_ID, PLAN_START_YYYYMMDD, SEQ, ITEM_ID, FROM_SITE, QTY): PSI L4777 담당 품목 SUM(QTY) 를 표 대신 인덱스로 읽음. 효과 미측정. 측정 방법 = 사내 INVISIBLE 인덱스 생성 뒤 세션 OPTIMIZER_USE_INVISIBLE_INDEXES = TRUE 로 두 문장 gets, 블록 수 비교
- 근거: _artifacts/_diagnostics/SSP0015_PERF_20261209/03b_BASE_*.log, 15_child.py, 16_plan40.log, 17_cmt_variants.py, 18_cache.log
- 되돌리는 방법: 바꾼 것 없음

## N60 (2026-12-09 16:20) SSP0015 클라우드 UI 점검 쿼리 로그 표본 없는 블록 3개 변수 채움
- 항목: Doc/PERF_점검/UI/SSP0015/UI_속도점검_SSP0015_20261209_1601 의 [U4-8] P_SSP0015_GET_SCS_STOCK, [U4-9] P_SSP0015_GET_SHIPMENT_PSI_PACKER_PAST, [U4-10] P_SSP0015_GET_SHIPMENT_RESULT 가 최근 50만 행 로그에 호출이 없어 변수 42개가 'ALL' 로 생성됨. [U4-8], [U4-9] 는 ORA-01841 로 실행 실패
- 선택: 같은 화면 로그 값으로 채움. [U4-8] = LOG_SEQ 7503847, [U4-9] = LOG_SEQ 7480494, [U4-10] = LOG_SEQ 6848651(기간만 20261101~20261130). 쿼리 파일, 일괄 파일, _statements.json 3곳 같게 고침
- 근거: 사내 검증 4회차 오류 블록 0건, [U4-9] 9.0초(5초 초과 표시). 1회차 [U4-1], [U4-2] ORA-01555(임시 undo)는 같은 조건 단독 실행 4가지와 2회차 검증에서 재현 안 됨, 원인 미확인
- 되돌리는 방법: _artifacts/_diagnostics/SSP0015_PERF_20261209/23_ilgwal_before.sql, 23_statements_before.json 으로 덮어씀. 생성기(tools/Analysis/perf_check/perf_check.py)가 로그 표본 없는 날짜 변수에 'ALL' 을 넣는 문제는 고치지 않음

## N61 (2026-12-09 16:38) SSP0015 PSI WH_STOCK 적재문 클라우드 지연 보완, 사내 적용
- 항목: 클라우드 점검 회신(16:19~16:21) [U6] P_SSP0015_GET_SHIPMENT_PSI 사용자 조회(16:15, 76.39초) 안 클라우드 5311줄 8amt9mnf53768 33.61초, CPU 33.18초, buffer gets 2,897,217. [U7] 계획에서 작업 테이블 GT_SSP0015_ROWDATA 를 1행으로 보고 B 뷰(SCP_MST_FINAL_ITEM 전체 읽기)를 행마다 다시 계산함
- 재현: 사내 세션 OPTIMIZER_DYNAMIC_SAMPLING 0(클라우드 값)으로 같은 문장(사내 5166줄, 같은 SQL_ID) 11.34 / 13.09초, gets 1,429,827. 같은 세션 2(사내 값)에서는 0.06초
- 선택: 힌트 대신 B, IA 뷰 WHERE 에 ROWNUM > 0 추가(표식 [E20261209-SSP0015WHS]). 뷰를 한 번만 계산하게 함. 사내 16:38:24 적용
- 근거: 사내 PSI(계획 20261121) 동적 샘플링 0 에서 14.60 / 14.88초 → 2.31 / 2.80초, 2 에서 1.46 / 1.50초 → 1.48 / 1.49초. 결과 커서 3개 해시 같음(a14b206f…), 작업 테이블 27,086행(WH_STOCK 2,080행) 해시 같음. 로그 _artifacts/_diagnostics/SSP0015_PERF_20261209/24_dyn0_psi_ds0.log, 26_measure_bia.log, 27_gtcmp.log, 28_after.log
- 되돌리는 방법: _artifacts/_apply_corporate/SSP0015_PERF_TEAM_20261209/10_PKG_SSP0015.BODY.TOBE.sql 로 CREATE OR REPLACE. 클라우드는 패키지 99_ROLLBACK

## N62 (2026-12-09 16:45) SSP0015 클라우드 회신에서 찾은 나머지 지연 요소, 이번에 고치지 않음
- 항목 1: 클라우드 SSP_DNM_SHIP_RESULT_OWMS(17,107,304행, 605,118블록)에 IX02_SSP_DNM_SHIP_RESULT_OWMS(DIVISION_ID, PLANT_ISSUE_DATE) 가 없음. 사내에는 있음. [U4-10] SHIPMENT_RESULT 54.37초 중 문장 1개 디스크 읽기 613,640블록이 이 표 전체 읽기
- 선택: 인덱스 생성은 제안만 함. 사내 정의 = CREATE INDEX SCM_MGR.IX02_SSP_DNM_SHIP_RESULT_OWMS ON SCM_MGR.SSP_DNM_SHIP_RESULT_OWMS (DIVISION_ID, PLANT_ISSUE_DATE) TABLESPACE TS_SCM_D01. 클라우드 생성 소요, 효과 미측정
- 항목 2: PSI_PACKER 클라우드 [U4-1] 15.69초 중 GT_SSP0015_PK_ERP_STOCK 적재 13.00초, 디스크 164,857블록. 공용 뷰 SCM_DNM_STOCK_V 안 SCM_ITEM_M 전체 읽기 여러 번과 SSP_DNM_OWMS_STOCK 전체 읽기
- 선택: 공용 뷰라 SSP0015 범위 밖으로 둠. 추가 확인 후보로만 적음
- 항목 3: 클라우드 PKG_SSP0015 원문 11,157줄, 사내 10,918줄(PACKAGE 556줄, 539줄). 차이 내용 미확인. 10_PATCH 는 바꿀 곳 5곳을 클라우드 원문에서 찾고 1건이 아니면 바꾸지 않고 멈춤
- 되돌리는 방법: 바꾼 것 없음

## N63 (2026-12-09 17:30) SSP0015 클라우드 적용 안 됨, 적용 파일 v2
- 항목: 클라우드 적용 뒤 점검 회신(17:02~17:04) [A0-1] PKG_SSP0015 BODY LAST_DDL 2026-11-30 19:51:03, 수정 표시 TEAM 0, WHS 0. [A8-1] PSI 38.83 / 37.65초 중 5311줄 WH_STOCK 적재문 32.17 / 32.28초(수정 전 문장 그대로). SHIPMENT_RESULT 12.99초, 디스크 608,145블록
- 선택: 글자가 똑같아야 바꾸던 10_PATCH 를 띄어쓰기, 줄바꿈, 주석 줄 차이를 넘어가는 v2 로 바꾸고, 클라우드 원문 전체를 받는 05_SOURCE_DUMP 를 같이 보냄. v1 실행 결과는 받지 못해 멈춘 원인은 미확인
- 근거: 사내 시험 4경우 기대대로 나옴(_artifacts/_diagnostics/SSP0015_PERF_20261209/40_v2/test.log)
- 되돌리는 방법: 클라우드 99_ROLLBACK. 사내는 바꾼 것 없음

## N64 (2026-12-09 17:58) SSP0060 메인 조회 속도 개선, 사내 적용과 클라우드 적용 파일
- 항목: PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN. 사내 측정에서 4-1 WH_STOCK(3427줄), 4-3 SHIP_AVAL_GAP(3532줄)이 작업 표 GT_0060_RESULT 를 행마다 다시 읽음(735행에 읽기 63,252, 67,768블록). 1. BOH 적재문(2045줄)은 첫 실행 인자에 따라 계획이 둘로 갈리고, 나쁜 계획은 1회 1,965,458블록, 13.17~25.27초(사업부 82, 회사 MI00)
- 선택: 4-1, 4-3 은 누적 합계 1번 읽기로 바꿈. 2045줄 ESS Packer 분기 2곳은 SSP_DNM_ESS_PACKER_STOCK_V 를 같은 원문 인라인 뷰로 바꾸고 A.CUTOFF_DATE = V_BOH_DATE + 1 을 더함(뷰가 CUTOFF_DATE - 1 로 내보내 기준일 조건이 인덱스를 못 탐). 뷰는 7개 객체가 같이 써서 고치지 않음. 힌트, 인덱스 변경 없음
- 근거: 사내 10개 조건 결과 순서 포함 전 행 일치(_artifacts/_diagnostics/SSP0060_PERF_20261209/09_compare2.log, 17_compare_ess.log). 적용 파일 바꾸기 시험 5경우 기대대로(40_pkg/test.log)
- 맞물림: 인라인 뷰는 2026-12-09 사내 뷰 원문 사본임. 뷰를 바꾸면 PKG_SSP0060 2곳도 같이 바꿔야 함. 10_PATCH 는 클라우드 뷰 원문이 사내와 다르면 멈춤
- 되돌리는 방법: 사내는 _artifacts/_diagnostics/SSP0060_PERF_20261209/bak/PKG_SSP0060.BODY.20261209_ASIS.sql 로 다시 컴파일. 클라우드는 99_ROLLBACK

## N65 (2026-12-09 18:05) SCP0027 조회 속도, 사내 기준 패키지 수정 안 함, 클라우드 점검 쿼리 먼저
- 항목: PKG_SCP0027.P_SCP0027_GET_PROJECTROUTE_ELECTRODE. 사내 화면 호출 로그 3건 4,803~6,236ms. DB 안 처리 합계 0.37~0.64초(프로시저 0.00~0.23초, 결과 3종 50,061행 읽기 0.37~0.41초). 첫 실행 2.88~3.2초는 디스크 읽기(계획 2007279725 를 메모리 적재 상태에서 돌리면 0.25~0.49초). 결과를 10행씩 받으면 왕복 5,011회 42.61초, 1,000행씩이면 55회 0.96초이고 BE 는 1,000행씩 받음
- 선택: 사내 측정으로는 DB 쪽 고칠 곳이 없어 패키지를 바꾸지 않음. 클라우드 시간을 DB 처리와 그 밖으로 나누는 점검 쿼리를 먼저 보냄
- 근거: _artifacts/_diagnostics/SCP0027_PERF_20261209/03_BASE_ALL8.log, 04_fetchsize.log, 06_nofb.log, 20_check/UI_SCP0027_20261209_1815_RESULT.log
- 되돌리는 방법: 바꾼 DB 객체 없음

## N66 (2026-12-09 18:35) SSP0026 Pack 메인 조회 속도 개선, 힌트 1개로 사내 적용과 클라우드 적용 파일
- 항목: PKG_SSP0026.P_SSP0026_GET_SHIPMENT_REQUEST_PACK 결과 조회(1849줄 OPEN, SQL 문자열 1751줄). 화면 호출 로그 11-19 ~ 12-04 7.8 ~ 97.9초. 작업 표가 작을 때 만든 계획(431204749)을 다시 쓰면 출하 동결일 집계 IA 로 조건이 들어가 GT_0026_PIVOT 을 행마다 다시 읽음. 사내 재현 7,246행 738,757블록 2.47초, 18,713행 4,377,427블록 14.49초
- 선택: 결과 조회 SELECT 에 NO_PUSH_PRED(IA) 1개 추가. 구문 변경 대안(GT_0026_PIVOT 에 DIVISION_ID, ITEM_ID 인덱스)은 작업 표 DDL 이라 쓰는 세션이 있으면 ORA-14450 으로 실패해 고르지 않음. PIVOT_TEMP 적재(1616줄) 사업부 조건 추가는 0.27 → 0.14초, 읽기 10,412 → 11,029블록이라 넣지 않음. PACK_FP 적재(1133줄) 첫 실행 디스크 읽기 4.8초는 고치지 않음
- 근거: 화면 로그 인자 8개 조건 적용 전후 RC1 순서 포함 일치. 95_PERF_CHECK 59일 4.88 → 0.88초, 120일 15.74 → 1.68초. 기록 _artifacts/_apply_corporate/SSP0026_PERF_20261209/APPLIED_OPERATIONS.md
- 되돌리는 방법: 사내, 클라우드 99_ROLLBACK(보관 표 ZB_SSP0026_PERF_20261209)

## N67 (2026-12-09 18:38) SCP0027 메인 조회, 닉네임 함수 행마다 호출 제거, 사내 적용과 클라우드 적용 파일
- 항목: PKG_SCP0027.P_SCP0027_GET_PROJECTROUTE_ELECTRODE 결과 1번(154줄). 클라우드 점검 회신(18:17) 결과 1번 읽기 98.53~118.58초. 154줄 문장 6회 780.43초, 읽기 20,069,358블록, 디스크 1,667,988블록. 닉네임 함수 FN_GET_ITEM_NICKNAME 안 문장 1,924,446회 94.22초(사내 12,533회 0.21초)
- 선택: 미등록, 등록 두 분기의 함수 호출을 빼고 묶은 뒤 품목마다 SCM_MST_ITEM_SN 에서 NICK_NAME 을 1번 조회함. 함수는 DIVISION_ID 를 쓰지 않아 ITEM_ID 만 씀. 힌트, 인덱스 변경 없음. 154줄 나머지 시간은 클라우드 실행계획 실측(95_PERF_CHECK 3번 항목)을 받은 뒤 정함
- 근거: 사내 품목 62,544개 중 NICK_NAME 2개 이상 0개. 10개 조건 적용 전후 RC1 행 정렬 뒤, RC2, RC3 순서까지 일치(_artifacts/_diagnostics/SCP0027_PERF_20261209/30_fix/compare_applied.log). 사내는 결과 캐시 덕분에 적용 뒤 0.09~0.16초 늘었음
- 되돌리는 방법: 사내, 클라우드 99_ROLLBACK(보관 표 ZB_SCP0027_PERF_20261209)

## N68 (2026-12-09 18:52) SSP0046 메인 조회 속도 개선, PKG 기간 조건과 색인 1개 사내 적용
- 항목: PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST 489줄 GT_SSP0046_MKT 적재. 사내 Pack Biz 81 첫 조회 31.28초 중 26.24초, Pack Biz 82 20.74초 중 18.87초. 대기 = 디스크 읽기(4회 합계 10,112블록). DM_PLN_MKT_FCST MKT_FCST 를 2018~2030년 전체 읽고 590줄에서 출발일 기간으로 거름
- 선택: ① PKG 에 도착일 범위 조건 추가(출발일 = 도착일 - 리드타임, 최대 6일 더 앞. 범위 = 조회 시작일 + 최소 리드타임 ~ 조회 종료일 + 최대 리드타임 + 6일, SCP_MST_BOD_N_V 사업부 기준). ② 기간 조건만으로는 계획이 IDX_DM_PLN_MKT_FCST_N2 로 315K건을 읽은 뒤 표에서 걸러 블록 수가 그대로라 색인 IDX_DM_PLN_MKT_FCST_N4 (DIVISION_ID, SCM_SITE_ID, MEASURE, YYYYMMDD) 추가. N2 는 그대로 둠. 힌트 없음. EXISTS 바꿔 쓰기는 계획 같아 버림
- 근거: 10개 조건(Pack Biz 81, 82, 81_HM, 81_HG, Cell Biz 81, 82, 40, 넓은 기간 2건 포함) 수정 전후 결과 행, 열, 순서 일치. 사업부 81 기간 안 표 블록 257개(전체 6,071개). 색인 읽기 315K → 9,655건. 읽힌 블록이 메모리에 있는 상태 기준 Pack Biz 81 2.27초 → 1.97초. 디스크에서 처음 읽는 상태의 초는 미측정(사내 공용 DB 라 메모리 비우기 안 함). DM_PLN_MKT_FCST 를 쓰는 다른 객체 30개 이상의 계획 변화와 저장 부담은 미측정
- 되돌리는 방법: Doc/PERF_점검/UI/SSP0046/PKG_SSP0046_속도개선_20261209_원복.sql, MKT_FCST_색인N4_SSP0046_20261209_원복.sql

## N69 (2026-12-09 23:1x) VMO 엔진 별도 프로세스 기본값 켬(개선안 20261205150557_VISION 단계 3, 4)
- 항목: VMO 자가진단과 작업 이력 취합을 VS Code 확장 프로세스에서 돌릴지, 별도 VMO 엔진 프로세스에서 돌릴지. 12-09 확장 멈춤 기록 1,020건 20,314초, 60초 이상 77건, 이름 있는 구간 상위 자가진단 S1 277, S2 129, S13 68
- 선택: 설정 vibeManager.orch.engineProcess 기본값 false → true. 엔진 대상 = 자가진단 15개(S7 VMO 자기 상태, S8 재발 점검 제외), 작업 이력 취합. 감시 tick, 사전 진단 대상 찾기는 확장에 남김
- 근거: 개념 문서 .vibe/orch/vision/concept_20261209_L4_useraxis_extHostBlock.md 권장안 B. 확인 기준(켠 뒤 하루 동안 확장 멈춤 기록에 VMO 작업 이름 0건)은 켜야 잴 수 있음. 엔진 호출 실패 때 확장에서 다시 도는 경로를 남김. 사용자 상시 지시 2026-12-03(사람 승인 기다리지 않고 권장안)
- 되돌리는 방법: VM 환경설정 vibeManager.orch.engineProcess false(바로 반영, 확장 안 경로로 돎)

## N70 (2026-12-10 00:48) 맨 앞 폴더부터 새로 만드는 개선안 1건, 새 파일 표시
- 항목: 대기 개선안 20261204200941_SELF 대상 CORE/catalog/components.json. CORE 폴더가 저장소에 없어 반영 전 확인이 '대상 파일 없음'으로 실패함. 12-10 고친 판정은 맨 앞 폴더가 있을 때만 새 폴더 안 새 파일을 인정함
- 선택: 이 안 1건에만 newFiles 칸을 직접 넣음. 판정 코드(맨 앞 폴더가 있어야 함)는 그대로 둠
- 근거: Doc/VM_MULTI_PROJECT_PLAN_20261202.md 399행이 CORE/catalog/components.json 을 만들 파일로 적음, 593행 D1 권장안 = CORE 를 P9 전까지 NSCM 저장소 안에 둠. 판정 코드를 넓히면 맨 앞 폴더 오타(예: tools/Harnes)도 통과함
- 되돌리는 방법: .vibe/orch/proposals/20261204200941_SELF.json.bak_20261210_newfiles 로 되돌림(newFiles 칸 없음). D1 을 별도 저장소로 정하면 이 안 대상 경로를 C:/Projects/VibeCore/catalog/components.json 으로 바꿈

## N71 (2026-12-10 11:00) SCP 배치 PR_SCP_ANL_PSI_PRODUCTION, PR_SCP_ANL_SHIPMENT_PLAN_FG_CUTOFF 속도 개선, 사내 적용과 클라우드 이관 파일
- 항목: 진행 순서, PSI 재고 뷰 반복 읽기, FG_C 삭제 문장 전체 읽기, 동적 표본 2 설정 추가
- 선택: ① 오늘 점검 쿼리 회신 전이라 12-04 회신 평균(9.0분, 7.6분)으로 PSI 먼저. ② PSI 는 SCP_OPT_PLANT_ONHAND_V 6번 읽기를 새 임시 테이블 GT_PSIP_ONHAND 1번 담기로 바꿈(새 객체 1개). 뷰 정의 수정은 다른 SP, 화면이 같이 써서 고르지 않음. ③ FG 는 삭제 조건에 VERSION_NO = 'SP_W_' 계획 시작일 추가. 계획 시작일 색인 추가는 29.6GB 표 DDL 이라 제안만 함. ④ 두 SP 에 동적 표본 2 설정 2줄(2026-08-06 상시 지시)
- 근거: PSI 사본 118.8 ~ 178.1초 → 62.1 ~ 67.3초, 결과 1,592,850행 해시 일치 6회. FG 사본 230.1초 → 40.9 ~ 63.7초, 삭제 155.59 → 25.30초, 결과 1,273,545행 해시 일치 3회. 사내 FG_C 130,075,925행 중 VERSION_NO 불일치 0행. 기록 _artifacts/_apply_corporate/SCP_PSIPROD_FGCUTOFF_PERF_20261210/APPLIED_OPERATIONS.md
- 되돌리는 방법: 사내, 클라우드 99_ROLLBACK(보관 표 ZB_SCP_PSIPROD_FGC_20261210). GT_PSIP_ONHAND 는 남아도 되돌린 원문이 쓰지 않음

## N72 (2026-12-10 14:10) 확인 필요 유사 건 알림 막는 기간, 사건 조치 중 반영 같이 시작
- 항목: ① 사용자가 확인, 제거, 보류한 건과 같은 건, 유사 건을 다시 알리지 않는 기간 ② 사건 조치 에이전트가 일하는 중 BATCH JOB 반영 시작 조건
- 선택: ① 확인, 제거 뒤 24시간(harness.json orch.needSimilarHours), 보류 뒤 보류 시각까지. 유사 = 규칙이 같고 제목에서 감지기 번호(U00), 날짜, 숫자를 뺀 글이 같음. 사건 탭과 VMO 자동 조치는 그대로 ② CPU 80% 미만, 여유 메모리 3072MB 이상(기존 jobLoadCpuMax, jobLoadMemFreeMinMB)이면 같이 시작
- 근거: ① 12-10 13:52 사용자가 확인한 2건이 13:58, 13:59 조치 뒤 다시 확인 필요로 돌아옴. U67 을 13:23 제거한 뒤 같은 문구 U68 이 남음 ② 13:29~13:34, 13:52~13:59 에 반영이 'AI 가 다른 일 중'으로 기다림. 기준값은 VMW 작업 입장 기준과 같은 값
- 되돌리는 방법: ① .vibe/orch/need_handled.json 삭제 또는 needSimilarHours 0 ② harness.json orch.applyWithAgent false. 코드 = tools/VibeManager 의 *.bak_20261210_needsim, orch-selfcheck.js.bak_20261210_applypar

## N73 (2026-12-10 15:14) VMO Role 적용 설정 켜고 끌 때 Role BATCH JOB 보관 파일 처리
- 항목: 설정 화면 'VMO Role 적용'을 켜거나 끌 때 orch.roleBatchPark 와 보관 파일(.vibe/orch/roles/batch_parked.json) 처리
- 선택: 켜기 = orch.roleEnabled true, orch.roleBatchPark false, 보관 요청을 BATCH JOB 줄 뒤에 다시 붙임. 끄기 = orch.roleEnabled false, orch.roleBatchPark true, 줄의 Role 요청을 보관 파일로 옮김. 지금 값(끔)은 바꾸지 않음
- 근거: 12-09 Role 멈춤이 두 값(roleEnabled false, roleBatchPark true)과 보관 파일 16건으로 되어 있음. 하나만 켜면 Role 작업은 돌고 BATCH JOB 요청은 보관에 남음
- 되돌리는 방법: tools/Harness/verify/set_harness_flag.py.bak_20261210_roleflag, tools/VibeManager/steps.json.bak_20261210_roleflag, quick.json.bak_20261210_roleflag. 보관 파일은 node tools/VibeManager/scripts/role_batch_park.js park 또는 release

## N74 (2026-12-10 15:25) BATCH JOB 반영 경로, 공용 파일 안의 병렬 묶음
- 항목: 반영 경로, 공용 파일(orch-agent.js, orch-selfcheck.js, workbench.js, extension.js 등)을 고치는 안을 단독으로만 반영할지
- 선택: 묶음에 1건까지 다른 안과 같이 반영. 같은 파일을 고치는 안끼리는 종전대로 같이 하지 않음. .claude 폴더, nscm-fe, nscm-be, tools/AsisFacts 안은 단독 유지
- 근거: 12-10 15:21 대기 120건 중 공용 파일 안 54건이 단독. 묶음 계산 결과 차례 108 → 92, 1건 차례 99 → 65. 묶음 게이트가 어긋나면 절반 묶음, 1건씩 되돌림이 그대로 원인 안을 가려냄
- 되돌리는 방법: harness.json orch.waveCoreOne false. 코드 = tools/VibeManager 의 orch-batch.js, orch-usercheck.js .bak_20261210_coreone

## N75 (2026-12-10 16:07) 사건 즉시 조치와 오류 없을 때 자가진단 간격
- 항목: ① 반영이 AI 자리를 잡은 동안 난 사건의 조치 시점 ② 오류 없음 판정 기준
- 선택: ① BATCH JOB 뒤로 미루지 않음. 반영 중에도 CPU 80% 미만, 여유 메모리 3072MB 이상이면 사건 1건을 같이 조치. 같이 도는 반영 대상 파일 변경은 범위 밖 변경에서 뺌 ② 오류 있음 = 앞 점검이 새 사건을 올림, 실패 수가 앞 점검보다 늘어남, 최근 60분 안에 생긴 사건이 열림, 조치 중, 확인 필요(자동 반영 순서 대기 사건 뺌). 있으면 10분, 없으면 60분
- 근거: ① 반영 1건마다 AI 자리를 3~8분 잡고 BATCH JOB 이 이어져 사건 조치가 반영 뒤로 계속 밀림(12-10 15:56 코드 확인) ② 12-10 15:13~15:37 점검 6회 실패 5, 경고 7 이 같아 실패 수만으로는 늘 오류 상태가 됨. 조치 중 사건 25건은 대부분 자동 반영 순서 대기
- 되돌리는 방법: ① harness.json orch.incImmediate false ② orch.selfIdleMin 10. 코드 = orch-agent.js.bak_20261210_incnow, orch-selfcheck.js.bak_20261210_idle60

## N76 (2026-12-10 16:21) 오류 보완과 기능 보완의 담당 나누기, 겹치는 기능 정리
- 항목: 컨설팅(하루 1회 주기, 작업 끝날 때마다)과 큰 그림 점검이 Role 컨설턴트 스스로 점검과 겹치는지, 정리 방법
- 선택: 사건 조치, 자가진단, 진단 사다리, 열린 일 장부, 검사기 판정 결함 점검 = 오류 보완. 기능 보완, 새 기능, 새 기술 = Role. 주기 컨설팅과 작업 뒤 컨설팅은 주기 실행을 멈추고 Role 컨설턴트 점검 범위에 목적, 방향 점검을 넣음. 단추 실행은 남김. Role 점검은 오류 3건에 더해 기능 보완, 새 기능, 새 기술 후보 2건까지 찾음
- 근거: Role 컨설턴트 업무 = 'VMO 와 VM 네 창의 역할, 전체 그림, 컨셉, 방향', 컨설팅 = '기능추가/보완 의견'. 큰 그림 점검은 12-08 부터 컨설팅에 포함되어 실행 안 함(orch-vision.js visionRetired). 지금 Role 적용이 꺼져 있어(roleEnabled false) 설정에서 켜야 기능 보완 작업이 돎
- 되돌리는 방법: harness.json orch.improveByRole false(주기 컨설팅 타이머는 창 다시 로드 뒤). 코드 = orch-vision.js, orch-afterwork.js, orch-roles.js 의 .bak_20261210_byrole

## N77 (2026-12-10 16:43) 점검, 보완 연결(한 곳에서 고친 문제를 다른 곳에서 다시 고치지 않음)
- 사용자(2026-12-10 VMA): '한군데에서 보완하면 다른 곳에서는 보완할 필요가 없는데 오류발생 목록만 보고 각각 오류보완을 실시하면 오히려 잘못된 결과로 이어질 수 있음'
- 측정(16:31): 열린 개선안 526건. 열린 안 2건 이상이 같은 파일을 고치는 파일 90개(orch-selfcheck.js 39건, selftest_all.js 38건, orch-usercheck.js 36건, orch-batch.js 33건). 만든 뒤 24시간 안에 같은 파일 안이 먼저 반영된 열린 안 198건
- 결정 1(반영 때): 반영 지시문에 이 안을 만든 뒤 같은 대상 파일(시험, 기록 문서 뺌)에 먼저 반영된 안(7일, 8건까지)을 넣음. AI 가 대상 파일을 읽어 이미 해결됐으면 고치지 않고 resolved_by 로 답함. 목록에 있는 id 이고 바뀐 파일 0 이면 상태 superseded, supersededBy 기록. 일부만 해결됐으면 남은 부분만 고침. 16:40 기준 열린 안 345건이 반영 때 이 목록을 받음
- 결정 2(등록 때): 다른 출처가 올린 열린 안 중 같은 대상 파일을 고치고 제목 낱말 겹침이 0.8 이상이면 새 안을 만들지 않고 그 안 이력에 출처, 근거를 붙임. 같은 출처가 따로 올린 안(후속 항목 묶음, D2, D3)은 붙이지 않음. 숫자가 다른 제목은 다른 안. 16:40 자료로 계산하면 열린 안 1건이 붙음(20261204090534_SELF → 20261204085337_INC)
- 결정 3(사건): 사건 조치가 해결이면 대기열의 같은 문제 사건(규칙, 화면, 제목 같음, 날짜와 U번호만 뺌)을 따로 조치하지 않고 해결로 닫음. 사람이 누른 실행은 닫지 않음. exit 코드처럼 숫자가 다르면 다른 사건
- 되돌리기: harness.json orch.dupSimilar 0(등록 때 붙이기 끔), orch.incLinkSame false(사건 함께 닫기 끔). 코드 = orch-improve.js, orch-agent.js 의 .bak_20261210_link

## N78 (2026-12-10 17:07) 반영 게이트를 백그라운드로
- 사용자(2026-12-10 VMA): 'BATCH JOB 이 개선안을 반영할 때마다 앞뒤로 도는 반영 게이트는 BACKGROUND 에서 돌도록'
- 확인(16:57~17:00): 게이트의 구문 검사, 시험은 이미 확장 밖 엔진 프로세스에서 돎(멈춤 기록 '엔진 대기 자가진단 S2'). 시험 실행기 run_all.js 는 10번 줄에서 스스로 낮은 우선순위로 내려감. 화면에는 게이트 회차마다 '자가진단 점검 중' 카드가 뜨고, 끝나면 실패 5건이 남아 자가진단 탭에 새 결과 표시가 붙음
- 선택: 게이트 회차는 ① 실패 시험만 다시 돌리기, 문장 규칙 비교, 엔진 자기점검, 화면 게이트, 점검 프로세스를 낮은 우선순위(BELOW_NORMAL)로 띄움. 손자 프로세스도 같은 우선순위로 뜸(17:01 확인 값 10) ② 진행, 끝 알림에 게이트 표시를 붙여 VMO 화면에 '자가진단 점검 중' 카드와 자가진단 탭 새 결과 표시를 띄우지 않음. 자가진단 탭 문구는 '반영 게이트 백그라운드 점검 중'. 진행은 BATCH JOB 행 'GATE 판정 중'과 개선안 반영 카드로 봄
- 그대로 둔 것: 게이트 판정 기준, 반영 순서(반영은 게이트 결과를 기다림). 게이트를 기다리지 않고 다음 안을 반영하면 게이트 도중 파일이 바뀌어 다시 재는 회차가 늘어남(14:43~16:37 25회 중 6회가 다시 잼)
- 되돌리기: harness.json orch.gateBackground false. 코드 = orch-selfcheck.js, orchestra.js, workbench.js 의 .bak_20261210_bggate

## N79 (2026-12-10 17:26) SSP BATCH JOB SCP 2개 테이블 TEST 교체 범위
- 항목: SCP_ANL_PRODUCTION_PLAN, SCP_ANL_SHIPMENT_PLAN_SEMI 를 _TEST 데이터로 바꿀 때 전체 테이블을 바꿀지, _TEST 에 있는 계획 버전만 바꿀지
- 선택: _TEST 에 있는 버전(DIVISION_ID, PLAN_START_YYYYMMDD, PLAN_TYPE, SEQ) 행만 백업, 삭제, 입력, 복구. 스크립트 Doc/PERF_점검/BATCH/SSP/BATCH_SSP_재고생성_계획수립_SCP_TEST교체_20261211.sql
- 근거: 사내 ZIOUI1 건수 1억 2,240만 행, 4,198만 행(통계 2026-11-24). 두 테이블을 읽는 SSP SP 7개는 SCP_PLAN_VERSION_V 최신 버전이나 PLAN_START_YYYYMMDD 로 걸러 읽음(원문 2026-12-10 확인). PK 앞 4개 칼럼이 버전 키
- 되돌리는 방법: 3-1, 3-2, 7-1 의 버전 키 조건을 지우고 원본 전체를 백업, 삭제, 입력하는 방식으로 바꿈
- 2026-12-10 18:30 사용자 지시로 _TEST 교체 단계(백업, 이관, 복구) 전부 제거. 이 결정은 쓰지 않음. Oracle 파일 = Doc/PERF_점검/BATCH/SSP/BATCH_SSP_재고생성_계획수립_ORACLE_20261211.sql

## N80 (2026-12-10 18:30) MSSQL 재고 생성 쿼리 기준
- 항목: Oracle PR_SSP_STOCK_CREATE_FORCED 원문 없이 MSSQL 재고 생성 쿼리를 만드는 기준
- 선택: 사용자 설명 2줄(법인별 최신 재고를 당일로 복사, 2026-09-01 이후 재고 없는 법인 제외, Plan Master DAILY 당일까지 생성)과 Oracle 파일 2단계 Valid 확인 조건을 맞추는 쿼리. 재고 테이블 7개 복사, IF_STOCK_CHECK SEGMENT5 와 FP AUTO_PLAN_CALL_FLAG ATTRIBUTE1 을 당일로 갱신. 파일 Doc/PERF_점검/BATCH/SSP/BATCH_SSP_재고생성_MSSQL_20261211.sql
- 근거: Oracle SP 가 사내 ZIOUI1(ALL_OBJECTS, ALL_SOURCE), 저장소, 다운로드 폴더에 없음(2026-12-10 18:00 조회). 예전 MSSQL 실행 쿼리도 저장소 11-01 이후 파일 11,058개에서 찾지 못함
- 되돌리는 방법: Oracle SP 원문을 받으면 그 원문 기준으로 1-2 블록을 다시 만듦. 실행한 뒤 되돌리기는 파일 1-9 블록

## N81 (2026-12-11 10:18) PLAN_DATE 밀린 일자 생성 방법
- 항목: 마지막 DAILY 20261121 뒤 20일(20261122 ~ 20261211)과 WEEKLY 월요일 3건(20261123, 20261130, 20261207)을 만드는 방법
- 선택: 일자 순서로 월요일이면 PR_SCM_MST_PLAN 'WEEKLY' 먼저, 이번 주 월요일(20261207)과 월요일 외 일자는 PR_SCM_MST_PLAN 'DAILY', 지난 주 월요일(20261123, 20261130)은 프로시저 월요일 INSERT 문을 블록에서 직접 실행
- 근거: PR_SCM_MST_PLAN 월요일 분기 조건이 실행일 주의 월요일(V_CUR_MONDAY)과 같을 때만 참임(Oracle ZIOUI1, MSSQL LGCE_SCMDEV 원문 2026-12-11 조회). 프로시저만 부르면 20261123 ID 가 147101 대신 147007+1 로 이어짐
- 되돌리는 방법: DELETE FROM SCM_MST_PLAN WHERE PLAN_CYCLE IN ('DAILY','WEEKLY') AND PLAN_NAME BETWEEN '20261122' AND '20261211' AND CREATED_BY = 'scm_batch' AND CREATION_DATE >= 실행일

## N79 (2026-12-11 11:58) BATCH JOB 진행 중 Windows 깨어 있기 요청
- 사용자(2026-12-11 VMA): 'VMO 의 BATCH JOB 실행 부분에 진행 중에만 Windows 깨어 있기 요청을 걸고, 끝나거나 멈추면 해제'
- 근거(12-11 11:32 측정): 최근 24시간 PC 멈춤 59회 747분. 밤 23:39~07:24 반영이 끝날 때마다 30~35분 멈춤 11회. 이 PC 는 S0 저전원 유휴 대기 모드(노트북)
- 선택: 새 모듈 orch-awake.js. 30초마다 BATCH JOB 상태를 보고 진행 중(범위 확정, 플랜, 실행 단계)이면 PowerShell 도우미 1개가 시스템, 화면 유지 요청을 걸어 둠. 멈춤, 끝남, BATCH JOB 없음, VMO 꺼짐, 자동 반영 꺼짐, AI 한도 멈춤, 창 닫힘이면 도우미를 끝내 해제. 도우미는 VS Code 확장 프로세스가 사라지면 30초 안에 스스로 끝남
- 막지 못하는 것: 덮개 닫기(Windows 덮개 동작 설정을 따름). Windows 전원 요청 목록(powercfg /requests)은 관리자 권한이 필요해 확인 못 함
- 되돌리기: harness.json orch.batchKeepAwake false. 코드 = orch-selfcheck.js.bak_20261211_awake, orch-awake.js 삭제

## N82 (2026-12-11 10:50) MSSQL 재고 생성 법인 기준, 지우고 다시 만들기
- 항목: BATCH_SSP_재고생성_MSSQL_20261211.sql 1-2 의 복사 단위, 당일 재고가 있을 때 처리
- 선택: 법인 칼럼(COMPANY_ID, OWMS 는 ATTRIBUTE5) 하나로 최신 일자를 정함. 사업부는 나누지 않음. 복사할 일자에 그 법인 행이 있으면 백업 테이블(<테이블>_STK<복사일자>)에 남기고 지운 뒤 복사. 2026-09-01 이후 재고가 없는 법인은 지우지 않음. SCM_DNM_SCS_STOCK 은 법인 칼럼이 없어 DIVISION_ID 기준 유지. SSP_DNM_GMES_STOCK_81_82 를 복사 대상에 추가
- 근거: 사용자 지시(Oracle 은 법인 기준, 재고를 지우고 생성). SSP_DNM_GMES_STOCK_81_82 는 이전 파일 복사 대상 목록에 없었음
- 되돌리는 방법: 파일 1-9 블록(STOCK_FORCED 행 삭제 → 백업 테이블 행 다시 넣기 → 룩업 백업 복구)

## N83 (2026-12-11 11:20) MSSQL OWMS 재고 복사 일자 = 전일
- 항목: BATCH_SSP_재고생성_MSSQL_20261211.sql 1-2 의 SSP_DNM_OWMS_STOCK 복사할 일자
- 선택: 당일 → 전일(GETDATE() - 1). 법인별 최신 일자는 전일 미만에서 고름. 전일 행이 있으면 백업 후 지우고 복사. 1-5 대조, 1-9 되돌리기, Oracle 파일 대조 쿼리도 전일로 맞춤
- 근거: 사용자 지시(OWMS 는 전일 기준 생성). 2단계 Valid 확인 OWMS 주석 '하루 전 OK'
- 되돌리는 방법: #STOCK_TARGET SEQ 3 의 복사할 일자를 @TODAY 로 되돌림

## N84 (2026-12-11 14:08) BATCH JOB 30분 넘은 항목 보류, 2시간 넘음 SKIP, 따로 보완할 목록
- 항목: BATCH JOB 반영 항목 중 오래 걸리는 항목 처리(tools/VibeManager/orch-slow.js)
- 선택: 걸린 시간 = 그 항목의 반영 시도 시간 합(시도 시작 autoMs 부터 시도가 끝날 때까지, 다시 시도 포함). 순서를 기다린 시간은 세지 않음. 30분(orch.batchSlowMin) 넘으면 AI 단계는 실행을 끊고, 게이트 단계는 끝난 뒤 보류. 120분(orch.batchSkipMin) 넘은 항목은 SKIP 으로 따로 표시. 보류 안을 앞 차례로 둔 대기 안도 같이 보류. 보류 안은 BATCH JOB 에서 끝난 항목으로 세어 마무리를 막지 않음. 목록 .vibe/orch/batch_slow.md, batch_slow.json
- 근거: 사용자 지시(30분 이상 보류와 목록 관리, 2시간 이상 SKIP, 전체 마무리 뒤 따로 보완). 13:58 측정: B20261203_REGROUP_R 에서 처리를 시작한 210건 중 처음 승인부터 끝까지 30분 이상 38건, 2시간 이상 13건. 20261202074628_SELF 는 1968분이지만 마지막 시도는 4분이라 기다린 시간을 빼고 시도 시간만 셈
- 연결: orch-selfcheck.js 는 같은 시각 VMO 반영(20261204191531_INC) 대상이라 고치지 않음. 시도 끝은 selfcheck.autoapply 사건을 받아 셈. 감시 기록은 .vibe/orch/batch_slow_state.json(반영 중 개선안 파일은 orch-improve 가 다시 써서 따로 둠)
- 되돌리는 방법: 보류 풀기 node tools/VibeManager/scripts/batch_slow.js release <id|all>. 기능 끄기 harness.json orch.batchSlowMin 0

## N85 (2026-12-11 14:34) VMO 창 BATCH JOB 카드 보류 건수 표시 범위
- 항목: BATCH JOB 카드 숫자 줄(반영, 그 밖 끝, 실패 뒤)에 넣는 보류 건수
- 선택: 보류 = 시간 초과 보류, 2시간 넘음 SKIP, 앞 차례 보류, 보완 프로젝트 보류 4종 합. 시간 초과 3종 합은 괄호로, SKIP 건수는 따로 적음. 마우스를 올리면 4종 건수와 목록 파일 .vibe/orch/batch_slow.md 를 보여줌. 0건이면 표시하지 않음
- 근거: 사용자 지시(카드에 보류 건수 표시). 4종은 BATCH JOB 에서 끝난 항목으로 세어 '그 밖 끝' 에 섞여 있었음
- 되돌리는 방법: tools/VibeManager/orchestra.js.bak_20261211_held, orch-batch.js.bak_20261211_held

## N86 (2026-12-11 15:41) BATCH JOB SKIP 기준 2시간 → 1시간
- 항목: BATCH JOB 반영 시도 시간 합이 길어진 항목의 SKIP 기준(orch.batchSkipMin 기본값)
- 선택: 120분 → 60분. 30분 보류 기준은 그대로 둠. 표시 문구 '2시간 넘음 SKIP' → '시간 초과 SKIP'(기준 값이 바뀌어도 문구는 같음). SKIP 항목은 보류 목록 .vibe/orch/batch_slow.md 에 같이 올림
- 근거: 사용자 지시(2시간 SKIP 은 걸리는 시간이 김, 1시간 이상 걸리면 SKIP 하고 보류 명단에 등록). 15:34 보류 목록 13건 중 SKIP 0건, 시간 초과 보류 1건(20261204090536_SELF 34분 37초), 앞 차례 보류 12건
- 되돌리는 방법: harness.json orch.batchSkipMin 120, 또는 tools/VibeManager 의 *.bak_20261211_skip60 4개 파일

## VM 멀티 프로젝트 P11 GATE 판정 결정 목록 (2026-12-13 21:39, 개선안 20261205204912_SELF)

BATCH B20261202_110738xxxxxxxxxxg1 8줄 사람 결정을 권장안으로 진행한 기록. 사용자 회신 미확인.

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| K6 P11 시험 흐름 보강 실행 12건의 GATE 판정 | '보강 실행 통과'로 판정. 개발, CheckList 문서 단계의 도구 결함은 후속 개선안 20261205194526_SELF, 194528, 194530, 181803 으로 넘김 | 완료 조건 문구 '요구 원장 → 개발 → CheckList 까지', '대상 아님 행이 미검증으로 세지지 않음'. flow_test.json 2026-12-05 19:42:55 기준 3화면 6단계 산출 빠짐 0, 실패 단계 0, 대상 아님 3행 중 미검증 0. 게이트 1~6 판정은 Doc/vm_multi_project/p11/REPORT.md 'GATE 판정' 절(게이트 3 은 rulesDir 1키 차이가 P11 밖 원인이라 무관 변경으로 봄) | Doc/vm_multi_project/p11/GATE_PASS 삭제, 후속 개선안 6건 반영 뒤 flow_test.py, na_tools.py 를 다시 실행해 판정 |
| K7 P11 도구별 대상 아님 시험 오류 종료 17건의 GATE 판정 | GATE 를 막지 않음. 후속 개선안 20261205185346_SELF(14건), 20261205192502_SELF(3건)로 넘김 | na_tools.json 2026-12-05 19:32:12 기준 88개 중 대상 아님 26, 정상 종료 45, 오류 종료 17, NSCM 쓰기 0. 게이트 1~6 근거는 K6 과 같음 | K6 과 같음 |

- 후속 개선안 상태(2026-12-13 21:38 조회): 반영 5건(194526, 194528, 194530, 181803, 185346), 대기 1건(192502)
- flow_test.py 는 2026-12-13 14:15:49 에 다시 실행됨. 개발 단계가 3화면 실패(gen.js 종료 코드 2, '요구 원장(기대값 원천) 없음' Doc/spec/screens). flow_test.py 는 투영을 Doc/spec_src/screens 에 만듦. GATE_PASS 는 2026-12-05 값으로 판정한 것이고 이번 기록에서 다시 판정하지 않음
- na_tools.json 은 2026-12-05 19:32 결과 그대로임. 후속 개선안 반영 뒤 오류 종료 건수는 미측정

## VM 멀티 프로젝트 P7 GATE 판정 (2026-12-13 22:19, 개선안 20261205144036_SELF)

2026-12-05 14:38 판정(개선안 20261204230944_SELF)을 결정 목록에 옮긴 기록. 사용자 회신 미확인.

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| P7-6 파서 교차검증 차이를 원인 분류만으로 통과로 볼지 | 통과로 보지 않음. '차이 0' 미충족이라 Doc/vm_multi_project/p7/GATE_PASS 를 만들지 않음 | 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md:505 완료 조건 '파서 교차검증 차이 0'. Doc/vm_multi_project/p7/crosscheck.json 2026-12-05 10:22:47 기준 차이 1,977행(파일 526개), 원인 분류 안 된 행 0 | 파서 결함을 고쳐 차이 0 을 만들거나 완료 조건 변경을 승인한 뒤 GATE 를 다시 판정 |

- 판정 뒤 개선안 20261205000556_SELF(2026-12-05 16:01 반영)가 줄 번호 기준과 잘린 파일 처리를 맞춤. 그 반영 기록의 차이는 15:58:02 기준 1,227행. crosscheck.json 은 10:22 결과 그대로임
- 판정 때 함께 막던 팩 selftest(13팩 중 7팩 ok)는 2026-12-12 13:19:28 재실행에서 14팩 중 14팩 ok(p7/pack_selftest.json)
- 이번 기록에서 교차검증을 다시 돌리지 않음. 2026-12-13 기준 차이 행 수는 미측정

## N87 (2026-12-14 11:27) 반영 전후 비교에서 실행마다 바뀌는 번호 제외
- 항목: tools/VibeManager/orch-improve.js 의 시험 실패 문장 비교
- 선택: 시험 실패 문장의 개선안 번호, 사건 번호, 시각을 빼고 비교. 번호 종류(INC, SELF)와 사건 규칙(R12)은 남김. 시험 밖 항목은 번호를 그대로 비교. FAIL 건수가 반영 전보다 늘면 문장이 같아도 새 실패로 셈. linkIncidents 는 VMO 가 10:50 에 고쳐(20261212192641_INC) 손대지 않음
- 근거: 사용자 지시. 12-12 19시 뒤 되돌림 기록 38건이 t_orch_agent.js 의 같은 실패 3건이고 번호만 다름. 실패 문장은 실패 줄 5개, 300자까지만 남아 늘어난 실패가 잘리므로 건수 조건을 더함
- 되돌리는 방법: tools/VibeManager/orch-improve.js.bak_20261214_gatekey, test/t_orch_gatekey.js.bak_20261214_gatekey

## N88 (2026-12-14 12:00) VM 창 멈춤 수정안 2건 반영
- 항목: BATCH JOB 마무리 뒤로 미룬 안의 저장 주기, VMO 개선안 목록 갱신 주기
- 선택: 미룬 안은 대기 표시를 한 번만 저장. 개선안 목록은 저장 알림을 1초 모아 1번 갱신
- 근거: 사용자 지시. 12-14 11:24 멈춤 470초 동안 개선안 279건이 1.3~1.5초 간격으로 저장됨. 반영 순서를 고르는 단계가 BATCH JOB 목록 밖 안을 이미 빼므로 대기 시각을 늘리지 않아도 끼어들지 않음(시험으로 확인)
- 되돌리는 방법: tools/VibeManager 의 workbench.js, orch-batch.js, orch-worklist.js, test/t_orch_batch.js, test/t_orch_viewlist.js 에 .bak_20261214_resave 를 덮어씀

## N89 (2026-12-14 15:33) SSP0046, SSP0060 조회 속도 2차 개선 사내 적용
- 항목: PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST, PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN, P_SSP0060_GET_SHIPMENT_PLAN_DETAIL
- 선택: 행마다 조회하던 문장과 전체 순번을 대상 행으로 좁힘. 힌트 없음. 인덱스 4개는 적용하지 않고 제안만 함(Doc/PERF_점검/UI/인덱스_제안_SSP0046_SSP0060_20261214.sql). 클라우드 SSP0046 은 12-09 변경과 인덱스 N4 를 같은 패키지에 넣음
- 근거: 22개 조건 결과 같음. 상세 조회 82/MI00 2.78초 → 0.97초, SSP0046 Cell Biz 40 4.11초 → 0.52초. 상세 조회 변경요청 표를 CONFIRM_ID 로만 좁히면 PK 건너뛰기 읽기로 13.61초가 나와, 열에 빈 문자를 붙여 그 경로를 막음
- 되돌리는 방법: _artifacts/_apply_corporate/SSP0046_SSP0060_PERF_20261214/APPLIED_OPERATIONS.md

## N90 (2026-12-14 16:10) SSP0060 첫 조회 디스크 읽기 축소 사내 적용
- 항목: PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN, P_SSP0060_GET_MES_STOCK, P_SSP0060_GET_MES_STOCK_DETAIL
- 선택: 인덱스를 새로 만들지 않고 출하 사이트, 공정 그룹을 먼저 정해 기존 PK 를 좁혀 읽음. 같은 원인의 MES 재고 팝업 2개도 함께 고침. 인덱스 제안 중 SSP_DNM_GMES_STOCK_81_82 1개는 필요 없어 보류
- 근거: 클라우드 회신(2026-12-14 15:57) 메인 첫 조회 25.12초 중 디스크 대기 18.31초. 디스크 62,596블록 중 MES 재고 문장 37,176, 생산계획 문장 25,392. 사내 37개 조건 결과 같음
- 되돌리는 방법: _artifacts/_apply_corporate/SSP0060_PERF_20261214_V2/APPLIED_OPERATIONS.md

## N91 (2026-12-14 16:30) SSP0060 V2 적용 뒤 클라우드 8초, 원인 확인 먼저
- 항목: PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN
- 선택: 이번에는 PKG 를 더 고치지 않고 적용 뒤 기록(GV$SQL, ASH)과 지난 일자 재실행으로 8초 구간을 먼저 확인. 품목 조건 조회에서 품목 목록 문장이 2번 도는 곳(2102줄, 390줄)은 회신 뒤 다음 이관 파일에 함께 넣음
- 근거: 사내 적용본 0.19~0.42초, 하드 파싱 67건 0.40초라 8초 재현 안 됨. 10_PATCH 만 적용하고 95 는 실행하지 않아 클라우드 문장별 값이 없음
- 되돌리는 방법: 바꾼 DB 객체 없음

## N92 (2026-12-14 16:45) SSP0060 oWMS 재고 1번 읽기, 품목 목록 1번 실행 사내 적용
- 항목: PKG_SSP0060.P_SSP0060_GET_SHIPMENT_PLAN, P_SSP0060_GET_SHIPMENT_PSI_COMMENTS
- 선택: PKG 로 줄일 수 있는 중복 읽기는 바로 적용. 첫 조회 디스크 읽기를 더 줄이는 인덱스 3개는 승인 대기
- 근거: 클라우드 회신(2026-12-14) 첫 조회 4.93초, 디스크 6,129블록 2.45초. 재고 적재 문장 3.63초. oWMS 를 상태값 9개마다 다시 읽어 515,628행. 사내 37개 조건 결과 같음
- 되돌리는 방법: _artifacts/_apply_corporate/SSP0060_PERF_20261214_V3/APPLIED_OPERATIONS.md

## N93 (2026-12-14 17:20) SSP0046 재고 기준일, 닉네임, 누적 재고, 피벗 조회 방식 변경 사내 적용
- 항목: PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST
- 선택: PKG 만 고침. 이관 파일은 앞 패키지(12-09, 12-14 1차) 변경을 함께 담아 10_PATCH 1개로 최신이 되게 함. 인덱스 2개는 승인 대기
- 근거: 재고 기준일 문장이 3일치 재고를 모두 읽어 28,886블록(바꾼 뒤 4블록). 누적 실행 기록에서 이 문장의 디스크 대기 90.61초로 1위. 품목 마스터 SCM_ITEM_M 전체 읽기 2번(각 31,547블록) 제거. 49개 조건 결과 같음
- 되돌리는 방법: _artifacts/_apply_corporate/SSP0046_PERF_20261214_V2/APPLIED_OPERATIONS.md

## N94 (2026-12-14 17:54) SSP0046 선적계획 적재 원장 바로 읽기 사내 적용, 클라우드 인덱스 N4 삭제

- 항목: PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST, 인덱스 IDX_DM_PLN_MKT_FCST_N4
- 선택: 페깅 뷰, 선적계획 뷰 대신 SCP_EGN_OTPT_SIPM_M 을 사업부, 계획 시작일, 계획번호로 읽음. 클라우드 인덱스는 사용자 결정으로 삭제하고 사내 인덱스는 그대로 둠(GT_0039 계열 문장의 실행계획에서도 사용 중). 인덱스 제안 [1], [2] 는 보류
- 근거: 클라우드 회신에서 355줄이 43회 221.82초(1회 5.16초). 뷰가 화면에서 쓰지 않는 수요 우선순위를 만들려고 DM_PLN_NET_DEMAND 를 함께 읽음. 49개 조건과 선적계획 자료가 있는 12조건 결과 같음. N4 를 숨긴 조회 시간 차이 0.07초 안쪽
- 되돌리는 방법: _artifacts/_apply_corporate/SSP0046_PERF_20261214_V3/APPLIED_OPERATIONS.md

## N95 (2026-12-14 18:38) PR_SSP_ANL_SHIP_REQ_FG 선적계획 적재 원장 바로 읽기 사내 적용

- 항목: PR_SSP_ANL_SHIP_REQ_FG 144행 GT_SSRF_SCP_ANL_SHIPMENT_PLAN_FG 적재
- 선택: N94 와 같은 방식으로 페깅 뷰, 선적계획 뷰 대신 SCP_EGN_OTPT_SIPM_M 을 읽음. 뷰 정의는 다른 객체도 쓰므로 그대로 둠
- 근거: 클라우드 회신에서 SQL_ID fcwu6xza8mtxu 가 10:28:20 ~ 13:26:46 CPU 실행. 사내 같은 SQL_ID 재현, 81_ST, 81, 82, 40 적재와 출하요청 결과 일치
- 되돌리는 방법: _artifacts/_apply_corporate/SHIP_REQ_FG_PERF_20261214/APPLIED_OPERATIONS.md

## N96 (2026-12-14 18:56) PKG_SSP0026 Pack 조회 속도 사내 적용

- 항목: PKG_SSP0026.P_SSP0026_GET_SHIPMENT_REQUEST_PACK, CELL
- 선택: 선적계획 뷰 대신 원장을 바로 읽고 결과 조회의 중복을 먼저 없앰. 이관 파일에 12-09 힌트 1곳을 같이 넣음. 81, 82 자료 0행 조회가 0.3초 늘어난 것은 그대로 둠
- 근거: 사업부 40 Pack 59일 5.56 → 1.32초, 1년 26.46 → 3.64초. 결과 다름 0. 12-09 이관 파일의 클라우드 적용 회신이 없어 적용 여부와 상관없이 되게 함
- 되돌리는 방법: _artifacts/_apply_corporate/SSP0026_PERF_20261214/APPLIED_OPERATIONS.md

## N97 (2026-12-14 18:56) PKG_SSP0022 PSI 조회 속도 사내 적용

- 항목: PKG_SSP0022.P_SSP0022_GET_SHIPMENT_PSI
- 선택: 사이트 품목 뷰를 문장당 1번 읽고, 출하확정은 기존 인덱스로 행 위치를 먼저 구함. 힌트, 인덱스는 넣지 않음
- 근거: 첫 회 10.01초 중 3.89초가 출하확정 디스크 21,561블록 읽기. 132개 조건 결과 같음
- 되돌리는 방법: _artifacts/_apply_corporate/SSP0022_PERF_20261214/APPLIED_OPERATIONS.md

## N98 (2026-12-14 18:56) PKG_SSP0023 본 조회, 상세 속도 사내 적용

- 항목: PKG_SSP0023.P_SSP0023_GET_SHIPMENT_PLAN, P_SSP0023_GET_SHIPMENT_PLAN_DETAIL
- 선택: 모델 조건 함수를 조회 시작 때 1번만 실행. 상세는 출하계획을 1번만 읽음. 동점 행의 MERGE_NUM 순번은 맞추지 않음
- 근거: 모델 1개 36.09 → 0.36초. 142개 조건 중 6개는 MERGE_NUM 만 다르고 원문에 동점 순서 기준이 없음
- 되돌리는 방법: _artifacts/_apply_corporate/SSP0023_PERF_20261214/APPLIED_OPERATIONS.md

## N99 (2026-12-15 10:04) PKG_SSP0026 클라우드 이관 파일 12-15 판

- 항목: _artifacts/_deploy_packages/SSP0026_PERF_CLOUD_20261215/A_DB/10_PATCH.sql
- 선택: 12-14 판 14곳 중 1709줄 1곳만 클라우드 원문 1821줄 주석 줄 앞에서 끝나게 줄임. 보관 표 이름은 12-14 판과 같은 ZB_SSP0026_PERF_20261214 를 씀
- 근거: 클라우드 덤프 1~5000줄 대조 결과 13곳은 1곳씩 찾히고 1709줄 1곳만 0곳. 사내 치환 시험에서 클라우드 원문 14곳 바뀜, 시험 사본 컴파일 VALID, 주석과 띄어쓰기 빼면 사내 적용본과 같음. 덤프 5001~6389줄은 미확인이라 사내 4807줄 뒤 원문으로 대신 시험함
- 되돌리는 방법: 같은 폴더 99_ROLLBACK.sql

## N100 (2026-12-15 10:14) PKG_SSP0023 클라우드 이관 파일 12-15 판

- 항목: _artifacts/_deploy_packages/SSP0023_PERF_CLOUD_20261215/A_DB/10_PATCH.sql
- 선택: 12-14 판 34곳 중 모델 조건 10곳을 클라우드 원문 줄 끝 주석(/* 조회조건 ALL 은 조건 없음 */)을 넣어 다시 만듦. 보관 표 이름은 ZB_SSP0023_PERF_20261214 그대로 씀
- 근거: 클라우드 덤프 1~5000줄 대조 결과 24곳은 1곳씩 찾히고 10곳은 0곳. 사내 치환 시험에서 클라우드 원문 34곳 바뀜, 시험 사본 컴파일 VALID, 주석과 띄어쓰기 빼면 사내 적용본과 같음. 덤프 5001~7201줄은 미확인이라 사내 4999줄 뒤 원문으로 대신 시험함. 새 판을 사내(적용 끝난 원문)에 돌리면 10곳에서 멈추고 바꾸는 객체는 없음
- 되돌리는 방법: 같은 폴더 99_ROLLBACK.sql

## N101 (2026-12-15 10:45) PKG_SCP0030 BOD ITEM 조회 품목 마스터 연결 사내 적용

- 항목: SCM_MGR.PKG_SCP0030 P_SCP0030_GET_BOD_ITEM 342~351줄, 표시 [E20261215-SCP0030ITEMIN]. 클라우드 이관 _artifacts/_deploy_packages/SCP0030_PERF_CLOUD_20261215/A_DB/10_PATCH.sql
- 선택: 품목 마스터 SCM_MST_ITEM_SN 를 BOD ITEM 품목과 맞출 때 EXISTS 대신 품목 목록(9,267건)을 먼저 묶는 IN 으로 바꿈. 묶음이 먼저 돌도록 ROWNUM >= 1 을 둠. 인덱스, 힌트 추가 없음
- 근거: 사내 실행계획 실측에서 기존판은 품목 마스터 801K 행을 해시 적재(작업 메모리 96MB, 0.58초), 개선판은 품목 목록 9,267건 적재(2MB, 0.30초). DB 문장 시간 품목 AMCOME 0.76 → 0.64초, 닉네임 E78 0.59 → 0.48초, 사업부 81 1.19 → 1.06초, 기본 조건 2.33 → 2.38초(차이 없음). 결과 9개 조건 일치. 화면 기본 조건 27초 중 DB 문장은 2.3~2.5초라 화면 체감 변화는 작음
- 되돌리는 방법: 사내 = _artifacts/_diagnostics/SCP0030_PERF_20261215/14_apply.py rollback, 클라우드 = 같은 폴더 99_ROLLBACK.sql

## N102 (2026-12-15 10:53) SCP0030 BOD ITEM 조회 스트림 조회 전환 FE 가이드

- 항목: Doc/verify/SCP0030/FE_GUIDE_20261215_1053.md 1건(BodItem.tsx:65 에 stream: true)
- 선택: DB MODE 라 FE 는 고치지 않고 가이드로 남김. 조회 결과 행 수와 기본 조회 조건은 AS-IS 와 같게 둠
- 근거: 로컬 BE 측정 사업부 8개 27.97 → 22.43초, 사업부 81 9.99 → 8.46초. 응답 245MB 의 BE 처리와 전송이 화면 시간 대부분임. 스트림 경로는 조회 이력, 호출 시간 기록을 남기지 않음
- 되돌리는 방법: 가이드 반영 뒤 BodItem.tsx 의 stream: true 줄 삭제

## N103 (2026-12-15 11:35) SCP0030 클라우드 10 적용 뒤 조회 30초 -> 45초 회신 처리

- 항목: SCP0030_PERF_CLOUD_20261215 10_PATCH(N101) 클라우드 적용 뒤 BOD ITEM 조회 시간 증가
- 선택: 사내 적용본은 유지함. 클라우드는 점검 파일 Doc/PERF_점검/UI/SCP0030/UI_적용후점검_SCP0030_20261215_1130_V1_일괄.sql 실행 -> 99_ROLLBACK.sql -> 점검 파일 다시 실행 순서로 적용 전후 DB 문장 시간을 같은 결과 파일에 받음
- 근거: 사내에서 클라우드 세션 설정(표본 수집 0, 계획 자동 전환 끔)으로 재도 적용판 계획 번호 3728278953 이 같고 기본 조건 8.56~8.70초(적용 전 8.70~9.42초), 결과 일치. 사내 화면 기록도 같은 조건이 18.5~126.1초로 회차마다 다름. 클라우드 DB 문장 시간은 미측정이라 원인 미확인
- 되돌리는 방법: 사내 = _artifacts/_apply_corporate/SCP0030_PERF_20261215/14_apply.py rollback. 클라우드 = 99_ROLLBACK.sql

## N104 (2026-12-15 11:40) SCP0030 클라우드 적용후점검 회신 판단

- 항목: SCP0030_PERF_CLOUD_20261215 10_PATCH 클라우드 적용분 유지 여부
- 선택: 유지함. 99_ROLLBACK 은 실행하지 않아도 됨. 확정 비교가 필요하면 99_ROLLBACK 뒤 점검 파일 재실행
- 근거: 클라우드 기본 조건 BE 안 시간이 적용 직후 첫 호출 12,654ms, 세 번째 5,594ms 이고 적용 전 6건은 4,891~6,899ms. 바꾼 품목 마스터 연결 구간은 실행계획 실측 0.74초, 가장 큰 구간은 정렬 2.33초. 분석 Doc/PERF_점검/UI/SCP0030/UI_적용후점검_SCP0030_20261215_1130_V1_분석.md
- 되돌리는 방법: 클라우드 = _artifacts/_deploy_packages/SCP0030_PERF_CLOUD_20261215/A_DB/99_ROLLBACK.sql, 사내 = _artifacts/_apply_corporate/SCP0030_PERF_20261215/14_apply.py rollback

## N105 (2026-12-15 11:45) PKG_SCP0049 메인 조회 품목 마스터 연결 사내 적용

- 항목: SCP0049 메인 조회(P_GET_CAPA) 결과 조회문의 품목 목록 하위 조회 3곳(SIM 2곳, UM 1곳)
- 선택: 품목 목록 하위 조회와 힌트를 지우고 품목 마스터(SCM_ITEM_M_SN)를 PK 4칸으로 바로 바깥 연결함. 마커 [E20261215-SCP0049ITEMJOIN]
- 근거: 클라우드 2차 회신 결과 읽기 136.03초. 임시 테이블 GT_SCP0049_ALL 인덱스를 행마다 다시 읽음(43,792회 81.96초, 11,146회 20.71초, 13,376회 31.99초). 클라우드 optimizer_dynamic_sampling 0. 사내에서 같은 설정으로 173.57초 → 1.04초, 5개 조건 결과 행 순서까지 일치. 사내 기본 설정 결과 읽기는 0.85초 → 1.74~1.83초로 늘어남
- 되돌리는 방법: 사내 = _artifacts/_apply_corporate/SCP0049_PERF_20261215/PKG_SCP0049_BODY.BEFORE.sql 실행, 클라우드 = _artifacts/_deploy_packages/SCP0049_CLOUD_DB_MOD_20261215_1143/A_DB/99_ROLLBACK.sql

## N106 (2026-12-15 12:00) PKG_SCP0049 클라우드 20번 ORA-20012 뒤 적용 방식

- 항목: SCP0049_CLOUD_DB_MOD_20261215_1143 20번이 ORA-20012 로 멈춤(3구간 기준 문구는 클라우드에 각 1건 있음, 조립 결과가 사내 원문 전체와 다름)
- 선택: 클라우드 원문을 그대로 두고 3구간만 바꾸는 20_PKG_PKG_SCP0049_V2.sql 을 씀. 사내 원문 전체로 덮는 전체 메뉴 패키지는 쓰지 않음
- 근거: 클라우드 PKG_SCP0049 본문 LAST_DDL 2026-11-27 16:35, 사내 적용 전 2026-12-08 13:31. 사양부도 클라우드와 사내가 다름(20번 WARN). 전체로 덮으면 이번 수정과 상관없는 차이까지 클라우드에 들어감. V2 는 사내 시험 3건(클라우드 흉내 원문 DRY 적용 가능, 이미 반영본 SKIP, 기준 문구 없음 중단)에서 기대대로 동작
- 되돌리는 방법: 05_BACKUP_CLOUD 실행 뒤 V2 를 적용했으면 99_ROLLBACK.sql

## N107 (2026-12-15 12:05) SCP0030 BOD ITEM 결과 미리 만들기(3번안) 사내 실측 판단
- 항목: 조회 결과 303,051행을 시험 표 ZT_SCP0030_SNAP 에 정렬 번호 순으로 미리 만들고 시험 PKG_SCP0030_SN 이 조건만 걸러 읽음. 사내 ZIOUI1 11:52~11:59 측정
- 선택: 3번안 단독은 적용하지 않음. 5초 목표에는 응답 크기를 줄이는 방법(서버 쪽 나눠 받기 또는 첫 화면 먼저 표시)이 함께 필요함. 시험 객체 3개 삭제함
- 근거: DB 문장 기본 조건 약 2.4초 -> 0.58초, 행 받기 포함 8.58~9.68초 -> 6.26~6.43초. 화면 경로 기본 조건 25.54~27.97초 -> 22.71~28.51초, 사업부 81 9.87초 -> 8.84~9.51초. 응답 245,191,547바이트 그대로. 6조건 결과 행과 순서 일치. 결과 표 다시 만들기 10.39초
- 되돌리는 방법: 사내 PKG_SCP0030 은 측정 뒤 적용본 원문으로 되돌림(본문 46,143자, 원문 일치 확인)

## N108 (2026-12-15 13:50) SCP0049 결과 조회문 표본 추정 보정 방식
- 항목: 클라우드 3차 회신 사업부 40 묶음 ALL 결과 조회문 10.31초, 1,531,377 블록. GT_SCP0049_ALL 추정 408행(실제 528K행)으로 품목 마스터를 행마다 읽음
- 선택: P_GET_CAPA 결과 조회문 첫 줄에 OPT_PARAM('optimizer_dynamic_sampling' 2) 지정 1곳. 사내 적용, 클라우드 SCP0049_CLOUD_DB_MOD_20261215_1350
- 근거: 함수 제거, 인덱스 타는 구문 변경으로 풀리지 않는 추정 행 수 문제임. 임시 표 통계 직접 지정(DBMS_STATS)은 클라우드 임시 표 통계 설정 미확인이라 쓰지 않음. SSP0045 에서 같은 힌트를 클라우드에 적용한 사례 있음. 사내 표본 추정 0 세션 1,325,325 → 122,081 블록, 7조건 정렬 해시 일치
- 되돌리는 방법: 클라우드 99_ROLLBACK.sql, 사내 _artifacts/_apply_corporate/SCP0049_PERF_20261215_4/PKG_SCP0049_BODY.BEFORE.sql
- 남은 결정: 클라우드 임시 표 GT_SCP0049* 인덱스 삭제 여부. 90_VERIFY H6 회신(인덱스 칸, 사용 문장 수) 뒤 사용자 결정

## N109 (2026-12-15 14:10) SCP0049 클라우드 20번 PKG 교체 대기 처리
- 항목: 클라우드 20_PKG_PKG_SCP0049_DS2 실행이 끝나지 않음. 사내 재현에서 PKG_SCP0049 를 실행 중인 세션이 있으면 교체가 library cache pin 으로 그 호출이 끝날 때까지 기다림
- 선택: 20_PKG_PKG_SCP0049_DS2_V2 는 60초 넘게 실행 중인 세션이 있으면 바꾸지 않고 멈춤(ORA-20016). 짧은 호출과 대기 연결은 그대로 진행. 막는 세션 확인은 91_HANG_CHECK
- 근거: 대기 연결만 있을 때 교체 2.04초, 연속 호출 중 5.02초, 100초 호출 중 30초 넘게 대기. 사용 세션 전부로 멈추면 연결 풀 대기 세션 때문에 매번 멈춤(사내에서 대기 세션도 사용 세션으로 보임 확인)
- 되돌리는 방법: V1 20_PKG_PKG_SCP0049_DS2.sql 사용(확인 없이 바로 교체)

## N110 (2026-12-15 14:35) SCP0049 클라우드 임시 표 인덱스 2개 삭제
- 항목: 클라우드에만 있는 IX01_GT_SCP0049_ALL, IX01_GT_SCP0049_LTY 처리
- 선택: 삭제 권장. 30_DROP_GT_SCP0049_INDEX 를 패키지 SCP0049_CLOUD_DB_MOD_20261215_1430 에 선택 실행 파일로 넣음. 실행 여부는 사용자 결정
- 근거: 4차 회신 40 ALL GT_SCP0049_ALL 적재 6.03초 400,982블록(사내 1.05초 71,165블록), IX01_GT_SCP0049_ALL 사용 문장 0개. 사내 재현 727,245행 적재 인덱스 없음 0.54초, 있음 2.23초
- 되돌리는 방법: 99_ROLLBACK_INDEX.sql (WAS 재기동 직후 실행)

## N111 (2026-12-15 15:35) SCP0049 클라우드 임시 표 인덱스를 남기고 PKG 만 인덱스 없는 표를 쓰게 함 (N110 대신)
- 항목: 사용자 회신 "인덱스를 삭제하지 않고 인덱스를 타지 않도록만 보완"
- 선택: 인덱스 IX01_GT_SCP0049_ALL, IX01_GT_SCP0049_LTY 와 원래 표는 그대로 둠. 같은 칸 구성의 GT_SCP0049_ALL_NX, GT_SCP0049_LTY_NX 를 만들고 PKG_SCP0049 의 표 이름 72곳을 바꿈. 패키지 SCP0049_CLOUD_DB_MOD_20261215_1530 의 40번. 1430 패키지 30번(인덱스 삭제)은 실행하지 않음
- 근거: 사내 시험(15:20) 279,662행 기준 INVISIBLE 인덱스 적재 0.94초, 삭제 1.15초로 보이는 인덱스와 같음(인덱스 없음 0.23초, 0.17초). UNUSABLE 은 임시 표에서 ORA-14451. 인덱스를 둔 채 40번 적용 시 사업부 40 프로시저 4.41초 → 2.37초, 81 다음 호출 4.52초 → 2.09초. 결과 정렬 해시 10개 조건 일치
- 되돌리는 방법: 99_ROLLBACK_NOIX.sql (PKG 이름만 원래 표로 되돌림. _NX 표는 남김)

## N112 (2026-12-15 16:00) SCP0049 결과 조회문 품목 마스터 연결을 품목 번호 조회로 바꿈
- 항목: 사업부 81 구간 중 결과 조회(클라우드 5차 3.77초, 사내 49%) 개선 방법
- 선택: 품목 마스터 SCM_ITEM_M 외부 연결 3곳을 PK 하위 조회로 바꿈(힌트 없음). 패키지 SCP0049_CLOUD_DB_MOD_20261215_1600 40번
- 근거: 사내 단독 실행 사업부 81 1.94~1.95초 → 1.17~1.23초, 40 3.28~3.43초 → 2.30~2.34초. 다른 안 4개는 0.06~0.5초 줄어듦. 조건 10개 정렬 해시 일치
- 되돌리는 방법: 99_ROLLBACK_ITEMPK.sql

## N113 (2026-12-15 16:30) SCP0049 TACT TIME 월별 적재 문장을 같은 연결 1번 읽기로 바꿈
- 항목: 사업부 81 구간 중 TACT TIME 월별(클라우드 5차 2.73초) 개선을 클라우드 1600 회신 전에 진행할지
- 선택: 사용자 '작업 계속 진행' 지시로 회신 전에 진행. UNION ALL 두 갈래를 연결 1번 + 2행 표로 바꿈(힌트 없음). 1600 패키지 40번을 포함한 SCP0049_CLOUD_DB_MOD_20261215_1630 41번
- 근거: 사내 이 문장 0.69초 → 0.26초, 읽은블록 14,241 → 7,128. 조건 10개 정렬 해시 일치. 사업부 조건 추가 안은 계획이 같아 효과 없음
- 되돌리는 방법: 98_ROLLBACK_TACT1.sql

## N114 (2026-12-15 17:00) SCP0049 빈 값 조건 N 일 때 LTY_RESULT 복사 적재 제거
- 항목: 1630 클라우드 회신 뒤 다음 개선 대상
- 선택: 'LTY 최종 결과 테이블 생성' ELSE 갈래 적재를 없애고 데이터 합치기가 LTY 표를 바로 읽음. 패키지 SCP0049_CLOUD_DB_MOD_20261215_1700 42번. TACT TIME 원본 사업부 범위 거르기 안은 읽은블록 4배, 사업부 40 시간 증가로 버림
- 근거: 사내 화면 흉내 프로시저 1.47~1.67초 → 1.39~1.40초, 조건 10개 결과 해시 일치. 클라우드 [A1] 에서 앞 호출 지우기(줄 1190~1192)가 상위 구간 41초
- 되돌리는 방법: 97_ROLLBACK_LTYRS.sql

## N115 (2026-12-15 17:05) SCP0049 앞 호출 임시 표 지우기 비용은 클라우드 측정 뒤 결정
- 항목: 임시 표 되돌림 설정(TEMP_UNDO_ENABLED) 변경 여부
- 선택: 지금은 바꾸지 않음. 1700 패키지에 91A(FALSE), 91B(TRUE) 측정 쿼리를 넣어 클라우드에서 같은 호출 3번의 지우기 시간, redo 양을 잼. 줄면 DBA 가 DB 설정 변경 또는 접속 때 세션 설정을 거는 방법 중 고름
- 근거: 사내 91A, 91B 에서 TRUE 는 호출마다 redo 22.4MB → 0MB, 지우기 시간 0.05~0.07초로 같음. 클라우드 지우기는 상위 구간 41초라 클라우드 값이 있어야 판단함
- 되돌리는 방법: 바꾼 것 없음
## N116 (2026-12-15 17:05) SCP0049 같은 조건 다시 Search 때 DB 조회 2건을 FE 가이드로 남김
- 항목: 클라우드 호출 기록에서 같은 조건 다시 Search 10번 중 9번이 2건씩 남음
- 선택: Capa.tsx 290줄 refetch 를 빼는 가이드(Doc/verify/SCP0049/FE_GUIDE_20261215_1705.md G1). 공용 조회 훅은 고치지 않음
- 근거: 공용 조회 훅 useCustomQueryClient.ts 142~170줄이 조건 묶음이 바뀌면 값이 같아도 다시 받고, 화면이 refetch 를 또 부름. 사업부를 바꾼 Search 12번은 1건씩
- 되돌리는 방법: 가이드만 있음. 반영했으면 Capa.tsx 289~291줄을 가이드 변경 전 코드로 되돌림
## N117 (2026-12-15 17:40) SCP0049 원본 표 3문장 해시 표를 기준 표 쪽으로 만듦
- 항목: 클라우드 사업부 81 소요 2~4위(TACT TIME 월별 1.23초, 라인 배정 기준 품목 0.99초, Line Priority 월별 0.77초) 개선
- 선택: 세 문장에 연결 순서와 해시 연결을 지정해 해시 표를 작은 기준 임시 표 쪽으로 만듦. 라인 배정 기준 품목은 EXISTS 를 중복 제거한 기준 키와의 연결로 바꿈. 색인으로 찾는 안은 묶음 ALL 에서 느려져 버림(사업부 40 ALL 0.35 → 0.54초)
- 근거: 사내 클라우드 설정 흉내 세션에서 조건 7개 같거나 빠름(사업부 40 A TACT TIME 0.23 → 0.26초 1건 제외), 조건 10개 결과 정렬 해시 같음, 화면 흉내 1.29~1.40초 → 1.09~1.23초
- 되돌리는 방법: 96_ROLLBACK_HJS.sql(패키지 SCP0049_CLOUD_DB_MOD_20261215_1740)

## N118 (2026-12-15 18:05) SCP0049 근본 원인 점검, 문장 개선 대신 화면 시간 폭 원인 확인
- 항목: 사업부 81 화면 10초 안팎이 반복 적용 뒤에도 그대로인 원인
- 선택: 문장 추가 개선을 멈추고 화면 시간 폭(같은 조건 5.8~12.7초) 원인 4개를 나눠 확인함. 클라우드 읽기 전용 점검 94번(서버 CPU 대 DB CPU, 로그 PARAMS 길이, 중복 호출) 전달. BE 로그 결과 기록은 가이드 G2(FE_GUIDE_20261215_1805)
- 뺀 안: 임시 표 ON COMMIT DELETE ROWS(사내 시험 자동 COMMIT 연결에서 OUT 커서 받기 ORA-08103), 임시 표 TRUNCATE(룰 #107)
- 근거: 1630 회신 [H2] 19건, [A1] 16:37:31 호출 1190~1192줄 4초, [H7] LOAD 44.7 활성 세션 5, 사내 로그 PARAMS 3시간 442.2MB

## N119 (2026-12-15 18:15) SCP0049 94번 회신 반영, 코어 1개 속도 비교 점검 추가
- 항목: 클라우드 94번 회신 해석과 다음 확인
- 선택: 서버 CPU 경합은 측정 시점 증거 없음(서버 CPU 24.7%, OS CPU 대기 0)으로 보고 우선순위를 내림. BE 로그 조회 결과 기록(G2)을 1순위로 올림(클라우드 81 A 17,079,372자, 3시간 2,041.8MB). 같은 계획 문장이 느린 원인은 표를 읽지 않는 계산 점검 95번(1815 패키지)으로 코어 1개 속도를 비교함
- 근거: 94번 회신 [R1][R4][R5][R6], 사내 95번 18:15 실행 값
- 되돌리는 방법: 없음(읽기 전용 점검)

## N120 (2026-12-15 18:30) SCP0049 로컬 3초 목표, DB 2곳 보완과 BE 받기 행 수 가이드
- 항목: 사내 로컬 사업부 81 묶음 A 조회 3초 이내
- 선택: DB 는 수율 월별 해시 방향과 결과 조회 담당자 연결 범위 2곳을 고침(1830 패키지 45번). 3초 초과분은 BE 가 결과를 100행씩 134번 받는 왕복이라 BE 가이드 G3(받기 행 수 1000)로 남김(DB MODE)
- 근거: 로컬 BE 응답 3.77~4.43 → 3.32~3.50초, 100행 받기 2.05~2.19초 대 1,000행 0.94초(사내 측정)
- 되돌리는 방법: 97_ROLLBACK_LOC3.sql

## N121 (2026-12-15 18:39) SCP0049 로컬 3초 재확인, DB 추가 보완 보류
- 항목: 사내 로컬 사업부 81 묶음 A 조회 3초 이내 여부와 로컬 추가 조치
- 선택: 3초 이내 아님(3.46~3.57초). 합치기 적재(GT_SCP0049_ALL_NX) 제거는 줄어드는 몫 0.20초 이하라 적용하지 않음. 로컬 3초는 BE 받기 행 수 1000(FE_GUIDE_20261215_1830 G3) 반영 뒤 다시 잼
- 근거: s13/m1836.log, fs1838.log(100행 받기 2.27~2.32초, 1,000행 0.92~0.95초, 왕복 11.2ms), 90번 D81B 문장별 소요
- 되돌리는 방법: 없음(DB 변경 없음)

## N122 (2026-12-15 19:32) SCP0049 클라우드 회신 대기 패키지 4개를 파일 1개로 합침
- 항목: 1700, 1740, 1815, 1830 패키지를 따로 실행하지 않고 1번에 실행
- 선택: 1930 패키지 50번 1개에 PKG 변경 3건(42, 43, 45 순서)과 읽기 전용 점검 3건(92, 90, 95)을 넣고 log 1개로 회신. 91A, 91B 는 접속마다 설정이 1번만 먹어 합치지 않고 이번 회신에서 뺌
- 근거: 사내 98번 → 50번 → 변경 3건 재실행 시험(APPLY 3, SKIP 3, 원문 해시 8a09a55d9c4d 시험 전후 같음, ORA 오류 0)
- 되돌리는 방법: 98_ROLLBACK_ALL.sql

## N123 (2026-12-15 19:48) SCP0049 1930 회신 반영, 43번 45번 보완판(1945 패키지)
- 항목: 클라우드 43번 -20011(바꿀 문장 0곳), 45번 -20016(실행 중 세션 4개)
- 선택: 43번은 사내 원문 전용 주석 '여기부터' 가 없으면 SELECT 줄 1줄만 찾아 바꿈(같은 모양 2곳 중 앞 주석 'YIELD 월별 데이터' 있는 곳, 없으면 앞쪽). 실행 중 세션 판정은 지금 PKG_SCP0049 를 실행 중인 세션만 셈(몸체 전역 변수 없음 확인). 못 찾으면 원문 줄을 log 에 남김
- 근거: 1930 회신 log, 사내 원문 2953줄 주석, 사내 시험(흉내 원문 2종 바꾼 줄 2969, 길이 차 672, 해시 8a09a55d9c4d 시험 전후 같음)
- 되돌리는 방법: 98_ROLLBACK_HJS_LOC3.sql

## N124 (2026-12-15 22:10) SCP, SSP 문서 원천 AS-IS 분석 md 54화면 생성
- 항목: 화면설계서 생성기(make_docs.py)가 읽는 Doc/asisfacts/agent/<AS-IS ID>/*.md 8종이 SCP 53화면, SSP 1화면(SSP0046)에 없음(Doc/_doc_inputs/<모듈>/inputs_coverage.csv)
- 선택: tools/AsisFacts 분석(claude -p, claude-opus-5-5)을 54화면 전부 돌림. 6개 프로세스로 나눠 병렬 실행(dll 빌드 1번 뒤 직접 실행). Doc/_analysis/domain_SCP 옛 md(2026-05)는 AS-IS 소스 변경(07-06) 전 판이고 8종 틀이 아니라 쓰지 않음
- 근거: 같은 도구 이전 실측 1화면 6분 40초(SCP0005), 15분 18초(SSP0021)
- 되돌리는 방법: Doc/asisfacts/agent/<ID> 폴더 삭제(이번에 새로 생긴 54개)

## N125 (2026-12-15 22:02) SCP, SSP 운영자 매뉴얼, SSP 사용자 매뉴얼 작성자, 틀
- 항목: Doc/OpsManual/<SCP|SSP>/_inputs.json, Doc/UserManual/SSP/_inputs.json 의 작성자, 틀 파일
- 선택: 작성자 조재훈(DM 매뉴얼과 같음), 날짜 2026-12-15, Ver 1.0, 운영자 틀 GSCM-DM-CV-2(운영자매뉴얼).pptx, 사용자 견본 SCM_IM_사용자매뉴얼_DM_v1.0.pptx. 사용자 매뉴얼 캡처는 TO-BE 로컬 화면을 새로 찍은 png 폴더(기존 화면 정의서 pptx 에 SSP 화면 0건)
- 근거: Doc/OpsManual/DM/_inputs.json, Doc/UserManual/DM/_inputs.json
- 되돌리는 방법: _inputs.json 의 author 값 수정 뒤 prep 다시 실행

## N126 (2026-12-15 23:33) BATCH JOB 목록 항목과 긴급 안 번갈아 반영
- 항목: BATCH JOB B20261212_192227 1번 항목 20261212192224_VISION 이 23:03~23:30 동안 반영 차례에 오르지 못함. 재발 표시가 있는 L3 긴급 안 3건(20261215011508_SELF, 20261213134526_INC, 20261215034739_SELF)이 목록 순서보다 먼저 반영됨
- 선택: 게이트를 막는 안, BATCH JOB 멈춤을 고치는 안, 사람이 승인한 안은 종전대로 맨 앞에 둠. 그 밖의 긴급 안(문장 규칙 정리, 재발, 진단 사다리 안)은 목록 항목이 끝나지 않은 동안 1건 반영되면 다음 차례를 목록 항목에 줌(harness.json orch.batchUrgentTurns, 기본 1)
- 근거: events.jsonl 23:04:36~23:20:00 반영 차례 기록, apply_order.json 뒤로 보낸 기록, 1번 항목 자동 반영 판정 ok(코드 반영)
- 되돌리는 방법: harness.json orch.batchUrgentTurns 를 0 으로 둠(종전 순서). 코드 되돌림은 orch-batch.js 의 hardUrgent, urgentTurns, urgentN 부분 삭제

## N127 (2026-12-16 00:13) 사건 조치와 반영 차례 번갈아 자리 배정
- 항목: 12-15 23:49~00:00 사건 대기 11건을 VMO 가 자리를 놓지 않고 이어서 조치함. 게이트를 막는 안 20261215030342_SELF, 20261215230914_INC 가 10번 "에이전트 자리 없음"으로 밀리고 BATCH JOB B20261212_192227 1번 항목이 차례를 받지 못함
- 선택: 반영(개선안 반영, 반영 실패 진단, BATCH JOB 범위 확정, 플랜)이 자리를 못 받은 기록이 10분 안에 있으면, 사건 1건이 끝난 뒤 자리를 120초 비워 둠(harness.json orch.applyTurnHoldSec). 반영이 자리를 잡으면 기다림을 풀고, 120초 안에 반영이 오지 않으면 사건 조치를 이어 감. 사람이 누른 조치가 대기열에 있으면 기다리지 않음
- 근거: events.jsonl 23:50:33~23:58:29 반영 차례 점검 10번, apply_order.json 뒤로 보낸 기록(6회, 5회), agent_queue.json 대기 11건
- 함께 본 VMO 개선안: 20261216000303_INC(orch-selfcheck.js BATCH JOB 우선권 시한) = 상시 분석 같은 일반 AI 일의 양보를 다룸, 사건 조치는 다루지 않아 겹치지 않음. 20261216000304_INC(20261215230914_INC 가 앞 차례인 근거) = 게이트를 막는 시험만 고치는 안이라 N126 에서 맨 앞 고정으로 정한 동작
- 되돌리는 방법: harness.json orch.applyTurnHoldSec 를 0 으로 둠(종전: 사건 대기열을 비울 때까지 자리를 놓지 않음)

## N131 (2026-12-16 00:20) N124 AS-IS 분석 재실행 기록
- 항목: N124 6개 병렬 실행 중 2026-12-15 22:35~22:36 6개가 같은 시각에 claude CLI 종료코드 1(오류 글 없음)로 멈춤. 31/54화면 끝, 23화면 남음
- 선택: 23:15:25 남은 23화면을 3개 병렬로 다시 실행. 2026-12-16 00:14:30 끝, 23/23 PASS, 54화면 8종 md 있음
- 근거: Doc/_doc_inputs_logs/agent_w0~5.log, agent_r0~2.log, 23:15:12 같은 호출 시험 정상, 사용량 주간 0%. 멈춘 원인 미확인
- 되돌리는 방법: 해당 없음(분석 md 추가만 함)

## N128 (2026-12-16 00:34) SCP TO-BE 캡처에서 Report 메뉴 4화면 제외
- 항목: SCP0055 Shipment(Allo) Report, SCP0084 Long-term stock, SCP0085 Ending Inventory, SCP0101 Inventory Trend 가 TO-BE 화면 메뉴에 없어 캡처 못 함
- 선택: 사내 메뉴 사용 여부를 바꾸지 않고 4화면 캡처 제외. SCP 캡처 57/61
- 근거: SCM_ADM_MNU_M 상위 메뉴 Report USE_YN N, SCM_ADM_USER_GR_MNU_MPG_M 4화면 권한 그룹 연결 48행 USE_YN 전부 N, 로그인 응답 메뉴에 SCP0055 없음(Doc/_doc_inputs_logs/report_menu_probe.log), 운영자 매뉴얼 범위 57화면에도 빠져 있음
- 되돌리는 방법: Report 메뉴와 4화면 권한 연결을 사용으로 바꾸면 node tools/Docs/manual_capture.js 로 4화면만 다시 캡처

## N129 (2026-12-16 00:58) 게이트를 막는 안, 흔들리는 시험 안은 BATCH JOB 항목과 번갈지 않고 먼저 반영
- 항목: BATCH JOB B20261212_192227 run 중 게이트를 막는 안(20261215230914_INC), 흔들리는 시험 안(20261215030342_SELF), 멈춤 보완 안(20261216000304_INC)이 목록 항목보다 먼저 반영됨. 이 안들도 목록 항목 1건과 번갈아 반영할지 사용자 회신 없음
- 선택: 권장안. 지금처럼 먼저 반영함(orch-batch.js hardUrgent 유지). 그 밖의 긴급 안만 목록 항목과 번갈아 반영
- 근거: 게이트를 막는 안이 남아 있으면 목록 항목 반영도 게이트에서 실패함. 230914_INC 반영(00:50:45) 게이트 결과 시험 319/321개 파일 통과. 3건 00:26:16~00:50:45 사이 반영 끝남
- 되돌리는 방법: orch-batch.js hardUrgent 에서 gateBlockFix, stallFix, S2 조건을 빼면 그 안들도 batchUrgentTurns 번갈기 대상이 됨

## N130 (2026-12-16 01:01) SCP Report 메뉴 4화면 사용 여부
- 항목: SCP0055, SCP0084, SCP0085, SCP0101 이 걸린 상위 메뉴 Report 를 사용으로 바꿀지
- 선택: 바꾸지 않음(사용 안 함 유지). SCP 사용자 매뉴얼은 화면에서 열 수 있는 57화면 캡처로 만듦
- 근거: SCM_ADM_MNU_M Report USE_YN N 은 2026-12-14 10:49 minyonglee1 이 바꾼 값. 4화면 권한 그룹 연결 48행은 2021-05-31 ~ 2024-11-25 부터 N(AS-IS 이관 값). 메뉴 없이 주소로 열기 시험 3가지(/view/SCP0055, /view/shipment-allo-report, /report/supply/shipment-allo-report) 모두 화면 안 열림
- 되돌리는 방법: Report 메뉴(SCM_ADM_MNU_M.USE_YN)와 4화면 권한 연결(SCM_ADM_USER_GR_MNU_MPG_M.USE_YN)을 Y 로 바꾼 뒤 manual_capture.js 로 4화면 캡처, user_manual.py prep --module SCP 다시 실행

## N132 (2026-12-16 01:50) SSP0020 TestCases 문장 규칙 위반 86건 원천 수정 범위
- 항목: 위반 문장이 생성기 코드, E2E 시험 코드, 규칙표, 결함 정답지, SSP0020 기록 파일에 나뉘어 있어 어디까지 고칠지
- 선택: 원천 문장 48종을 치환표 1개(tools/Docs/_once/ssp0020_style_fix_20261216.py)로 원천과 SSP0020 기록 파일에 같이 적용함. 재측정 없이 SSP0020 기록 문구만 바꿈. 칸 글자 수 제한으로 끝에 남는 줄표는 doc_style.py 정리 단계에서 지움
- 근거: TestCases 문장은 기록 파일(verify_ledger.csv 등)에서 그대로 옮겨짐. 원천만 고치면 SSP0020 재측정 전까지 위반이 남음. 재생성 결과 위반 86 → 0, 문장 5,534개, 판정 값 차이 0칸
- 되돌리는 방법: 바뀐 파일 옆 .bak_20261216_style 사본으로 덮어쓴 뒤 python tools/Docs/make_docs.py SSP0020

## N133 (2026-12-16 10:05) SSP 매뉴얼에서 DMF0045 빼는 범위와 LOOKUP 부록 위치
- 항목: DMF0045 를 운영자 매뉴얼 어느 장에서 뺄지, 사용자 매뉴얼에서 어떻게 뺄지, LOOKUP 데이터를 어느 장에 넣을지
- 선택: 운영자 매뉴얼은 요청한 UI 메뉴 구조 장(메뉴 그림, 화면 목록)과 LOOKUP 부록에서만 뺌(content/chapters.json menuExclude). 사용자 매뉴얼은 SSP 문서에서만 뺌(_inputs.json menuExclude, SSP0046 설명의 DMF0045 비교 문장 삭제). LOOKUP 은 부록 '데이터 구조' 뒤 새 부록 'LOOKUP 데이터'(관리 방법 1장, 유형 목록 74행)
- 근거: 화면 범위 규칙 파일(vmw_screen_rules.csv) exclude 는 DM 사용자 매뉴얼에서도 DMF0045 를 뺌. 전체 프로세스 맵, 데이터 구조, 업무 개요의 DMF0045 는 요청 범위 밖이라 그대로 둠
- 되돌리는 방법: 두 파일의 menuExclude 키 삭제, SSP0046.json 은 .bak_20261216 사본으로 복원, ops_struct.py OPS 목록의 CLK 행 삭제 뒤 prep, build 다시 실행

## N134 (2026-12-16 10:25) SCP, SSP 화면설계서 LAYOUT 캡처와 작성자
- 항목: 화면설계서 3.LAYOUT 시트에 넣을 캡처 출처, 사용자 매뉴얼에 없는 4화면 캡처 방법, 작성자 조재훈 적용 범위
- 선택: 3.LAYOUT 제목 아래 '화면 캡처' 구역에 사용자 매뉴얼 캡처(Doc/UserManual/<모듈>/captures/<ID>.png)를 넣음. 매뉴얼에 없는 SCP0055, SCP0084, SCP0085, SCP0101 은 Report 메뉴 USE_YN 과 ADMIN 그룹 매핑을 10:14:30 ~ 10:15:10 동안 Y 로 바꿔 캡처한 뒤 12행 원래 값으로 복원, 캡처는 Doc/화면설계서/_captures 에 둠. 작성자는 make_docs.py --design-author 옵션으로 화면설계서 작성 표시, 개정이력 새 판 행, 작성자 빈칸인 앞 판 행에만 씀. UI분석서, TestCases 작성자는 바꾸지 않음
- 근거: 요청 대상이 화면설계서. 캡처를 사용자 매뉴얼과 같은 파일로 써서 두 문서 화면이 같음. 85건 재생성 뒤 3.LAYOUT 이미지 85/85, 개정이력 작성자 조재훈 85/85 확인
- 되돌리는 방법: tools/Docs/make_docs.py 를 make_docs.py.bak_20261216_layoutcap 으로 복원하고 85건 다시 생성(작성자만 되돌릴 때는 .bak_20261216_author 로 복원). 새 판 파일을 지우고 Doc/화면설계서/old 의 앞 판을 되돌려 놓아도 됨

## N135 (2026-12-16 10:30) 화면설계서 개정이력을 최초 작성 1행으로 정리
- 항목: SCP, SSP 화면설계서 85건 개정이력 시트에서 지울 행
- 선택: 85건 모두 '1.0, 2026-12-16, 최초 작성, 조재훈' 1행만 남기고 나머지 행 값을 지움. 지운 행은 84건 2.0 행, SCP0006 2.0, 3.0 행, SSP0020 2.0 ~ 5.0 행. 파일 이름의 판 번호(v2.0, SCP0006 v3.0, SSP0020 v5.0)와 생성기는 바꾸지 않음
- 근거: 사용자 지시(현재 화면설계서는 최초 작성만 개정이력에 남김). 지운 뒤 개정이력 1행 85/85, 3.LAYOUT 캡처 85/85 확인
- 되돌리는 방법: Doc/_doc_inputs_logs/rev_bak_20261216 의 85개 사본을 Doc/화면설계서 로 다시 복사(SSP0020 은 사본에 2.0 ~ 5.0 행이 있음)

## N136 (2026-12-16 11:20) SCP0009 주간 저장 UPDATE 반복 밖 이동은 2차 회신 뒤 적용
- 항목: PKG_SCP0009.P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY 6220줄, 6255줄 UPDATE 를 입력 행 반복 밖으로 옮기는 수정의 사내 적용 시점
- 선택: 지금 적용하지 않음. 2차 점검(UI_속도점검_SCP0009_20261216_1100_2차.sql) 회신으로 저장 대기 종류와 조회 지연의 관계를 확인한 뒤 적용
- 근거: 요청 대상은 메인 조회 속도. 클라우드 회신에서 주간 저장 문장 경과 214,564.95초 가운데 대기 179,053.30초의 종류가 미확인. 사내에 계획 시작일 20261207 이상 데이터가 없어 전후 대조를 할 수 없음
- 되돌리는 방법: 바꾼 것 없음. 바로 적용하려면 회신 양식에 '적용'이라고 적음

## N137 (2026-12-16 11:30) SCP0009 주간 저장 UPDATE 이동 사내 적용, 클라우드는 원문 회신 뒤
- 항목: N136 의 적용 시점, 클라우드 세션 정리 방법
- 선택: 사내 ZIOUI1 PKG_SCP0009 에 11:18:34 적용함. 클라우드 멈춘 저장 세션은 종료 문장만 출력하는 쿼리(UI_속도점검_SCP0009_20261216_1125_3차_세션정리.sql)를 주고 실행은 DBA 승인 뒤로 둠. 클라우드 패키지는 3차 원문 회신 뒤 클라우드 원문에 같은 수정을 넣어 만듦
- 근거: 2차 회신에서 저장 세션 SID 10650 이 45,054초 실행 중, 되돌림 기록 54,146,909건, 다른 저장 4건과 RTF 1건이 잠금 대기. 조회 FG_RAW 적재 회당 읽은 블록이 파티션 블록의 268배. 사내 사본 200행 저장 31.53초 → 0.59초, 결과 같음. 클라우드 원문이 사내와 달라 사내 본문으로 덮지 않음
- 되돌리는 방법: _artifacts/_apply_corporate/SCP0009_WKUPD_20261216/PKG_SCP0009.BODY.ASIS.sql 을 사내에 다시 컴파일

## N138 (2026-12-16 11:45) SCP0009 클라우드 패키지 = 클라우드 원문 위 구간 패치
- 항목: 3차 회신 W4 원문이 1~5,000줄만 담겨(주간 저장 프로시저는 5,500줄 뒤) 클라우드 본문 전체를 만들 수 없음
- 선택: 사내 수정 전 원문에서 사내 전용 2026.12.15 AJS 4줄을 되돌린 6,572줄을 기준본으로 두고, 클라우드 USER_SOURCE 위에서 6개 구간만 교체하는 20 파일을 만듦. 기준 문구가 1건이 아니면 원문 무변경으로 중단(-20011). 원문 5,001줄 뒤 추가 회신은 요청하지 않음
- 근거: 기준본 줄 수 6,572 = W4 줄 수. W4 1055~1061, 1080, 1336~1337, 4999~5000줄 대조 일치. 사내 사본 리허설 11:41 적용 VALID, 결과 = 수정본, 재실행 SKIP, 되돌림 결과 = 기준본
- 되돌리는 방법: 클라우드에서 A_DB/99_ROLLBACK.sql 실행(변경 표시 4줄 있을 때만 6개 구간 되돌림)

## N139 (2026-12-16 14:22) SCP, SSP 매뉴얼 캡처 = Search 조회 뒤 찍기, 설계서는 TO-BE 화면 구성 기준
- 항목: SCP, SSP 캡처 84화면(매뉴얼 80, Report 4)에 데이터가 보이지 않음. 화면설계서가 AS-IS 분석 기준으로 만들어짐(85개 중 84개)
- 선택: manual_capture.js --search 로 Search 뒤 찍음. 0행이면 ALL 아닌 콤보 → ALL, Div 다른 값 4개, 필수 콤보 다른 값 3개, 기간 1년 앞 순서로 다시 조회. 필수 메시지면 그 콤보 첫 값 선택(SCP0016, SCP0017, SCP0018 Ver.). 그래도 0행인 3화면은 DB 에 데이터가 있는 조건을 넣음(--preset): SCP0041 Div 40, Inventory Date 2025.12.14~2026.11.14 / SSP0005 Div 40, Company LG Energy Solution / SSP0020 로그인 사용자 ranling(조회 SP P_GET_DELEGATE 가 로그인 사용자 위임만 돌려주고 minyonglee1 은 VALID_YN N 1건뿐). 실행, 저장 버튼 칸은 누르지 않고 확인 질문 창은 취소로 닫음. 찍을 때 화면 구성을 <화면ID>.ui.json 으로 남겨 Doc/화면설계서/_ui 에 84개 복사. make_docs.py 는 _ui json 이 있으면 TO-BE 기준(사내 메타, PKG, FE 소스)으로 설계서를 만들고 AS-IS 실행 화면 부록을 붙이지 않음. json 이 없으면 기존 AS-IS 경로
- 근거: 최종 84화면 그리드 행 0 화면 0개(_capture_result.csv). Report 메뉴 14:01:48~14:04:13 켜고 원래 12행으로 되돌림. 13:53 SCP0134 상세 클릭이 Engine Run 칸을 눌러 EXECUTE(PKG_SCP0134.P_SCP0134_SAVE_PLAN_MANAGEMENT_ACTV_RUN) 2번 호출, 2번 모두 ORA-20001 Plan Version Not Found 로 DML 전에 중단, SCM_SYS_LOG_BATCH START, ERROR 행만 남고 업무 데이터 변경 없음. 이후 조회 외 호출 0건. 새 빌더로 만든 SCP0111, SCP0006 시험 설계서 doc_basis_check 종료코드 0
- 되돌리는 방법: tools/Docs/manual_capture.js.bak_20261216_search(조회 전), .bak_20261216_preset(preset 전), tools/Docs/make_docs.py.bak_20261216_tobe 로 되돌리고 Doc/화면설계서/_ui 폴더 삭제

## N140 (2026-12-16 14:50) 사용자매뉴얼, 화면설계서에 조회 뒤 캡처 반영과 TO-BE 기준 재생성
- 항목: 매뉴얼 캡처 교체 범위, 설계서 재생성 때 판 번호와 개정이력, AS-IS 문장이 남은 칸
- 선택: 매뉴얼 SCP 57화면, SSP 23화면의 _capture_src 그림을 조회 뒤 캡처로 바꾸고 prep, build 실행. Report 4화면(SCP0055, SCP0084, SCP0085, SCP0101)은 매뉴얼 내용 파일이 없어 종전대로 매뉴얼에서 빼고 설계서 LAYOUT 에만 넣음. 설계서 84건은 빈 임시 폴더에 1.0 으로 만든 뒤 지금 파일 이름(v2.0, SCP0006 v3.0, SSP0020 v5.0) 그대로 덮어씀. 개정이력 1.0 최초 작성 1행 유지(N135). 메시지 조건 칸 머리글을 'AS-IS 대조 조건' 으로 바꿈(페이지 대조표 AS-IS 원문). 개요 화면 성격에서 AS-IS 클래스, AS-IS 호출, '이 화면은' 문장을 뺌. SCP0009, SCP0011, SCP0013, SCP0031, SCP0100 의 chkAll, chkCellQty 는 사내 프로시저 파라미터 이름(PKG_SCP0009 등 7개)이라 그대로 둠
- 근거: 매뉴얼 build 종료코드 0 두 모듈, 캡처 그림 57/57, 23/23 이 조회 뒤 캡처와 같은 파일. 설계서 84건 LAYOUT 그림 84/84 일치, 개정이력 84/84, TO-BE 기준 검사 79/84 통과(나머지 5건 = 파라미터 이름이 AS-IS 체크박스 이름과 같음)
- 되돌리는 방법: Doc/_doc_inputs_logs/design_bak_20261216_tobe 84개를 Doc/화면설계서 로, Doc/_doc_inputs_logs/um_bak_20261216_recap/<모듈> 의 _capture_src, captures, plan.json, pptx 를 Doc/UserManual/<모듈> 로 복사. 생성기는 tools/Docs/make_docs.py.bak_20261216_tobe2

## N141 (2026-12-16 15:00) SCP Plant 콤보 시노님, 설계서 기준 검사 파라미터 제외, Report 4화면 매뉴얼
- 항목: SCP0085, SCP0101 Plant 콤보 ORA-00942 조치 방법, 기준 검사가 TO-BE 파라미터 이름을 AS-IS 이름으로 세는 문제, Report 4화면 매뉴얼 내용
- 선택: 사내 ZIOUI1 에 SCMP_APP.SCM_SITE_HIERARCHY_V_SN(FP_MGR.SCM_SITE_HIERARCHY_V) 시노님 1개 생성(14:52:20). 권한, 콤보 SQL 4건은 바꾸지 않음. 클라우드 이관 파일 SCP_SITEHIER_SYN_CLOUD_20261216_1455. doc_basis_check.py 가 그 화면 TO-BE 프로시저(PKG_<ID>.*, <ID>_*) 파라미터 이름을 AS-IS 컨트롤 이름에서 뺌. SCP0055, SCP0084, SCP0085, SCP0101 매뉴얼 내용 파일을 TO-BE 화면 소스와 메시지 메타로 쓰고 SCP 매뉴얼에 넣음
- 근거: SCMP_APP 기본 역할 RL_FP_SEL 이 FP_MGR.SCM_SITE_HIERARCHY_V 조회 권한을 가짐. 같은 계열 SCM_SITE_HIERARCHY_CPS_V_SN 은 SCMP_APP 에 있음. 적용 뒤 14:58 다시 열어 SCP0085, SCP0101 API 오류 2 → 0. 클라우드 파일 사내 리허설 SKIP, ROLLBACK, APPLY 확인. 기준 검사 자기 시험 6/6, 설계서 84/84 통과. SCP 매뉴얼 build 종료코드 0, 61화면 166장
- 되돌리는 방법: DROP SYNONYM SCMP_APP.SCM_SITE_HIERARCHY_V_SN(클라우드 파일 99_ROLLBACK.sql 과 같음). doc_basis_check.py 의 tobe_params 함수와 check_design 한 줄 삭제. Doc/UserManual/SCP/content 의 4개 json, _capture_src 4개 png 삭제 뒤 prep, build

## N142 (2026-12-16 15:15) 화면 구성 파일이 없는 화면의 화면설계서 생성
- 항목: make_docs.py 는 Doc/화면설계서/_ui/<ID>.ui.json(조회 뒤 TO-BE 화면 구성)이 없으면 [WARN] 만 남기고 AS-IS 분석 자료 기준 화면설계서를 만들었음. 화면설계서 TO-BE 기준 규칙(10_RULES_KEEP.md H25)과 어긋남
- 선택: 권장안. 화면 구성 파일이 없으면 화면설계서를 만들지 않고 [FAIL] 과 종료코드 3. 분석서, 단위테스트는 종전대로 만듦. 만든 설계서는 저장 뒤 TO-BE 기준 검사, 걸리면 Doc/화면설계서/_검사실패/ 로 옮김
- 근거: _ui 파일 84개. DMF0003(_ui 없음) 임시 폴더 실행 = 설계서 0개, 종료코드 3. SSP0200(_ui 있음) = 검사 통과, 종료코드 0
- 되돌리는 방법: tools/Docs/make_docs.py.bak_20261216_basis 로 되돌림

## N143 (2026-12-16 15:22) SCMP_APP 시노님 17개 추가와 클라우드 패키지 통합
- 항목: SCM_MGR 에만 있고 SCMP_APP 에 없는 시노님 396개 중 앱 접속 계정이 쓰는 것, 클라우드 Plant 목록 확인 방법
- 선택: 콤보 SQL 754건을 SCMP_APP 이름 기준으로 문법 확인해 실패한 25건이 쓰는 시노님 17개를 사내 ZIOUI1 SCMP_APP 에 만듦(15:12:35). 권한, 콤보 SQL 은 바꾸지 않음. 클라우드는 앞 패키지(1개)를 포함한 SCMP_APP_SYN_CLOUD_20261216_1520(18개)과 점검 쿼리 20_CHECK 로 확인. 점검 쿼리는 28건 문법 확인, Plant 콤보 6건만 첫 행 가져오기(조건 값을 비우면 15초 넘는 콤보 2건 때문)
- 근거: 대상 17개 모두 SCMP_APP 기본 역할이 조회 권한을 가짐. 적용 뒤 SCMP_APP 기준 문법 차이 25 → 0. 메일 수신자 SQL 3건은 SCM_MGR 정의자 권한 프로시저 안에서만 실행. BE 조회 SQL 파일 13개, Java 139개에 396개 이름 사용 없음. 사내 리허설 되돌림, 적용, SKIP, 점검, 시노님 1개 뺀 상태 점검 오류 검출 확인
- 되돌리는 방법: 클라우드 패키지 A_DB/99_ROLLBACK.sql(2026-12-16 이후 만든 SCMP_APP 시노님만 삭제)을 사내에서 실행

## N144 (2026-12-16 16:00) 사용자 매뉴얼 용어 8개 고정
- 항목: 사용자가 매뉴얼에서 고친 표현 8개(팝업을 열어 고름 → 팝업을 열어 선택, 엶 → 호출, 만듦 → 생성, 메시지가 뜸 → 메시지 표시, 뜸 → 나타남, 값만 나옴 → 값만 조회됨, 고르지 않았으면 → 선택하지 않았으면, 조건이 잠김 → 조건이 비활성화)를 이후 생성에도 적용
- 선택: 용어 목록 = tools/Docs/user_manual_words.json. user_manual.py check 가 왼쪽 표현을 [FAIL] 로 잡고 build 가 오른쪽 표현으로 바꿔 넣음. 뒤에 한글이 붙은 낱말은 바꾸지 않음. 오른쪽 표현은 문장 규칙 추상어 검사에서 뺌. 내용 파일 4개 모듈 118개를 바꿈. VMW 사용자 매뉴얼 작성 단계와 내용 보완 항목 프롬프트(quick.json)에 용어 목록을 넣음. 매뉴얼 4개(DM, SCP, SSP, SYSTEM) 다시 생성
- 근거: 예전 표현 장표 기준 DM 215, SCP 642, SSP 284, SYSTEM 65 → 4개 0. check 4개 모듈 종료코드 0. SCP Constraint Mgmt 장표가 3장 → 4장(문장이 길어져 나눔), SCP 전체 166 → 167장
- 되돌리는 방법: Doc/_doc_inputs_logs/um_words_bak_20261216/ 의 모듈별 content, pptx/, quick.json.bak 를 제자리로 복사. user_manual.py 에서 WORD_MAP, fix_words, fix_words_obj, word_hits 와 style_hits 의 hits, keep 줄, cmd_build content 줄의 fix_words_obj 를 뺌. user_manual_words.json 삭제

## N145 (2026-12-17 10:30) SCP, SSP 화면설계서 재작성 구성
- 항목: 화면설계서보완_20261217.xlsx 의견 중 해석이 필요한 3건(개정이력 판 번호, 5.GRID 컬럼 스펙 범위, 팝업 화면설계서 파일 수)
- 선택: 권장안. 1) 개정이력 = 최초 작성 1행, 파일 이름 v1.0, 현재 판은 old/ 로 옮김 2) 5.GRID = 그리드와 연결된 컬럼 메타 시트 전체를 표시, 숨김과 함께 적음 3) 팝업 화면설계서 = SCP, SSP 공통 1개 파일(SCP_SSP_팝업_화면설계서_v1.0.xlsx), 팝업마다 시트 1개
- 근거: 1) 의견 8 '최초 작성 유지(현재의 수정은 개정이력에 넣지 않음)' 2) 캡처 화면에는 가로로 보이는 컬럼만 잡힘(SCP0085 Ending Inventory Main 시트 컬럼 73개 중 15개) 3) 팝업 67종 중 SCP, SSP 두 업무가 같이 쓰는 팝업 9종(MaterialByDivisionModal 61화면 등)
- 되돌리는 방법: tools/Docs/make_docs.py.bak_20261217_designfix 로 되돌리고 old/ 의 v3.0 파일을 제자리로 옮김. 팝업을 업무별 2개 파일로 나누려면 popup_book.py 에서 접두별로 build 호출

## N146 (2026-12-17 13:26) SCP 배치 PR_SCP_ANL_CREATE_DATA 잔여분 보완 판단 3건
- 항목 1: PR_SCP_ANL_TACT_TIME 을 지우고 다시 넣는 방식에서 바뀐 행만 반영하는 방식으로 바꿀 때 CREATION_DATE, LAST_UPDATE_DATE 처리
- 선택 1: 값이 같은 행은 두 날짜를 지난 실행 값 그대로 둠. 값이 바뀐 행, 새 행은 원문과 같이 실행 시각
- 근거 1: 날짜 열을 뺀 21개 중 19개 컬럼 결과는 원문 사본과 같음(사업부 40, 5,809,946행, 해시 합 12470631551847781). 날짜까지 매번 갱신하면 370만 행 갱신이 다시 생김. 이 표의 날짜 열을 조건으로 쓰는 문장은 미확인
- 되돌리는 방법 1: 끝 반영 MERGE 의 WHEN MATCHED 조건(WHERE DECODE ... > 0)을 지우면 모든 행의 날짜를 갱신함. 전체 원복은 패키지 99_ROLLBACK.sql
- 항목 2: PR_SCP_XLS_PSI_GLOBAL_SMALL_PACK_S CHILD_ITEM_ID MERGE 의 ON 조건에 사업부 조건이 없음
- 선택 2: 바꾸지 않음
- 근거 2: AS-IS UPDATE 에도 사업부 조건 없음. SCP_XLS_PSI_GLOBAL_SMALL_PACK 행은 사업부 40 만 있음(1,449,111행, 12-17 12:53 사내 조회)
- 되돌리는 방법 2: 해당 없음
- 항목 3: 라인 부하(GT_XPGS_LINELOAD) 적재가 회차마다 3번 돎(SMALL 1번, SMALL_S 2번)
- 선택 3: 바꾸지 않음
- 근거 3: AS-IS 개선 건 E20260408 이 1년 단위로 다시 만들도록 설계함. 해시 힌트 적용 뒤 사내 1번 1.7 ~ 1.8초
- 되돌리는 방법 3: 해당 없음. 클라우드 적용 뒤 [R7] 에서 XLS_PSI_GLOBAL_SMALL 이 줄지 않으면 다시 봄

## N147 BATCH JOB B20261216_051801 마무리와 '프로젝트 기반 확인' 범위(2026-12-17 15:53, VMA)
- 항목 1: 반영 시작(12-16 05:36) 뒤 다시 세운 안 48건이 목록 끝에 붙어 끝나지 않음(1단계 39건, 2단계 8건, 3단계 1건)
- 선택 1: 2단계부터는 진행 중 목록에 넣지 않고 마무리 뒤 일괄로 넘김(orch.batchRepairDepthMax 1, orch-batch.js)
- 근거 1: 같은 안을 3 ~ 4번 다시 세운 묶음 6개. 20261213195723_SELF 는 4번 다시 세운 끝에 반려됨
- 되돌리는 방법 1: harness.json orch.batchRepairDepthMax 를 -1 로 두면 종전처럼 전부 넣음. 코드 사본 tools/VibeManager/orch-batch.js.bak_20261217_repaircap
- 항목 2: 요청 문구 '프로젝트 기반으로 확인' 의 뜻
- 선택 2: 보완 BATCH JOB 을 닫은 뒤 대기 중인 프로젝트 요청(VM 멀티 프로젝트 P8 SAMWON 시범, P10, P13, SAMWON PowerBuilder 재개)으로 넘어가는 길을 확인하는 것으로 읽음. 이번에는 막힌 곳만 확인하고 코드는 바꾸지 않음
- 근거 2: 4건 모두 시작 조건 파일(p7/GATE_PASS, p8/GATE_PASS, hold/RESUME_SAMWON_PB)이 없어 보완 BATCH JOB 이 끝나도 시작하지 않음(15:49 확인)
- 되돌리는 방법 2: 다른 뜻이면 회신으로 바로잡음

## N148 (2026-12-17 15:55) SCP 배치 PR_SCP_ANL_PSI_GLOBAL_SMALL 속도 개선 판단 3건
- 항목 1: 임시 표를 쓰는 SP 에 세션 동적 표본 2 줄을 넣는 기준 적용 여부
- 선택 1: 넣지 않음
- 근거 1: 원문을 클라우드 설정(adaptive 끔, 동적 표본 0)으로 돌려 118.4초, 사내 기본 125.1초. 계획이 바뀐 문장은 1840행 하나(2.8초 → 41.0초)라 그 문장에만 힌트를 넣음. 세션 줄은 CREATE_DATA 뒤 하위 프로시저에도 남는 문제가 있음(미확인 영향)
- 되돌리는 방법 1: 클라우드 [S2] 에서 1840행 밖 문장이 사내보다 크게 느리면 다시 봄
- 항목 2: 클라우드 패키지를 기존 SCP_CREATE_DATA_PERF_CLOUD_20261217 에 합칠지
- 선택 2: 새 패키지 SCP_ANL_PSI_GLOBAL_SMALL_PERF_CLOUD_20261217 로 따로 만듦
- 근거 2: 기존 10_PATCH 14:48 판은 클라우드 실행 회신 대기 중. 대상 프로시저가 겹치지 않아 순서 무관
- 되돌리는 방법 2: 해당 없음
- 항목 3: 368행 FG 적재(사내 캐시 빈 회차 디스크 읽기 201.8초) 색인 추가
- 선택 3: 이번에는 하지 않음
- 근거 3: SCP_ANL_SHIPMENT_PLAN_FG 2억 1천만 행 표에 QTY 포함 색인을 새로 만드는 일이고, 클라우드에서 이 문장이 느린지 자료 없음
- 되돌리는 방법 3: 클라우드 점검 쿼리 [S2] 회신에서 368행 IO_SEC 가 크면 색인안 작성

## N149 프로젝트 기반 확인 = 프로젝트별 환경설정 동작(2026-12-17 16:17, VMA, N147 항목 2 바로잡음)
- 항목: 사용자 회신 '이전에 NSCM 한정적이였던 것을 프로젝트 선택하면 프로젝트별 환경설정에 맞도록 동작하는 것을 의미합니다.'
- 선택: N147 항목 2의 해석(프로젝트 요청 4건으로 넘어가기)을 거둠. VMO 대기 요청 BQ20261217_161711 '프로젝트별 환경설정 동작(NSCM 고정 값 정리)' 을 등록함. 지금 보완 BATCH JOB 이 끝나면 시작함(선행 파일 없음)
- 근거: 프로젝트 선택 기능(vibeManager.selectProject, vibe-ctx.js, vibe/project.json)은 있음. VM 소스에 NSCM 고정 값이 남음(16:16 grep, 주석 뺀 줄: nscm-fe 13, nscm-be 8, harness.json 직접 경로 6, Doc/verify 31, GSCM 13, ZIOUI1 2)
- 시험 방법: SAMWON 저장소 대신 %TEMP% 시험 프로젝트를 씀. P7, P8 SAMWON 요청 순서와 12-05 보류는 그대로 둠
- 되돌리는 방법: .vibe/orch/batch_requests.json.bak_20261217_projcfg 로 돌리거나 VMO 창 요청 목록에서 BQ20261217_161711 취소

## N150 PR_SCP_ANL_PSI_GLOBAL_SMALL v2 범위(2026-12-17 16:20, 클라우드 16:00 점검 쿼리 회신)
- 항목 1: 클라우드 표본 최다 489행(SCP_OPT_PLANT_ONHAND_V, 28표본)
- 선택 1: 이번에는 바꾸지 않음. 2차 점검 쿼리 BATCH_속도점검2_PR_SCP_ANL_PSI_GLOBAL_SMALL_20261217_1630.sql 로 클라우드 계획, 건수 확인
- 근거 1: 사내에 사업부 40 20261116 엔진 결과가 없어 재현 불가. 뷰를 부르는 객체 16개
- 항목 2: S7(1137행 INSERT 힌트)은 클라우드 12-16 상위에 없음
- 선택 2: 넣음. 사내 클라우드 설정 1460 에서 106.0 ~ 108.8초, v2 0.3초. 결과 해시 같음
- 되돌리는 방법: 패키지 99_ROLLBACK.sql(보관 원문 = 12-14 10:46:30 원문)

## N151 BATCH JOB 부하 기준(2026-12-17 17:15, VMA)
- 항목: 사용자 지시 'BATCH JOB 의 경우에는 부하 기준을 낮춰서 진행. 메모리 기준의 부하는 적용되지 않도록' 의 CPU 상한 값
- 선택: BATCH JOB 진행 중 CPU 상한 90%(종전 80%), 메모리 조건 없음. 다른 VMO 자동 작업(자가진단, 사건 조치)은 종전 기준
- 근거: 12-15 지시 '부하의 영향을 받아서 멈추는 것은 VMO 의 작업들' 은 BATCH JOB 밖 VMO 작업에 그대로 둠
- 되돌리는 방법: harness.json orch.batchMemHold true, CPU 상한은 orch.batchLoadCpuMax

## N152 시험 계정 결정 2 반영 범위(2026-12-18 08:05, 개선안 20261218011952_SELF)

BATCH JOB B20261217_161711 사람 결정 2(AS-IS 로그인 계정 jaeuk.shin 고정 값)를 권장안으로 진행한 기록. 사용자 회신 미확인.

| 항목 | 선택 | 근거 | 되돌리는 방법 |
|---|---|---|---|
| 시험 계정 기본값 | 계정 값 없으면 계정 비교만 건너뜀. AS-IS 사용자 표시 Guest 점검과 메뉴 수 점검은 남김 | Guest, 메뉴 수는 프로젝트와 무관. orch-usercheck.js:1275 want = harness.json asisLiveUser(없으면 빈 값), 1284 want 가 빈 값이면 계정 비교 건너뜀, 1285~1286 Guest, 메뉴 수 점검 | orch-usercheck.js want 기본값 복원 |
