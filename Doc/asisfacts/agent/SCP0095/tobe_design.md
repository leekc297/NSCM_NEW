# SCP0095 TO-BE 설계 기초

## 1. 조회조건
| 순서 | 라벨 원문 | AS-IS 컨트롤 | 필수 | 값 출처 | 비고 |
|---:|---|---|---|---|---|
| 1 | Division* | cboDivision | Y | 확인 필요 | 변경 이벤트 처리 내용 확인 필요 |
| 2 | Plan-date* | cboPlanDate | Y | 확인 필요 | 변경 시 Period 기간 조회(SCM0001_GET_SCP_DAY_PERIOD) |
| 3 | Company | cboCompany | N | COMPANY_EE, SCM_MST_COMPANY_SN | 다중 선택, 값 CODE |
| 4 | Elec Material | txtItem_Id + btnItem_Id | N | 팝업 pop.ItemId | 여러 줄 입력 |
| 5 | Period | dCalendar | 확인 필요 | SCM0001_GET_SCP_DAY_PERIOD | 시작, 종료 |
| 6 | Bucket | cboBucketType | 확인 필요 | DM0003_GET_BUCKET_TYPE_CODE | DAILY, WEEKLY, MONTHLY |
| 7 | Report Type* | cboPlanType | Y | 확인 필요 | 항목 r1, r2 의 CODE, NAME |
| 8 | Sum | chkSum | N | 체크 값 | AS-IS Visible false. TO-BE 노출 여부 확인 필요 |

- 필수 여부는 라벨 끝 * 기준임. 조회 전 검증 코드 추출 없음, 확인 필요
- TB_FX_SearchCondition 21행 존재. 조건 저장, 복원 항목 대조 확인 필요

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 핸들러 | 호출 SP | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load | DM0003_GET_BUCKET_TYPE_CODE, SCM0001_GET_SCP_DAY_PERIOD, SCP0009_GET_SHEET_CALENDAR_3SPAN | Bucket 콤보 조회, 기간 조회, 날짜 헤더 조회 3건 |
| Company 항목 | 필드 dtCompanyAll | biz:CommonData.CommonDataList [code=COMPANY_EE] | 공통 콤보 조회 |
| Plan-date 변경 | CboPlanDate_SelectedIndexChanged | SCM0001_GET_SCP_DAY_PERIOD | 기간 조회 |
| Division 변경 | CboDivision_SelectedIndexChanged | 없음 | 처리 내용 확인 필요 |
| Bucket 변경 | CboBucketType_SelectedIndexChanged | 없음 | FE 컬럼 표시 전환 |
| Sum 체크 | chkSum_CheckedChanged | 없음 | FE 컬럼 표시 전환 |
| Elec Material 팝업 | btnItem_Id_Click | 없음 | 팝업 화면 확인 필요 |
| Measure 버튼 | btnMeasure_Click | SCP0009_GET_SHEET_CALENDAR_3SPAN | 날짜 헤더 재조회 + Grid 재구성 |
| 조회 | FindButton > FindData > FindDataMain | SCP0095_GET_GLOBAL_PSI_ELEC | 메인 조회 |
| Grid 스크롤 | SpdMain_TopChange | 없음 | 처리 내용 확인 필요 |
| 셀 더블클릭 | spdMain_CellDoubleClick | 없음 | 다른 화면 열기 + 조건 5개 전달. 대상 확인 필요 |

- FindDataMainParallel(799)은 진입점 없음. TO-BE 반영 대상 여부 확인 필요

## 3. Division별 Grid 변형
- Division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 고정 컬럼 11개 표시, 3개 숨김(ORG_DIVISION_ID, PLANT_ID, UNIT)
- Measure 필수+기본 8, 선택 1. Division 간 차이 없음
- 컬럼 변형은 Bucket 값과 Sum 체크로만 생김
  - DAILY: D_ 표시, W_ 표시, M_ 는 Sum 체크 따름
  - WEEKLY: D_ 숨김, W_ 표시, M_ 는 Sum 체크 따름
  - MONTHLY: D_, W_ 숨김, 나머지 표시
- 날짜 컬럼 중 IndexOf("B_") > 0 컬럼은 폭 0 숨김
- 헤더 3행 병합, 토요일 Blue, 일요일 Red

## 4. 권한
| 항목 | 사실 |
|---|---|
| TB_FX_GroupMenuAuth | 5행 |
| TB_FX_MenuItemInfo | 1행 |
| TB_FX_ProgramInfo | 1행 |
| TB_FX_Favorite | 1행 |
| 저장, 삭제 호출 | 없음 |

- 코드 기준 기능은 R(조회)만 있음
- 그룹별 C, U, D 플래그 값 추출 없음, 확인 필요

## 5. 미확정 사항
| 번호 | 항목 |
|---:|---|
| 1 | 화면명 Global PSI Elec 과 폼 Text "Shipment Request" 중 TO-BE 메뉴명 |
| 2 | Report Type* 항목 출처, MSG00411 문구 |
| 3 | Division*, Plan-date* 콤보 항목 출처 |
| 4 | Sum 체크박스 노출 여부, 기본값 |
| 5 | DAILY W_ 컬럼 조건 겹침(986, 991) 처리 결과 |
| 6 | 셀 더블클릭 대상 화면, 전달 조건 5개 |
| 7 | Elec Material 팝업 화면 |
| 8 | SpdMain_TopChange 처리 내용 |
| 9 | Measure 10행 코드, 이름, 표시 순서 |
| 10 | 고정 컬럼 SORT_ORDER_NO 순서 |
| 11 | SP 실행 결과와 메타 시트 컬럼 대조. grid 단계 미실행 |
| 12 | 4개 SP TO-BE PKG 존재 여부. 사내 ZIOUI1 미조회 |
