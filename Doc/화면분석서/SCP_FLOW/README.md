# SCP 흐름 산출물 (2026-12-15 21:39, 생성기 tools/Analysis/scp_flow.py)

## 범위
- 화면 127 = AS-IS 화면 소스 SCP*(125) 합 매트릭스 SCP 인벤토리 합 TO-BE Supply 메뉴 트리 화면 합 TO-BE 화면 소스 SCP*(64)
- SCP0005, SCP0028, SCP0033 은 TO-BE Shipping Master 메뉴라 SSP_FLOW 에도 있음
- BATCH JOB 177 = 운영 잡 목록 module SCP, SCP(SSP), SCP(FP) 행
- 엔진 = PR_SCP_ENG_CONTROL, PR_SCP_ENG_CONTROL_OPTRUN, PR_SCP_ENG_CONTROL_N

## 원천
- 화면 → SP: _analysis/Screen_POPUP_SP_Tables_Matrix.xlsx 합 Doc/asisfacts/screens/<ID>/endpoints.csv. 매트릭스에만 있고 AS-IS 코드에서 주석 호출뿐인 SP 는 뺌
- 화면 동작: Doc/asisfacts/screens/<ID>/flow.csv(AS-IS), Doc/tobefacts/screens/<ID>/endpoints.csv, procedures_dts.csv(TO-BE), Doc/tobefacts/db/proc_meta.csv
- SP → 표: Doc/asisfacts/db/modules/dbo.<SP>.sql 본문, 중첩 EXEC 깊이 3. AS-IS 객체 카탈로그에 없는 이름(커서, 임시 표, 별칭) 제외
- 배치: Doc/asisfacts/ref_ssp/prod_jobs.csv 외(원본 SCP_SSP_Batch List_261103.xlsx), TO-BE 스케줄러 = _src/tobe_scheduler_jobs.csv(사내 ZIOUI1 2026-12-15 21:28 조회)
- 엔진: Doc/VMO_ROLES/dbeng/batch_chain_<엔진>_20261215.csv(사내 ZIOUI1 원문 2026-12-15 조회), 호출 위치 = _src/tobe_engine_callers.csv

## 수치(이번 생성 실측)
- 화면 127: TO-BE 메뉴 있음 64, 팝업 1, AS-IS 동작(버튼, 이벤트) 781, TO-BE 호출 597
- 화면 SP 458, 본문 없음 21
- 교차검증: endpoints 에만 있는 SP 가 있는 화면 77, 매트릭스에만 있는 SP 가 있는 화면 53, 주석 호출뿐이라 뺀 SP 44
- 운영 잡 177, TO-BE 스케줄러 잡과 맞음 177
- 엔진 펼친 행: PR_SCP_ENG_CONTROL 1075, PR_SCP_ENG_CONTROL_OPTRUN 1006, PR_SCP_ENG_CONTROL_N 26
- 잡, 엔진 → 화면 데이터 연결 행 861
- 본문 정규식이 잡았지만 객체 카탈로그에 없는 이름 504종 제외

## 한계
- 업무 순서는 운영 잡 시각과 표 의존에서 뽑음. 승인, 확정 같은 사람 절차는 담당자 확인 필요
- SP 본문은 AS-IS(MSSQL) 기준. TO-BE PKG 안에서 바뀐 표 읽기, 쓰기는 엔진 체인(Oracle 원문)만 반영
- plan_type 값(PR, MA, SE, FN, TM, BF, TE)별 업무 이름은 미확인
- SCP 용 PI 프로세스 자료, 통합테스트 시나리오는 원천에 없음(SSP_FLOW 의 SSP_REF_PROCESS.md, SSP_OVERVIEW.md 에 해당하는 문서 없음)

## 파일
- [SCP_FLOW.html](SCP_FLOW.html) 브라우저 보기(왼쪽 목차, Mermaid 그림)
- [SCP_OVERVIEW.md](SCP_OVERVIEW.md), [SCP_PROCESS_FLOW.md](SCP_PROCESS_FLOW.md), [SCP_ENGINE_FLOW.md](SCP_ENGINE_FLOW.md), [SCP_BATCH_FLOW.md](SCP_BATCH_FLOW.md), [SCP_UI_FLOW.md](SCP_UI_FLOW.md)
- CSV: scp_screen_inventory, scp_screen_sp_table, scp_crosscheck, scp_ui_actions, scp_batch_inventory, scp_batch_sp_table, scp_engine_steps, scp_screen_batch_links
