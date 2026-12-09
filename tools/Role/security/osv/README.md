# OSV 오프라인 원장 자리

dep_audit.py 가 이 폴더 아래 `*.json`, `*.zip` 을 읽음. 하위 폴더도 읽음. 이 파일(README.md)은 읽지 않음.

- npm: https://osv-vulnerabilities.storage.googleapis.com/npm/all.zip → `osv/npm/all.zip`
- Maven: https://osv-vulnerabilities.storage.googleapis.com/Maven/all.zip → `osv/Maven/all.zip`
- 항목 1건 json, 항목 목록 json, `{"vulns": [...]}` 형식 json 도 읽음

2026-12-09 기준 원장 파일 0개. 내려받기는 사람이 함. dep_audit.py 는 네트워크에 접근하지 않음.
zip 크기와 읽는 시간은 미측정.
