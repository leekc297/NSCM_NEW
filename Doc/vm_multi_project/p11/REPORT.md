# VM 멀티 프로젝트 P11 REPORT

- BATCH JOB B20261202_110738xxxxxxxxxx, 항목 41개, 범위 확정 2026-12-05 16:11:24
- 작성 2026-12-05 20:09, 개선안 20261205162014_SELF(항목 38)
- 요청: VM 멀티 프로젝트 P11 신규 프로젝트(설계 문서)
- 완료 조건(플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 505줄): 시험 프로젝트 1개(화면 3개, 원천 문서 표본)로 요구 원장 → 개발 → CheckList 까지 진행. 대상 아님 행이 미검증으로 세지지 않음. NSCM 게이트 1~6 통과. 게이트 7 은 '사용자 확인 대기'로 적고 GATE_PASS 판정에서 뺌(플랜 531줄)

## 판정

- p11/GATE_PASS 작성 2026-12-05 20:45(개선안 20261205203453_SELF). 근거는 아래 GATE 판정 절
- 시험 흐름 3화면 6단계 산출 빠짐 0, 실패 단계 0. 개발, CheckList 문서 단계는 도구 결함 3종을 우회해 다시 실행함(보강 실행 12건)
- 대상 아님 행 중 미검증으로 센 행 0. 대상 아님 행은 3화면 합 3행뿐이고 AS-IS 실측, 차등 검증 대상 아님 행은 원장에 0건이라 그 경로는 확인하지 못함
- 게이트 1, 2, 4, 5 결과 파일 pass true
- 게이트 3 결과 파일 pass false. 종료 코드 1, 1, 1, 원인 rulesDir 1키(P6, P7 게이트 3 과 같은 차이), P11 원인 차이 0
- 게이트 6 결과 파일 pass true(20:38:58 다시 잼). P11 원인 3건은 의도한 자산 수정 1, 의도한 신규 자산 2, 미분류 0
- 결과 폴더 밖 변경 차이 0(백업 3건 제외), Git 동작 차이 0
- 게이트 7 은 사용자 확인 대기

## GATE 판정

- 판정 2026-12-05 20:45, GATE_PASS 작성. (다) 결과 결함 0건
- 실행 전 확인 20:43:17: 프로세스 432개 중 CheckList, 검증 실행 0건(%TEMP%\p11_gatepass\precheck.json)

| 조건 | 값 | 시각 | 출처 | 판정 |
|---|---|---|---|---|
| 완료 조건 1 시험 원천 문서 표본 | Markdown 3개, Excel 1권, 표본 표시 있음 | 17:06 | sample_src/ | 통과 |
| 완료 조건 2 원천 문서 교차검증 | 원장 68행 대 68행, diff_count 0 | 17:28:13 | spec_crosscheck.json | 통과 |
| 완료 조건 3 TO-BE 구성 확정 | TO-BE RULE 17개, 덮어쓴 파일 0 | 17:34:29 | tobe_confirm.json | 통과 |
| 완료 조건 4 요구 원장 → 개발 → CheckList | 산출 빠짐 0, 실패 단계 0, NSCM 쓰기 0, 보강 실행 12건 | 19:42:48~19:42:55 | flow_test.json summary | 보강 실행 통과 |
| 완료 조건 5 대상 아님 행 미검증 제외 | 대상 아님 3행 중 미검증 0 | 19:42:55 | flow_test.json naCountedAsUnverified | 통과(AS-IS 태그 행 경로 미확인) |
| 완료 조건 6 도구별 대상 아님 | 88개 중 대상 아님 26, 정상 종료 45, 오류 종료 17, NSCM 쓰기 0 | 19:32:01~19:32:12 | na_tools.json summary | 오류 종료 17건 후속 개선안 |
| 게이트 1 | 파일 240/240, PASS 5985, FAIL 0 | 19:54:11~19:55:37 | gate1_run_all.txt | 통과 |
| 게이트 2 | 종료 코드 0, 0, 검사 10종 0건 | 19:55:37~19:56:43 | gate2_selfcheck.txt | 통과 |
| 게이트 3 | rulesDir 1키, P11 원인 차이 0 | 19:56:43 | gate3_paths.json | (가) 무관 변경 |
| 게이트 4 | pass true, DMF0042 지금 폴더 다름 2개 | 19:56:43~19:57:33 | gate4_factpack.json | 통과, 2개는 (가) |
| 게이트 5 | pass true | 19:57:33~19:57:51 | gate5_ledger.json | 통과 |
| 게이트 6 | pass true, P11 원인 미분류 0, 해석기와 디스크 불일치 0 | 20:38:58 | gate6_assets.json verdict | 통과 |
| 결과 폴더 밖 변경 | changed_files 합 107건 = git p11 밖 86건 + p11 폴더 21건, 백업 3건 제외 차이 0 | 20:43:45 | %TEMP%\p11_outside\p11_outside_gp.json | 통과 |
| Git 동작 차이 | .git/config 값, project.json git sha256 git_same.md 와 같음, 커밋, push, fetch 0 | 20:43:45 | p11_outside_gp.json git | 통과 |
| 게이트 7 | 미측정 | 없음 | 없음 | 사용자 확인 대기, 판정에서 뺌 |

- 측정 일자는 전부 2026-12-05
- 결과 폴더 밖 변경은 대상 개선안에 항목 37, 38, 게이트 6 분류(20261205162013_SELF, 162014_SELF, 200008_SELF)를 더해 42개로 다시 잼. p11 폴더 git 24건 중 3건은 VMO 반영 전 백업 .bak_20261205_self2037, self2041
- 반영 세션 명령 중 git config 2건은 20261205162013_SELF 의 --get-regexp 읽기

### 게이트 6 P11 원인 3건 분류

| 파일 | 차이 | 분류 | 근거 |
|---|---|---|---|
| tools/Harness/rules/vmo_work_areas.csv | 해시 | 의도한 자산 수정 | 20261205162004_SELF 반영 19:13:34~19:17:32 안에 수정 19:16:43, applied, verified true. 해석기 sha256 = 디스크 sha256 |
| tools/Harness/rules/spec_scan_ignore.csv | 이름(새 파일) | 의도한 신규 자산 | 20261205162005_SELF 반영 19:29:11~19:34:04 안에 수정 19:32:34 |
| tools/Harness/prompts/vmo_work_spec.md | 이름(새 파일) | 의도한 신규 자산 | 같은 안, 수정 19:33:30 |

- 영역 표 대조 20:42:57: P11 반영 전 사본 vmo_work_areas.csv.bak_20261205_self1912 29행과 지금 32행 비교. 앞 29행은 kinds 열 밖 값 차이 0이고 kinds 가 conversion 4행, 빈칸 25행이라 NSCM(전환)에서 켜지는 행 29행이 반영 전과 같음. 늘어난 SPECGAP, SPECOPEN, SPECNOSRC 3행은 kinds = greenfield
- 빈칸 kinds 는 모든 종류에서 켬(tools/VibeManager/orch-sessionwork.js 49줄 kindOk)

### 실패 항목 나눔

| 나눔 | 항목 |
|---|---|
| (가) 무관 변경 | 게이트 3 rulesDir(개선안 20261202120659_SELF), 게이트 4 DMF0042 edit_expect.csv, lock_rules.csv(수정 2026-12-04 00:24:44), 게이트 6 P11 밖 이름 차이 3건과 해시 차이 10건, NSCM .git/config gk- 2줄 |
| (나) 검사 부산물 | _engine_selfcheck.json, Doc/_doc_style 3개, plan_state.json, Doc/gen 4화면 점검 결과 12개, _doc_proof 3개, AI 사용량 기록 2개, CHANGELOG.md, WORKLOG.md, tools/Harness/README.md, gate_baseline.tsv, p11 폴더 백업 3개 |
| (다) 결과 결함 | 0건 |

- 전에 쓴 세션 미확인이던 2건 확인: tools/Harness/README.md 는 inventory_check.py --write-registry 가 19:35 에 다시 만든 도구 목록(생성 시각 줄 값 19:35). gate_baseline.tsv 는 머리 줄 시각만 16:13:21 로 바뀌고 행 2192 같음
- 보강 실행 12건과 오류 종료 17건은 BATCH B20261202_110738xxxxxxxxxxg1 사람 결정 권장안으로 판정함. 도구 결함 6종은 후속 개선안 6건(4절)으로 넘김. 회신 미확인. 결함으로 판정하면 GATE_PASS 를 지우고 6건 반영 뒤 flow_test.py, na_tools.py 를 다시 실행해 판정함

## 1. 선행 조건

- Doc/vm_multi_project/p6/GATE_PASS 있음(16:11 확인). 선행 단계는 사용자 지시 2026-12-05 16:01:51 로 p8 → p6

## 2. 구현 항목

| 순서 | 개선안 | 내용 | 상태 |
|---|---|---|---|
| 1 | 161937 | 결정 목록 K1~K4 | 반영 |
| 2~4 | 161938, 161939, 161940 | 요구 원장 계약 specpack_v1.json, Fact Pack 열 대응표, 팩 계약 specLedger, 팩 폴더 tools/packs/spec/doc-spec | 반영 |
| 5 | 161947 | 맥락 해석기 paths.spec, expectDir, stageApplies, tobeStack, tobeRules(JS, Python) | 반영 |
| 6~9 | 161941, 161943, 161944, 161945 | 시험 원천 문서, 원천 문서 읽기, 요구 원장 생성기 spec_build.py, 교차검증 | 반영 |
| 10~13 | 162006, 162007, 162008, 162009 | 요구 원장 화면 패턴 수 → 필요 기능, 마법사 연결, 마법사 9번 점검, 시험 프로젝트 생성과 TO-BE 구성 확정 | 반영 |
| 14 | 161946 | 요구 원장 → Fact Pack 투영 spec_project.py | 반영 |
| 15~20 | 161948~161953 | ledger.py, mapping_trace.py, judge.py, coverage.py, gen_expect.py, make_verify_docs.py, 미검증 집계 3개 도구의 기대값 원천 전환 | 반영 |
| 21~24 | 161954~161957 | AS-IS 의존 코드 요구 원장 판(실측, 저장 대조, 사실 추출, 시험 생성, VMO 발굴, E2E lib 34개, gen-e2e.js) | 반영 |
| 25 | 162010 | gen.js 가 요구 원장 투영과 tobe_stack.json 을 읽음 | 반영 |
| 26 | 161958 | 문서 요구 원장 판 105행 적용(합치기 도구 greenfield 판 선택) | 반영 |
| 27~31 | 161959, 162003, 162000, 162001, 162002 | quick.json, steps.json requiresAsis, 신규 프로젝트 단계 제목, VMU AS-IS 메뉴 숨김, 업무 작업 화면 해당없음 표시, 단계 번호 시험 | 반영 |
| 32, 33 | 162004, 162005 | VMO 영역 표 프로젝트 종류 열, 요구 원장 영역 탐지기와 진단 지시 | 반영 |
| 34, 39 | 161957_SELF_2, 192500 | 도구별 대상 아님 시험(39번이 대신함) | 반영 |
| 35 | 162011 | 시험 흐름 전체 | 반영 |
| 36, 40, 41 | 162012, 195136, 195310 | 게이트 1~6 측정(41번 결과를 씀) | 반영 |
| 37 | 162013 | 결과 폴더 밖 변경, Git 동작 차이 | 반영 |
| 38 | 162014 | 이 보고서와 문장 규칙 검사 | 이번 반영 |

- 개선안 번호는 20261205 뒤 6자리, 끝 _SELF 생략
- 이미 반영 9건은 BATCH 목록 12~20줄

## 3. 완료 조건

| 조건 | 값 | 측정 시각 | 출처 파일 | 판정 |
|---|---|---|---|---|
| 시험 원천 문서 표본 | Markdown 3개(TST0001 제품 재고 조회, TST0002 구매 요청 등록, TST0003 주간 생산 계획 편집), Excel 1권 TST_화면설계_시험표본.xlsx. Markdown 마다 '시험 표본' 표시 2줄 | 17:06 작성 | sample_src/ | 표본 표시 있음 |
| 원천 문서 교차검증 | Excel 원천과 Markdown 원천 각 화면 3개, 원장 68행 대 68행, 차이 0. 열로 표현 못 한 문장 Excel 152, Markdown 146(차이 수에 넣지 않음) | 17:28:13 | spec_crosscheck.json diff_count | 통과 |
| TO-BE 구성 확정 | 시험 프로젝트 %TEMP%\vm_p11_project(P11TEST, greenfield), 권장안 NSCM+ag-grid-enterprise 자동 확정, TO-BE RULE 17개, 덮어쓴 파일 0 | 17:34:29 | tobe_confirm.json confirm, overwrite | 통과 |
| 요구 원장 → 개발 → CheckList | 3화면 6단계(원천 문서, 요구 원장, 개발, 원장, 판정, CheckList 문서) 산출 빠짐 0, 실패 단계 0, NSCM 쓰기 0. 원장 행 114, 118, 117. 보강 실행 12건(4절) | 19:42:48~19:42:55 | flow_test.json summary | 통과(보강 실행 12건) |
| 대상 아님 행 미검증 제외 | 대상 아님 3행(화면마다 'STATIC search_cond.csv 행 0' 1행), 미검증 시트에 들어간 대상 아님 행 0 | 19:42:55 | flow_test.json naCountedAsUnverified | 통과(AS-IS 태그 행 경로 미확인) |
| 도구별 대상 아님 | AS-IS 파일 없는 시험 프로젝트에서 82개 도구 + 항목 11~16 도구 6개 실행. 대상 아님 26, 정상 종료 45, 오류 종료 17, NSCM 쓰기 0 | 19:32:01~19:32:12 | na_tools.json summary | 오류 종료 17건 개선안 대기(4절) |
| NSCM 게이트 1~6 | 4절 게이트 표 | 19:54:11~19:57:51, 게이트 6 20:38:58 | gate1~gate6 파일 | 통과(게이트 3 파일 pass false 는 (가) 무관 변경) |

- 측정 일자는 전부 2026-12-05
- 시험 프로젝트 원장 판정 분포: PASS 3, FAIL 0, 대상 아님 3, 미검증 343. 미검증 343행 중 E2E 행 286행은 결정 K2(앱을 띄우지 않아 E2E 미검증)로 남긴 행

### 시험용 자동 확정 표시

- 시험에서만 spec_project.py --test-confirm 으로 확정 전 행을 투영하고 화면 폴더마다 _TEST_CONFIRM 파일을 남김(결정 K4)
- 투영 원천 행: rules.csv 초안 8 → 8, validations.csv 미해결 10 → 0, data.csv 미해결 34 → 0(flow_test.json common_runs)
- 요구 원장 생성 결과 미해결 44건, 사람 확정 행 0건. 실프로젝트에서는 사람 확정 전 행을 미확정으로 둠

## 4. 시험에서 찾은 도구 결함

| 단계 | 도구 위치 | 원인 | 이번 시험 처리 | 개선안 |
|---|---|---|---|---|
| 개발 | tools/Harness/gen.js:29 | 확정 그리드 ag-grid-enterprise 틀 없음(templates.js 는 wijmo-flexgrid 만) | 사본 tobe_stack.json grid 를 wijmo-flexgrid 로 바꿔 생성 뒤 되돌림. 3화면 | 20261205194526_SELF |
| 개발 | tools/Harness/gen.js:234 | 프로젝트 harness.json 에 genOutDir, feRoot, tobeOutDir, analysisRoot 없으면 TypeError | 빠진 키를 채운 사본 설정으로 실행. 3화면 | 20261205194528_SELF |
| 판정 | tools/Harness/verify/judge.py | doc_archive 를 프로젝트 루트에서 찾아 사용자판정 반입 건너뜀(경고, 종료 코드 0) | 없음. 3화면 | 20261205194530_SELF |
| CheckList 문서 | tools/Harness/verify/make_verify_docs.py | doc_archive 를 프로젝트 루트에서 찾아 ModuleNotFoundError | PYTHONPATH 지정 뒤 다시 실행. 3화면 | 20261205181803_SELF |
| 도구별 대상 아님 | tools/E2E/lib/*.selftest.js 14개 | FE node_modules 없는 프로젝트에서 typescript require 실패 | 기록만 | 20261205185346_SELF |
| 도구별 대상 아님 | backlog_types.py:87, doc_proof.py:27, run_docs_batch.py:25 | 집계 원천 파일 없으면 FileNotFoundError | 기록만 | 20261205192502_SELF |

- 개선안 6건은 BATCH 추가 항목(마무리 뒤 일괄)에 있음. 상태 미반영(.vibe/orch/open_proposals.md 485~496줄)

## 5. 게이트 표

| 게이트 | 값 | 측정 시각 | 출처 파일 | 판정 |
|---|---|---|---|---|
| 1 VM 시험 run_all.js | 파일 240/240, PASS 5985, FAIL 0, 종료 코드 0, 86.2초. P6 대비 차이 0 | 19:54:11~19:55:37 | gate1_run_all.txt 1~8줄 | 통과 |
| 2 inventory_check.py, engine_selfcheck.py | 종료 코드 0, 0. 검사 10종 0건(신규 0), selftest JS 49개, PY 101개(DB 필요 4개 미실행), 65.4초 | 19:55:37~19:56:43 | gate2_selfcheck.txt 1~5줄 | 통과 |
| 3 paths() 전후 비교 | 3경우 키 33, 종전 계산 대비 차이 0, 기준 대비 rulesDir 1키로 종료 코드 1, 1, 1. P11 원인 차이 0, P6 대비 차이 0 | 19:56:43 | gate3_paths.json diff_keys, p11_cause_diff | P11 원인 차이 0(파일 pass false) |
| 4 Fact Pack 재생성 해시(SCP0005, DMF0042, SSP0014) | 재생성 종료 코드 0, 생성 77개 기준과 같음, 다름 0, 기준에 없는 생성 0, 지금 폴더 다름 2(P11 밖). AsisFacts.exe sha256 P6 와 같음 | 19:56:43~19:57:33 | gate4_factpack.json pass | 통과 |
| 5 원장 재생성 행 비교(같은 3화면) | 1357, 2685, 1068행, 2회 행 차이 0, P6 행 수와 차이 0, verify_ledger.csv sha256 전후 같음 | 19:57:33~19:57:51 | gate5_ledger.json pass | 통과 |
| 6 룰, hook, 프롬프트 목록 이름과 해시 | 비교 280, 이름 차이 5, 해시 차이 11, 해석기와 디스크 불일치 0. P11 원인 3건(이름 2, 해시 1), P6 결과에 없던 차이 2건 | 19:57:51, 분류 뒤 다시 잼 20:38:58 | gate6_assets.json verdict | 통과(P11 원인 3건 분류, 미분류 0) |
| 결과 폴더 밖 변경 | 개선안 changed_files 합 103건 = git 기준 P11 변경 103건(p11 밖 86, p11 폴더 17), 차이 0 | 20:01:38, 다시 잼 20:03:43 | changed_outside.md 판정 절 | 통과 |
| Git 동작 차이 | git 설정 값 차이 0, project.json git 항목 sha256 d698f1c6 P7 와 같음, 시작 뒤 커밋, push, fetch 0 | 20:01:38 | git_same.md | 통과 |
| 7 NSCM 화면 1개 CheckList 판정 건수 전후 | 미측정 | 없음 | 없음 | 사용자 확인 대기 |

- 측정 일자는 전부 2026-12-05
- 게이트 1~6 은 항목 41(20261205195310_SELF)이 구현 항목 반영 뒤에 잼. 실행 전 확인 19:54:11, 프로세스 433개 중 CheckList, 검증 실행 0건

### 게이트 3, 4, 6 차이 원인

- 게이트 3 rulesDir 1키는 개선안 20261202120659_SELF(package.json rulesDir 기본값) 원인. P5, P6, P7 게이트 3 에 같은 차이. extDir, claude 2키는 환경 차이로 판정에서 뺌
- 게이트 4 지금 폴더 다름 2개: DMF0042 edit_expect.csv, lock_rules.csv 수정 2026-12-04 00:24:44(P11 시작 전), P6 게이트 4 에 같은 차이
- 게이트 6 P11 원인 3건: tools/Harness/rules/spec_scan_ignore.csv(새 파일, 19:32:34), tools/Harness/prompts/vmo_work_spec.md(새 파일, 19:33:30), tools/Harness/rules/vmo_work_areas.csv(해시 차이, 19:16:43). 세 파일은 항목 32, 33 의 요구 원장 영역 추가 대상. 개선안 20261205200008_SELF 가 의도한 자산 수정 1, 의도한 신규 자산 2로 나눔(GATE 판정 절)
- 게이트 6 나머지 이름 차이 3건(fe_gate_scan_ignore.csv, open_text_rules.json, vmo_work_fegate.md), 해시 차이 10건은 P6 게이트 6 결과에 있던 차이

## 6. 결정 목록

- Doc/verify/_TWO_SCREENS_DECISIONS.md 562~569줄 K1~K4(기대값 원천 = 요구 원장 투영 Doc/spec/screens/<ID>, 시험 프로젝트 CheckList 는 원장, 판정, 문서까지이고 E2E 행 미검증, AS-IS 의존 코드 82개 파일은 stageApplies 한 곳에서 대상 아님 반환, 시험용 자동 확정 표시). 4건 사용자 회신 미확인, 권장안으로 진행

## 7. 미해결과 사람 확정 대기

| 항목 | 내용 | 확인 방법 |
|---|---|---|
| 문서 요구 원장 판 87행 확정 | Doc/vm_multi_project/p3/spec_draft_index.csv 상태 '초안' 87행. 확정 전에는 신규 프로젝트 판정 기준으로 쓰지 않음 | 사용자 확정 회신 |
| 실행 hook 신규 프로젝트 분기 | check-asis-harness, harness-stop-gate, check-ui-gates.ps1 이 신규 프로젝트에도 대조표와 AS-IS 게이트를 요구함. 초안 Doc/vm_multi_project/p11/hook_drafts/ 는 상한을 넘어 남음(미작성) | 초안 작성 뒤 사용자 적용 여부 회신 |
| 게이트 7 | NSCM 화면 1개 CheckList 를 P11 반영 뒤 실행해 판정 건수 전후 대조 | 사용자 CheckList 실행 |
| 시험 프로젝트 E2E 범위 | E2E 행 286행 미검증(결정 K2) | 앱 기동까지 원하면 시험 프로젝트 FE, BE 실행 환경과 DB 준비 |
| 도구 결함 6종 | 4절 | 개선안 6건 반영 뒤 flow_test.py, na_tools.py 다시 실행 |
| AS-IS 태그 대상 아님 행 경로 | 시험 원장에 AS-IS 실측, 차등 검증 대상 아님 행 0건 | 그 행이 생기는 원천 표본을 넣어 flow_test.py 다시 실행 |

## 8. 걸린 시간

- 범위 확정 2026-12-05 16:11:24 → 이 보고서 20:09, 3시간 58분. GATE 판정과 GATE_PASS 작성 20:45(범위 확정부터 4시간 34분)
- 오래 걸린 단계(결과 파일 기록 기준): 게이트 1 86.2초, 게이트 2 66초(inventory_check 0.3초 + engine_selfcheck 65.4초), 게이트 4 50초(19:56:43~19:57:33), 게이트 5 18초, 도구별 대상 아님 시험 11.5초. 구현 항목별 소요는 이 결과 폴더에 기록 없음(미측정)

## 9. 남은 항목

- 게이트 7 사용자 CheckList 실행
- 사람 결정 5건(요구 원장 판 87행 확정, 실행 hook 분기, 게이트 7, 시험 프로젝트 E2E 범위, 보강 실행 12건과 오류 종료 17건 판정 처리)
- 추가 항목(마무리 뒤 일괄) 중 P11 개선안 6건(4절)
