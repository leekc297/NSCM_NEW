---
name: role-security-inject-scan
description: nscm-be mapper xml 의 ${} 사용처와 nscm-fe innerHTML, dangerouslySetInnerHTML 사용처를 모아 값 출처(request, meta, server-built, static, sanitized)를 판정할 때 쓴다. SQL 주입, XSS 점검에서 put("변수") 위치와 TS 식을 Grep 으로 손 대조하지 않고 inject_scan.py 1회 실행으로 inject_scan.csv 를 받는다.
---

# MyBatis ${} 와 FE HTML 삽입 값 출처 판정

근거 파일
- 도구 `tools/Role/security/inject_scan.py`
- 시험 `tools/Role/security/test_inject_scan.py`
- 결과 `Doc/VMO_ROLES/security/inject_scan.csv`

## 쓰는 법

```
python -u tools/Role/security/inject_scan.py                # 저장소 루트 기본
python -u tools/Role/security/inject_scan.py --root <루트> --out <csv>
python -u tools/Role/security/test_inject_scan.py           # 시험 9건
```
- 끝에 행 수와 종류/판정별 건수 JSON 을 출력함
- 2026-12-09 시험 9건 통과(가짜 저장소 6, 실제 저장소 3), 0.49초

## 결과 읽는 법

- 열: location(파일:라인), kind, var, source, verdict, test(Y = *.test.ts), note
- kind: mybatis-dollar, html-sink(innerHTML 대입, dangerouslySetInnerHTML), html-read(innerHTML 읽기만, verdict not-sink)
- mybatis-dollar 는 xml ${} 1곳 × Java put 1곳마다 1행. source = put 파일:라인과 식, note = 따라간 대입 체인
- BE 판정 우선순위 request > meta > server-built > static
  - request: 메서드 인자 Map 또는 거기서 DB 호출 없이 이어진 지역 변수(for-each 포함)의 .get( 이나 통째 전달, Map 아닌 메서드 인자 그대로 사용
  - meta: selectList(, selectOne(, DEFAULT_DATA_RESULT, .get("대문자키")
  - server-built: 그 밖 조립(String.join, Integer.parseInt, 문자열 더하기)
- FE 판정: sanitize*(, DOMPurify, escape*( 통과면 sanitized. 문자열 상수, ${} 가 styles.x 나 대문자 상수뿐인 템플릿, renderToStaticMarkup 상수는 static. 삼항식은 양쪽 중 나쁜 쪽. 그 밖은 request
- note "template 요소 안 파싱" = createElement('template') 대상. 스크립트가 실행되지 않는 sanitize 내부 파싱임

## 이 저장소에서 확인한 사실(2026-12-09 실행)

- ${} 5곳: CommonSql.xml:11 sQuery, :46 :50 procExec, admin/Excel.xml:23 validProc, :43 dynamicBlankCond. logback*.xml 과 `<mapper` 없는 xml 은 제외
- sQuery = request. LookupServiceImpl.java:84 retrieveCombo, :115 retrieveComboMuti. 콤보 메타 SQL_DTL_CTN 에 요청 맵 params 를 makeComboQuery 로 치환함. :115 의 params 는 listParams.get("comboList") for-each 변수
- procExec = meta. BaseService.java:695 makeProcedure 가 procParam 의 PROC_NM, COL_NM 으로 조립. BaseService.java:729 put 은 /* */ 주석 안이라 제외
- validProc = meta. FileServiceImpl.java:57 excelInfo.get("STORAGE_SQL_ID")
- dynamicBlankCond = server-built. FileServiceImpl.java:180, ATTRIBUTE 번호 Integer.parseInt 조립
- FE 행 24건(시험 파일 3건 포함): sanitized 4(NoticePreviewModal.tsx:111, NoticePreviewDialog.tsx:103, NoticeRichTextEditor.tsx:614, notice-setup.util.ts:162), static 9, request 7, not-sink 4
- FE request 중 템플릿 데이터 삽입: ProductStatusGrid.tsx:99 `${row.action}`. 함수 인자: DataGrid.tsx:801 bar.innerHTML = html(setGlobalSummary 호출부 미추적)

## 한계

- put 키가 문자열 상수가 아닌 경우, 다른 메서드로 넘어간 값의 호출부, FE 함수 인자의 호출부는 추적하지 않음. 해당 행은 note 에 적힘
- 메서드 경계는 public, private, protected 시그니처 정규식으로 찾음. 람다, 익명 클래스 안 put 은 바깥 메서드로 잡힘
