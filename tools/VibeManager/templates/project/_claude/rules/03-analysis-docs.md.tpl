---
paths:
  - "{{docRoot}}/**"
---
# 분석 산출물 규약 ({{docRoot}} 파일을 만질 때 자동 로드)

생성 {{createdDate}}.

## A. 폴더
| 산출물 | 폴더 |
|---|---|
| AS-IS 사실 | `{{docRoot}}/asisfacts` |
| TO-BE 사실 | `{{docRoot}}/tobefacts` |
| 생성 결과 | `{{docRoot}}/gen` |
| 검증 결과 | `{{docRoot}}/verify` |

## B. 문장
- 문장 규칙 = tools/VibeManager/rules/50_DOC_STYLE.md
- 문서 셀은 개조식('~함', '~임')
