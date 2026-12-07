# SAMWON TO-BE 사실 추출 시험 (개선안 20261204230929_SELF)

- 원본: C:/Projects/SAMWON_PartnerERP (읽기만 함, 쓰지 않음)
- 구성: react19-vite-tailwind(packages/web) / express-mssql(packages/api)
- 추출 시각: 2026-12-05 11:31:56
- 다시 만들기: `python -u Doc/vm_multi_project/p7/tobefacts/_extract.py C:/Projects/SAMWON_PartnerERP Doc/vm_multi_project/p7/tobefacts`
- 자체 검증: `python -u Doc/vm_multi_project/p7/tobefacts/_check.py C:/Projects/SAMWON_PartnerERP Doc/vm_multi_project/p7/tobefacts` → `_check_result.json`

| 파일 | 행 | 원문 grep 대조 |
|---|---|---|
| screens.csv | 244 | features/screen/*.tsx 244개 일치 |
| api_calls.csv | 627 | `api.get/post/put/delete/patch(` 627곳 일치 |
| grid_columns.csv | 2,606 | `.accessor(`, `accessorKey:` 2,606곳 일치 |
| search_fields.csv | 796 | `{ name: .., label:` 796곳 일치 |
| endpoints.csv | 232 | routes `router.get/post/put/delete/patch(` 232곳 일치 |
| sp_call_sites.csv | 217 | routes `dbExecSP(` 217곳 일치, SP 181종 |
| samples.json | 3 | 표본 화면별 import 컴포넌트, JSX 컴포넌트, 검색 필드, 그리드 컬럼, API 호출 |

## 확인한 사실

- 화면 API 호출 627곳 중 174곳은 BE 에 같은 메서드, 같은 경로의 라우트가 없음. 예: PR_MASTER_060 POST/PUT/DELETE `/api/pr/model-bom`, `/api/pr/machine` POST/PUT/DELETE. 경로별 건수는 api_calls.csv endpoint 열 '(대응 엔드포인트 없음)'. 매칭기 누락 후보(같은 메서드, 같은 경로 길이) 0건.
- 화면에서 부르는 SP 164종은 routes 의 dbExecSP SP 181종 안에 있음. 밖에 있는 SP 0종.
- 표본 PR_MASTER_060: 그리드 2개(masterColumns 6컬럼, detailColumns 5컬럼), 검색 필드 1개(keyword), API 5곳. 조회 2곳만 엔드포인트가 있음(SP_WEB_PR_WORK_LIST, SP_WEB_PR_MODEL_BOM_LIST).
- 표본 CM_MASTER_115, PR_MASTER_270: 대응 tsx 없음. packages 전체(node_modules 제외)에서 `master_115`, `master_270` 검색 0건.
- features/screen 밖 features 하위 tsx 134개(CodeListPage 등)는 이번 추출 대상에서 뺌. 목록은 `_summary.json` other_feature_tsx_not_extracted.
