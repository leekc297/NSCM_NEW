import type { FlexChart } from '@mescius/wijmo.chart';

// 대시보드 차트 공통 툴팁 — wijmo 기본 툴팁은 글자가 크고 투박해, 작고 단정한
//   1~2줄 포맷으로 대체한다({x}=기준월, {seriesName}=계열, {y}=값).
// 주의: 전역 .wj-tooltip 이 배경 투명(_grid.scss)이라 차트 선·라벨과 글자가 겹친다 —
//   템플릿 자체에 회색 불투명 배경·그림자를 줘서 차트 위에서도 읽히게 한다.
export const applyCompactTooltip = (chart: FlexChart): void => {
  chart.tooltip.content =
    '<div style="font-size:11px;line-height:1.35;white-space:nowrap;' +
    'background:rgba(100,110,122,0.9);color:#fff;padding:5px 8px;border-radius:4px;' +
    'box-shadow:0 2px 6px rgba(0,0,0,0.15)">' +
    '{x}&nbsp;&nbsp;{seriesName}<br><b>{y}</b></div>';
};
