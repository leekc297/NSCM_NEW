---
name: role-fe-fe-mapping-check
description: FE 조치 대기 행(fixlist.csv layer=FE, action_needed=Y)이 화면 __asis-mapping__.md 에서 구현, 제외, 해당없음으로 닫혀 있는지 대조할 때 씀. 매핑 md 를 Grep 으로 하나씩 찾지 않고 tools/Role/fe/fe_mapping_check.py 를 돌려 Doc/VMO_ROLES/fe/fe_mapping_check.csv(매핑 판정, 매핑 파일:라인, 불일치 여부)를 받음.
---

# FE 조치 대기 행과 매핑 판정 대조

근거 파일(2026-12-09 확인)

- 도구: `tools/Role/fe/fe_mapping_check.py` (행 읽기, 화면 파일 목록은 `fe_backlog.py` 의 `read_fe_rows`, `screen_fe_files` 를 씀)
- 시험: `tools/Role/fe/test_fe_mapping_check.py` (2026-12-09 실행 7건 통과)
- 입력: `Doc/verify/<화면ID>/fixlist.csv` 또는 `Doc/VMO_ROLES/fe/fe_backlog.csv`, 매핑 `nscm-fe/features/<feature>/src/pages/<폴더>/__asis-mapping__.md`
- 출력: `Doc/VMO_ROLES/fe/fe_mapping_check.csv`

## 실행

```
python -X utf8 tools/Role/fe/fe_mapping_check.py              # fixlist.csv 전체 화면
python -X utf8 tools/Role/fe/fe_mapping_check.py DMF0003      # 지정 화면
python -X utf8 tools/Role/fe/fe_mapping_check.py --backlog    # fe_backlog.csv 입력(원본줄 칸 사용)
  --out <경로>  출력 CSV(기본 Doc/VMO_ROLES/fe/fe_mapping_check.csv)
  --json        요약 JSON
```

## 화면 폴더 찾기

1. `Doc/tobefacts/files.csv` menu_id=<화면ID> 의 `features/<f>/src/pages/<폴더>/` (DMF0003 = demand/mkt-fcst)
2. 없으면 `nscm-fe/features/*/src/pages/*/index.ts` 본문에 화면ID 가 든 폴더

## 토큰과 매핑 행 고르기

- 토큰 = target 의 AS-IS 컨트롤명(chk, cbo, clb, txt, drp, btn, rdo, dtp, spd, sht 접두어 + 대문자), target 과 asis_ref 의 `HANDLER:<이름>`
- target 이 화면 라벨만('조회조건 Item Type')이면 토큰 없음. asis_ref 의 컨트롤명은 쓰지 않음. 쓰면 DMF0003 clbTeam 행이 HANDLER:clbTeam_SelectedIndexChanged(구현)에 걸려 불일치가 5행 넘음
- 마지막 칸이 구현, 제외, 해당없음 인 표 행만 후보. `✅` 칸 표(핸들러 목록 표)는 제외
- 고르는 순서: HANDLER 키 일치 → 키가 `HANDLER:<컨트롤>_` 로 시작 → 키 = 토큰 → 행 본문에 토큰
- DMF0003 cboAS 는 본문 첫 행이 31줄 E05-2(구현)이라 본문 순서만 쓰면 틀림. 606줄 HANDLER:cboAS_CheckedChanged(제외)를 골라야 함

## 불일치 여부 값

- `Y`: 조치 대기인데 매핑 판정이 구현, 제외, 해당없음
- `매핑 없음`: 토큰이 든 판정 행 없음(DMF0003 drpPeriod, txtItemId)
- `토큰 없음`, `매핑 파일 없음`

## 2026-12-09 실측값

- DMF0003 19행: Y 4(fixlist.csv:3 chkColor → 610 구현, :4 cboAS → 606 제외, :7 chkSum → 611 구현, :192 HANDLER:chkColor_CheckedChanged → 610 구현), 토큰 없음 12, 매핑 없음 3
- 전체 233행(fixlist.csv 입력, --backlog 입력 같은 값): Y 15, 토큰 없음 171, 매핑 없음 19, 매핑 파일 없음 28
- fixlist.csv 줄 번호는 레코드 첫 물리 줄. csv 레코드 순번과 다름(DMF0003 192줄 = FX-DMF0003-188)
