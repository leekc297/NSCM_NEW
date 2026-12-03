# SSP0046 조회조건 계획

- 측정 2026-12-02 14:29:33, 소요 1.9초, 실행 3회
- PKG 변경 시각 {"DMF0002_GET_TITLESET_POPUP": {"PROCEDURE": "2026-11-23 17:52:44"}, "PKG_SSP0046": {"PACKAGE": "2026-11-26 11:08:53", "PACKAGE BODY": "2026-11-26 11:38:25"}}

## 시험 시나리오

| 시트 | 목적 | 조회조건 | 기대 행 수 | 쓰는 시험 |
|---|---|---|---|---|
| Cell Biz | 기본 조건 | 조건 없음 | 0 | 첫 조회 |
| Cell Biz | 조회 결과 없음 | 조건 없음 | 0 | 조회 뒤 빈 시트와 안내 문구 |
| Cell Biz | 1행 | 찾지 못함 | - | 셀 값 대조, 1행 편집 |
| Cell Biz | 2행 | 찾지 못함 | - | 2행 선택, 복사, 중복 검사 |
| Cell Biz | 3행 | 찾지 못함 | - | 정렬, 필터, 붙여넣기 |
| Cell Biz | 5행 이상 | 찾지 못함 | - | 스크롤, Excel 내려받기, 여러 행 선택 |
| Cell Biz | 행이 가장 많은 조건 | 찾지 못함 | - | 조회 값 대조, 합계 |
| Cell Biz | 저장 시험용 | 찾지 못함 | - | 저장, 삭제, 되돌리기 |
| Pack Biz | 기본 조건 | 조건 없음 | 0 | 첫 조회 |
| Pack Biz | 조회 결과 없음 | 조건 없음 | 0 | 조회 뒤 빈 시트와 안내 문구 |
| Pack Biz | 1행 | 찾지 못함 | - | 셀 값 대조, 1행 편집 |
| Pack Biz | 2행 | 찾지 못함 | - | 2행 선택, 복사, 중복 검사 |
| Pack Biz | 3행 | 찾지 못함 | - | 정렬, 필터, 붙여넣기 |
| Pack Biz | 5행 이상 | 찾지 못함 | - | 스크롤, Excel 내려받기, 여러 행 선택 |
| Pack Biz | 행이 가장 많은 조건 | 찾지 못함 | - | 조회 값 대조, 합계 |
| Pack Biz | 저장 시험용 | 찾지 못함 | - | 저장, 삭제, 되돌리기 |
| spreadTitle | 기본 조건 | 조건 없음 | 0 | 첫 조회 |
| spreadTitle | 조회 결과 없음 | 조건 없음 | 0 | 조회 뒤 빈 시트와 안내 문구 |
| spreadTitle | 1행 | 찾지 못함 | - | 셀 값 대조, 1행 편집 |
| spreadTitle | 2행 | 찾지 못함 | - | 2행 선택, 복사, 중복 검사 |
| spreadTitle | 3행 | 찾지 못함 | - | 정렬, 필터, 붙여넣기 |
| spreadTitle | 5행 이상 | 찾지 못함 | - | 스크롤, Excel 내려받기, 여러 행 선택 |
| spreadTitle | 행이 가장 많은 조건 | 찾지 못함 | - | 조회 값 대조, 합계 |
| spreadTitle | 저장 시험용 | 찾지 못함 | - | 저장, 삭제, 되돌리기 |
| titleSet | 기본 조건 | 조건 없음 | 0 | 첫 조회 |
| titleSet | 조회 결과 없음 | 조건 없음 | 0 | 조회 뒤 빈 시트와 안내 문구 |
| titleSet | 1행 | 찾지 못함 | - | 셀 값 대조, 1행 편집 |
| titleSet | 2행 | 찾지 못함 | - | 2행 선택, 복사, 중복 검사 |
| titleSet | 3행 | 찾지 못함 | - | 정렬, 필터, 붙여넣기 |
| titleSet | 5행 이상 | 찾지 못함 | - | 스크롤, Excel 내려받기, 여러 행 선택 |
| titleSet | 행이 가장 많은 조건 | 찾지 못함 | - | 조회 값 대조, 합계 |
| titleSet | 저장 시험용 | 찾지 못함 | - | 저장, 삭제, 되돌리기 |

## 조건별 행 수

| 시트 | 화면 칸 | 값 | 화면 글 | 행 수 | 소요(ms) | 후보 원천 | 비고 |
|---|---|---|---|---|---|---|---|

## 시트별 측정

| 시트 | PROC | 계정 | 잰 조건 | 미측정 | 후보 없는 인자 | 비고 |
|---|---|---|---|---|---|---|
| Cell Biz | PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST | - | 1 | 0 | divisionId, teamId, customer, scmSiteId, plantSiteId, projectCode, itemId | 기록 호출 없음, 인자 빈 값으로 잼 |
| Pack Biz | PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST | - | 1 | 0 | divisionId, teamId, customer, scmSiteId, plantSiteId, projectCode, itemId | 기록 호출 없음, 인자 빈 값으로 잼 |
| spreadTitle | PKG_SSP0046.P_SSP0046_GET_SPREAD_TITLE | - | 1 | 0 | divisionId | 기록 호출 없음, 인자 빈 값으로 잼 |
| titleSet | DMF0002_GET_TITLESET_POPUP | - | 1 | 0 | columnType, divisionId | 기록 호출 없음, 인자 빈 값으로 잼 |
