---
name: role-security-dep-audit
description: nscm-fe pnpm-lock.yaml, nscm-be build.gradle, tools/VibeManager/package.json 의 의존 패키지 버전을 오프라인 OSV 원장과 대조해 알려진 취약점 ID, 위험도, 고친 버전을 CSV 로 낼 때 쓴다. Read, Grep 으로 버전을 하나씩 찾지 않고 dep_audit.py 를 돌린다.
---

# 의존 패키지 취약점 점검(dep_audit.py)

## 실행
```
python tools/Role/security/dep_audit.py
python tools/Role/security/test_dep_audit.py
```
- 결과: `Doc/VMO_ROLES/security/dep_audit.csv`(취약 행 VULN, 버전 미확인 행 VERSION_UNKNOWN), `Doc/VMO_ROLES/security/dep_inventory.csv`(읽은 패키지 전체)
- 열: source, ecosystem, package, version, vuln_id, aliases, severity, fixed_version, status, line, note
- 입력 하나만 보려면 나머지를 빈 값으로 줌: `--gradle "" --pkg ""`
- 2026-12-09 실행: 패키지 924개(lock 872, gradle 52, VibeManager 0), 0.155초

## 원장
- `tools/Role/security/osv/` 아래 `*.json`, `*.zip` 을 읽음. 내려받는 곳은 `osv/README.md`
- 2026-12-09 원장 파일 0개. 이 상태 결과는 취약 0건이고 점검 결과가 아님. 보고할 때 '원장 없음'으로 적음
- 네트워크 접근 없음. zip 은 대상 패키지 이름이 든 항목만 json 으로 읽음. all.zip 을 넣은 뒤 30초 안 여부는 미측정

## 입력별 사실
- `nscm-fe/pnpm-lock.yaml`: lockfileVersion 9.0. `packages:` 절(411행~)의 2칸 들여쓴 키 `이름@버전` 872개. `snapshots:` 절은 같은 키에 피어 표기가 붙어 중복이라 읽지 않음. `packages:` 다음 빈 줄을 절 끝으로 보면 0개가 나옴
- `nscm-be/build.gradle`: 따옴표 좌표 49줄 중 버전 없는 28줄은 Spring Boot BOM 관리라 VERSION_UNKNOWN. 실제 버전은 `gradlew dependencies` 결과가 있어야 앎(도구 범위 밖)
- `implementation files('lib/sapjco3.jar')`(88행)은 좌표가 없어 대조 대상 아님
- `org.apache.poi:poi-ooxml` 이 5.4.1(54행), 5.2.3(94행) 두 줄로 있음. 둘 다 행으로 남김
- 플러그인 id 는 Maven 좌표로 바꿔 대조: org.springframework.boot → org.springframework.boot:spring-boot, io.spring.dependency-management → io.spring.gradle:dependency-management-plugin, com.diffplug.spotless → com.diffplug.spotless:spotless-plugin-gradle
- `tools/VibeManager/package.json`: dependencies, devDependencies 없음(0개). 생기면 ^ ~ 를 떼고 최소 버전으로 대조하고 note 에 '범위 지정'을 적음

## 대조 방법
- OSV affected.versions 목록에 있으면 영향. ranges 는 SEMVER, ECOSYSTEM 만 봄(GIT 은 건너뜀). introduced ~ fixed 미만, introduced ~ last_affected 이하, limit 미만
- npm 버전 = semver(사전 배포 < 정식). Maven 버전 = alpha < beta < milestone(M) < rc < snapshot < 정식 < sp, 모르는 한정자(jre 등)는 정식보다 큼
- 위험도 = database_specific.severity(GHSA 의 LOW, MODERATE, HIGH, CRITICAL). 없고 CVSS 벡터만 있으면 '미확인(CVSS_V3 벡터만)'
- 고친 버전 = 같은 범위의 fixed 중 지금 버전보다 큰 값. 없으면 '고친 버전 없음'
