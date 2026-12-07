# P6 문장 규칙 검사 결과 (2026-12-04 22:28:20)

명령 `python -u tools/Docs/doc_style.py <4개 파일> --out Doc/vm_multi_project/p6/_doc_style`, 종료 코드 0. 출력 원문은 run.log.

| 파일 | 문장 수 | 위반 |
|---|---|---|
| Doc/vm_multi_project/p6/REPORT.md | 73 | 0 |
| Doc/vm_multi_project/p6/changed_outside.md | 53 | 0 |
| Doc/vm_multi_project/p6/git_same.md | 35 | 0 |
| Doc/verify/_TWO_SCREENS_DECISIONS.md 480~490줄(P6 절 W1~W7) | 9 | 0 |
| 합계 | 170 | 0 |

- 결정 목록 P6 절은 480~490줄을 _TWO_SCREENS_DECISIONS_P6_L480-490.md 로 잘라 검사함. 줄 번호는 사본 기준이고 원본 줄 = 사본 줄 + 479
- 위반 0건이라 .style.csv 는 만들어지지 않음(doc_style.py 685행, 위반이 있을 때만 씀)
- Doc/_doc_style 에 쓴 파일 없음
