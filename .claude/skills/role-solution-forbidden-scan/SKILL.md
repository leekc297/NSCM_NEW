---
name: role-solution-forbidden-scan
description: NSCM FE, BE 에 이미 들어 있는 CLAUDE.md 절대 금지 11종 위반을 경로 단위로 모아 CSV 와 규칙별 건수로 낼 때 쓴다. check-fe-import 훅은 쓰기 직전 파일 1개만 보므로 기존 위반 집계에는 이 도구를 쓴다.
---

# 절대 금지 11종 일괄 검사

## 실행

```
python tools/Role/solution/forbidden_scan.py                       # 기본: foundation, shared, nscm-be/src/main
python tools/Role/solution/forbidden_scan.py nscm-fe/features --no-csv
python tools/Role/solution/forbidden_scan.py <경로...> --out <csv> --json
python tools/Role/solution/test_forbidden_scan.py                  # 시험 9건(R12 6건 포함)
```

- 출력 CSV 기본 위치: `Doc/VMO_ROLES/solution/forbidden_scan_<YYYYMMDD>.csv`, 열 = 규칙, 규칙명, 파일, 라인, 원문, 세부. utf-8-sig
- 허용 예외: `tools/Role/solution/forbidden_scan_allow.json`. 규칙마다 files(경로 끝 일치), method_return(Java 메서드 반환형 정규식), line(원문 정규식)
- 현재 예외: R09 = `framework/base/BaseController.java`, `framework/handler/GlobalExceptionHandler.java`, 반환형 `ResponseEntity<byte[]>`, `ResponseEntity<Resource>` 류. R06 = BaseController

## 규칙 판정 기준

| 규칙 | 기준 | 근거 |
|---|---|---|
| R01 | ts/tsx 의 `from '../` 등 상위 폴더 상대 import. `./` 는 대상 아님. 패키지 루트 설정 파일(vitest.config.ts)은 `src` 밖이라 제외 | CLAUDE.md §4 ① |
| R02 | packages 에서 `@features`, `@web` import. features/A 에서 `@features/B`, `@web` import | CLAUDE.md §1-3 Layer 방향 |
| R03 | `console.log(`, `System.out/err.print*(`. 주석 줄 제외(SystemLogAspect.java:64 는 주석) | §4 ③ |
| R04 | `as any`, `: any`, `<any>`, `any[]`. 세부 열에 형태 | §4 ④ |
| R05 | tsx 의 `style={{` | §4 ⑤ |
| R06 | `*Controller.java` 안 ncommondao, NDBConnection 직접 호출, JdbcTemplate, SqlSession, SQL 문 리터럴 | `.claude/rules/01-be.md` 23행 |
| R07 | `@Autowired` 다음 첫 비어노테이션 줄이 괄호 없는 선언. setter, 생성자 제외 | 01-be.md 24행 |
| R08 | `selectList`, `insert`, `update`, `delete`, `selectListToStream`, `callProc*` 의 SQL ID 인자 자리에 점 포함 문자열 리터럴. BaseService 가 `nameSpace+sqlId` 로 앞에 붙임(BaseService.java:56, 89) | 01-be.md 24행 `nameSpace + "method"` |
| R09 | `new ResponseEntity`, `ResponseEntity.ok/status/...(` | §4 ⑨ |
| R10 | DATEADD, CHARINDEX, STRING_SPLIT, GETDATE, ISNULL, IIF, `N'`, NOLOCK. xml, sql 은 주석 제외 본문, Java 는 문자열 리터럴 안만(NullUtils.isNull 오탐 방지) | §4 ⑩ |
| R11 | `nscm-fe/features/<f>/src/pages/<폴더>` 에 tsx 가 있고 `__asis-mapping__.md` 가 없음 | §4 ⑪ |
| R12 | foundation 이 `@shared`, `@features`, `@web`, feature alias import, shared 가 `@features`, `@web`, feature alias import, 상대경로로 상위 계층 진입. `*Controller.java` 가 `*ServiceImpl`, `*Mapper`, `*Dao` import, 주입. 상세 `role-solution-layer-scan` | §1-3 Layer 방향 |

## 2026-12-08 실측

- 기본 경로: 파일 300개, 0.62초. R01 15, R03 1, R04 2(as any 2), R05 31, R07 6파일, R08 16, R09 1(WebServiceController.java:49), 나머지 0
- 23:06 역할 점검 요약의 "상대 import 13줄"은 오기. 같은 점검의 Grep 원본 결과가 src 아래 15줄임
- `nscm-fe/features`: 파일 2081개, 7.57초. R01 2454, R03 27, R05 75, R11 35. features 의 R01, R11 판정 기준은 사용자 확인 전

## 2026-12-09 실측

- R12 추가 뒤 기본 경로: 파일 300개, 0.41초, R12 0건, 나머지 건수 12-08 과 같음

## 주의

- 주석 판정은 줄 단위임. 여러 줄 템플릿 리터럴 안의 `//`, `/*` 처리는 시험하지 않음(미확인). 의심 행은 원문 열로 확인함
- 예외를 늘릴 때는 json 만 고치고 스크립트 정규식은 고치지 않음
