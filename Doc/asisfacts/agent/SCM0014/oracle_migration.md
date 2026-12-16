# SCM0014 Oracle 전환 점검

## 1. 호출 SP 인벤토리
| FoxQuery 키 | 객체 | 유형 | 참조 객체 | 호출 위치 |
|---|---|---|---|---|
| SCM.SCM0014_GET_VALIDATION_SHIPMENT_RESULT | SCM0014_GET_VALIDATION_SHIPMENT_RESULT | SP | FN_GET_SHIPMENT_NO_DISPLAY, SCM_MST_ITEM_SN, FN_GET_ITEM_OPERATION_GROUP, SCM_DNM_INTRANSIT_C, SCP_MST_BOD_N_V, STRING_SPLIT | Find_Data:322 |
| SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH | foxquery_sql\SCM.GET_DATE_RANGE_YESTERDAY_BEFORE_1MONTH.sql | statement | FN_MULTY_TIME | GetDayRange:165 |
| biz:CommonData.CommonDataList | UP_FX_GetCommonDataList | 공통 SP | 2절 코드분기 | InitControls:155, dtDivision:38 |

### SCM0014_GET_VALIDATION_SHIPMENT_RESULT 참조 객체
| 객체 | 구분 |
|---|---|
| SCM_MST_ITEM_SN | 테이블 SELECT |
| SCM_DNM_INTRANSIT_C | 테이블 SELECT |
| SCP_MST_BOD_N_V | 뷰 SELECT (이름 기준, 객체 유형 확인 필요) |
| FN_GET_SHIPMENT_NO_DISPLAY | 함수 |
| FN_GET_ITEM_OPERATION_GROUP | 함수 |
| STRING_SPLIT | MSSQL 내장 함수 |

- EXEC 체인: SCM0014_GET_VALIDATION_SHIPMENT_RESULT 자기 자신 1건. 하위 SP 호출 없음

## 2. 공통코드 분기
| code | 테이블 | 호출 위치 |
|---|---|---|
| LookupCommon | SCM_ADM_LOOKUP_MASTER, SCM_ADM_LOOKUP_MASTER_DETAIL | InitControls:155 |
| MyDivision | SCM_MST_DIVISION, TB_FX_USERGROUPAUTHEXTENTION | <field:dtDivision>:38, NowGroupID 사용 |

## 3. FoxQuery 미등록, 직접 호출 SP
- FoxQuery 미등록 0건
- 직접 호출 SP 0건
- 주석 처리됨 호출 0건

## 4. Oracle 전환 확인 포인트
| 번호 | 대상 | 내용 |
|---:|---|---|
| 1 | STRING_SPLIT | MSSQL 키워드 잔존 금지 대상임. Oracle 분리 함수 또는 REGEXP_SUBSTR + CONNECT BY 로 바꿈. 분리 대상 파라미터는 Project, Model 여러 줄 입력으로 추정되며 SP 원문 확인 필요 |
| 2 | FN_GET_SHIPMENT_NO_DISPLAY, FN_GET_ITEM_OPERATION_GROUP | Oracle 이관 여부 확인 필요 |
| 3 | FN_MULTY_TIME | 기간 기본값 statement 가 사용함. Oracle 이관 여부 확인 필요 |
| 4 | SCP_MST_BOD_N_V | SCP 도메인 객체를 SCM SP 가 참조함. TO-BE 스키마 위치 확인 필요 |
| 5 | 결과 컬럼 | 코드 필드 22건, 메타 25건. SP 결과셋 컬럼명 대조 미실행 |
| 6 | 컬럼명 대소문자 | Trans_Mode, NICK_NAME 혼용. Oracle 별칭 대문자 처리 시 FE 바인딩 키 확인 필요 |

## 5. 난이도 근거
- 조회 SP 1건, 저장 SP 0건
- MSSQL 전용 함수 1건 (STRING_SPLIT)
- 사용자 함수 3건 (FN_GET_SHIPMENT_NO_DISPLAY, FN_GET_ITEM_OPERATION_GROUP, FN_MULTY_TIME)
- 동적 SQL 여부 미확인
