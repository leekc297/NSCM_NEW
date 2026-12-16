# SCM0014 TO-BE 설계 입력

## 1. 조회조건
| 순서 | 라벨 원문 | AS-IS 컨트롤 | TO-BE 입력 | 필수 | 기본값 |
|---:|---|---|---|---|---|
| 1 | Period* | dCalendar | 기간 (시작~종료) | Y | SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH 결과 |
| 2 | Division | cboDivision | 콤보 | 확인 필요 | 확인 필요 |
| 3 | Result Type | cboResultType | 콤보 | 확인 필요 | 확인 필요 |
| 4 | Project | txtProject + btnProjectID | 여러 줄 입력 + 찾기 팝업 | 확인 필요 | 없음 |
| 5 | Model | txtItemId + btnItemId | 여러 줄 입력 + 찾기 팝업 | 확인 필요 | 없음 |
| 6 | Plant Site | txtPlantSite | 텍스트 | 확인 필요 | 없음 |
| 7 | Sales Site | txtSaleSite | 텍스트 | 확인 필요 | 없음 |

- Period 필수 여부는 라벨 끝 `*` 기준임. 검증 메시지 원문 확인 필요
- 다중 선택 값은 GetCheckedListValue 로 CODE 값을 모아 넘김 (SetChangedControl:174, Find_Data:301)

## 2. 액션별 호출 API 후보
| 액션 | AS-IS 핸들러 | AS-IS 엔드포인트 | TO-BE API 후보 |
|---|---|---|---|
| 화면 진입 | Form_Load > InitControls | biz:CommonData.CommonDataList [LookupCommon] | 공통코드 조회 API |
| 화면 진입 | Form_Load > InitControls > GetDayRange | SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH | 기간 기본값 조회 API |
| Division 목록 | <field:dtDivision> | biz:CommonData.CommonDataList [MyDivision] | 사용자 권한 Division 조회 API |
| 조회 | FindButton > Find_Data | SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT | SCM0014 메인 조회 API |
| Project 찾기 | BtnProject_Click | 확인 필요 | Project 팝업 공통 컴포넌트 |
| Model 찾기 | BtnItemId_Click | 확인 필요 | Model 팝업 공통 컴포넌트 |
| Division 변경 | CboDivision_SelectedIndexChanged | 확인 필요 | 확인 필요 |

## 3. division별 Grid 변형
- 시트 Validation Shipment Rsult 1개
- 14개 division (40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 표시 컬럼 25건 동일
- division 분기 코드 0건. division별 컬럼 변형 없음
- 헤더 2줄 병합 구조는 web_components.md 3절 기준으로 구현함

## 4. 권한 (C/R/U/D)
| 항목 | 사실 |
|---|---|
| 저장, 삭제 엔드포인트 | 0건 |
| 조회 엔드포인트 | SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT 1건 |
| TB_FX_GroupMenuAuth | SCM0014 행 11건. 그룹별 C/R/U/D 값 미확인 |
| TB_FX_MenuItemInfo | 1건 |
| TB_FX_ProgramInfo | 1건 |
| Division 권한 | MyDivision 분기가 TB_FX_USERGROUPAUTHEXTENTION, NowGroupID 사용 |

## 5. 미확정 사항
| 번호 | 항목 |
|---:|---|
| 1 | InitSpread, InitSpread_2 중 실제 Grid 생성 경로 |
| 2 | 메타 라벨과 코드 라벨이 다른 6건 중 최종 헤더 |
| 3 | 메타 전용 컬럼 f_dest_eta_date2, NICK_NAME, pod_atd_date 표시 여부와 위치 |
| 4 | Find_Data SP 파라미터 목록과 STRING_SPLIT 대상 파라미터 |
| 5 | Project, Model 팝업 종류와 조회 SP |
| 6 | CboDivision_SelectedIndexChanged 동작 |
| 7 | cboResultType 콤보 값 출처 |
| 8 | TB_FX_GroupMenuAuth 11건 권한 값 |
| 9 | TB_FX_SearchCondition 34건 저장 조회조건 이관 여부 |
