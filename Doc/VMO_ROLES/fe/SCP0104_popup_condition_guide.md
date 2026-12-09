# SCP0104 CAPA Line, SOP 모델 팝업 조회조건 전달 확인 (2026-12-08 23:20)

대상 fixlist 행: Doc/verify/SCP0104/fixlist.csv FX-SCP0104-002(V-73037cda), FX-SCP0104-003(V-e38e474a)

## 1. 정적 비교 결과: FE 수정할 곳 없음

| 팝업 | AS-IS 인자 | TO-BE 전달 | 결과 |
|---|---|---|---|
| CAPA Line(P03) | SCP0104_CAPA_Line_Assign.cs:5954-5975 ShowLine: Division, Site, Plant, Building(factory), Line | CapaLineAssign.tsx:900-906 divisionId, initialSiteIds, initialPlantIds, initialFactoryIds, initialLineIds | 5개 일치 |
| SOP 모델(P02) | SCP0104_CAPA_Line_Assign.cs:5892-5928 ShowSopAssignModel: Version, Version Seq, Division, Site, Plant, Building, Line, Operation, Item(빈값), Line Type(electrode_type) | CapaLineAssign.tsx:915-925 divisionId, verId, verSeq, initialSiteIds, initialPlantIds, initialFactoryIds, initialLineIds, initialOperationIds, initialElectrodeTypes. Item 은 CapaLineAssignModelModal.tsx:194 p_item_id '' 고정 | 10개 일치 |

- AS-IS 값 출처: `_site`, `_ori_site` 둘 다 clbSite.ControlValues 현재 값(cs:455-486). TO-BE 도 조회 전 입력값 sc 를 넘김.
- 받는 쪽: CapaLineModal.tsx:269-278 열 때 다섯 값으로 조건을 채우고 :285-289 에서 첫 조회함. CapaLineAssignModelModal.tsx:153-167 열 때 일곱 값으로 조건을 채움. ELTR 시트는 Operation, Line Type 을 비움(조건 컨트롤 숨김 축).
- 위 비교는 코드 읽기 결과임. 화면 실측은 미측정.

## 2. 행을 닫지 못한 이유

- 두 행 판정은 Doc/verify/_user_verdicts_direct.csv 125, 126행 사용자 판정 FAIL(2026-11-18)이 정함. verify_ledger.csv expect_src = USER_VERDICT, 원판정 NOT_RUN.
- judge.py:2492-2502 는 사용자 판정을 결과로 덮음. E2E 근거가 '[재실측' 으로 시작하고 PASS 또는 FAIL 이면 덮지 않음(judge.py:2493, :1057).
- Doc/verify/SCP0104/e2e_results.json 에 두 행, ShowLine, ShowSopAssignModel 기록 0건. Doc/verify/SCP0104/e2e 안에 G5 시험 0건. run_verify.py --only 는 팝업 단계를 건너뜀(run_verify.py:1613 도움말).
- run_verify.py SCP0104 --only G5 를 돌려도 두 행을 재는 시험이 없고 사용자 FAIL 이 그대로 남음. 이 판단으로 실행하지 않음. 같은 시각 judge.py, make_verify_docs.py 를 다른 VMO 반영(20261205194530_SELF, 20261205181803_SELF)이 고치는 중이라 판정 문서 재생성도 미룸.

## 3. 닫는 방법(사용자 결정 필요)

| 선택 | 바뀌는 것 |
|---|---|
| A 권장: 사용자가 화면에서 두 팝업을 열어 메인 Site, Plant, Building, Line 값이 채워지는지 보고 _user_verdicts_direct.csv 125, 126행 verdict 를 PASS 로 바꿈 | 다음 run_verify.py SCP0104 에서 두 행 PASS, fixlist action_needed N |
| B: 팝업 인자 실측 시험(evidence '[재실측' 표식)을 검사기에 추가 | 검증엔진 범위 작업. FE 역할 범위 밖 |

검증법: run_verify.py SCP0104 실행 뒤 `python -c "import csv;[print(r['row_id'],r['result']) for r in csv.DictReader(open('Doc/verify/SCP0104/verify_ledger.csv',encoding='utf-8-sig')) if r['row_id'] in ('V-73037cda','V-e38e474a')]"` 두 행 PASS 확인.
되돌리기: _user_verdicts_direct.csv 두 행 verdict 를 FAIL 로 되돌림.

## 4. 사용자 재판정 요청문 (2026-12-09 03:10 추가)

코드 재확인(2026-12-09 03:08 읽음):
- CapaLineAssign.tsx:903-904 CAPA Line 팝업에 initialSiteIds={sc.siteIds}, initialPlantIds={sc.plantIds} 를 넘김. :921-922 SOP 모델 팝업도 같은 두 값을 넘김.
- CapaLineModal.tsx:269-278 열 때 Site, Plant, Building, Line 을 넘겨받은 값으로 채우고 :285-289 에서 그 조건으로 첫 조회함.
- components/modals/CapaLineAssignModelModal.tsx:153-167 열 때 Site, Plant, Building, Line, Operation, Line Type 을 넘겨받은 값으로 채우고 :222 에서 첫 조회함. ELTR 시트는 Operation, Line Type 을 비움.
- 위 전달 코드가 사용자 FAIL 판정(2026-11-18) 앞에 들어갔는지 뒤에 들어갔는지 미확인(git 이력 미조회). 화면 실측은 미측정.

요청문:

> SCP0104 CAPA Line 배정 화면 팝업 2건을 다시 판정해 주십시오.
>
> 1. CAPA Line 팝업(FX-SCP0104-002, V-73037cda)
>    - 지난 판정: 2026-11-17 AS-IS 런처 실측 메인 Site ALL 79행, A001 선택 17행. TO-BE 팝업이 늘 ALL 로 시작해 2026-11-18 사용자 판정 FAIL('둘 다 오류', _TWO_SCREENS_DECISIONS.md:101, :154).
>    - 재현: 메인 조회조건 Site 에서 A001 만 고름. 조회 버튼은 누르지 않아도 됨. CAPA Line 팝업을 엶.
>    - 기대: 팝업 Site 가 A001 로 채워지고 17행이 나옴. 메인 Site ALL 로 열면 79행.
> 2. SOP 모델 팝업(FX-SCP0104-003, V-e38e474a)
>    - 지난 판정: AS-IS 런처 실측 메인 Site ALL 50행, A001 선택 2행. 2026-11-18 사용자 판정 FAIL(_TWO_SCREENS_DECISIONS.md:102, :154).
>    - 재현: 메인 조회조건 Site 에서 A001 만 고름. SOP 탭에서 신규(Insert)로 SOP 모델 팝업을 엶.
>    - 기대: 팝업 Site 가 A001 로 채워지고 2행이 나옴. 메인 Site ALL 로 열면 50행.
>
> 결과가 기대와 같으면 PASS, 다르면 FAIL 과 나온 행 수를 회신해 주십시오. 회신에 따라 _user_verdicts_direct.csv 125, 126행 판정을 바꾸겠습니다.

기대 행 수는 2026-11-17 AS-IS 런처 실측값임. 그 뒤 데이터 변경 여부는 미확인. AS-IS 와 TO-BE 를 같은 시각에 열어 행 수를 비교함.
