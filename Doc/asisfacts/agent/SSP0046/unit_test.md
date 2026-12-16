# SSP0046 ShipmentRequest 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SSP0046-001 | 초기화 | SSP0046 메뉴 권한 있는 사용자 로그인 | 화면 열기 | 없음 | cboDivision 에 MyDivision 목록, cboBucketType 에 DAILY, WEEKLY, MONTHLY 표시. spdMain 에 Pack Biz, Cell Biz 시트 생성 | Form_Load, `biz:CommonData.CommonDataList` [code=MyDivision], [code=Measure], `SSP.SSP0046_GET_BUCKET_TYPE_CODE`, `SSP0046_GET_BUCKET_TYPE_CODE`, `SSP.SSP0046_GET_SPREAD_TITLE` |
| TC-SSP0046-002 | 초기화 | 화면 열림 | drpPeriod, btnColumn 상태 확인 | 없음 | drpPeriod Enabled=false, btnColumn 화면에 보이지 않음 | props.csv 358, 517행 |
| TC-SSP0046-003 | 조회 | DM_PLN_SHIPMENT_REQ 데이터 있는 division 81 | cboDivision 81, cboBucketType DAILY 선택 뒤 조회 | Division 81, Bucket DAILY | spdMain 에 결과 표시. 날짜 열 머리글 생성 | FindButton, `SSP.SSP0046_GET_SHIPMENT_REQUEST`, `SSP0046_GET_SHIPMENT_REQUEST`, `SSP.SSP0046_GET_SPREAD_TITLE`, `SSP0046_GET_SPREAD_TITLE` |
| TC-SSP0046-004 | 조회 | 조건에 맞는 데이터 없음 | txtItemId 에 없는 모델 입력 뒤 조회 | Model 없는 값 | spdMain 0행. 메시지 원문 확인 필요 | `SSP.SSP0046_GET_SHIPMENT_REQUEST` |
| TC-SSP0046-005 | 조회 | DB 연결 끊김 또는 SP 오류 발생 상태 | 조회 | Division 81 | 오류 메시지 표시, spdMain 기존 값 유지 여부 확인 | `SSP.SSP0046_GET_SHIPMENT_REQUEST` |
| TC-SSP0046-006 | 조회 | 조회 전 SCM_MST_TITLESET_USER 에 사용자 행 없음 | 조회 | Division 81 | SCM_MST_TITLESET_USER INSERT 조건 확인 필요. 조회 전후 행 수 기록 | `SSP0046_GET_SHIPMENT_REQUEST` |
| TC-SSP0046-007 | 저장 | 조회 결과 있음, 날짜 열 수량 1건 수정 | 저장 | 수정 수량 1건 | DM_PLN_SHIPMENT_REQ, DM_PLN_SHIPMENT_REQ_H INSERT, SCM_SYS_LOG_BATCH 기록. 저장 뒤 재조회 | SaveButton, `SSP.SSP0046_SAVE_SHIPMENT_REQUEST`, `SSP0046_SAVE_SHIPMENT_REQUEST` |
| TC-SSP0046-008 | 저장 | 필수 머리글 Model* 빈 행 있음 | 저장 | ITEM_ID 빈값 | 저장 오류 또는 검증 메시지. 메시지 원문 확인 필요 | `SSP.SSP0046_SAVE_SHIPMENT_REQUEST`, 시트 Pack Biz |
| TC-SSP0046-009 | 저장 | SP 오류 발생 상태 | 저장 | 수정 1건 | 오류 메시지 표시, DM_PLN_SHIPMENT_REQ 변경 0건 | `SSP.SSP0046_SAVE_SHIPMENT_REQUEST` |
| TC-SSP0046-010 | 이벤트 | 시트 잠금 아님 | 행 추가 | 없음 | 새 행 추가, FCST_TYPE, MEASURE 콤보 목록 표시 | InsertButton, `biz:CommonData.CommonDataList` [code=FCST_TYPE], [code=Measure] |
| TC-SSP0046-011 | 이벤트 | siMain.IsLock(SheetName) == true | 행 추가 | 없음 | 행 추가 안 됨 | InsertButton, InsertRow |
| TC-SSP0046-012 | 권한 | 사용자 그룹 SSP 편집 그룹 | 편집 버튼 클릭 | 없음 | 사용자 그룹 조회. 편집 가능 상태 반영 확인 | EditButton, `SSP.SSP0002_GET_USER_INFO_LIST`, `SSP0002_GET_USER_INFO_LIST` |
| TC-SSP0046-013 | 권한 | 사용자 그룹 편집 그룹 아님 | 편집 버튼 클릭 | 없음 | 편집 제한 동작 확인 필요 | EditButton, `SSP.SSP0002_GET_USER_INFO_LIST` |
| TC-SSP0046-014 | 이벤트 | 화면 열림 | btnMeasure 클릭 | 없음 | spdMain 머리글 다시 만듦 | btnMeasure_Click, `SSP.SSP0046_GET_SPREAD_TITLE` |
| TC-SSP0046-015 | 이벤트 | 화면 열림 | cboDivision 값을 81 → 82 로 변경 | Division 82 | 머리글 다시 만듦 | cboDivision_SelectedIndexChanged, `SSP.SSP0046_GET_SPREAD_TITLE` |
| TC-SSP0046-016 | 이벤트 | 조회 결과 있음, Bucket WEEKLY | chkSum 체크 → 해제 | Sum 체크 | 체크 시 M_ 열 표시, 해제 시 숨김 | chkSum_CheckedChanged |
| TC-SSP0046-017 | 이벤트 | btnColumn Visible=false | 코드상 btnColumn 클릭 경로 확인 | 없음 | 화면 노출 없음. 호출 시 머리글 재생성 | btnColumn_Click, `SSP.SSP0046_GET_SPREAD_TITLE` |
| TC-SSP0046-018 | 이벤트 | 화면 열림 | btnProject 클릭 | 팝업 선택값 | txtProject 에 sProjectCode 값 설정. 여는 팝업 확인 필요 | btnProject_Click |
| TC-SSP0046-019 | 이벤트 | 화면 열림 | btnItemId 클릭 | 팝업 선택값 | txtItemId 에 sItemId 값 설정. 여는 팝업 확인 필요 | btnItemId_Click |
| TC-SSP0046-020 | 그리드 | 조회 결과 있음 | cboBucketType DAILY 선택 | Bucket DAILY | D_ 열 표시. W_, M_ 열은 chkSum 따름. W_ 최종값 기록 | cboBucketType_SelectedIndexChanged, `SSP.SSP0002_GET_USER_INFO_LIST` |
| TC-SSP0046-021 | 그리드 | 조회 결과 있음 | cboBucketType WEEKLY 선택 | Bucket WEEKLY | D_ 숨김, W_ 표시, M_ 은 chkSum 따름 | cboBucketType_SelectedIndexChanged |
| TC-SSP0046-022 | 그리드 | 조회 결과 있음 | cboBucketType MONTHLY 선택 | Bucket MONTHLY | D_, W_ 숨김, M_ 표시 | cboBucketType_SelectedIndexChanged |
| TC-SSP0046-023 | 이벤트 | 화면 열림 | clbCustomer 선택 변경 | End Customer 1건 선택 | 갱신 대상 컨트롤 확인 필요. 오류 없음 | clbCustomer_SelectedIndexChanged |
| TC-SSP0046-024 | 이벤트 | 화면 열림 | clbTeam 선택 변경 | Team 1건 선택 | 갱신 대상 컨트롤 확인 필요. 오류 없음 | clbTeam_SelectedIndexChanged |
| TC-SSP0046-025 | 그리드 | 조회 결과 있음, Bucket MONTHLY | spdMain M_ 머리글 더블클릭 | M_ 열 1개 | W_ 열 표시 전환, 보이는 D_ 열 숨김 | spdMain_CellDoubleClick, 시트 Pack Biz |
| TC-SSP0046-026 | 그리드 | W_ 열 표시 상태 | spdMain W_ 머리글 더블클릭 | W_ 열 1개 | D_ 열 표시 전환 | spdMain_CellDoubleClick, 시트 Cell Biz |
| TC-SSP0046-027 | 그리드 | 행 추가 상태 | spdMain END_CUSTOMER 콤보 변경 | End Customer 1건 | FROM_SITE 콤보 목록 다시 채움 | spdMain_ComboSelChange |
| TC-SSP0046-028 | 그리드 | END_CUSTOMER 선택됨 | spdMain FROM_SITE 콤보 변경 | From Site 1건 | MEASURE 콤보 목록 다시 채움 | spdMain_ComboSelChange, `biz:CommonData.CommonDataList` [code=MktFcstEditMeasure] |
| TC-SSP0046-029 | 그리드 | 조회 결과 100행 이상 | spdMain 세로 스크롤 | 없음 | 동작 확인 필요. 오류 없음 | spdMain_TopChange |
| TC-SSP0046-030 | 그리드 | 조회 결과 있음 | spdMain 셀 선택 뒤 키 입력 | 키 입력 | 동작 확인 필요. 오류 없음 | spdMain_KeyUp |
| TC-SSP0046-031 | 그리드 | Pack Biz 시트 조회 결과 있음 | 날짜 열 수량 변경 | 수량 10 | DefaultBucketDay 공통코드 조회. 반영 결과 기록 | spdMain_Changed, `biz:CommonData.CommonDataList` [code=DefaultBucketDay], 시트 Pack Biz |
| TC-SSP0046-032 | 그리드 | Cell Biz 시트 조회 결과 있음 | 날짜 열 수량 변경 | 수량 10 | DefaultBucketDay 공통코드 조회. 반영 결과 기록 | spdMain_Changed, 시트 Cell Biz |
| TC-SSP0046-033 | 그리드 | Division 81 | Pack Biz 시트 열 확인 | 없음 | 표시 13열(DIVISION_ID~MEASURE), BOD_ID, MEASURE_COLOR, SHIP_FROZEN 숨김 | 시트 Pack Biz, SCM_MST_SHEET_COLUMNS |
| TC-SSP0046-034 | 그리드 | Division 81 | Cell Biz 시트 열 확인 | 없음 | 표시 13열, 숨김 3열 | 시트 Cell Biz, SCM_MST_SHEET_COLUMNS |
| TC-SSP0046-035 | 그리드 | 조회 기간에 토, 일 포함 | 머리글 색 확인 | 없음 | SAT Blue, SUN Red. COLUMN_NAME "B_" 포함 열 숨김. ColumnFooter 표시 | SetSpreadHeaderSpan, 시트 Pack Biz |
| TC-SSP0046-036 | 조회 | 진입점 미연결 | 화면 전체 기능 실행 중 호출 로그 확인 | 없음 | 호출 0건 | GetBizTypebyDivision, `SSP.SSP0046_GET_BIZ_TYPE_BY_DIVISION`, `SSP0046_GET_BIZ_TYPE_BY_DIVISION` |
| TC-SSP0046-037 | 초기화 | P1 열림 | P1 화면 열기 | 없음 | BOD Item Master 시트 조회 결과 표시 | Form_Load(P1), `SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP`, `SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` |
| TC-SSP0046-038 | 조회 | P1 열림 | btnButtonList 조회 클릭 | 없음 | 재조회. 핸들러 처리 경로 확인 | btnButtonList_UsrButtonList_Click_Detected(P1), `SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` |
| TC-SSP0046-039 | 조회 | P1 조건에 맞는 BOD 없음 | P1 조회 | 없는 조건 | spdMain 0행 | `SSP.SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP` |
| TC-SSP0046-040 | 이벤트 | P1 조회 결과 있음 | spdMain 행 더블클릭 | 1행 | 동작 확인 필요 | spdMain_CellDoubleClick(P1), 시트 BOD Item Master |
| TC-SSP0046-041 | 그리드 | P1 조회 결과 있음 | 열 확인 | 없음 | 24열 중 표시 15열. DAYS_MON~DAYS_SUN 위 "Voyage" 병합 | 시트 BOD Item Master |
| TC-SSP0046-042 | 초기화 | P2 열림 | P2 화면 열기 | 없음 | clbDivision MyDivision 목록, clbEndCustomer 목록 표시. ItemPopup 조회 | Form_Load(P2), `biz:CommonData.CommonDataList` [code=EndCustomerByDivision40], `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx`, `SSP0046_GET_ITEM_BY_DIVISION_POPUPEx`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE`, `SSP0046_GET_COMMON_SPREAD_TITLE` |
| TC-SSP0046-043 | 조회 | P2 열림 | txtItemID 에 모델 입력 뒤 키 입력 | 모델 코드 | ItemPopup 재조회. 키 조건 확인 필요 | txtItemID_KeyDown, `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx` |
| TC-SSP0046-044 | 조회 | P2 열림 | btnButtonList 조회 클릭 | 없음 | ItemPopup 재조회 | btnButtonList_UsrButtonList_Click_Detected(P2), `SSP.SSP0046_GET_COMMON_SPREAD_TITLE` |
| TC-SSP0046-045 | 이벤트 | P2 열림 | clbDivision 선택 변경 | Division 81 | clbScmSite 목록 갱신 확인 | clbDivision_SelectedIndexChanged, `SSP.SSP0046_GET_SITE_BY_DIVISION`, `SSP0046_GET_SITE_BY_DIVISION` |
| TC-SSP0046-046 | 이벤트 | P2 조회 결과 있음 | spdMain 행 더블클릭 | 1행 | 동작 확인 필요 | spdMain_CellDoubleClick(P2), 시트 ItemPopup |
| TC-SSP0046-047 | 그리드 | P2 조회 결과 있음 | 열 확인 | 없음 | 표시 13열, DIVISION_ID, DEPT_ID, ITEM_TYPE 숨김 | 시트 ItemPopup |
| TC-SSP0046-048 | 조회 | P2 조건에 맞는 모델 없음 | P2 조회 | 없는 모델 | spdMain 0행 | `SSP.SSP0046_GET_ITEM_BY_DIVISION_POPUPEx` |
| TC-SSP0046-049 | 조회 | 진입점 미연결 | P2, P3 전체 기능 실행 중 호출 로그 확인 | 없음 | 호출 0건 | `SSP.SSP0046_GET_DIVISION`, `SSP0046_GET_DIVISION`, `SSP.SSP0046_GET_TEAM_BY_DIVISION`, `SSP0046_GET_TEAM_BY_DIVISION`, `SSP.SSP0046_GET_CUSTOMER_BY_DIVISION`, `SSP0046_GET_CUSTOMER_BY_DIVISION` |
| TC-SSP0046-050 | 초기화 | P3 열림 | P3 화면 열기 | 없음 | clbDivision MyDivision 목록 표시. ProjectPopup 조회 | Form_Load(P3), `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX`, `SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX`, `SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX`, `SSP0046_GET_COMMON_SPREAD_TITLE_EX` |
| TC-SSP0046-051 | 조회 | P3 열림 | txtProject 에 프로젝트 입력 뒤 키 입력 | 프로젝트 코드 | ProjectPopup 재조회. 키 조건 확인 필요 | txtProject_KeyDown, `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX` |
| TC-SSP0046-052 | 조회 | P3 열림 | btnButtonList 조회 클릭 | 없음 | ProjectPopup 재조회 | btnButtonList_UsrButtonList_Click_Detected(P3), `SSP.SSP0046_GET_COMMON_SPREAD_TITLE_EX` |
| TC-SSP0046-053 | 이벤트 | P3 조회 결과 있음 | spdMain 행 더블클릭 | 1행 | 동작 확인 필요 | spdMain_CellDoubleClick(P3), 시트 ProjectPopup |
| TC-SSP0046-054 | 그리드 | P3 조회 결과 있음 | 열 확인 | 없음 | 표시 10열, BIZ_TYPE, DEPT_ID, DIVISION_ID 숨김 | 시트 ProjectPopup |
| TC-SSP0046-055 | 조회 | P3 SP 오류 발생 상태 | P3 조회 | 프로젝트 코드 | 오류 메시지 표시 | `SSP.SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX` |
| TC-SSP0046-056 | 조회 | 진입점 미연결 | P3 전체 기능 실행 중 호출 로그 확인 | 없음 | 호출 0건. FoxQuery, DB 미등록 | GetScmSitebyDivision, `SSP.SSP0046__GET_SITE_BY_DIVISION` |
| TC-SSP0046-057 | 초기화 | P4 생성 | P4 열기 | 없음 | spdBase, spdUser 에 시트 0 표시. 열 너비 조정 확인 | .ctor, TitleSetForm_Load, `SSP.SSP0046_GET_TITLESET_POPUP`, `SSP0046_GET_TITLESET_POPUP` |
| TC-SSP0046-058 | 이벤트 | P4 열림 | 창 크기 변경 | 너비 +200 | 열 너비 재조정 확인 | TitleSetForm_SizeChanged |
| TC-SSP0046-059 | 저장 | P4 spdUser 열 순서 변경 | usrButtonList1 저장 클릭 | SUB_TOTAL_FLAG 1건 체크 | SCM_MST_TITLESET_USER DELETE 후 INSERT, SCM_SYS_LOG_BATCH 기록 | usrButtonList1_UsrButtonList_Click_Detected, `SSP.SSP0046_SET_TITLESET_POPUP`, `SSP0046_SET_TITLESET_POPUP` |
| TC-SSP0046-060 | 저장 | P4 SP 오류 발생 상태 | usrButtonList1 저장 클릭 | 없음 | 오류 메시지 표시, SCM_MST_TITLESET_USER 변경 0건 | `SSP.SSP0046_SET_TITLESET_POPUP` |
| TC-SSP0046-061 | 이벤트 | P4 열림 | spdBase 행 더블클릭 | 1행 | spdUser 로 이동 여부 확인 | spdBase_CellDoubleClick, 시트 0 |
| TC-SSP0046-062 | 이벤트 | P4 열림 | spdUser 행 더블클릭 | 1행 | spdBase 로 이동 여부 확인 | spdUser_CellDoubleClick, 시트 0 |
| TC-SSP0046-063 | 이벤트 | spdUser 에 USER_SELECTABLE_FLAG N 행 있음 | spdUser 행 끌기 | N 행 1건 | 이동 허용 판정 확인 | spdUser_RowDragMove |
| TC-SSP0046-064 | 이벤트 | spdUser 2행 이상 | spdUser 행 끌어 놓기 | 1행 | SORT_ORDER_NO 갱신 여부 확인 | spdUser_RowDragMoveCompleted |
| TC-SSP0046-065 | 이벤트 | spdUser 행 있음 | spdUser SUB_TOTAL_FLAG 체크 클릭 | 체크 | SUB_TOTAL_FLAG 값 변경 | spdUser_ButtonClicked |
| TC-SSP0046-066 | 이벤트 | spdBase 행 선택 | btnRight 클릭 | 1행 | spdBase → spdUser 이동 확인 | btnRight_Click |
| TC-SSP0046-067 | 이벤트 | spdUser 행 선택 | btnLeft 클릭 | 1행 | spdUser → spdBase 이동 확인 | btnLeft_Click |
| TC-SSP0046-068 | 그리드 | P4 열림 | 시트 0 열 확인 | 없음 | 9열. spdUser COLUMN_LABEL_NAME Locked, USER_SORT_METHOD_CODE 콤보, SUB_TOTAL_FLAG 체크 | 시트 0, InitSheet |
| TC-SSP0046-069 | division | Division 40 사용자 | 화면 열기 뒤 조회 | Division 40 | Pack Biz, Cell Biz 메타 없음. 화면 동작 기록. ItemPopup 13열, ProjectPopup 10열 | 시트 Pack Biz, 시트 Cell Biz, division 40 |
| TC-SSP0046-070 | division | Division 81 사용자 | 조회 | Division 81 | Pack Biz, Cell Biz 13열. Measure 메타 Cell Biz 12건, Pack Biz 10건 | 시트 Pack Biz, 시트 Cell Biz, division 81 |
| TC-SSP0046-071 | division | Division 81_HD 사용자 | 조회 | Division 81_HD | 13열 표시. Measure 메타 없음. MEASURE 콤보 상태 기록 | 시트 Pack Biz, division 81_HD |
| TC-SSP0046-072 | division | Division 81_HG 사용자 | 조회 | Division 81_HG | Pack Biz, Cell Biz 메타 없음. 화면 동작 기록 | 시트 Cell Biz, division 81_HG |
| TC-SSP0046-073 | division | Division 81_HM 사용자 | 조회 | Division 81_HM | 13열, Measure 메타 있음 | 시트 Pack Biz, division 81_HM |
| TC-SSP0046-074 | division | Division 81_ST 사용자 | 조회 | Division 81_ST | 13열, Measure 메타 있음 | 시트 Cell Biz, division 81_ST |
| TC-SSP0046-075 | division | Division 81_UC 사용자 | 조회 | Division 81_UC | 13열, Measure 메타 있음 | 시트 Pack Biz, division 81_UC |
| TC-SSP0046-076 | division | Division 82 사용자 | 조회 | Division 82 | 13열, Measure 메타 있음 | 시트 Cell Biz, division 82 |
| TC-SSP0046-077 | division | Division EE 사용자 | 조회 | Division EE | Pack Biz, Cell Biz 메타 없음. 화면 동작 기록 | 시트 Pack Biz, division EE |
| TC-SSP0046-078 | division | Division EE_HD 사용자 | 조회 | Division EE_HD | 메타 없음. 화면 동작 기록 | 시트 Cell Biz, division EE_HD |
| TC-SSP0046-079 | division | Division EE_HG 사용자 | 조회 | Division EE_HG | 메타 없음. 화면 동작 기록 | 시트 Pack Biz, division EE_HG |
| TC-SSP0046-080 | division | Division EE_HM 사용자 | 조회 | Division EE_HM | 메타 없음. 화면 동작 기록 | 시트 Cell Biz, division EE_HM |
| TC-SSP0046-081 | division | Division EE_ST 사용자 | 조회 | Division EE_ST | 메타 없음. 화면 동작 기록 | 시트 Pack Biz, division EE_ST |
| TC-SSP0046-082 | division | Division EE_UC 사용자 | 조회 | Division EE_UC | 메타 없음. 화면 동작 기록 | 시트 Cell Biz, division EE_UC |
| TC-SSP0046-083 | 권한 | TB_FX_USERGROUPAUTHEXTENTION 에 Division 81 권한만 있는 사용자 | 화면 열기 | 없음 | cboDivision 목록에 권한 있는 division 만 표시 | `biz:CommonData.CommonDataList` [code=MyDivision] |
| TC-SSP0046-084 | 권한 | TB_FX_GroupMenuAuth 에 SSP0046 권한 없는 그룹 사용자 | 메뉴 접근 | 없음 | 화면 접근 제한 확인 | TB_FX_GroupMenuAuth 13행 |
