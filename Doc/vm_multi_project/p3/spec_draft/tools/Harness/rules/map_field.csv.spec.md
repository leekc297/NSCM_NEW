# 요구 원장 판 초안: map_field.csv

- 원본: `tools/Harness/rules/map_field.csv`
- 원본 sha256: `93f003a888000211224131dcb1cdf00f2389942be4b28027014ffb15aba910bd`
- 항목 1개, 상태 초안, 사람 확정 전이라 판정 기준으로 쓰지 않음
- 원문 줄과 바뀐 문장 대응: `Doc/vm_multi_project/p3/spec_draft/line_map.csv`

## HR034 (BASE)

- 상태: 초안
- 원문 위치 2곳

- L12 [변환(일반 치환)] ^(drp|d|mrp)Period\d*$|^dCalendar$|^drpDate$,PeriodField,period,period,,,start/end 두 값(YYYYMMDD). 월 단위 요구 원장 는 mode='month'
- L23 [변환(일반 치환)] ^clbBizType$,BizTypeField,single,bizType,BizTypeByDivision,,요구 원장 다중이나 카탈로그 BizTypeField(단일) 표준, 다중 필요하면 CustomDropdown multiple 로 교체(사유 기록)
