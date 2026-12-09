# BE System.out 잔존, WebServiceController 직접 응답 보완 가이드 (2026-12-08)

작업 모드 DB MODE(DB_ONLY). nscm-be 파일은 고치지 않음. 아래 변경은 담당 개발자가 반영함.

## 1. 현재 값 (2026-12-08 23:16 조회)

| No | 검사 | 범위 | 건수 | 위치 |
|---|---|---|---|---|
| 1 | `System.out`, `System.err` | nscm-be/src/main | 2건 | DynamicQueryServiceImpl.java:60(실행 코드), SystemLogAspect.java:64(주석) |
| 2 | Controller 의 `ResponseEntity.ok` | nscm-be/src/main | 7건 | WebServiceController.java:49 1건, BaseController.java:30~50 6건(공용 헬퍼) |
| 3 | `new ResponseEntity` | nscm-be/src/main | 1건 | FileController.java:103(이미지 바이트, 제외 대상) |
| 4 | `config.web-service` 설정 키 | nscm-be/src/main/resources | 0건 | config-local, dev, qa, prd.yml 에 없음. WebServiceProperties.endpoints 는 빈 맵 |
| 5 | `/api/wsdl/send` 호출 | nscm-fe/packages, nscm-fe/apps | 0건 | FE 호출처 없음 |

## 2. DynamicQueryServiceImpl.java:60

파일: nscm-be/src/main/java/com/lgcns/nscm/admin/dynamicquery/DynamicQueryServiceImpl.java

변경 전(59~61행)
```java
		params.put("@O_RESULT_CURSOR", null);
		System.out.println("111");
		Map<String, Object> result = selectList(nameSpace + "validateDynamicQuery", params);
```

변경 후
```java
		params.put("@O_RESULT_CURSOR", null);
		Map<String, Object> result = selectList(nameSpace + "validateDynamicQuery", params);
```

- 이유: 출력 값 "111" 은 디버그 표시이고 로그로 남길 내용 없음. CLAUDE.md §4 ⑦ System.out 금지. 클래스에 `@Slf4j` 가 있어 로그가 필요하면 `log.debug("validateQuery sqlText length={}", sqlText.length());` 로 씀. SQL 본문은 로그에 남기지 않음
- 영향: 동작 변경 없음. 표준 출력 1줄 사라짐

## 3. SystemLogAspect.java:64

파일: nscm-be/src/main/java/com/lgcns/nscm/framework/aspect/SystemLogAspect.java

변경 전(64행)
```java
//        System.out.println("traceId: "+MDC.get("traceId")+"\n Type: "+MDC.get("typeCd")+"   "+MDC.get("sqlStTm"));
```

변경 후: 64행 삭제

- 이유: 주석 줄이라 실행 영향 없음. 끝난 기준이 텍스트 검색 0건이라 주석도 지움. 같은 값은 65행 `log.info` 와 MDC 로 이미 남음

## 4. WebServiceController.java:49 응답

파일: nscm-be/src/main/java/com/lgcns/nscm/admin/webservice/WebServiceController.java

변경 전(40행, 49행)
```java
	public ResponseEntity<BaseResponse> sendWsdlData(@RequestBody Map<String, Object> requestData) {
	...
	    return ResponseEntity.ok(new BaseResponse("200", "SUCCESS", resultXml));
```

변경 후
```java
	public ResponseEntity<BaseResponse<String>> sendWsdlData(@RequestBody Map<String, Object> requestData) {
	...
	    return successResponseEntity(resultXml);
```

- 이유: 34행에서 BaseController 를 이미 상속함. `successResponseEntity(T)`(BaseController.java:41)가 code "0", message "success"(BaseConstants.java:42~43)로 응답함. 지금 code "200", message "SUCCESS" 는 공용 응답 규약과 다름
- 영향: 응답 code 200 → 0, message SUCCESS → success. FE 호출처 0건(1절 No 5)이라 화면 영향 없음
- `new BaseResponse(...)` 를 지우면 import `com.lgcns.nscm.framework.model.BaseResponse` 는 반환 타입에 계속 쓰므로 유지함

## 5. WebServiceController.java:42~44 호출 주소

공용 설정 클래스 WebServiceProperties(framework/webservice/WebServiceProperties.java:31, prefix `config.web-service`)가 이미 있어 이 클래스를 씀. 새 `@Value` 키를 만들지 않음.

### 5-1. 설정 파일 키 추가

파일 4개: nscm-be/src/main/resources/config/config-local.yml, config-dev.yml, config-qa.yml, config-prd.yml

추가 위치: `config:` 아래 `domain:` 블록 다음, `sso:` 앞

| 파일 | `domain:` 행 | `sso:` 행 |
|---|---|---|
| config-local.yml | 57 | 61 |
| config-dev.yml | 30 | 34 |
| config-qa.yml | 30 | 34 |
| config-prd.yml | 28 | 33 |

추가 내용
```yaml
  web-service:
    endpoints:
      mm0501So:
        endpoint:  "http://xxx.com/service"   # 환경별 실주소 미확인. 지금 코드 값 그대로 옮김
        namespace: "http://namespace.uri"
        method:    MM0501_SSPX_SOService
```

- 환경별 실주소(dev, qa, prd)와 namespace 는 미확인. 지금 코드에 있는 값이 자리표시 값이라 4개 파일에 같은 값을 넣고, 실주소는 인터페이스 담당자 회신 뒤 바꿈
- 다른 키가 나중에 `web-service.endpoints` 아래 생기면 같은 블록 안에 이어 씀

### 5-2. Controller 변경

변경 전(36~50행)
```java
	@Autowired
	WsdlCommonService wsdlCommonService;

	@PostMapping("/api/wsdl/send")
	public ResponseEntity<BaseResponse> sendWsdlData(@RequestBody Map<String, Object> requestData) {
	    String resultXml = wsdlCommonService.callWsdl(
	        "http://xxx.com/service",
	        "http://namespace.uri",
	        "MM0501_SSPX_SOService",
	        requestData
	    );

	    // 성공 응답 반환 (GlobalExceptionHandler가 에러를 관리함)
	    return ResponseEntity.ok(new BaseResponse("200", "SUCCESS", resultXml));
	}
```

변경 후
```java
	private static final String SERVICE_KEY = "mm0501So";

	private final WsdlCommonService wsdlCommonService;
	private final WebServiceProperties webServiceProperties;

	@PostMapping("/api/wsdl/send")
	public ResponseEntity<BaseResponse<String>> sendWsdlData(@RequestBody Map<String, Object> requestData) {
	    WebServiceProperties.Endpoint ep = webServiceProperties.getEndpoints().get(SERVICE_KEY);
	    if (ep == null) {
	        throw new IllegalArgumentException("등록되지 않은 web-service serviceKey: " + SERVICE_KEY);
	    }
	    String resultXml = wsdlCommonService.callWsdl(
	        ep.getEndpoint(), ep.getNamespace(), ep.getMethod(), requestData);

	    // 성공 응답 반환 (GlobalExceptionHandler가 에러를 관리함)
	    return successResponseEntity(resultXml);
	}
```

- 클래스 선언에 `@RequiredArgsConstructor` 추가, import `lombok.RequiredArgsConstructor`, `com.lgcns.nscm.framework.webservice.WebServiceProperties` 추가, `org.springframework.beans.factory.annotation.Autowired` 삭제
- 필드 주입 → 생성자 주입 부분은 GUIDE_BE_AUTOWIRED_FIELD_INJECTION_20261208.md 4-6 과 같은 변경임. 두 가이드를 같이 반영하면 4-6 은 이 절로 대신함
- 키 없음 예외 문구는 WebServiceCommonService.java:55 와 같게 맞춤
- `callWsdl(String, String, String, Map)` 4인자 메서드(WsdlCommonService.java:26)를 그대로 써서 SOAP 전송 내용은 바뀌지 않음
- WebServiceCommonService.call 로 옮기지 않은 이유: call 은 응답을 Map 으로 파싱해 돌려줌. 이 API 는 원문 XML 문자열을 돌려주는 계약이라 결과 형태가 바뀜

## 6. 검증법

| No | 확인 | 명령 | 기대값 | 지금 값(2026-12-08 23:16) |
|---|---|---|---|---|
| 1 | System.out | Grep `System\.out\|System\.err` 를 nscm-be/src/main 에서 | 0건 | 2건 |
| 2 | Controller ResponseEntity.ok | Grep `ResponseEntity\.ok` 를 nscm-be/src/main 에서, BaseController.java 제외 | 0건 | 1건 |
| 3 | new ResponseEntity | 같은 범위 Grep `new ResponseEntity` | 1건(FileController.java:103) | 1건 |
| 4 | 하드코딩 주소 | Grep `xxx\.com` 를 nscm-be/src/main/java 에서 | 0건 | 1건 |
| 5 | 설정 키 | Grep `web-service:` 를 nscm-be/src/main/resources/config 에서 | 4건 | 0건 |
| 6 | 컴파일 | `cd nscm-be && gradlew.bat compileJava` | BUILD SUCCESSFUL | 미실행(DB MODE) |
| 7 | 기동 바인딩 | `gradlew.bat bootRun` 후 `/api/wsdl/send` POST 1회 | 응답 code "0", message "success". 외부 주소가 자리표시라 연결 실패면 GlobalExceptionHandler 오류 응답 | 미실행(DB MODE) |

## 7. 되돌리기

DynamicQueryServiceImpl.java, SystemLogAspect.java, WebServiceController.java, config-local/dev/qa/prd.yml 7개 파일을 `git checkout -- <경로>` 로 되돌림. DB 객체 변경 없음.

## 8. 결정 기록

Doc/verify/_TWO_SCREENS_DECISIONS.md N48 에 적음. BaseController.java:30~50 의 `ResponseEntity.ok` 6건은 공용 헬퍼 본체라 끝난 기준의 제외 대상으로 둠.
