# SCM0014 Validation Shipment Result 업무분석서

## 1. 업무 목적, 범위
| 항목 | 내용 |
|---|---|
| 화면ID | SCM0014 |
| 화면명 | Validation Shipment Result (Designer.cs:624 this.Text) |
| 클래스 | SCM0014_ValidationShipmentResult (프로젝트 GSCM.SCM.Validation.UIL) |
| 대상 파일 | SCM0014_ValidationShipmentResult.cs 420줄, SCM0014_ValidationShipmentResult.Designer.cs 687줄 |
| 업무 목적 | 기간, Division, Result Type, Project, Model, Plant Site, Sales Site 조건으로 출하 검증 결과를 조회함. 화면명 기준이며 업무 정의 원문은 확인 필요 |
| 범위 | 조회 엔드포인트 1건(`SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT`). 저장, 삭제 엔드포인트 0건. 조회 전용 화면임 |
| 주석 처리 호출 | 0건 |

## 2. 사용자 시나리오
| 번호 | 행위 | 시스템 처리 | 결과 |
|---|---|---|---|
| S1 | 화면 열기 | Form_Load > InitControls 가 `biz:CommonData.CommonDataList` [code=LookupCommon] 호출(155줄). InitControls > GetDayRange 가 `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` 호출(165줄) | 공통코드, 기간 기본값 조회함. 공통코드를 채우는 컨트롤과 dCalendar 반영 줄은 미추출 |
| S2 | Division 목록 적재 | 필드 dtDivision 초기화식(38줄)이 `biz:CommonData.CommonDataList` [code=MyDivision] 호출, UserInfoContext.Current.NowGroupID 읽음 | 사용자 그룹 권한 Division 목록 조회함. 호출 시점과 바인딩 컨트롤 확인 필요 |
| S3 | Project 찾기 버튼 클릭 | BtnProject_Click 실행 | 410줄 txtProject.Text = sProjectCode. 여는 팝업과 조회 SP 확인 필요 |
| S4 | Model 찾기 버튼 클릭 | BtnItemId_Click 실행 | 393줄 txtItemId.Text = sItemId. 여는 팝업과 조회 SP 확인 필요 |
| S5 | Division 변경 | CboDivision_SelectedIndexChanged 실행 | 본문 미추출, 확인 필요 |
| S6 | 조회 버튼 클릭 | FindButton > Find_Data. 301줄 CString.GetCheckedListValue 로 CODE 수집. 322줄 `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` 호출 | SP `SCM0014_GET_VALIDATION_SHIPMENT_RESULT` 결과를 spdMain 시트 Validation Shipment Rsult 에 표시함. 바인딩 줄 미추출 |

## 3. 업무 흐름도
```
[화면 열기]
 1. this.Load > Form_Load (.ctor:123 등록)
 2. InitControls:155  biz:CommonData.CommonDataList [code=LookupCommon]  (UP_FX_GetCommonDataList)
 3. InitControls > GetDayRange:165  SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH
 4. CreateSpread:183~185  AddSheet "Validation Shipment Rsult" > GetSheetInfo > ChangeSheet  (Form_Load 연결 경로 미추출)
 5. 컬럼 생성  InitSpread:216~271 (하드코딩 22컬럼, 헤더 병합 25건) 또는 InitSpread_2:202~203 (메타 SetSheetHeaderColumn)  호출 경로 미추출
 6. 필드 dtDivision:38  biz:CommonData.CommonDataList [code=MyDivision]  (진입점 미연결)

[조건 입력]
 7. btnProjectID 클릭 > BtnProject_Click > txtProject 값 설정
 8. btnItemId 클릭 > BtnItemId_Click > txtItemId 값 설정
 9. cboDivision 변경 > CboDivision_SelectedIndexChanged (본문 미추출)

[조회]
10. FindButton > Find_Data
11. Find_Data:301  GetCheckedListValue (CODE)
12. Find_Data:322  SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT  (SP SCM0014_GET_VALIDATION_SHIPMENT_RESULT)
13. spdMain 시트 Validation Shipment Rsult 표시
```

## 4. 업무 규칙
| 번호 | 규칙 | 근거 | 상태 |
|---|---|---|---|
| R1 | Period 필수 입력임 | layoutControlItem4 Text "Period*" (Designer.cs:559) | 라벨 `*` 기준. 검증 코드, 메시지 원문 확인 필요 |
| R2 | 기간 기본값은 `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` 결과임 | GetDayRange:165, REF FN_MULTY_TIME | 명칭은 전일, 1개월 전을 가리킴. SQL 본문 미확인 |
| R3 | 다중 선택 값은 CODE 컬럼으로 모아 넘김 | CString.GetCheckedListValue, SetChangedControl:174, Find_Data:301 | 대상 컨트롤 확인 필요 |
| R4 | SP 가 STRING_SPLIT 로 문자열 파라미터를 분할함 | `SCM0014_GET_VALIDATION_SHIPMENT_RESULT` 참조 객체 REF:STRING_SPLIT | 분할 대상 파라미터, 구분자 확인 필요 |
| R5 | Division 목록은 로그인 사용자 그룹(NowGroupID) 권한 범위임 | dtDivision:38, TB_FX_USERGROUPAUTHEXTENTION | 호출 시점 확인 필요 |
| R6 | Project, Model 은 여러 줄 입력임 | txtProject, txtItemId 타입 UsrMultiLineEditor | 값 구분 규칙 확인 필요 |
| R7 | SP 분기 조건 | SP 본문 Fact Pack 미포함 | 확인 필요 |
| R8 | 조회 결과 출처는 SCM_DNM_INTRANSIT_C, SCM_MST_ITEM_SN, SCP_MST_BOD_N_V 이고 FN_GET_SHIPMENT_NO_DISPLAY, FN_GET_ITEM_OPERATION_GROUP 함수를 씀 | endpoints.csv Find_Data:322 objects | 컬럼별 출처 확인 필요 |
| R9 | 버킷, 집계 규칙 | Fact Pack 에 없음 | 확인 필요 |

## 5. 데이터 흐름
| 엔드포인트 | 호출 위치 | SP / SQL | 읽기 객체 | 쓰기 객체 |
|---|---|---|---|---|
| `biz:CommonData.CommonDataList` [code=LookupCommon] | Form_Load > InitControls:155 | UP_FX_GetCommonDataList 코드분기 | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | 없음 |
| `biz:CommonData.CommonDataList` [code=MyDivision] | <field:dtDivision>:38 | UP_FX_GetCommonDataList 코드분기 | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION | 없음 |
| `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` | Form_Load > InitControls > GetDayRange:165 | [statement] foxquery_sql\SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH.sql | FN_MULTY_TIME | 없음 |
| `SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT` | FindButton > Find_Data:322 | SP `SCM0014_GET_VALIDATION_SHIPMENT_RESULT` | SCM_MST_ITEM_SN, SCM_DNM_INTRANSIT_C, SCP_MST_BOD_N_V, FN_GET_SHIPMENT_NO_DISPLAY, FN_GET_ITEM_OPERATION_GROUP, STRING_SPLIT | 추출 0건 |

## 6. division, 권한별 변형
| 항목 | 사실 |
|---|---|
| Grid 컬럼 | division 14개(40, 81, 81_HD, 81_HG, 81_HM, 81_ST, 81_UC, 82, EE, EE_HD, EE_HG, EE_HM, EE_ST, EE_UC) 최종 표시 25컬럼 동일함 |
| 코드 division 분기 | 0건 |
| Division 목록 | MyDivision 분기가 NowGroupID, TB_FX_USERGROUPAUTHEXTENTION 기준으로 조회함 |
| 메뉴 권한 | TB_FX_GroupMenuAuth SCM0014 행 11건. 그룹별 C/R/U/D 값 미확인 |
| 메뉴, 프로그램 등록 | TB_FX_MenuItemInfo 1건, TB_FX_ProgramInfo 1건 |
| 저장 조회조건 | TB_FX_SearchCondition 34건, TB_FX_Favorite 45건 |

## 7. 외부 인터페이스
Fact Pack 에 외부 시스템 호출 없음. Grid 상위 헤더 ERP_Shipment_Performance_Info, GTS Info 데이터가 들어오는 인터페이스 테이블은 확인 필요.

## 8. 미확정, 확인 필요
| 번호 | 항목 | 근거 |
|---:|---|---|
| 1 | SP `SCM0014_GET_VALIDATION_SHIPMENT_RESULT` 파라미터 목록, 분기 조건 | SP 본문 미포함 |
| 2 | STRING_SPLIT 분할 대상 파라미터와 구분자 | R4 |
| 3 | `SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH` 반환 시작일, 종료일 | SQL 본문 미포함 |
| 4 | LookupCommon 결과를 채우는 컨트롤(cboResultType 여부) | 바인딩 줄 미추출 |
| 5 | dtDivision(MyDivision) 호출 시점과 cboDivision 연결 여부 | 진입점 미연결 |
| 6 | GetCheckedListValue 대상 컨트롤 | SetChangedControl:174, Find_Data:301 |
| 7 | CboDivision_SelectedIndexChanged 동작 | 본문 미추출 |
| 8 | BtnProject_Click, BtnItemId_Click 팝업과 조회 SP | 결과 대입 줄만 추출 |
| 9 | Period 필수 검증 메시지 원문 | R1 |
| 10 | TB_FX_GroupMenuAuth 11건 권한 값 | 6절 |
| 11 | TB_FX_SearchCondition 34건 이관 여부 | 6절 |
| 12 | SCM_ADM_LOOKUP_MASTER_DETAIL 1건, SCM_ADM_LOOKUP_MASTER_DETAIL_H 7건 용도 | 화면ID 값 포함 행 |
