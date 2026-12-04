# P3 계층 파일 형식(manifest)

- 작성 2026-12-02 20:50, 개선안 20261202204452_SELF
- 근거: 플랜 `Doc/VM_MULTI_PROJECT_PLAN_20261202.md` 438줄(NSCM 에서 합친 결과 = 원문, 글자 비교), 분류표 `Doc/vm_multi_project/p0/asset_class.csv` 1,441행 564개 파일
- 섞인 파일 = 한 파일 안 행의 분류가 2가지 이상인 파일. 2026-12-02 20:45 python 집계 8개

## 1. 계층

| 순서 | 계층 | 들어가는 것 |
|---:|---|---|
| 1 | BASE | 언어, 프로젝트와 무관한 파일과 행. 원문 글자 그대로 |
| 2 | BASE-TPL | 자리표시를 둔 기준 파일과 행. NSCM 값은 값 파일에 둠 |
| 3 | PACK | 기술 팩 행. 원문 글자 그대로, pack 이름 기재 |
| 4 | PROJECT | NSCM 고유 행, 분류 확인 전 행, 분류표에 없는 행. 원문 글자 그대로 |

- 합칠 때 계층을 순서 1 → 4 로 읽음
- P3 에서는 같은 행 키가 두 계층에 있으면 합치기 오류로 멈춤. 뒤 계층이 앞 계층을 덮어쓰는 규칙은 P5 이후 결정
- 분류 확인 전 행(질문 목록 대상)은 확인될 때까지 PROJECT 계층에 원문으로 둠

## 2. 파일 방식 3가지

| 방식 | 값 | 쓰는 곳 | 계층 파일 |
|---|---|---|---|
| 통째 | whole | 파일 전체가 한 분류인 파일. 코드 파일 중 행 분리를 P4·P5 로 넘긴 파일 | 원문 사본 1개 |
| 행 | rows | 행 키가 있는 CSV, JSON 배열에서 행마다 분류가 다른 파일 | 틀 1개 + 계층별 행 묶음 |
| 자리표시 | text | BASE-TPL 문서(룰 hook, 하네스 규칙, 프롬프트, VM 규칙 문서) | 기준 파일 1개 + 값 파일 |

### 2.1 통째(whole)
- 계층 파일 = 원문 바이트 사본. 합치기 = 그대로 복사
- 코드 파일(.js .py .ps1)은 P3 에서 행을 나누지 않음. 행 분류는 manifest 의 rows_info 에만 적고 원문은 layer 1곳에 통째로 둠

### 2.2 행(rows)
- 원문을 틀(frame)과 행(row) 구간으로 자름. 행 구간 = 원문 글자 범위 그대로. 다시 직렬화(json.dumps, csv.writer)하지 않음
- 다시 직렬화하지 않는 근거: 2026-12-02 20:49 측정에서 steps.json 은 json.dumps(indent 2, ensure_ascii False) 결과가 원문과 다름. user_rules.json, user_checks.json, quick.json 은 같음(끝 줄바꿈 없음 조건)
- 틀 = 행 구간을 뺀 나머지 글자(CSV 머리 줄, JSON 바깥 괄호, about 문구, 행 사이 구분자). 틀은 manifest 의 frame_layer 계층에 둠. P3 기본값 PROJECT
- 행 사이 구분자(JSON 의 `,` 와 줄바꿈, 들여쓰기)는 틀에 둠. 배열 하나 안 구분자가 2가지 이상이면 그 파일은 rows 를 쓰지 않고 whole 로 둠
- 행 묶음 파일 = 계층마다 1개. 행마다 key, ord, text 3칸
- 행 묶음 파일 모양 = JSON 배열 `[{key, ord, text}]` 또는 `{"rows": [{key, ord, text}]}`. 다른 모양은 합치기 오류로 멈춤(vibe-merge.js collectRows)
- 틀 저장 모양 = `{"parts": [앞, 사이1, ..., 뒤]}`(행 n개면 parts n+1개) 또는 구분자 1가지일 때 `{"head", "sep", "tail"}` 3칸. 다른 모양은 합치기 오류로 멈춤

### 2.3 자리표시(text)
- 기준 파일 = 원문의 NSCM 값 자리를 `{{이름}}` 으로 바꾼 파일. 값 파일 = 이름과 NSCM 값 목록(위치는 사람 결정 대기, 권장안 `Doc/vm_multi_project/p3/nscm_values.json`)
- 이름 형식 = 영문자로 시작하고 영문자, 숫자, `_`, `.` 만 씀. 예 `{{feRoot}}`, `{{screenIdRule}}`, `{{gridComponent}}`
- 합치기 = 기준 파일을 왼쪽부터 1번 훑어 `{{이름}}` 을 값으로 바꿈. 바꿔 넣은 값은 다시 훑지 않음
- 값 파일에 없는 이름이 나오면 합치기 오류로 멈춤. 빈 문자열로 바꾸지 않음
- rows 방식 파일의 BASE-TPL 행도 행 text 안에 같은 자리표시 규칙을 씀

## 3. 행 순서 번호(ord)
- ord = 원문에서 그 행의 순서 × 10. 첫 행 10, 둘째 행 20
- 합칠 때 계층과 무관하게 ord 오름차순으로 행을 놓음
- 10 간격은 프로젝트가 행을 사이에 넣을 자리. P3 에서는 새 행을 넣지 않음
- 같은 ord 가 두 번 나오면 합치기 오류
- 행 키(key) = 원문 고유 값. tobe_rule_registry.csv 는 rule_id, user_rules.json, user_checks.json, steps.json 은 id, quick.json 은 위치 경로 `groups[i].items[j]`(분류표 item_id Q001~ 은 P0 가 붙인 번호라 원문에 없음)

## 4. 글자 형식

| 항목 | manifest 칸 | 값 | 규칙 |
|---|---|---|---|
| 줄바꿈 | eol | CRLF, LF | 원문 측정값을 적음. 계층 파일과 합친 결과를 이 값으로 씀 |
| BOM | bom | true, false | UTF-8 BOM. 합친 결과 맨 앞에만 붙임. 계층 파일과 행 text 에는 넣지 않음 |
| 끝 줄바꿈 | final_newline | true, false | 합친 결과 마지막 글자가 줄바꿈인지. 틀이 아닌 이 값으로 정함 |
| 인코딩 | encoding | utf-8 | 다른 인코딩 파일은 whole 로 둠 |

- 줄바꿈이 섞인 파일(CRLF 와 LF 가 같이 있음)은 rows, text 를 쓰지 않고 whole 로 둠
- 쓰기는 바이트 단위로 함. Python 텍스트 모드 쓰기와 Git-bash `sed -i` 는 줄바꿈을 바꾸므로 쓰지 않음

## 5. 원문 `{{` 이스케이프
- 원문에 있는 글자 `{{` 는 기준 파일에서 `{{lb}}` 로 바꿔 적음. 합칠 때 `{{lb}}` 는 `{{` 가 됨
- `}}` 는 바꾸지 않음. 원문 `{{x}}` 는 기준 파일에 `{{lb}}x}}` 로 적힘
- 이름 `lb` 는 예약어임. 값 파일에 `lb` 를 두면 합치기 오류
- whole 방식 파일은 훑지 않으므로 이스케이프하지 않음
- 섞인 파일 8개의 원문 `{{` 개수 0개(2026-12-02 20:47 측정)

## 6. manifest.json 칸
- 위치 `Doc/vm_multi_project/p3/manifest.json`(사람 결정 '분류표와 기준 파일 위치' 권장안 기준)
- 파일마다 1항목

| 칸 | 뜻 |
|---|---|
| file | 저장소 기준 원문 경로 |
| mode | whole, rows, text |
| layer | whole, text 의 계층 |
| frame_layer | rows 의 틀 계층 |
| layers | rows 의 계층별 행 묶음 파일 경로 |
| key | rows 의 행 키 칸 또는 경로 규칙 |
| rows_info | whole 로 둔 코드 파일의 행 분류(행 키, 분류) |
| eol, bom, final_newline, encoding | 4절 값 |
| sha256 | 원문 해시. 합친 결과 해시와 비교 |
| bytes | 원문 바이트 수 |

## 7. 섞인 파일 8개 방식

2026-12-02 20:45~20:49 측정(분류표 행 수, 바이트, 줄바꿈 수, BOM, 끝 줄바꿈)

| 파일 | 분류별 행 수 | 방식 | 줄바꿈 | BOM | 끝 줄바꿈 |
|---|---|---|---|---|---|
| tools/Harness/rules/tobe_rule_registry.csv | BASE 33, BASE-TPL 59, PACK 26, PROJECT 240 | rows, 키 rule_id | CRLF 358줄 | 있음 | 있음 |
| tools/VibeManager/user_rules.json | BASE 287, BASE-TPL 25, PACK 24, PROJECT 4 | rows, 키 items[].id | LF 4,631줄 | 없음 | 없음 |
| tools/VibeManager/user_checks.json | BASE 34, BASE-TPL 6 | rows, 키 items[].id | LF 549줄 | 없음 | 없음 |
| tools/VibeManager/quick.json | BASE 30, BASE-TPL 25, PACK 17, PROJECT 28 | rows, 키 groups[i].items[j] | CRLF 3,021줄 | 없음 | 없음 |
| tools/VibeManager/steps.json | BASE 5, BASE-TPL 5 | rows, 키 steps[].id | CRLF 3,353줄 | 없음 | 있음 |
| tools/E2E/gen-e2e.js | BASE 1, PROJECT 3 | whole, PROJECT 계층 | CRLF 560줄 | 없음 | 있음 |
| tools/VibeManager/orch-selfcheck.js | BASE 14, BASE-TPL 2 | whole, PROJECT 계층, BASE-TPL 2행은 rows_info 에만 적음 | CRLF 1,333줄 | 없음 | 있음 |
| tools/VibeManager/orch-watch.js | BASE 14, BASE-TPL 2, PACK 1 | whole, PROJECT 계층, BASE-TPL 2행과 PACK 1행은 rows_info 에만 적음 | LF 680줄 | 없음 | 있음 |

- 코드 파일 3개를 whole 로 둔 근거: 사람 결정 '코드 파일 자리표시 시점' 권장안(코드 BASE-TPL 은 P4·P5). 다른 안을 고르면 이 3개는 rows 로 바꿈
- 행 수 차이: user_rules.json 원문 items 367개, 분류표 340행(차이 27). user_checks.json 원문 items 46개, 분류표 40행(차이 6). 분류표에 없는 원문 행은 PROJECT 계층에 원문으로 둠. 빠진 행 키 대조는 미확인
- tobe_rule_registry.csv 분류표 358행, 부분표 2 집계 357행. PROJECT 240행으로 부분표 2 의 239행보다 1행 많음. 늘어난 1행은 part 3 HR045 파일 단위 행(p0/asset_class.csv 560줄). 행 분류는 part 2 357행(PROJECT 239)만 씀

## 8. 합치기 검사
- 파일마다 합친 결과 바이트 = 원문 바이트(sha256 비교). 1개라도 다르면 실패
- 오류로 멈추는 조건: 같은 행 키 두 계층, 같은 ord, 값 파일에 없는 이름, 예약어 `lb` 값 파일 등록, 구분자 2가지 이상인 배열을 rows 로 지정
