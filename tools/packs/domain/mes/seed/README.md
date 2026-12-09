# MES seed 생성 규칙

- 플랜 3.9.5 seed/, 3.9.6 297줄 기준. 기준 데이터(코드 그룹)를 먼저 만들고 다른 시드·샘플 행은 그 키만 참조함
- `_groups.csv` = 코드 그룹 15행(그룹 14개). 그룹마다 쓰는 엔터티 칸(entity_id, attr_id), 값 출처, 확인 방식, 넣는 등급
- `<그룹>.csv` = 값이 rules/ 에 정해진 고정 그룹 6개(WO_STATUS, PLAN_STATUS, RESULT_STATUS, INSP_STATUS, JUDGE_CD, TRANS_TYPE). 코드 = rules/ 상태 이름. 코드 값 형식은 G4 DB 설계 때 확정
- 사용자 확인 그룹 8개(ITEM_TYPE, UNIT_CD, DEFECT_CD, CAUSE_CD, WH_CD, EQP_STATUS, DOWN_CD, PM_TYPE)는 값 파일 없음. 생성 때 사용자 입력을 받아 만듦
- 수량, 금액, 일자 같은 값은 넣지 않음. 생성 규칙을 사람이 확정함
- 검증: 모든 행의 entity_id, attr_id 가 entities.csv 에 있음. group_id 가 glossary.csv kind 코드 그룹에 있음
