# SCP0028 미검증 행별 조치 · 2026-12-01 라운드(CheckList 12-01 20:09 측정)

- 처리 대상 27행, 집계 33행, 합 60행(해소 원장 열린 행과 같음)

| 묶음 | 행 | 규칙 | 대상 | 원인 | 고칠 파일 |
|---|---|---|---|---|---|
| P1 저장 왕복 시험 값 | V-4121e73d | F1 | SCP0028 화면 | INCREMENT +1 이 LOT_SIZE 보다 커져 화면 업무 검증에 막힘. 값을 낮춰 다시 저장하지 않음. FLAKY 요약에 첫 시도 오류 문구가 없음 | tools/E2E/lib/crud.ts, tools/E2E/report.js, tools/Harness/verify/e2e_suite_ingest.py |
| P1 저장 왕복 시험 값 | V-970e2243 | F2 | SCP0028 화면 | INCREMENT +1 이 LOT_SIZE 보다 커져 화면 업무 검증에 막힘. 값을 낮춰 다시 저장하지 않음. FLAKY 요약에 첫 시도 오류 문구가 없음 | tools/E2E/lib/crud.ts, tools/E2E/report.js, tools/Harness/verify/e2e_suite_ingest.py |
| P1 저장 왕복 시험 값 | V-899509b0 | F4 | SCP0028 화면 | INCREMENT +1 이 LOT_SIZE 보다 커져 화면 업무 검증에 막힘. 값을 낮춰 다시 저장하지 않음. FLAKY 요약에 첫 시도 오류 문구가 없음 | tools/E2E/lib/crud.ts, tools/E2E/report.js, tools/Harness/verify/e2e_suite_ingest.py |
| P1 저장 왕복 시험 값 | V-7a589536 | F6 | SCP0028 화면 | INCREMENT +1 이 LOT_SIZE 보다 커져 화면 업무 검증에 막힘. 값을 낮춰 다시 저장하지 않음. FLAKY 요약에 첫 시도 오류 문구가 없음 | tools/E2E/lib/crud.ts, tools/E2E/report.js, tools/Harness/verify/e2e_suite_ingest.py |
| P1 저장 왕복 시험 값 | ES-9df30e6a | F1 | SCP0028 E2E crud 저장 왕복(edit-save) | INCREMENT +1 이 LOT_SIZE 보다 커져 화면 업무 검증에 막힘. 값을 낮춰 다시 저장하지 않음. FLAKY 요약에 첫 시도 오류 문구가 없음 | tools/E2E/lib/crud.ts, tools/E2E/report.js, tools/Harness/verify/e2e_suite_ingest.py |
| P2 숫자 칸 비교, 0 검증, 수정 행 수 0 검증 메시지 | V-4ff698de | E4 | MSG00084 | 조건이 칸 값을 변수 없이 Convert.ToInt64 로 비교함. 수정 행 세기 변수 == 0 을 위반 입력으로 만들지 못함 | tools/E2E/lib/numguard.ts(신규), Doc/e2e/specs/_trace.spec.ts |
| P2 숫자 칸 비교, 0 검증, 수정 행 수 0 검증 메시지 | T-16ce7bee | E4 | MSG00084 | 조건이 칸 값을 변수 없이 Convert.ToInt64 로 비교함. 수정 행 세기 변수 == 0 을 위반 입력으로 만들지 못함 | tools/E2E/lib/numguard.ts(신규), Doc/e2e/specs/_trace.spec.ts |
| P2 숫자 칸 비교, 0 검증, 수정 행 수 0 검증 메시지 | T-a5c1bb0f | E4 | MSG00084 | 조건이 칸 값을 변수 없이 Convert.ToInt64 로 비교함. 수정 행 세기 변수 == 0 을 위반 입력으로 만들지 못함 | tools/E2E/lib/numguard.ts(신규), Doc/e2e/specs/_trace.spec.ts |
| P2 숫자 칸 비교, 0 검증, 수정 행 수 0 검증 메시지 | T-fdfe4318 | E4 | MSG00099 | 조건이 칸 값을 변수 없이 Convert.ToInt64 로 비교함. 수정 행 세기 변수 == 0 을 위반 입력으로 만들지 못함 | tools/E2E/lib/numguard.ts(신규), Doc/e2e/specs/_trace.spec.ts |
| P2 숫자 칸 비교, 0 검증, 수정 행 수 0 검증 메시지 | T-141a62a1 | E4 | LOT_SIZE / Lot Size | 조건이 칸 값을 변수 없이 Convert.ToInt64 로 비교함. 수정 행 세기 변수 == 0 을 위반 입력으로 만들지 못함 | tools/E2E/lib/numguard.ts(신규), Doc/e2e/specs/_trace.spec.ts |
| P2 숫자 칸 비교, 0 검증, 수정 행 수 0 검증 메시지 | T-e025353a | E4 | MSG00099 | 조건이 칸 값을 변수 없이 Convert.ToInt64 로 비교함. 수정 행 세기 변수 == 0 을 위반 입력으로 만들지 못함 | tools/E2E/lib/numguard.ts(신규), Doc/e2e/specs/_trace.spec.ts |
| P2 숫자 칸 비교, 0 검증, 수정 행 수 0 검증 메시지 | V-356aae9e | E4 | MSG00133 | 조건이 칸 값을 변수 없이 Convert.ToInt64 로 비교함. 수정 행 세기 변수 == 0 을 위반 입력으로 만들지 못함 | tools/E2E/lib/numguard.ts(신규), Doc/e2e/specs/_trace.spec.ts |
| P2 숫자 칸 비교, 0 검증, 수정 행 수 0 검증 메시지 | T-a48de69e | E4 | MSG00133 | 조건이 칸 값을 변수 없이 Convert.ToInt64 로 비교함. 수정 행 세기 변수 == 0 을 위반 입력으로 만들지 못함 | tools/E2E/lib/numguard.ts(신규), Doc/e2e/specs/_trace.spec.ts |
| P2 숫자 칸 비교, 0 검증, 수정 행 수 0 검증 메시지 | T-cc3cc178 | E4 | MSG00133 | 조건이 칸 값을 변수 없이 Convert.ToInt64 로 비교함. 수정 행 세기 변수 == 0 을 위반 입력으로 만들지 못함 | tools/E2E/lib/numguard.ts(신규), Doc/e2e/specs/_trace.spec.ts |
| P3 Delete 팝업 저장 결과 메시지 | V-86e7f1e2 | G1 | MSG00031 | 실제 저장 응답 표본을 결과 증거 문구에서만 찾음. crud 시험의 _save_obs.json 에 main/SAVE 응답 있음 | tools/E2E/lib/btnpopup.ts, Doc/e2e/specs/_trace.spec.ts |
| P3 Delete 팝업 저장 결과 메시지 | V-a89007be | G1 | MSG00284 | 실제 저장 응답 표본을 결과 증거 문구에서만 찾음. crud 시험의 _save_obs.json 에 main/SAVE 응답 있음 | tools/E2E/lib/btnpopup.ts, Doc/e2e/specs/_trace.spec.ts |
| P3 Delete 팝업 저장 결과 메시지 | T-0caf6c62 | E4 | MSG00031 | 실제 저장 응답 표본을 결과 증거 문구에서만 찾음. crud 시험의 _save_obs.json 에 main/SAVE 응답 있음 | tools/E2E/lib/btnpopup.ts, Doc/e2e/specs/_trace.spec.ts |
| P3 Delete 팝업 저장 결과 메시지 | T-4677b9e5 | E4 | MSG00284 | 실제 저장 응답 표본을 결과 증거 문구에서만 찾음. crud 시험의 _save_obs.json 에 main/SAVE 응답 있음 | tools/E2E/lib/btnpopup.ts, Doc/e2e/specs/_trace.spec.ts |
| P3 Delete 팝업 저장 결과 메시지 | V-1a428856 | MS1 | MSG00284 | 실제 저장 응답 표본을 결과 증거 문구에서만 찾음. crud 시험의 _save_obs.json 에 main/SAVE 응답 있음 | tools/E2E/lib/btnpopup.ts, Doc/e2e/specs/_trace.spec.ts |
| P4 되돌린 수정 행 표시 | V-a99ddb18 | H2 | siMain.SetBGColor | 조건 표기가 RAW(action == FlagM) 에서 COL(CRUD_TYPE)=="M" 으로 바뀌어 편집으로 만드는 경로를 타지 않음 | tools/E2E/lib/btnpopup.ts |
| P5 필수 칸 화면 단위 | V-483219d8 | E3 | DataUtil.checkRequiredOfSpread | T775(12-01 21:53) 반영 전 실행(20:09~21:38) 결과 | 없음(T775 재측정) |
| P6 결함 유형 Cust Group, Active | V-f3e94ee4 | C2 | [DMF0005 결함 유형] Cust Group-End Customer-Sales Site 관계 · Acti | C2 관계 칸은 화면에 없음. Active 칸 저장 유지는 컬럼별 저장 왕복 V-28f35ca2 가 잼. 두 실측을 잇지 않음 | tools/Harness/verify/judge.py |
| P7 Model 조회조건 팝업 교체 | T-2c20a3fc | A6 | PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP | 대조표 기재 SP 를 이 화면이 부르지 않음(실측 호출 0건). 팝업 교체 룰 미등록 | 결정 R4-D1 |
| P7 Model 조회조건 팝업 교체 | T-fad117f6 | F4 | PKG_SCM0002.P_SCM0002_GET_ITEM_BY_DIVISION_POPUP | 대조표 기재 SP 를 이 화면이 부르지 않음(실측 호출 0건). 팝업 교체 룰 미등록 | 결정 R4-D1 |
| P8 버튼 권한 조회 SP | T-85737798 | A1 | PR_GET_MNU_BTN_AUTH | AS-IS 에 짝이 없는 TO-BE 공용 권한 SP 를 결과 비교 대상으로 잡음 | tools/Harness/verify/mapping_trace.py |
| P9 팝업 정렬 키 TO_SITE | EG-01c8faf5 | A6 | SCP0028 문자 정렬 PKG_SCP0028.P_SCM0002_GET_SHIPMENT_LOT_SIZE_PO | 별칭 없는 단일 표 부분 질의 칸을 원본 표까지 잇지 못함. 같은 정렬 문장이 둘이면 첫 문장만 봄 | tools/Harness/verify/sort_ci_check.py |
| P10 조회조건 Valid 콤보 ALL 행 | FACT-e9f8884f | - | combo_src.csv cboValid | 컨트롤 DataBind 둘째 인수 true 의 ALL 행을 적지 않음 | tools/Harness/verify/facts_combosrc.py |

## 집계 행(하위 행을 따라감, 따로 고치지 않음)

V-2fe30674, V-c7287af7, T-59af1afb, T-7b306e42, T-f4dca6bb, T-98554096, T-f2027c89, T-916f876d, T-ec3bc4f9, T-4f008f49, T-f28a6054, T-730ab462, T-4bd5c596, T-81eb0db7, T-9bafae9c, T-8c1a9dab, T-14732ce2, T-8c1cb108, T-9466f72f, T-6c69b6ac, T-e57376d2, T-80e70b77, T-7754adb7, T-e8824582, T-b5cbb882, T-e3b75e51, T-f7a95dc6, T-c9e36f25, T-c25bebfb, T-4f69770d, T-0adfea94, T-b2cff1d9, T-4cec401b

- 원장 미검증 56행 = 목록에 있는 행 56 + 목록 밖 0. 목록의 나머지 4행은 AI후보(FAIL, 판정필요, 사실 검토) 임
