---
name: role-solution-layer-scan
description: NSCM FE packages(foundation, shared)와 BE Controller 의 계층 의존 방향 위반(CLAUDE.md §1-3)을 저장소 전체에서 셀 때 쓴다. Grep 으로 alias 를 하나씩 찾지 않고 forbidden_scan.py 의 R12 행만 본다.
---

# 계층 의존 방향 검사(R12)

## 실행

```
python tools/Role/solution/forbidden_scan.py --no-csv --json        # 기본 3곳, 규칙별 건수 JSON
python tools/Role/solution/forbidden_scan.py nscm-fe/packages nscm-be/src/main --out Doc/VMO_ROLES/solution/layer.csv
python tools/Role/solution/test_forbidden_scan.py                   # R12 시험 6건 포함 9건
```

CSV 에서 규칙 열이 `R12_LAYER_DIRECTION` 인 행만 고르면 됨. 세부 열에 방향이 들어감(`foundation → @shared`, `shared → @admin`, `foundation → packages/shared (상대경로)`, `Controller import FooServiceImpl`, `Controller 주입 BarMapper`).

## 판정 기준

| 위치 | 위반 | 근거 |
|---|---|---|
| `nscm-fe/packages/foundation/src` | `@shared`, `@features`, `@web`, feature alias import. 상대경로가 `packages/shared/`, `features/`, `apps/` 로 들어감 | CLAUDE.md §1-3 FE foundation ← shared ← features ← web |
| `nscm-fe/packages/shared/src` | `@features`, `@web`, feature alias import. 상대경로가 `features/`, `apps/` 로 들어감 | 같음 |
| `*Controller.java` | 이름이 `ServiceImpl`, `Mapper`, `Dao`, `DAO` 로 끝나는 클래스 import, 필드, 생성자 인자, 메서드 인자 | CLAUDE.md §1-3 Controller → Service(interface) |

- feature alias 는 `nscm-fe/configs/tsconfig.base.json` paths 중 값이 `features/` 로 시작하는 키에서 읽음. 2026-12-09 값 8개: admin, authority, demand, factory, master, report, shipping, supply. 파일을 못 읽으면 같은 8개를 씀
- `@features`, `@web` alias 는 tsconfig.base.json 에 없음(2026-12-09 확인). 작업 지시 문구 기준으로 검사 대상에 넣음
- BE 외부 패키지 클래스 제외: import 가 `java.`, `javax.`, `jakarta.`, `org.`, `com.fasterxml.`, `com.google.`, `lombok.`, `io.`, `reactor.` 로 시작하면 그 이름(ObjectMapper 등)은 필드여도 대상 아님
- 주석 줄은 제외(`strip_comment_js` 줄 단위)
- 허용 예외는 `forbidden_scan_allow.json` 의 `R12_LAYER_DIRECTION` 항목. 2026-12-09 비어 있음

## R02 와 겹침

R02 는 packages 에서 `@features`, `@web` import 를 이미 셈. 같은 줄이 R02, R12 두 행으로 나옴. R02 건수와 기존 시험값을 바꾸지 않으려고 R02 는 그대로 둠. 합계를 낼 때 같은 파일, 라인 중복을 빼야 함.

## 2026-12-09 실측

- 기본 경로 3곳: 파일 300개, 0.41초, R12 0건. 나머지 규칙 건수는 12-08 값과 같음(R01 15, R03 1, R04 2, R05 31, R07 6, R08 16, R09 1)
- 같은 날 Grep 확인: foundation 에서 `@shared|@features|@web` 0건, packages 에서 feature alias 0건, Controller 에서 `ServiceImpl|Mapper|Dao|DAO` 0건

## 검사하지 않는 것

- `features/<A>` → `features/<B>` 직접 import 는 R02 가 셈
- `apps/web` 계층, BE ServiceImpl → Controller 역방향은 대상 아님(미검사)
- Java 와일드카드 import(`import com.x.svc.*;`)는 클래스 이름이 없어 못 잡음. 필드 선언으로만 잡힘
