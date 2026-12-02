# SSP0014 미검증 결정 목록 (2026-12-01 21:55 · 해소 원장 2026-12-01 21:13:22 기준)

결정 5건, 행 38개(미검증 6 + 기준 원장 판단 대기 32). 열린 검사기 행 0개.

| 결정 | 정할 내용 | 행 수 | 행 ID | 선택지 | 선택지별 결과 | 권장안 | 근거 경로:줄 |
|---|---|---|---|---|---|---|---|
| D1 | SSP0014 버튼 바에 User Check 버튼이 없는 화면을 기준 모습으로 승인할지 | 1 | V-3bb51520 | A 승인함, B 승인 안 함 | A: 화면 모습 비교 행이 오류 없음, 승인 파일 1개 추가. B: 그 행 판정 필요 유지 | A 승인함. User Check 는 저장 버튼 안에서 부르는 사용자 확인 권한이라 버튼이 아님 | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0014_ShipmentModelPIC.cs:441 저장 중 호출. snap_validate.py 12-01 21:54 결과 6건 중 불일치 1(버튼_Div_40, 누락 USER_CHECK), 해당없음 3, 일치 2 |
| D7 | Model/Nickname 돋보기 팝업을 공용 품목 팝업으로 바꾼 것을 받아들일지 | 4 | T-d1bd8978, T-bab6f023, T-ee384c11, T-f5883fbb | A 받아들임, B 예전 팝업 유지 | A: 대조표 6줄을 고친 뒤 4행이 다시 측정 대상이 됨. B: 화면 팝업을 예전 팝업으로 되돌려야 함 | A 받아들임. 대조표는 FE_GUIDE_20261119_1647.md G5 로 고침 | nscm-fe/features/shipping/src/pages/shipment-model-pic/ShipmentModelPic.tsx:545~558 2026-10-12 사용자 지시 주석. Doc/verify/SSP0014/sqllog_calls.json 예전 팝업 호출 0건 |
| D10 | Operation group 후보 글자 Warrnaty(AS-IS)와 Warranty(TO-BE)를 같은 항목으로 볼지 | 1 | V-62f2170d | A 같은 항목, B 다른 항목 | A: 조회조건 Operation group 후보 비교가 오류 없음. B: 후보 글자 차이 1건이 오류 | A 같은 항목. 코드 W 가 같고 AS-IS 그리드는 Warranty 로 적음 | GSCM/06.UIL/GSCM.SSP.Plan.UIL/SSP0014_ShipmentModelPIC.cs:183, 355~358. Doc/verify/SSP0014/combo_runtime.json |
| D11 | 다른 화면에서 나온 결함 유형 30건을 SSP0014 대상이 아닌 것으로 둘지 | 30 | C-e88f4173c2, C-75199f765f, C-39bad5f21d, C-87acb1fa8b, C-6457070f5e, C-231b87bfc2, C-aa2df58c20, C-4a050175c7, C-b6921659e1, C-ae44c2ea44, C-6a838de719, C-288f4f1c8c, C-7050001730, C-132c16be69, C-9007a65dc5, C-240e9defa8, C-e7a1d51af3, C-95595efe96, C-ad0d968dae, C-34e1da29c8, C-477e43326c, C-7285fb77af, C-a5da1b090a, C-b2053d63dd, C-a038d01fc3, C-9ffc7ae3e1, C-6409ae5865, C-d56389f431, C-37428a9fdc, C-d81b46566f | A 대상 아님, B 확인 대상 | A: 30건 해당없음. B: 30건을 화면에서 다시 확인 | A 대상 아님. 사유 칸에 화면 요소 검색 결과가 있음 | Doc/verify/SSP0014/criteria/criteria.md 판단 대기 표 |
| D12 | 팝업 조건과 팝업 기간 칸 결함 유형 2건을 SSP0014 대상이 아닌 것으로 둘지 | 2 | C-761020b7d9, C-8436f64f1b | A 대상 아님, B 확인 대상 | A: 2건 해당없음. B: 2건을 화면에서 다시 확인 | 근거 없음. 기준 정리 답이 없음 | Doc/verify/SSP0014/criteria/criteria.md 판단 대기 표 |

## 지난 목록에서 빠진 결정

- D2(후보에 없는 출발 사이트 코드 표시): V-16ab0403 이 2026-12-01 측정에서 이름 3칸 표시로 오류 없음
