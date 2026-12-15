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

import { FORECAST_START_INDEX, mapDemandTrend } from './demandForecastChart.map';

interface Props {
  product: string;
  productOptions: string[];
  onProductChange: (p: string) => void;
  tabId: string;
  filters: DashboardBaseFilters & { nickName: string };
}

// 실적은 파랑 실선, 예측 2종(MKT·AI)은 점선으로 구분(주황·초록).
const ACTUAL_COLOR = '#1565c0';
const MKT_COLOR = '#ef6c00';
const AI_COLOR = '#2e7d32';
// 실적→예측 경계 세로 구분선은 데이터 선과 섞이지 않게 중립 회색으로 둔다.
const BOUNDARY_COLOR = '#90a4ae';
const Y_FIXED_MAX = 2000;

export const DemandForecastChart = ({
  product,
  productOptions,
  onProductChange,
  tabId,
  filters,
}: Props) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  const { data } = useTabProcQuery<MENU_ID, typeof SHEETS.DEMAND_TREND>({
    menuId: MENU_ID,
    sheetName: SHEETS.DEMAND_TREND,
    tabId,
    filters,
    // 제품 콤보가 시드되기 전(빈 제품)에는 조회하지 않는다.
    enabled: !!filters?.nickName,
  });

  const points = useMemo(
    () => mapDemandTrend(data?.o_rc1 ?? [], filters.yyyymmdd),
    [data, filters.yyyymmdd]
  );

  useEffect(() => {
    if (!hostRef.current) return undefined;
    // 실적→예측 경계 = 기준월 다음 달(고정). 예측 값이 처음 생기는 달을 따라가면 드문 예측 제품에서 엉뚱한 곳에 그려진다.
    const boundary = points.length > FORECAST_START_INDEX ? FORECAST_START_INDEX : -1;
    // Y축은 0~2000(500 간격) 고정이 기본이고, 그보다 큰 값이 있으면 자동 스케일로 넘겨 점이 잘리지 않게 한다.
    const dataMax = Math.max(
      0,
      ...points.flatMap(d => [d.actual ?? 0, d.mktFcst ?? 0, d.aiFcst ?? 0])
    );
    const fixedY = dataMax <= Y_FIXED_MAX;
    // X축 라벨 = 첫 달부터 3개월 간격 + 끝 달.
    const first = monthIndex(points[0]?.x ?? '');
    const last = monthIndex(points[points.length - 1]?.x ?? '');
    const chart = new FlexChart(hostRef.current, {
      itemsSource: points,
      bindingX: 'x',
      chartType: ChartType.LineSymbols,
      // 데이터 없는 달(null)은 점 없이 앞뒤 점을 이어 꺾은선이 끊기지 않게 한다.
      interpolateNulls: true,
      series: [
        { name: t(...LBL.seriesActual), binding: 'actual', symbolSize: 6 },
        { name: t(...LBL.seriesMkt), binding: 'mktFcst', symbolSize: 6, style: { strokeDasharray: '6 4' } },
        { name: t(...LBL.seriesAi), binding: 'aiFcst', symbolSize: 6, style: { strokeDasharray: '2 3' } },
      ],
      palette: [ACTUAL_COLOR, MKT_COLOR, AI_COLOR],
      legend: { position: Position.Top },
      // X축 라벨은 시작 달부터 3개월 간격 + 끝 달(자동 겹침 생략 대신 고정 간격).
      axisX: {
        labelAngle: 0,
        overlappingLabels: OverlappingLabels.Show,
        itemFormatter: quarterLabelFormatter(first, last),
      },
      // 가로선(Y 주눈금 그리드)은 숨기고 Y축 선·눈금·라벨(0·500·…·2000, EA)은 표시.
      axisY: {
        min: 0,
        max: fixedY ? Y_FIXED_MAX : undefined,
        majorUnit: fixedY ? 500 : undefined,
        majorGrid: false,
        axisLine: true,
      },
    });
    applyCompactTooltip(chart);
    styleLineLegend(chart);
    drawYUnitTop(chart, 'EA');

    // 실적→예측 경계에 세로 구분선 + 'Forecast' 라벨.
    chart.rendered.addHandler((_s, e: RenderEventArgs) => {
      if (boundary < 0) return;
      const x = chart.axisX.convert(boundary);
      const yTop = chart.axisY.convert(Number(chart.axisY.actualMax));
      const yBottom = chart.axisY.convert(Number(chart.axisY.actualMin));
      if (!Number.isFinite(x) || !Number.isFinite(yTop) || !Number.isFinite(yBottom)) return;
      e.engine.drawLine(x, yTop, x, yBottom, undefined, {
        stroke: BOUNDARY_COLOR,
        strokeWidth: '1',
        strokeDasharray: '4 3',
      });
      e.engine.drawString(t(...LBL.forecastBoundary), new Point(x + 5, yTop + 13), undefined, {
        fill: '#3f51b5',
        fontSize: '11px',
        fontWeight: '700',
      });
    });

    return attachAutoSize(chart, hostRef.current);
  }, [points, t]);

  return (
    <div className={styles.panel}>
      <div className={styles.panelHead}>
        <span className={styles.panelTitle}>
          {t(...LBL.demandTitle)}
          <small>({t(...LBL.demandSubtitle)})</small>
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
