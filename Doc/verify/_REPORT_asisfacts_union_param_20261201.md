# 합집합 풀이 매개변수 번호 건수와 NOT_IN_FOXQUERY 3줄 원인

- 작성 2026-12-03 09:02:51. 개선안 20261201183139_SELF
- 근거 행: _REPORT_session_vs_detector_20261130.md 16행(S-A 요청 12), 29행(S-C 요청 19~23)
- 측정 판: Doc/asisfacts/endpoint_usage.csv 2026-11-30 10:38:56 판(26,369행), _run.log 같은 시각. 측정 2026-12-03 09:02:18~09:02:43
- 재추출은 하지 않음. members.csv 는 2026-11-30 14:40:11 판이라 endpoint_usage.csv 와 판이 다름. 두 판이 섞인 문제는 INPUT_MIXED 13 개선안(20261130210934_SELF, 대체 20261202062339_SELF) 몫이라 여기서 다루지 않음. members.csv 는 매개변수 이름 대조에만 씀

## 1. 측정 판에 두 개선안이 들어갔는지

| 개선안 | 반영 시각 | 지금 판 값 | 판정 |
|---|---|---|---|
| 20261129055511_SELF(생략 매개변수 기본값) | 11-29 06:09 | `{?default:part_service}` 0행. 반영 전 정본 983행 | 반영된 판임 |
| 20261129055512_SELF(PseudoDataClient 쿼리 ID) | 11-29 06:23 | `{p:request}` 2행 TEMPLATE, Sample.GetSampleOrder 3행 NOT_IN_FOXQUERY. 반영 전 UNRESOLVED 10행 | 반영된 판임 |

두 개선안은 생략 인자 기본값과 serviceUri 붙이기를 고친 것임. 생성 지점 인자가 매개변수일 때 번호가 다른 메서드로 이어지는 문제(아래 2절)는 두 안의 대상 줄(Link.cs:161, Link.cs:269-276)과 다름. 같은 문제가 아님

## 2. 합집합 풀이 매개변수 번호

### 문제 내용
- 출처: 43df20fa 원문 2616줄(11-29 T730 보고). '합집합 풀이에서 생성 지점 인자가 그쪽 메서드의 매개변수이면, 그 번호가 다른 메서드의 매개변수로 잘못 이어짐. 실데이터 건수는 미측정'
- T730 이 막은 범위: private 필드, 생성자 1개, 대입 1건인 필드. Semantic.cs:536 에서 매개변수가 남은 값을 `InstUnknown` 으로 바꿈
- 남은 범위: 생성자 2개 이상, 대입 2건 이상, private 아닌 필드(README.md:55 '종전 합집합')

### 지금 판 건수

| 항목 | 건수 | 상태별 |
|---|---|---|
| 후보식에 `{p:이름}` 이 있는 행 | 254 | TEMPLATE 115, BIZ_MATCH 127, BIZ_NOT_FOUND 12 |
| 그 가운데 `{p:이름}` 이 그 행 메서드의 매개변수가 아닌 행 | 0 | 없음 |
| 인스턴스 자리표시자 `{p:this:…}` 행 | 2 | TEMPLATE 2(DataSql.cs:161, :168) |
| `{?this.…}` 행 | 4 | MATCH_PATTERN 4(SCP0104 5157, SCP0106 3037, 3078, 3277) |
| _run.log `semantic instance fields` | 53(형식 23) | 수신 인스턴스 호출 208, 수신 모름 2 |

- 0행 대조 방법: endpoint_usage.csv 의 (file, class, member) 로 members.csv params 를 찾아 `{p:이름}` 이름이 매개변수 목록에 있는지 봄. `this:` 로 시작하는 이름은 뺌
- 번호가 다른 메서드로 이어져 그 메서드 호출 지점의 리터럴 값으로 풀린 행은 후보식에 자리표시자가 남지 않음. 이 경우는 endpoint_usage.csv 만으로 가려낼 수 없음. 건수 미측정
- 남은 범위에서 잘못 풀린 행 수를 재려면 Semantic.cs:536 의 `Val.HasParam` 분기를 종전 합집합 경로에도 넣은 추출 결과와 지금 판을 (file, line, kind, status, key) 로 대조해야 함. 재추출이 필요해 이번 범위 밖임

### 판정
- 자리표시자가 다른 메서드에 남는 꼴: 지금 판 0행
- 리터럴로 잘못 풀린 꼴: 미측정. 문제는 코드에 남아 있음(README.md:55 조건 밖 필드)

## 3. NOT_IN_FOXQUERY 3줄

| 화면 | 원문 줄 | QueryId | 지금 판 상태 | endpoint_usage.csv 줄 |
|---|---|---|---|---|
| SCP0109 | SCP0109_CAPA_Version.cs:587 SetQueryInfoGet | SCP.SCP0104_GET_CAPA_VERSION | NOT_IN_FOXQUERY, active 1, commented 0 | 11846 |
| SCP0109 | SCP0109_CAPA_Version.cs:612 SetQueryInfoSave | SCP.SCP0109_SAVE_CAPA_VERSION | NOT_IN_FOXQUERY, active 1, commented 0 | 11847 |
| SCP0106 | SCP0106_CAPA_Loss_Plan.cs:3172 SetQueryInfoSaveLine | SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE | NOT_IN_FOXQUERY, commented 1 | 11843 |

- 출처: 28b90713 원문 8648줄(11-30 09:07 판 .QueryId 대입 43줄 중 3줄, '원인은 미확인')
- 원인: GSCM 폴더 전체에서 세 QueryId 문자열은 위 두 .cs 파일에만 있음(Grep 2파일). 04.WSL/FoxQuery 의 SCP.foxml 과 foxquery_endpoints.csv(3,695행)에 같은 id 정의 없음. 비슷한 이름 SCP.SCP0104_GET_CAPA_LINE_*, SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_ASSEMBLY, _ELTR 는 있음
- SCP0106 3172줄 정의 없는 이름은 3277줄 `SCP.SCP0106_SAVE_CAPA_LOSS_PLAN_LINE_{?this._division_type_name}` 로 바뀐 앞 코드임. 주석 처리돼 commented 1 로 나옴
- 판정: 추출기 결함 아님. AS-IS 소스가 FoxQuery 에 없는 id 를 부름. NOT_IN_FOXQUERY 상태가 맞음. 합집합 풀이 문제와 관계없음
- SCP0109 두 줄이 AS-IS 실행 때 어느 SP 로 가는지는 미확인. FoxQuery 정의가 없으므로 실행하면 정의 없음 오류가 나는지 AS-IS 실측으로 확인할 것

## 4. 남은 것

| 항목 | 상태 | 확인 방법 |
|---|---|---|
| 합집합 풀이에서 리터럴로 잘못 풀린 행 수 | 미측정 | 2절 끝 대조. 재추출 필요 |
| SCP0109 587, 612 줄 AS-IS 실행 결과 | 미확인 | SCP0109 조회, 저장을 AS-IS 런처로 실행해 오류 문구 확인 |
