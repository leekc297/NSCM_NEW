import { Point } from '@mescius/wijmo';
import {
  ChartType,
  FlexChart,
  OverlappingLabels,
  Position,
  type RenderEventArgs,
} from '@mescius/wijmo.chart';
import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { useTabProcQuery } from '@shared/hooks';

import { MENU_ID, SHEETS } from '../demand-as-dashboard.constants';
import type { DashboardBaseFilters } from '../demand-as-dashboard.filters';
import { LBL } from '../demand-as-dashboard.labels';
import styles from '../DemandAsDashboard.module.scss';
import { monthIndex, quarterLabelFormatter } from '../month-axis';
import { attachAutoSize } from '../wijmo-autosize';
import { drawYUnitTop } from '../wijmo-axis-unit';
import { styleLineLegend } from '../wijmo-legend';
import { applyCompactTooltip } from '../wijmo-tooltip';

import { mapInventoryProjection } from './inventoryProjectionChart.map';

interface Props {
  product: string;
  productOptions: string[];
  onProductChange: (p: string) => void;
  tabId: string;
  filters: DashboardBaseFilters & { nickName: string };
}

// '예상 부족 시작' 세로 선·라벨 색(부족 경고 = 빨강).
const SHORTAGE_COLOR = '#d32f2f';

export const InventoryProjectionChart = ({
  product,
  productOptions,
  onProductChange,
  tabId,
  filters,
}: Props) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  const { data } = useTabProcQuery<MENU_ID, typeof SHEETS.INVENTORY_PROJECTION>({
    menuId: MENU_ID,
    sheetName: SHEETS.INVENTORY_PROJECTION,
    tabId,
    filters,
    // 제품 콤보가 시드되기 전(빈 제품)에는 조회하지 않는다.
    enabled: !!filters?.nickName,
  });

  const { points, shortageMark } = useMemo(
    () => mapInventoryProjection(data?.o_rc1 ?? [], filters.yyyymmdd),
    [data, filters.yyyymmdd]
  );

  useEffect(() => {
    if (!hostRef.current) return undefined;
    // X축 라벨 = 첫 달부터 3개월 간격 + 끝 달.
    const first = monthIndex(points[0]?.x ?? '');
    const last = monthIndex(points[points.length - 1]?.x ?? '');
    const chart = new FlexChart(hostRef.current, {
      itemsSource: points,
      bindingX: 'x',
      // series 를 수요예측 추이처럼: LineSymbols(선 + 작은 동그라미 심볼 6px). 수요·입고는 점선.
      //   안전재고는 표시하지 않기로 결정(화면설계서).
      chartType: ChartType.LineSymbols,
      // 데이터 없는 달(null)은 점 없이 앞뒤 점을 이어 꺾은선이 끊기지 않게 한다.
      interpolateNulls: true,
      series: [
        { name: t(...LBL.seriesOnHand), binding: 'onHand', symbolSize: 6 },
        { name: t(...LBL.seriesDemand), binding: 'demand', symbolSize: 6, style: { strokeDasharray: '6 4' } },
        { name: t(...LBL.seriesInbound), binding: 'inbound', symbolSize: 6, style: { strokeDasharray: '6 4' } },
      ],
      palette: ['#1565c0', '#ed6c02', '#2e7d32'],
      legend: { position: Position.Top },
      // X축 라벨은 시작 달부터 3개월 간격 + 끝 달(수요 예측 추이와 동일).
      axisX: {
        labelAngle: 0,
        overlappingLabels: OverlappingLabels.Show,
        itemFormatter: quarterLabelFormatter(first, last),
      },
      // 가로선(Y 주눈금 그리드) 숨김 + Y축 선·라벨 표시(수요예측 추이와 동일).
      axisY: { min: 0, majorGrid: false, axisLine: true },
    });
    applyCompactTooltip(chart);
    styleLineLegend(chart);
    drawYUnitTop(chart, 'EA');

    // '예상 부족 시작'을 수요예측 추이의 Forecast 구분선처럼 해당 날짜에 세로 선 + 라벨로 표시.
    //   카테고리 축이라 축좌표 변환(convert) 필요 → rendered 이벤트에서 직접 그린다.
    const mark = shortageMark;
    const boundary = mark ? points.findIndex(p => p.x === mark.x) : -1;
    chart.rendered.addHandler((_s, e: RenderEventArgs) => {
      if (!mark || boundary < 0) return;
      const x = chart.axisX.convert(boundary);
      const yTop = chart.axisY.convert(Number(chart.axisY.actualMax));
      const yBottom = chart.axisY.convert(Number(chart.axisY.actualMin));
      if (!Number.isFinite(x) || !Number.isFinite(yTop) || !Number.isFinite(yBottom)) return;
      e.engine.drawLine(x, yTop, x, yBottom, undefined, {
        stroke: SHORTAGE_COLOR,
        strokeWidth: '1',
        strokeDasharray: '4 3',
      });
      // 라벨은 말풍선(연한 빨강 박스 + 세로선을 가리키는 꼬리)으로 그린다(화면설계서: 말풍선 표기 필요).
      //   기본은 선 왼쪽, 왼쪽 공간이 모자라면(부족 시점이 초반) 선 오른쪽에 둔다.
      const lines = mark.label.split('\n');
      const fontPx = 10;
      const fontStyle = { fontSize: `${fontPx}px`, fontWeight: '700' };
      const padX = 6;
      const padY = 4;
      const lineH = 13;
      // 글자폭 추정(한글 ≈ fontSize, 그 외 ≈ 0.55배). measureString 은 rendered 이벤트에서
      //   불안정(undefined 반환 시 예외로 라벨이 통째로 안 그려짐)해 쓰지 않는다.
      const estWidth = (s: string): number =>
        [...s].reduce((w, ch) => w + (/[가-힣]/.test(ch) ? fontPx : fontPx * 0.55), 0);
      const textW = Math.max(...lines.map(estWidth));
      const boxW = textW + padX * 2;
      const boxH = lines.length * lineH + padY * 2;
      const tail = 6; // 꼬리 길이(박스 ↔ 세로선 간격)
      // 왼쪽 한계 = 첫 달(당월) x 좌표 — 박스가 Y축 라벨 영역을 덮지 않게 한다.
      const onLeft = x - tail - boxW >= chart.axisX.convert(0);
      const boxLeft = onLeft ? x - tail - boxW : x + tail;
      const boxTop = yTop + 6;
      const bubbleStyle = { fill: '#fdf1f1', stroke: '#f3c9c9', strokeWidth: '1' };
      e.engine.drawRect(boxLeft, boxTop, boxW, boxH, undefined, { ...bubbleStyle, rx: '4' });
      // 꼬리: 박스 옆면 세로 중앙에서 세로선까지 삼각형.
      const edgeX = onLeft ? boxLeft + boxW : boxLeft;
      const midY = boxTop + boxH / 2;
      e.engine.drawPolygon([edgeX, x, edgeX], [midY - 4, midY, midY + 4], undefined, bubbleStyle);
      // 각 줄을 박스 중심 x 에 text-anchor:middle 로 그려 가로 중앙 정렬(글자폭 추정 불필요).
      const centerX = boxLeft + boxW / 2;
      // 세로 중앙 정렬: Wijmo drawString 의 y 는 글자 baseline 이다(dominant-baseline 미반영).
      //   글자 블록(첫 줄 상단 ~ 마지막 줄 baseline)을 박스 세로 중앙에 두도록 첫 baseline 을 잡는다.
      //   그래야 첫 줄이 박스 상단에 물려 잘리지 않는다.
      const ascent = fontPx * 0.8; // baseline 위 글자 높이 추정(한글/숫자)
      const blockH = (lines.length - 1) * lineH + ascent;
      // 세로 중앙값(topGap=0)에서 topGap 만큼 더 내려 위 여백을 키운다(아래 여백은 그만큼 줄어듦).
      const topGap = 3;
      const firstBaseline = boxTop + (boxH - blockH) / 2 + ascent + topGap;
      lines.forEach((line, li) => {
        e.engine.drawString(
          line,
          new Point(centerX, firstBaseline + li * lineH),
          undefined,
          { ...fontStyle, fill: SHORTAGE_COLOR, textAnchor: 'middle' },
        );
      });
    });

    return attachAutoSize(chart, hostRef.current);
  }, [points, shortageMark, t]);

  return (
    <div className={styles.panel}>
      <div className={styles.panelHead}>
        <span className={styles.panelTitle}>
          {t(...LBL.inventoryTitle)}
          <small>({t(...LBL.inventorySubtitle)})</small>
        </span>
        <div className={styles.chartTool}>
          <label>{t(...LBL.product)}</label>
          <select value={product} onChange={e => onProductChange(e.target.value)}>
            {productOptions.map(p => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className={styles.panelBody}>
        <div className={styles.chartHost} ref={hostRef} />
      </div>
    </div>
  );
};
