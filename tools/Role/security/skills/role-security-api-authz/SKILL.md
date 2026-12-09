---
name: role-security-api-authz
description: nscm-be 저장 API(POST, PUT, DELETE)에 메뉴 권한, 버튼 권한 확인이 있는지 판정할 때 쓴다. Controller 를 하나씩 읽지 않고 api_authz.py 를 돌려 @AuthCheck 3단계, CustomAuthorizationManager 경로 조건, skip-uris, 본문 checkMenuBtnAuth 기준으로 행마다 authz Y/N 과 위험도를 받는다.
---

# 저장 API 권한 확인 판정

근거 파일
- 도구 `tools/Role/security/api_authz.py`
- 시험 `tools/Role/security/test_api_authz.py`
- 결과 `Doc/VMO_ROLES/security/api_authz.csv`

## 쓰는 법

```
python -u tools/Role/security/api_authz.py                  # nscm-be 기본 경로
python -u tools/Role/security/test_api_authz.py             # 시험 9건
```
- 옵션: `--src` java 루트(기본 nscm-be/src/main/java), `--yml-dir` resources 폴더, `--out` csv 경로
- 끝에 저장 API 전체 행 수와 권한 확인 없는 행 수를 출력함
- 2026-12-09 시험 9건 통과(RealControllers 3, Synthetic 6), 0.025초

## 결과 읽는 법

- `api_authz.csv` 열: file_line, controller, method, http, url, auth_check, authz(Y/N), evidence, skip_uri, risk(낮음, 중간, 높음), note
- authz=Y: @AuthCheck(ALL), 본문 checkMenuAuth 또는 checkMenuBtnAuth 또는 AccessDeniedException, @PreAuthorize, @Secured, @RolesAllowed, hasAuthority, hasRole 중 1개 이상
- risk 높음: authz=N 이고 @AuthCheck(NONE) 또는 skip-uris 해당
- risk 중간: authz=N 이고 로그인만 확인
- 주석 처리된 매핑과 권한 호출은 세지 않음. TestController.java:137-151 주석 @PostMapping 3건 제외 확인

## 권한 판정 구조

경로 앞부분 `nscm-be/src/main/java/com/lgcns/nscm/`
- `framework/annotation/AuthCheck.java:31-35`: NONE = 세션, 권한 미확인 / LOGIN = 세션만(어노테이션 없으면 기본) / ALL = 세션 + 권한
- `framework/security/CustomAuthorizationManager.java:60-69`: 메서드에 @AuthCheck 가 없으면 LOGIN
- `framework/security/CustomAuthorizationManager.java:86-91`: ALL 은 매핑 패턴이 `/*/*/*/call-proc`, `/*/*/*/call-proc-stream`, `/*/*/*/excel-upload` 일 때만 `checkMenuBtnAuth(userId, 경로 1, 2, 3번째 마디)` 로 판정함. 다른 경로에 ALL 을 붙이면 항상 거부됨
- `framework/config/SecurityConfig.java:85-88`: `application.yml` common.security.skip-uris(`/health-check`, `/test/**`)는 permitAll. 권한 관리자를 거치지 않음
- `admin/dynamicquery/DynamicQueryController.java:48-50`: 본문에서 `authService.checkMenuBtnAuth(...)` 뒤 `throw new AccessDeniedException(...)`
- `admin/auth/AuthServiceImpl.java:28, 43`: checkMenuAuth(메뉴), checkMenuBtnAuth(메뉴 + 시트 + 버튼)
- `admin/menu/MenuController.java:57-61`: checkMenuAuth 는 GET 메뉴 진입 확인용임. 같은 Controller 의 POST 7건에는 권한 확인 없음

## 2026-12-08 실측

- 저장 API 29행, Controller 10개. Grep `@(Post|Put|Delete)Mapping` 줄 수 29건과 일치
- 권한 확인 없음 23행(중간 23, 높음 0)
- `general/GeneralController.java:77` `/{mnuId}/{shtNm}/{mnuBtnCd}/call-proc2` 는 @AuthCheck(ALL) 인데 경로 조건 밖이라 권한 관리자가 항상 거부함
- `general/GeneralController.java:128, 151` retrieve-general, excute-general 은 로그인만 확인함
- `admin/user/UserController.java:115` `/user/login` 은 JSON 로그인 필터(SecurityConfig.java:80)가 먼저 처리함. 행에는 남지만 권한 대상 아님

## 한계

- 경로를 상수로 쓴 매핑은 `${상수명}` 으로 표시함. 원문 확인 필요
- Service 안의 권한 확인은 보지 않음. Controller 본문과 어노테이션만 봄
- @PatchMapping, @GetMapping 으로 저장하는 API 는 대상 밖임
