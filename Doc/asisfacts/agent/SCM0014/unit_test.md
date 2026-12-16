# SCM0014 Validation Shipment Result 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCM0014-001 | 초기화 | SCM0014 조회 권한 사용자 로그인 | 메뉴에서 SCM0014 열기 | 없음 | 공통코드 조회 1회 호출됨. 응답 오류 없음 | Form_Load, InitControls:155, `biz:CommonData.CommonDataList` [code=LookupCommon], UP_FX_GetCommonDataList |
| TC-SCM0014-002 | 초기화 | TC-001 과 같음 | 화면 열기 뒤 dCalendar 값 확인 | 없음 | dCalendar 시작일, 종료일이 `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` 결과와 일치함 | Form_Load, GetDayRange:165, `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` |
| TC-SCM0014-003 | 초기화 | 기간 기본값 조회가 오류를 반환하도록 설정 | 화면 열기 | 없음 | 오류 표시, 화면 진입 유지. 메시지 원문 확인 필요 | Form_Load, `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` |
| TC-SCM0014-004 | division | 사용자 그룹(NowGroupID)에 TB_FX_USERGROUPAUTHEXTENTION Division 권한 등록 | 화면 열기 뒤 cboDivision 목록 확인 | 없음 | 권한 Division 만 조회됨. cboDivision 바인딩 여부 확인 필요 | <field:dtDivision>:38, `biz:CommonData.CommonDataList` [code=MyDivision], SCM_MST_DIVISION |
| TC-SCM0014-005 | 조회 | dCalendar 기본값 설정됨 | FindButton 클릭 | dCalendar 기본값, 나머지 조건 빈값 | spdMain 시트 Validation Shipment Rsult 에 SP 결과 행 표시됨 | Find_Data:322, `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT`, SP `SCM0014_GET_VALIDATION_SHIPMENT_RESULT` |
| TC-SCM0014-006 | 조회 | 조회 결과가 있는 Project 2건 준비 | txtProject 에 Project 2건을 줄 나눠 입력, FindButton 클릭 | Project 2건 | 결과 project_code 가 입력 2건 안에서만 나옴. 분할 파라미터 확인 필요 | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT`, STRING_SPLIT |
| TC-SCM0014-007 | 조회 | cboDivision, cboResultType 에 값 2건 이상 선택 가능 | 값 2건 선택 뒤 FindButton 클릭 | Division 2건, Result Type 2건 | 선택 CODE 가 SP 파라미터로 전달됨. 결과 division_id, result_type 이 선택값 안에서만 나옴 | Find_Data:301 GetCheckedListValue, `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` |
| TC-SCM0014-008 | 조회 | txtPlantSite, txtSaleSite 값에 맞는 데이터 준비 | txtPlantSite, txtSaleSite 입력 뒤 FindButton 클릭 | Plant Site 1건, Sales Site 1건 | 결과 from_scm_site_id, to_scm_site_id 가 입력값과 일치함. 조건 비교 방식 확인 필요 | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` |
| TC-SCM0014-009 | 조회 | 결과 0건이 되는 기간 준비 | dCalendar 에 데이터 없는 기간 입력, FindButton 클릭 | 데이터 없는 기간 | spdMain 0행, 헤더 2행 유지. 0건 메시지 원문 확인 필요 | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT`, Validation Shipment Rsult |
| TC-SCM0014-010 | 조회 | SP 오류를 반환하도록 설정 | FindButton 클릭 | 정상 조건 | 오류 표시, 기존 Grid 값 처리 방식 확인 필요 | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT`, SP `SCM0014_GET_VALIDATION_SHIPMENT_RESULT` |
| TC-SCM0014-011 | 조회 | 화면 열기 완료 | dCalendar 값 지우고 FindButton 클릭 | Period 빈값 | 조회 중단, 필수 입력 메시지 표시. 메시지 원문 확인 필요 | Find_Data, layoutControlItem4 "Period*" |
| TC-SCM0014-012 | 이벤트 | 화면 열기 완료 | btnProjectID 클릭, 팝업에서 Project 선택 | Project 1건 | txtProject 에 선택 Project 코드 표시됨 | BtnProject_Click (InitEvent:137, 410줄) |
| TC-SCM0014-013 | 이벤트 | 화면 열기 완료 | btnItemId 클릭, 팝업에서 Model 선택 | Model 1건 | txtItemId 에 선택 Model 표시됨 | BtnItemId_Click (InitEvent:138, 393줄) |
| TC-SCM0014-014 | 이벤트 | 화면 열기 완료 | cboDivision 선택값 변경 | Division 1건 변경 | 동작 확인 필요 (핸들러 본문 미추출) | CboDivision_SelectedIndexChanged (InitEvent:139) |
| TC-SCM0014-015 | 그리드 | TC-005 결과 있음 | spdMain 헤더 확인 | 없음 | 헤더 2행. 상위 헤더 ERP_Shipment_Performance_Info 11열, SCM Info 3열, GTS Info 6열. result_date, result_type 세로 병합 | Validation Shipment Rsult, InitSpread:244~271 |
| TC-SCM0014-016 | 그리드 | TC-005 결과 있음 | spdMain_Sheet1 컬럼 22건 표시, 폭, 정렬 확인 | 없음 | 4절 순서 1~22 헤더, 폭, 정렬 일치. delivery_qty 숫자 Right, 날짜 7컬럼 Center | Validation Shipment Rsult, InitSpread:220~241 |
| TC-SCM0014-017 | 그리드 | TC-005 결과 있음 | 메타 숨김 컬럼 f_dest_ata_date, pod_eta_date 표시 확인 | 없음 | 2컬럼 표시됨 (코드 bVisible true) | Validation Shipment Rsult, SCM_MST_SHEET_COLUMNS |
| TC-SCM0014-018 | 그리드 | TC-005 결과 있음 | 메타 전용 컬럼 f_dest_eta_date2, NICK_NAME, pod_atd_date 표시 확인 | 없음 | 표시 여부와 위치 확인 필요. 결정 결과와 일치함 | Validation Shipment Rsult, SetSheetHeaderColumn@InitSpread_2:203 |
| TC-SCM0014-019 | 그리드 | TC-005 결과 있음 | 라벨 차이 6컬럼 헤더 확인 | 없음 | delivery_qty, plant_issue_date, pol_atd_date, pod_ata_date, f_dest_ata_date, pod_eta_date 헤더가 결정 라벨과 일치함. 최종 라벨 확인 필요 | Validation Shipment Rsult, InitSpread:229~240 |
| TC-SCM0014-020 | division | Division 권한 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 사용자 | Division 마다 cboDivision 선택, FindButton 클릭, 컬럼 수 확인 | Division 14개 | 14개 표시 컬럼 25건 동일함 | Validation Shipment Rsult, grid_effective.csv, CboDivision_SelectedIndexChanged |
| TC-SCM0014-021 | 권한 | TB_FX_GroupMenuAuth SCM0014 행 그룹 사용자 | 화면 열기, FindButton 클릭 | 정상 조건 | 조회 실행됨. 저장, 삭제 버튼 동작 0건. 그룹별 권한 값 확인 필요 | `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT`, TB_FX_GroupMenuAuth 11건 |

- 주석 처리 호출 0건. 해당 테스트 케이스 없음
