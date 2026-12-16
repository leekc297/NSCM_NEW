# SCP0031 Global PSI 단위테스트

- 기대결과 "확인 필요" 행은 AS-IS 실행 결과를 기록해 기대값으로 확정함
- 절차 열의 컨트롤명은 화면설계서 §3 이름을 씀

| TC-ID | 구분 | 사전조건 | 절차 | 입력값 | 기대결과 | 근거 |
|---|---|---|---|---|---|---|
| TC-SCP0031-001 | 초기화 | 로그인 완료 | 화면 열기 | 없음 | cboBucketType 에 버킷 코드 목록 표시됨. DAILY, WEEKLY, MONTHLY 포함 여부 확인 | Form_Load, `DM.DM0003_GET_BUCKET_TYPE_CODE`, DM0003_GET_BUCKET_TYPE_CODE |
| TC-SCP0031-002 | 초기화 | 로그인 완료 | 화면 열기 후 clbFromSite, clbToSite 펼침 | 없음 | cboDivision 선택값 기준 From Site, To Site 목록 표시됨 | Form_Load, `biz:CommonData.CommonDataList` FromSiteByDivision, ToSiteByDivision |
| TC-SCP0031-003 | 초기화 | 로그인 완료 | 화면 열기 후 spdMain 헤더 확인 | 없음 | 시트 Global PSI 생성됨. 헤더 3줄, 고정 컬럼 15개 표시, 날짜 컬럼 생성됨 | Form_Load, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN, Global PSI |
| TC-SCP0031-004 | 조회 | 필수 조건 5개 입력 | cboDivision, dCalendar, cboPlanDate, cboPlanType, cboPlanSeq 선택 후 조회 버튼 | Division 81, 기간, Plan-date, Plan-type, Seq 값 | spdMain 에 결과 행 표시됨. 품목마다 Measure 행 표시 | FindButton > FindData_Main, `SCP.SCP0031_GET_GLOBAL_PSI`, SCP0031_GET_GLOBAL_PSI, Global PSI |
| TC-SCP0031-005 | 조회 | TC-004 조건 | clbFromSite, clbToSite 1건씩 체크 후 조회 버튼 | From Site 1건, To Site 1건 | 체크한 Site 행만 표시됨. CODE 값 전달 확인 | FindData_Main:532 GetCheckedListValue, `SCP.SCP0031_GET_GLOBAL_PSI` |
| TC-SCP0031-006 | 조회 | TC-004 조건 | txtItemId 에 품목 2줄, txtNickName 입력 후 조회 버튼 | 품목 2건, Nick Name 1건 | 입력 품목, Nick Name 행만 표시됨. 파라미터 이름 확인 필요 | `SCP.SCP0031_GET_GLOBAL_PSI`, SCP0031_GET_GLOBAL_PSI |
| TC-SCP0031-007 | 조회 | TC-004 조건 | 조회 버튼 후 날짜 헤더 확인 | TC-004 값 | 날짜 헤더가 조회 기간 기준으로 다시 만들어짐 | FindButton > FindData_Main > InitSpread, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0031-008 | 조회 | 결과 없는 조건 준비 | 조회 버튼 | 존재하지 않는 품목 txtItemId | 데이터 행 0건. 메시지 표시 여부 확인 필요 | `SCP.SCP0031_GET_GLOBAL_PSI`, SCP0031_GET_GLOBAL_PSI |
| TC-SCP0031-009 | 조회 | DB 오류 유발 환경 | 조회 버튼 | TC-004 값 | 오류 메시지 표시, 화면 유지됨. 메시지 원문 확인 필요 | `SCP.SCP0031_GET_GLOBAL_PSI`, SCP0031_GET_GLOBAL_PSI |
| TC-SCP0031-010 | 조회 | 필수 조건 1개 비움 | cboPlanSeq 비우고 조회 버튼 | Seq 없음 | 필수값 검증 동작 확인 필요. 메시지 원문 추출 0건 | FindButton > FindData_Main, `SCP.SCP0031_GET_GLOBAL_PSI` |
| TC-SCP0031-011 | 조회 | 캘린더 결과 0건 기간 준비 | dCalendar 기간 지정 후 조회 버튼 | 캘린더 행 없는 기간 | 날짜 컬럼 0개 생성. 헤더 병합에 dsSpdTitle.Tables[0].Rows[0][2] 를 쓰므로 오류 여부 확인 필요 | `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0031-012 | 조회 | NowGroupID Site 권한 0건 그룹 | 화면 열기 후 clbFromSite 펼침 | 권한 Site 없는 그룹 | From Site, To Site 목록 0건. 처리 확인 필요 | `biz:CommonData.CommonDataList` FromSiteByDivision, ToSiteByDivision |
| TC-SCP0031-013 | 그리드 | 조회 완료 | 고정 컬럼 헤더 확인 | 없음 | 표시 15개: Division, Team, Material, Nick Name, Cell Item ID, Cell qty/Pack, From Site, To Site, BOH (From Site), BOH (To Site), Incoterms, L/T(Day), Trans Mode or Line, Operation Group, Measure. 숨김 4개: OPERATION_GROUP, measure, MEASURE_COLOR, MEASURE_ORDER_NO | Global PSI, SCM_MST_SHEET_COLUMNS, InitSpread:244 |
| TC-SCP0031-014 | 그리드 | 조회 완료 | 날짜 컬럼 폭, 표시 확인 | 없음 | COLUMN_NAME 에 "B_" 위치 > 0 인 컬럼 숨김, 폭 0. 그 외 숫자 컬럼 폭 70 | Global PSI, InitSpreadDateColumn:282, 286, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0031-015 | 그리드 | cboBucketType DAILY, 조회 완료 | 토요일, 일요일 컬럼 글자색 확인 | 없음 | SAT Blue, SUN Red | Global PSI, InitSpreadDateColumn:290 |
| TC-SCP0031-016 | 그리드 | 조회 완료 | 헤더 병합 확인 | 없음 | 0줄 대분류 병합, 1줄 소분류 병합, 구간 시작 컬럼 "SUM" 헤더 | Global PSI, InitSpreadDateColumn:296~324 |
| TC-SCP0031-017 | 그리드 | 조회 완료 | Measure 행 수 확인 | 없음 | 품목마다 Measure 16행 표시됨. 명칭, 순서 확인 필요 | Global PSI, SCM_MST_SHEET_MEASURE, `SCP.SCP0031_GET_GLOBAL_PSI` |
| TC-SCP0031-018 | 이벤트 | 조회 완료, chkAll 체크 | cboBucketType 을 DAILY 로 변경 | DAILY | D_ 표시, M_ 은 chkSum 값. W_ 최종값 기록(357, 361줄) | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Global PSI |
| TC-SCP0031-019 | 이벤트 | 조회 완료, chkAll 체크 | cboBucketType 을 WEEKLY 로 변경 | WEEKLY | D_ 숨김, W_ 표시, M_ 은 chkSum 값 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Global PSI |
| TC-SCP0031-020 | 이벤트 | 조회 완료, chkAll 체크 | cboBucketType 을 MONTHLY 로 변경 | MONTHLY | D_, W_ 숨김, M_ 표시 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, Global PSI |
| TC-SCP0031-021 | 이벤트 | 조회 완료, chkAll 해제 | cboBucketType 을 WEEKLY 로 변경 | WEEKLY | 869줄 SetSpreadColumn 미호출. 컬럼 표시 결과 기록, 확인 필요 | CboBucketType_SelectedIndexChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0031-022 | 이벤트 | 조회 완료, cboBucketType WEEKLY | chkSum 체크 → 해제 | Sum 체크, 해제 | 체크 시 M_ 표시, 해제 시 M_ 숨김. 엔드포인트 호출 없음 | ChkSum_CheckedChanged, SetSpreadColumn:373, Global PSI |
| TC-SCP0031-023 | 이벤트 | 조회 완료, cboBucketType DAILY | chkSum 체크 → 해제 | Sum 체크, 해제 | M_ 이 chkSum 값으로 바뀜 | ChkSum_CheckedChanged, SetSpreadColumn:361, Global PSI |
| TC-SCP0031-024 | 이벤트 | 화면 열기 완료 | chkAll 체크 변경 | ALL 체크, 해제 | 날짜 헤더 재생성됨 | ChkAll_CheckedChanged, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN`, SCP0009_GET_SHEET_CALENDAR_3SPAN |
| TC-SCP0031-025 | 이벤트 | 화면 열기 완료 | btnMeasure 클릭 | 없음 | 날짜 헤더 재생성됨. 버튼 용도 확인 필요 | btnMeasure_Click, `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` |
| TC-SCP0031-026 | 이벤트 | 화면 열기 완료 | btnItem_Id 클릭 → 팝업에서 품목 선택 | 품목 1건 | txtItemId 에 선택 품목 값 들어감. 팝업 화면 확인 필요 | BtnItem_Id_Click, cs:935 |
| TC-SCP0031-027 | 이벤트 | 조회 완료 | spdMain 셀 더블클릭 | 데이터 셀 1개 | 동작 확인 필요 | SpdMain_CellDoubleClick, Global PSI |
| TC-SCP0031-028 | 이벤트 | 조회 완료, 행 수가 화면 높이 초과 | spdMain 세로 스크롤 | 없음 | 동작 확인 필요 | SpdMain_TopChange, Global PSI |
| TC-SCP0031-029 | 이벤트 | 화면 열기 완료 | cboDivision 변경 | 81 → 82 | clbFromSite, clbToSite 목록이 82 기준으로 바뀜 | CboDivision_SelectedIndexChanged, `biz:CommonData.CommonDataList` FromSiteByDivision, ToSiteByDivision |
| TC-SCP0031-030 | 이벤트 | 화면 열기 완료 | cboPlanDate 변경 | 다른 Plan-date | cboPlanType, cboPlanSeq 갱신 여부 확인 필요. 엔드포인트 추출 없음 | CboPlanDate_SelectedIndexChanged, RefreshPlanDate:390 |
| TC-SCP0031-031 | 이벤트 | 화면 열기 완료 | cboPlanType 변경 | 다른 Plan-type | cboPlanSeq 갱신 여부 확인 필요. 엔드포인트 추출 없음 | CboPlanType_SelectedIndexChanged, RefreshPlanType:397~398 |
| TC-SCP0031-032 | 이벤트 | 화면 열기 완료 | cboPlanSeq 변경 | 다른 Seq | 동작 확인 필요. 엔드포인트 추출 없음 | CboPlanSeq_SelectedIndexChanged, RefreshPlanSeq:407~409 |
| TC-SCP0031-033 | 권한 | Site 권한이 다른 그룹 2개 계정 | 계정별 화면 열기 후 clbFromSite 목록 비교 | 그룹 A, 그룹 B | 그룹별 TB_FX_USERGROUPAUTHEXTENTION Site 만 표시됨 | `biz:CommonData.CommonDataList`, SetChangedControl:425, 450 |
| TC-SCP0031-034 | 권한 | 조회 권한 계정 | 화면 버튼 확인 | 없음 | 저장, 삭제 동작 없음. 조회만 동작함 | `SCP.SCP0031_GET_GLOBAL_PSI`, TB_FX_GroupMenuAuth 12행 |
| TC-SCP0031-035 | division | 14개 division 계정 준비 | division 별 cboDivision 선택 후 조회 버튼 | 40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC | 14개 division 고정 표시 컬럼 15개, Measure 16행으로 같음 | Global PSI, SCM_MST_SHEET_COLUMNS, SCM_MST_SHEET_MEASURE, `SCP.SCP0031_GET_GLOBAL_PSI` |

| 근거 | TC 건수 |
|---|---:|
| `biz:CommonData.CommonDataList` | 5 |
| `SCP.SCP0031_GET_GLOBAL_PSI` | 11 |
| `DM.DM0003_GET_BUCKET_TYPE_CODE` | 1 |
| `SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN` | 10 |
| 핸들러 12개 | 핸들러마다 1건 이상 |
| 시트 Global PSI | 18 |
