# SCP0023 화면 구성, 컴포넌트 매핑

## 1. 컨트롤 → React/Wijmo 매핑
| AS-IS 컨트롤 | 유형 | 라벨 원문 | 크기 | TO-BE 후보 |
|---|---|---|---|---|
| usrConditionPanel1 | UsrConditionPanel | - | 1084 x 48, Dock Top, HidePanel | 조회조건 패널 |
| cboDivision | UsrCombo | Division* | 144 x 20 | Wijmo ComboBox, 필수 |
| clbPlantSite | UsrCheckedList | Plant Site | 163 x 21 | Wijmo MultiSelect |
| txtItemId | UsrMultiLineEditor | Model | 136 x 21 | 다건 입력 텍스트 |
| btnItemId | UsrButton | 라벨 없음 | 39 x 25 | Model 팝업 버튼 |
| txtNickName | TextBox | Nick Name | 131 x 25 | Input |
| emptySpaceItem1 | EmptySpaceItem | - | 226 x 29 | 여백 |
| spdMain | FpSpread | - | 1084 x 554, Dock Fill | Wijmo FlexGrid |
| usrButton1 | UsrButton | 라벨 없음 | 75 x 23 | 배치 위치 확인 필요 |

## 2. 화면 배치
- SplitContainer 없음
- 상단 조회조건 48px, 하단 Grid 554px. 602px 기준 상 8% : 하 92%
- 조회조건 1행. 항목 폭 Division 199, Plant Site 222, 여백 226, Model 177, 버튼 43, Nick Name 197
- 항목 좌우 순서는 Location 값이 없어 확인 필요

## 3. 시트별 Grid 컬럼
### Outsourcing Capacity
- 출처 META 13컬럼, 코드 하드코딩 0컬럼
- 14개 division 표시 13컬럼, 차이 없음
- 헤더 1행, 헤더 스타일 Parent ColumnHeaderDefaultEnhanced

| 필드 | 라벨 원문 | 출처 | 표시 |
|---|---|---|---|
| capa_order | Daily Capacity Order | META | 기본 |
| created_by | Created By | META | 기본 |
| creation_date | Creation Date | META | 기본 |
| daily_capa_qty | Daily Capacity* | META | 기본 |
| division_id | Division | META | 기본 |
| item_id | Model | META | 기본 |
| last_update_date | Last Update Date | META | 기본 |
| last_updated_by | Last Updated By | META | 기본 |
| nick_name | Nick Name | META | 기본 |
| scm_site_id | Plant Site Code | META | 기본 |
| valid_yn | valid_yn | META | 기본 |
| vendor_code | Vendor Code | META | 기본 |
| vendor_name | Vendor Name | META | 기본 |

- 표 순서는 필드명 정렬임. 화면 순서, 폭, 정렬, 편집 여부는 SCM_MST_SHEET_COLUMNS 원문 확인 필요
- daily_capa_qty 라벨에 * 표시 있음. 필수 검증 코드 확인 필요

## 4. 시트 연결 규칙
- 시트 1개, 연결 규칙 META+코드연결
- CreateSpread:142 AddSheet → InitSpread:165 InitSheet → InitSpread:167 SetSheetHeaderColumn
- 마스터-디테일 연결 없음
