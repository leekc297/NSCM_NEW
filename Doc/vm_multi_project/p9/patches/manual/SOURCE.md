# P9 수동 절 출처와 재생성 순서

기록 2026-12-18, 개선안 20261218092706_SELF. 내용 원본 = manual/SOURCE.md.bak_failed_20261216130657_SELF.

## 사건

- 2026-12-16 13:0x 묶음 diff 를 수동 절 없이 다시 생성함. harness.diff 에 tools/Harness/verify/asis_fp.py 등 7절이 없고 tools/Harness/_verify_next/<같은 이름> 절만 남음. tools_other, docs, packs 묶음에서 14절이 빠짐.
- 앞선 안이 출처를 '반영 직전 디스크 묶음 diff' 로 적어 빠진 절을 묶음에서 뽑을 수 없었음.
- 2026-12-16 14:22 harness 7절, tools_other 10절, packs 3절을 사본에서 복원함.

## 출처

수동 절 원본 = manual/<묶음>/<파일>.diff.bak_failed_20261213191859_SELF (2026-12-16 08:04 사본). 묶음 diff 에서 절을 뽑지 않음.

| 묶음 | 절 수 | 2026-12-18 10:0x 상태 |
|---|---|---|
| harness | 7 | 복원함. harness.diff 에 asis_fp.py 절 1건 |
| tools_other | 10 | 복원함 |
| packs | 3 | 복원함 |
| docs | 1 | uat_guide__annotate.py.diff 복원 안 됨. 사본만 있고 docs.diff 에 tools/Docs/uat_guide/annotate.py 절 0건 |

harness 7절 = verify__asis_fp.py, verify__asis_live_auto.py, verify__asis_live_rows.py, verify__gen_param_map_manual.py, verify__save_audit.py, verify__save_diff.py, verify__save_diff_targets.py.
packs 3절 = domain___lib__domain_check.js, selftest_all.js, spec__doc-spec__gen__spec_xlsx.py.
packs 의 tobe-db 2절, tobe-fe 1절, tobe-grid 1절은 사본 출처가 .bak_failed_20261213205500_SELF 로 따로 있음.

## 재생성 순서

1. manual/<묶음>/ 에 수동 절 .diff 가 다 있는지 확인함. 빠진 절은 .bak_failed_20261213191859_SELF 사본을 .diff 로 복사함.
2. _gen/gen_patches.py 를 실행함. load_manual() 이 manual/<묶음>/*.diff 만 읽어 생성 절 뒤에 붙이고 같은 파일은 수동 절을 씀.
3. 묶음 diff 에서 수동 절 머리를 확인함. 예: `grep -c '^diff --git a/tools/Harness/verify/asis_fp.py' harness.diff` 1건.
4. _gen/verify_patches.py 로 git apply 를 확인함.

수동 절을 넣기 전에 묶음 diff 를 다시 생성하지 않음. 생성 결과가 종전 묶음 diff 를 덮어 수동 절이 빠짐.
