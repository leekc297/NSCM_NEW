# SCP0131 TO-BE 설계 입력

## 1. 조회조건
| 컨트롤 | 라벨 | 필수 | 값 출처 | 비고 |
|---|---|---|---|---|
| cboDivision | Division* | Y | 확인 필요 | 변경 시 ClbDivision_SelectedIndexChanged. Plan Group, SCM Site 재조회 여부 확인 필요 |
| txtItemId | Model | N | 직접 입력, btnItemId | 여러 줄 입력 |
| cboValid | Valid | N | biz:CommonData.YesOrNo 확인 필요 | |
| dCalendar | Period* | Y | 기간 선택 | From, To 2값 |
| clbPlanGroup | Plan Group | N | 확인 필요 | 다중 선택. RefreshPlanGroupByDivision:249 |
| clbSite | SCM Site | N | 확인 필요 | 다중 선택. RefreshSiteByDivision:256 |

TB_FX_SearchCondition 에 SCP0131 행 4건 있음. 저장 조건 항목 확인 필요.

## 2. 액션별 API 후보
| 액션 | AS-IS 경로 | 호출 API 후보 |
|---|---|---|
| 화면 로드 | Form_Load > InitControls | 공통코드 YesOrNo 조회 |
| 조회 | FindButton > FindData_Main | SCP0131_GET_SALES_SITE_PRIORITY |
| 저장 | SaveButton > SaveData | SCP0128_GET_SEARCH_INFO, SCP0131_SAVE_SALES_SITE_PRIORITY, 저장 뒤 SCP0131_GET_SALES_SITE_PRIORITY 재조회 |
| 행 추가 | Insert_Row | API 없음. 512줄에서 체크 목록 CODE 사용함 |
| 수정 | EditButton | API 없음. 373줄 GetSheetInfo |
| Model 버튼 | btnItemId_Click | 호출 엔드포인트 미추출. 확인 필요 |
| 셀 클릭 | spdMain_CellClick | API 없음. 872줄 GetCheckedListValue |
| 붙여넣기 | SpdMain_ClipboardPasted | API 없음. Plan Group NAME → CODE 변환 |
| 셀 더블클릭, 스크롤 | SpdMain_CellDoubleClick, SpdMain_TopChange | 본문 미추출. 확인 필요 |

## 3. division별 Grid 변형
변형 없음. 시트 "Sales Site Priority" 1개, 14개 division 전부 META 14컬럼 기본 표시.

## 4. 권한
| 메타 테이블 | 행 수 | 사실 |
|---|---:|---|
| TB_FX_GroupMenuAuth | 3 | 그룹별 C/R/U/D 값 Fact Pack 에 없음. 확인 필요 |
| TB_FX_MenuItemInfo | 1 | 메뉴 등록 1건 |
| TB_FX_ProgramInfo | 1 | 프로그램 등록 1건 |

화면 버튼은 FindButton, SaveButton, EditButton 과 Insert_Row 경로가 있음. 삭제 버튼 경로는 Fact Pack 에 없음. 저장 SP 가 DELETE 를 하므로 삭제 표시 방식 확인 필요.

## 5. 미확정 사항
| 항목 | 내용 |
|---|---|
| 저장 순서 | GetSearchInfo, SAVE, 재조회 호출 순서 |
| GetSearchInfo 용도 | 저장 전 SCP0128_GET_SEARCH_INFO 결과로 검증하는지 미확인 |
| SaveData 매칭 | SaveButton:384 → PersonalSettingPopup.SaveData 오매칭 여부 |
| 컬럼 속성 | 순서, 너비, 편집 여부, 콤보 타입 |
| 조회조건 순서 | 조회조건 7개 항목 배치 순서 |
| Model 버튼 | btnItemId_Click 팝업 대상, 반환 itemId 출처 |
| LOOKUP 메타 | SCM_ADM_LOOKUP_MASTER_DETAIL_H 3행 내용 |
| DB 스크립트 이력 | SCM_ADM_DB_SCRIPT_BACKUP 12행 내용 |
| 프로젝트 등록 | .sln 미등록 csproj 의 운영 배포 여부 |
