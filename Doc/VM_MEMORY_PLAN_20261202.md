# VM 메모리 정리와 사용 구조 플랜 (2026-12-02)

사용자 지시(2026-12-02 14:5x): PC 메모리 32GB 에서 불필요한 사용을 정리해 VM 이 더 많은 메모리로 작업하게 함. VM 도 불필요한 메모리를 쓰지 않는 구조로 바꿈.

## 1. 측정값

측정 2026-12-02 14:58:46~15:01:31. 출처 Win32_OperatingSystem, Get-Counter \Memory, Get-Process, Win32_Process.

| 항목 | 값 |
|---|---|
| 물리 메모리 | 31.6GB, 사용 가능 9.0GB(대기 캐시 5.4GB 포함) |
| 커밋 | 한도 54.3GB 중 45.1GB 사용. 물리 메모리보다 13.5GB 많음 |
| 페이지 파일 | 23.3GB 할당, 사용 7.4GB, 최고 8.9GB |
| 커널 풀 | 페이징 3.54GB, 비페이징 1.59GB |
| 프로세스 | 508개, 사설 메모리 합 35.1GB |
| 부팅 | 2026-11-23 11:12 |

15:00:52 고아 프로세스 88건 종료(사용자 승인). 커밋 44.84GB → 44.00GB, 사용 가능 9.70GB → 9.96GB. DB 장시간 실행 감시는 상시 지시라 15:01:31 1건 재기동(pid 41048).

| 묶음 | 프로세스 | 사설 메모리 | 상태 |
|---|---|---|---|
| 고아 | tail 83, db_orphan_sessions --watch 4, fake.js 1 | 623MB | 종료함 |
| 언어 서버 | SonarLint java 1,918MB, SonarLint eslint-bridge node 1,848MB, Red Hat Java 계열 java 4건 약 1,700MB, Spring Boot 언어 서버 376MB, Pylance 686MB, C# Roslyn 377MB, IntelliCode 2건 451MB | 약 7.4GB | 남음 |
| 사용자 앱 | Locker_native 2,352MB(11-23~), SQL Developer 1,989MB(11-24~), Chrome 23개 2.2GB, Edge WebView2 13개 1.07GB, IIS Express 820MB | 약 8.4GB | 남음 |
| VM 작업 | nscm-be bootRun java 3건 1.8GB, Vite node, CheckList SSP0046(python 1, playwright node 2) 844MB, Claude 13개 2.7GB | | 유지 |

확인하지 못한 것
- tail 74건(`-f /dev/null`, 2026-11-30 18:36~18:42, 부모 74개 각각 다름)을 띄운 주체 미확인. 나머지 9건은 Claude 세션의 로그 보기(`tail -f <작업>.output`, `.vibe/tmp_*.log`)이고 세션이 끝난 뒤 남음
- DB 감시 4건 중복 원인 미확인. 4건 시작 시각 2026-11-25 00:57 시작. `db_orphan_sessions.py` 의 `ensure_watch()` 는 pid 파일 확인 뒤 기동하는데 확인과 기동 사이 잠금이 없음(:230)
- VM 확장 자체 메모리 미측정. VS Code 확장 호스트(pid 35332, 976MB)를 다른 확장과 같이 씀
- nscm-be bootRun 의 힙 상한(-Xmx) 지정 없음. 필요량 미측정

## 2. 목표

| 번호 | 목표 | 확인 값 |
|---|---|---|
| G1 | VM 작업에 쓸 여유 확보 | 커밋 사용, 사용 가능 메모리. 정리 전후 같은 방법으로 측정 |
| G2 | VM 이 띄운 프로세스는 VM 이 끝냄 | 부모 없는 tail, python, node, bash 수 = 0(VM 이 띄운 것 기준) |
| G3 | 상주 감시는 종류마다 1개 | 같은 명령줄 중복 수 = 0 |
| G4 | VM 이 쓰는 메모리를 알고 상한 안에서 씀 | 작업 종류별 실측 표, 동시 실행 수가 여유 메모리로 정해짐 |

## 3. 구간 M1. PC 정리(사람 승인 항목)

VM 이 직접 끄지 않음. 항목마다 사용자가 고른 뒤 적용하고, 적용 전후 사설 메모리와 커밋을 측정함.

| 번호 | 대상 | 권장안 | 적용 방법 |
|---|---|---|---|
| M1-1 | SonarLint C/C++ 분석기(cfamily) | 끔. 저장소에 C/C++ 없음 | 작업공간 설정 `sonarlint.rules` 또는 확장 설정에서 cfamily 끔 |
| M1-2 | SonarLint 전체 | NSCM 작업공간에서 끔. 필요 때 켬 | 확장 작업공간 사용 안 함 |
| M1-3 | Red Hat Java, Spring Boot 언어 서버 | nscm-be 를 편집할 때만 켬. DB MODE 에서는 BE 를 고치지 않음 | 확장 작업공간 사용 안 함 |
| M1-4 | IntelliCode 2건 | 끔 | 확장 사용 안 함 |
| M1-5 | C# Roslyn | AS-IS(GSCM) 읽기 전용이면 끔. C# 파일 열 때 다시 뜸 | 확장 작업공간 사용 안 함 |
| M1-6 | SQL Developer | 쓰지 않는 시간에 종료 | 사용자 |
| M1-7 | Locker_native | 사용자 앱. 상시 실행 여부는 사용자 결정 | 사용자 |
| M1-8 | IIS Express | AS-IS 실측 때만 필요. 실측 런처가 띄우고 끝에 끄게 함(M2-5) | 사용자 승인 뒤 VM |
| M1-9 | 재부팅 | 2026-11-23 부팅 뒤 9일. 커널 페이징 풀 3.54GB 가 줄어드는지 재부팅 전후 측정 | 사용자 |

VS Code 확장 설정 변경은 사용자 설정이므로 사용자 승인 뒤에만 함.

## 4. 구간 M2. VM 프로세스 수명 관리

| 번호 | 내용 | 파일 |
|---|---|---|
| M2-1 | 프로세스 원장 `.vibe/orch/procs.jsonl`. VM 이 띄우는 하위 프로세스마다 pid, 부모 pid, 목적, 명령 첫 부분, 시작 시각, 종료 시각, 종료 방식을 1줄 | 신규 `tools/VibeManager/proc-registry.js` |
| M2-2 | 띄우기 공통화. `cp.spawn`, `execFile`, `exec` 호출(workbench.js 36, orch-history.js 16, orch-watch.js 13, orch-usercheck.js 13, orch-selfcheck.js 10, orch-agent.js 10, job-runner.js 9 등 파일별 grep 건수)을 `proc-registry.spawn` 으로 바꿈. 시간 제한, `taskkill /T /F` 종료, 원장 기록을 한 곳에서 함 | VM js 전부 |
| M2-3 | 상주 감시 1개 보장. 잠금 파일을 원자 생성(`O_EXCL`)한 쪽만 기동. 대상 `db_orphan_sessions.py --watch` 와 이후 상주 감시 전부 | `db_orphan_sessions.py:230` 외 |
| M2-4 | 창 닫기, 창 다시 로드, 체인 끝에 원장의 살아 있는 프로세스를 `taskkill /T` 로 정리. 상주 감시는 제외 목록으로 둠 | `extension.js` deactivate, `job-runner.js` dispose, `chain-runner.js` |
| M2-5 | 실행 뒤 끌 서버 표시. AS-IS 실측의 IIS Express, 런처처럼 작업 동안만 필요한 프로세스는 작업 끝에 끔. 사용자가 띄운 서버는 건드리지 않음 | AS-IS 실측 도구 |
| M2-6 | tail 고아 원인 조사. 2026-11-30 18:36~18:42 에 실행된 Claude 세션 기록과 VMO 하위 세션 기록을 대조해 `tail -f /dev/null` 을 띄운 주체를 찾음. 찾으면 그 주체의 종료 처리를 고치고, 못 찾으면 '미확인'으로 두고 M3-1 감시로 다시 생기는지 봄 | 조사 |

## 5. 구간 M3. VMO 메모리 감시

| 번호 | 감시 항목 | 기준 | 조치 |
|---|---|---|---|
| M3-1 | 부모 없는 tail, python, node, bash, cmd 수 | 1건 이상, 10분 넘게 유지 | 원장에 있는 것은 자동 종료. 원장에 없는 것은 목록 알림만 |
| M3-2 | 같은 명령줄 상주 프로세스 중복 | 2건 이상 | 가장 먼저 뜬 1건만 남기고 종료(원장 등록분만). 그 밖은 알림 |
| M3-3 | 커밋 사용률 | 한도의 85% 이상(기준값은 결정 MD5) | 새 BATCH JOB, E2E 작업자 증가, Claude 세션 추가를 멈추고 알림 |
| M3-4 | 사용 가능 메모리 | `verifyLoadMemFreeMinMB`(지금 3,072MB, `tools/E2E/e2e.config.json`) 미만 | 같음 |
| M3-5 | 상위 프로세스 5개 기록 | 5분마다 | `.vibe/orch/mem.jsonl`. VM 상황판에 표시 |

자동 종료는 VM 원장에 있는 프로세스만 함. 사용자 앱, DB 세션, 다른 사람 프로세스는 알림만 함. F5FltSrv 같은 VPN 프로세스는 제외 목록에 고정.

## 6. 구간 M4. VM 메모리 배분과 상한

| 번호 | 내용 |
|---|---|
| M4-1 | 작업 종류별 메모리 실측 표. `e2e_shard.py` 의 부하 기록(`claude_mb`, `node_mb`, `browser_mb`, `java_mb`, `mem_free_mb`, :689)을 모아 CheckList 화면 1개, E2E 작업자 1개, Claude 세션 1개, AI 검토 호출 1개의 메모리를 화면별로 계산. 표본이 없으면 '미측정' |
| M4-2 | 동시 실행 수를 여유 메모리에서 계산. 대상 `e2eReadPar` 10, `llmReviewPar` 4(harness.json), playwright workers 2, BATCH JOB 병렬, VMO 하위 세션 수. 여유 = 사용 가능 메모리 - 예약분(결정 MD6) |
| M4-3 | VM 확장 자체 측정. VM 이 `process.memoryUsage()` 를 5분마다 `mem.jsonl` 에 기록. 확장 호스트 전체와 VM 몫을 나눠 봄 |
| M4-4 | VM 내부 절약 후보. 측정(M4-3) 뒤 큰 것부터: 큰 jsonl 통째 읽기(events.jsonl, worklog.jsonl, history), 닫힌 웹뷰 패널 상태 보관, 기록 캐시(`orch-history.js` cacheEntries). 바꾸기 전후 메모리를 측정해 줄어든 것만 남김 |
| M4-5 | nscm-be bootRun 힙. 실행 중 힙 사용량을 측정한 뒤 `-Xmx` 지정 여부를 정함. nscm-be 소스 변경은 아니지만 기동 설정이라 사용자 승인 대상 |

## 7. 결정 항목(2026-12-02 15:1x 사용자 확정: MD1~MD6 전부 권장안)

| 번호 | 항목 | 권장안 | 대안 |
|---|---|---|---|
| MD1 | 언어 서버 처리(M1-1~M1-5) | SonarLint, Java, Spring Boot, IntelliCode, C# 는 NSCM 작업공간에서 끄고 필요할 때 켬 | C/C++ 분석기만 끔 |
| MD2 | 사용자 앱(M1-6~M1-7) | VM 은 측정과 알림만. 종료는 사용자 | VMO 가 유휴 시간에 종료 제안 |
| MD3 | VMO 자동 종료 범위 | VM 원장에 있는 프로세스만 자동 종료 | 전부 알림만 |
| MD4 | 띄우기 공통화 범위(M2-2) | VM js 전부 한 번에 바꿈. 파일별 grep 건수와 바꾼 건수 대조 | 상주·장시간 프로세스만 |
| MD5 | 커밋 경고 기준 | 한도의 85% | 80%, 90% |
| MD6 | 사용자 몫 예약분 | 6GB(VS Code 창, 브라우저, Office 용). 결정 뒤 M4-1 실측으로 조정 | 4GB, 8GB |

## 8. 순서

1. M1 중 사용자가 고른 항목 적용, 전후 측정
2. M2-3(감시 중복 방지), M2-6(tail 원인 조사)
3. M2-1, M2-2, M2-4(프로세스 원장과 공통 띄우기)
4. M3(VMO 감시)
5. M4-1, M4-3 측정 → M4-2, M4-4, M4-5

진행 방식: 사용자 지시(2026-12-02 15:1x)로 VMO BATCH JOB 에 올리지 않고 데스크톱 세션에서 직접 진행. 진행 중인 VMO BATCH JOB(P1)이 같은 VM 파일을 고칠 수 있어 수정 직전에 다시 읽고 해당 부분만 고침.

## 9. 검증

- `node tools/VibeManager/test/run_all.js` 전부 PASS. proc-registry 시험: 시간 제한 종료, 창 닫기 정리, 중복 기동 차단, 원장 기록
- `db_orphan_sessions.py --selftest`, 동시 `--ensure-watch` 4회 실행 뒤 감시 1건
- 정리 전후 측정 표: 커밋, 사용 가능 메모리, 부모 없는 프로세스 수, 같은 명령 중복 수. 측정 시각과 명령을 함께 적음
- 수치는 측정값만 보고. 측정 못 한 항목은 미측정

## 10. 제약

- VS Code 사용자 설정, 사용자 앱 종료, nscm-be 기동 설정은 사용자 승인 뒤에만 함
- 실행 hook 스크립트와 `.claude/settings.json` 은 고치지 않음
- 진행 중인 CheckList(SSP0046)와 그 프로세스는 건드리지 않음
- F5FltSrv 종료 금지
- 커밋 없음

## 11. 진행 결과(2026-12-02 15:21)

| 번호 | 결과 |
|---|---|
| M2-3 | 완료. db_orphan_sessions.py 기동 잠금. 감시 실행 중에 --watch 4회, --ensure-watch 4회 동시 실행 → 감시 1건(pid 41048) 유지, 잠금 파일 남지 않음 |
| M2-6 | 원인 확인. tail 74건 = VS Code Claude 세션 1a09d305 가 2026-11-30 18:36~19:16 에 sleep 대신 쓴 `read -t 5 < <(tail -f /dev/null)`. read 가 5초 뒤 끝나도 tail 은 남음. 나머지 tail 9건 = 세션이 띄운 로그 보기가 세션 종료 뒤 남음 |
| M2-1, M2-2, M2-4 | 완료. proc-registry.js, 18개 파일 교체, 창 종료 때 정리. 서버, 장시간 재추출은 keep |
| M3 | 완료. orch-mem.js R18. 15:17:38 실측 1회: 커밋 81.4%, 사용 가능 9,345MB, hold 아님. 원장 밖 부모 없는 프로세스 2건 알림(cmd asis_iis.cmd 11-24~, pwsh 12-01 23:14~) |
| M4-1 | 완료. load_samples.csv 5화면 표본 1,094개(2026-11-30 22:07~12-02 15:18). 작업자 1개 = 브라우저 1,138MB + node 583MB = 1,721MB. 작업자 4개일 때 여유 최소 318MB |
| M4-2 | 완료. e2e_shard.py 작업자 추가 기준 = 여유 >= max(3072, 6144) + 1721 = 7,865MB. 15:17 여유 9,345MB 기준 추가 작업자 1개까지 |
| M4-3 | 코드 반영. VM 확장 호스트 rss, heap 을 mem.jsonl 에 기록. 창 다시 로드 뒤부터 측정 |
| M4-4 | 미측정. M4-3 기록이 쌓인 뒤 큰 항목부터 |
| M4-5 | 측정만. 15:20:37 jcmd: nscm-be(pid 3228) 힙 사용 243MB, 확보 520MB, 최대 8,084MB(지정 없음 = 물리 메모리 1/4). -Xmx 지정은 사용자 승인 대상 |
| M1 | 사용자 조치 대기. 확장 작업공간 끄기는 VS Code 화면에서 함 |
