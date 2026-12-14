# 요구 원장 판 초안(P3 항목 14)

- 생성: `_build_spec_draft.py`, 개선안 20261202204501_SELF
- 대상: `Doc/vm_multi_project/p0/asset_class.csv` 중 AS-IS 의존 Y, 분류 BASE 또는 BASE-TPL, 코드 넘김 목록(`spec_code_deferred.csv` 82개 파일)에 없는 문서 자산
- 행 105개(BASE 53, BASE-TPL 52), 원본 파일 26개
- 색인: `Doc/vm_multi_project/p3/spec_draft_index.csv`
- 대응표: `line_map.csv`
- 판: 원본 파일마다 `<원본 경로>.spec.md` 1개
- 교체 문장: `spec_text.json`. 행 키별 text, `_build_spec_draft.py --text` 로 이것만 다시 만듦

## 행 상태

- 초안: 87행
- 초안(신규 대상 아님): 18행

사람 확정 전 행은 판정 기준으로 쓰지 않음(플랜 3.8.1).

## 대응 줄 처리

- 대상 아님: 145줄
- 미해결: 50줄
- 변경 없음: 4줄
- 변환(용어표): 84줄
- 변환(일반 치환): 272줄
- 변환(판정 기준 교체): 1줄

## 바꾼 기준

- 대상 아님: AS-IS 실측, 런처, 차등 검증, AS-IS DB 접속 줄. 신규 프로젝트에 단계 2가 없고 단계 6에 차등 검증 행이 없음(플랜 3.8.2)
- 변환(용어표): `AS-IS 원문` → `요구 원천(문서, 위치)`, `AS-IS 파싱` → `요구 원장 생성`, `대조표` → `요구 원장`, `AS-IS ↔ TO-BE` → `요구 원장 ↔ TO-BE`, `AS-IS SP` → `요구 원장 actions.csv 의 SP`, kind `TOBE_DIFF` → `TOBE_DEV`
- 변환(일반 치환): 용어표에 없는 `AS-IS` 낱말을 `요구 원장` 으로 바꿈. 문장 뜻은 사람 확정 때 확인 필요
- 변환(판정 기준 교체): 문구에 AS-IS 가 없고 판정 틀만 AS-IS 대비인 항목(Q004)
- 미해결: AS-IS 전용 파일, 도구, 폴더 이름이 남은 줄. 요구 원장 경로와 도구 이름은 P11 에서 정함
- 변경 없음: 행의 kind 가 이미 TOBE_DEV 인 칸
- 바꾼 문장은 `tools/Docs/doc_style.py` 자동 정리(줄표, 굵은 글씨, 수식어, 번역투 표)를 거침
