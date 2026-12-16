# SCP0114 CAPA LineMaster 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0114-001 | 초기화 | Master 본 메뉴 권한 있음 | 화면 열기 | 없음 | spdLevel1~spdLevel5 에 Level1~Level5 시트 생성됨. 컬럼은 화면설계서 §4 Master 값과 일치함 | Form_Load |
| TC-SCP0114-002 | 초기화 | Report 본 메뉴 권한 있음 | 화면 열기 | 없음 | spdLevel1~spdLevel5 에 Level1~Level5 시트 생성됨. 컬럼은 화면설계서 §4 Report 값과 일치함 | Form_Load |
| TC-SCP0114-003 | 초기화 | 화면 열림 | spdLevel5 VALID_YN 셀 콤보 열기 | 없음 | YesOrNo 공통코드 목록 표시함. 목록 값 확인 필요 | biz:CommonData.YesOrNo |
| TC-SCP0114-004 | 조회 | Master 본, 데이터 있는 Division 존재 | cboDivision 선택 후 FindButton 클릭 | Division 코드 1건 | SCP0114_GET_CAPA_LINE_MASTER 실행되고 그리드에 결과 표시함 | SCP.SCP0114_GET_CAPA_LINE_MASTER, SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-005 | 조회 | Report 본, 데이터 있는 Division 존재 | cboDivision 선택 후 FindButton 클릭 | Division 코드 1건 | SCP0114_GET_CAPA_LINE_MASTER 실행되고 그리드에 결과 표시함 | SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-006 | 조회 | SCP_MST_CAPA_LINE, SCP_MST_CAPA_ELTR_LINE 에 행 없는 Division 준비 | cboDivision 선택 후 FindButton 클릭 | 행 없는 Division 코드 | spdLevel1~spdLevel5 0행 표시함. 안내 메시지 원문 확인 필요 | SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-007 | 조회 | SCP0114_GET_CAPA_LINE_MASTER 오류 발생 조건 준비 | FindButton 클릭 | 오류 유발 값 | 오류 메시지 표시하고 화면 유지함. 메시지 원문 확인 필요 | SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-008 | 저장 | Master 본, 조회 완료 | spdLevel5 행 1건 Line Name 수정 후 SaveButton 클릭 | LINE_NAME 변경값 | SCP0114_SAVE_CAPA_LINE_MASTER 실행됨. SCP_MST_CAPA_LINE 또는 SCP_MST_CAPA_ELTR_LINE 반영, SCM_SYS_LOG_BATCH 1건 이상 기록 후 재조회함 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER, SCP0114_SAVE_CAPA_LINE_MASTER |
| TC-SCP0114-009 | 저장 | Master 본, 조회 완료 | spdLevel5 신규 행 입력 후 SaveButton 클릭 | LINE_ID, LINE_NAME, VALID_YN | INSERT 반영 후 재조회 결과에 신규 행 표시함 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER |
| TC-SCP0114-010 | 저장 | Master 본, SCP0114_SAVE_CAPA_LINE_MASTER 오류 발생 조건 준비 | 행 수정 후 SaveButton 클릭 | 오류 유발 값 | 오류 메시지 표시함. 테이블 변경 없음. 메시지 원문 확인 필요 | SCP.SCP0114_SAVE_CAPA_LINE_MASTER |
| TC-SCP0114-011 | 저장 | Report 본, 조회 완료 | SaveButton 클릭 | 변경 행 1건 | SaveData 578, 580줄 호출 기록. TB_FX_MENUITEMINFO 변경 건수 기록함. 화면 저장 기능 여부 확인 필요 | SystemManager.UP_FX_SaveMenuItemInfo, UP_FX_SaveMenuItemInfo |
| TC-SCP0114-012 | 저장 | Report 본, 조회 완료 | SaveButton 클릭 | 변경 행 1건 | SaveData 579줄 호출 기록. TB_FX_MENUITEMINFO 등 메뉴 권한 테이블 6개 DELETE 건수 기록함. 화면 저장 기능 여부 확인 필요 | SystemManager.UP_FX_DeleteMenuItemInfo, UP_FX_DeleteMenuItemInfo |
| TC-SCP0114-013 | 이벤트 | Master 본, 화면 열림 | cboDivision 값 변경 | 다른 Division 코드 | FindData 실행되고 재조회함 | cboDivision_SelectedIndexChanged, SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-014 | 이벤트 | Report 본, 화면 열림 | cboDivision 값 변경 | 다른 Division 코드 | FindData 실행되고 재조회함 | cboDivision_SelectedIndexChanged |
| TC-SCP0114-015 | 이벤트 | Master 본, 화면 열림 | rgrpSearchLevel 항목 변경 | 라디오 항목 1개. 항목 값 확인 필요 | FindData 실행되고 재조회함 | rgrpSearchLevel_SelectedIndexChanged, SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-016 | 이벤트 | 조회 완료, spdLevel1 행 있음 | spdLevel1 행 더블클릭 | Level1 행 1건 | FindData 실행되고 재조회함. 넘기는 키 값 확인 필요 | SpdLevel1_CellDoubleClick, SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-017 | 이벤트 | 조회 완료, spdLevel2 행 있음 | spdLevel2 행 더블클릭 | Level2 행 1건 | FindData 실행되고 재조회함 | SpdLevel2_CellDoubleClick, SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-018 | 이벤트 | 조회 완료, spdLevel3 행 있음 | spdLevel3 행 더블클릭 | Level3 행 1건 | FindData 실행되고 재조회함 | SpdLevel3_CellDoubleClick, SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-019 | 이벤트 | 조회 완료, spdLevel4 행 있음 | spdLevel4 행 더블클릭 | Level4 행 1건 | FindData 실행되고 재조회함 | SpdLevel4_CellDoubleClick, SCP.SCP0114_GET_CAPA_LINE_MASTER |
| TC-SCP0114-020 | 이벤트 | 조회 완료, spdLevel5 행 있음 | spdLevel5 행 더블클릭 | Level5 행 1건 | SCP0114_GET_CAPA_LINE_MASTER 호출 없음. 처리 내용 확인 필요 | SpdLevel5_CellDoubleClick |
| TC-SCP0114-021 | 이벤트 | Master 본, 조회 완료 | spdLevel1~spdLevel5 셀 값 1건씩 수정 | 셀 값 | 핸들러 실행 오류 없음. 처리 내용 확인 필요 | spdAssign_Change |
| TC-SCP0114-022 | 이벤트 | Master 본, 조회 완료 | spdLevel1 셀 선택 후 붙여넣기 | 클립보드 값 2행 | 붙여넣은 값 셀 반영됨. 핸들러 추가 처리 확인 필요 | spdLevel1_ClipboardPasted |
| TC-SCP0114-023 | 이벤트 | Master 본, 조회 완료 | spdLevel2 셀 선택 후 붙여넣기 | 클립보드 값 2행 | 붙여넣은 값 셀 반영됨. 핸들러 추가 처리 확인 필요 | spdLevel2_ClipboardPasted |
| TC-SCP0114-024 | 이벤트 | Master 본, 조회 완료 | spdLevel3 셀 선택 후 붙여넣기 | 클립보드 값 2행 | 붙여넣은 값 셀 반영됨. 핸들러 추가 처리 확인 필요 | spdLevel3_ClipboardPasted |
| TC-SCP0114-025 | 이벤트 | Master 본, 조회 완료 | spdLevel4 셀 선택 후 붙여넣기 | 클립보드 값 2행 | 붙여넣은 값 셀 반영됨. 핸들러 추가 처리 확인 필요 | spdLevel4_ClipboardPasted |
| TC-SCP0114-026 | 이벤트 | Master 본, 조회 완료 | spdLevel5 셀 선택 후 붙여넣기 | 클립보드 값 2행 | 붙여넣은 값 셀 반영됨. 핸들러 추가 처리 확인 필요 | spdLevel5_ClipboardPasted |
| TC-SCP0114-027 | 이벤트 | Report 본, 조회 완료 | spdLevel1 셀 클릭 | Level1 셀 1개 | 핸들러 실행 오류 없음. 처리 내용 확인 필요 | spdLevel1_CellClick |
| TC-SCP0114-028 | 이벤트 | Report 본, 조회 완료 | spdLevel2 셀 클릭 | Level2 셀 1개 | 핸들러 실행 오류 없음. 처리 내용 확인 필요 | spdLevel2_CellClick |
| TC-SCP0114-029 | 이벤트 | Report 본, 조회 완료 | spdLevel3 셀 클릭 | Level3 셀 1개 | 핸들러 실행 오류 없음. 처리 내용 확인 필요 | spdLevel3_CellClick |
| TC-SCP0114-030 | 이벤트 | Report 본, 조회 완료 | spdLevel4 셀 클릭 | Level4 셀 1개 | 핸들러 실행 오류 없음. 처리 내용 확인 필요 | spdLevel4_CellClick |
| TC-SCP0114-031 | 이벤트 | Report 본, 조회 완료 | spdLevel5 셀 클릭 | Level5 셀 1개 | 핸들러 실행 오류 없음. 처리 내용 확인 필요 | spdLevel5_CellClick |
| TC-SCP0114-032 | 이벤트 | Report 본, 조회 완료 | spdLevel1 VALID_YN 콤보 값 변경 | Y → N | spdLevel1_ComboSelChange, spdAssign_ComboSelChange 2개 실행됨. 처리 내용 확인 필요 | spdLevel1_ComboSelChange |
| TC-SCP0114-033 | 이벤트 | Report 본, 조회 완료 | spdLevel2 VALID_YN 콤보 값 변경 | Y → N | spdLevel2_ComboSelChange, spdAssign_ComboSelChange 2개 실행됨. 처리 내용 확인 필요 | spdLevel2_ComboSelChange |
| TC-SCP0114-034 | 이벤트 | Report 본, 조회 완료 | spdLevel3 VALID_YN 콤보 값 변경 | Y → N | spdAssign_ComboSelChange 실행되고 1305줄에서 _defaultDataModel.Changed 배선함 | spdAssign_ComboSelChange |
| TC-SCP0114-035 | 이벤트 | TC-SCP0114-034 완료 | spdLevel3 셀 값 변경 | 셀 값 | dtFilterSpread.Rows[0]["NAME"], rows[0]["CODE"] 읽고 반영함. 반영 결과 확인 필요 | _defaultDataModel_Changed |
| TC-SCP0114-036 | 그리드 | 화면 열림 | spdLevel1 헤더 확인 | 없음 | Master: Div*, Site*, Site Name, Dummy 표시, SortOrder 숨김. Report: Div*, Site*, Site Name, UseYN* 표시, SortOrder 숨김 | Level1 |
| TC-SCP0114-037 | 그리드 | 화면 열림 | spdLevel2 헤더 확인 | 없음 | Master: Company*, Company Name, Dummy 표시. Div*, Site*, Site Name, SortOrder 숨김. Report: 컬럼 7개 | Level2 |
| TC-SCP0114-038 | 그리드 | 화면 열림 | spdLevel3 헤더 확인 | 없음 | Master: Plant*, Plant Name, Dummy 표시. 상위 키 5개, SortOrder 숨김. Report: 컬럼 9개 | Level3 |
| TC-SCP0114-039 | 그리드 | 화면 열림 | spdLevel4 헤더 확인 | 없음 | Master: Building*, Building Name, Dummy 표시. 상위 키 7개, SortOrder 숨김. Report: 컬럼 11개 | Level4 |
| TC-SCP0114-040 | 그리드 | 화면 열림 | spdLevel5 헤더 확인 | 없음 | Master: Line*, Line Name, Operation Group, Dummy, Valid Y/N* 표시, 컬럼 15개. Report: 컬럼 13개 | Level5 |
| TC-SCP0114-041 | division | Division 14개 조회 데이터 준비 | cboDivision 을 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC 순서로 바꾸며 FindButton 클릭 | Division 14개 | 14개 division 에서 Level1~Level5 컬럼 구성 같음 | Level1, Level2, Level3, Level4, Level5, cboDivision_SelectedIndexChanged |
| TC-SCP0114-042 | 권한 | TB_FX_GroupMenuAuth 3행 그룹별 계정 준비 | 그룹별 계정으로 화면 열고 FindButton, SaveButton 활성 확인 | 그룹 3개 | GroupMenuAuth C/R/U/D 값대로 버튼 활성함. 권한 값 미추출, 확인 필요 | SCP.SCP0114_GET_CAPA_LINE_MASTER, SCP.SCP0114_SAVE_CAPA_LINE_MASTER |
