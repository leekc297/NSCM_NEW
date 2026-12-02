# 세션 8개 요청 결과, T번호와 편집의 탐지기 대조

- 작성 2026-11-30 22:45:01. 개선안 20261130112714_SELF
- 기준 자료: .vibe/orch/selfcheck/session_work.json 의 2026-11-30 22:22:30 판. 최근 7일, 사람 세션 21개. T번호 45개, G 묶음 VM 105, CHECKER 43, DISCOVER 6, LOCKFACTS 6회(합 160)
- 개선안에 적힌 G 207회(VM 153)는 11:27 시점 값임. 7일 구간이 이동하고 VMO 반영 편집이 빠져 VM 이 105회가 됨
- 세션 원문 줄 번호는 ~/.claude/projects/c--Projects-NSCM/<세션 id>.jsonl 기준. 답변의 결과 건수는 세션 보고 인용이며 다시 재지 않음

## 1. 세션별 요청과 결과

| 세션 | 요청 번호와 내용 | 결과 | 근거 |
|---|---|---|---|
| S-A 43df20fa | 1~2 검사 하네스 개선안 12건 | 끝남. 12건 done | 원문 936줄 |
| S-A 43df20fa | 3~6 sqllog_calls DB 소요 측정과 보완 | 끝남. 같은 구간 95.9초 → 3.9초. 처음 읽기 디스크 대기는 남음 | 원문 1022, 1140, 1281, 1597줄 |
| S-A 43df20fa | 7 SCP0005 로 sqllog_calls 소요 확인 | 끝남. 단계 849.6초 → 124초. CheckList 전체 실행 안 함 | 원문 1669줄 |
| S-A 43df20fa | 8~11 묶음 소요 차이, Segment Advisor, 유지 보수 창 | 남음. Advisor 없는 때의 비교 측정 결과가 추림에 없음. 창 원인은 끝남 | 원문 1741, 1798, 1831, 1851줄 |
| S-A 43df20fa | 12 메모리 저장, T730 추출기 결함 | 끝남. 합집합 풀이의 매개변수 번호 문제는 남음(건수 미측정) | 원문 1894, 2616줄 |
| S-A 43df20fa | 13~15 재추출, 순서 고치기, 재추출 다시 | 끝남(T759). 끔/켬 대조와 의미 분석 시간 1,239.0초 → 1,437.6초 원인은 사람 결정(BATCH JOB 목록) | 원문 2866, 3074줄 |
| S-B 8b406c0a | 1~4 분석 문서 도구 개선안 10건 | 끝남. 사내 ZIOUI1, MSSQL 실행과 VS Code 실화면은 미확인 | 원문 766, 782줄 |
| S-B 8b406c0a | 5~6 Semantic.cs 모듈별 로그 | 끝남. 의미 분석 1,492.3초 → 1,998.6초 원인 미확인 | 원문 998줄 |
| S-B 8b406c0a | 7 Doc/asisfacts 재생성 | 다른 곳 반영. 11-26 19:11 CHANGELOG 절과 11-30 10:40 S-A 재추출. 호출 지점 대조 결과는 추림에 없음 | 원문 1080, 1140줄, CHANGELOG.md:1665 |
| S-B 8b406c0a | 7 뒤 이어진 R281 옵션 검사 3건 | 끝남. cp949 강제 때 종료 코드 1 은 그대로 둠 | 원문 1519줄 |
| S-B 8b406c0a | 8~10 옵션 검사 11파일, T753, T754, T755, T758, 속도 2건 | 끝남. T758 뒤 54칸이 남음(5절). t_fs_retry FAIL 은 11-30 11:15 run_all 139/139 로 닫힘(BATCH JOB 목록) | 원문 2008, 2317, 2606줄 |
| S-C 28b90713 | 1~2 E2E 라이브러리 3건과 formscen 생성기 | 끝남. Playwright 실측은 미확인 | 원문 186, 525, 745줄 |
| S-C 28b90713 | 3~10 폼 저장 시나리오 보류, 범위 확정 | 끝남. 활성 69, 범위 밖 304(31화면) | 원문 1289, 1694, 2007, 2276, 2422, 2501, 2566줄 |
| S-C 28b90713 | 11 facts_lockrules 제어 문자 | 다른 곳 반영. 0af975be 가 먼저 고침 | 원문 2599줄 |
| S-C 28b90713 | 12~14 DMF0042 CheckList 결과 확인, 자동 이어가기 | 추림에 시나리오 20건의 원장 결과 보고 없음. 결과 보완은 CHANGELOG S-C 8차에 있음 | 원문 2691, 3593줄, CHANGELOG.md:1546 |
| S-C 28b90713 | 15~17 _trace 파일 일치, DMF0008 잠금, K3 25행 | 끝남(T688~T694, T708). 8화면 원장 문구는 재측정 전이라 남음 | 원문 5286, 5428, 5780줄 |
| S-C 28b90713 | 18 K2 5행과 이어진 개선안 | 끝남(T709, T716, T717, T720). 20261128171004 는 VMO 가 반영 | 원문 7184, 8061, 8308줄, 개선안 20261128171004_SELF |
| S-C 28b90713 | 19~23 212957, 예외 등록, README, run_all | 끝남. NOT_IN_FOXQUERY 3줄 원인은 남음. README.md:34 는 대기 개선안 20261130104058_SELF | 원문 8514, 8648, 8800, 8877줄 |
| S-W 8a8d6c8b | 1 웹뷰, push, 서버 로그, 체인 4건 | 끝남. 6건 done | 원문 1477, 1611줄 |
| S-W 8a8d6c8b | 2~3 .vibe/runs.log 커밋에서 빼기 | 끝남. 2142e47e9 | 원문 1521, 1611줄 |
| S-W 8a8d6c8b | 4~8 quick.json 변환과 자동보완 체인 확인 | 남음. 변환은 끝남. 체인 실행 1회는 사용자 몫 | 원문 1663, 1701, 1741, 1913, 1933줄 |
| S-W 8a8d6c8b | 9~11 작업 종료 시 자동 이어가기 | 끝남. Stop hook 등록. autoImproveOnStop 은 지금 false(BATCH JOB 목록) | 원문 2142, 3173줄 |
| S-W 8a8d6c8b | 12~19 개선항목 이어서 찾기 | 끝남. 114237_VISION 반영, 그 밖 회차는 맡을 안 0건 | 원문 3777, 4148, 5344, 6140줄 |
| S-W 8a8d6c8b | 20~22 VMW 링크 키보드, R16 CPU 알림, T757 | 남음. 코드와 시험은 끝남. VS Code 실화면은 사람 확인 | 원문 6354, 6512, 6627줄 |
| S-Y 4f30164e | 1~3 자가진단, 작업 모드 5건과 Stop hook 범위 | 끝남. 6건 done. hook 을 풀고 auto-improve-on-stop.js 로 합침 | 원문 1212, 1685줄 |
| S-Y 4f30164e | 4~10 절전 거짓 사건, 테마 색, 쓰기 재시도, sed 줄 끝 복구 | 끝남 | 원문 2133, 2411, 2770, 2919줄 |
| S-Y 4f30164e | 11~13 창 로드 문구, D1 오판, 단계 이름 말풍선 | 끝남. lockfacts_scan.json 을 덮어쓴 사고(06:44)는 되돌리지 못함 | 원문 3767, 4087, 4725줄 |
| S-Y 4f30164e | 14~16 S6 오판, 옵션 검사 8파일 | 남음. --help 표기 없는 도구 156개 중 읽은 것은 55개 안팎(세션 보고). master_sweep 등 3개는 20261130112711_SELF 가 반영 | 원문 4966, 5166, 5328줄 |
| S-Z dd2cfcda | 1~4 반영 지시문, 시험 포함, 알림, 생성기 시험과 t_orch_agent | 끝남. run_all 97/97(17:21) | 원문 589, 662, 721, 768줄 |
| S-Z dd2cfcda | 5~15 이어서 찾기 | 끝남. 9건 done, 2건 hold | 원문 2356줄 |
| S-Z dd2cfcda | 16~18 자동 회차 끔, VMO 멈춤 | 남음. 11-26 19:27~20:34 멈춤 원인 미확인 | 원문 3509, 3730, 3810줄 |
| S-Z dd2cfcda | 19~24 분석 모듈 다시 읽기, 001528 단계 1~2, 창 종료 반영 | 끝남 | 원문 4095, 4721, 5018, 6179, 6392줄 |
| S-Z dd2cfcda | 25~27 서버 로그, BE 재시작, 로그 사본 | 남음. BE 로그 사본 삭제는 사람 결정(20261126223020_SELF_2) | 원문 6546, 6562, 6704줄 |
| S-Z dd2cfcda | 28~30 직접 지움, 062612, 예외 행 빼기 | 끝남. 28 요청 뒤 실제 남은 사본 크기는 추림에 없음 | 원문 7540, 7687줄 |
| S-Z dd2cfcda | 31 마지막 답변(11-30 09:18) | 끝남. 090551, 090553, 090916, 090917 done. 창 다시 로드 뒤 S6, S9 표시는 사람 확인. orch-improve.js 일자 형식은 20261130112708_SELF_2 로 반영 | 원문 8946, 9505줄 |
| VM 기능개선 0af975be | 452건(11-10~11-30). 앞 358건은 11-23 22:22 전 | 마지막 요청(10:36 VMO 로 옮기기)은 이번 BATCH JOB 으로 감. 앞선 턴 남은 문장은 부록 가 | 원문 76905줄 |
| VM 기능개선2 d1e7f3cd | 330건(11-19~11-30). 앞뒤 구분은 부록 가 | /loop 은 10:49 에 멈춤(BATCH JOB 목록). 앞선 턴 남은 문장은 부록 가 | 부록 가 원문 줄 |

## 2. T번호 대조

판정: 잡음 = VMO 개선안이나 탐지기 묶음이 먼저 올림. 증상만 = 탐지기가 행 묶음은 올리고 원인은 세션이 찾음. 못 잡음 = 세션이나 사용자가 먼저 찾음. 탐지기 시작: S16 원장 판정 2026-11-26 16:04(0af975be 원문 66657줄), 잠금 해석 11-27 10:57(원문 73358줄), 사실 추출 11-28(vmo_work_areas.csv FACTS 행). 그 전 결함은 탐지기 없던 때로 적음

| T번호 | 기록 세션, 원문 줄, 시각 | 처음 알린 곳 | 맡은 점검(지금) | 판정 | 근거 |
|---|---|---|---|---|---|
| T611 | 1a09d305 15974줄 11-25 18:02 | 사용자 지시('속도 보완 3건도 이어서') | CheckList 속도 P1~P7 | 못 잡음(탐지기 없던 때) | _checker_defects.md:823 |
| T654 | 0af975be 61850줄 11-26 11:53 | 사용자 지시('팝업 셀 33행도 Division 순회') | S16 K6 | 못 잡음(탐지기 없던 때) | _checker_defects.md:851, 20261128092005_SELF(뒤에 K6 추가) |
| T656 | 0af975be 62370줄 11-26 13:25 | 세션 발견 | S16 K1 | 못 잡음(탐지기 없던 때) | _checker_defects.md:853 |
| T657 | 0af975be 62745줄 11-26 13:38 | 세션 발견 | S16 K2 | 못 잡음(탐지기 없던 때) | _checker_defects.md:854, 20261129043431_SELF(뒤 보완 등록) |
| T658 | 0af975be 63522줄 11-26 14:12 | 사용자 지시('다중 시트 편집 기대도 시트별로') | 잠금 L1 | 못 잡음(탐지기 없던 때) | _checker_defects.md:855 |
| T659 | 0af975be 63828줄 11-26 14:18 | 세션 발견 | S16 K3 | 못 잡음(탐지기 없던 때) | _checker_defects.md:856, 20261129043431_SELF(뒤 보완 등록) |
| T660 | 0af975be 64121줄 11-26 14:28 | 세션 발견 | S16 K3 | 못 잡음(탐지기 없던 때) | _checker_defects.md:857, 20261129043431_SELF(뒤 보완 등록) |
| T661 | 0af975be 64490줄 11-26 14:37 | 세션 발견 | S16 K5, 미검증 묶음 | 못 잡음(탐지기 없던 때) | _checker_defects.md:858 |
| T662 | 0af975be 64882줄 11-26 14:46 | 사용자 지시('sheet_nav 생성기도') | 해당 종류 없음 | 못 잡음(탐지기 없던 때) | _checker_defects.md:859 |
| T663 | 0af975be 65106줄 11-26 15:17 | 세션 발견 | 해당 종류 없음 | 못 잡음(탐지기 없던 때) | _checker_defects.md:860 |
| T664 | 0af975be 65241줄 11-26 15:26 | 세션 발견 | 잠금 L1 | 못 잡음(탐지기 없던 때) | _checker_defects.md:861 |
| T665 | 0af975be 65759줄 11-26 15:45 | 사용자 지시('루프 변수 잠금 786칸') | 잠금 L3, L4 | 못 잡음(탐지기 없던 때) | _checker_defects.md:862 |
| T666 | 0af975be 66379줄 11-26 15:56 | 세션 발견 | 미검증 묶음(원인 종류 없음) | 못 잡음(탐지기 없던 때) | _checker_defects.md:863 |
| T668 | 0af975be 68250줄 11-26 17:03 | 세션 발견, 같은 구간에 checker_defect_scan 실행(원문 67917줄) | S16 K5 | 증상만 | _checker_defects.md:865 |
| T669 | 0af975be 68904줄 11-26 17:21 | 세션 발견 | 해당 종류 없음(TobeFacts 멈춤) | 못 잡음 | _checker_defects.md:866 |
| T670 | 0af975be 69047줄 11-26 17:26 | 세션 발견 | 해당 종류 없음(사전 작업 성공 오판) | 못 잡음 | _checker_defects.md:867 |
| T671 | 0af975be 69314줄 11-26 17:32 | 세션 발견 | 잠금 L2 | 못 잡음(탐지기 없던 때) | _checker_defects.md:868 |
| T672 | 0af975be 69596줄 11-26 17:44, 28b90713 5060줄 11-27 13:18 | 세션 발견 | 잠금 L2 | 못 잡음(탐지기 없던 때) | _checker_defects.md:869 |
| T673 | 0af975be 70111줄 11-26 18:05 | 세션 발견 | 잠금 L2. ③ 인자 오류는 해당 종류 없음 | 못 잡음(탐지기 없던 때) | _checker_defects.md:870 |
| T674 | 0af975be 70399줄 11-26 18:15 | 세션 발견 | 잠금 L2 | 못 잡음(탐지기 없던 때) | _checker_defects.md:871 |
| T675 | 0af975be 71038줄 11-26 19:03 | 세션 발견 | 잠금 L2 | 못 잡음(탐지기 없던 때) | _checker_defects.md:872 |
| T677 | 0af975be 71225줄 11-26 19:11 | VMO 개선안 20261126190220_SELF(입력 S16|K3) | S16 K3 | 잡음 | _checker_defects.md:874, 20261126190220_SELF |
| T679 | 0af975be 71793줄 11-26 20:57 | 세션 발견 | 잠금 L2 | 못 잡음(탐지기 없던 때) | _checker_defects.md:876 |
| T681 | 0af975be 72392줄 11-26 21:35 | 세션 발견 | 잠금 L4 | 못 잡음(탐지기 없던 때) | _checker_defects.md:878 |
| T682 | 0af975be 72392줄 11-26 21:35 | 세션 발견 | 잠금 L1 | 못 잡음(탐지기 없던 때) | _checker_defects.md:879 |
| T684 | 0af975be 72921줄 11-26 23:00 | 세션 발견 | 잠금 L1, L2 | 못 잡음(탐지기 없던 때) | _checker_defects.md:881 |
| T686 | 0af975be 73194줄 11-27 01:04 | 세션 발견 | 잠금 L3 | 못 잡음(탐지기 없던 때) | _checker_defects.md:883 |
| T687 | 28b90713 3494줄 11-27 10:54 | VMO 개선안 20261127011427_SELF(입력 S16|K3) | S16 K3 | 잡음 | _checker_defects.md:884, 20261127011427_SELF |
| T688 | 28b90713 3494줄 11-27 10:54 | 세션 발견, S16 C 묶음 1위를 보고 원인을 찾음 | S16 미검증 묶음, 잠금 L6(11-30 추가) | 증상만 | _checker_defects.md:885, 20261130112712_SELF_2(L6) |
| T689 | 28b90713 3494줄 11-27 10:54 | 세션 발견, T688 과 같은 묶음 | S16 미검증 묶음 | 증상만 | _checker_defects.md:886 |
| T690 | 28b90713 4754줄 11-27 13:12 | S16 K5 묶음(checker_scan K5 잔여) | S16 K5 | 잡음 | _checker_defects.md:887, 20261130112714_SELF 증거 칸 |
| T691 | 28b90713 4754줄 11-27 13:12 | S16 묶음 D1 687행 | S16 미검증 묶음 | 잡음 | _checker_defects.md:888, 20261129210408_VISION(재측정 대기) |
| T692 | 28b90713 4754줄 11-27 13:12 | S16 탐지기 자체 오탐, S16 K2·K3 결과를 보고 세션이 찾음 | 탐지기 자체 점검 없음(잠금은 L5 있음) | 증상만 | _checker_defects.md:889, 20261130112714_SELF 증거 칸 |
| T693 | 28b90713 4946줄 11-27 13:17 | VMO 개선안 20261127130640_SELF | 잠금 L2 | 잡음 | _checker_defects.md:890, 20261127130640_SELF |
| T694 | 28b90713 4946줄 11-27 13:17 | VMO 개선안 20261127130639_SELF_2 | 잠금 L2 | 잡음 | _checker_defects.md:891, 20261127130639_SELF_2 |
| T695 | 28b90713 5687줄 11-27 16:30 | VMO 개선안 20261127130639_SELF | 잠금 L2 | 잡음 | _checker_defects.md:892, 20261127130639_SELF |
| T709 | 28b90713 6030줄 11-27 16:37 | S16 K2 5행 | S16 K2 | 잡음 | _checker_defects.md:903, 사용자 지시 K2 남은 5행(28b90713 원문 5785줄) |
| T713 | d1e7f3cd 30331줄 11-28 10:02 | VMO 개선안 20261128095643_SELF | 사실 facts_scan | 잡음 | _checker_defects.md:907, 20261128095643_SELF |
| T716 | 28b90713 8619줄 11-30 09:07 | VMO 개선안 20261128171003_SELF | 사실 facts_scan | 잡음 | _checker_defects.md:910, 20261128171003_SELF |
| T717 | 28b90713 7224줄 11-28 18:22 | VMO 개선안 20261128180645_SELF(S13 R276) | S13, S16 K2 | 잡음 | _checker_defects.md:911, 20261128180645_SELF |
| T720 | 28b90713 7648줄 11-28 21:59 | 세션 발견, 개선안 20261128213508_SELF 반영 중 패턴 불일치로 드러남 | 잠금 L5(뒤에 추가) | 못 잡음 | _checker_defects.md:914, 20261128213508_SELF |
| T722 | d1e7f3cd 31879줄 11-29 00:34 | VMO 개선안 20261128235139_SELF | 사실 facts_scan | 잡음 | _checker_defects.md:916, 20261128235139_SELF |
| T723 | d1e7f3cd 31879줄 11-29 00:34 | VMO 개선안 20261128235140_SELF | 사실 facts_scan | 잡음 | _checker_defects.md:917, 20261128235140_SELF |
| T730 | 43df20fa 2598줄 11-29 07:44 | VMO 개선안 20261128235138_SELF. 합집합 풀이 원인은 S-A 가 찾음 | 사실 facts_scan | 증상만 | _checker_defects.md:924, 20261128235138_SELF |
| T755 | 8a8d6c8b 6585줄 11-30 09:54 | VMO 개선안 20261126153056_SELF. 대상 파일 ledger.py 가 틀려 S-B 가 facts_lockrules.py 로 바로잡음 | 잠금 L1 | 잡음(대상 파일 틀림) | _checker_defects.md:949, 20261126153056_SELF |

판정별 건수: 못 잡음 26, 증상만 5, 잡음 14. 합 45. 못 잡음 가운데 탐지기가 없던 때는 23건, 탐지기가 있던 때는 3건(T669, T670, T720)

목록 밖 번호: 세션 상태 파일에는 T649~T653(0af975be), T753, T754, T758(8b406c0a), T755(8b406c0a)가 더 있음. 한 세션 한 영역에 12개만 남기고, 그 세션의 사람 편집이 0회인 영역은 빠지기 때문(session_work_scan.py:462). 표에 넣지 않음

## 3. G 묶음 160회 편집 대조

편집은 세션 기록의 Edit, Write 호출만 셈(session_work_scan.py edit_counts). 결함 구분은 편집 글과 앞 요청을 읽어 붙임. 해당없음 = 기능 추가나 기록이라 탐지 대상 아님

| 영역 | 편집 | 잡음 | 증상만 | 못 잡음 | 해당없음 |
|---|---|---|---|---|---|
| VM | 105 | 23 | 1 | 34 | 47 |
| CHECKER | 43 | 19 | 3 | 10 | 11 |
| DISCOVER | 6 | 0 | 0 | 6 | 0 |
| LOCKFACTS | 6 | 0 | 0 | 5 | 1 |

개선안 반영인데 사람 편집으로 세어진 편집 15회(개선안 6건). 고친 파일이 개선안 targets 에 없거나 그 세션의 done 기록이 편집 뒤에 없으면 session_work_scan.py:197 조건에 걸리지 않음. 편집마다 어느 쪽인지는 미확인

| 번호 | 영역 | 시각 | 세션 | 파일과 원문 줄 | 결함 또는 기능 | 처음 알린 곳 | 맡은 점검 | 판정 |
|---|---|---|---|---|---|---|---|---|
| 1 | CHECKER | 11-26 10:40:21 | 0af975be | tools/Harness/verify/dedup_same_measure.py, 0af975be.jsonl:60514 | 같은 측정 중복 행 정리 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 2 | CHECKER | 11-26 11:27:01 | 0af975be | tools/Harness/verify/grid_absent_guard.py, 0af975be.jsonl:61295 | 그리드에 없음 해당없음 가드 신설 | 사용자 지시 | S16 K6(뒤 추가) | 못 잡음 |
| 3 | CHECKER | 11-26 14:00:42 | 0af975be | tools/Harness/verify/ledger.py, 0af975be.jsonl:63208 | T658 | 사용자 지시 | 잠금 L1 | 못 잡음 |
| 4 | CHECKER | 11-26 14:03:41 | 0af975be | tools/Harness/verify/ledger.py, 0af975be.jsonl:63362 | T658 | 사용자 지시 | 잠금 L1 | 못 잡음 |
| 5 | CHECKER | 11-26 14:41:20 | 0af975be | tools/Harness/verify/sheet_nav_gen.py, 0af975be.jsonl:64614 | T662 | 사용자 지시 | 해당 종류 없음 | 못 잡음 |
| 6 | CHECKER | 11-26 16:03:47 | 0af975be | tools/Harness/rules/checker_scan_ignore.csv, 0af975be.jsonl:66656 | S16 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 7 | CHECKER | 11-26 16:04:26 | 0af975be | tools/Harness/verify/checker_defect_scan.py, 0af975be.jsonl:66657 | S16 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 8 | CHECKER | 11-26 18:07:11 | 0af975be | Doc/e2e/specs/_snap.spec.ts, 0af975be.jsonl:70174 | 증거 칸의 색 코드(ESC) 글자 | 세션 발견 | 해당 종류 없음 | 못 잡음 |
| 9 | CHECKER | 11-26 18:07:19 | 0af975be | Doc/e2e/specs/_trace.spec.ts, 0af975be.jsonl:70184 | 증거 칸의 색 코드(ESC) 글자 | 세션 발견 | 해당 종류 없음 | 못 잡음 |
| 10 | CHECKER | 11-29 06:44:52 | 0af975be | tools/Harness/verify/run_verify.py, 0af975be.jsonl:74723 | E2E 부하 기록 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 11 | CHECKER | 11-25 08:03:26 | 1a09d305 | tools/Harness/verify/row_probe.py, 1a09d305.jsonl:13738 | 행 확인 재측정 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 12 | CHECKER | 11-25 16:29:27 | 1a09d305 | tools/E2E/lib/langacct.ts, 1a09d305.jsonl:14962 | 언어 시험 계정 잠금 대기 | 사용자 지시 | CheckList 속도 | 못 잡음 |
| 13 | CHECKER | 11-25 16:35:59 | 1a09d305 | tools/Harness/verify/row_run.py, 1a09d305.jsonl:15164 | 행 단위 해소 구조(row_run, judge, unverified_resolve) | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 14 | CHECKER | 11-25 16:36:10 | 1a09d305 | tools/Harness/verify/judge.py, 1a09d305.jsonl:15190 | 행 단위 해소 구조(row_run, judge, unverified_resolve) | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 15 | CHECKER | 11-25 17:01:13 | 1a09d305 | tools/Harness/verify/unverified_resolve.py, 1a09d305.jsonl:15344 | 행 단위 해소 구조(row_run, judge, unverified_resolve) | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 16 | CHECKER | 11-25 17:19:19 | 1a09d305 | tools/Harness/verify/row_run.py, 1a09d305.jsonl:15545 | 행 단위 해소 구조(row_run, judge, unverified_resolve) | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 17 | CHECKER | 11-25 17:33:24 | 1a09d305 | tools/E2E/lib/nscm.ts, 1a09d305.jsonl:15695 | T611 | 사용자 지시 | CheckList 속도 | 못 잡음 |
| 18 | CHECKER | 11-25 17:56:02 | 1a09d305 | tools/E2E/lib/nscm.ts, 1a09d305.jsonl:15955 | T611 | 사용자 지시 | CheckList 속도 | 못 잡음 |
| 19 | CHECKER | 11-25 19:17:18 | 1a09d305 | tools/Harness/verify/dedup_pre.py, 1a09d305.jsonl:16237 | 측정 전 중복 정리 | 사용자 지시 | CheckList 속도 | 해당없음 |
| 20 | CHECKER | 11-25 19:18:55 | 1a09d305 | tools/Harness/verify/run_verify.py, 1a09d305.jsonl:16338 | 측정 전 중복 정리 | 사용자 지시 | CheckList 속도 | 해당없음 |
| 21 | CHECKER | 11-27 12:32:42 | 28b90713 | Doc/e2e/specs/_trace.spec.ts, 28b90713.jsonl:3705 | T688 소비처(_trace 파일 일치) | 사용자 지시 | S16 미검증 묶음 | 증상만 |
| 22 | CHECKER | 11-27 12:32:44 | 28b90713 | Doc/e2e/specs/_trace.spec.ts, 28b90713.jsonl:3706 | T688 소비처(_trace 파일 일치) | 사용자 지시 | S16 미검증 묶음 | 증상만 |
| 23 | CHECKER | 11-27 12:32:47 | 28b90713 | Doc/e2e/specs/_trace.spec.ts, 28b90713.jsonl:3707 | T688 소비처(_trace 파일 일치) | 사용자 지시 | S16 미검증 묶음 | 증상만 |
| 24 | CHECKER | 11-27 12:58:38 | 28b90713 | Doc/e2e/specs/_trace.spec.ts, 28b90713.jsonl:4054 | T690 | S16 K5 | S16 K5 | 잡음 |
| 25 | CHECKER | 11-27 12:58:41 | 28b90713 | Doc/e2e/specs/_trace.spec.ts, 28b90713.jsonl:4055 | T690 | S16 K5 | S16 K5 | 잡음 |
| 26 | CHECKER | 11-27 12:58:55 | 28b90713 | Doc/e2e/specs/_trace.spec.ts, 28b90713.jsonl:4056 | T690 | S16 K5 | S16 K5 | 잡음 |
| 27 | CHECKER | 11-27 13:01:57 | 28b90713 | tools/E2E/lib/insertpre.ts, 28b90713.jsonl:4223 | T691 | S16 묶음 D1 | S16 미검증 묶음 | 잡음 |
| 28 | CHECKER | 11-27 13:02:31 | 28b90713 | tools/E2E/lib/insertpre.ts, 28b90713.jsonl:4249 | T691 | S16 묶음 D1 | S16 미검증 묶음 | 잡음 |
| 29 | CHECKER | 11-27 13:02:38 | 28b90713 | tools/E2E/lib/insertpre.ts, 28b90713.jsonl:4261 | T691 | S16 묶음 D1 | S16 미검증 묶음 | 잡음 |
| 30 | CHECKER | 11-27 13:03:16 | 28b90713 | tools/E2E/lib/insertpre.ts, 28b90713.jsonl:4284 | T691 | S16 묶음 D1 | S16 미검증 묶음 | 잡음 |
| 31 | CHECKER | 11-27 13:03:27 | 28b90713 | Doc/e2e/specs/_verify.spec.ts, 28b90713.jsonl:4297 | T691 | S16 묶음 D1 | S16 미검증 묶음 | 잡음 |
| 32 | CHECKER | 11-27 13:03:37 | 28b90713 | Doc/e2e/specs/_verify.spec.ts, 28b90713.jsonl:4317 | T691 | S16 묶음 D1 | S16 미검증 묶음 | 잡음 |
| 33 | CHECKER | 11-27 13:03:39 | 28b90713 | Doc/e2e/specs/_verify.spec.ts, 28b90713.jsonl:4318 | T691 | S16 묶음 D1 | S16 미검증 묶음 | 잡음 |
| 34 | CHECKER | 11-27 13:03:40 | 28b90713 | Doc/e2e/specs/_verify.spec.ts, 28b90713.jsonl:4319 | T691 | S16 묶음 D1 | S16 미검증 묶음 | 잡음 |
| 35 | CHECKER | 11-27 16:27:17 | 28b90713 | tools/E2E/lib/savecheck.ts, 28b90713.jsonl:5607 | T708(처음 T695 로 적음) | S16 K3 | S16 K3 | 잡음 |
| 36 | CHECKER | 11-27 16:27:22 | 28b90713 | tools/E2E/lib/savecheck.selftest.js, 28b90713.jsonl:5608 | T708(처음 T695 로 적음) | S16 K3 | S16 K3 | 잡음 |
| 37 | CHECKER | 11-27 16:30:23 | 28b90713 | tools/E2E/lib/savecheck.ts, 28b90713.jsonl:5719 | T708(처음 T695 로 적음) | S16 K3 | S16 K3 | 잡음 |
| 38 | CHECKER | 11-27 16:30:24 | 28b90713 | tools/E2E/lib/savecheck.selftest.js, 28b90713.jsonl:5720 | T708(처음 T695 로 적음) | S16 K3 | S16 K3 | 잡음 |
| 39 | CHECKER | 11-27 16:30:25 | 28b90713 | tools/E2E/lib/savecheck.selftest.js, 28b90713.jsonl:5721 | T708(처음 T695 로 적음) | S16 K3 | S16 K3 | 잡음 |
| 40 | CHECKER | 11-28 16:34:43 | 28b90713 | tools/Harness/verify/judge_lockfile_selftest.py, 28b90713.jsonl:6725 | T688 소비처 확인 | 개선안 20261128162910_SELF | S13 | 잡음 |
| 41 | CHECKER | 11-26 16:03:51 | 43df20fa | tools/Harness/verify/checklist_run.py, 43df20fa.jsonl:779 | 하위 단계 소요 기록 | 개선안 20261126083525_SELF_3 | CheckList 속도 | 잡음 |
| 42 | CHECKER | 11-29 06:51:08 | 4f30164e | tools/Harness/verify/checker_defect_scan.py, 4f30164e.jsonl:4174 | 모르는 옵션에 스캔이 도는 결함 | 세션 발견 | S13 R281(뒤 추가) | 못 잡음 |
| 43 | CHECKER | 11-26 17:56:24 | dd2cfcda | tools/Harness/verify/run_verify.py, dd2cfcda.jsonl:2128 | 차례 실행 소요 기록 | 개선안 20261126155824_SELF(세션 보고 dd2cfcda.jsonl:2356) | VMO 목적 원장 | 잡음 |
| 44 | DISCOVER | 11-29 06:46:17 | 4f30164e | tools/Harness/verify/improve_discover.py, 4f30164e.jsonl:4042 | CHANGELOG 설명 줄을 남은 일로 셈 | 세션 발견 | D1 자체 점검 없음 | 못 잡음 |
| 45 | DISCOVER | 11-29 06:46:20 | 4f30164e | tools/Harness/verify/improve_discover.py, 4f30164e.jsonl:4043 | CHANGELOG 설명 줄을 남은 일로 셈 | 세션 발견 | D1 자체 점검 없음 | 못 잡음 |
| 46 | DISCOVER | 11-29 06:46:23 | 4f30164e | tools/Harness/verify/improve_discover.py, 4f30164e.jsonl:4044 | CHANGELOG 설명 줄을 남은 일로 셈 | 세션 발견 | D1 자체 점검 없음 | 못 잡음 |
| 47 | DISCOVER | 11-29 06:51:03 | 4f30164e | tools/Harness/verify/improve_discover.py, 4f30164e.jsonl:4172 | 모르는 옵션에 스캔이 도는 결함 | 세션 발견 | S13 R281(뒤 추가) | 못 잡음 |
| 48 | DISCOVER | 11-29 06:51:12 | 4f30164e | tools/Harness/verify/session_work_scan.py, 4f30164e.jsonl:4176 | 모르는 옵션에 스캔이 도는 결함 | 세션 발견 | S13 R281(뒤 추가) | 못 잡음 |
| 49 | DISCOVER | 11-29 06:50:03 | dd2cfcda | tools/Harness/rules/improve_discover_ignore.csv, dd2cfcda.jsonl:7706 | 예외 행 빼기 | 사용자 지시 | D6(사유 빈 행만 봄) | 못 잡음 |
| 50 | LOCKFACTS | 11-27 11:07:42 | 0af975be | tools/Harness/prompts/vmo_work_lockfacts.md, 0af975be.jsonl:73654 | LOCKFACTS 영역 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 51 | LOCKFACTS | 11-28 21:56:30 | 28b90713 | tools/Harness/verify/lockfacts_scan.py, 28b90713.jsonl:7541 | T720 | 세션 발견 | 잠금 L5(뒤 추가) | 못 잡음 |
| 52 | LOCKFACTS | 11-28 21:56:37 | 28b90713 | tools/Harness/verify/lockfacts_scan.py, 28b90713.jsonl:7555 | T720 | 세션 발견 | 잠금 L5(뒤 추가) | 못 잡음 |
| 53 | LOCKFACTS | 11-28 21:56:38 | 28b90713 | tools/Harness/verify/lockfacts_scan.py, 28b90713.jsonl:7556 | T720 | 세션 발견 | 잠금 L5(뒤 추가) | 못 잡음 |
| 54 | LOCKFACTS | 11-28 21:56:45 | 28b90713 | tools/Harness/verify/lockfacts_scan.py, 28b90713.jsonl:7557 | T720 | 세션 발견 | 잠금 L5(뒤 추가) | 못 잡음 |
| 55 | LOCKFACTS | 11-29 06:51:01 | 4f30164e | tools/Harness/verify/lockfacts_scan.py, 4f30164e.jsonl:4171 | 모르는 옵션에 스캔이 도는 결함 | 세션 발견 | S13 R281(뒤 추가) | 못 잡음 |
| 56 | VM | 11-26 08:19:04 | 0af975be | tools/VibeManager/test/t_chain_args.js, 0af975be.jsonl:59626 | 체인 단계 인자 누락 | 사용자 지시 | S2(시험 추가 전 없음) | 못 잡음 |
| 57 | VM | 11-26 16:06:23 | 0af975be | tools/VibeManager/orch-checkerscan.js, 0af975be.jsonl:66744 | S16 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 58 | VM | 11-26 16:07:11 | 0af975be | tools/VibeManager/test/t_checkerscan.js, 0af975be.jsonl:66790 | S16 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 59 | VM | 11-26 16:23:40 | 0af975be | tools/VibeManager/orch-consult.js, 0af975be.jsonl:67075 | VMO 컨설팅 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 60 | VM | 11-26 16:24:29 | 0af975be | tools/VibeManager/test/t_orch_consult.js, 0af975be.jsonl:67141 | VMO 컨설팅 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 61 | VM | 11-26 18:20:52 | 0af975be | tools/VibeManager/orch-afterwork.js, 0af975be.jsonl:70504 | 작업 종료 뒤 자동 진행 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 62 | VM | 11-26 18:21:23 | 0af975be | tools/VibeManager/orch-vision.js, 0af975be.jsonl:70535 | 작업 종료 뒤 자동 진행 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 63 | VM | 11-26 18:21:48 | 0af975be | tools/VibeManager/orch-vision.js, 0af975be.jsonl:70544 | 작업 종료 뒤 자동 진행 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 64 | VM | 11-26 18:22:09 | 0af975be | tools/VibeManager/test/t_orch_afterwork.js, 0af975be.jsonl:70551 | 작업 종료 뒤 자동 진행 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 65 | VM | 11-26 18:32:58 | 0af975be | tools/VibeManager/orch-history.js, 0af975be.jsonl:70739 | 감지기 추가 절 오판 | 개선안 20261126183040_SELF | S9 | 잡음 |
| 66 | VM | 11-26 18:33:01 | 0af975be | tools/VibeManager/orch-usercheck.js, 0af975be.jsonl:70740 | 감지기 추가 절 오판 | 개선안 20261126183040_SELF | S9 | 잡음 |
| 67 | VM | 11-26 18:33:53 | 0af975be | tools/VibeManager/orch-history.js, 0af975be.jsonl:70798 | 감지기 추가 절 오판 | 개선안 20261126183040_SELF | S9 | 잡음 |
| 68 | VM | 11-27 10:57:31 | 0af975be | tools/VibeManager/orch-checkerscan.js, 0af975be.jsonl:73358 | 잠금, 세션 작업 이어받기 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 69 | VM | 11-27 10:57:43 | 0af975be | tools/VibeManager/orch-checkerscan.js, 0af975be.jsonl:73374 | 잠금, 세션 작업 이어받기 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 70 | VM | 11-27 10:57:45 | 0af975be | tools/VibeManager/orch-checkerscan.js, 0af975be.jsonl:73375 | 잠금, 세션 작업 이어받기 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 71 | VM | 11-27 11:09:22 | 0af975be | tools/VibeManager/orch-sessionwork.js, 0af975be.jsonl:73678 | 잠금, 세션 작업 이어받기 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 72 | VM | 11-27 11:10:23 | 0af975be | tools/VibeManager/orch-sessionwork.js, 0af975be.jsonl:73745 | 잠금, 세션 작업 이어받기 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 73 | VM | 11-27 11:20:39 | 0af975be | tools/VibeManager/orch-sessionwork.js, 0af975be.jsonl:74018 | 잠금, 세션 작업 이어받기 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 74 | VM | 11-30 09:56:01 | 0af975be | tools/VibeManager/orch-busy.js, 0af975be.jsonl:76171 | 작업 중 파일 확인, BATCH JOB, 병렬 반영 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 75 | VM | 11-30 09:56:19 | 0af975be | tools/VibeManager/test/t_orch_busy.js, 0af975be.jsonl:76172 | 작업 중 파일 확인, BATCH JOB, 병렬 반영 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 76 | VM | 11-30 09:57:52 | 0af975be | tools/VibeManager/orch-batch.js, 0af975be.jsonl:76205 | 작업 중 파일 확인, BATCH JOB, 병렬 반영 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 77 | VM | 11-30 09:58:17 | 0af975be | tools/VibeManager/test/t_orch_batch.js, 0af975be.jsonl:76206 | 작업 중 파일 확인, BATCH JOB, 병렬 반영 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 78 | VM | 11-30 10:25:14 | 0af975be | tools/VibeManager/test/t_orch_wave.js, 0af975be.jsonl:76665 | 작업 중 파일 확인, BATCH JOB, 병렬 반영 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 79 | VM | 11-24 08:55:38 | 1a09d305 | tools/VibeManager/test/t_orch_ccwork.js, 1a09d305.jsonl:5919 | Claude Code 이력, AI 한도, History Console 시험 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 80 | VM | 11-24 08:56:01 | 1a09d305 | tools/VibeManager/test/t_orch_ccwork.js, 1a09d305.jsonl:5967 | Claude Code 이력, AI 한도, History Console 시험 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 81 | VM | 11-24 11:00:21 | 1a09d305 | tools/VibeManager/test/t_orch_ailimit.js, 1a09d305.jsonl:6668 | Claude Code 이력, AI 한도, History Console 시험 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 82 | VM | 11-24 20:05:10 | 1a09d305 | tools/VibeManager/test/t_hist_console.js, 1a09d305.jsonl:11754 | Claude Code 이력, AI 한도, History Console 시험 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 83 | VM | 11-26 16:14:23 | 43df20fa | tools/VibeManager/CHANGELOG.md, 43df20fa.jsonl:918 | CHANGELOG 절 기록(S-A, sqllog_calls) | 사용자 지시 | 기록 파일(결함 아님) | 해당없음 |
| 84 | VM | 11-26 16:28:02 | 43df20fa | tools/VibeManager/CHANGELOG.md, 43df20fa.jsonl:1127 | CHANGELOG 절 기록(S-A, sqllog_calls) | 사용자 지시 | 기록 파일(결함 아님) | 해당없음 |
| 85 | VM | 11-26 16:42:22 | 43df20fa | tools/VibeManager/CHANGELOG.md, 43df20fa.jsonl:1268 | CHANGELOG 절 기록(S-A, sqllog_calls) | 사용자 지시 | 기록 파일(결함 아님) | 해당없음 |
| 86 | VM | 11-26 17:07:12 | 43df20fa | tools/VibeManager/CHANGELOG.md, 43df20fa.jsonl:1579 | CHANGELOG 절 기록(S-A, sqllog_calls) | 사용자 지시 | 기록 파일(결함 아님) | 해당없음 |
| 87 | VM | 11-26 18:27:10 | 4f30164e | tools/VibeManager/test/t_session_continue.js, 4f30164e.jsonl:619 | 종료 hook 범위 시험 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 88 | VM | 11-26 18:27:27 | 4f30164e | tools/VibeManager/test/t_session_continue.js, 4f30164e.jsonl:634 | 종료 hook 범위 시험 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 89 | VM | 11-26 18:27:29 | 4f30164e | tools/VibeManager/test/t_session_continue.js, 4f30164e.jsonl:635 | 종료 hook 범위 시험 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 90 | VM | 11-26 18:27:53 | 4f30164e | tools/VibeManager/test/t_session_continue.js, 4f30164e.jsonl:650 | 종료 hook 범위 시험 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 91 | VM | 11-26 19:00:53 | 4f30164e | tools/VibeManager/test/t_auto_improve_stop.js, 4f30164e.jsonl:1284 | 종료 hook 범위 시험 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 92 | VM | 11-27 10:41:42 | 4f30164e | tools/VibeManager/orch-usercheck.js, 4f30164e.jsonl:1640 | 절전 뒤 거짓 사건(U27) | 세션 발견, 사건 20261126_214226_R12_ALL | S13 | 잡음 |
| 93 | VM | 11-27 10:45:18 | 4f30164e | tools/VibeManager/orch-watch.js, 4f30164e.jsonl:1817 | 절전 뒤 R4, R5 거짓 사건 | 세션 발견 | 거짓 사건 판정 없음 | 못 잡음 |
| 94 | VM | 11-27 10:45:20 | 4f30164e | tools/VibeManager/orch-watch.js, 4f30164e.jsonl:1818 | 절전 뒤 R4, R5 거짓 사건 | 세션 발견 | 거짓 사건 판정 없음 | 못 잡음 |
| 95 | VM | 11-27 10:45:23 | 4f30164e | tools/VibeManager/orch-watch.js, 4f30164e.jsonl:1819 | 절전 뒤 R4, R5 거짓 사건 | 세션 발견 | 거짓 사건 판정 없음 | 못 잡음 |
| 96 | VM | 11-27 10:45:25 | 4f30164e | tools/VibeManager/orch-watch.js, 4f30164e.jsonl:1820 | 절전 뒤 R4, R5 거짓 사건 | 세션 발견 | 거짓 사건 판정 없음 | 못 잡음 |
| 97 | VM | 11-27 10:45:26 | 4f30164e | tools/VibeManager/orch-watch.js, 4f30164e.jsonl:1821 | 절전 뒤 R4, R5 거짓 사건 | 세션 발견 | 거짓 사건 판정 없음 | 못 잡음 |
| 98 | VM | 11-27 10:45:27 | 4f30164e | tools/VibeManager/orch-watch.js, 4f30164e.jsonl:1822 | 절전 뒤 R4, R5 거짓 사건 | 세션 발견 | 거짓 사건 판정 없음 | 못 잡음 |
| 99 | VM | 11-27 10:46:03 | 4f30164e | tools/VibeManager/test/t_orch_watch.js, 4f30164e.jsonl:1850 | 절전 뒤 R4, R5 거짓 사건 | 세션 발견 | 거짓 사건 판정 없음 | 못 잡음 |
| 100 | VM | 11-27 10:47:59 | 4f30164e | tools/VibeManager/orchestra.js, 4f30164e.jsonl:1971 | 어두운 테마 칸 색(U12) | 사용자 지적 U12 | S13(감지기 없음) | 못 잡음 |
| 101 | VM | 11-27 10:48:02 | 4f30164e | tools/VibeManager/history.js, 4f30164e.jsonl:1973 | 어두운 테마 칸 색(U12) | 사용자 지적 U12 | S13(감지기 없음) | 못 잡음 |
| 102 | VM | 11-27 10:54:50 | 4f30164e | tools/VibeManager/flow-panel.js, 4f30164e.jsonl:2255 | 어두운 테마 칸 색(U12) | 사용자 지적 U12 | S13(감지기 없음) | 못 잡음 |
| 103 | VM | 11-27 10:54:52 | 4f30164e | tools/VibeManager/menu-view.js, 4f30164e.jsonl:2256 | 어두운 테마 칸 색(U12) | 사용자 지적 U12 | S13(감지기 없음) | 못 잡음 |
| 104 | VM | 11-27 10:54:53 | 4f30164e | tools/VibeManager/prompt-panel.js, 4f30164e.jsonl:2257 | 어두운 테마 칸 색(U12) | 사용자 지적 U12 | S13(감지기 없음) | 못 잡음 |
| 105 | VM | 11-30 09:10:45 | 4f30164e | tools/VibeManager/CHANGELOG.md, 4f30164e.jsonl:4943 | CHANGELOG 절 기록(S6 오판) | 세션 발견 | S6 자체 점검 없음 | 못 잡음 |
| 106 | VM | 11-26 17:14:01 | 8a8d6c8b | tools/VibeManager/quick-tpl.js, 8a8d6c8b.jsonl:1066 | 체인 단계 틀 | 개선안 20261126164547_SELF | VMO 컨설팅 | 잡음 |
| 107 | VM | 11-26 17:14:50 | 8a8d6c8b | tools/VibeManager/test/t_quick_tpl.js, 8a8d6c8b.jsonl:1089 | 체인 단계 틀 | 개선안 20261126164547_SELF | VMO 컨설팅 | 잡음 |
| 108 | VM | 11-26 17:16:23 | 8a8d6c8b | tools/VibeManager/test/t_quick_tpl.js, 8a8d6c8b.jsonl:1155 | 체인 단계 틀 | 개선안 20261126164547_SELF | VMO 컨설팅 | 잡음 |
| 109 | VM | 11-26 17:16:26 | 8a8d6c8b | tools/VibeManager/test/t_quick_tpl.js, 8a8d6c8b.jsonl:1156 | 체인 단계 틀 | 개선안 20261126164547_SELF | VMO 컨설팅 | 잡음 |
| 110 | VM | 11-26 17:22:44 | 8a8d6c8b | tools/VibeManager/test/t_quick_tpl.js, 8a8d6c8b.jsonl:1284 | 체인 단계 틀 | 개선안 20261126164547_SELF | VMO 컨설팅 | 잡음 |
| 111 | VM | 11-26 17:22:46 | 8a8d6c8b | tools/VibeManager/test/t_quick_tpl.js, 8a8d6c8b.jsonl:1285 | 체인 단계 틀 | 개선안 20261126164547_SELF | VMO 컨설팅 | 잡음 |
| 112 | VM | 11-26 17:25:48 | 8a8d6c8b | tools/VibeManager/test/t_backup_push.js, 8a8d6c8b.jsonl:1425 | Source Backup 검사 시험 | 개선안 20261126165225_INC | R 사건 | 잡음 |
| 113 | VM | 11-26 18:08:04 | 8a8d6c8b | tools/VibeManager/test/t_quick_tpl.js, 8a8d6c8b.jsonl:1849 | 체인 단계 틀 시험 | 개선안 20261126164547_SELF | VMO 컨설팅 | 잡음 |
| 114 | VM | 11-26 18:08:13 | 8a8d6c8b | tools/VibeManager/test/t_quick_tpl.js, 8a8d6c8b.jsonl:1861 | 체인 단계 틀 시험 | 개선안 20261126164547_SELF | VMO 컨설팅 | 잡음 |
| 115 | VM | 11-27 10:46:38 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:2608 | U17, U28 감지기 | 세션 발견 | S13 | 못 잡음 |
| 116 | VM | 11-27 10:47:25 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:2648 | U17, U28 감지기 | 세션 발견 | S13 | 못 잡음 |
| 117 | VM | 11-27 10:47:58 | 8a8d6c8b | tools/VibeManager/test/t_usercheck_u17_u28.js, 8a8d6c8b.jsonl:2663 | U17, U28 감지기 | 세션 발견 | S13 | 못 잡음 |
| 118 | VM | 11-27 10:55:59 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:2776 | VMW 작업 목록 누락(U17 후속) | 세션 발견 | S13 U17 | 못 잡음 |
| 119 | VM | 11-27 10:56:20 | 8a8d6c8b | tools/VibeManager/test/t_job_list.js, 8a8d6c8b.jsonl:2786 | VMW 작업 목록 누락(U17 후속) | 세션 발견 | S13 U17 | 못 잡음 |
| 120 | VM | 11-27 10:57:12 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:2846 | U28 표시값 보고 | 세션 발견 | S13 U28 | 못 잡음 |
| 121 | VM | 11-27 10:57:23 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:2855 | U28 표시값 보고 | 세션 발견 | S13 U28 | 못 잡음 |
| 122 | VM | 11-27 10:57:30 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:2868 | U28 표시값 보고 | 세션 발견 | S13 U28 | 못 잡음 |
| 123 | VM | 11-27 10:57:50 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:2892 | U28 표시값 보고 | 세션 발견 | S13 U28 | 못 잡음 |
| 124 | VM | 11-27 10:58:09 | 8a8d6c8b | tools/VibeManager/test/t_usercheck_u17_u28.js, 8a8d6c8b.jsonl:2901 | U28 표시값 보고 | 세션 발견 | S13 U28 | 못 잡음 |
| 125 | VM | 11-27 11:06:21 | 8a8d6c8b | tools/VibeManager/test/t_job_list.js, 8a8d6c8b.jsonl:3035 | 작업 목록 깨짐 상태 글자 시험 | 세션 발견 | S13 U17 | 못 잡음 |
| 126 | VM | 11-27 11:19:12 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:3372 | U21 반영 실패 집계 오판 | 사건 20261127_104631_R12_ALL | S13 U21 | 잡음 |
| 127 | VM | 11-27 11:19:28 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:3387 | U21 반영 실패 집계 오판 | 사건 20261127_104631_R12_ALL | S13 U21 | 잡음 |
| 128 | VM | 11-27 11:20:07 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:3410 | U21 반영 실패 집계 오판 | 사건 20261127_104631_R12_ALL | S13 U21 | 잡음 |
| 129 | VM | 11-27 14:01:10 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:3912 | U30 오탐 | S13|U30 사건 | S13 U30(오탐) | 증상만 |
| 130 | VM | 11-27 19:59:39 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:4351 | 중단 기록 보충(U13) | S13|U13 사건 | S13 U13 | 잡음 |
| 131 | VM | 11-27 19:59:40 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:4352 | 중단 기록 보충(U13) | S13|U13 사건 | S13 U13 | 잡음 |
| 132 | VM | 11-27 19:59:49 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:4365 | 중단 기록 보충(U13) | S13|U13 사건 | S13 U13 | 잡음 |
| 133 | VM | 11-27 20:00:01 | 8a8d6c8b | tools/VibeManager/test/t_job_runner.js, 8a8d6c8b.jsonl:4383 | 중단 기록 보충(U13) | S13|U13 사건 | S13 U13 | 잡음 |
| 134 | VM | 11-27 20:00:27 | 8a8d6c8b | tools/VibeManager/orch-usercheck.js, 8a8d6c8b.jsonl:4405 | 중단 기록 보충(U13) | S13|U13 사건 | S13 U13 | 잡음 |
| 135 | VM | 11-25 13:39:08 | a18c192b | tools/VibeManager/test/t_lk_job.js, a18c192b.jsonl:3239 | VMW 업무 시험(LOOKUP, 속도 점검) | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 136 | VM | 11-25 14:13:04 | a18c192b | tools/VibeManager/test/t_perf_job.js, a18c192b.jsonl:3804 | VMW 업무 시험(LOOKUP, 속도 점검) | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 137 | VM | 11-26 17:39:23 | d1e7f3cd | tools/VibeManager/test/t_s1_ctrl.js, d1e7f3cd.jsonl:22349 | S1 제어 문자 검사 | 세션 발견 | S1(뒤 추가) | 못 잡음 |
| 138 | VM | 11-26 19:00:32 | d1e7f3cd | tools/VibeManager/test/t_gate_fe_page.js, d1e7f3cd.jsonl:23675 | 시험이 사건 파일을 남김 | 세션 발견 | S2(시험 부산물 안 봄) | 못 잡음 |
| 139 | VM | 11-26 20:56:40 | d1e7f3cd | tools/VibeManager/test/t_s2_slow.js, d1e7f3cd.jsonl:25004 | S2 느린 시험 기록 | 세션 발견 | S2 | 못 잡음 |
| 140 | VM | 11-26 21:29:29 | d1e7f3cd | tools/VibeManager/test/t_s10_grow.js, d1e7f3cd.jsonl:25153 | S10 로그 증가 속도 | 세션 발견 | S10 | 못 잡음 |
| 141 | VM | 11-27 10:09:56 | d1e7f3cd | tools/VibeManager/test/t_s1_undef.js, d1e7f3cd.jsonl:26757 | S1 정의 안 된 이름 | 세션 발견, 09:50 실행 오류 | S1(뒤 추가) | 못 잡음 |
| 142 | VM | 11-27 11:07:02 | d1e7f3cd | tools/VibeManager/test/run_all.js, d1e7f3cd.jsonl:27856 | 시험 실행기 예외 끝부분 기록 | 세션 발견 | S2 | 못 잡음 |
| 143 | VM | 11-27 11:07:24 | d1e7f3cd | tools/VibeManager/test/t_run_all_errtail.js, d1e7f3cd.jsonl:27867 | 시험 실행기 예외 끝부분 기록 | 세션 발견 | S2 | 못 잡음 |
| 144 | VM | 11-27 11:07:48 | d1e7f3cd | tools/VibeManager/test/run_all.js, d1e7f3cd.jsonl:27889 | 시험 실행기 예외 끝부분 기록 | 세션 발견 | S2 | 못 잡음 |
| 145 | VM | 11-27 11:18:56 | d1e7f3cd | tools/VibeManager/orch-usercheck.js, d1e7f3cd.jsonl:28165 | U21 반영 실패 집계 오판 | 사건 20261127_104631_R12_ALL | S13 U21 | 잡음 |
| 146 | VM | 11-27 11:19:13 | d1e7f3cd | tools/VibeManager/test/t_orch_usercheck.js, d1e7f3cd.jsonl:28186 | U21 반영 실패 집계 오판 | 사건 20261127_104631_R12_ALL | S13 U21 | 잡음 |
| 147 | VM | 11-26 15:58:26 | e0c530f6 | tools/VibeManager/orch-usercheck.js, e0c530f6.jsonl:809 | 사용자 판단 대기 안을 방치로 셈 | 세션 발견 | S13 U11 | 못 잡음 |
| 148 | VM | 11-30 11:07:20 | f9277565 | tools/VibeManager/vq-route.js, f9277565.jsonl:355 | 검증 쿼리 회신 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 149 | VM | 11-30 11:08:13 | f9277565 | tools/VibeManager/test/t_vq_route.js, f9277565.jsonl:376 | 검증 쿼리 회신 신설 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 150 | VM | 11-26 17:29:48 | fb1fbaaf | tools/VibeManager/orch-selfcheck.js, fb1fbaaf.jsonl:1784 | AS-IS 소스 수정 금지 조건 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 151 | VM | 11-26 17:37:05 | fb1fbaaf | tools/VibeManager/orch-agent.js, fb1fbaaf.jsonl:2023 | 컨설팅 결과 경로와 답 기록 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 152 | VM | 11-26 17:37:37 | fb1fbaaf | tools/VibeManager/orch-agent.js, fb1fbaaf.jsonl:2064 | 컨설팅 결과 경로와 답 기록 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 153 | VM | 11-26 17:37:39 | fb1fbaaf | tools/VibeManager/orch-agent.js, fb1fbaaf.jsonl:2065 | 컨설팅 결과 경로와 답 기록 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 154 | VM | 11-26 18:15:27 | fb1fbaaf | tools/VibeManager/orchestra.js, fb1fbaaf.jsonl:2799 | 컨설팅 진행 표시 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 155 | VM | 11-26 18:24:44 | fb1fbaaf | tools/VibeManager/orch-consult.js, fb1fbaaf.jsonl:2955 | 컨설팅 역할과 스킬 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 156 | VM | 11-26 18:24:45 | fb1fbaaf | tools/VibeManager/orch-consult.js, fb1fbaaf.jsonl:2956 | 컨설팅 역할과 스킬 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 157 | VM | 11-26 18:24:47 | fb1fbaaf | tools/VibeManager/orch-consult.js, fb1fbaaf.jsonl:2957 | 컨설팅 역할과 스킬 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 158 | VM | 11-26 18:24:48 | fb1fbaaf | tools/VibeManager/orch-consult.js, fb1fbaaf.jsonl:2958 | 컨설팅 역할과 스킬 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 159 | VM | 11-26 18:24:50 | fb1fbaaf | tools/VibeManager/orch-consult.js, fb1fbaaf.jsonl:2959 | 컨설팅 역할과 스킬 | 사용자 지시 | 없음(기능 추가) | 해당없음 |
| 160 | VM | 11-26 18:25:40 | fb1fbaaf | tools/VibeManager/test/t_orch_consult_roles.js, fb1fbaaf.jsonl:2979 | 컨설팅 역할과 스킬 | 사용자 지시 | 없음(기능 추가) | 해당없음 |

## 4. CHANGELOG 절 대조

2026-11-23 22:22 뒤 절 447개. VMO 자가 보완 절 284개는 처음 알린 곳이 VMO 이고 잡음이라 묶음. 아래는 사람 세션 절 163개
판정 규칙: 제목이나 첫 3줄에 있는 개선안 파일이 존재하면 잡음. 없으면 사용자 줄이 있는 절은 사용자 지시, 나머지는 세션 발견. 못 잡음은 제목에 결함, 오류, 누락, 오판, 오탐, 실패, 보완, 깨짐, 멈춤이 있는 절. 절마다 원문을 다시 읽어 확정하지 않음. 맡은 점검은 절 본문에 나온 자가진단 번호

| CHANGELOG 줄 | 일자 | 절 | 처음 알린 곳 | 맡은 점검 | 판정 |
|---|---|---|---|---|---|
| CHANGELOG.md:76 | 11-30 | CheckList 와 상관없는 작업에서 건수 현황판이 나오는 결함 (2026-11-30 17:59) | 사용자 지시 | 절에 점검 번호 없음 | 못 잡음 |
| CHANGELOG.md:116 | 11-30 | VMO 상황판 '지금 실행 중'에 BATCH JOB 카드 (2026-11-30) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:120 | 11-30 | VMW 단순 문서 업무 동시 10개, 카드 진도와 경과, 실행 중 카드로 목록 이동 (2026-11-30) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:148 | 11-30 | VMW 화면 목록에서 쓰지 않는 메뉴 제외 (2026-11-30 13:52) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:245 | 11-30 | Workbench History 기본 = 이 화면만 (2026-11-30 12:09) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:257 | 11-30 | VMO 상황판 BATCH JOB 위치 (2026-11-30 11:37) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:260 | 11-30 | VMW 실행 중 작업 줄 (2026-11-30 11:28) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:264 | 11-30 | 검증 쿼리 요청 빠른 회신 (2026-11-30 11:15) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:272 | 11-30 | VMO 역할 추가: 생성기 추가와 속도 개선 (2026-11-30 11:08) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:276 | 11-30 | 📐 UI 설계서 명칭에서 TO-BE 뺌 (2026-11-30) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:279 | 11-30 | 탐지기가 없던 도구 영역과 세션에 남은 일을 VMO 로 옮김 (2026-11-30 10:41) | 사용자 지시 | S16 | 해당없음(요청) |
| CHANGELOG.md:286 | 11-30 | VMW 업무 📐 TO-BE UI 설계서 (2026-11-30 10:37) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:298 | 11-30 | BATCH JOB(범위 확정, 플랜, 진행, 마무리), 순차·병렬 선택, 작업 중인 파일 확인, CheckList 속도 탐지기 (2026-11-30 10:33 | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:313 | 11-30 | S-W 세션: FE 5173 개발 서버 CPU 가 쉬는 동안에도 높으면 VMO 알림(R16) (2026-11-30 09:41) | VMO 개선안 20261130092537_SELF | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:321 | 11-30 | S-Z 세션 32차: 반복 수정 집계와 진단 사다리, 개선안 상태 판정(개선안 4건) (2026-11-30 09:18) | VMO 개선안 20261130090551_SELF 외 3건 | S9 | 잡음 |
| CHANGELOG.md:329 | 11-30 | S-Z 세션 31차: 변경 기록의 남은 일 나누기 오판(괄호 안, 게이트 통과 절, 낱말 나열) (2026-11-30 09:18) | 세션 발견 | S6 | 못 잡음 |
| CHANGELOG.md:337 | 11-30 | S-Y 세션: VMO 자동 절의 승인 줄과 변경 줄을 남은 일로 세던 오판 (2026-11-30 09:10) | 세션 발견 | S6 | 못 잡음 |
| CHANGELOG.md:345 | 11-30 | S-W 세션: VMW 상세 칸의 산출물 링크를 키보드로 열기 (2026-11-30 09:10) | VMO 개선안 20261129140136_VISION | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:366 | 11-30 | S-Z 세션 30차: 자가진단 항목, 개선안 대기 문구, 삭제 이력에 보이는 일자를 Windows 형식으로 (2026-11-30 07:27) | VMO 개선안 20261130071226_SELF | S3 S6 S7 S8 | 잡음 |
| CHANGELOG.md:374 | 11-30 | S-Y 세션: Console AI 작업 판의 단계 이름과 판 제목에 마우스를 올리면 전체 이름 표시 (2026-11-30 07:25) | VMO 개선안 20261130071224_SELF | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:388 | 11-30 | S-Z 세션 29차: 진단 사다리에서 상위 3개 밖으로 밀린 반복 수정 묶음이 resolved 로 닫히던 결함 (2026-11-30 06:56) | VMO 개선안 20261130063643_SELF | S9 | 잡음 |
| CHANGELOG.md:404 | 11-30 | S-Y 세션: 개선안 검증 항목 분리에서 'date 실행값' 문장과 '미실행.' 조각이 반영 뒤 확인으로 남던 결함 (2026-11-30 06:54) | VMO 개선안 20261130063644_SELF 외 3건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:481 | 11-29 | VMO 보완 S-Z 28차: 반영 전 게이트 S2 재사용 지문에 빠진 시험 읽기 파일 추가 (2026-11-29 23:02) | VMO 개선안 20261129213255_SELF | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:504 | 11-29 | S-Z 27차: 반영 전 준비 확인이 표시 없는 새 파일 대상을 막던 결함 + 자가진단 S6 같은 문구 1줄 묶음 (2026-11-29 21:35) | VMO 개선안 20261129210411_VISION | S6 | 잡음 |
| CHANGELOG.md:512 | 11-29 | S-C: 검사기 보완 뒤 재측정 대기 = 화면, 대상으로 나눔(T691) + 화면 순서를 자가진단 S16 에 1줄 표시 (2026-11-29 21:29) | VMO 개선안 20261129210408_VISION 외 1건 | S16 | 잡음 |
| CHANGELOG.md:611 | 11-29 | VMW 화면 카드와 Flow 보드 칸을 Tab, Enter, Space 로 열고 초점 테두리 표시 (S-W, 2026-11-29 14:57) | VMO 개선안 20261129140136_VISION | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:703 | 11-29 | S-Z 26차: 변경 기록 설명 줄의 건수 변화와 줄 이름을 미확인으로 세지 않음 (2026-11-29 07:20) | VMO 개선안 20261129070312_SELF | S6 S13 | 잡음 |
| CHANGELOG.md:710 | 11-29 | 시험 실행기 run_all.js CPU 우선순위 낮춤 (2026-11-29 07:00) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:723 | 11-29 | S-Y: 탐지기 6개가 모르는 옵션에도 스캔을 돌려 결과 파일을 덮어쓰던 결함 (2026-11-29 06:53) | 세션 발견 | 잠금, 사실 탐지 | 못 잡음 |
| CHANGELOG.md:732 | 11-29 | S-Y: 발굴 D1 이 CHANGELOG 설명 줄 속 낱말을 남은 일로 세던 결함 (2026-11-29 06:48) | 세션 발견 | 절에 점검 번호 없음 | 못 잡음 |
| CHANGELOG.md:739 | 11-29 | S-Z 25차: 진행 기록의 끝난 남은 일 2건과 run.ps1 실행 대기 3건을 발굴 예외로 등록 (2026-11-29 06:47) | VMO 개선안 20261129062612_SELF | 잠금, 사실 탐지 | 잡음 |
| CHANGELOG.md:748 | 11-29 | S-Y: 자가 보완 CHANGELOG 절의 창 로드 미확인 문구와 고친 파일 목록 정리 (2026-11-29 06:40) | VMO 개선안 20261129062846_SELF 외 1건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:756 | 11-29 | S-Z 24차: 변경 기록 '반영 뒤 확인 N건:' 묶음을 미확인 1건으로 셈 (2026-11-29 06:39) | VMO 개선안 20261129062848_SELF | S6 | 잡음 |
| CHANGELOG.md:868 | 11-28 | S-Z 23차: 자가진단 S8 창 다시 로드 대기 경고와 12시간 재알림 (2026-11-28 20:48) | VMO 개선안 20261128203645_SELF | S8 | 잡음 |
| CHANGELOG.md:911 | 11-28 | 묶음 S-W: '지금 올림 점검' 단추를 다시 그릴 때마다 연결, 작업 종료 뒤 개선안 이어 진행 대상을 VM 환경설정 항목으로 (2026-11-28 16:4 | VMO 개선안 20261128162908_SELF 외 1건 | S8 S13 | 잡음 |
| CHANGELOG.md:919 | 11-28 | 묶음 S-Y: 사건 개선안이 자동 반영 기준을 통과하면 '자동 반영 순서 대기'로 적고 사건을 조치 중(담당 자동 반영)으로 둠 (2026-11-28 16:4 | VMO 개선안 20261128162907_SELF | S13 | 잡음 |
| CHANGELOG.md:991 | 11-28 | S-Z 22차: 대상에 tools/Harness/verify/, tools/Harness/rules/ 가 있는 안은 반영 게이트에 엔진 자기점검(engine_ | VMO 개선안 20261128093534_SELF | 잠금, 사실 탐지 | 잡음 |
| CHANGELOG.md:999 | 11-28 | 묶음 S-W: session_work_scan.py selftest 를 시험용 영역 목록으로 (2026-11-28 10:00) | VMO 개선안 20261128093534_SELF | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1061 | 11-28 | 묶음 S-W: 보완 대상 발굴 예외 2행(끝난 미확인, DB 원래 로직·배치 호출 사람 확인) (2026-11-28 02:58) | VMO 개선안 20261128024111_SELF 외 1건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1067 | 11-28 | 묶음 S-Y: 보완 대상 발굴 D7 제외 조건에 탐지기 설명문 인용과 개선안 변경 전/후 문장 추가 (2026-11-28 02:57) | VMO 개선안 20261128024110_SELF | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1073 | 11-28 | S-C 18차: DMF0021 수정 단추 권한·기간 칸 머리 값, DMF0020·DMF0021 콤보 변경 칸 검사 예외 (2026-11-28 02:57) | VMO 개선안 20261128023949_SELF_2 외 1건 | 잠금, 사실 탐지 | 잡음 |
| CHANGELOG.md:1109 | 11-27 | S-C 17차: DMF0021 편집 시작 칸 조건 평가 재료 없음 예외 (2026-11-27 21:04) | VMO 개선안 20261127203716_SELF | 잠금, 사실 탐지 | 잡음 |
| CHANGELOG.md:1116 | 11-27 | 사람 세션 작업 수집: 결함 기록에 없는 T번호 제외, T번호를 고친 곳 영역에만 붙임 · ANALYSIS 영역 = human (2026-11-27 21:02 | VMO 개선안 20261127204146_SELF 외 1건 | S13 | 잡음 |
| CHANGELOG.md:1123 | 11-27 | 묶음 S-Y: 보완 대상 발굴 D7 기간 적용, 끝난 보고와 탐지기 설명문 제외, 사람 확인 대상 예외 4행 (2026-11-27 21:02) | VMO 개선안 20261127203856_SELF 외 1건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1151 | 11-27 | 창 응답 없음으로 끝난 작업의 중단 기록 보충(job.cut), U13 이 그 줄을 중단으로 셈 (2026-11-27 20:05) | 세션 발견 | S13 | 확인 필요 |
| CHANGELOG.md:1160 | 11-27 | S-Z 21차: 자가진단 S4 가 도구 등록부 미등록만 찾으면 inventory_check.py --write-registry 로 등록부 갱신 (2026-11 | VMO 개선안 20261127190521_VISION | S4 | 잡음 |
| CHANGELOG.md:1189 | 11-27 | S-C 16차: K2 남은 5행(T709) (2026-11-27 16:38) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:1199 | 11-27 | S-C 15차: K3 남은 25행 문구(T708) (2026-11-27 16:30) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:1229 | 11-27 | U30 미검증 해소 없이 재측정 감지기: 체인 '문서 1판' 단계(--docs)를 측정에서 뺌 (2026-11-27 14:06) | 세션 발견 | S8 S13 | 확인 필요 |
| CHANGELOG.md:1250 | 11-27 | S-C 14차: VMO 개선안 20261127130848_SELF_3 발굴 예외 4행 (2026-11-27 13:25) | VMO 개선안 20261127130848_SELF_3 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1255 | 11-27 | S-C 13차: VMO 개선안 3건(17화면 잠금 사실 · session_work_scan 2건) (2026-11-27 13:22) | VMO 개선안 20261127130848_SELF_2 외 2건 | 잠금, 사실 탐지 | 잡음 |
| CHANGELOG.md:1264 | 11-27 | S-C 12차: VMO 개선안 2건 잠금 원자 해석(T693·T694) (2026-11-27 13:17) | VMO 개선안 20261127130639_SELF | S16 | 잡음 |
| CHANGELOG.md:1271 | 11-27 | S-C 11차: 검사기 판정 결함 묶음 K5·D1 신규행·K2·K3 (T690·T691·T692) (2026-11-27 13:12) | 세션 발견 | S16 | 못 잡음 |
| CHANGELOG.md:1282 | 11-27 | S-Z 20차: DB MODE 에서 nscm-fe, nscm-be 대상 안은 승인해도 반영 전 사본 없이 멈춤 (2026-11-27 13:02) | VMO 개선안 20261126223020_SELF_2 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1290 | 11-27 | S-Z 19차: 자가진단 S10 이 크기 상한 없이 쓰는 서버 로그를 알려 줌 (2026-11-27 12:39) | VMO 개선안 20261126164445_VISION_2 | S10 | 잡음 |
| CHANGELOG.md:1298 | 11-27 | S-C 10차: _trace.spec.ts 잠금 규칙 파일 이름 일치 · T688·T689 켬 (2026-11-27 12:36) | 사용자 지시 | 잠금, 사실 탐지 | 해당없음(요청) |
| CHANGELOG.md:1314 | 11-27 | 묶음 S-W: VMW, Workbench CheckList 진행에 1판 목표 대비 경과 막대 (2026-11-27 12:05) | VMO 개선안 20261127114237_VISION | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1324 | 11-27 | S-Z 18차: CheckList 시간 효과 집계에 1판 전 중지 표시, VM 체인 밖 CheckList 포함 (2026-11-27 11:54) | VMO 개선안 20261127114235_VISION 외 1건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1338 | 11-27 | S-Z 17차: 창 종료로 끊긴 반영은 다시 대기, hook·settings 대상은 세션 반영 필요로 돌림 (2026-11-27 11:33) | VMO 개선안 20261126172039_SELF 외 1건 | S13 | 잡음 |
| CHANGELOG.md:1347 | 11-27 | U21 반영 실패 집계에서 같은 안이 나중에 반영 완료된 실패 제외 (2026-11-27 11:24) | VMO 개선안 20261126172039_SELF 외 1건 | S13 | 잡음 |
| CHANGELOG.md:1353 | 11-27 | VMO S16 보완 대상 발굴 확장: 작업 영역 엔진 · 사람 세션 작업 이어받기 · 발굴 D1~D7 (2026-11-27 11:25) | 사용자 지시 | S16 | 못 잡음 |
| CHANGELOG.md:1362 | 11-27 | 작업 종료 이어가기 후보에 자가진단 실패 추가 (2026-11-27 11:18) | VMO 개선안 20261127105120_SELF | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1368 | 11-27 | S-Z 16차: 반영 파일 집합 1회 계산(applySet), 설치 폴더 복사에서 다른 작업 변경 뺌 (2026-11-27 11:16) | VMO 개선안 20261127104158_SELF | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1375 | 11-27 | 묶음 S-W: user_checks.json U12, U26 고친 기록과 화면 확인 표시 (2026-11-27 11:14) | 세션 발견 | 절에 점검 번호 없음 | 확인 필요 |
| CHANGELOG.md:1382 | 11-27 | 시험 전체 실행기: 예외로 끝난 시험의 stderr 끝부분 기록 (2026-11-27 11:14) | 세션 발견 | S2 | 확인 필요 |
| CHANGELOG.md:1388 | 11-27 | 묶음 S-W: VMW 작업 목록 '기록 깨짐' 상태 글자, 열기 알림 (2026-11-27 11:13) | 세션 발견 | S3 | 못 잡음 |
| CHANGELOG.md:1396 | 11-27 | S-Z 15차: 묶음 표기 제목의 삭제 안도 삭제 안으로 판정, 삭제 안의 없는 대상은 준비 실패 아님 (2026-11-27 11:06) | VMO 개선안 20261126223020_SELF_2 외 1건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1405 | 11-27 | 묶음 S-W 후속: VMW 작업 목록 누락 보완, 상황판 AI 한도 표시값 보고 (2026-11-27 11:05) | 세션 발견 | S13 | 못 잡음 |
| CHANGELOG.md:1413 | 11-27 | VMO S16 잠금 사실 해석 결함 탐지·진단 추가 (2026-11-27 11:01) | 사용자 지시 | S16 | 못 잡음 |
| CHANGELOG.md:1421 | 11-27 | S-Z 14차: Overall Review 문장 규칙 판정 = 효력 뒤 잔량 0, 새 위반 24시간 안 정리 (2026-11-27 10:56) | VMO 개선안 20261127103943_SELF 외 2건 | S11 | 잡음 |
| CHANGELOG.md:1428 | 11-27 | S-C 9차: 본체 파일이 여럿인 화면 잠금 규칙(T688·T689) · 시험 파일 보완 전까지 꺼 둠 (2026-11-27 10:55) | 사용자 지시 | S16 | 못 잡음 |
| CHANGELOG.md:1437 | 11-27 | 묶음 S-W: 사용자 지적 감지기 U17 jobListShown, U28 aiUsageShown (2026-11-27 10:54) | 세션 발견 | 절에 점검 번호 없음 | 확인 필요 |
| CHANGELOG.md:1448 | 11-27 | 실행 기록 해석 공용 모듈 orch-evkind.js (2026-11-27 10:53) | VMO 개선안 20261127104156_SELF | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1455 | 11-27 | 묶음 S-Y 2차: 절전 뒤 거짓 사건(U27, R4, R5), History 칸 테마 색(U12), 파일 탭 Ctrl+A 범위(U26) (2026-11-27 | 세션 발견 | 절에 점검 번호 없음 | 확인 필요 |
| CHANGELOG.md:1466 | 11-27 | S-Z 13차: 구조 개선 뒤 L4 올림을 재발 서명 기준으로 교체 (2026-11-27 10:48) | VMO 개선안 20261127103944_SELF 외 2건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1473 | 11-27 | S-Z 12차: 구조 개선안 재발 서명(recurSig) 저장과 소급 (2026-11-27 10:34) | VMO 개선안 20261127102322_SELF 외 3건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1480 | 11-27 | VM 고정 문구 쓰기 시점 문장 규칙 경고 hook (2026-11-27 10:28) | VMO 개선안 20261126172039_SELF 외 1건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1486 | 11-27 | S-Z 11차: 변경 절 종류에 같은 방식 반영(propagate) 추가, 결함 절 고친 파일 구분 (2026-11-27 10:19) | VMO 개선안 20261127095034_SELF 외 1건 | S13 | 잡음 |
| CHANGELOG.md:1493 | 11-27 | S1 정의 안 된 이름 검사 켬 (2026-11-27 10:18) | 사용자 지시 | S1 S12 | 해당없음(요청) |
| CHANGELOG.md:1497 | 11-27 | 타임라인 분 단추 오류, S1 정의 안 된 이름 검사(기본 꺼짐) (2026-11-27 10:16) | 세션 발견 | S1 | 못 잡음 |
| CHANGELOG.md:1505 | 11-27 | VMO Overall Review 카드 갱신 오류 'p is not defined' (2026-11-27 10:04) | VMO 개선안 20261126182424_SELF | S5 | 잡음 |
| CHANGELOG.md:1526 | 11-27 | 검사기 결함 탐지기 오탐 2종: 다른 행 인용 묶음, '검사기 한계 아님' (2026-11-27 01:20) | VMO 개선안 20261127011428_SELF | S16 | 잡음 |
| CHANGELOG.md:1540 | 11-27 | U11 반영 실패 방치 판정에서 사용자 판단 대기 안 제외 (2026-11-27 00:47) | VMO 개선안 20261126153056_SELF | S13 | 잡음 |
| CHANGELOG.md:1546 | 11-27 | S-C 8차: DMF0042 CheckList 결과로 폼 저장형 생성기·실행기 보완 (2026-11-27 00:44) | 세션 발견 | 절에 점검 번호 없음 | 못 잡음 |
| CHANGELOG.md:1564 | 11-26 | S-Z 10차: 설치 폴더에 직접 복사한 분석 모듈을 정기 점검 때 다시 읽음 (2026-11-26 22:56) | VMO 개선안 20261126001528_VISION | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1577 | 11-26 | U21 반영 실패 집계에서 고친 안이 반영 완료된 실패 제외 (2026-11-26 22:38) | VMO 개선안 20261126223020_SELF 외 4건 | S13 | 잡음 |
| CHANGELOG.md:1591 | 11-26 | 중지 원인 '기타' 경로 기록, 점검 도중 VM 파일 변경 회차 사건 보류 (2026-11-26 22:08) | VMO 개선안 20261126214605_REVIEW 외 1건 | S1 S2 S4 S8 | 잡음 |
| CHANGELOG.md:1597 | 11-26 | 자가진단 S10 로그 증가 속도와 가벼운 주기 편입 (2026-11-26 21:30) | 세션 발견 | S10 | 확인 필요 |
| CHANGELOG.md:1603 | 11-26 | 자가진단 S2 오래 걸린 시험 기록 (2026-11-26 20:56) | 세션 발견 | S1 S2 S4 | 확인 필요 |
| CHANGELOG.md:1616 | 11-26 | 묶음 S-Z 9차: 사용자 지적 점검의 세션 기록 다시 읽기 줄임 (2026-11-26 20:50) | 세션 발견 | S4 | 확인 필요 |
| CHANGELOG.md:1624 | 11-26 | 묶음 S-Z 8차: 환경설정 작업 종료 뒤 개선안 이어 진행 항목 (2026-11-26 19:29) | VMO 개선안 20261126192237_SELF | S4 S8 | 잡음 |
| CHANGELOG.md:1632 | 11-26 | 묶음 S-Z 7차: 컨설팅 역할 스킬 찾는 곳 확장 (2026-11-26 19:3x) | VMO 개선안 20261126192238_SELF 외 1건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1640 | 11-26 | 사용자 지적 감지기 U33 consultNoResponse 와 컨설팅 사건 기록 (2026-11-26 19:31) | VMO 개선안 20261126191217_SELF | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1647 | 11-26 | 자동 개선 반복: 재시도 실패 기록, 측정 산출물 집계 제외, 실행 중 삭제 시험, 흔들리던 시험 (2026-11-26 19:18) | VMO 개선안 20261126190705_SELF 외 1건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1656 | 11-26 | 묶음 S-Z 6차: 검사기 결함 탐지 오탐, 설정 정합 hook 키, 계획 원장 쓰기 실패 (2026-11-26 19:11) | VMO 개선안 20261126190221_SELF 외 1건 | S12 | 잡음 |
| CHANGELOG.md:1665 | 11-26 | Claude Code 세션 묶음 S-B 추가: AsisFacts 운영 출력 재생성 (2026-11-26 19:11) | 사용자 지시 | 잠금, 사실 탐지 | 해당없음(요청) |
| CHANGELOG.md:1673 | 11-26 | 시험이 VM 폴더에 사건 파일을 남기던 결함 (2026-11-26 19:07) | 세션 발견 | 절에 점검 번호 없음 | 못 잡음 |
| CHANGELOG.md:1687 | 11-26 | 자동 개선 반복 1차: 맡음 겹침 경고, 시험 재실행, 흔들리던 시험, 첫 점검, 반복 수정 집계 (2026-11-26 18:47) | VMO 개선안 20261126180320_VISION 외 1건 | S9 S15 | 잡음 |
| CHANGELOG.md:1699 | 11-26 | 묶음 S-Z 5차: 반영 전 준비 확인, U21 원인 부류 (2026-11-26 18:42) | VMO 개선안 20261126183411_SELF 외 4건 | 잠금, 사실 탐지 | 잡음 |
| CHANGELOG.md:1708 | 11-26 | 묶음 S-W 3차: AI 한도 기본 100, 첫 실행 지연, 상시 분석 첫 확인, Overall Review 지난 결과 + 턴 종료 자동 이어가기 hook ( | VMO 개선안 20261126182418_SELF | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1720 | 11-26 | 묶음 S-D2 이어가기: 개선안 20261126153056_SELF_2 site_types.json 생성기 (2026-11-26 18:36) | VMO 개선안 20261126153056_SELF_2 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1728 | 11-26 | 작업 종료 뒤 개선 항목 자동 찾기·진행 orch-afterwork.js (2026-11-26 18:31) | 사용자 지시 | S16 | 해당없음(요청) |
| CHANGELOG.md:1735 | 11-26 | 묶음 S-Y: S6 묶음 요약, 반영 지시문 승인 문장, 화면 게이트, 작업 모드 전환 기록, U32 컨설팅 미기동, 개선 세션 자동 이어 진행 (2026-1 | VMO 개선안 20261126180321_VISION 외 2건 | S2 S6 | 잡음 |
| CHANGELOG.md:1747 | 11-26 | 묶음 S-Z 4차: 목적 원장 단계 5, 사용자 세션 개념 변경 등록 (2026-11-26 18:22) | VMO 개선안 20261126180324_SELF 외 1건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1754 | 11-26 | 묶음 S-Z 3차: 목적 원장 단계 2~4, CheckList 1판 단계 원장과 화면 표시, 사다리 대기 표시, 조치 없는 사건 판정 (2026-11-26 1 | VMO 개선안 20261126173844_SELF 외 1건 | S13 | 잡음 |
| CHANGELOG.md:1768 | 11-26 | 제어 문자 검사 추가와 추적 제외 파일 정리 (2026-11-26 17:48) | 세션 발견 | S1 | 확인 필요 |
| CHANGELOG.md:1777 | 11-26 | 묶음 S-Z 2차: CheckList 시간 목적 판정 자료, 점검 모듈 반영 즉시 다시 읽기, 목적 원장 (2026-11-26 17:34) | VMO 개선안 20261126155824_SELF 외 4건 | 잠금, 사실 탐지 | 잡음 |
| CHANGELOG.md:1788 | 11-26 | VMO 고정 문구 문장 규칙 위반 정리 3파일 (2026-11-26 17:34) | 세션 발견 | S1 S11 | 확인 필요 |
| CHANGELOG.md:1796 | 11-26 | Claude Code 세션 묶음 S-C: 폼 저장형 시나리오 범위 밖 확정 15화면 추가 (2026-11-26 17:31) | 사용자 지시 | 잠금, 사실 탐지 | 해당없음(요청) |
| CHANGELOG.md:1801 | 11-26 | Claude Code 세션 묶음 S-C: 폼 저장형 시나리오 범위 밖 확정 16화면 (2026-11-26 17:27) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:1808 | 11-26 | 묶음 S-W 추가: Source Backup commit 자동 정리 끔, push 전 대용량, 제외 경로 검사 (2026-11-26 17:29) | VMO 개선안 20261126165225_INC 외 1건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1817 | 11-26 | 묶음 S-W: 웹뷰 공용 모듈, push 실패 원인 줄, 서버 로그 크기 상한, 체인 단계 틀 (2026-11-26 17:22) | VMO 개선안 20261126164322_SELF 외 1건 | S8 | 잡음 |
| CHANGELOG.md:1831 | 11-26 | Claude Code 세션 묶음 S-C: 폼 저장형 시나리오 생성기 6차, TO-BE 미구현 29건 중 4건 같은 원문 TO-BE 화면으로 연결 (2026-1 | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:1846 | 11-26 | t_orch_agent.js 전체 실행 때만 1건 실패하던 시간 차 보완 (2026-11-26 17:15) | 사용자 지시 | 절에 점검 번호 없음 | 못 잡음 |
| CHANGELOG.md:1853 | 11-26 | Claude Code 세션 묶음 S-C: 폼 저장형 시나리오 생성기 5차, 다른 측정에 맡긴 45건 → 0건 (2026-11-26 17:10) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:1864 | 11-26 | Source Backup 미push 커밋 다시 묶기 (2026-11-26 17:10) | 사용자 지시 | 잠금, 사실 탐지 | 해당없음(요청) |
| CHANGELOG.md:1872 | 11-26 | 묶음 S-Z: 반영 지시문 게이트 목록, 시험 파일 자동 포함, VMO 알림 한곳, 생성기 자체 시험 (2026-11-26 17:08) | VMO 개선안 20261126163554_SELF 외 1건 | S1 S2 S4 S11 | 잡음 |
| CHANGELOG.md:1883 | 11-26 | Source Backup 에 영상이 계속 들어가던 제외 규칙 보완 (2026-11-26 17:05) | 세션 발견 | 절에 점검 번호 없음 | 못 잡음 |
| CHANGELOG.md:1890 | 11-26 | 반복 수정 집계 오판 보완과 쓰기 재시도 확대 (2026-11-26 16:57) | VMO 개선안 20261126164445_VISION_5 외 4건 | S13 S15 | 잡음 |
| CHANGELOG.md:1898 | 11-26 | Claude Code 세션 묶음 S-C: 폼 저장형 시나리오 생성기 4차, 표본 없는 7화면 = TO-BE 미구현 판정 (2026-11-26 16:56) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:1907 | 11-26 | Claude Code 세션 묶음 S-B 추가: AsisFacts 의미 분석 모듈별 로그 (2026-11-26 16:54) | VMO 개선안 20261125173941_SELF | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1914 | 11-26 | harness-gen-context 발동 조건 축소 · 폴더 판정 3단계 (2026-11-26 16:49) | VMO 개선안 20261126164445_VISION_5 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1920 | 11-26 | VMO 개선안 R244, R248, R251 3건 (2026-11-26 16:45) | VMO 개선안 20261126162413_SELF 외 1건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:1928 | 11-26 | Claude Code 세션 묶음 S-C: 폼 저장형 시나리오 생성기 3차, 측정 보류 20건 → 0건 (2026-11-26 16:41) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:1942 | 11-26 | VMO 컨설팅 검토 기동 · Overall Review 패널 '컨설팅' 버튼 (2026-11-26 16:4x) | 사용자 지시 | S2 | 해당없음(요청) |
| CHANGELOG.md:1949 | 11-26 | sqllog_calls.py 큰 PARAMS 를 DB 안에서 줄여 받음 (2026-11-26 16:27) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:1960 | 11-26 | VMW 작업 끝 알림 결함과 파일 쓰기 일시 실패 보완 (2026-11-26 16:26) | 세션 발견 | 절에 점검 번호 없음 | 못 잡음 |
| CHANGELOG.md:1973 | 11-26 | Claude Code 세션 묶음 S-C: 폼 저장형 시나리오 생성기 2차 패턴, 38화면 보류 0건 (2026-11-26 16:25) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:1982 | 11-26 | VMO 컨설팅 검토 신설 · AI 주간 한도 멈춤 기준 100% (2026-11-26 16:25) | 사용자 지시 | 절에 점검 번호 없음 | 못 잡음 |
| CHANGELOG.md:1989 | 11-26 | VMO 목적 확대: 검사기 판정 결함 자가진단(S16) · 기능 추가·UI MODE 준비·UI/UX 추천 · 승인 기준 완화 (2026-11-26 16:20) | 사용자 지시 | S16 | 못 잡음 |
| CHANGELOG.md:1999 | 11-26 | VMO 오판 1건 보완과 오래 열린 사건 정리 (2026-11-26 16:18) | VMO 개선안 20261120181921_SELF_5 | S4 S8 | 잡음 |
| CHANGELOG.md:2009 | 11-26 | Claude Code 세션 묶음 S-B: VMO 미반영 개선안 10건 처리 (2026-11-26 16:14) | VMO 개선안 20261125150348_SELF 외 2건 | 잠금, 사실 탐지 | 잡음 |
| CHANGELOG.md:2024 | 11-26 | VMO 미반영 개선안 병렬 보완: 묶음 S-A 검사 하네스 12건 (2026-11-26 16:14) | VMO 개선안 20261124021155_SELF_2 외 1건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:2042 | 11-26 | Claude Code 세션 묶음 S-C: 폼 저장형 시나리오 생성기 form_scen_gen.py (2026-11-26 16:05) | VMO 개선안 20261126153056_SELF_3 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:2059 | 11-26 | VMO 미반영 개선안 병렬 보완: 묶음 S-D2 7건 (2026-11-26 15:56) | VMO 개선안 20261125205714_SELF 외 1건 | S8 S13 | 잡음 |
| CHANGELOG.md:2074 | 11-26 | VMO 미반영 개선안 병렬 보완: 조정과 묶음 D1 9건 (2026-11-26 15:51) | 사용자 지시 | 절에 점검 번호 없음 | 못 잡음 |
| CHANGELOG.md:2090 | 11-26 | Claude Code 세션 묶음 S-C: VMO 미반영 개선안 3건 처리 (2026-11-26 15:40) | VMO 개선안 20261126153055_SELF_2 외 2건 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:2181 | 11-26 | CheckList 체인 소요 개선 2~7 (2026-11-26 10:06) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2228 | 11-26 | CheckList 체인 6·7단계 인자 누락 수정 (2026-11-26 08:20) | 사용자 지시 | S8 | 못 잡음 |
| CHANGELOG.md:2411 | 11-26 | Workbench FLOW 탭 스크롤 (2026-11-26) | 세션 발견 | 절에 점검 번호 없음 | 확인 필요 |
| CHANGELOG.md:2463 | 11-25 | VMW 작업을 연결한 Workbench 에서도 중지 (2026-11-25) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2478 | 11-25 | 계획한 구현을 다 끝낸 뒤 시험 규칙 (2026-11-25) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2574 | 11-25 | VMW ⏱ BATCHJOB 속도 점검 · ⏱ UI 속도 점검 업무 추가(2026-11-25 14:17) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2598 | 11-25 | VMW 🔀 LOOKUP 이관 업무 추가(2026-11-25 13:44) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2733 | 11-25 | VMO 반영 실패 되돌림의 새 파일 판단 보완(2026-11-25) | VMO 개선안 20261124012049_SELF_3 | 절에 점검 번호 없음 | 잡음 |
| CHANGELOG.md:2836 | 11-25 | 🔎 CheckList 미검증 2단계 구조(2026-11-25) | 사용자 지시 | S8 | 해당없음(요청) |
| CHANGELOG.md:2844 | 11-25 | VMW AI 실행 로그 이름 콜론 제거(2026-11-25) | 세션 발견 | 절에 점검 번호 없음 | 확인 필요 |
| CHANGELOG.md:2925 | 11-24 | History Console = 실행 때 Console 창 녹화 재생 (2026-11-24 21:39) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2931 | 11-24 | 클라우드 패키지 = 이관 목록 링크 · History Console = 다시 보기 (2026-11-24 21:20) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2937 | 11-24 | Workbench History Task = 그 실행의 Console (2026-11-24 20:09) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2943 | 11-24 | VMO AI 주간 한도 = 10분 조회 + 마지막 정상 값 유지 (2026-11-24 17:55) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2950 | 11-24 | VMO AI 주간 한도 원천 = Claude 사용량 조회(1분) (2026-11-24 16:48) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2957 | 11-24 | VM 소개 자료 목적, 추진 배경, 차별점, 예상 효과 · VMO AI 주간 한도 1분 다시 읽기 (2026-11-24 16:42) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2963 | 11-24 | VM 소개 자료 작성자 = MARISOFT 고정 (2026-11-24 16:28) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2967 | 11-24 | VMW 업무 'VM 소개 자료' 추가 (2026-11-24 16:15) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2975 | 11-24 | 운영자 매뉴얼 '변경 필요' 표시 (2026-11-24 14:12) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2979 | 11-24 | 운영자 매뉴얼 본문/부록 재구성, TO-BE 변경 장, 흐름 선 경로, 프로세스 왼쪽 목록, 제목 한 줄 (2026-11-24 14:11) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:2988 | 11-24 | 운영자 매뉴얼 그림, 표 일괄 보완 + 전체 프로세스 맵 (2026-11-24 13:53) | 사용자 지시 | 절에 점검 번호 없음 | 못 잡음 |
| CHANGELOG.md:2997 | 11-24 | 클라우드 이관 패키지 제공 때 VS Code 편집기와 탐색기가 패키지 README 를 가리킴 (2026-11-24 12:04) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:3008 | 11-24 | 운영자 매뉴얼 생성 규칙 = 확정 구성 15장 + 부록(생성은 안 함) (2026-11-24 11:27) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:3027 | 11-24 | VMO: AI 주간 한도 90% 이상이면 자가진단, 보완 멈춤(작업 모니터링은 계속) (2026-11-24 11:04) | 사용자 지시 | 절에 점검 번호 없음 | 못 잡음 |
| CHANGELOG.md:3061 | 11-24 | VMW 새 업무 🛠 운영자 매뉴얼(양식 구조 + 분석 자료 흐름과 운영 절차) (2026-11-24 10:15) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |
| CHANGELOG.md:3100 | 11-24 | VMO 승인 기준 = VM 로직 큰 변화만 · Claude Code 작업 이력을 사용자 수정사항으로 학습 (2026-11-24 09:01) | 사용자 지시 | 절에 점검 번호 없음 | 해당없음(요청) |

건수: 못 잡음 23, 해당없음(요청) 49, 잡음 78, 확인 필요 13

## 5. DMF0045 34칸의 값 출처와 남은 54칸

- 34칸 = edit_expect.csv 17칸, edit_expect_sheets.csv 17칸의 기존 행. 막는 문장은 EditButton:545, 556(DMF0045_ShipmentRequest.cs:545, 556). lock_rules.csv 6행, 8행이 칸 미해석(UNRESOLVED)
- FrozenCnt: cs:449 에서 0, cs:515 에서 SHIP_FROZEN 칸(DefColumns.ShipFrozen, cs:101) 값을 넣고, cs:518~533 에서 0 이 아니면 D_ 칸을 세어 j - iStartCol 로 바꿈. iStartCol 은 LAST_UPDATED_BY 다음 칸(cs:448). TO_SITE 가 - 인 행은 앞 행 값을 이어 씀(cs:513~516)
- SHIP_FROZEN 값: AS-IS SP dbo.DMF0045_GET_SHIPMENT_REQUEST 1915줄 ISNULL(FZ.SHIP_FROZEN,0). FZ = SCM_MST_SITE(VALID_YN = Y, DIVISION_ID 와 FROM_SITE 로 조인, dbmeta_dbo_SCM_ADM_DB_SCRIPT_BACKUP.csv:938~941). SP 변경일 2026-09-02 18:15:09
- AS-IS 개발 DB 조회 2026-11-30 22:40:24(읽기): SCM_MST_SITE.SHIP_FROZEN 은 int, NULL 허용, CHECK 제약 0개. VALID_YN = Y 2,723행 중 NULL 2,624, 0 이 11, 1~56 이 88, 음수 0행
- 결론: 조회 시점 값으로는 FrozenCnt 가 음수인 행이 없음. 제약이 없어 음수 입력을 막지 못함. 운영 DB 값은 조회하지 않음
- 0 이상이면 545, 556 문장은 iStartCol + 1 칸부터라 고정 칸 16개는 이 두 문장에 걸리지 않음. 반영은 하지 않았음(후속 안 F2)

남은 UNKNOWN(재측정 2026-11-30 22:4x, Doc/asisfacts/screens/*/edit_expect*.csv)

| 화면 | 파일 | 칸 수 | 칸 | 행 구분 |
|---|---|---|---|---|
| DMF0045 | edit_expect.csv 2~18행, edit_expect_sheets.csv 2~18행 | 34 | DIVISION_ID, ITEM_ID, NICK_NAME, FROM_SITE, TO_SITE, TEAM_NAME_KO, END_CUSTOMER, PROJECT_CODE, INCOTERMS, FCST_TYPE, TR_MODE, BOD_ID, SHIP_FROZEN, MEASURE, MEASURE_COLOR, LAST_UPDATED_BY, 동적 기간 칸 | 기존 행 |
| DMF0021 | edit_expect.csv 65~68행 | 8 | TEAM_INCHARGE, KWH_CELL, KWH_MODULE, KWH_PACK | 기존, 신규 |
| DMF0049 | edit_expect.csv 45~48행 | 8 | CUTOFF_YYYYMMDD, BIZ_TYPE_NAME, DMS_CUSTOMER, ETC_DESCR | 기존, 신규 |
| DMF0020 | edit_expect.csv 28~29행 | 4 | DEPT_NAME_KO, BIZ_TYPE | 기존, 신규 |
| 합 | | 54 | S-B 10:06 보고 값과 같음 | |

전체 UNKNOWN 은 90칸. 나머지 36칸은 DMF0082 신규 행(T684, _checker_defects.md:881)

## 6. 못 잡은 유형과 보완할 탐지기

| 번호 | 유형 | 근거 | 지금 탐지 | 보완 |
|---|---|---|---|---|
| F1 | 개선안 반영 편집을 사람 편집으로 셈 | 3절 개선안 편집 15회, session_work_scan.py:197 | 없음 | done 기록의 파일 이름과 새 시험 파일을 반영으로 셈 |
| F2 | 칸 시작 값이 데이터인 잠금 문장 | 5절, facts_lockrules.py 2094줄 | L4 가 묶음만 냄 | 시작 칸 하한이 iStartCol + 1 이상임을 증명하는 해석. 0 이상 근거(SP 원문, 데이터)를 규칙 파일에 적음 |
| F3 | TO-BE 화면 사실 멈춤과 사전 작업 성공 오판 | T669, T670, _checker_defects.md:866, 867. *_scan.py 와 improve_discover.py 에 tobefacts 0건(22:4x grep) | 없음 | Pack 시각과 _index.csv 열, 종료 코드를 보는 탐지 |
| F4 | 원장 증거의 색 코드(ESC) 글자 | 0af975be.jsonl:70174, 70184. 원장 13화면 ESC 300개(22:4x 실측), checker_defect_scan.py 에 해당 종류 없음 | 없음 | S16 종류 K7 추가. 원장은 다음 판정 때 바뀌는지 확인 필요 |
| F5 | 해소 원장 닫힘과 원장 판정 불일치(T705~T707) | _checker_defects.md:899~901. *_scan.py 에 unverified_worklist 0건(22:4x grep) | 없음 | 닫힌 행의 실행 시각과 원장 결과를 대조하는 종류 |
| F6 | 탐지기 자체 오탐과 옵션 사고 | T692, T709, 3절 D1 설명 줄 3회, U30, 모르는 옵션 4회(R281 은 11-29 07:03 뒤) | 잠금은 L5. S16, D1 은 없음 | 예외와 종류마다 표본으로 자체 점검 |
| F7 | 절전 구간 거짓 사건 | 3절 93~99번 | 없음 | 반영됨(orch-watch.js). 추가 안 함 |
| F8 | 상세 시트 진입 사실 없음 | T662, T663, _checker_defects.md:859, 860 | 없음 | sheet_nav.json 없는 다중 시트 화면을 세는 종류 |
| F9 | session_work.json 에서 T번호가 빠짐 | 2절 목록 밖 번호, session_work_scan.py:462 | 없음 | 12개 상한으로 빠진 건수를 totals 에 적음 |

## 7. 미확인

- 1절의 결과는 세션 답변 인용. S-A, S-B, S-C, S-W, S-Y, S-Z 는 요청 117건의 추림 전체를 읽음. 요청마다 마지막 답변 5건까지만 있어 그 앞 답변은 읽지 않음
- 0af975be, d1e7f3cd 는 추림에서 남은 일 문장만 기계로 골라 읽음. 부록 가의 문장이 뒤 턴에서 닫혔는지는 문장마다 대조하지 않음
- 4절 판정은 제목 규칙으로 붙임
- 3절의 맡은 점검은 지금 탐지기 이름 기준
- 운영 DB 의 SHIP_FROZEN 값

## 부록 가. 0af975be, d1e7f3cd 의 앞선 턴 남은 일 문장

요청마다 마지막 답변에서 session_work_scan.py open_sent 로 고름. 앞 = 2026-11-23 22:22 전. 세 묶음은 건수만 적고 그 밖 문장은 적음

| 세션 | 구간 | 묶음 | 건수 |
|---|---|---|---|
| 0af975be | 앞 | 그 밖 | 148 |
| 0af975be | 앞 | 창 다시 로드, VS Code 실화면 | 14 |
| 0af975be | 앞 | 안 함 보고(커밋·수정·삭제 하지 않음) | 61 |
| 0af975be | 앞 | 다음 CheckList, 실측 뒤 확인 | 18 |
| 0af975be | 최근 | 그 밖 | 43 |
| 0af975be | 최근 | 안 함 보고(커밋·수정·삭제 하지 않음) | 44 |
| 0af975be | 최근 | 다음 CheckList, 실측 뒤 확인 | 13 |
| 0af975be | 최근 | 창 다시 로드, VS Code 실화면 | 5 |
| d1e7f3cd | 앞 | 그 밖 | 48 |
| d1e7f3cd | 앞 | 창 다시 로드, VS Code 실화면 | 25 |
| d1e7f3cd | 앞 | 다음 CheckList, 실측 뒤 확인 | 9 |
| d1e7f3cd | 앞 | 안 함 보고(커밋·수정·삭제 하지 않음) | 1 |
| d1e7f3cd | 최근 | 그 밖 | 30 |
| d1e7f3cd | 최근 | 다음 CheckList, 실측 뒤 확인 | 5 |
| d1e7f3cd | 최근 | 창 다시 로드, VS Code 실화면 | 8 |
| d1e7f3cd | 최근 | 안 함 보고(커밋·수정·삭제 하지 않음) | 5 |

| 세션 | 구간 | 요청 | 일시 | 원문 줄 | 문장 |
|---|---|---|---|---|---|
| 0af975be | 앞 | 1 | 2026-11-10 17:07 | 0af975be.jsonl:63 | "제한 초기화" 기능이 Fable 한도에 어떻게 적용되는지는 확인하지 못했습니다. 이 기능에 대한 공식 설명을 이번에 조회하지 않았기 때문에, 된다·안 된다를 추측으로 말씀드리지 않겠습니다. |
| 0af975be | 앞 | 1 | 2026-11-10 17:07 | 0af975be.jsonl:63 | "제한 초기화"를 누르면 Fable 전용 한도가 풀리는지, 전체 한도만 풀리는지는 미확인입니다. |
| 0af975be | 앞 | 2 | 2026-11-10 17:09 | 0af975be.jsonl:103 | 초기화 횟수, 대상 플랜 목록, 초기화 후에도 Fable 50% 상한이 적용되는지는 공식 문서에 나와 있지 않습니다(미확인). |
| 0af975be | 앞 | 3 | 2026-11-11 19:15 | 0af975be.jsonl:150 | 다만 개별 스킬이 모두 동기화되는지는 확인하지 않았습니다 |
| 0af975be | 앞 | 4 | 2026-11-11 19:16 | 0af975be.jsonl:186 | 다만 "find skills" 자체는 카탈로그에 없어서 그 스킬로는 확인하지 못했습니다. |
| 0af975be | 앞 | 21 | 2026-11-12 13:46 | 0af975be.jsonl:1026 | 전체 솔루션 빌드(AS-IS 재현)는 아직 하지 않았습니다. |
| 0af975be | 앞 | 23 | 2026-11-12 13:53 | 0af975be.jsonl:1200 | 다만 빌드가 그 프로젝트까지 가기 전에 멈춰서 실제로는 확인하지 못했습니다. |
| 0af975be | 앞 | 25 | 2026-11-12 14:06 | 0af975be.jsonl:1508 | `04.WSL/GSCM.SSP.Plan.WSL`   CS0006   참조하는 `GSCM.SSP.Plan.dll`이 없음(앞 단계 실패의 연쇄로 보이나 미확인) |
| 0af975be | 앞 | 26 | 2026-11-12 14:19 | 0af975be.jsonl:1649 | 필요한 FarPoint DLL이 트리 안에 실제로 있는지는 아직 확인하지 않았습니다. |
| 0af975be | 앞 | 28 | 2026-11-12 15:29 | 0af975be.jsonl:1794 | AS-IS를 실제로 띄워 디자인과 동작을 확인하는 것은, 가능한지 아직 모릅니다. 지금까지 확인한 것은 "컴파일이 된다"까지이고, 실행은 시험하지 않았습니다. |
| 0af975be | 앞 | 28 | 2026-11-12 15:29 | 0af975be.jsonl:1794 | 실행하려면 아래 세 가지가 풀려야 하는데, 모두 미확인입니다. |
| 0af975be | 앞 | 29 | 2026-11-12 15:33 | 0af975be.jsonl:1880 | 하지만 AS-IS 웹 서버에 이 PC에서 닿지 않아 그 이후 화면은 확인하지 못했습니다. 로그인은 시도하지 않았습니다. |
| 0af975be | 앞 | 29 | 2026-11-12 15:33 | 0af975be.jsonl:1880 | 원인은 확인하지 못했습니다 |
| 0af975be | 앞 | 29 | 2026-11-12 15:33 | 0af975be.jsonl:1880 | AS-IS 화면은 웹 서비스(`04.WSL`)를 거쳐 DB를 조회하는데, 그 웹 서버가 사내망이나 VPN 안에 있는 것으로 보입니다(추정, 미확인). |
| 0af975be | 앞 | 31 | 2026-11-12 15:39 | 0af975be.jsonl:2067 | AS-IS 웹 서비스를 이 PC에 띄웠고, Launcher를 로컬 주소로 실행해 로그인 창을 띄워 두었습니다. 로그인 이후 동작은 아직 확인되지 않았습니다. |
| 0af975be | 앞 | 31 | 2026-11-12 15:39 | 0af975be.jsonl:2067 | 아직 확인되지 않은 것 |
| 0af975be | 앞 | 32 | 2026-11-12 15:44 | 0af975be.jsonl:2124 | 화면에 뜬 오류 문구 자체는 제가 확인하지 못했습니다. |
| 0af975be | 앞 | 39 | 2026-11-12 15:52 | 0af975be.jsonl:2414 | 로그인 후 메뉴가 뜨는지는 아직 확인되지 않았습니다. |
| 0af975be | 앞 | 39 | 2026-11-12 15:52 | 0af975be.jsonl:2414 | 지난 로그인 때 30초를 넘긴 이유는 확인하지 못했습니다. |
| 0af975be | 앞 | 41 | 2026-11-12 15:58 | 0af975be.jsonl:2477 | 이 구버전들의 평가판이 지금도 동작하는지, 기간이 얼마인지는 설치해 봐야 확인됩니다(미확인) |
| 0af975be | 앞 | 43 | 2026-11-12 16:02 | 0af975be.jsonl:2591 | 정식 인증인지 평가판인지는 제가 확인하지 못했습니다. |
| 0af975be | 앞 | 46 | 2026-11-12 16:18 | 0af975be.jsonl:2748 | 이제 화면을 열어 보셔도 됩니다. 라이선스 오류 없이 화면이 열리는지는 아직 확인되지 않았습니다. |
| 0af975be | 앞 | 46 | 2026-11-12 16:18 | 0af975be.jsonl:2748 | `lc.exe` 실패 2건의 원인은 아직 확인하지 않았습니다. |
| 0af975be | 앞 | 46 | 2026-11-12 16:18 | 0af975be.jsonl:2748 | Launcher는 실행하지 않았습니다. |
| 0af975be | 앞 | 47 | 2026-11-12 16:23 | 0af975be.jsonl:2845 | 화면이 실제로 열리는지는 아직 확인되지 않았습니다. |
| 0af975be | 앞 | 50 | 2026-11-12 16:28 | 0af975be.jsonl:3116 | Launcher를 다시 시작하지 않아도 새 DLL이 반영되는지는 확인하지 않았습니다. |
| 0af975be | 앞 | 54 | 2026-11-12 16:42 | 0af975be.jsonl:3393 | 서버는 다시 띄웠지만(16:47, 서비스 응답 200), SSP0021이 실제로 열리는지는 아직 확인되지 않았습니다. |
| 0af975be | 앞 | 59 | 2026-11-12 16:54 | 0af975be.jsonl:3556 | 화면이 실제로 열리는지는 아직 확인되지 않았습니다. |
| 0af975be | 앞 | 67 | 2026-11-12 17:44 | 0af975be.jsonl:4280 | 다만 플랜에 있던 두 가지(원장 행 추가, 차등 검증 인자 자동 주입)는 허위 FAIL 위험 때문에 일부러 하지 않았습니다. |
| 0af975be | 앞 | 69 | 2026-11-12 17:55 | 0af975be.jsonl:4487 | 남은 것은 P5입니다. |
| 0af975be | 앞 | 70 | 2026-11-12 17:58 | 0af975be.jsonl:4620 | 기본 조건만으로는 조회되지 않은 것으로 보이며 원인은 미확인 |
| 0af975be | 앞 | 71 | 2026-11-12 18:09 | 0af975be.jsonl:4641 | 신호가 없는 화면은 기본 조건만으로는 조회가 실행되지 않은 것으로 보이며, 원인은 아직 확인하지 않았습니다. |
| 0af975be | 앞 | 72 | 2026-11-12 18:21 | 0af975be.jsonl:4663 | DMF0005, DMF0020, DMF0021, DMF0042, DMF0048, DMF0072   필수 표시 없음   원인 미확인 |
| 0af975be | 앞 | 74 | 2026-11-12 18:36 | 0af975be.jsonl:4911 | 이 34개는 원인을 아직 확인하지 못했습니다. |
| 0af975be | 앞 | 74 | 2026-11-12 18:36 | 0af975be.jsonl:4911 | 왜 비어 있는지(오늘 날짜에 계획이 없어서인지)는 DB에서 확인하지 않았습니다. |
| 0af975be | 앞 | 75 | 2026-11-12 21:18 | 0af975be.jsonl:5823 | 이 31개의 원인은 대화상자 문구와 채움 기록까지만 확인했고, 화면별 원인 조사는 아직 하지 않았습니다. |
| 0af975be | 앞 | 76 | 2026-11-13 04:26 | 0af975be.jsonl:6118 | SCP0095·SCP0100 열기 실패와 FP00631 "시스템 오류"는 원인을 확인하지 못했습니다(05:10 집계). |
| 0af975be | 앞 | 78 | 2026-11-13 05:24 | 0af975be.jsonl:6277 | 열기 실패 3개: DMF0081(프로시저가 개발 DB에 없음), SCP0095, SCP0100(원인 미확인) |
| 0af975be | 앞 | 79 | 2026-11-13 05:26 | 0af975be.jsonl:6429 | TO-BE 건수 기록의 정의 차이인지 실제 데이터 차이인지는 아직 확인하지 않았습니다. |
| 0af975be | 앞 | 80 | 2026-11-13 05:33 | 0af975be.jsonl:6489 | SCP0111의 Plan date가 반영되지 않은 원인은 아직 확인하지 않았습니다. |
| 0af975be | 앞 | 80 | 2026-11-13 05:33 | 0af975be.jsonl:6489 | 같은 조건 화면에서 건수가 1씩 다른 문제도 미확인 상태 그대로입니다. |
| 0af975be | 앞 | 81 | 2026-11-13 05:38 | 0af975be.jsonl:6611 | 컨트롤 값은 바뀌지만 화면이 조회 때 다른 내부 값을 쓰는 것으로 보이며, 원인은 확인하지 않았습니다. |
| 0af975be | 앞 | 82 | 2026-11-13 05:54 | 0af975be.jsonl:6658 | 다만 같은 조건인데 건수가 크게 다른 화면이 있어, 이 규칙이 모든 화면에서 맞는지는 확인되지 않았습니다. |
| 0af975be | 앞 | 82 | 2026-11-13 05:54 | 0af975be.jsonl:6658 | TO-BE 건수 기록의 정의 차이일 가능성이 있지만 확인하지 않았습니다. |
| 0af975be | 앞 | 84 | 2026-11-13 06:28 | 0af975be.jsonl:6783 | 다만 AS-IS 측정 계정(***)과 TO-BE 검증 계정(***)이 달라, 계정별 사이트 권한 차이일 가능성은 확인하지 않았습니다. |
| 0af975be | 앞 | 85 | 2026-11-13 06:39 | 0af975be.jsonl:6841 | 검증 단계이므로 보완은 하지 않았습니다. |
| 0af975be | 앞 | 85 | 2026-11-13 06:39 | 0af975be.jsonl:6841 | SCP0007   To Site 2,662건, From Site 97건 등   다름 (원인 미확인) |
| 0af975be | 앞 | 87 | 2026-11-13 06:48 | 0af975be.jsonl:6908 | 실제 연결은 아직 하지 않았습니다. |
| 0af975be | 앞 | 88 | 2026-11-13 06:49 | 0af975be.jsonl:6925 | 즉 앞 답변의 A·B 구분은 원래 플랜 범위이고 이미 했어야 할 원장 연결이 남은 것이며, D 구분은 플랜을 넓혀야 하는 부분입니다. |
| 0af975be | 앞 | 95 | 2026-11-13 07:13 | 0af975be.jsonl:7462 | 설치 폴더 반영과 VSIX 재설치는 하지 않았습니다. |
| 0af975be | 앞 | 97 | 2026-11-13 08:42 | 0af975be.jsonl:7682 | 실패 24개: 원인은 아직 확인하지 않았습니다. |
| 0af975be | 앞 | 97 | 2026-11-13 08:42 | 0af975be.jsonl:7682 | 버튼 수와 조회 시간이 달라 지금까지의 속도로 환산하지 않았습니다. |
| 0af975be | 앞 | 98 | 2026-11-13 09:41 | 0af975be.jsonl:7832 | 아직 확인되지 않은 것 |
| 0af975be | 앞 | 101 | 2026-11-13 12:57 | 0af975be.jsonl:7973 | 팝업 쌓임: 재발하지 않았습니다. |
| 0af975be | 앞 | 101 | 2026-11-13 12:57 | 0af975be.jsonl:7973 | 6개와 10개가 각 1회(11:38~11:39) 있었는데, 제목이 붙은 창은 메인 창과 진행 표시 창뿐이었고 나머지 제목 없는 창이 무엇인지는 확인하지 못했습니다. |
| 0af975be | 앞 | 101 | 2026-11-13 12:57 | 0af975be.jsonl:7973 | 정확한 유형별 수는 아직 집계하지 않았습니다. |
| 0af975be | 앞 | 102 | 2026-11-13 12:59 | 0af975be.jsonl:8198 | 다만 사용 중인 Excel 안에 문서가 열리는 경우는 아직 실행으로 확인하지 못했습니다. |
| 0af975be | 앞 | 102 | 2026-11-13 12:59 | 0af975be.jsonl:8198 | 처음 누름에 왜 닫히지 않았는지는 원인 미확인이고, 단추를 직접 누르는 보강으로 해소된 것만 확인했습니다. |
| 0af975be | 앞 | 102 | 2026-11-13 12:59 | 0af975be.jsonl:8198 | 미확인: 12:57처럼 사용 중이신 Excel 안에 문서가 열리는 경우입니다. |
| 0af975be | 앞 | 102 | 2026-11-13 12:59 | 0af975be.jsonl:8198 | 원인 분류는 아직 하지 않았습니다. |
| 0af975be | 앞 | 104 | 2026-11-13 14:32 | 0af975be.jsonl:8508 | 저장·셀 입력·권한별·Division별은 미구현 |
| 0af975be | 앞 | 104 | 2026-11-13 14:32 | 0af975be.jsonl:8508 | 같은 시나리오를 TO-BE에서 실행   미구현 |
| 0af975be | 앞 | 104 | 2026-11-13 14:32 | 0af975be.jsonl:8508 | 팝업·메시지·잠금 등은 미구현 |
| 0af975be | 앞 | 105 | 2026-11-13 14:45 | 0af975be.jsonl:8569 | 이 대조 로직은 아직 구현하지 않았습니다. |
| 0af975be | 앞 | 106 | 2026-11-13 14:48 | 0af975be.jsonl:8599 | 지금까지 만든 도구의 등록은 되어 있지만, 실제 사용 가능한 상태로 확인된 것은 아니고 미구현 기능도 남아 있습니다 |
| 0af975be | 앞 | 106 | 2026-11-13 14:48 | 0af975be.jsonl:8599 | 설치 폴더 반영과 VSIX 재설치는 하지 않았습니다(기존 절차대로 직접 하시는 부분). |
| 0af975be | 앞 | 106 | 2026-11-13 14:48 | 0af975be.jsonl:8599 | 미구현 기능   같은 시나리오의 TO-BE 실행과 AS-IS↔TO-BE 결과 대조(TO-BE 룰 조회 포함), 저장·셀 입력 시나리오, 권한별·Division별 반복 실행. |
| 0af975be | 앞 | 109 | 2026-11-13 14:59 | 0af975be.jsonl:8954 | 이 실행은 15:03에 시작해서 엔진 세션의 수정(15:12 이전 적용분 포함 여부 미확인)이 반영되지 않았을 수 있습니다. |
| 0af975be | 앞 | 110 | 2026-11-13 15:27 | 0af975be.jsonl:8979 | ⑤ `S6.regen` 삭제는 하지 않았습니다. |
| 0af975be | 앞 | 111 | 2026-11-13 15:40 | 0af975be.jsonl:9221 | 미확인 2건: smoke 결과 파일이 이번 실행에서 갱신되지 않았고, 조회조건 Ver. |
| 0af975be | 앞 | 112 | 2026-11-13 17:05 | 0af975be.jsonl:9262 | Division별 반복은 아직 시작하지 않았습니다. |
| 0af975be | 앞 | 114 | 2026-11-13 17:24 | 0af975be.jsonl:9541 | 이 세션은 인덱스 추가까지 마친 상태이고, 남은 것은 Division별 반복 실행, 같은 조작의 TO-BE 실행, 저장 시나리오입니다. |
| 0af975be | 앞 | 115 | 2026-11-13 17:32 | 0af975be.jsonl:9752 | 미확인: 정정 내용의 옳고 그름은 전수 재확인하지 못했다고 합니다. |
| 0af975be | 앞 | 116 | 2026-11-13 17:46 | 0af975be.jsonl:9910 | 이번에는 정상 경로로 끝나 동작하지 않았습니다. |
| 0af975be | 앞 | 116 | 2026-11-13 17:46 | 0af975be.jsonl:9910 | 신규 행 추가, 삭제, 여러 행, 검증 메시지가 뜨는 경우는 돌려 보지 않았습니다. |
| 0af975be | 앞 | 117 | 2026-11-13 17:57 | 0af975be.jsonl:10145 | 삭제(이 화면은 삭제 팝업 경로), 여러 행 저장, 검증 메시지가 뜨는 경우는 돌려 보지 않았습니다. |
| 0af975be | 앞 | 117 | 2026-11-13 17:57 | 0af975be.jsonl:10145 | 팝업 외 분기의 TO-BE 동일 조작 실행은 미구현입니다. |
| 0af975be | 앞 | 118 | 2026-11-13 18:15 | 0af975be.jsonl:10162 | 남은 것은 모두 "다음에 할 일"이거나 직접 정하셔야 하는 일입니다. |
| 0af975be | 앞 | 121 | 2026-11-13 18:33 | 0af975be.jsonl:10505 | 진입 경로 없음 893개: 소스 분석에서 경로를 찾지 못한 분기로, 미사용 코드인지 분석 누락인지 구분하지 않았습니다. |
| 0af975be | 앞 | 130 | 2026-11-14 01:11 | 0af975be.jsonl:12208 | 미확인 1곳: `PR_DM_ANL_SALES_PLAN_HIST` 73줄은 시퀀스 값을 변수에 받는데 그 변수를 넣는 INSERT 대상을 찾지 못했습니다. |
| 0af975be | 앞 | 131 | 2026-11-14 01:27 | 0af975be.jsonl:12232 | `PR_DM_ANL_SALES_PLAN_HIST` 73줄의 INSERT 대상 미확인 |
| 0af975be | 앞 | 135 | 2026-11-14 17:57 | 0af975be.jsonl:13342 | 화면 덤프에는 항목이 있었는데 이번 실행에서 비어 있던 원인은 미확인입니다. |
| 0af975be | 앞 | 139 | 2026-11-14 22:52 | 0af975be.jsonl:13742 | 실행할 때 콤보 항목이 0개였고 원인은 미확인입니다. |
| 0af975be | 앞 | 140 | 2026-11-14 23:02 | 0af975be.jsonl:14164 | 이번에는 다른 실행과 겹치지 않았는데도 같은 결과라 원인은 미확인입니다. |
| 0af975be | 앞 | 145 | 2026-11-15 09:13 | 0af975be.jsonl:18299 | AS-IS 개발 DB 밖의 연동 시스템에 영향이 갈 수 있는지는 확인하지 못했습니다(미확인). |
| 0af975be | 앞 | 146 | 2026-11-15 19:26 | 0af975be.jsonl:19517 | 승인·반려 경로는 결정대로 실행하지 않았습니다. |
| 0af975be | 앞 | 146 | 2026-11-15 19:26 | 0af975be.jsonl:19517 | 처리기가 시작 시 활성 시트에만 연결된 것이 원인 후보지만 미확인입니다. |
| 0af975be | 앞 | 147 | 2026-11-15 20:01 | 0af975be.jsonl:20026 | 이번 실행에서 상세 그리드의 잠금이 풀렸는지는 미확인입니다. |
| 0af975be | 앞 | 147 | 2026-11-15 20:01 | 0af975be.jsonl:20026 | SSP0015에서 새로 풀린 항목은 이전 실행에서 이미 정답이 있던 범위라 전체 수는 변하지 않았습니다. |
| 0af975be | 앞 | 150 | 2026-11-16 08:57 | 0af975be.jsonl:22795 | 195요소는 아직 하나도 보완하지 않았습니다. |
| 0af975be | 앞 | 150 | 2026-11-16 08:57 | 0af975be.jsonl:22795 | B03 46건(미구현 후 검증)과 N1 1,911건(근거 있는 해당없음)은 이 합계에서 뺐습니다. |
| 0af975be | 앞 | 150 | 2026-11-16 08:57 | 0af975be.jsonl:22795 | 저장 SP 실행과 DB 변경은 이번 점검에서 하지 않았습니다. |
| 0af975be | 앞 | 153 | 2026-11-16 09:06 | 0af975be.jsonl:23034 | 이번 턴에는 측정과 계획 수립만 했고, 검사기 수정과 화면 재실행은 하지 않았습니다. |
| 0af975be | 앞 | 154 | 2026-11-16 09:10 | 0af975be.jsonl:23166 | 위임 행 생성, 검사기 수정, 화면 재실행은 아직 하지 않았습니다. |
| 0af975be | 앞 | 155 | 2026-11-16 09:17 | 0af975be.jsonl:23333 | 폼 저장형 경로 (설계까지 함, 미구현) |
| 0af975be | 앞 | 158 | 2026-11-16 09:29 | 0af975be.jsonl:23923 | 화면 소스에서는 이 SP를 부르는 곳이 0건이고, 다른 계층에서 부르는지는 아직 확인하지 못했습니다. |
| 0af975be | 앞 | 159 | 2026-11-16 10:06 | 0af975be.jsonl:23949 | 최종 목표까지 남은 것 |
| 0af975be | 앞 | 161 | 2026-11-16 10:12 | 0af975be.jsonl:24471 | 제가 종료하지 않았고 원인은 확인하지 못했습니다. |
| 0af975be | 앞 | 162 | 2026-11-16 10:52 | 0af975be.jsonl:24669 | AS-IS도 같은 동작인지는 아직 확인하지 못했습니다. |
| 0af975be | 앞 | 163 | 2026-11-16 11:10 | 0af975be.jsonl:24930 | 조회조건 저장·복원, 기준표 대조, 조회영역 접기, 방향키 지연, 이벤트 배선 등 개별 8행: 원인을 아직 확인하지 못했습니다. |
| 0af975be | 앞 | 165 | 2026-11-16 11:38 | 0af975be.jsonl:25454 | 단독 실행 결과 파일만 보고 룰 원장을 확인하지 않았습니다. |
| 0af975be | 앞 | 166 | 2026-11-16 12:56 | 0af975be.jsonl:25619 | 화면 문제인지 검사기 문제인지 아직 확인하지 못했습니다. |
| 0af975be | 앞 | 169 | 2026-11-16 14:05 | 0af975be.jsonl:25891 | 남은 것 (판정 재적용 기준) |
| 0af975be | 앞 | 169 | 2026-11-16 14:05 | 0af975be.jsonl:25891 | 팝업 필터 조작   1행   원인 미확인 |
| 0af975be | 앞 | 171 | 2026-11-16 14:56 | 0af975be.jsonl:26135 | 미검증 12건: 화면 캡처 기준 승인 대기 6건, 팝업 필터 조작 1건(EG-153fcc99, 원인 미확인), 메뉴 권한 없는 계정의 URL 직접 접근 1건(EG-f6eeda7b), 집계 4건 |
| 0af975be | 앞 | 175 | 2026-11-16 17:08 | 0af975be.jsonl:27154 | Hide Column 실패가 화면 결함인지 검사기 문제인지는 확인하지 않았습니다. |
| 0af975be | 앞 | 179 | 2026-11-16 21:14 | 0af975be.jsonl:28223 | 화면 결함인지 검사기가 필터 값을 잘못 고른 것인지는 미확인입니다. |
| 0af975be | 앞 | 180 | 2026-11-16 21:19 | 0af975be.jsonl:28311 | 확인은 하지 않았습니다. |
| 0af975be | 앞 | 187 | 2026-11-17 07:39 | 0af975be.jsonl:32818 | 그전에 0회로 잡힌 원인이 둘 중 어느 쪽인지는 미확인입니다. |
| 0af975be | 앞 | 188 | 2026-11-17 08:03 | 0af975be.jsonl:32925 | 판정이 바뀐 원인은 확인하지 않았습니다. |
| 0af975be | 앞 | 196 | 2026-11-17 11:11 | 0af975be.jsonl:35606 | AS-IS가 칸 설정을 저장할 때만 행을 만드는지는 미확인입니다. |
| 0af975be | 앞 | 196 | 2026-11-17 11:11 | 0af975be.jsonl:35606 | 클라우드 패키지 [SCP0104_USERFIX_CLOUD_20261117](_artifacts/_deploy_packages/SCP0104_USERFIX_CLOUD_20261117/README.md)는 아직 클라우드에 적용하지 않았습니다. |
| 0af975be | 앞 | 197 | 2026-11-17 13:03 | 0af975be.jsonl:35725 | 남은 일은 클라우드 패키지 [SCP0104_USERFIX_CLOUD_20261117](_artifacts/_deploy_packages/SCP0104_USERFIX_CLOUD_20261117/README.md)를 클라우드에 적용하는 것입니다. |
| 0af975be | 앞 | 197 | 2026-11-17 13:03 | 0af975be.jsonl:35725 | 아직 적용하지 않았습니다. |
| 0af975be | 앞 | 199 | 2026-11-17 13:07 | 0af975be.jsonl:35799 | 클라우드 DB에는 접속할 수 없어서 반영 결과는 아직 확인하지 못했습니다. |
| 0af975be | 앞 | 199 | 2026-11-17 13:07 | 0af975be.jsonl:35799 | 기록에도 '미확인'으로 남겼습니다. |
| 0af975be | 앞 | 211 | 2026-11-17 14:45 | 0af975be.jsonl:36979 | 'SQL 오류는 맨 뒤' 지시는 말씀대로 반영하지 않았습니다. |
| 0af975be | 앞 | 213 | 2026-11-17 15:23 | 0af975be.jsonl:37292 | 13:51에 넣은 `judge.py` 보완은 동작하지 않았습니다(UC02_CODE_PASS 0건). |
| 0af975be | 앞 | 214 | 2026-11-17 15:33 | 0af975be.jsonl:37317 | AS-IS 배정 표에 이름이 들어가는지 DMY_ 코드가 들어가는지는 확인하지 못했습니다. |
| 0af975be | 앞 | 214 | 2026-11-17 15:33 | 0af975be.jsonl:37317 | 위 'A7' 행을 보면 이름이 들어가는 쪽이지만, 저장 SP 원문으로는 대조하지 않았습니다. |
| 0af975be | 앞 | 226 | 2026-11-17 19:45 | 0af975be.jsonl:38640 | 부분 실행 뒤 차등 검증 행이 빠진 일은 첫 실행 한 번뿐이었고, 원인은 확인하지 못했습니다. |
| 0af975be | 앞 | 227 | 2026-11-17 20:00 | 0af975be.jsonl:38828 | 응답이 빨라 표시 전에 끝났는지는 미확인 |
| 0af975be | 앞 | 227 | 2026-11-17 20:00 | 0af975be.jsonl:38828 | Delegated List가 오전에는 데이터가 있었는데 지금 0행인 이유는 확인하지 못했습니다. |
| 0af975be | 앞 | 237 | 2026-11-18 07:47 | 0af975be.jsonl:39679 | 남은 것은 FAIL 7건과 판정필요 |
| 0af975be | 앞 | 238 | 2026-11-18 08:17 | 0af975be.jsonl:39766 | 그 화면의 TO-BE 코드는 이번에 확인하지 않았습니다. |
| 0af975be | 앞 | 245 | 2026-11-18 11:30 | 0af975be.jsonl:40467 | 앞서 두 화면을 미검증 0이라고 보고할 때 이 시트를 확인하지 않았습니다. |
| 0af975be | 앞 | 253 | 2026-11-18 13:02 | 0af975be.jsonl:41170 | 생성·보완 메뉴의 순서 관계는 아직 조사하지 않았습니다. |
| 0af975be | 앞 | 272 | 2026-11-18 16:21 | 0af975be.jsonl:44131 | 다중 선택 시험(K3)은 조회가 2행이라 3행 이상이 필요한 시험을 못 했습니다. |
| 0af975be | 앞 | 272 | 2026-11-18 16:21 | 0af975be.jsonl:44131 | CR-105 규칙(DB 데이터 차이)에 따라 해당없음으로 처리됐고, 데이터 차이인지 다른 원인인지는 확인하지 못했습니다. |
| 0af975be | 앞 | 272 | 2026-11-18 16:21 | 0af975be.jsonl:44131 | 다른 화면은 다시 실행하지 않았습니다. |
| 0af975be | 앞 | 274 | 2026-11-18 16:42 | 0af975be.jsonl:44688 | TO-BE 표시값 1건(`?INFAC_40`)을 AS-IS 코드로 바꾸지 못했고, 그 이유는 확인하지 못했습니다. |
| 0af975be | 앞 | 274 | 2026-11-18 16:42 | 0af975be.jsonl:44688 | 하나하나 새 검사기가 필요해서 이번 라운드에서는 처리하지 않았습니다. |
| 0af975be | 앞 | 274 | 2026-11-18 16:42 | 0af975be.jsonl:44688 | 16:20 실행에서는 Div 40이 19행이었는데 이번에는 0행이었고, 그 원인은 확인하지 못했습니다. |
| 0af975be | 앞 | 274 | 2026-11-18 16:42 | 0af975be.jsonl:44688 | 바로 고쳤고, 오늘 수정한 파일 19개를 모두 점검해 남은 것은 0건입니다. |
| 0af975be | 앞 | 274 | 2026-11-18 16:42 | 0af975be.jsonl:44688 | 다른 화면은 다시 실행하지 않았습니다. |
| 0af975be | 앞 | 280 | 2026-11-18 17:41 | 0af975be.jsonl:45590 | 원인은 아직 확인하지 못했고, 실행이 끝나면 로그로 확인하겠습니다. |
| 0af975be | 앞 | 282 | 2026-11-18 17:47 | 0af975be.jsonl:45766 | 이미 끝난 일과 남은 일은 이렇습니다. |
| 0af975be | 앞 | 299 | 2026-11-19 16:35 | 0af975be.jsonl:47891 | 엔진 수정 자체는 하지 않았습니다. |
| 0af975be | 앞 | 299 | 2026-11-19 16:35 | 0af975be.jsonl:47891 | 사용자의견 처리, 사실 추출 검토, 설명 문장 도구는 실제 Claude 호출로 돌려 보지 않았습니다. |
| 0af975be | 앞 | 299 | 2026-11-19 16:35 | 0af975be.jsonl:47891 | SCP0111 v64 의견 21행 대조는 하지 않았습니다. |
| 0af975be | 앞 | 306 | 2026-11-20 09:24 | 0af975be.jsonl:49029 | 넘긴 이유는 기록에 없어 미확인입니다. |
| 0af975be | 앞 | 311 | 2026-11-20 09:50 | 0af975be.jsonl:50494 | 행 ID 규칙 변경(승인 결정 3)은 하지 않았습니다. |
| 0af975be | 앞 | 312 | 2026-11-20 10:37 | 0af975be.jsonl:50511 | 이번 변경은 10:12 에 반영했고, 그 뒤 다른 세션이 이 파일들을 덮어썼는지는 확인하지 않았습니다. |
| 0af975be | 앞 | 328 | 2026-11-20 16:46 | 0af975be.jsonl:51683 | 두 방식의 범위가 어떻게 다른지는 아직 실행해서 비교하지 않았습니다. |
| 0af975be | 앞 | 349 | 2026-11-20 19:13 | 0af975be.jsonl:53465 | 화면 구성과 탭 동작은 1차와 같고, VMO(orchestra.js)에는 아직 적용하지 않았습니다. |
| 0af975be | 앞 | 350 | 2026-11-20 19:15 | 0af975be.jsonl:53628 | 원인은 확인하지 못했습니다. |
| 0af975be | 앞 | 351 | 2026-11-20 20:45 | 0af975be.jsonl:53878 | 어두운 테마로만 봤고, 밝은 테마는 확인하지 않았습니다. |
| 0af975be | 앞 | 353 | 2026-11-20 23:09 | 0af975be.jsonl:54235 | 밝은 테마는 확인하지 않았습니다. |
| 0af975be | 최근 | 359 | 2026-11-24 14:23 | 0af975be.jsonl:55403 | 계정 전체 공식 사용량과 같은지는 확인하지 못했습니다. |
| 0af975be | 최근 | 360 | 2026-11-24 15:06 | 0af975be.jsonl:55460 | 지금 공개 요금표와 같은지는 확인하지 못했습니다. |
| 0af975be | 최근 | 360 | 2026-11-24 15:06 | 0af975be.jsonl:55460 | Fast 모드(2배 단가)나 Haiku의 10만 토큰 초과분 단가가 적용된 호출이 있었는지는 확인하지 못해, 모두 표준 단가로 계산했습니다. |
| 0af975be | 최근 | 360 | 2026-11-24 15:06 | 0af975be.jsonl:55460 | 원화 금액은 환율을 확인하지 않아 계산하지 않았습니다. |
| 0af975be | 최근 | 361 | 2026-11-24 17:58 | 0af975be.jsonl:55490 | 97%와 98%로 다르게 나온 원인은 확인하지 못했습니다. |
| 0af975be | 최근 | 370 | 2026-11-25 17:58 | 0af975be.jsonl:56926 | 뒤의 두 폴더는 만든 단계를 확인하지 못했습니다. |
| 0af975be | 최근 | 370 | 2026-11-25 17:58 | 0af975be.jsonl:56926 | 그 영향은 아직 확인하지 않았습니다. |
| 0af975be | 최근 | 370 | 2026-11-25 17:58 | 0af975be.jsonl:56926 | DM 밖 화면의 변화는 따로 대조하지 않았습니다. |
| 0af975be | 최근 | 376 | 2026-11-25 19:13 | 0af975be.jsonl:58046 | 나머지 7개 추출기는 이번에 연결하지 않았습니다. |
| 0af975be | 최근 | 376 | 2026-11-25 19:13 | 0af975be.jsonl:58046 | 미해결 측정도 하지 않았습니다. |
| 0af975be | 최근 | 376 | 2026-11-25 19:13 | 0af975be.jsonl:58046 | DM·SCP·SSP 밖 화면에도 호출 대상 특정과 직접 SQL 수집이 적용됐지만 대조하지 않았습니다. |
| 0af975be | 최근 | 379 | 2026-11-25 20:35 | 0af975be.jsonl:59007 | 3개는 연결했고, 2개는 변화가 없어 되돌렸고, 3개는 연결하지 않았습니다. |
| 0af975be | 최근 | 380 | 2026-11-25 20:55 | 0af975be.jsonl:59053 | 저장한 쪽은 이 파일을 수정 중이던 다른 세션으로 봅니다(미확인). |
| 0af975be | 최근 | 382 | 2026-11-26 08:13 | 0af975be.jsonl:59531 | 지금 재사용 여부는 미확인입니다. |
| 0af975be | 최근 | 383 | 2026-11-26 08:17 | 0af975be.jsonl:59696 | 수정 뒤 6·7단계의 실제 소요는 아직 측정하지 않았습니다. |
| 0af975be | 최근 | 389 | 2026-11-26 11:12 | 0af975be.jsonl:60679 | 이 해당없음이 맞는지는 아직 확인하지 않았습니다. |
| 0af975be | 최근 | 391 | 2026-11-26 11:18 | 0af975be.jsonl:61069 | 이 행들이 맞는 판정인지는 확인하지 않았습니다. |
| 0af975be | 최근 | 397 | 2026-11-26 11:48 | 0af975be.jsonl:61867 | 실제로 몇 행이 바뀌는지는 아직 측정하지 않았습니다. |
| 0af975be | 최근 | 398 | 2026-11-26 13:14 | 0af975be.jsonl:62396 | 몇 행이 바뀌는지는 측정하지 않았습니다. |
| 0af975be | 최근 | 399 | 2026-11-26 13:32 | 0af975be.jsonl:62757 | 시트를 추정으로 붙이면 허위 판정이 생겨 이번에는 착수하지 않았습니다. |
| 0af975be | 최근 | 400 | 2026-11-26 13:54 | 0af975be.jsonl:63547 | 실제 판정이 PASS 일지 FAIL 일지는 아직 측정하지 않았습니다. |
| 0af975be | 최근 | 401 | 2026-11-26 14:13 | 0af975be.jsonl:63839 | 실제 판정 결과(PASS 일지 FAIL 일지)는 아직 측정하지 않았습니다. |
| 0af975be | 최근 | 416 | 2026-11-26 16:10 | 0af975be.jsonl:67029 | 아직 확인하지 못한 것 |
| 0af975be | 최근 | 418 | 2026-11-26 16:23 | 0af975be.jsonl:67209 | 아직 확인하지 못한 것 |
| 0af975be | 최근 | 419 | 2026-11-26 16:33 | 0af975be.jsonl:67637 | 이 자동 실행은 아직 실가동으로 확인하지 못했습니다. |
| 0af975be | 최근 | 420 | 2026-11-26 16:47 | 0af975be.jsonl:67756 | 다음 VMO 실행 로그에 '[Harness] 화면' 문구가 붙는지는 아직 확인하지 못했습니다. |
| 0af975be | 최근 | 422 | 2026-11-26 17:04 | 0af975be.jsonl:68922 | 원인은 확인하지 못했습니다. |
| 0af975be | 최근 | 423 | 2026-11-26 17:21 | 0af975be.jsonl:69440 | 미구현: SCP0104 에 남은 막힘은 칸 범위 속성(`_fixed_column_idx`, 탭에 따라 DUMMY_YN 또는 ELTR_LN_TP_CD 위치)과 행 상태 값(`isInsertMode`)입니다. |
| 0af975be | 최근 | 423 | 2026-11-26 17:21 | 0af975be.jsonl:69440 | 이번에는 구현하지 않았습니다. |
| 0af975be | 최근 | 423 | 2026-11-26 17:21 | 0af975be.jsonl:69440 | 17:24   결과 파일이 덮어써져 실패 항목 미확인   바로 다시 돌려 PASS |
| 0af975be | 최근 | 428 | 2026-11-26 19:00 | 0af975be.jsonl:71403 | 34화면 밖 화면(전체 445 중 나머지)은 여기서 정규화하지 않았습니다. |
| 0af975be | 최근 | 430 | 2026-11-26 21:24 | 0af975be.jsonl:72409 | 남은 것: SOP 시트 :4048 은 다른 시트(_siAssign)에서 구한 칸 번호로 _siSop 을 잠급니다. |
| 0af975be | 최근 | 431 | 2026-11-26 22:49 | 0af975be.jsonl:72938 | 남은 UNKNOWN 36칸 (DMF0082 신규 행) |
| 0af975be | 최근 | 432 | 2026-11-27 00:57 | 0af975be.jsonl:73213 | 남은 것: SSP0020 :307 은 같이 걸린 `isReLoad == false` 가 RAW 로 남았습니다. |
| 0af975be | 최근 | 432 | 2026-11-27 00:57 | 0af975be.jsonl:73213 | T685, T686 은 자가 시험 항목을 추가하지 않았습니다. |
| 0af975be | 최근 | 433 | 2026-11-27 10:53 | 0af975be.jsonl:73487 | 실제 Claude 진단과 자동 반영은 아직 돌려 보지 않았습니다. |
| 0af975be | 최근 | 438 | 2026-11-27 16:24 | 0af975be.jsonl:74588 | 원인 1 의 느려짐이 PC 부하 때문인지 BE·DB 응답 때문인지는 확인하지 못했습니다. |
| 0af975be | 최근 | 441 | 2026-11-30 08:50 | 0af975be.jsonl:75705 | 계획 `20261128171003_SELF` 에 미완료 항목 4개가 남아 있다는 이유입니다. |
| 0af975be | 최근 | 450 | 2026-11-30 10:21 | 0af975be.jsonl:76738 | 항목이 12시간 동안 하나도 안 끝나면 남은 것을 적고 마무리합니다. |
| 0af975be | 최근 | 451 | 2026-11-30 10:35 | 0af975be.jsonl:76806 | VM 기능개선2 의 반복 실행(`/loop`) 예약이 남아 있는지는 미확인입니다. |
| 0af975be | 최근 | 451 | 2026-11-30 10:35 | 0af975be.jsonl:76806 | 오류 때 그 파일을 잡은 프로세스는 미확인입니다. |
| 0af975be | 최근 | 451 | 2026-11-30 10:35 | 0af975be.jsonl:76806 | 탐지기 없는 영역과 세션에 남은 일을 VMO 로 옮길까요? 선택은 'VMO 로 옮기기', '지금은 안 함'입니다. |
| 0af975be | 최근 | 452 | 2026-11-30 10:36 | 0af975be.jsonl:76905 | VM 기능개선2 의 반복 실행(`/loop`) 예약이 남아 있는지는 미확인입니다. |
| d1e7f3cd | 앞 | 3 | 2026-11-19 16:33 | d1e7f3cd.jsonl:122 | 빌드 실행으로 확인한 결과는 아니어서 미확인이고, 플랜의 선행 점검 항목에 넣습니다. |
| d1e7f3cd | 앞 | 9 | 2026-11-19 17:43 | d1e7f3cd.jsonl:1511 | 진단 내용이 맞는지는 직접 대조하지 않았습니다. |
| d1e7f3cd | 앞 | 11 | 2026-11-19 18:00 | d1e7f3cd.jsonl:1822 | 18:07 에 `quick.json`, `package.json` 쓰기가 1회 실패했습니다(원인 미확인). |
| d1e7f3cd | 앞 | 16 | 2026-11-19 18:25 | d1e7f3cd.jsonl:2152 | 죽은 잠금이 2번 남은 것으로 보아 그 실행이 중간에 종료되고 있습니다. |
| d1e7f3cd | 앞 | 30 | 2026-11-19 19:46 | d1e7f3cd.jsonl:2872 | 내용이 맞는지는 직접 대조하지 않았습니다. |
| d1e7f3cd | 앞 | 30 | 2026-11-19 19:46 | d1e7f3cd.jsonl:2872 | 실행 주체는 이 세션이 아니며 미확인입니다. |
| d1e7f3cd | 앞 | 37 | 2026-11-19 20:13 | d1e7f3cd.jsonl:3438 | 개선안 검증 기준 중 '사건 탭 에이전트 버튼으로 실제 1회 실행 뒤 정상 종료와 비용 기록 확인'은 실제 Claude 호출이 필요해 실행하지 않았습니다. |
| d1e7f3cd | 앞 | 42 | 2026-11-19 21:55 | d1e7f3cd.jsonl:4446 | 미확인으로 남은 것은 두 가지입니다. |
| d1e7f3cd | 앞 | 44 | 2026-11-19 22:01 | d1e7f3cd.jsonl:4506 | S6 미확인   103   없음   사용자가 확인함, 대상 아님을 눌러야 줄어듦 |
| d1e7f3cd | 앞 | 44 | 2026-11-19 22:01 | d1e7f3cd.jsonl:4506 | S6 미확인: 화면 확인은 사람이 해야 하는 항목입니다. |
| d1e7f3cd | 앞 | 46 | 2026-11-19 22:46 | d1e7f3cd.jsonl:4760 | S6 미확인 원장 분리 기준 보완   반영, 시험 추가   332초 |
| d1e7f3cd | 앞 | 46 | 2026-11-19 22:46 | d1e7f3cd.jsonl:4760 | S6 미확인 107건(창 로드 기록 있는 것 55건은 자가진단 탭의 "로드된 항목 일괄 확인"으로 한 번에 처리 가능) |
| d1e7f3cd | 앞 | 47 | 2026-11-19 22:55 | d1e7f3cd.jsonl:4790 | 겹침이 원인이라는 것은 시각이 겹친 것까지만 확인했고, 실패 원인 자체는 확인하지 않았습니다. |
| d1e7f3cd | 앞 | 49 | 2026-11-19 23:08 | d1e7f3cd.jsonl:4875 | 이유: 게이트가 VM 시험만 돌려서 이 대상들의 영향은 확인하지 못합니다. |
| d1e7f3cd | 앞 | 50 | 2026-11-19 23:10 | d1e7f3cd.jsonl:5003 | 92 가 나온 원인은 확인하지 못했습니다. |
| d1e7f3cd | 앞 | 52 | 2026-11-19 23:41 | d1e7f3cd.jsonl:5241 | 창 로드(23:28:49) 뒤 VMO 가 점검을 2회 돌렸지만, 23:25 진단이 올린 자동 대상 5건은 반영하지 않았습니다. |
| d1e7f3cd | 앞 | 52 | 2026-11-19 23:41 | d1e7f3cd.jsonl:5241 | 미확인: 창 로드 뒤 VMO 가 5건을 스스로 반영하는 모습. |
| d1e7f3cd | 앞 | 71 | 2026-11-20 03:52 | d1e7f3cd.jsonl:6732 | 응답이 오지 않는 까닭은 미확인 |
| d1e7f3cd | 앞 | 81 | 2026-11-20 04:34 | d1e7f3cd.jsonl:7998 | 이 부분은 2단계(G2)로 플랜에 넣었고 아직 하지 않았습니다. |
| d1e7f3cd | 앞 | 93 | 2026-11-20 05:36 | d1e7f3cd.jsonl:9035 | VMO   화면 진입 실패 사건 R13 → 자가 복구(공용 파일 받기 → 확인 → 그 화면 다시 실행)   시험 통과, 실동작 미확인 |
| d1e7f3cd | 앞 | 93 | 2026-11-20 05:36 | d1e7f3cd.jsonl:9035 | C4 AI 검토 캐시를 행 단위로   미구현   행 1개가 바뀌어도 그 규칙 묶음만 다시 묻게 함 |
| d1e7f3cd | 앞 | 93 | 2026-11-20 05:36 | d1e7f3cd.jsonl:9035 | B4 고정 대기를 조건 대기로   미구현   시나리오 0.8초 대기 등. |
| d1e7f3cd | 앞 | 93 | 2026-11-20 05:36 | d1e7f3cd.jsonl:9035 | E2 구간별 소요표   미구현   기존 `_timing.csv` 가 단계별 시간을 기록하고 있음 |
| d1e7f3cd | 앞 | 94 | 2026-11-20 05:38 | d1e7f3cd.jsonl:9158 | 나머지 2개는 정합성 기준에 걸려 하지 않았습니다. |
| d1e7f3cd | 앞 | 95 | 2026-11-20 05:42 | d1e7f3cd.jsonl:9491 | 그중 데이터에 기대는 규칙(조회 건수 등): `· 데이터 변경 미확인` 도 붙습니다. |
| d1e7f3cd | 앞 | 95 | 2026-11-20 05:42 | d1e7f3cd.jsonl:9491 | 시간과 판정 일치는 아직 확인하지 못했습니다. |
| d1e7f3cd | 앞 | 98 | 2026-11-20 09:02 | d1e7f3cd.jsonl:9653 | 주의 항목은 미확인 원장 180건과 반복 수정 13건입니다. |
| d1e7f3cd | 앞 | 98 | 2026-11-20 09:02 | d1e7f3cd.jsonl:9653 | 진단 기록이 이미 남아 있다는 이유로 그 뒤 다시 진단하지 않았습니다. |
| d1e7f3cd | 앞 | 106 | 2026-11-20 10:01 | d1e7f3cd.jsonl:10861 | 이 경로로 실제 프로세스가 끊기는지는 아직 측정하지 않았습니다. |
| d1e7f3cd | 앞 | 114 | 2026-11-20 10:27 | d1e7f3cd.jsonl:12285 | 판단 결과는 목적별로 맞음, 어긋남, 미확인 중 하나로 내고, 개선 방향은 개선안으로 올립니다. |
| d1e7f3cd | 앞 | 117 | 2026-11-20 10:45 | d1e7f3cd.jsonl:12542 | 세 안 모두 지금 기능(점검 카드, 어긋난 항목, 미확인 원장, 실행 오류, 단추 4개)을 그대로 둡니다. |
| d1e7f3cd | 앞 | 120 | 2026-11-20 10:58 | d1e7f3cd.jsonl:12770 | 단추 4개(지금 점검, 지금 진단, 설치 폴더 동기화, 결과 파일)와 미확인 원장의 '처리한 것 포함', '로드된 항목 일괄 확인'이 모두 남아 있습니다. |
| d1e7f3cd | 앞 | 121 | 2026-11-20 11:03 | d1e7f3cd.jsonl:12955 | 시각, 종류, 제목, 화면 ID, 영역, 파일 수, 미확인 수가 나옵니다. |
| d1e7f3cd | 앞 | 121 | 2026-11-20 11:03 | d1e7f3cd.jsonl:12955 | 행을 누르면 지금처럼 지시, 파일, 확인, 미확인, 되돌리기 태그, 세션이 펼쳐집니다. |
| d1e7f3cd | 앞 | 121 | 2026-11-20 11:03 | d1e7f3cd.jsonl:12955 | 카드에 종류 막대에 없는 정보(미확인 항목 195, VM 파일 수정 630, 백업 파일 677)가 있어서입니다. |
| d1e7f3cd | 앞 | 126 | 2026-11-20 11:32 | d1e7f3cd.jsonl:13827 | SQL 전문과 호출 기록이 남아서 커지는데, 어느 로거가 얼마나 차지하는지는 아직 확인하지 않았습니다. |
| d1e7f3cd | 앞 | 130 | 2026-11-20 12:55 | d1e7f3cd.jsonl:14273 | 지금 단계(차등 검증)가 FE 를 쓰는지는 확인하지 않았습니다. |
| d1e7f3cd | 앞 | 146 | 2026-11-20 14:25 | d1e7f3cd.jsonl:15824 | VMW 창에 J20261120_140047 이 실행 중으로 보였는지는 화면을 볼 수 없어 확인하지 못했습니다. |
| d1e7f3cd | 앞 | 151 | 2026-11-20 14:48 | d1e7f3cd.jsonl:16184 | 공식 조회 수단(`/usage` 화면)과 같은 값인지는 대조하지 않았습니다(미확인). |
| d1e7f3cd | 앞 | 152 | 2026-11-20 14:49 | d1e7f3cd.jsonl:16316 | 공식 `/usage` 화면 값과 같은지는 대조하지 않았습니다. |
| d1e7f3cd | 앞 | 157 | 2026-11-20 16:20 | d1e7f3cd.jsonl:17478 | 실행은 하지 않았습니다. |
| d1e7f3cd | 앞 | 158 | 2026-11-20 16:31 | d1e7f3cd.jsonl:17643 | 오판 자가 판단 가이드는 아래에 정리했고, 구현은 아직 하지 않았습니다. |
| d1e7f3cd | 앞 | 158 | 2026-11-20 16:31 | d1e7f3cd.jsonl:17643 | 다른 작업과 겹친 경우와 '이미 반영됨' 처리는 실제 반영으로는 시험하지 않았습니다. |
| d1e7f3cd | 앞 | 160 | 2026-11-20 16:43 | d1e7f3cd.jsonl:17942 | 규칙별 개입 수, 맞음, 오판, 미확인 수를 셉니다. |
| d1e7f3cd | 앞 | 160 | 2026-11-20 16:43 | d1e7f3cd.jsonl:17942 | 실제 운영에서 개입과 판정이 몇 건 나오는지는 아직 확인하지 못했습니다. |
| d1e7f3cd | 앞 | 168 | 2026-11-20 18:15 | d1e7f3cd.jsonl:18730 | 그 결과는 아직 확인하지 않았습니다. |
| d1e7f3cd | 앞 | 168 | 2026-11-20 18:15 | d1e7f3cd.jsonl:18730 | 조직 플러그인 목록의 'Agent Debugging'(AI 에이전트 실패 진단·수리·검증 스킬 3개)은 설치하지 않았습니다. |
| d1e7f3cd | 앞 | 174 | 2026-11-20 19:15 | d1e7f3cd.jsonl:19471 | 이 실행이 남긴 시험 행이 DB 에 있는지는 확인하지 못했습니다. |
| d1e7f3cd | 최근 | 176 | 2026-11-26 15:35 | d1e7f3cd.jsonl:20401 | VM 기능개선 세션(4ec206)이 맡긴 11건 중 8건을 반영했고, 3건은 사람 판단이 필요해 반영하지 않았습니다. |
| d1e7f3cd | 최근 | 179 | 2026-11-26 16:19 | d1e7f3cd.jsonl:21339 | 여러 세션의 시험이 동시에 돌던 때라 시간이 밀렸을 수 있으나, 원인은 확인하지 못했습니다. |
| d1e7f3cd | 최근 | 182 | 2026-11-26 17:05 | d1e7f3cd.jsonl:21845 | push 는 아직 하지 않았습니다. |
| d1e7f3cd | 최근 | 186 | 2026-11-26 17:36 | d1e7f3cd.jsonl:22534 | 남은 것은 SCP0005 판정 원장(verify_ledger.csv)의 2행입니다. |
| d1e7f3cd | 최근 | 195 | 2026-11-26 20:54 | d1e7f3cd.jsonl:25034 | 4021초 원인은 미확인입니다. |
| d1e7f3cd | 최근 | 196 | 2026-11-26 21:28 | d1e7f3cd.jsonl:25194 | 파일 삭제와 BE 설정 변경이라 하지 않았습니다. |
| d1e7f3cd | 최근 | 197 | 2026-11-26 22:01 | d1e7f3cd.jsonl:25432 | 미확인: 실데이터 집계의 `stoppedOther` 내용, 실제 점검 도중 파일이 바뀔 때의 동작. |
| d1e7f3cd | 최근 | 199 | 2026-11-26 22:49 | d1e7f3cd.jsonl:25681 | 실행 hook `check-work-mode` 가 DB MODE 에서 nscm-be 경로 명령을 막았고, hook 은 우회하지 않았습니다. |
| d1e7f3cd | 최근 | 216 | 2026-11-27 09:58 | d1e7f3cd.jsonl:26596 | 이 세션이 지금 맡을 항목은 0건이고, 남은 것은 사용자 판단 대기와 계획 단계 항목입니다. |
| d1e7f3cd | 최근 | 218 | 2026-11-27 10:07 | d1e7f3cd.jsonl:26885 | 오류 기록이 0건이라 실제로 눌린 적이 있는지는 미확인입니다. |
| d1e7f3cd | 최근 | 222 | 2026-11-27 10:22 | d1e7f3cd.jsonl:27069 | VM 화면에서 직접 승인했는지는 미확인입니다. |
| d1e7f3cd | 최근 | 223 | 2026-11-27 10:23 | d1e7f3cd.jsonl:27119 | S6 미확인 추적 633건: 설계대로 동작하는 항목입니다. |
| d1e7f3cd | 최근 | 224 | 2026-11-27 10:25 | d1e7f3cd.jsonl:27159 | 결정해 주실 것: 실행 hook 추가와 settings.json 변경은 채팅에서 직접 승인을 받아야 하는 항목이라, VM 화면 승인만으로는 진행하지 않았습니다. |
| d1e7f3cd | 최근 | 225 | 2026-11-27 10:26 | d1e7f3cd.jsonl:27303 | 미확인: 설정은 세션이 시작될 때 읽힙니다. |
| d1e7f3cd | 최근 | 225 | 2026-11-27 10:26 | d1e7f3cd.jsonl:27303 | 그래서 다음 Claude Code 세션부터 이 hook 이 실제로 불리는지는 아직 확인하지 못했습니다. |
| d1e7f3cd | 최근 | 238 | 2026-11-27 13:29 | d1e7f3cd.jsonl:28705 | 사용자 정리가 남은 것 |
| d1e7f3cd | 최근 | 246 | 2026-11-27 17:59 | d1e7f3cd.jsonl:29071 | 남은 일은 두 가지입니다. |
| d1e7f3cd | 최근 | 247 | 2026-11-27 18:58 | d1e7f3cd.jsonl:29104 | 남은 일은 두 가지입니다. |
| d1e7f3cd | 최근 | 258 | 2026-11-28 03:26 | d1e7f3cd.jsonl:29700 | DMF0020 신규 행 28칸은 잠금 범위의 끝 칸을 해석하지 못해 '알 수 없음'으로 남는데, 기대값이 이를 반영하지 않았습니다. |
| d1e7f3cd | 최근 | 264 | 2026-11-28 08:53 | d1e7f3cd.jsonl:30017 | 다른 집계(L1 344, L3 24, L4 27)는 변하지 않았습니다. |
| d1e7f3cd | 최근 | 268 | 2026-11-28 11:29 | d1e7f3cd.jsonl:30597 | 이 S4 결과는 10:25 에 실행된 값이 그대로 남은 것입니다. |
| d1e7f3cd | 최근 | 287 | 2026-11-29 00:16 | d1e7f3cd.jsonl:31848 | 남은 일: VMO 가 반영 중인 235138_SELF 가 같은 기록 파일 2개(_checker_defects.md, _ENGINE_MASTER.md)를 고치고 있습니다. |
| d1e7f3cd | 최근 | 296 | 2026-11-29 06:43 | d1e7f3cd.jsonl:32527 | trace_all 과 syn_check 는 실제로 실행하지 않았습니다. |
| d1e7f3cd | 최근 | 296 | 2026-11-29 06:43 | d1e7f3cd.jsonl:32527 | 남은 일은 두 가지입니다. |
| d1e7f3cd | 최근 | 301 | 2026-11-29 10:46 | d1e7f3cd.jsonl:32791 | 진행 기록에서 찾은 남은 일(D1 ENGINE_MASTER)은 12건에서 11건이 됐습니다. |
| d1e7f3cd | 최근 | 308 | 2026-11-29 16:15 | d1e7f3cd.jsonl:33080 | D2 는 반영됐지만 결과가 같은지는 아직 확인되지 않았습니다. |
| d1e7f3cd | 최근 | 308 | 2026-11-29 16:15 | d1e7f3cd.jsonl:33080 | SCP0005, SCP0028 이 AS-IS 사실 잡음 16화면에 드는지는 확인하지 않았습니다. |
| d1e7f3cd | 최근 | 328 | 2026-11-30 09:49 | d1e7f3cd.jsonl:34009 | 기록에는 내용이 같다고 적혀 있고, 이 세션은 확인하지 않았습니다. |
| d1e7f3cd | 최근 | 329 | 2026-11-30 10:49 | d1e7f3cd.jsonl:34084 | [LITE] 이 반복 작업을 10:49 에 멈췄습니다. 다음 점검은 예약하지 않았습니다. |
| d1e7f3cd | 최근 | 329 | 2026-11-30 10:49 | d1e7f3cd.jsonl:34084 | 이 절차가 도는지는 확인하지 않았습니다. |
