# MES 표준 업무 흐름

- 행 상태: 초안(domainpack_v1.json row_status). 생성 기준으로 쓰기 전 사람 확정 필요
- 단계 번호 = modules.csv process_step. 상태 값 = rules/state_transitions.csv
- min_grade = 그 단계 화면이 modules.csv include_<등급> 에서 처음 '제외'가 아닌 등급. 상태 변화 등급은 rules/state_transitions.csv min_grade 를 따름
- 근거: 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.5(processes.md 행 '지시 → 실적 → 검사 → 입고'), 개선안 20261208230505_SELF

## PRODUCTION 생산 기본 흐름(기준정보 → 지시 → 실적 → 검사 → 입고)

| 단계 번호 | 단계 이름 | module_id | 입력 엔터티 | 출력 엔터티 | 상태 변화 | min_grade |
|---|---|---|---|---|---|---|
| 1 | 기준정보 등록 | MD | 없음 | ITEM, PROCESS, BOM, WORK_CENTER, ROUTING | 없음 | S |
| 2 | 작업 지시 등록, 확정 | WO | ITEM, PROD_PLAN | WORK_ORDER | WO_STATUS 대기 → 확정 | S |
| 3 | 생산 실적 입력 | PRD | WORK_ORDER | PROD_RESULT, DEFECT, LOT | WO_STATUS 확정 → 진행, RESULT_STATUS 등록 | S |
| 4 | 품질 검사 | QC | PROD_RESULT, INSPECT_ITEM | INSPECT_RESULT | RESULT_STATUS 등록 → 검사 대기 → 확정, INSP_STATUS 대기 → 확정 | S |
| 5 | 생산 입고 | INV | PROD_RESULT | INV_TRANS, INVENTORY | RESULT_STATUS 확정 때 입고 수불 생성 | S |

- S 등급 4단계는 QC_INPUT 선택 화면만 있고 검사 상태 전이는 M 등급부터임. S 등급은 3단계 실적 확정(RESULT_STATUS 등록 → 확정)에서 5단계로 감
- S 등급 5단계는 INV_TRANS_LIST(입출고 관리, 단일 그리드)에서 처리함. 실적 확정 때 생긴 입고 수불을 조회하고 출고, 조정 수불을 행으로 입력함. INV_RECEIPT 는 S 선택 화면임
- INV_STOCK(재고 현황)은 INVENTORY 현재 수량만 보여 줌. 입고, 출고 기록은 INV_TRANS 에 남김
- 2단계 지시 완료(WO_STATUS 진행 → 완료)는 지시 수량만큼 실적이 확정된 뒤 생산 관리자가 처리함

## PLAN_TO_ORDER 생산 계획 전개

| 단계 번호 | 단계 이름 | module_id | 입력 엔터티 | 출력 엔터티 | 상태 변화 | min_grade |
|---|---|---|---|---|---|---|
| 2 | 생산 계획 수립 | WO | ITEM | PROD_PLAN | PLAN_STATUS 작성 → 승인 요청 → 확정 | M |
| 2 | 작업 지시 전개 | WO | PROD_PLAN | WORK_ORDER | PLAN_STATUS 확정 → 지시 전개, WO_STATUS 대기 | L |
| 2 | 작업 일정 배치 | WO | WORK_ORDER, WORK_CENTER | WORK_ORDER | 없음 | L |

## MATERIAL_ISSUE 자재 출고

| 단계 번호 | 단계 이름 | module_id | 입력 엔터티 | 출력 엔터티 | 상태 변화 | min_grade |
|---|---|---|---|---|---|---|
| 3 | 자재 출고 | INV | WORK_ORDER, ITEM | INV_TRANS | 없음 | S |
| 5 | 재고 실사 | INV | INVENTORY | INVENTORY, INV_TRANS | 없음 | M |

- S 등급 자재 출고는 INV_TRANS_LIST 에서 TRANS_TYPE 출고 행으로 입력함. INV_ISSUE 는 S 선택 화면이고 M 등급부터 필수임

## EQUIPMENT 설비 관리(생산 흐름 밖)

| 단계 번호 | 단계 이름 | module_id | 입력 엔터티 | 출력 엔터티 | 상태 변화 | min_grade |
|---|---|---|---|---|---|---|
| 없음 | 설비 등록 | EQP | WORK_CENTER | EQUIPMENT | 없음 | M |
| 없음 | 비가동 입력 | EQP | EQUIPMENT | EQUIP_DOWN | 없음 | M |
| 없음 | 보전 계획 | EQP | EQUIPMENT | EQUIP_PM | 없음 | L |

## MONITORING 현황 감시(생산 흐름 밖, 조회 전용)

| 단계 번호 | 단계 이름 | module_id | 입력 엔터티 | 출력 엔터티 | 상태 변화 | min_grade |
|---|---|---|---|---|---|---|
| 없음 | 라인 현황판 | MON | WORK_ORDER, PROD_RESULT, EQUIPMENT | 없음 | 없음 | M |
| 없음 | 생산 KPI 대시보드 | MON | PROD_RESULT, DEFECT | 없음 | 없음 | L |
| 없음 | 작업 지시 칸반 | MON | WORK_ORDER | 없음 | WO_STATUS 열 이동 = 상태 전이 규칙 적용 | L |
