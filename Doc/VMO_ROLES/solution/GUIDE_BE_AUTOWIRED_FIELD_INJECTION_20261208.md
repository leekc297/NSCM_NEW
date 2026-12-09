# BE 필드 주입(@Autowired) 6파일 생성자, setter 주입 전환 가이드

- 작성일: 2026-12-08
- 작업: RT20261208_230950_solution_11
- 작업 모드: DB MODE. nscm-be 파일은 고치지 않음. 담당자가 아래 변경을 반영함
- 근거 규약: CLAUDE.md §4 절대 금지 ⑦, `.claude/rules/01-be.md` §C(`@RequiredArgsConstructor` + `final`)

## 1. 현재 상태(2026-12-08 조회)

`nscm-be/src/main` 에서 `@Autowired` 검색 결과 6건. 6건이 필드 위에 있음.

| No | 파일:라인 | 필드 | 클래스 어노테이션 |
|---|---|---|---|
| 1 | nscm-be/src/main/java/com/lgcns/nscm/framework/base/BaseService.java:58 | `protected NCommonDAO ncommondao` | 없음(상속 전용 클래스), `@Slf4j` |
| 2 | nscm-be/src/main/java/com/lgcns/nscm/framework/dao/NCommonDAO.java:29 | `protected NDBConnection ndbconnection` | `@Repository("NCommonDAO")` |
| 3 | nscm-be/src/main/java/com/lgcns/nscm/framework/interceptor/LogInterceptor.java:43 | `protected NCommonDAO ncommondao` | `@Slf4j @Component` |
| 4 | nscm-be/src/main/java/com/lgcns/nscm/framework/aspect/SystemLogAspect.java:36 | `protected LogInterceptor logInterceptor` | `@Slf4j @Aspect @Component` |
| 5 | nscm-be/src/main/java/com/lgcns/nscm/framework/webservice/WsdlCommonService.java:20 | `private WebServiceTemplate webServiceTemplate` | `@Slf4j @Service` |
| 6 | nscm-be/src/main/java/com/lgcns/nscm/admin/webservice/WebServiceController.java:36 | `WsdlCommonService wsdlCommonService`(package-private) | `@Tag @Slf4j @RestController` |

## 2. 생성자 변경 영향 조회 결과

| 확인 항목 | 조회 방법 | 결과 |
|---|---|---|
| Lombok 사용 가능 여부 | nscm-be/build.gradle:108~111 | `compileOnly`, `annotationProcessor` 등록됨 |
| 5개 클래스 `new` 생성 | `new (LogInterceptor\|NCommonDAO\|SystemLogAspect\|WsdlCommonService\|WebServiceController)\(` | 0건 |
| 5개 클래스 상속 | `extends (LogInterceptor\|NCommonDAO\|...)` | 0건 |
| 6개 필드 외부 참조 | `\.(ncommondao\|ndbconnection\|logInterceptor\|wsdlCommonService\|webServiceTemplate)` | 0건 |
| BaseService 하위 클래스 | `extends BaseService` 파일 수 | 15파일. 직접 선언한 `*ServiceImpl(` 생성자 0건 |
| ncommondao 를 하위 클래스가 직접 사용 | BaseService.java, LogInterceptor.java 외 `ncommondao` | 0건 |
| LogInterceptor 등록 방식 | framework/config/CustomWebConfig.java:27 | `private final LogInterceptor logInterceptor` 생성자 주입. `new` 등록 없음 |
| WebServiceTemplate 빈 | framework/config/WebServiceConfig.java:13 | `@Bean webServiceTemplate()` 1개 |
| WebServiceController 부모 | framework/base/BaseController.java:27 | 선언된 생성자 없음(기본 생성자) |

## 3. 순환 참조 확인

- 생성자 주입으로 바꾼 뒤 의존 경로: SystemLogAspect → LogInterceptor → NCommonDAO → NDBConnection
- NDBConnection.java 안에서 NCommonDAO, LogInterceptor, SystemLogAspect 참조 0건. 23행 import, 309행 `new QueryLogInterceptor(...)` 는 다른 클래스임
- SystemLogAspect 의 `@Around("execution(* com.lgcns..*NCommonDAO.*(..))")` 는 NCommonDAO 프록시 생성 때 Advisor 만 만들고 Aspect 인스턴스는 호출 시점에 가져옴. NCommonDAO 생성이 SystemLogAspect 빈을 기다리지 않음
- 정적 조회 결과 순환 없음. 기동 확인은 미실행(DB MODE). 4번 검증의 bootRun 로그에서 `BeanCurrentlyInCreationException` 0건으로 확인함

## 4. 파일별 변경

### 4-1. BaseService.java:58 (setter 주입)

하위 클래스 15파일이 상속함. 생성자 주입으로 바꾸면 15파일에 `super(ncommondao)` 생성자를 추가해야 하므로 setter 주입으로 바꿈. 하위 클래스 변경 0건.

변경 전(25행, 58~59행)
```java
import org.springframework.beans.factory.annotation.Autowired;
...
    @Autowired
    protected NCommonDAO ncommondao;
```

변경 후
```java
import org.springframework.beans.factory.annotation.Autowired;
...
    protected NCommonDAO ncommondao;

    /**
     * NCommonDAO 주입(하위 ServiceImpl 생성자 변경 없이 주입하려고 setter 주입 사용)
     */
    @Autowired
    public void setNcommondao(NCommonDAO ncommondao) {
        this.ncommondao = ncommondao;
    }
```

- 필드는 `protected`, 이름 `ncommondao` 그대로 둠. 하위 클래스와 BaseService 안의 기존 호출 코드 변경 없음
- `final` 은 setter 주입이라 붙이지 않음
- 25행 import 는 setter 에서 계속 씀

### 4-2. NCommonDAO.java:29

변경 전(8행, 26~30행)
```java
import org.springframework.beans.factory.annotation.Autowired;
...
@Repository("NCommonDAO")
public class NCommonDAO implements NDaoInterface {

    @Autowired
    protected NDBConnection ndbconnection;
```

변경 후
```java
import lombok.RequiredArgsConstructor;
...
@Repository("NCommonDAO")
@RequiredArgsConstructor
public class NCommonDAO implements NDaoInterface {

    private final NDBConnection ndbconnection;
```

- 8행 `org.springframework.beans.factory.annotation.Autowired` import 삭제(사용처 0건)
- `protected` → `private`. 외부, 하위 참조 0건(2절)

### 4-3. LogInterceptor.java:43

변경 전(8행, 39~44행)
```java
import org.springframework.beans.factory.annotation.Autowired;
...
@Slf4j
@Component
public class LogInterceptor implements HandlerInterceptor {

	@Autowired
    protected NCommonDAO ncommondao;
```

변경 후
```java
import lombok.RequiredArgsConstructor;
...
@Slf4j
@Component
@RequiredArgsConstructor
public class LogInterceptor implements HandlerInterceptor {

    private final NCommonDAO ncommondao;
```

- 8행 Autowired import 삭제
- CustomWebConfig.java:27 가 이미 생성자 주입으로 받으므로 등록 코드 변경 없음

### 4-4. SystemLogAspect.java:36

변경 전(13행, 30~39행)
```java
import org.springframework.beans.factory.annotation.Autowired;
...
@Slf4j
@Aspect
@Component
public class SystemLogAspect {


	@Autowired
	protected LogInterceptor logInterceptor;

	private final ObjectMapper objectMapper = new ObjectMapper();
```

변경 후
```java
import lombok.RequiredArgsConstructor;
...
@Slf4j
@Aspect
@Component
@RequiredArgsConstructor
public class SystemLogAspect {

	private final LogInterceptor logInterceptor;

	private final ObjectMapper objectMapper = new ObjectMapper();
```

- `objectMapper` 는 선언과 동시에 초기화되므로 `@RequiredArgsConstructor` 생성자 인자에 들어가지 않음. 생성자 인자는 `logInterceptor` 1개
- 13행 Autowired import 삭제

### 4-5. WsdlCommonService.java:20

변경 전(7행, 16~21행)
```java
import org.springframework.beans.factory.annotation.Autowired;
...
@Slf4j
@Service
public class WsdlCommonService {

    @Autowired
    private WebServiceTemplate webServiceTemplate;
```

변경 후
```java
import lombok.RequiredArgsConstructor;
...
@Slf4j
@Service
@RequiredArgsConstructor
public class WsdlCommonService {

    private final WebServiceTemplate webServiceTemplate;
```

- 7행 Autowired import 삭제

### 4-6. WebServiceController.java:36

변경 전(5행, 31~37행)
```java
import org.springframework.beans.factory.annotation.Autowired;
...
@Tag(name = "6. webservice 기능")
@Slf4j
@RestController
public class WebServiceController extends BaseController {

	@Autowired
	WsdlCommonService wsdlCommonService;
```

변경 후
```java
import lombok.RequiredArgsConstructor;
...
@Tag(name = "6. webservice 기능")
@Slf4j
@RestController
@RequiredArgsConstructor
public class WebServiceController extends BaseController {

	private final WsdlCommonService wsdlCommonService;
```

- 5행 Autowired import 삭제
- BaseController 는 선언된 생성자가 없어 Lombok 생성자가 `super()` 를 호출함. 추가 변경 없음

## 5. 검증법

| No | 확인 | 명령 | 기대값 | 지금 값(2026-12-08) |
|---|---|---|---|---|
| 1 | 필드 위 @Autowired | Grep `@Autowired` 를 `nscm-be/src/main` 에서 `-A 1` 로 조회해 다음 줄이 필드 선언인 건수 집계 | 0건 | 6건 |
| 2 | @Autowired 전체 | 같은 검색 건수 | 1건(BaseService setter) | 6건 |
| 3 | 포맷 | `cd nscm-be && ./gradlew spotlessApply` | 오류 0 | 미실행(DB MODE) |
| 4 | 빌드 | `cd nscm-be && ./gradlew build` | BUILD SUCCESSFUL | 미실행(DB MODE) |
| 5 | 기동, 순환 참조 | `cd nscm-be && gradlew.bat bootRun` 로그에서 `BeanCurrentlyInCreationException`, `UnsatisfiedDependencyException` 검색 | 0건 | 미실행(DB MODE) |
| 6 | 조회 1건 동작 | 기동 후 화면 조회 1회(BaseService.selectList 경유), sqllog 테이블 적재 1건 이상 | 조회 성공, 로그 적재됨 | 미실행(DB MODE) |

### 5-1. 반영 전 값(2026-12-09 재조회)

- 조회: Grep `@Autowired`, 경로 `nscm-be/src/main`, `-A 2`
- 결과: 6건, 6파일. 6건 모두 다음 줄이 필드 선언임
- 줄 번호: BaseService.java:58, NCommonDAO.java:29, LogInterceptor.java:43, SystemLogAspect.java:36, WsdlCommonService.java:20, WebServiceController.java:36. 2026-12-08 값과 같음

### 5-2. 파일별 검증

| 절 | 파일 | 반영 뒤 확인 | 기대값 |
|---|---|---|---|
| 4-1 | BaseService.java | 58행 근처 `@Autowired` 다음 줄이 `public void setNcommondao(` | setter 위 1건, 필드 위 0건 |
| 4-2 | NCommonDAO.java | `private final NDBConnection ndbconnection;`, `@RequiredArgsConstructor` 있음 | `@Autowired` 0건 |
| 4-3 | LogInterceptor.java | `private final NCommonDAO ncommondao;`, `@RequiredArgsConstructor` 있음 | `@Autowired` 0건 |
| 4-4 | SystemLogAspect.java | `private final LogInterceptor logInterceptor;`, `@RequiredArgsConstructor` 있음 | `@Autowired` 0건 |
| 4-5 | WsdlCommonService.java | `private final WebServiceTemplate webServiceTemplate;`, `@RequiredArgsConstructor` 있음 | `@Autowired` 0건 |
| 4-6 | WebServiceController.java | `private final WsdlCommonService wsdlCommonService;`, `@RequiredArgsConstructor` 있음 | `@Autowired` 0건 |

### 5-3. 반영 뒤 담당자 절차

1. 4-1~4-6 변경을 6파일에 반영함
2. Grep `@Autowired` 를 `nscm-be/src/main` 에서 `-A 1` 로 조회함. 다음 줄이 필드 선언인 건수 0건, 전체 1건(BaseService setter)이면 통과
3. `cd nscm-be` 뒤 `gradlew.bat spotlessApply` 실행. 오류 0이면 통과
4. `gradlew.bat build` 실행. `BUILD SUCCESSFUL` 이면 통과. 실패하면 오류 첫 줄의 파일:라인을 4절 해당 항목과 대조함
5. `gradlew.bat bootRun` 실행. 로그에 `BeanCurrentlyInCreationException`, `UnsatisfiedDependencyException` 0건이면 통과
6. 화면 조회 1회 실행. 조회 성공, sqllog 테이블 적재 1건 이상이면 통과
7. 2~6 중 1건이라도 실패하면 6절 방법으로 되돌리고 실패 단계와 로그를 회신함

## 6. 되돌리기

6파일을 변경 전 코드로 복구함. `git checkout -- <6파일 경로>` 로 되돌릴 수 있음. DB 객체 변경 없음.

## 7. 이번 범위 밖에서 본 것

- WebServiceController.java:49 `ResponseEntity.ok(new BaseResponse(...))` 직접 작성. CLAUDE.md §4 절대 금지 ⑨(`successResponseEntity` 사용) 대상. 이번 변경에 넣지 않음
