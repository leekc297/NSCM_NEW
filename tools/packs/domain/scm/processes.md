# SCM 표준 업무 흐름

- 행 상태: 초안(domainpack_v1.json row_status). 생성 기준으로 쓰기 전 사람 확정 필요
- 단계 번호 = modules.csv process_step(지금 빈칸, 확정 때 채움). 상태 값 = rules/state_transitions.csv, 계산 = rules/calculations.csv, 검증 = rules/validations.csv
- min_grade = 그 단계 화면이 modules.csv include_<등급> 에서 처음 '제외'가 아닌 등급. 상태 변화 등급은 rules/state_transitions.csv min_grade 를 따름
- 근거: 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.5(SCM 권장안 '업무 지식에서 회사 고유 값을 뺀 것'), 개선안 20261208230508_SELF. 회사 분석 산출물은 개념 참고만 했고 코드 값, 화면ID, 테이블 이름은 옮기지 않음

## PLAN_CYCLE 계획 주기(기준정보 → 버전 생성 → 수요 계획 → 공급 계획 → 생산 계획 → 버전 확정)

| 단계 번호 | 단계 이름 | module_id | 입력 엔터티 | 출력 엔터티 | 상태 변화 | min_grade |
|---|---|---|---|---|---|---|
| 1 | 기준정보 등록 | MST | 없음 | ITEM, SITE, ITEM_SITE, CUSTOMER, PLAN_CALENDAR | 없음 | S |
| 1 | 리드타임, BOM 등록 | MST | ITEM, ITEM_SITE | LEAD_TIME, BOM | 없음 | M |
| 2 | 계획 버전 생성 | DP | PLAN_CALENDAR | PLAN_VERSION | VER_STATUS 작성 | S |
| 3 | 판매 실적 수신 | DP | 없음 | SALES_ACTUAL | 없음 | S |
| 3 | 수요 계획 작성 | DP | SALES_ACTUAL, ITEM, CUSTOMER, PLAN_VERSION | DEMAND_PLAN | 없음 | S |
| 3 | 수요 계획 확정 | DP | DEMAND_PLAN | DEMAND_PLAN | VER_STATUS 작성 → 수요 확정 | S |
| 4 | 시나리오 작성 | SP | PLAN_VERSION, CAPACITY | PLAN_SCENARIO | SCN_STATUS 작성 | M |
| 4 | 공급 계획 계산, 조정 | SP | DEMAND_PLAN, INVENTORY, SAFETY_STOCK, LEAD_TIME, BOM | SUPPLY_PLAN | 없음 | S |
| 4 | 시나리오 채택 | SP | PLAN_SCENARIO, SUPPLY_PLAN | PLAN_SCENARIO | SCN_STATUS 작성 → 채택 | M |
| 5 | 생산 계획 배정 | PP | SUPPLY_PLAN, CAPACITY | PRODUCTION_PLAN | 없음 | S |
| 6 | 계획 버전 확정 | DP | PLAN_VERSION | PLAN_VERSION | VER_STATUS 수요 확정 → 확정 | S |
| 7 | 계획 버전 마감 | DP | PLAN_VERSION | PLAN_VERSION | VER_STATUS 확정 → 마감 | M |

- S 등급은 시나리오가 없음. 4단계 공급 계획은 버전당 1안이고 BOM 전개, 리드타임 오프셋을 쓰지 않음(엔터티 min_grade M)
- 확정 버전 행(DEMAND_PLAN, SUPPLY_PLAN, PRODUCTION_PLAN)은 수정하지 않음. 고치려면 확정 버전을 기준 버전(BASE_VER)으로 새 버전을 만듦(rules/validations.csv VER_EDIT_LOCK)
- 6단계 확정 결과를 외부 시스템(구매, 생산 실행)으로 보내는 연계는 도메인 팩 범위 밖. 프로젝트 연계 설계에서 정함

## INVENTORY 재고 관리(계획 입력)

| 단계 번호 | 단계 이름 | module_id | 입력 엔터티 | 출력 엔터티 | 상태 변화 | min_grade |
|---|---|---|---|---|---|---|
| 없음 | 재고 수신 | INV | 없음 | INVENTORY | 없음 | S |
| 없음 | 안전 재고 산정 | INV | ITEM_SITE, DEMAND_PLAN | SAFETY_STOCK | 없음 | S |

- 재고는 외부 시스템(창고, ERP)에서 받는 행. 도메인 팩은 수불을 다루지 않음
- 안전 재고 산정 방식 일수(SS_METHOD 일수)는 M 부터. S 는 수량 고정만 씀

## CAPACITY 생산 능력 관리(계획 입력)

| 단계 번호 | 단계 이름 | module_id | 입력 엔터티 | 출력 엔터티 | 상태 변화 | min_grade |
|---|---|---|---|---|---|---|
| 없음 | 생산 능력 등록 | PP | SITE, PLAN_CALENDAR | CAPACITY | 없음 | S |

## MONITORING 현황 조회(계획 흐름 밖, 조회 전용)

| 단계 번호 | 단계 이름 | module_id | 입력 엔터티 | 출력 엔터티 | 상태 변화 | min_grade |
|---|---|---|---|---|---|---|
| 없음 | 수요 계획 현황 | DP | DEMAND_PLAN, SALES_ACTUAL | 없음 | 없음 | M |
| 없음 | 공급 계획 현황 | SP | SUPPLY_PLAN, DEMAND_PLAN | 없음 | 없음 | M |
| 없음 | 생산 일정 조회 | PP | PRODUCTION_PLAN, CAPACITY | 없음 | 없음 | L |
| 없음 | 재고 현황 | INV | INVENTORY, SAFETY_STOCK | 없음 | 없음 | M |
