# SCP0120 단위테스트

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0120-001 | 초기화 | SCP0120 메뉴 권한 있는 계정 로그인 | 화면 열기 | 없음 | Form_Load 실행, InitControls 에서 YesOrNo 콤보 바인딩함. cboValid 목록 표시 여부 확인 필요 | Form_Load, InitControls:152, `biz:CommonData.YesOrNo` |
| TC-SCP0120-002 | 초기화 | 화면 열림 | spdMain 행 추가 후 System* 셀 콤보 펼치기 | 없음 | LookupCommon(CConstVariable.System) 목록 표시함 | `biz:CommonData.CommonDataList` [code=LookupCommon], UP_FX_GetCommonDataList, Lookup Type |
| TC-SCP0120-003 | 초기화 | 화면 열림 | spdMain Valid, Admin* 셀, spdSub Valid 셀 콤보 펼치기 | 없음 | YesOrNo 목록 표시함. 값 목록 확인 필요 | `biz:CommonData.YesOrNo`, Lookup Type, Lookup Values |
| TC-SCP0120-004 | 초기화 | 화면 열림 | clbPlanGroup 목록 펼치기 | 로그인 NowGroupID | SCP0121_GET_SEARCH_INFO 결과로 목록 채움. 호출 시점 확인 필요 | `SCP.SCP0121_GET_SEARCH_INFO`, SCP0121_GET_SEARCH_INFO, GetPlanGroupByUserID:306 |
| TC-SCP0120-005 | 그리드 | 화면 열림 | spdMain 컬럼 헤더 확인 | 없음 | 표시 33개, LOOKUP_TYPE_KEY 숨김. 헤더 원문과 폭이 화면설계서 §4-1 과 일치함 | Lookup Type, spdMain_Sheet1, InitSpread 188~222 |
| TC-SCP0120-006 | 그리드 | 화면 열림 | spdSub 컬럼 헤더 확인 | 없음 | 표시 33개(SEGMENT10 폭 0 포함), SEGMENT1_KEY~SEGMENT10_KEY 숨김. LOOKUP_GROUP 없음 | Lookup Values, spdSub_Sheet1, InitSpread 234~279 |
| TC-SCP0120-007 | 그리드 | 화면 열림 | spdMain, spdSub 헤더 끝 * 확인 | 없음 | Lookup Type 13개(Lookup Type*, Description*, System*, Segment1*~Segment9*, Admin*), Lookup Values 1개(Lookup Type*) | Lookup Type, Lookup Values, grid_code.csv |
| TC-SCP0120-008 | 조회 | SCP_OPMZ_LOOKUP_MASTER 에 행 있음 | clbPlanGroup 체크, cboValid 선택, txtLookupType 입력 후 조회 버튼 | Plan Group 1건, Valid Y, Lookup Type 기존 값 | spdMain 에 조건 맞는 행 표시함. SP 결과 건수와 그리드 행 수 일치함 | FindButton, FindData_Main:399, `SCP.SCP0120_GET_LOOKUP_MASTER`, SCP0120_GET_LOOKUP_MASTER |
| TC-SCP0120-009 | 조회 | 화면 열림 | txtLookupType 에 없는 값 입력 후 조회 버튼 | Lookup Type ZZZ_NONE | spdMain 0행. 메시지 원문 확인 필요 | `SCP.SCP0120_GET_LOOKUP_MASTER`, Lookup Type |
| TC-SCP0120-010 | 조회 | SP 오류 유도 환경(권한 회수 등) | 조회 버튼 | 정상 조건 | 오류 표시, spdMain 갱신 없음. 메시지 원문 확인 필요 | `SCP.SCP0120_GET_LOOKUP_MASTER`, SCP0120_GET_LOOKUP_MASTER |
| TC-SCP0120-011 | 이벤트 | TC-008 조회 결과 있음 | spdMain 행 더블클릭 | 상세 있는 마스터 행 | spdSub 에 해당 Lookup Type 상세 표시함. 넘기는 키 컬럼 확인 필요 | SpdMain_CellDoubleClick, FindData_Sub:438, `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL`, SCP0120_GET_LOOKUP_MASTER_DETAIL, Lookup Values |
| TC-SCP0120-012 | 이벤트 | 상세 없는 마스터 행 있음 | spdMain 행 더블클릭 | 상세 0건 마스터 행 | spdSub 0행 | SpdMain_CellDoubleClick, `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` |
| TC-SCP0120-013 | 이벤트 | 조회 결과 있음 | spdMain 포커스 후 편집 버튼, spdSub 포커스 후 편집 버튼 | 없음 | 포커스 그리드에만 행 추가, 삭제 표시함. 서버 호출 없음 | EditButton:349, EditButton:357, Lookup Type, Lookup Values |
| TC-SCP0120-014 | 저장 | 화면 열림 | spdMain 행 추가, 필수 컬럼 입력 후 저장 버튼 | LOOKUP_TYPE TEST_LT01, DESCRIPTION, System*, Segment1*~Segment9*, Admin* Y | SCP_OPMZ_LOOKUP_MASTER INSERT, SCP_OPMZ_LOOKUP_MASTER_H INSERT, SCM_SYS_LOG_BATCH INSERT. 재조회 후 spdMain 에 TEST_LT01 표시함 | SaveButton, SaveData:630, SaveData:632, `SCP.SCP0120_SAVE_LOOKUP_MASTER`, SCP0120_SAVE_LOOKUP_MASTER |
| TC-SCP0120-015 | 저장 | TEST_LT01 있음 | spdMain DESCRIPTION 수정 후 저장 버튼 | DESCRIPTION 변경값 | SCP_OPMZ_LOOKUP_MASTER UPDATE, 이력 INSERT. SCP_OPMZ_LOOKUP_MASTER_DETAIL UPDATE 여부 확인 필요 | `SCP.SCP0120_SAVE_LOOKUP_MASTER`, SCP0120_SAVE_LOOKUP_MASTER, SCP0120_SCP_OPT_LOOKUP_MASTER_HIST |
| TC-SCP0120-016 | 저장 | TEST_LT01 과 상세 2행 있음 | spdMain TEST_LT01 행 삭제 후 저장 버튼 | 없음 | SCP_OPMZ_LOOKUP_MASTER_DETAIL 2행, SCP_OPMZ_LOOKUP_MASTER 1행 삭제함. 재조회 후 spdMain, spdSub 에 없음 | SaveData:631, `SCP.SCP0120_DELETE_LOOKUP_MASTER`, SCP0120_DELETE_LOOKUP_MASTER |
| TC-SCP0120-017 | 저장 | TEST_LT01 상세 조회됨 | spdSub 행 추가, 값 입력 후 저장 버튼 | LOOKUP_TYPE TEST_LT01, SEGMENT1 값, VALID_YN Y, DISPLAY_SEQ 1 | SCP_OPMZ_LOOKUP_MASTER_DETAIL INSERT, SCM_SYS_LOG_BATCH INSERT. 재조회 후 spdSub 표시함 | SaveData:747, SaveData:749, `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL`, SCP0120_SAVE_LOOKUP_MASTER_DETAIL, Lookup Values |
| TC-SCP0120-018 | 저장 | TEST_LT01 상세 1행 있음 | spdSub ATTRIBUTE1 수정 후 저장 버튼 | ATTRIBUTE1 변경값 | SCP_OPMZ_LOOKUP_MASTER_DETAIL UPDATE 함 | `SCP.SCP0120_SAVE_LOOKUP_MASTER_DETAIL`, SCP0120_SAVE_LOOKUP_MASTER_DETAIL |
| TC-SCP0120-019 | 저장 | TEST_LT01 상세 1행 있음 | spdSub 행 삭제 후 저장 버튼 | 없음 | SCP_OPMZ_LOOKUP_MASTER_DETAIL 1행 삭제, SCM_SYS_LOG_BATCH INSERT | SaveData:748, `SCP.SCP0120_DELETE_LOOKUP_MASTER_DETAIL`, SCP0120_DELETE_LOOKUP_MASTER_DETAIL |
| TC-SCP0120-020 | 저장 | spdMain, spdSub 각 1행 수정 | 저장 버튼 | 마스터 1행, 상세 1행 변경 | 마스터 SP → 상세 SP 순서로 호출, 저장 후 spdMain, spdSub 재조회함 | SaveData, FindData_Main:399, FindData_Sub:438, `SCP.SCP0120_GET_LOOKUP_MASTER`, `SCP.SCP0120_GET_LOOKUP_MASTER_DETAIL` |
| TC-SCP0120-021 | 저장 | 조회 결과 있음, 변경 없음 | 저장 버튼 | 없음 | GetChanges 0건. SP 호출 여부와 메시지 확인 필요 | SaveData:634, SaveData:751, `SCP.SCP0120_SAVE_LOOKUP_MASTER` |
| TC-SCP0120-022 | 저장 | 필수 컬럼 비운 신규 행 | spdMain 행 추가, Description* 비우고 저장 버튼 | DESCRIPTION 빈 값 | 검증 위치(화면, SP)와 메시지 확인 필요. DB 반영 없음 기대 여부 확인 필요 | `SCP.SCP0120_SAVE_LOOKUP_MASTER`, Lookup Type |
| TC-SCP0120-023 | 저장 | SP 오류 유도(키 중복 등) | spdMain 중복 LOOKUP_TYPE 행 추가 후 저장 버튼 | 기존 LOOKUP_TYPE 값 | 오류 표시. 앞서 실행된 SP 반영 여부(트랜잭션 단위) 확인 필요 | `SCP.SCP0120_SAVE_LOOKUP_MASTER`, SCP0120_SAVE_LOOKUP_MASTER |
| TC-SCP0120-024 | division | division 40, 81, EE 계정 각 1개 | 각 계정으로 화면 열고 spdMain, spdSub 헤더 확인 | division 40, 81, EE | 3개 division 에서 Lookup Type 34, Lookup Values 43 정의로 같음 | Lookup Type, Lookup Values, grid_effective.csv |
| TC-SCP0120-025 | 권한 | TB_FX_GroupMenuAuth 3행 값 확인 후 그룹별 계정 준비 | 그룹별 계정으로 화면 열기, 조회, 저장 | 그룹 3개 | 그룹별 C/R/U/D 값대로 버튼 활성. 값 미확인이라 기대값 확인 필요 | TB_FX_GroupMenuAuth, FindButton, SaveButton |

- 주석 처리 호출(783줄)은 테스트 케이스에서 제외함
- TEST_LT01 은 시험용 키임. 시험 후 SCP_OPMZ_LOOKUP_MASTER, SCP_OPMZ_LOOKUP_MASTER_DETAIL 행 삭제 필요
