# SCMP_APP 콤보 시노님 18개 클라우드 이관 패키지(DB)

- 생성 2026-12-16 15:20. 앞 패키지 SCP_SITEHIER_SYN_CLOUD_20261216_1455(시노님 1개)를 포함함. 이 패키지만 실행하면 됨. 앞 패키지를 이미 실행했으면 그 1개는 SKIP
- 변경 = SCMP_APP 에 SCM_MGR 과 같은 이름의 시노님 18개 생성. 대상 18개 = FP_MGR 테이블 16, 뷰 2. 권한, 콤보 SQL 변경 없음
- 원인 = 콤보 SQL 28건이 스키마 없이 이 이름을 읽음. SCM_MGR 에만 시노님이 있어 앱 접속 계정 SCMP_APP 에서 ORA-00942. 사내 로컬 SCP0085, SCP0101 Plant 콤보 2026-12-16 14:02:30, 14:03:04 오류
- 사내 ZIOUI1 적용 = 14:52:20(1개), 15:12:35(17개). 적용 뒤 콤보 SQL 754건을 SCMP_APP 이름 기준으로 문법 확인해 SCM_MGR 기준과 다른 건 25 → 0. SCP0085, SCP0101 화면 API 오류 2 → 0
- 사내 리허설 = 99_ROLLBACK 18개 삭제, 10 APPLY 18, 다시 실행 SKIP 18, 20_CHECK S1 18/18, S2 OK 28, S3 Plant 콤보 6건 행 1(7.8초). 시노님 1개를 지운 상태에서 20_CHECK 가 S2 ERR 4건, S3 ERR 4건을 냄
- 클라우드 상태 = 미확인

## 실행 순서 (클라우드, 파일마다 전체 F5)

1. `A_DB/10_SYN_SCMP_APP_18.sql` 을 CREATE ANY SYNONYM 권한 계정으로 실행. Output 창 끝 줄 `> 합계 APPLY n, SKIP m, STOP 0 / 18` 확인
2. `B_CHECK/20_CHECK_COMBO_SCMP_APP.sql` 을 SCM_MGR 로 실행. Output 창 전체를 회신
3. `A_DB/99_ROLLBACK.sql` 은 문제 시에만 실행. 2026-12-16 이후 만든 시노님만 지움

## 점검 판정 (20_CHECK)

| 줄 | 정상 | 아니면 |
|---|---|---|
| [S1] | SCMP_APP 시노님 18 / 18 | 10 파일 STOP 줄 회신 |
| [S2] 합계 | OK 28, ERR 0 / 28 | ERR 줄 회신 |
| [S3] | Plant 콤보 6건 행 1 | ERR 줄 또는 행 0 줄 회신. 행 0 은 클라우드 FP_MGR 원장이 비어 있을 때 나옴 |

## 중단 표시 (10 파일)

| 표시 | 뜻 | 조치 |
|---|---|---|
| > STOP ... ORA-01031 | 실행 계정에 CREATE ANY SYNONYM 없음 | 권한 계정으로 다시 실행 |
| > STOP ... ORA-00980 등 | 대상 FP_MGR 객체 없음, 그 밖 | Output 창 글 전달 |
