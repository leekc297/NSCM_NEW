# SCP0055 TO-BE 설계 기초

## 1. 조회조건

| 순서 | AS-IS 컨트롤 | 라벨 원문 | 필수 표시 | 입력 형식 | 데이터 출처 |
|---:|---|---|---|---|---|
| 1 | cboOperationGroup | Operation Group* | Y | 단일 선택 | 확인 필요 (RefreshOperationGroup) |
| 2 | cboDivision | Division* | Y | 단일 선택 | 확인 필요 |
| 3 | cboPlanDate | Plan Date* | Y | 단일 선택 | 확인 필요 (RefreshPlanDate) |
| 4 | cboGapDate | Gap Date* | Y | 단일 선택 | 확인 필요 (RefreshGapDate) |
| 5 | umpMonthFrom, umpMonthTo | Period* ~ | Y | 월 범위 | 없음 |
| 6 | cboBucketType | Bucket | N | 단일 선택 | DM0003_GET_BUCKET_TYPE_CODE |
| 7 | clbFromSite | From Site | N | 다중 선택 | 확인 필요 (RefreshFromSite) |
| 8 | clbTeam | Team  | N | 다중 선택 | 확인 필요 (RefreshTeam, NowGroupID 사용) |
| 9 | cboCellTypeGr | Cell Type GR | N | 단일 선택 | 확인 필요 |
| 10 | txtModel_ID, btnModel_ID | Model | N | 여러 줄 입력 + 버튼 | 버튼 동작 확인 필요 |
| 11 | txtNickName, btnNickName | Nick Name | N | 여러 줄 입력 + 버튼 | 버튼 동작 확인 필요 |
| 12 | chkFCST | 확인 필요 | N | 체크 | 확인 필요 |

- 필수 표시는 라벨 끝 '*' 기준. 코드 필수 검증 여부 확인 필요
- 조회조건 기본값 TB_FX_SearchCondition 190행. 화면 반영 항목 확인 필요

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 경로 | 호출 SP | API 후보 |
|---|---|---|---|
| 화면 열기 | Form_Load > InitControls | UP_FX_GetCommonDataList (LookupCommon), DM0003_GET_BUCKET_TYPE_CODE | 공통코드 API, Bucket 코드 API |
| 조회 | FindButton > FindData_Main | SCP0055_GET_SHIPMENT_ALLO_PLAN, SCP0055_GET_SHIPMENT_ALLO_NOTE | 조회 API 1건에서 SP 2개 호출, 또는 API 2건 (결정 필요) |
| 저장 | SaveButton > SaveData_Main | SCP0055_SAVE_SHIPMENT_ALLO_PLAN 후 조회 SP 2개 | 저장 API, 성공 후 조회 재호출 |
| Bucket 변경 | cboBucketType_SelectedIndexChanged | 없음 | FE 컬럼 재구성 (SetSpreadColumn) |
| Plan Date 변경 | cboPlanDate_SelectedIndexChanged, CboPlanDate_SelectedIndexChanged | 없음 | FE 처리. 핸들러 2개 동작 확인 필요 |
| Division 변경 | CboDivision_SelectedIndexChanged | 확인 필요 | 확인 필요 |
| Operation Group 변경 | CboBizType_SelectedIndexChanged | 확인 필요 | 확인 필요 |
| Team 변경 | clbTeam_SelectedIndexChanged | 확인 필요 | 확인 필요 |
| Model 버튼 | btnModel_ID_Click | 확인 필요 | 확인 필요 |
| Nick Name 버튼 | btnNickName_Click | 확인 필요 | 확인 필요 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 확인 필요 | 확인 필요 |
| 로그 기록 | SCM_SYS_LOG_BATCH (진입점 미연결) | PR_SCM_SYS_LOG_BATCH | 화면 기능 포함 여부 확인 필요 |

- API 이름, URL 은 `.claude/rules/01-be.md` 명명 규약으로 정함

## 3. division 별 Grid 변형

- 시트 Shipment(Allo) Report 1개, 14개 division 모두 고정 컬럼 9개
- 메타 6컬럼 전부 기본 표시, 필수 0, 선택 0
- 가변 컬럼은 Period 와 기준월로 정해짐. division 영향 없음
- Grid 2개(Main, Gap)가 같은 컬럼 정의 사용. 월 컬럼 기준 콤보만 다름 (Plan Date, Gap Date)

## 4. 권한

| 메타 | 행 수 | 내용 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 11 | 그룹별 메뉴 권한. C/R/U/D 값 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |
| TB_FX_Favorite | 36 | 즐겨찾기 |

- 코드 버튼 메서드: FindButton(R), SaveButton(C/U), EditButton. Delete 메서드 추출 0건
- OnShown 1458줄이 NowGroupID, USER_ID 를 읽음. 권한 판정 사용 여부 확인 필요

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | 콤보 5종(Operation Group, Division, Plan Date, Gap Date, Cell Type GR) 데이터 출처 |
| 2 | 저장 대상 컬럼. 비고(최대 500자) 외 수정 가능 컬럼 확인 필요 |
| 3 | spdGap 데이터 채움 방식과 GAP 계산식 |
| 4 | 기준월 dtBase 출처, 기준월 3컬럼 필드명 |
| 5 | SP 결과셋 4개 각각의 용도 |
| 6 | 메타 FROM_SITE, TEAM_NAME 과 결과 SITE_NAME, DEPT_NAME 매핑 |
| 7 | chkFCST, ulPlanType_Seq1, ulPlanType_Seq2, usrButton1 용도 |
| 8 | 배선 없는 메서드 CboPlanType_SelectedIndexChanged, chkSum_CheckedChanged 처리 |
| 9 | 탭 2개 제목 |
