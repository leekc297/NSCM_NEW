# AS-IS ↔ TO-BE 콤보 **호출 지점 수(N:N)** 대사

> 실행 2026-12-18 08:43 · `_artifacts/_diagnostics/combo_callsite_parity.py` · **읽기 전용**
> 룰 = hook #117 §5.12. SQL·파라미터가 맞아도 **부르는 시점이 빠지면 조용히 죽는다.**
> 섹션 7·E2E D2축이 못 보는 축 — 이 대사표가 유일한 방어선이다.

판정: **FAIL** = 배선 자체 부재(AS-IS ≥2 지점) 또는 **행 생성(InsertRow) 지점 누락** /
**WARN** = AS-IS 지점 수 > TO-BE(트리거 부족 의심) 또는 대응 콤보 미식별 / **PASS** = 그 외

## 종합 — FAIL **0** / WARN **0** / PASS **0** (화면 1개)

## X — SKIP

AS-IS 정본 미확정 — ⛔ 정본 모호 — 후보 16개, ASIS_CANON 등록 필요
    · GSCM/06.UIL/GSCM.FP.Forms.UIL/Admin/XP06970_Code_Lookup.UIL/XP06970_Code_Lookup.cs (1951행)
    · GSCM/06.UIL/Simplexcel/Cells/XlsxColumnAttribute.cs (53행)
    · GSCM/06.UIL/Simplexcel/XlsInternal/XlsxCell.cs (32행)
    · GSCM/06.UIL/Simplexcel/XlsInternal/XlsxCellStyle.cs (100행)
    · GSCM/06.UIL/Simplexcel/XlsInternal/XlsxCellTypes.cs (44행)
    · GSCM/06.UIL/Simplexcel/XlsInternal/XlsxExtensionMethods.cs (45행)
    · GSCM/06.UIL/Simplexcel/XlsInternal/XlsxFont.cs (64행)
    · GSCM/06.UIL/Simplexcel/XlsInternal/XlsxIgnoredError.cs (45행)
    · GSCM/06.UIL/Simplexcel/XlsInternal/XlsxIgnoredErrorCollection.cs (40행)
    · GSCM/06.UIL/Simplexcel/XlsInternal/XlsxPackage.cs (119행)
    · GSCM/06.UIL/Simplexcel/XlsInternal/XlsxRow.cs (30행)
    · GSCM/06.UIL/Simplexcel/XlsInternal/XlsxWriter.cs (779행)
    · GSCM/06.UIL/Simplexcel/XlsInternal/XmlFile.cs (30행)
    · GSCM/06.UIL/unvell.ReoGrid/IO/XMLFileFormat.cs (900행)
    · GSCM/06.UIL/unvell.ReoGrid/Utility/XMLHelper.cs (121행)
    · GSCM/06.UIL/unvell.ReoGrid/Views/Header/XRulerView.cs (46행)

## 한계 (은폐 없음)
- AS-IS 명명 헬퍼는 **1단계**만 해소한다(헬퍼 안의 헬퍼는 미추적).
- TO-BE 트리거 추출은 `binding === 'X'` 정적 매칭 — 동적 분기(맵/스위치)는 누락될 수 있다.
- 이름이 다른 대응 콤보는 정규화(영숫자 소문자) 매칭이 실패하면 '미식별 WARN' 으로 노출한다(조용한 통과 없음).
- 주석 처리된 AS-IS 호출은 **제외하되 건수를 표에 기록**한다 — 사문 = 미이관이 파리티.

