# NSCM 고정 값 전수 표

- 범위: tools/VibeManager 아래 .js(test 폴더, node_modules, .bak 제외)와 quick.json, steps.json
- 제외: 주석 줄(//, /*, * 로 시작하는 줄)
- 생성: 2026-12-17, 개선안 20261217230650_SELF. 2026-12-02 p0/nscm_constants.csv(3369행, 문서 포함)와 달리 VM 코드 실행 줄만 담음
- 판정: 해석기로 바꿀 곳 = 프로젝트 설정 해석기로 읽어야 하는 경로, 폴더 이름. NSCM 팩 전용 = NSCM 팩으로 옮길 값. 문서 문구 = 한글 지시문, 안내 글 줄 안 값
- 한 줄이 패턴 2개에 걸리면 패턴마다 1행씩 적음
- 문서 문구 판정 = 값 앞뒤 30자 안에 한글이 있는 줄. 줄 번호는 2026-12-17 23:2x 소스 기준이고 소스가 바뀌면 다시 셈

| 패턴 | 정규식 | 줄 수 |
|---|---|---|
| P1 nscm-fe, nscm-be 폴더 이름 | `nscm-(?:fe\|be)` | 64 |
| P2 harness.json 직접 경로 | `harness\.json` | 78 |
| P3 GSCM | `GSCM` | 21 |
| P4 ZIOUI1 | `ZIOUI1` | 30 |
| P5 Doc/verify | `Doc[/\\]+verify` | 69 |
| P6 C:\Projects\NSCM 절대 경로 | `C:(?:\\\|/)+Projects(?:\\\|/)+NSCM` | 8 |

## P1 nscm-fe, nscm-be 폴더 이름

| 파일:줄 | 고정 값 | 판정 | 근거 |
|---|---|---|---|
| extension.js:26 | 'nscm-fe' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| extension.js:105 | 'nscm-fe' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| log-retention.js:42 | 'nscm-be' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| log-retention.js:46 | `nscm-be/logs/${n}` | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-agent.js:154 | 'nscm-fe' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-batch.js:599 | 용, GSCM/, DB MODE 의 nscm-fe, nscm-be. 이런 것은 hum | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-consult.js:49 | Script\|Vite\|zustand\|nscm-fe)(?![A-Za-z0-9])\|리액트 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-consult.js:50 | )?\|MyBatis\|Java\|JPA\|nscm-be\|Controller\|ServiceI | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-consult.js:56 | 금지)을 기준으로 진단한다. 근거는 nscm-fe 파일:줄로 적는다.', | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-consult.js:57 | 로그를 기준으로 진단한다. 근거는 nscm-be 파일:줄로 적는다.', | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-consult.js:115 | 안과 나눠 올린다. FE·BE 소스(nscm-fe, nscm-be) 안은 작업 모드가 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-dict.js:16 | 'nscm-be/logs' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-events.js:75 | ace(/\b(?:Doc\|tools\|nscm-fe\|nscm-be\|\.vibe)[\\/ | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-improve.js:667 | 인 안과 로그(.vibe/logs, nscm-be/logs), 백업, 스냅샷 삭제 안 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-proptarget.js:48 | FILE = [/^(?:\.vibe\|nscm-be)\/logs\/(?:[^/]+\/) | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-roles.js:30 | E 프레임워크 설계, 보완, 관리. nscm-fe foundation, shared, | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-roles.js:31 | 'nscm-fe/packages/foundation/' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-roles.js:32 | 'FE 화면 상세 개발, 보완. nscm-fe features 화면, 조회 조건, 그리드, 팝업, 버튼 동작, AS-IS 대비 누락' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-roles.js:33 | 'nscm-fe/features/' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-roles.js:114 | ['solution', /nscm-be\/\|nscm-fe\/(?:src\/ | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-roles.js:115 | ['fe', /nscm-fe\/\|(?<![A-Za-z])(Rea | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-roles.js:125 | includes('fe') && !/nscm-fe\/\|(?<![A-Za-z])(Rea | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-roles.js:143 | ? '작업 모드 = DB MODE. nscm-fe, nscm-be 파일은 고치지 않고 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-roles.js:378 | . 소스, 설정, 문서(tools, nscm-fe, nscm-be, Doc, .cla | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-roles.js:379 | : 'FE, BE 프레임워크 점검. nscm-fe/packages/foundation | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-roles.js:381 | TO-BE FAIL), 미검증 행, nscm-fe/features 화면의 AS-IS | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-selfcheck.js:976 | 'nscm-be/logs' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-selfcheck.js:1649 | []) { const m = /^(nscm-fe\/features\/[^/]+\/s | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-selfcheck.js:1755 | :log\|txt\|out)$/i, /^nscm-be\/logs\/[^/]+\.log(? | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-selfcheck.js:1936 | pairScope DB_ONLY)의 nscm-fe·nscm-be'; | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-sessionwork.js:101 | 결과물 직접 수정·DB MODE 의 nscm-fe·nscm-be. 계정·비밀값은 옮기 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-userrule.js:102 | Path = /^(tools\|Doc\|nscm-fe\|nscm-be\|\.claude\|sc | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-watch.js:458 | tools\/E2E\|Doc\/e2e\|nscm-fe)\/.*)$/i.exec(p); r | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| orch-watch.js:520 | 'nscm-fe' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| quick.json:586 | 이 풀리게 만든다.\n- 화면 FE(nscm-fe)·BE(nscm-be)·AS-IS | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:2555 | amic). 판정 근거는 BE 원문(nscm-be BaseService/General | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:2710 | on_needed=Y ④ BE 로그(nscm-be logs)의 이 화면 API ORA | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:2881 | "${root}\\nscm-be" | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| quick.json:2896 | "${root}\\nscm-fe\\apps\\web" | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| quick.json:3014 | "${root}\\nscm-fe" | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| quick.json:3016 | "공통소스(eunjoo-hwang/nscm-fe · 다운로드 전용) → nscm-f | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3022 | "${root}\\nscm-be" | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| quick.json:3024 | "hint": "공통소스의 BE(nscm-be/src)만 내려받는다 — 필요할 때 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3031 | "${root}\\nscm-fe" | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| quick.json:3034 | 소스 Git(eunjoo-hwang/nscm-fe) 에 feat/<id>-<날짜> 브 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3048 | 단(목데이터 덮어쓰기 방지). 산출 nscm-fe/public/locales/{KO, | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| selfcheck-s1.js:21 | 'nscm-fe' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| server-service.js:214 | 'nscm-be' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| steps.json:1829 | "nscm-fe 페이지 폴더 절대경로" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:1830 | "C:\\Projects\\NSCM\\nscm-fe\\features\\demand\\src\\pages\\edi-summary" | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| steps.json:1848 | "nscm-fe 페이지 폴더 절대경로" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:1849 | "C:\\Projects\\NSCM\\nscm-fe\\features\\demand\\src\\pages\\edi-summary" | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| steps.json:1874 | "nscm-fe 페이지 폴더 절대경로" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:1875 | "C:\\Projects\\NSCM\\nscm-fe\\features\\demand\\src\\pages\\edi-summary" | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| steps.json:1894 | "nscm-fe 페이지 폴더 절대경로" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:1895 | "C:\\Projects\\NSCM\\nscm-fe\\features\\demand\\src\\pages\\edi-summary" | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| steps.json:1921 | "nscm-fe 페이지 폴더 절대경로" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:1922 | "C:\\Projects\\NSCM\\nscm-fe\\features\\demand\\src\\pages\\edi-summary" | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| steps.json:2591 | "nscm-fe 페이지 폴더 절대경로" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| tabview.js:32 | "=/\\>])((?:[A-Za-z]:[\\/]\|(?:Doc\|tools\|nscm-fe\|nscm-be\|_artifacts)[\\/])[^\s<>" | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| vibe-ctx.js:253 | 'nscm-fe' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| vibe-merge.js:469 | 'nscm-fe' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| vibe-merge.js:472 | 'a nscm-fe b DMF0004' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |
| vibe-merge.js:484 | 'L1 nscm-fe\r\nL2' | 해석기로 바꿀 곳 | FE, BE 폴더 이름을 코드가 직접 씀. 프로젝트 설정의 FE, BE 경로로 읽어야 함 |

## P2 harness.json 직접 경로

| 파일:줄 | 고정 값 | 판정 | 근거 |
|---|---|---|---|
| extension.js:108 | n ${checklistDir} = harness.json paths.checklistDir | 해석기로 바꿀 곳 | 설정 파일 경로를 코드가 직접 조립함. 프로젝트 설정 해석기로 받아야 함 |
| flow-panel.js:152 | 'DB MODE: FE 변경 대상 아님(게이트 제외 · harness.json repairScope DB_ONLY)' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| jobs.js:130 | ); // clTargetMin = harness.json orch.checklistTarge | 해석기로 바꿀 곳 | 설정 파일 경로를 코드가 직접 조립함. 프로젝트 설정 해석기로 받아야 함 |
| jobs.js:519 | '분 (harness.json orch.checklistTargetMin)' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-agent.js:934 | 'harness.json 에 orch 절 없음' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-busy.js:73 | 'harness.json' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-consult.js:105 | 뷰 파일, tools/Harness/harness.json, tools/Harness/READ | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-dict.js:79 | '설정 정합(harness.json orch 절, 환경설정 키 사용)' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-dict.js:88 | 환경설정 🔁 VMO 보완 뒤 재수행(harness.json orch.rerunAfterFix) | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-history.js:718 | 'harness.json 에 orch 절 없음' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-improve.js:61 | 상 범위 규칙 안이면 자동 반영한다(harness.json orch.coreAutoApply) | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-improve.js:667 | nsolidation), VM 설정(harness.json, .gitignore), 개념 문서 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-improve.js:1665 | 작업 모드(tools/Harness/harness.json repairScope)와 저장소 h | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-selfcheck.js:1039 | `harness.json orch.${k} 를 읽는 코드 없음` | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-selfcheck.js:1895 | oin(', ') : '없음'})만(harness.json orch.autoDenyKeys, | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-selfcheck.js:1899 | 'VM 설정 파일(harness.json)' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-selfcheck.js:1900 | 인은 ${L.join(', ')}만(harness.json orch.autoApplyAll f | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-selfcheck.js:2454 | 끄기 = harness.json orch.applyWithAgent | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-state.js:263 | 'harness.json' | 해석기로 바꿀 곳 | 설정 파일 경로를 코드가 직접 조립함. 프로젝트 설정 해석기로 받아야 함 |
| orch-usercheck.js:1280 | `로그인 계정 ${uid} ≠ harness.json asisLiveUser ${want}${r.prev_user_id ? ` | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-watch.js:356 | ) return; // VMO 꺼짐(harness.json orch.enabled false) | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orchestra.js:501 | I 주간 한도, 5시간 한도 사용률(harness.json orch.aiWeeklyStopPc | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orchestra.js:1020 | '꺼짐(harness.json orch.batchMode)' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:586 | 일 수정은 tools/Harness/harness.json repairScope 범위 안에서만 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:2543 | 행 시점에 tools/Harness/harness.json 의 repairScope 를 읽어 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:2555 | 행 시점에 tools/Harness/harness.json 의 repairScope 를 읽어 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3095 | 다. 값은 tools/Harness/harness.json llmReview. 모델은 워크벤치 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3102 | 다. 값은 tools/Harness/harness.json orch.aiWeeklyStopPc | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3109 | 씀. 값은 tools/Harness/harness.json orch.aiSessionStopP | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3116 | 다. 값은 tools/Harness/harness.json snapAutoApprove" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3123 | 초. 값은 tools/Harness/harness.json llmReviewLean · 기본 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3130 | 다. 값은 tools/Harness/harness.json dedupGeneral · 기본 켬 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3137 | 다. 값은 tools/Harness/harness.json dedupScreen · 기본 켬" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3144 | 다. 값은 tools/Harness/harness.json orch.agentEnabled · | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3151 | 다. 값은 tools/Harness/harness.json orch.roleEnabled, o | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3158 | 다. 값은 tools/Harness/harness.json orch.r14Enabled · 기 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3165 | ). 값은 tools/Harness/harness.json orch.autoImproveOnS | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3172 | 부. 값은 tools/Harness/harness.json orch.autoImproveSco | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3186 | ). 값은 tools/Harness/harness.json asisLiveView" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3193 | ). 값은 tools/Harness/harness.json e2eView · 기본 창 없이 실 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3203 | "🔩 하네스 (harness.json)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3205 | "${root}\\tools\\Harness\\harness.json" | 해석기로 바꿀 곳 | 설정 파일 경로를 코드가 직접 조립함. 프로젝트 설정 해석기로 받아야 함 |
| quick.json:3206 | "🔩 Harness (harness.json)" | 해석기로 바꿀 곳 | 설정 파일 경로를 코드가 직접 조립함. 프로젝트 설정 해석기로 받아야 함 |
| selfcheck-s1.js:93 | 'harness.json' | 해석기로 바꿀 곳 | 설정 파일 경로를 코드가 직접 조립함. 프로젝트 설정 해석기로 받아야 함 |
| steps.json:2281 | List(CheckList 폴더 = harness.json paths.checklistDir) | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:2623 | "CheckList·ActionItemList 폴더 열기 (설정 harness.json paths.checklistDir)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:2972 | "AI 검토 켜고 끄기 (CheckList 단계별 Claude Code 활용 · harness.json llmReview)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3003 | ·NA 수신본을 기준본으로 승인 · harness.json snapAutoApprove)", | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3023 | "AI 검토 가벼운 호출 켜고 끄기 (harness.json llmReviewLean)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3043 | "공용 결함 중복 정리 켜고 끄기 (harness.json dedupGeneral)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3063 | "화면 안 중복 정리 켜고 끄기 (harness.json dedupScreen)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3083 | "VMO 에이전트 자동 진단 켜고 끄기 (harness.json orch.agentEnabled)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3103 | "VMO Role 적용 켜고 끄기 (harness.json orch.roleEnabled, orch.roleBatchPark)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3123 | "VMO 중지 뒤 계속 실행 감시 켜고 끄기 (harness.json orch.r14Enabled)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3143 | "작업 종료 뒤 개선안 이어 진행 켜고 끄기 (harness.json orch.autoImproveOnStop)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3163 | "작업 종료 뒤 개선안 이어 진행 대상 (개선 세션만 / 전체 세션 · harness.json orch.autoImproveScope)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3183 | "VMO 보완 뒤 재수행 (수행 없음 / 재수행 · harness.json orch.rerunAfterFix)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3214 | "AI 주간 한도 상한 (harness.json orch.aiWeeklyStopPct)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3258 | "AI 5시간 한도 상한 (harness.json orch.aiSessionStopPct)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3306 | "AS-IS 실측 화면 방식 (창 없이 실행 · 창 띄우기 · 녹화 · 캡처 · harness.json asisLiveView)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:3346 | "TO-BE 실측 화면 방식 (창 없이 실행 · 창 띄우기 · 녹화 · harness.json e2eView)" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| vibe-ctx.js:470 | 'harness.json' | 해석기로 바꿀 곳 | 설정 파일 경로를 코드가 직접 조립함. 프로젝트 설정 해석기로 받아야 함 |
| vibe-ctx.js:472 | 'harness.json' | 해석기로 바꿀 곳 | 설정 파일 경로를 코드가 직접 조립함. 프로젝트 설정 해석기로 받아야 함 |
| vibe-ctx.js:473 | 'harness.json' | 해석기로 바꿀 곳 | 설정 파일 경로를 코드가 직접 조립함. 프로젝트 설정 해석기로 받아야 함 |
| vibe-ctx.js:488 | 'harness.json' | 해석기로 바꿀 곳 | 설정 파일 경로를 코드가 직접 조립함. 프로젝트 설정 해석기로 받아야 함 |
| vm-project-create.js:86 | ject.json, 하네스 vibe/harness.json, 프로젝트 룰 vibe/rules/ | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| vm-project-create.js:97 | 'vibe/harness.json' | 해석기로 바꿀 곳 | 설정 파일 경로를 코드가 직접 조립함. 프로젝트 설정 해석기로 받아야 함 |
| vm-settings-env.js:118 | `저장 뒤 harness.json 의 ${row.key} 값이 바뀌지 않음` | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| vm-settings-env.js:122 | `harness.json 의 ${row.key} 를 바꾸지 못함(orch 절 확인 필요)` | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| vm-settings-env.js:124 | `harness.json 쓰기 실패: ${e.message}` | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| vm-settings-panel.js:109 | 음. 저장 tools/Harness/harness.json, .env.asis, vibe/pr | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| vm-settings-panel.js:113 | '<span class="tag" title="harness.json 에 값이 없어 작업 기본값을 씀">기본값</span>' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| workbench.js:3394 | 로 바뀜, tools/Harness/harness.json repairScope)">${PI. | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| workbench.js:3925 | heckList 1판 목표(분) = harness.json orch.checklistTarge | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| workbench.js:4317 | '분 (harness.json orch.checklistTargetMin)' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| workbench.js:5102 | 'harness.json orch.batchMode 가 꺼져 있어 BATCH JOB 요청을 받지 않습니다' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| workbench.js:5209 | 'VIMAESTRO VMO BATCH JOB: harness.json orch.batchMode 가 꺼져 있습니다' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| workbench.js:5512 | git.uploadUi.url 또는 harness.json project.feRepoUrl)\ | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |

## P3 GSCM

| 파일:줄 | 고정 값 | 판정 | 근거 |
|---|---|---|---|
| orch-agent.js:688 | ') && /(^\|[^A-Za-z])GSCM[\\/]/.test(t)) return ' | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| orch-batch.js:599 | s, 작업 모드, DB 객체 적용, GSCM/, DB MODE 의 nscm-fe | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| orch-consult.js:55 | 서비스 호출 전문가다. AS-IS GSCM 소스의 이벤트 순서, 그리드 이벤트 | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| orch-dict.js:110 | .NET WinForms(AS-IS GSCM), VB 개발, 보완. 쓰기 = G | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| orch-roles.js:35 | .NET WinForms(AS-IS GSCM), Visual Basic. AS- | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| orch-roles.js:36 | 'GSCM/_asis_local/' | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| orch-roles.js:113 | ['4gl', /GSCM\/\|_asis_local\/\|Asi | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| orch-roles.js:380 | '4gl': '4GL 점검. GSCM/_build_logs/build*. | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| orch-selfcheck.js:1851 | 'AS-IS 소스(GSCM/)' | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| orch-selfcheck.js:1873 | gs = ts.find(t => /^GSCM\//.test(t)); if (gs | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| orch-selfcheck.js:1892 | 'AS-IS 소스(GSCM/)' | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| orch-sessionwork.js:101 | 드·DB 객체 적용·AS-IS 원문(GSCM/)·원장과 CheckList 결과물 | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| orch-usercheck.js:1991 | if (/^GSCM\//i.test(n)) return | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| quick.json:833 | "GSCM 파일, 공통 파일, AS-IS 프로시저, 메시지, 콤보 위치" | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| quick.json:2963 | (8086) 기동 후 포트가 열리면 GSCM.Launcher.exe 실행. II | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| quick.json:2979 | ess(사이트 AsisLocal · GSCM\\_asis_local\\appli | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| quick.json:2990 | "${root}\\GSCM\\02.Launcher\\GSCM.Launcher\\bin\\Debug\\GSCM.Launcher.exe" | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| quick.json:2993 | "GSCM.Launcher.exe" | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| quick.json:2996 | "GSCM" | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| quick.json:2999 | "hint": "GSCM.Launcher.exe 실행 — 먼 | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |
| steps.json:1160 | "UI 설계서 자료 찾기: GSCM 파일, 공통 파일, AS-IS 프로시저, 메시지, 콤보(facts/lookup)" | NSCM 팩 전용 | AS-IS 시스템 이름. 다른 프로젝트에는 없음 |

## P4 ZIOUI1

| 파일:줄 | 고정 값 | 판정 | 근거 |
|---|---|---|---|
| orch-roles.js:23 | → Oracle 변환 함정. 사내 ZIOUI1 적용, 클라우드 이관 .sql 작성 | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| orch-roles.js:112 | \|쿼리\|실행 ?계획\|튜닝\|잠금\|통계\|ZIOUI1\|_apply_corporate/i] | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1301 | int": "AI 없이 만듦. 사내 ZIOUI1 최신 원문과 최근 화면 호출로 CH | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1362 | 계 주석, JOB)은 실행 때 사내 ZIOUI1 에서 새로 읽음. JOB 이름을 넣 | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1378 | "ZIOUI1 실행 확인" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1379 | "ZIOUI1 run check" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1386 | "실행(ZIOUI1 에서 쿼리 실행)" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1387 | "Run (ZIOUI1)" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1401 | "ZIOUI1 원문 기준" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1405 | "ZIOUI1 에서 쿼리 실행 확인" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1425 | = PKG_<화면ID> 패키지(사내 ZIOUI1). 쿼리 = 화면 호출 로그(SCM | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1429 | "ZIOUI1 실행 확인" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1430 | "ZIOUI1 run check" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1437 | "실행(ZIOUI1 에서 쿼리 실행, 재실행 뒤 ROLLBACK)" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1438 | "Run (ZIOUI1, rollback)" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1453 | "ZIOUI1 패키지, 인자, 호출 로그 기준" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:1457 | "ZIOUI1 에서 쿼리 실행 확인" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:2420 | MSSQL 에서 생성 쿼리 실행, ZIOUI1 에서 시험 백업, MERGE, 값 | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:2468 | "실행(ZIOUI1 실행 뒤 ROLLBACK)" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:2469 | "Run (ZIOUI1, rollback)" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:2489 | "AS-IS 개발 → ZIOUI1 MERGE, 값 대조, 복원 확인, ROLLBACK" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:2543 | 파일도 같이(룰 H14)**: 사내 ZIOUI1 의 PKG/SP·META 를 수정· | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:2710 | **(이 메뉴 선택 = 사내 오라클 ZIOUI1 의 해당 화면 PKG/SP 수정·적 | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| quick.json:2726 | 및 보완**(이 메뉴 선택 = 사내 ZIOUI1 META 쓰기 승인 · FE/BE | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| steps.json:1448 | "LOOKUP 이관 로컬 검증: AS-IS 개발 MSSQL → ZIOUI1 MERGE, 대조, 복원 확인, ROLLBACK" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| steps.json:1449 | "LOOKUP 이관 로컬 검증: AS-IS 개발 MSSQL → ZIOUI1 MERGE, 대조, 복원 확인, ROLLBACK" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| steps.json:1505 | "BATCHJOB 속도 점검 쿼리 ZIOUI1 실행 확인" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| steps.json:1506 | "BATCHJOB 속도 점검 쿼리 ZIOUI1 실행 확인" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| steps.json:1545 | "UI 속도 점검 쿼리 ZIOUI1 실행 확인(재실행 뒤 ROLLBACK)" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |
| steps.json:1546 | "UI 속도 점검 쿼리 ZIOUI1 실행 확인(재실행 뒤 ROLLBACK)" | NSCM 팩 전용 | 사내 DB 이름. 다른 프로젝트에는 없음 |

## P5 Doc/verify

| 파일:줄 | 고정 값 | 판정 | 근거 |
|---|---|---|---|
| extension.js:521 | 'Doc/verify/_ENGINE_MASTER.md (검증엔진 작업 표)' | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-agent.js:29 | 'Doc/verify/' | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| orch-agent.js:353 | be/logs/, 검사기 결함 유형 Doc/verify/_checker_defects.md | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-batch.js:283 | 파일의 지금 내용과 이미 반영된 것(Doc/verify/_ENGINE_MASTER.md, | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-batch.js:592 | '판정: ① 이미 반영된 것(코드, Doc/verify/_ENGINE_MASTER.md, | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-batch.js:597 | targets 는 결과 파일(예: Doc/verify/_REPORT_x.md (신규))이 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-busy.js:13 | /(?:tools\|Doc\/e2e\|Doc\/verify\|\.claude)\/[\w.\-/] | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| orch-busy.js:80 | const SHARED = /^Doc\/verify\/_(?:ENGINE_MASTER\| | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| orch-checkerscan.js:104 | 는다. items = 전 화면 원장(Doc/verify/<ID>/verify_ledger. | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-consult.js:105 | meta.json(큰 그림 점검), Doc/verify/_ENGINE_MASTER.md, | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-history.js:506 | 'Doc/verify/_checker_defects.md' | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| orch-improve.js:665 | ts/ · .vibe/logs/ · Doc/verify/<ID>/_timing.csv · | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| orch-roles.js:376 | ERF_점검/UI 조회 속도 결과, Doc/verify/<화면>/ CheckList 결과 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-roles.js:380 | ) 실패 기록(.vibe/logs, Doc/verify/<화면>/ 의 AS-IS 측정 실패 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-roles.js:381 | Doc/UI_CHECKLIST 와 Doc/verify/<화면>/fixlist.csv 의 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-selfcheck.js:820 | ` : ''} · 결과 Doc/verify/_engine_selfcheck.json(다음 엔진 점검 전까지 이 값)` | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-usercheck.js:328 | nId \|\| 'runId 없음'}, Doc/verify/${scr}/run_timing.j | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-watch.js:261 | `Doc/verify/${id}/run_verify.result.json` | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| orch-watch.js:264 | `Doc/verify/${id}/run_verify.result.json` | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| orch-watch.js:599 | 'Doc/verify/_engine_fix.lock' | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| orch-worklist.js:259 | evidence: `Doc/verify/${ct.screen}/ledger | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| orch-worklist.js:293 | se} 대조 ${why(d.ct)}(Doc/verify/${d.ct.screen}/ledg | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| orch-worklist.js:296 | `Doc/verify/${d.ct.screen}/ledger_diff.json` | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:38 | "${root}/Doc/verify/${id}/unverified_settle.json" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:53 | "${root}/Doc/verify/${id}/unverified_settle.json" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:130 | "${root}/Doc/verify/${id}/calls" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:175 | "${root}/Doc/verify/${id}/calls" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:229 | "${root}/Doc/verify/${id}/unverified_triage.json" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:343 | "${root}/Doc/verify/${id}/unverified_worklist.json" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:353 | "${root}/Doc/verify/${id}/unverified_worklist.json" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:358 | "${root}/Doc/verify/${id}/unverified_worklist.json" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:396 | "${root}/Doc/verify/${id}/unverified_triage.json" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:511 | "${root}/Doc/verify/${id}/unverified_worklist.json" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:521 | "${root}/Doc/verify/${id}/unverified_worklist.json" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:526 | "${root}/Doc/verify/${id}/unverified_worklist.json" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:558 | "${root}/Doc/verify/${id}/unverified_worklist.json" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:581 | "Doc/verify/${id}/unverified_triage.md" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:582 | "Doc/verify/${id}/_unverified_work.md" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:583 | "Doc/verify/${id}/_unverified_decisions.md" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:586 | 지막에 보고한다.\n\n[0 입력] Doc/verify/${id}/unverified_tr | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:1301 | 과 확인 결과를 다시 씀. 결과 = Doc/verify/<화면ID>/CLOUD_VQ_*.s | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:1313 | "결과 = Doc/verify/_common/CLOUD_USER_*_<사용자>_<일자>.sql" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:1749 | "${root}/Doc/verify/${id}/fixlist.csv" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:1762 | "${root}/Doc/verify/${id}/calls" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:2021 | "${root}/Doc/verify/${id}/fixlist.csv" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:2034 | "${root}/Doc/verify/${id}/calls" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:2268 | "${root}/Doc/verify/${id}/fixlist.csv" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:2543 | ckList(2026-10-23)] Doc/verify/${id}/fixlist.csv(= | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:2554 | 직접 보완하고 FE·BE 는 가이드(Doc/verify/<ID>/FE_GUIDE_*.md) | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:2555 | ckList(2026-10-23)] Doc/verify/${id}/fixlist.csv(= | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:2606 | "${root}/Doc/verify/${id}/fixlist.csv" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:2687 | 로 확인. CheckList 결과 Doc/verify/${id}/fixlist.csv 가 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:2710 | 원장에 없는 키만·끝나면 정리) ③ Doc/verify/${id}/fixlist.csv 의 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:2810 | "${root}\\Doc\\verify\\_trace_all.md" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| quick.json:2811 | 없음 · 시노님/권한. 화면별 = Doc/verify/<ID>/mapping_trace. | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| quick.json:3095 | 벤치에서 고른 모델을 쓴다. 사용량 Doc/verify/_llm_usage.csv" | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| run-rule.js:16 | acts, Doc/gen/<ID>, Doc/verify/<ID> 를 먼저 읽음 4) 검색은 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| run-rule.js:22 | 으로 진행하고 결정 목록(회신 양식 Doc/verify/_TWO_SCREENS_DECISI | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:2599 | \\RECEIVE 원장 xlsx → Doc/verify/defects_baseline.cs | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:2603 | "Re-import human unit-test defect ledgers → Doc/verify/defects_baseline.csv" | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| steps.json:2607 | SCP&SSP DMF0045) → Doc/verify/sources MD+CSV+이미지 | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:2611 | SCP&SSP DMF0045) → Doc/verify/sources MD+CSV+imag | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| steps.json:2928 | 보완 전으로 되돌림 + 변경 기록(Doc/verify/_engine_changes.jso | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| vm-project-create.js:20 | 'Doc/verify' | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| workbench.js:614 | ' : doc ? doc.f : openFail ? `Doc/verify/${id}/open_check.json` : ' | 해석기로 바꿀 곳 | 검증 산출물 폴더를 코드가 직접 씀. 프로젝트 설정의 검증 폴더로 읽어야 함 |
| workbench.js:648 | `Doc/verify/${id \|\| '<화면ID>'}/FE_GUIDE_<YYYYMMDD_HHMM>.md` | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| workbench.js:2177 | `종료코드 ${c} 경고(검사기 게이트, Doc/verify/_regress_report.md · coverage.csv)` | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| workbench.js:2270 | `\n   남은 행·사유: Doc/verify/${id}/unverified_settle.json 읽기 실패(${e.message})` | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| workbench.js:2274 | · 전체 재검증 안 함 · 남은 행 Doc/verify/${id}/unverified_se | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |

## P6 C:\Projects\NSCM 절대 경로

| 파일:줄 | 고정 값 | 판정 | 근거 |
|---|---|---|---|
| extension.js:83 | 'C:\\Projects\\NSCM' | 해석기로 바꿀 곳 | 저장소 절대 경로를 기본값으로 씀. 작업 폴더 기준으로 읽어야 함 |
| orch-roles.js:152 | nergy Solution NSCM(C:\\Projects\\NSCM). AS-IS C#.NET WinF | 문서 문구 | 한글 지시문, 안내 글 안 값. 팩 문구로 옮김 |
| steps.json:1830 | "C:\\Projects\\NSCM\\nscm-fe\\features\\demand\\src\\pages\\edi-summary" | 해석기로 바꿀 곳 | 저장소 절대 경로를 기본값으로 씀. 작업 폴더 기준으로 읽어야 함 |
| steps.json:1849 | "C:\\Projects\\NSCM\\nscm-fe\\features\\demand\\src\\pages\\edi-summary" | 해석기로 바꿀 곳 | 저장소 절대 경로를 기본값으로 씀. 작업 폴더 기준으로 읽어야 함 |
| steps.json:1875 | "C:\\Projects\\NSCM\\nscm-fe\\features\\demand\\src\\pages\\edi-summary" | 해석기로 바꿀 곳 | 저장소 절대 경로를 기본값으로 씀. 작업 폴더 기준으로 읽어야 함 |
| steps.json:1895 | "C:\\Projects\\NSCM\\nscm-fe\\features\\demand\\src\\pages\\edi-summary" | 해석기로 바꿀 곳 | 저장소 절대 경로를 기본값으로 씀. 작업 폴더 기준으로 읽어야 함 |
| steps.json:1922 | "C:\\Projects\\NSCM\\nscm-fe\\features\\demand\\src\\pages\\edi-summary" | 해석기로 바꿀 곳 | 저장소 절대 경로를 기본값으로 씀. 작업 폴더 기준으로 읽어야 함 |
| vibe-ctx.js:98 | 'C:\\Projects\\NSCM' | 해석기로 바꿀 곳 | 저장소 절대 경로를 기본값으로 씀. 작업 폴더 기준으로 읽어야 함 |
