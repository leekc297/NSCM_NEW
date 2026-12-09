# BE 하드코딩 SQL ID 수정 가이드 (2026-12-09)

작업 RT20261209_032151_solution_32. 작업 모드 DB MODE라 nscm-be 파일은 고치지 않았음. 반영은 UI/DB MODE에서 이 가이드대로 함.

## 1. 기준

- 규약: `.claude/rules/01-be.md` C절. `private final String nameSpace = "demand.dmf0099.";` 선언 뒤 `selectList(nameSpace + "retrieveMain", params)` 형식임.
- 같은 패키지 기준 코드: `nscm-be/src/main/java/com/lgcns/nscm/admin/auth/AuthServiceImpl.java:25` `private final String nameSpace = "admin.auth.";`
- BaseService 동작: `framework/base/BaseService.java:56` 이 자기 private 필드 `nameSpace = BaseConstants.MYBATIS_NAME_SPACE`(`"com.lgcns.nscm."`, `BaseConstants.java:21`)를 SQL ID 앞에 붙임(`BaseService.java:89`). 하위 클래스의 private `nameSpace` 필드와 이름이 같아도 private라 서로 가리지 않음. AuthServiceImpl 이 같은 구조로 동작 중임.
- 최종 statement ID = `"com.lgcns.nscm." + 하위 nameSpace + 메서드명`. 변경 전후 문자열이 같아 런타임 동작 변화 없음.

## 2. 매퍼 XML 대조

| 호출 접두 | 매퍼 파일 | XML namespace | 호출 id 존재 |
|---|---|---|---|
| admin.lookup. | `resources/sql/admin/Lookup.xml:3` | com.lgcns.nscm.admin.lookup | retrieveLookup(9), getQuery(16), test(23) |
| admin.message. | `resources/sql/admin/Message.xml:3` | com.lgcns.nscm.admin.message | retrieveMessage(8) |
| admin.file. | `resources/sql/admin/File.xml:3` | com.lgcns.nscm.admin.file | selectFileInfo(7), saveFile(14), insertImageFile(21), selectImageFile(37), fileUploadTest(46) |
| admin.excel. | `resources/sql/admin/Excel.xml:3` | com.lgcns.nscm.admin.excel | selectExcelInfo(7), excelUploadTmp(14), excelUploadValid(21), excelUploadDynamicBlank(30), excelUploadResult(48) |

호출 14종 id 전부 XML에 있음. 괄호 숫자는 XML 줄 번호임.

## 3. 파일별 변경

경로 앞부분 `nscm-be/src/main/java/com/lgcns/nscm/` 생략.

### 3.1 admin/lookup/LookupServiceImpl.java (3줄)

선언 추가: 35행 `public class LookupServiceImpl ... {` 바로 아래(36행 빈 줄 자리)

```java
	private final String nameSpace = "admin.lookup.";
```

| 줄 | 변경 전 | 변경 후 |
|---|---|---|
| 55 | `selectList("admin.lookup.retrieveLookup", params)` | `selectList(nameSpace + "retrieveLookup", params)` |
| 75 | `selectList("admin.lookup.getQuery", params)` | `selectList(nameSpace + "getQuery", params)` |
| 104 | `selectList("admin.lookup.getQuery", params)` | `selectList(nameSpace + "getQuery", params)` |

### 3.2 admin/message/MessageServiceImpl.java (2줄)

선언 추가: 20행 클래스 선언 아래

```java
	private final String nameSpace = "admin.message.";
```

| 줄 | 변경 전 | 변경 후 |
|---|---|---|
| 33 | `selectList("admin.message.retrieveMessage", paramMap)` | `selectList(nameSpace + "retrieveMessage", paramMap)` |
| 49 | `selectList("admin.message.retrieveMessage", paramMap)` | `selectList(nameSpace + "retrieveMessage", paramMap)` |

### 3.3 admin/test/SuccessTestService.java (1줄)

선언 추가: 19행 클래스 선언 아래. 매퍼가 Lookup.xml이라 접두는 admin.lookup.임.

```java
	private final String nameSpace = "admin.lookup.";
```

| 줄 | 변경 전 | 변경 후 |
|---|---|---|
| 64 | `selectList("admin.lookup.test", Map.of("test", testList))` | `selectList(nameSpace + "test", Map.of("test", testList))` |

### 3.4 framework/handler/FileHandler.java (1줄)

선언 추가: 19행 클래스 선언 아래

```java
	private final String nameSpace = "admin.file.";
```

| 줄 | 변경 전 | 변경 후 |
|---|---|---|
| 57 | `update("admin.file.saveFile", param)` | `update(nameSpace + "saveFile", param)` |

### 3.5 framework/handler/FileUploadTest.java (1줄)

선언 추가: 20행 클래스 선언 아래

```java
    private final String nameSpace = "admin.file.";
```

| 줄 | 변경 전 | 변경 후 |
|---|---|---|
| 65 | `update("admin.file.fileUploadTest", param)` | `update(nameSpace + "fileUploadTest", param)` |

### 3.6 framework/handler/MailHandler.java (1줄)

선언 추가: 43행 `private final CommonProperties commonProperties;` 위. `@RequiredArgsConstructor`는 초기값 있는 final 필드를 생성자 인자에 넣지 않아 주입 대상 변화 없음.

```java
    private final String nameSpace = "admin.file.";
```

| 줄 | 변경 전 | 변경 후 |
|---|---|---|
| 120 | `selectList("admin.file.selectFileInfo", fileMap)` | `selectList(nameSpace + "selectFileInfo", fileMap)` |

### 3.7 general/file/FileServiceImpl.java (5줄)

선언 추가: 30행 `private static final ObjectMapper objectMapper` 아래

```java
	private final String nameSpace = "admin.excel.";
```

| 줄 | 변경 전 | 변경 후 |
|---|---|---|
| 50 | `selectList("admin.excel.selectExcelInfo", params)` | `selectList(nameSpace + "selectExcelInfo", params)` |
| 99 | `selectList("admin.excel.excelUploadTmp", params);` | `selectList(nameSpace + "excelUploadTmp", params);` |
| 103 | `selectList("admin.excel.excelUploadValid", params);` | `selectList(nameSpace + "excelUploadValid", params);` |
| 109 | `selectList("admin.excel.excelUploadResult", params);` | `selectList(nameSpace + "excelUploadResult", params);` |
| 185 | `update("admin.excel.excelUploadDynamicBlank", params);` | `update(nameSpace + "excelUploadDynamicBlank", params);` |

### 3.8 general/file/ImageFileServiceImpl.java (2줄)

선언 추가: 28행 `DEFAULT_FILE_KDN_CD` 아래. 같은 파일 상수 주석 틀을 따름.

```java
	/** MyBatis namespace */
	private final String nameSpace = "admin.file.";
```

| 줄 | 변경 전 | 변경 후 |
|---|---|---|
| 54 | `insert("admin.file.insertImageFile", params)` | `insert(nameSpace + "insertImageFile", params)` |
| 78 | `selectList("admin.file.selectImageFile", params)` | `selectList(nameSpace + "selectImageFile", params)` |

선언 한 줄을 넣으면 그 아래 줄 번호가 1씩 밀림. 표의 줄 번호는 반영 전 기준임.

## 4. 제외

- `framework/base/BaseService.java:69,115,189,212,235` javadoc 예시 문자열. 실행 코드 아님.

## 5. 검증

| 순서 | 명령 | 반영 전 측정(2026-12-09) | 반영 후 기대값 |
|---|---|---|---|
| 1 | `python tools/Role/solution/forbidden_scan.py nscm-be/src/main --no-csv --json` | 하드코딩 SQL ID 16건, 8파일 | 0건, 0파일 |
| 2 | `cd nscm-be && ./gradlew spotlessApply build` | 미측정(DB MODE라 소스 변경 없음) | BUILD SUCCESSFUL |
| 3 | 화면에서 공통코드 콤보 조회, 메시지 조회, 엑셀 업로드, 이미지 첨부 1회씩 실행 | 미측정 | 오류 없음. statement ID 문자열이 변경 전과 같아 결과 행 수 같음 |

## 6. 되돌리기

파일별 선언 1줄 삭제, 호출 줄을 변경 전 문자열로 복원. `git checkout -- <파일>`로 8파일 복원 가능함.
