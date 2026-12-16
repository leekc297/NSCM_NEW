# SCP0023 TO-BE 설계 입력

## 1. 조회조건
| 라벨 원문 | AS-IS 컨트롤 | 입력 | 필수 | 비고 |
|---|---|---|---|---|
| Division* | cboDivision | 단일 선택 | Y (라벨 * 표시) | 변경 시 Plant Site 목록 재조회. 콤보 데이터 출처 확인 필요 |
| Plant Site | clbPlantSite | 다중 선택 | 확인 필요 | PlantSiteByDivisionOSP 코드 목록 |
| Model | txtItemId + btnItemId | 다건 입력, 팝업 | 확인 필요 | 팝업 결과 sItemId 를 txtItemId 에 넣음 |
| Nick Name | txtNickName | 텍스트 | 확인 필요 | 조회 파라미터 전달 여부 확인 필요 |

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 경로 | API 후보 |
|---|---|---|
| 화면 로드 | Form_Load → InitControls → SetChangedControl | 공통코드 PlantSiteByDivisionOSP |
| Division 변경 | CboDivision_SelectedIndexChanged → SetChangedControl | 공통코드 PlantSiteByDivisionOSP |
| Model 버튼 | BtnItemId_Click | Model 팝업. 팝업 화면 확인 필요 |
| 조회 | FindButton → FindData_Main | SCP0023_GET_OUTSOURCING_CAPA |
| 저장 | SaveButton → SaveData → FindData_Main | SCP0023_SAVE_OUTSOURCING_CAPA 뒤 SCP0023_GET_OUTSOURCING_CAPA 재조회 |
| 편집 | EditButton | 엔드포인트 없음. 동작 확인 필요 |
| Grid 편집 | SpdMain_EditModeOff, SpdMain_EditChange, SpdMain_Changed | 서버 호출 없음. 변경 표시, 검증 로직 확인 필요 |

## 3. division별 Grid 변형
- 시트 Outsourcing Capacity 1개, 14개 division 13컬럼 동일함
- division 분기 코드 없음

## 4. 권한(C/R/U/D) 관련 사실
| 근거 | 내용 |
|---|---|
| TB_FX_GroupMenuAuth | SCP0023 행 13건. 그룹별 권한 값 확인 필요 |
| TB_FX_ProgramInfo | 1건 |
| TB_FX_MenuItemInfo | 1건 |
| 코드 버튼 | FindButton, SaveButton, EditButton 추출됨. 행 추가, 삭제 버튼 추출 없음 |
| TB_FX_SearchCondition | 26건. 조회조건 저장값 이관 여부 확인 필요 |

## 5. 미확정 사항
| No | 항목 |
|---:|---|
| 1 | Grid 컬럼 순서, 폭, 편집 가능 컬럼. SCM_MST_SHEET_COLUMNS 13행 원문 확인 필요 |
| 2 | daily_capa_qty 필수 검증 위치 확인 필요 |
| 3 | SAVE SP 파라미터 구성. SCM_ARR_SPL_CNT, SCM_ARR_SPL_VAL 사용 기준 확인 필요 |
| 4 | Model 팝업 화면ID 확인 필요 |
| 5 | Nick Name 조회 반영 여부 확인 필요 |
| 6 | GetSpdTitle 호출 경로 확인 필요 |
| 7 | usrButton1 용도 확인 필요 |
| 8 | SCM_ADM_LOOKUP_MASTER_DETAIL 1건, 이력 15건 내용 확인 필요 |
