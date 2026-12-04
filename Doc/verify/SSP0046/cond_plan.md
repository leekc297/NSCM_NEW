# SSP0046 조회조건 계획

- 측정 2026-12-03 21:41:55, 소요 14.2초, 실행 133회
- PKG 변경 시각 {"DMF0002_GET_TITLESET_POPUP": {"PROCEDURE": "2026-11-23 17:52:44"}, "PKG_SSP0046": {"PACKAGE": "2026-11-26 11:08:53", "PACKAGE BODY": "2026-11-26 11:38:25"}}

## 시험 시나리오

| 시트 | 목적 | 조회조건 | 기대 행 수 | 쓰는 시험 |
|---|---|---|---|---|
| Cell Biz | 기본 조건 | 조건 없음 | 0 | 첫 조회 |
| Cell Biz | 조회 결과 없음 | Team=LGESHD.생산기획팀 | 0 | 조회 뒤 빈 시트와 안내 문구 |
| Cell Biz | 1행 | 찾지 못함 | - | 셀 값 대조, 1행 편집 |
| Cell Biz | 2행 | 찾지 못함 | - | 2행 선택, 복사, 중복 검사 |
| Cell Biz | 3행 | 찾지 못함 | - | 정렬, 필터, 붙여넣기 |
| Cell Biz | 5행 이상 | 찾지 못함 | - | 스크롤, Excel 내려받기, 여러 행 선택 |
| Cell Biz | 행이 가장 많은 조건 | 찾지 못함 | - | 조회 값 대조, 합계 |
| Cell Biz | 저장 시험용 | 찾지 못함 | - | 저장, 삭제, 되돌리기 |
| Cell Biz | Division 81 | Division=81 Automotive Battery | 0 | Division 별 조회 |
| Cell Biz | Division 82 | Division=82 ESS Battery | 0 | Division 별 조회 |
| Cell Biz | Division 81_UC | Division=81_UC Automotive Battery(UC) | 0 | Division 별 조회 |
| Cell Biz | Division 81_HM | Division=81_HM Automotive Battery(HM) | 0 | Division 별 조회 |
| Cell Biz | Division 81_ST | Division=81_ST Automotive Battery(ST) | 0 | Division 별 조회 |
| Cell Biz | Division 81_HD | Division=81_HD Automotive Battery(HD) | 0 | Division 별 조회 |
| Cell Biz | Division 81_HG | Division=81_HG Automotive Battery(HG) | 0 | Division 별 조회 |
| Pack Biz | 기본 조건 | 조건 없음 | 0 | 첫 조회 |
| Pack Biz | 조회 결과 없음 | Team=LGESHD.생산기획팀 | 0 | 조회 뒤 빈 시트와 안내 문구 |
| Pack Biz | 1행 | 찾지 못함 | - | 셀 값 대조, 1행 편집 |
| Pack Biz | 2행 | 찾지 못함 | - | 2행 선택, 복사, 중복 검사 |
| Pack Biz | 3행 | 찾지 못함 | - | 정렬, 필터, 붙여넣기 |
| Pack Biz | 5행 이상 | 찾지 못함 | - | 스크롤, Excel 내려받기, 여러 행 선택 |
| Pack Biz | 행이 가장 많은 조건 | 찾지 못함 | - | 조회 값 대조, 합계 |
| Pack Biz | 저장 시험용 | 찾지 못함 | - | 저장, 삭제, 되돌리기 |
| Pack Biz | Division 81 | Division=81 Automotive Battery | 0 | Division 별 조회 |
| Pack Biz | Division 82 | Division=82 ESS Battery | 0 | Division 별 조회 |
| Pack Biz | Division 81_UC | Division=81_UC Automotive Battery(UC) | 0 | Division 별 조회 |
| Pack Biz | Division 81_HM | Division=81_HM Automotive Battery(HM) | 0 | Division 별 조회 |
| Pack Biz | Division 81_ST | Division=81_ST Automotive Battery(ST) | 0 | Division 별 조회 |
| Pack Biz | Division 81_HD | Division=81_HD Automotive Battery(HD) | 0 | Division 별 조회 |
| Pack Biz | Division 81_HG | Division=81_HG Automotive Battery(HG) | 0 | Division 별 조회 |
| spreadTitle | 기본 조건 | 조건 없음 | 0 | 첫 조회 |
| spreadTitle | 조회 결과 없음 | Division=81_HD Automotive Battery(HD) | 0 | 조회 뒤 빈 시트와 안내 문구 |
| spreadTitle | 1행 | 찾지 못함 | - | 셀 값 대조, 1행 편집 |
| spreadTitle | 2행 | 찾지 못함 | - | 2행 선택, 복사, 중복 검사 |
| spreadTitle | 3행 | 찾지 못함 | - | 정렬, 필터, 붙여넣기 |
| spreadTitle | 5행 이상 | 찾지 못함 | - | 스크롤, Excel 내려받기, 여러 행 선택 |
| spreadTitle | 행이 가장 많은 조건 | 찾지 못함 | - | 조회 값 대조, 합계 |
| spreadTitle | 저장 시험용 | 찾지 못함 | - | 저장, 삭제, 되돌리기 |
| spreadTitle | Division 81 | Division=81 Automotive Battery | 0 | Division 별 조회 |
| spreadTitle | Division 82 | Division=82 ESS Battery | 0 | Division 별 조회 |
| spreadTitle | Division 81_UC | Division=81_UC Automotive Battery(UC) | 0 | Division 별 조회 |
| spreadTitle | Division 81_HM | Division=81_HM Automotive Battery(HM) | 0 | Division 별 조회 |
| spreadTitle | Division 81_ST | Division=81_ST Automotive Battery(ST) | 0 | Division 별 조회 |
| spreadTitle | Division 81_HD | Division=81_HD Automotive Battery(HD) | 0 | Division 별 조회 |
| spreadTitle | Division 81_HG | Division=81_HG Automotive Battery(HG) | 0 | Division 별 조회 |
| titleSet | 기본 조건 | 조건 없음 | 0 | 첫 조회 |
| titleSet | 조회 결과 없음 | Division=81_HD Automotive Battery(HD) | 0 | 조회 뒤 빈 시트와 안내 문구 |
| titleSet | 1행 | 찾지 못함 | - | 셀 값 대조, 1행 편집 |
| titleSet | 2행 | 찾지 못함 | - | 2행 선택, 복사, 중복 검사 |
| titleSet | 3행 | 찾지 못함 | - | 정렬, 필터, 붙여넣기 |
| titleSet | 5행 이상 | 찾지 못함 | - | 스크롤, Excel 내려받기, 여러 행 선택 |
| titleSet | 행이 가장 많은 조건 | 찾지 못함 | - | 조회 값 대조, 합계 |
| titleSet | 저장 시험용 | 찾지 못함 | - | 저장, 삭제, 되돌리기 |
| titleSet | Division 81 | Division=81 Automotive Battery | 0 | Division 별 조회 |
| titleSet | Division 82 | Division=82 ESS Battery | 0 | Division 별 조회 |
| titleSet | Division 81_UC | Division=81_UC Automotive Battery(UC) | 0 | Division 별 조회 |
| titleSet | Division 81_HM | Division=81_HM Automotive Battery(HM) | 0 | Division 별 조회 |
| titleSet | Division 81_ST | Division=81_ST Automotive Battery(ST) | 0 | Division 별 조회 |
| titleSet | Division 81_HD | Division=81_HD Automotive Battery(HD) | 0 | Division 별 조회 |
| titleSet | Division 81_HG | Division=81_HG Automotive Battery(HG) | 0 | Division 별 조회 |

## 조건별 행 수

| 시트 | 화면 칸 | 값 | 화면 글 | 행 수 | 소요(ms) | 후보 원천 | 비고 |
|---|---|---|---|---|---|---|---|
| Cell Biz | Division | 81 | 81 Automotive Battery | 0 | 108 | dyn_facts.json combos |  |
| Cell Biz | Division | 82 | 82 ESS Battery | 0 | 120 | dyn_facts.json combos |  |
| Cell Biz | Division | 81_UC | 81_UC Automotive Battery(UC) | 0 | 95 | dyn_facts.json combos |  |
| Cell Biz | Division | 81_HM | 81_HM Automotive Battery(HM) | 0 | 106 | dyn_facts.json combos |  |
| Cell Biz | Division | 81_ST | 81_ST Automotive Battery(ST) | 0 | 87 | dyn_facts.json combos |  |
| Cell Biz | Division | 81_HD | 81_HD Automotive Battery(HD) | 0 | 96 | dyn_facts.json combos |  |
| Cell Biz | Division | 81_HG | 81_HG Automotive Battery(HG) | 0 | 100 | dyn_facts.json combos |  |
| Cell Biz | Team | 70021414 | AI/빅데이터1.빅데이터분석팀 | 0 | 318 | combo_runtime.json search |  |
| Cell Biz | Team | 70021362 | ESG팀 | 0 | 82 | combo_runtime.json search |  |
| Cell Biz | Team | 58611232 | ESS.개발.개발기획팀 | 0 | 71 | combo_runtime.json search |  |
| Cell Biz | Team | 70496991 | ESS.마케팅1.미주SI1팀 | 0 | 69 | combo_runtime.json search |  |
| Cell Biz | Team | 71073846 | ESS.마케팅1.AIDC SI팀 | 0 | 74 | combo_runtime.json search |  |
| Cell Biz | Team | 70043790 | ESS.마케팅2.미주컴포넌트1팀 | 0 | 66 | combo_runtime.json search |  |
| Cell Biz | Team | 71050265 | ESS.마케팅2.미주컴포넌트2팀 | 0 | 77 | combo_runtime.json search |  |
| Cell Biz | Team | 58187671 | ESS.마케팅2.N2팀 | 0 | 299 | combo_runtime.json search |  |
| Cell Biz | Team | 58611471 | ESS.마케팅3.신시장팀 | 0 | 78 | combo_runtime.json search |  |
| Cell Biz | Team | 70084600 | ESS.상품기획/전략.MI전략팀 | 0 | 81 | combo_runtime.json search |  |
| Cell Biz | Team | 58570391 | ESS.SCM.SCM1팀 | 0 | 88 | combo_runtime.json search |  |
| Cell Biz | Team | 71059518 | ESS.SCM.SCM2팀 | 0 | 299 | combo_runtime.json search |  |
| Cell Biz | Team | 71060716 | ESS전지원가관리팀 | 0 | 79 | combo_runtime.json search |  |
| Cell Biz | Team | 70021351 | IR기획팀 | 0 | 78 | combo_runtime.json search |  |
| Cell Biz | Team | 70021352 | IR커뮤니케이션팀 | 0 | 91 | combo_runtime.json search |  |
| Cell Biz | Team | 71065524 | LGESEG.유럽신규수주TFT | 0 | 83 | combo_runtime.json search |  |
| Cell Biz | Team | 70096092 | LGESGM.생산기획2팀 | 0 | 80 | combo_runtime.json search |  |
| Cell Biz | Team | 70096097 | LGESGM.전극/Cell기술.조립공정기술팀 | 0 | 50 | combo_runtime.json search |  |
| Cell Biz | Team | 70188777 | LGESHD.생산기획팀 | 0 | 44 | combo_runtime.json search |  |
| Cell Biz | Team | 70618963 | LGESHM.영업P | 0 | 50 | combo_runtime.json search |  |
| Cell Biz | Team | 71077869 | LGESMI.미주영업팀.ESS영업P | 0 | 75 | combo_runtime.json search |  |
| Cell Biz | Team | 70340720 | LGESMI.신규수주팀 | 0 | 85 | combo_runtime.json search |  |
| Cell Biz | Team | 58668905 | LGESMI.PM P | 0 | 73 | combo_runtime.json search |  |
| Cell Biz | Team | 58601187 | LGESNB.Cell담당 | 0 | 76 | combo_runtime.json search |  |
| Cell Biz | Team | 71068932 | LGESNP.전략/시너지.기획팀 | 0 | 68 | combo_runtime.json search |  |
| Cell Biz | Team | 70262366 | LGESVT.Marketing.북미영업팀 | 0 | 85 | combo_runtime.json search |  |
| Cell Biz | Team | 70016324 | LGESWA.Cell/Module.Module Tech.Module Product Tech Team | 0 | 308 | combo_runtime.json search |  |
| Cell Biz | Team | 71060723 | LGESWA.PGE TFT | 0 | 76 | combo_runtime.json search |  |
| Cell Biz | Team | 70006181 | LGESWA.PM Team | 0 | 87 | combo_runtime.json search |  |
| Cell Biz | Team | 70006180 | LGESWA.Sales Team | 0 | 83 | combo_runtime.json search |  |
| Cell Biz | Team | 70087293 | MI전략팀 | 0 | 287 | combo_runtime.json search |  |
| Cell Biz | Team | 30234912 | New Business T | 0 | 81 | combo_runtime.json search |  |
| Cell Biz | Team | 70188791 | Quality Solution.분석.분석시너지팀 | 0 | 83 | combo_runtime.json search |  |
| Cell Biz | Team | 30338000 | Sales T.Global Service P | 0 | 84 | combo_runtime.json search |  |
| Cell Biz | Team | 30277380 | Sales T.Porsche/BMW P | 0 | 82 | combo_runtime.json search |  |
| Cell Biz | Team | 30303316 | Sales T.VW/Audi P | 0 | 80 | combo_runtime.json search |  |
| Cell Biz | Team | 70094913 | Staff인사지원팀 | 0 | 79 | combo_runtime.json search |  |
| Cell Biz | Team | 58175940 | 경영전략1팀 | 0 | 86 | combo_runtime.json search |  |
| Cell Biz | Team | 70318553 | 경쟁력혁신1팀 | 0 | 84 | combo_runtime.json search |  |
| Cell Biz | Team | 50070352 | 고객품질.북미/아시아.소형CS팀 | 0 | 83 | combo_runtime.json search |  |
| Cell Biz | Team | 58691357 | 고객품질.북미/아시아고객품질담당 | 0 | 89 | combo_runtime.json search |  |
| Cell Biz | Team | 50003801 | 고무／특수수지.여수.Latex생산팀 | 0 | 61 | combo_runtime.json search |  |
| Cell Biz | Team | 70006103 | 구매.메탈사업.메탈사업팀 | 0 | 55 | combo_runtime.json search |  |
| Cell Biz | Team | 58691646 | 구매.메탈사업.Recycle Sourcing팀 | 0 | 54 | combo_runtime.json search |  |
| Cell Biz | Team | 70294006 | 구매.양극재구매.양극재구매2팀 | 0 | 62 | combo_runtime.json search |  |
| Cell Biz | Team | 70294007 | 구매.양극재구매.양극재구매3팀 | 0 | 77 | combo_runtime.json search |  |
| Cell Biz | Team | 70064927 | 구매.자재.자재혁신팀 | 0 | 78 | combo_runtime.json search |  |
| Cell Biz | Team | 58570429 | 구매.Cell소재구매.분리막구매팀 | 0 | 72 | combo_runtime.json search |  |
| Cell Biz | Team | 58611552 | 구매.Cell소재구매.음극재구매팀 | 0 | 71 | combo_runtime.json search |  |
| Cell Biz | Team | 70021367 | 구매.Pack부품구매.BMS구매팀 | 0 | 75 | combo_runtime.json search |  |
| Cell Biz | Team | 58690145 | 대외협력팀 | 0 | 93 | combo_runtime.json search |  |
| Cell Biz | Team | 71060747 | 생산기술혁신.파우치/각형.설비.각형활성화설비기술팀 | 0 | 68 | combo_runtime.json search |  |
| Cell Biz | Team | 70090876 | 생산기술혁신.Pack기술.소형Pack.소형Pack설비기술팀 | 0 | 51 | combo_runtime.json search |  |
| Cell Biz | Team | 70090867 | 소형.마케팅.미주/유럽.유럽2팀 | 0 | 63 | combo_runtime.json search |  |
| Cell Biz | Team | 58666055 | 소형.마케팅.신시장.신시장2팀 | 0 | 81 | combo_runtime.json search |  |
| Cell Biz | Team | 71060790 | 소형.마케팅.아시아1.신사업P | 0 | 84 | combo_runtime.json search |  |
| Cell Biz | Team | 70045174 | 소형.상품기획/전략.사업전략팀 | 0 | 300 | combo_runtime.json search |  |
| Cell Biz | Team | 58427750 | 소형.상품기획/전략.상품기획1팀 | 0 | 85 | combo_runtime.json search |  |
| Cell Biz | Team | 70000479 | 소형.PM.PM3팀 | 0 | 82 | combo_runtime.json search |  |
| Cell Biz | Team | 71065630 | 소형.PM.PM4팀 | 0 | 92 | combo_runtime.json search |  |
| Cell Biz | Team | 58520276 | 소형.SCM.SCM최적화팀 | 0 | 86 | combo_runtime.json search |  |
| Cell Biz | Team | LESIB | 업무용 | 0 | 79 | combo_runtime.json search |  |
| Cell Biz | Team | 70055761 | 업무혁신.ERP.영업/서비스PI팀 | 0 | 73 | combo_runtime.json search |  |
| Cell Biz | Team | 70010540 | 업무혁신.SCM PI.물류SCM PI팀 | 0 | 89 | combo_runtime.json search |  |
| Cell Biz | Team | 70021361 | 유럽/기후정책팀 | 0 | 86 | combo_runtime.json search |  |
| Cell Biz | Team | 58691649 | 윤리사무국 | 0 | 55 | combo_runtime.json search |  |
| Cell Biz | Team | 70490156 | 자동차.개발.각형.각형개발기획팀 | 0 | 90 | combo_runtime.json search |  |
| Cell Biz | Team | 71021889 | 자동차.개발.유럽.유럽/미주Pack제품시험검증팀(서초) | 0 | 94 | combo_runtime.json search |  |
| Cell Biz | Team | 58127819 | 자동차.마케팅.마케팅1.미주마케팅1팀 | 0 | 83 | combo_runtime.json search |  |
| Cell Biz | Team | 70021298 | 자동차.마케팅.마케팅1.미주마케팅2팀 | 0 | 88 | combo_runtime.json search |  |
| Cell Biz | Team | 71060741 | 자동차.마케팅.마케팅1.신시장마케팅팀 | 0 | 92 | combo_runtime.json search |  |
| Cell Biz | Team | 58183074 | 자동차.마케팅.마케팅2.유럽마케팅1팀 | 0 | 82 | combo_runtime.json search |  |
| Cell Biz | Team | 70618869 | 자동차.마케팅.마케팅2.한국마케팅1팀 | 0 | 78 | combo_runtime.json search |  |
| Cell Biz | Team | 58124293 | 자동차.마케팅.마케팅2.한국마케팅2팀 | 0 | 87 | combo_runtime.json search |  |
| Cell Biz | Team | 70000342 | 자동차.마케팅.마케팅2.AS마케팅팀 | 0 | 85 | combo_runtime.json search |  |
| Cell Biz | Team | 70000347 | 자동차.마케팅.마케팅3.독일마케팅1팀 | 0 | 86 | combo_runtime.json search |  |
| Cell Biz | Team | 70000345 | 자동차.마케팅.마케팅3.독일마케팅2팀 | 0 | 82 | combo_runtime.json search |  |
| Cell Biz | Team | 58611459 | 자동차.마케팅.마케팅4.유럽마케팅2팀 | 0 | 72 | combo_runtime.json search |  |
| Cell Biz | Team | 70094904 | 자동차.마케팅.마케팅4.일본마케팅1팀 | 0 | 80 | combo_runtime.json search |  |
| Cell Biz | Team | 70618870 | 자동차.마케팅.마케팅4.일본마케팅2팀 | 0 | 306 | combo_runtime.json search |  |
| Cell Biz | Team | 58665469 | 자동차.마케팅.마케팅4.Stellantis1팀 | 0 | 83 | combo_runtime.json search |  |
| Cell Biz | Team | 58148696 | 자동차.마케팅.유럽1.Volvo팀 | 0 | 78 | combo_runtime.json search |  |
| Cell Biz | Team | 70055754 | 자동차.마케팅.OTS.OTS1팀 | 0 | 81 | combo_runtime.json search |  |
| Cell Biz | Team | 58520303 | 자동차.마케팅3.중국사업팀 | 0 | 87 | combo_runtime.json search |  |
| Cell Biz | Team | 58665465 | 자동차.사업전략.사업전략팀 | 0 | 84 | combo_runtime.json search |  |
| Cell Biz | Team | 70014187 | 자동차.사업전략.전략제휴1팀 | 0 | 80 | combo_runtime.json search |  |
| Cell Biz | Team | 70094998 | 자동차.사업전략.전략제휴팀 | 0 | 79 | combo_runtime.json search |  |
| Cell Biz | Team | 58684913 | 자동차.사업전략.EV솔루션사업팀 | 0 | 85 | combo_runtime.json search |  |
| Cell Biz | Team | 70094901 | 자동차.사업전략.MI전략팀 | 0 | 80 | combo_runtime.json search |  |
| Cell Biz | Team | 58297422 | 자동차.상품기획.상품기획1팀 | 0 | 74 | combo_runtime.json search |  |
| Cell Biz | Team | 70000343 | 자동차.상품기획.상품기획2팀 | 0 | 89 | combo_runtime.json search |  |
| Cell Biz | Team | 71060792 | 자동차.상품기획.수주원가경쟁력강화TFT | 0 | 80 | combo_runtime.json search |  |
| Cell Biz | Team | 71060742 | 자동차.PM.미주PM.수주PM팀 | 0 | 88 | combo_runtime.json search |  |
| Cell Biz | Team | 70021330 | 자동차.PM.미주PM.GM PM팀 | 0 | 80 | combo_runtime.json search |  |
| Cell Biz | Team | 58410080 | 자동차.PM.미주PM.Stellantis PM팀 | 0 | 82 | combo_runtime.json search |  |
| Cell Biz | Team | 70448133 | 자동차.PM.아시아PM.Toyota PM팀 | 0 | 78 | combo_runtime.json search |  |
| Cell Biz | Team | 70000346 | 자동차.PM.유럽PM.독일PM팀 | 0 | 86 | combo_runtime.json search |  |
| Cell Biz | Team | 70021336 | 자동차.PM.유럽PM.Porsche PM팀 | 0 | 73 | combo_runtime.json search |  |
| Cell Biz | Team | 70021331 | 자동차.PM.유럽PM.Renault PM팀 | 0 | 95 | combo_runtime.json search |  |
| Cell Biz | Team | 58558163 | 자동차.PM.유럽PM1.Volvo PM팀 | 0 | 97 | combo_runtime.json search |  |
| Cell Biz | Team | 70021329 | 자동차.PM.PMO팀 | 0 | 93 | combo_runtime.json search |  |
| Cell Biz | Team | 70157544 | 자동차.SCM.SCM최적화팀 | 0 | 86 | combo_runtime.json search |  |
| Cell Biz | Team | 70021348 | 자동차전지비용분석팀 | 0 | 84 | combo_runtime.json search |  |
| Cell Biz | Team | 58691630 | 자동차전지원가관리팀 | 0 | 81 | combo_runtime.json search |  |
| Cell Biz | Team | 70618964 | 중국전략기획팀 | 0 | 81 | combo_runtime.json search |  |
| Cell Biz | Team | 71072193 | 중국R&D.기획P | 0 | 81 | combo_runtime.json search |  |
| Cell Biz | Team | 70265667 | 직무역량개발팀 | 0 | 78 | combo_runtime.json search |  |
| Cell Biz | Team | 58690148 | 커뮤니케이션팀 | 0 | 87 | combo_runtime.json search |  |
| Cell Biz | Team | 70021357 | 해외커뮤니케이션팀 | 0 | 76 | combo_runtime.json search |  |
| Pack Biz | Division | 81 | 81 Automotive Battery | 0 | 108 | dyn_facts.json combos |  |
| Pack Biz | Division | 82 | 82 ESS Battery | 0 | 120 | dyn_facts.json combos |  |
| Pack Biz | Division | 81_UC | 81_UC Automotive Battery(UC) | 0 | 95 | dyn_facts.json combos |  |
| Pack Biz | Division | 81_HM | 81_HM Automotive Battery(HM) | 0 | 106 | dyn_facts.json combos |  |
| Pack Biz | Division | 81_ST | 81_ST Automotive Battery(ST) | 0 | 87 | dyn_facts.json combos |  |
| Pack Biz | Division | 81_HD | 81_HD Automotive Battery(HD) | 0 | 96 | dyn_facts.json combos |  |
| Pack Biz | Division | 81_HG | 81_HG Automotive Battery(HG) | 0 | 100 | dyn_facts.json combos |  |
| Pack Biz | Team | 70021414 | AI/빅데이터1.빅데이터분석팀 | 0 | 318 | combo_runtime.json search |  |
| Pack Biz | Team | 70021362 | ESG팀 | 0 | 82 | combo_runtime.json search |  |
| Pack Biz | Team | 58611232 | ESS.개발.개발기획팀 | 0 | 71 | combo_runtime.json search |  |
| Pack Biz | Team | 70496991 | ESS.마케팅1.미주SI1팀 | 0 | 69 | combo_runtime.json search |  |
| Pack Biz | Team | 71073846 | ESS.마케팅1.AIDC SI팀 | 0 | 74 | combo_runtime.json search |  |
| Pack Biz | Team | 70043790 | ESS.마케팅2.미주컴포넌트1팀 | 0 | 66 | combo_runtime.json search |  |
| Pack Biz | Team | 71050265 | ESS.마케팅2.미주컴포넌트2팀 | 0 | 77 | combo_runtime.json search |  |
| Pack Biz | Team | 58187671 | ESS.마케팅2.N2팀 | 0 | 299 | combo_runtime.json search |  |
| Pack Biz | Team | 58611471 | ESS.마케팅3.신시장팀 | 0 | 78 | combo_runtime.json search |  |
| Pack Biz | Team | 70084600 | ESS.상품기획/전략.MI전략팀 | 0 | 81 | combo_runtime.json search |  |
| Pack Biz | Team | 58570391 | ESS.SCM.SCM1팀 | 0 | 88 | combo_runtime.json search |  |
| Pack Biz | Team | 71059518 | ESS.SCM.SCM2팀 | 0 | 299 | combo_runtime.json search |  |
| Pack Biz | Team | 71060716 | ESS전지원가관리팀 | 0 | 79 | combo_runtime.json search |  |
| Pack Biz | Team | 70021351 | IR기획팀 | 0 | 78 | combo_runtime.json search |  |
| Pack Biz | Team | 70021352 | IR커뮤니케이션팀 | 0 | 91 | combo_runtime.json search |  |
| Pack Biz | Team | 71065524 | LGESEG.유럽신규수주TFT | 0 | 83 | combo_runtime.json search |  |
| Pack Biz | Team | 70096092 | LGESGM.생산기획2팀 | 0 | 80 | combo_runtime.json search |  |
| Pack Biz | Team | 70096097 | LGESGM.전극/Cell기술.조립공정기술팀 | 0 | 50 | combo_runtime.json search |  |
| Pack Biz | Team | 70188777 | LGESHD.생산기획팀 | 0 | 44 | combo_runtime.json search |  |
| Pack Biz | Team | 70618963 | LGESHM.영업P | 0 | 50 | combo_runtime.json search |  |
| Pack Biz | Team | 71077869 | LGESMI.미주영업팀.ESS영업P | 0 | 75 | combo_runtime.json search |  |
| Pack Biz | Team | 70340720 | LGESMI.신규수주팀 | 0 | 85 | combo_runtime.json search |  |
| Pack Biz | Team | 58668905 | LGESMI.PM P | 0 | 73 | combo_runtime.json search |  |
| Pack Biz | Team | 58601187 | LGESNB.Cell담당 | 0 | 76 | combo_runtime.json search |  |
| Pack Biz | Team | 71068932 | LGESNP.전략/시너지.기획팀 | 0 | 68 | combo_runtime.json search |  |
| Pack Biz | Team | 70262366 | LGESVT.Marketing.북미영업팀 | 0 | 85 | combo_runtime.json search |  |
| Pack Biz | Team | 70016324 | LGESWA.Cell/Module.Module Tech.Module Product Tech Team | 0 | 308 | combo_runtime.json search |  |
| Pack Biz | Team | 71060723 | LGESWA.PGE TFT | 0 | 76 | combo_runtime.json search |  |
| Pack Biz | Team | 70006181 | LGESWA.PM Team | 0 | 87 | combo_runtime.json search |  |
| Pack Biz | Team | 70006180 | LGESWA.Sales Team | 0 | 83 | combo_runtime.json search |  |
| Pack Biz | Team | 70087293 | MI전략팀 | 0 | 287 | combo_runtime.json search |  |
| Pack Biz | Team | 30234912 | New Business T | 0 | 81 | combo_runtime.json search |  |
| Pack Biz | Team | 70188791 | Quality Solution.분석.분석시너지팀 | 0 | 83 | combo_runtime.json search |  |
| Pack Biz | Team | 30338000 | Sales T.Global Service P | 0 | 84 | combo_runtime.json search |  |
| Pack Biz | Team | 30277380 | Sales T.Porsche/BMW P | 0 | 82 | combo_runtime.json search |  |
| Pack Biz | Team | 30303316 | Sales T.VW/Audi P | 0 | 80 | combo_runtime.json search |  |
| Pack Biz | Team | 70094913 | Staff인사지원팀 | 0 | 79 | combo_runtime.json search |  |
| Pack Biz | Team | 58175940 | 경영전략1팀 | 0 | 86 | combo_runtime.json search |  |
| Pack Biz | Team | 70318553 | 경쟁력혁신1팀 | 0 | 84 | combo_runtime.json search |  |
| Pack Biz | Team | 50070352 | 고객품질.북미/아시아.소형CS팀 | 0 | 83 | combo_runtime.json search |  |
| Pack Biz | Team | 58691357 | 고객품질.북미/아시아고객품질담당 | 0 | 89 | combo_runtime.json search |  |
| Pack Biz | Team | 50003801 | 고무／특수수지.여수.Latex생산팀 | 0 | 61 | combo_runtime.json search |  |
| Pack Biz | Team | 70006103 | 구매.메탈사업.메탈사업팀 | 0 | 55 | combo_runtime.json search |  |
| Pack Biz | Team | 58691646 | 구매.메탈사업.Recycle Sourcing팀 | 0 | 54 | combo_runtime.json search |  |
| Pack Biz | Team | 70294006 | 구매.양극재구매.양극재구매2팀 | 0 | 62 | combo_runtime.json search |  |
| Pack Biz | Team | 70294007 | 구매.양극재구매.양극재구매3팀 | 0 | 77 | combo_runtime.json search |  |
| Pack Biz | Team | 70064927 | 구매.자재.자재혁신팀 | 0 | 78 | combo_runtime.json search |  |
| Pack Biz | Team | 58570429 | 구매.Cell소재구매.분리막구매팀 | 0 | 72 | combo_runtime.json search |  |
| Pack Biz | Team | 58611552 | 구매.Cell소재구매.음극재구매팀 | 0 | 71 | combo_runtime.json search |  |
| Pack Biz | Team | 70021367 | 구매.Pack부품구매.BMS구매팀 | 0 | 75 | combo_runtime.json search |  |
| Pack Biz | Team | 58690145 | 대외협력팀 | 0 | 93 | combo_runtime.json search |  |
| Pack Biz | Team | 71060747 | 생산기술혁신.파우치/각형.설비.각형활성화설비기술팀 | 0 | 68 | combo_runtime.json search |  |
| Pack Biz | Team | 70090876 | 생산기술혁신.Pack기술.소형Pack.소형Pack설비기술팀 | 0 | 51 | combo_runtime.json search |  |
| Pack Biz | Team | 70090867 | 소형.마케팅.미주/유럽.유럽2팀 | 0 | 63 | combo_runtime.json search |  |
| Pack Biz | Team | 58666055 | 소형.마케팅.신시장.신시장2팀 | 0 | 81 | combo_runtime.json search |  |
| Pack Biz | Team | 71060790 | 소형.마케팅.아시아1.신사업P | 0 | 84 | combo_runtime.json search |  |
| Pack Biz | Team | 70045174 | 소형.상품기획/전략.사업전략팀 | 0 | 300 | combo_runtime.json search |  |
| Pack Biz | Team | 58427750 | 소형.상품기획/전략.상품기획1팀 | 0 | 85 | combo_runtime.json search |  |
| Pack Biz | Team | 70000479 | 소형.PM.PM3팀 | 0 | 82 | combo_runtime.json search |  |
| Pack Biz | Team | 71065630 | 소형.PM.PM4팀 | 0 | 92 | combo_runtime.json search |  |
| Pack Biz | Team | 58520276 | 소형.SCM.SCM최적화팀 | 0 | 86 | combo_runtime.json search |  |
| Pack Biz | Team | LESIB | 업무용 | 0 | 79 | combo_runtime.json search |  |
| Pack Biz | Team | 70055761 | 업무혁신.ERP.영업/서비스PI팀 | 0 | 73 | combo_runtime.json search |  |
| Pack Biz | Team | 70010540 | 업무혁신.SCM PI.물류SCM PI팀 | 0 | 89 | combo_runtime.json search |  |
| Pack Biz | Team | 70021361 | 유럽/기후정책팀 | 0 | 86 | combo_runtime.json search |  |
| Pack Biz | Team | 58691649 | 윤리사무국 | 0 | 55 | combo_runtime.json search |  |
| Pack Biz | Team | 70490156 | 자동차.개발.각형.각형개발기획팀 | 0 | 90 | combo_runtime.json search |  |
| Pack Biz | Team | 71021889 | 자동차.개발.유럽.유럽/미주Pack제품시험검증팀(서초) | 0 | 94 | combo_runtime.json search |  |
| Pack Biz | Team | 58127819 | 자동차.마케팅.마케팅1.미주마케팅1팀 | 0 | 83 | combo_runtime.json search |  |
| Pack Biz | Team | 70021298 | 자동차.마케팅.마케팅1.미주마케팅2팀 | 0 | 88 | combo_runtime.json search |  |
| Pack Biz | Team | 71060741 | 자동차.마케팅.마케팅1.신시장마케팅팀 | 0 | 92 | combo_runtime.json search |  |
| Pack Biz | Team | 58183074 | 자동차.마케팅.마케팅2.유럽마케팅1팀 | 0 | 82 | combo_runtime.json search |  |
| Pack Biz | Team | 70618869 | 자동차.마케팅.마케팅2.한국마케팅1팀 | 0 | 78 | combo_runtime.json search |  |
| Pack Biz | Team | 58124293 | 자동차.마케팅.마케팅2.한국마케팅2팀 | 0 | 87 | combo_runtime.json search |  |
| Pack Biz | Team | 70000342 | 자동차.마케팅.마케팅2.AS마케팅팀 | 0 | 85 | combo_runtime.json search |  |
| Pack Biz | Team | 70000347 | 자동차.마케팅.마케팅3.독일마케팅1팀 | 0 | 86 | combo_runtime.json search |  |
| Pack Biz | Team | 70000345 | 자동차.마케팅.마케팅3.독일마케팅2팀 | 0 | 82 | combo_runtime.json search |  |
| Pack Biz | Team | 58611459 | 자동차.마케팅.마케팅4.유럽마케팅2팀 | 0 | 72 | combo_runtime.json search |  |
| Pack Biz | Team | 70094904 | 자동차.마케팅.마케팅4.일본마케팅1팀 | 0 | 80 | combo_runtime.json search |  |
| Pack Biz | Team | 70618870 | 자동차.마케팅.마케팅4.일본마케팅2팀 | 0 | 306 | combo_runtime.json search |  |
| Pack Biz | Team | 58665469 | 자동차.마케팅.마케팅4.Stellantis1팀 | 0 | 83 | combo_runtime.json search |  |
| Pack Biz | Team | 58148696 | 자동차.마케팅.유럽1.Volvo팀 | 0 | 78 | combo_runtime.json search |  |
| Pack Biz | Team | 70055754 | 자동차.마케팅.OTS.OTS1팀 | 0 | 81 | combo_runtime.json search |  |
| Pack Biz | Team | 58520303 | 자동차.마케팅3.중국사업팀 | 0 | 87 | combo_runtime.json search |  |
| Pack Biz | Team | 58665465 | 자동차.사업전략.사업전략팀 | 0 | 84 | combo_runtime.json search |  |
| Pack Biz | Team | 70014187 | 자동차.사업전략.전략제휴1팀 | 0 | 80 | combo_runtime.json search |  |
| Pack Biz | Team | 70094998 | 자동차.사업전략.전략제휴팀 | 0 | 79 | combo_runtime.json search |  |
| Pack Biz | Team | 58684913 | 자동차.사업전략.EV솔루션사업팀 | 0 | 85 | combo_runtime.json search |  |
| Pack Biz | Team | 70094901 | 자동차.사업전략.MI전략팀 | 0 | 80 | combo_runtime.json search |  |
| Pack Biz | Team | 58297422 | 자동차.상품기획.상품기획1팀 | 0 | 74 | combo_runtime.json search |  |
| Pack Biz | Team | 70000343 | 자동차.상품기획.상품기획2팀 | 0 | 89 | combo_runtime.json search |  |
| Pack Biz | Team | 71060792 | 자동차.상품기획.수주원가경쟁력강화TFT | 0 | 80 | combo_runtime.json search |  |
| Pack Biz | Team | 71060742 | 자동차.PM.미주PM.수주PM팀 | 0 | 88 | combo_runtime.json search |  |
| Pack Biz | Team | 70021330 | 자동차.PM.미주PM.GM PM팀 | 0 | 80 | combo_runtime.json search |  |
| Pack Biz | Team | 58410080 | 자동차.PM.미주PM.Stellantis PM팀 | 0 | 82 | combo_runtime.json search |  |
| Pack Biz | Team | 70448133 | 자동차.PM.아시아PM.Toyota PM팀 | 0 | 78 | combo_runtime.json search |  |
| Pack Biz | Team | 70000346 | 자동차.PM.유럽PM.독일PM팀 | 0 | 86 | combo_runtime.json search |  |
| Pack Biz | Team | 70021336 | 자동차.PM.유럽PM.Porsche PM팀 | 0 | 73 | combo_runtime.json search |  |
| Pack Biz | Team | 70021331 | 자동차.PM.유럽PM.Renault PM팀 | 0 | 95 | combo_runtime.json search |  |
| Pack Biz | Team | 58558163 | 자동차.PM.유럽PM1.Volvo PM팀 | 0 | 97 | combo_runtime.json search |  |
| Pack Biz | Team | 70021329 | 자동차.PM.PMO팀 | 0 | 93 | combo_runtime.json search |  |
| Pack Biz | Team | 70157544 | 자동차.SCM.SCM최적화팀 | 0 | 86 | combo_runtime.json search |  |
| Pack Biz | Team | 70021348 | 자동차전지비용분석팀 | 0 | 84 | combo_runtime.json search |  |
| Pack Biz | Team | 58691630 | 자동차전지원가관리팀 | 0 | 81 | combo_runtime.json search |  |
| Pack Biz | Team | 70618964 | 중국전략기획팀 | 0 | 81 | combo_runtime.json search |  |
| Pack Biz | Team | 71072193 | 중국R&D.기획P | 0 | 81 | combo_runtime.json search |  |
| Pack Biz | Team | 70265667 | 직무역량개발팀 | 0 | 78 | combo_runtime.json search |  |
| Pack Biz | Team | 58690148 | 커뮤니케이션팀 | 0 | 87 | combo_runtime.json search |  |
| Pack Biz | Team | 70021357 | 해외커뮤니케이션팀 | 0 | 76 | combo_runtime.json search |  |
| spreadTitle | Division | 81 | 81 Automotive Battery | 0 | 72 | dyn_facts.json combos |  |
| spreadTitle | Division | 82 | 82 ESS Battery | 0 | 65 | dyn_facts.json combos |  |
| spreadTitle | Division | 81_UC | 81_UC Automotive Battery(UC) | 0 | 69 | dyn_facts.json combos |  |
| spreadTitle | Division | 81_HM | 81_HM Automotive Battery(HM) | 0 | 71 | dyn_facts.json combos |  |
| spreadTitle | Division | 81_ST | 81_ST Automotive Battery(ST) | 0 | 76 | dyn_facts.json combos |  |
| spreadTitle | Division | 81_HD | 81_HD Automotive Battery(HD) | 0 | 64 | dyn_facts.json combos |  |
| spreadTitle | Division | 81_HG | 81_HG Automotive Battery(HG) | 0 | 70 | dyn_facts.json combos |  |
| titleSet | Division | 81 | 81 Automotive Battery | 0 | 48 | dyn_facts.json combos |  |
| titleSet | Division | 82 | 82 ESS Battery | 0 | 39 | dyn_facts.json combos |  |
| titleSet | Division | 81_UC | 81_UC Automotive Battery(UC) | 0 | 43 | dyn_facts.json combos |  |
| titleSet | Division | 81_HM | 81_HM Automotive Battery(HM) | 0 | 274 | dyn_facts.json combos |  |
| titleSet | Division | 81_ST | 81_ST Automotive Battery(ST) | 0 | 47 | dyn_facts.json combos |  |
| titleSet | Division | 81_HD | 81_HD Automotive Battery(HD) | 0 | 38 | dyn_facts.json combos |  |
| titleSet | Division | 81_HG | 81_HG Automotive Battery(HG) | 0 | 49 | dyn_facts.json combos |  |

## 시트별 측정

| 시트 | PROC | 계정 | 잰 조건 | 미측정 | 후보 없는 인자 | 비고 |
|---|---|---|---|---|---|---|
| Cell Biz | PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST | - | 117 | 0 | customer, scmSiteId, plantSiteId, projectCode, itemId | 기록 호출 없음, 인자 빈 값으로 잼 |
| Pack Biz | PKG_SSP0046.P_SSP0046_GET_SHIPMENT_REQUEST | - | 117 | 0 | customer, scmSiteId, plantSiteId, projectCode, itemId | 기록 호출 없음, 인자 빈 값으로 잼 |
| spreadTitle | PKG_SSP0046.P_SSP0046_GET_SPREAD_TITLE | - | 8 | 0 | 없음 | 기록 호출 없음, 인자 빈 값으로 잼 |
| titleSet | DMF0002_GET_TITLESET_POPUP | - | 8 | 0 | columnType | 기록 호출 없음, 인자 빈 값으로 잼 |
| _sTitleSetType == "C" ? "Column Setting" : "Measure Setting" | SSP0046_GET_TITLESET_POPUP | - | 0 | - | - | 팝업 SSP0046_TitleSetForm_Popup AS-IS SSP0046_GET_TITLESET_POPUP: TO-BE 조회 PROC sp_pair.csv, proc_meta.csv SEARCH 행에 짝 없음 |
| _sTitleSetType == "C" ? "Column Setting" : "Measure Setting" | SSP0046_SET_TITLESET_POPUP | - | 0 | - | - | 팝업 SSP0046_TitleSetForm_Popup AS-IS SSP0046_SET_TITLESET_POPUP: TO-BE 조회 PROC sp_pair.csv, proc_meta.csv SEARCH 행에 짝 없음 |
| Model by DivisionPopup | SCM0002_GET_ITEM_BY_DIVISION_PO | - | 0 | - | - | 팝업 SSP0046_ItembyDivisionPopupEx AS-IS SCM0002_GET_ITEM_BY_DIVISION_PO: TO-BE 조회 PROC sp_pair.csv, proc_meta.csv SEARCH 행에 짝 없음 |
| Model by DivisionPopup | SSP0046_GET_ITEM_BY_DIVISION_POPUPEx | - | 0 | - | - | 팝업 SSP0046_ItembyDivisionPopupEx AS-IS SSP0046_GET_ITEM_BY_DIVISION_POPUPEx: TO-BE 조회 PROC sp_pair.csv, proc_meta.csv SEARCH 행에 짝 없음 |
| Project by Division | SCM0002_GET_PROJECT_BY_DIVISION_POPUPEX | - | 0 | - | - | 팝업 SCM0002_ProjectbyDivisionPopupEx AS-IS SCM0002_GET_PROJECT_BY_DIVISION_POPUPEX: TO-BE 조회 PROC sp_pair.csv, proc_meta.csv SEARCH 행에 짝 없음 |
| Project by Division | SSP0046_GET_PROJECT_BY_DIVISION_PO | - | 0 | - | - | 팝업 SSP0046_ProjectbyDivisionPopupEx AS-IS SSP0046_GET_PROJECT_BY_DIVISION_PO: TO-BE 조회 PROC sp_pair.csv, proc_meta.csv SEARCH 행에 짝 없음 |
| Project by Division | SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX | - | 0 | - | - | 팝업 SSP0046_ProjectbyDivisionPopupEx AS-IS SSP0046_GET_PROJECT_BY_DIVISION_POPUPEX: TO-BE 조회 PROC sp_pair.csv, proc_meta.csv SEARCH 행에 짝 없음 |
| BOD Item Master | SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP | - | 0 | - | - | 팝업 SSP0046_GetBODItemPrjRoutePopup AS-IS SSP0046_GET_BODITEM_FOR_PRJROUTE_POPUP: TO-BE 조회 PROC sp_pair.csv, proc_meta.csv SEARCH 행에 짝 없음 |
