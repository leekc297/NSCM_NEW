# SCP0023 Outsourcing Capacity 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0023-001 | 초기화 | 로그인, SCP0023 메뉴 권한 있음 | 화면 열기 | 없음 | clbPlantSite 에 PlantSiteByDivisionOSP 목록 표시함. spdMain 에 시트 Outsourcing Capacity 헤더 1행 생성함 | Form_Load, `biz:CommonData.CommonDataList` [code=PlantSiteByDivisionOSP] |
| TC-SCP0023-002 | 이벤트 | TC-001 완료 | cboDivision 값 변경 | Division 81 → EE | clbPlantSite 목록이 EE 기준으로 바뀜 | CboDivision_SelectedIndexChanged, `biz:CommonData.CommonDataList` |
| TC-SCP0023-003 | 이벤트 | TC-001 완료 | btnItemId 클릭, 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택한 Model 값 들어감. 팝업 화면ID 확인 필요 | BtnItemId_Click |
| TC-SCP0023-004 | 조회 | cboDivision 선택, clbPlantSite 1건 이상 체크 | 조회 버튼 클릭 | Division 81, Plant Site 체크 1건 | spdMain 에 SCP_MST_OUTSOURCING_CAPA 결과 표시함 | FindButton, `SCP.SCP0023_GET_OUTSOURCING_CAPA`, SCP0023_GET_OUTSOURCING_CAPA |
| TC-SCP0023-005 | 조회 | TC-004 조건 | txtItemId 에 Model 입력 뒤 조회 | Model 1건 | 입력 Model 행만 표시함 | FindButton, `SCP.SCP0023_GET_OUTSOURCING_CAPA` |
| TC-SCP0023-006 | 조회 | TC-004 조건 | txtNickName 입력 뒤 조회 | Nick Name 1건 | 결과 필터 반영 여부를 AS-IS 실행 결과와 대조함. 반영 여부 확인 필요 | FindData_Main, `SCP.SCP0023_GET_OUTSOURCING_CAPA` |
| TC-SCP0023-007 | 조회 | 데이터 없는 조건 준비 | 조회 버튼 클릭 | 데이터 없는 Model | spdMain 0행. 안내 메시지 원문 확인 필요 | `SCP.SCP0023_GET_OUTSOURCING_CAPA` |
| TC-SCP0023-008 | 조회 | SP 오류 유도 환경 | 조회 버튼 클릭 | 오류 유도 파라미터 | 오류 메시지 표시함. 메시지 원문 확인 필요 | SCP0023_GET_OUTSOURCING_CAPA |
| TC-SCP0023-009 | 조회 | TC-001 완료 | cboDivision 미선택 상태로 조회 | Division 빈값 | 필수 검증 메시지 표시함. 메시지 원문 확인 필요 | FindButton, `SCP.SCP0023_GET_OUTSOURCING_CAPA` |
| TC-SCP0023-010 | 그리드 | TC-004 완료 | spdMain 헤더 확인 | 없음 | 13컬럼 표시함: Daily Capacity Order, Created By, Creation Date, Daily Capacity*, Division, Model, Last Update Date, Last Updated By, Nick Name, Plant Site Code, valid_yn, Vendor Code, Vendor Name | 시트 Outsourcing Capacity, SCM_MST_SHEET_COLUMNS |
| TC-SCP0023-011 | division | Division 81, EE 사용자 각 1명 | cboDivision 81, EE 각각 조회 | Division 81, EE | 두 division 표시 컬럼 13개 동일함 | 시트 Outsourcing Capacity, grid_effective.csv |
| TC-SCP0023-012 | 이벤트 | TC-004 완료 | spdMain daily_capa_qty 셀 값 입력 | 100 | SpdMain_EditChange 호출됨. 처리 결과를 AS-IS 와 대조함. 본문 확인 필요 | SpdMain_EditChange |
| TC-SCP0023-013 | 이벤트 | TC-012 진행 중 | 셀 편집 종료 (Enter) | 100 | SpdMain_EditModeOff 호출됨. 처리 결과를 AS-IS 와 대조함. 본문 확인 필요 | SpdMain_EditModeOff |
| TC-SCP0023-014 | 이벤트 | TC-013 완료 | 변경 행 상태 확인 | 없음 | SpdMain_Changed 호출됨. 변경 행 표시를 AS-IS 와 대조함. 본문 확인 필요 | SpdMain_Changed |
| TC-SCP0023-015 | 저장 | TC-013 완료 | 저장 버튼 클릭 | daily_capa_qty 100 | SCP_MST_OUTSOURCING_CAPA 반영됨. 저장 뒤 spdMain 재조회되어 100 표시함 | SaveButton, `SCP.SCP0023_SAVE_OUTSOURCING_CAPA`, SCP0023_SAVE_OUTSOURCING_CAPA, `SCP.SCP0023_GET_OUTSOURCING_CAPA` |
| TC-SCP0023-016 | 저장 | TC-015 완료 | DB 조회 | 저장한 Model, Plant Site | SCP_MST_OUTSOURCING_CAPA_H 1행 이상, SCM_SYS_LOG_BATCH 1행 이상 추가됨 | SCP0023_SAVE_OUTSOURCING_CAPA |
| TC-SCP0023-017 | 저장 | TC-004 완료, 변경 행 0건 | 저장 버튼 클릭 | 없음 | 처리 결과를 AS-IS 와 대조함. 안내 메시지 원문 확인 필요 | SaveButton, `SCP.SCP0023_SAVE_OUTSOURCING_CAPA` |
| TC-SCP0023-018 | 저장 | daily_capa_qty 빈값 입력 | 저장 버튼 클릭 | daily_capa_qty 빈값 | 필수 검증 메시지 표시함. 검증 위치, 메시지 원문 확인 필요 | `SCP.SCP0023_SAVE_OUTSOURCING_CAPA`, 시트 Outsourcing Capacity |
| TC-SCP0023-019 | 저장 | SP 오류 유도 환경 | 저장 버튼 클릭 | 오류 유도 값 | 오류 메시지 표시함. SCP_MST_OUTSOURCING_CAPA 반영 없음 | SCP0023_SAVE_OUTSOURCING_CAPA |
| TC-SCP0023-020 | 권한 | TB_FX_GroupMenuAuth SCP0023 그룹 사용자 | 화면 열기, 조회, 저장 | 그룹별 사용자 | 조회, 저장 가능 여부가 TB_FX_GroupMenuAuth 13행 값과 일치함. 그룹별 값 확인 필요 | FindButton, SaveButton |

## 제외 항목

| 항목 | 사유 |
|---|---|
| GetSpdTitle, `biz:CommonData.CommonDataList` [code=SpreadTitle] | 진입점 미연결 (flow.csv unreached). 호출 경로 확인 뒤 추가함 |
| EditButton | 엔드포인트 없음. 동작 확인 뒤 추가함 |
| 주석 처리 호출 | 0건 |
