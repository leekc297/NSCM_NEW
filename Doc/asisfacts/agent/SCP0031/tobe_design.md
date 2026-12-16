# SCP0031 TO-BE 설계 초안

## 1. 조회조건

| 순서 | 라벨 원문 | AS-IS 컨트롤 | 필수 | 값 출처 |
|---:|---|---|---|---|
| 1 | Division* | cboDivision | Y | InitControls CODE, NAME. SP 확인 필요 |
| 2 | Period* | dCalendar | Y | 기간 기본값 확인 필요 |
| 3 | Plan-date* | cboPlanDate | Y | 확인 필요 |
| 4 | Plan-type* | cboPlanType | Y | 확인 필요 |
| 5 | Seq* | cboPlanSeq | Y | 확인 필요 |
| 6 | Material | txtItemId + btnItem_Id | N | 여러 줄 입력, 품목 팝업 |
| 7 | Nick Name | txtNickName | N | 직접 입력 |
| 8 | From Site | clbFromSite | N | CommonDataList code=FromSiteByDivision |
| 9 | To Site | clbToSite | N | CommonDataList code=ToSiteByDivision |
| 10 | Bucket | cboBucketType | 확인 필요 | DM0003_GET_BUCKET_TYPE_CODE |
| 11 | ALL | chkAll | N | 체크박스 |
| 12 | Sum | chkSum | N | 체크박스 |

- 순서는 LayoutControlItem 높이 기준 그룹이며 좌우 배치 순서는 확인 필요
- 필수 여부는 라벨 끝 "*" 기준임

## 2. 액션별 호출 API 후보

| 액션 | AS-IS 핸들러 | AS-IS 엔드포인트 | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | DM.DM0003_GET_BUCKET_TYPE_CODE, CommonDataList 2건, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | Bucket 콤보 조회, Site 목록 조회 2건, 날짜 헤더 조회 |
| Division 변경 | CboDivision_SelectedIndexChanged | CommonDataList FromSiteByDivision, ToSiteByDivision | Site 목록 재조회 |
| Plan-date, Plan-type, Seq 변경 | CboPlanDate/CboPlanType/CboPlanSeq_SelectedIndexChanged | 미추출 | 하위 콤보 재조회. SP 확인 필요 |
| 조회 | FindButton > FindData_Main | SCP.SCP0031_GET_GLOBAL_PSI, SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 메인 조회 1건 + 날짜 헤더 조회 |
| Bucket 변경 | CboBucketType_SelectedIndexChanged | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 재조회, 컬럼 표시 재적용 |
| ALL 체크 | ChkAll_CheckedChanged | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 재조회 |
| Sum 체크 | ChkSum_CheckedChanged | 없음 | FE 컬럼 표시만 바꿈 |
| btnMeasure 클릭 | btnMeasure_Click | SCP.SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 재조회. 버튼 용도 확인 필요 |
| 품목 버튼 | BtnItem_Id_Click | 없음 | 품목 선택 팝업 |
| Grid 더블클릭 | SpdMain_CellDoubleClick | 미추출 | 확인 필요 |
| Grid 스크롤 | SpdMain_TopChange | 미추출 | 확인 필요 |

## 3. Grid 변형 요약

- 시트 Global PSI 1개. 고정 컬럼 19개(표시 15, 숨김 4) + 날짜 컬럼(SCP0009 결과 행 수만큼)
- Measure 행 16개(SCM_MST_SHEET_MEASURE)
- 14개 division 표시 컬럼 15개 같음. division 별 변형 없음
- Bucket 별 D_, W_, M_ 컬럼 표시 규칙 3가지와 chkSum 연동은 web_components.md 3-2 표 기준

## 4. 권한(C/R/U/D)

- 저장, 삭제, 수정 엔드포인트 0건. 조회(R) 기능만 있음
- TB_FX_GroupMenuAuth 12행, TB_FX_MenuItemInfo 1행, TB_FX_ProgramInfo 1행 있음. 그룹별 권한 값은 원문 확인 필요
- From Site, To Site 목록은 NowGroupID 기준 TB_FX_USERGROUPAUTHEXTENTION 으로 사용자 그룹 Site 만 보여 줌
- TB_FX_SearchCondition 873행(조회조건 저장), TB_FX_Favorite 85행 있음. TO-BE 조회조건 저장 기능 반영 여부 확인 필요

## 5. 미확정 사항

| 번호 | 항목 |
|---:|---|
| 1 | 화면명 "Shipment Plan SEMI"(폼 Text)와 Global PSI 중 메뉴 표시명 |
| 2 | Plan-date, Plan-type, Seq 콤보 SP, 연쇄 갱신 순서 |
| 3 | Period 기본값, SCPPlan.GetPeriodRange(HORIZON_END_DATE, DIFF_WEEK) 사용처 |
| 4 | btnMeasure Text, Measure 선택 기능 여부 |
| 5 | SpdMain_CellDoubleClick, SpdMain_TopChange 동작 |
| 6 | Measure 16행 명칭, 순서, 색상(MEASURE_COLOR) |
| 7 | Set_SumValues 합계 규칙 |
| 8 | DAILY 에서 W_ 컬럼 최종 표시값(357줄 true, 361줄 chkSum.Checked) 실행 확인 |
| 9 | SP 실행 결과 컬럼과 메타 19행 대조. grid 단계 미실행 |
| 10 | usrButton1 사용 여부 |
