# SCP Plant 콤보 시노님 클라우드 이관 패키지(DB)

- 생성 2026-12-16 14:55
- 변경 = SCMP_APP 에 시노님 SCM_SITE_HIERARCHY_V_SN(FP_MGR.SCM_SITE_HIERARCHY_V) 1개 생성. 권한, 콤보 SQL 변경 없음
- 원인 = 콤보 SQL 4건(ShopGroupId_SCP, PlantByGroup_SCP, ShopGroupIdEE_SCP, ShopGroupIdNotEE_SCP)이 SCM_SITE_HIERARCHY_V_SN 을 스키마 없이 읽음. 이 이름이 SCM_MGR 시노님으로만 있어 앱 계정 SCMP_APP 접속에서 ORA-00942. 사내 로컬 실행 2026-12-16 14:02:30(SCP0085), 14:03:04(SCP0101) 각 2건
- 사내 ZIOUI1 적용 = 2026-12-16 14:52:20, VALID. SCMP_APP 기본 역할 RL_FP_SEL 이 FP_MGR.SCM_SITE_HIERARCHY_V 조회 권한을 가짐. 같은 계열 SCM_SITE_HIERARCHY_CPS_V_SN 은 SCMP_APP 에 이미 있음
- 클라우드 상태 = 미확인. 이미 있으면 SKIP

## 실행 순서 (클라우드, CREATE ANY SYNONYM 권한 계정, 파일마다 전체 F5)

1. `A_DB/10_SYN_SCMP_APP_SCM_SITE_HIERARCHY_V_SN.sql` 실행. Output 창 `> APPLY` 또는 `> SKIP` 확인. 끝 조회에 SCMP_APP 행 1건
2. SCP0085, SCP0101 화면에서 Plant 콤보 목록 확인
3. `A_DB/99_ROLLBACK.sql` 은 문제 시에만 실행

## 중단 표시

| 표시 | 뜻 | 조치 |
|---|---|---|
| > STOP 권한 부족(ORA-01031) | 실행 계정에 CREATE ANY SYNONYM 없음 | 권한 계정으로 다시 실행 |
| > STOP 그 밖 | 다른 오류 | Output 창 글 전달 |

- 2026-12-16 15:20: 이 패키지 대신 SCMP_APP_SYN_CLOUD_20261216_1520(시노님 18개, 이 1개 포함)을 실행함
