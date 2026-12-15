import { ChartType, FlexChart, OverlappingLabels, Position } from '@mescius/wijmo.chart';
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

import { mapMape, mapMapeTrend } from './mapeChart.map';

// 전체는 파랑, 보증은 주황, 일반은 초록 — 수요 예측 추이 차트와 같은 색 체계.
//   같은 구분은 같은 색으로 두고 예측(FCST_*)은 실선, 실적(ACT_*)은 점선으로 가른다.
const TOTAL_COLOR = '#1565c0';
const WARRANTY_COLOR = '#ef6c00';
const GENERAL_COLOR = '#2e7d32';
const ACT_DASH = { strokeDasharray: '6 4' };

// 예측 정확도(MAPE) — 좌: 전체 평균 박스(P_DMF0084_GET_MAPE), 우: 선택 제품의 M0~M12 월별 누적
//   예측 · 실적 꺾은선(P_DMF0084_GET_MAPE_TREND, 스펙 '개요' 시트 MAPE Section). 제품은 단일 선택
//   (사용자 결정 2026-12-07 — 수요 예측 추이 · 재고 전망 차트와 같은 단일 콤보).
//   시리즈명은 SP MEASURE 값 그대로(FCST_TOTAL 등 — 스펙 표기와 같음).
interface MapeChartProps {
  product: string; // 선택 제품(NickName) 1개
  productOptions: string[];
  onProductChange: (p: string) => void;
  tabId: string;
  filters: DashboardBaseFilters & { nickName: string };
}

export const MapeChart = ({
  product,
  productOptions,
  onProductChange,
  tabId,
  filters,
}: MapeChartProps) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();
  const { data } = useTabProcQuery<MENU_ID, typeof SHEETS.MAPE>({
    menuId: MENU_ID,
    sheetName: SHEETS.MAPE,
    tabId,
    filters,
    enabled: !!filters?.nickName,
  });
  const { data: trend } = useTabProcQuery<MENU_ID, typeof SHEETS.MAPE_TREND>({
    menuId: MENU_ID,
    sheetName: SHEETS.MAPE_TREND,
    tabId,
    filters,
    enabled: !!filters?.nickName,
  });

  const { avg } = mapMape(data?.o_rc1 ?? []);
  const { points, unit } = useMemo(() => mapMapeTrend(trend?.o_rc1 ?? []), [trend]);

  useEffect(() => {
    if (!hostRef.current) return undefined;
    const chart = new FlexChart(hostRef.current, {
      itemsSource: points,
      bindingX: 'x',
      chartType: ChartType.LineSymbols,
      series: [
        { name: 'FCST_TOTAL', binding: 'FCST_TOTAL', symbolSize: 5 },
        { name: 'FCST_WARRANTY', binding: 'FCST_WARRANTY', symbolSize: 5 },
        { name: 'FCST_GENERAL', binding: 'FCST_GENERAL', symbolSize: 5 },
        { name: 'ACT_TOTAL', binding: 'ACT_TOTAL', symbolSize: 5, style: ACT_DASH },
        { name: 'ACT_WARRANTY', binding: 'ACT_WARRANTY', symbolSize: 5, style: ACT_DASH },
        { name: 'ACT_GENERAL', binding: 'ACT_GENERAL', symbolSize: 5, style: ACT_DASH },
      ],
      palette: [
        TOTAL_COLOR,
        WARRANTY_COLOR,
        GENERAL_COLOR,
        TOTAL_COLOR,
        WARRANTY_COLOR,
        GENERAL_COLOR,
      ],
      legend: { position: Position.Top },
      // X축 라벨은 M0 부터 3개월 간격만 표시.
      axisX: {
        labelAngle: 0,
        overlappingLabels: OverlappingLabels.Show,
        itemFormatter: quarterLabelFormatter(monthIndex(points[0]?.x ?? '')),
      },
      axisY: { min: 0, majorGrid: false, axisLine: true },
    });
    applyCompactTooltip(chart);
    styleLineLegend(chart);
    drawYUnitTop(chart, unit);
    return attachAutoSize(chart, hostRef.current);
  }, [points, unit]);

  return (
    <div className={styles.panel}>
      <div className={styles.panelHead}>
        <span className={styles.panelTitle}>
          {t(...LBL.mapeTitle)}
          <small>(MAPE)</small>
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
        <div className={styles.mapeWrap}>
          <div className={styles.mapeAvg}>
            <span className={styles.mapeAvgLabel}>{t(...LBL.mapeAvg)}</span>
            <span className={styles.mapeAvgValue}>{avg}%</span>
          </div>
          <div className={styles.mapeChartCell}>
            <div className={styles.chartHost} ref={hostRef} />
          </div>
        </div>
      </div>
      <div className={styles.gridFoot}>
        <span>※ {t(...LBL.mapeNote)}</span>
      </div>
    </div>
  );
};
