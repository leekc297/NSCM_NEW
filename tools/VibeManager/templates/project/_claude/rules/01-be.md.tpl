---
paths:
  - "{{beRoot}}/**"
---
# BE 규약 ({{tobeBe}}, {{beRoot}} 파일을 만질 때 자동 로드)

생성 {{createdDate}}. 팩 규약을 받은 뒤 채움.

## A. 계층
- Controller → Service(interface) → ServiceImpl → 공통 Service → DB 호출

## B. 명명, 표준 응답
- 명명 규약: 미정
- 표준 응답 형식: 미정

## C. 금지
- Controller 에서 SQL 직접 실행, 필드 주입, 하드코딩 SQL ID
