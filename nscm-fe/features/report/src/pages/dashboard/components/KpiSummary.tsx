import type { SvgIconComponent } from '@mui/icons-material';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import TrackChangesIcon from '@mui/icons-material/TrackChanges';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useTranslation } from 'react-i18next';

import { clsx } from '@shared/clsx';
import { useTabProcQuery } from '@shared/hooks';

import { MENU_ID, SHEETS } from '../demand-as-dashboard.constants';
import type { DashboardBaseFilters } from '../demand-as-dashboard.filters';
import { LBL } from '../demand-as-dashboard.labels';
import type { KpiAccent, KpiCard } from '../demand-as-dashboard.types';
import styles from '../DemandAsDashboard.module.scss';

import {
  DELTA_LABEL_CODE,
  DELTA_LABEL_FALLBACK,
  KPI_PANEL_TITLE_CODE,
  KPI_PANEL_TITLE_FALLBACK,
  MAPE_KPI_KEY,
  mapKpi,
} from './kpiSummary.map';

// 시안(참고 디자인)의 라인 스타일 아이콘에 최대한 근접하게 MUI Outlined 변형으로 맞춘다.
//   관리 대상 품목/Excess 는 시안에서 같은 상자 아이콘(색만 다름)이라 둘 다 Inventory2Outlined 를 쓴다.
//   AS 재고 가치의 시안은 '동전 스택'이라 가장 가까운 Payments(겹친 지폐/카드)로 맞춘다(돼지저금통 Savings 아님).
const ICON_MAP: Record<KpiCard['icon'], SvgIconComponent> = {
  product: Inventory2OutlinedIcon,
  savings: PaymentsOutlinedIcon,
  warning: WarningAmberIcon,
  excess: Inventory2OutlinedIcon,
  calendar: CalendarMonthOutlinedIcon,
  accuracy: TrackChangesIcon,
};

// 카드 아이콘·상단 라벨·증감 텍스트 모두 같은 accent 색을 공유한다(배경 없이 색상만).
const ACCENT_TEXT_CLASS: Record<KpiAccent, string> = {
  blue: styles.accentTextBlue,
  green: styles.accentTextGreen,
  red: styles.accentTextRed,
  orange: styles.accentTextOrange,
  teal: styles.accentTextTeal,
  indigo: styles.accentTextIndigo,
};

// 정확도 카드 숫자(메인 값·하단 보증/일반) 부호 표시 — 음수 빨강(SP 가 '-' 를 붙여 준다), 양수 파랑 + 앞에 '+',
//   0·숫자 아님은 기본색 그대로(사용자 지시 2026-12-11).
const signClass = (num: string): string | undefined => {
  const n = Number.parseFloat(num);
  if (Number.isNaN(n) || n === 0) return undefined;
  return n < 0 ? styles.accentTextRed : styles.accentTextBlue;
};
const withPlus = (num: string): string =>
  Number.parseFloat(num) > 0 && !num.startsWith('+') ? `+${num}` : num;
// '보증 12.6%  일반 -3.0%' 처럼 문구 안의 숫자(부호·소수·% 포함)만 색을 입힌다 — 라벨 글자는 그대로.
const NUM_TOKEN = /([-+]?\d+(?:\.\d+)?%?)/;
const renderSignedNumbers = (text: string) =>
  text.split(NUM_TOKEN).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className={signClass(part)}>
        {withPlus(part)}
      </span>
    ) : (
      part
    )
  );

// 제품(단일 선택)은 Forecast Accuracy 카드에만 적용된다(SP P_NICK_NAME — 다른 카드는 조회조건 전체 기준).
//   패널 머리에 둔다(사용자 결정 2026-12-09, 스펙 '제품별 선택해서 조회').
interface KpiSummaryProps {
  product: string;
  productOptions: string[];
  onProductChange: (p: string) => void;
  tabId: string;
  filters: DashboardBaseFilters & { nickName: string };
}

export const KpiSummary = ({
  product,
  productOptions,
  onProductChange,
  tabId,
  filters,
}: KpiSummaryProps) => {
  const { t } = useTranslation();
  const { data } = useTabProcQuery<MENU_ID, typeof SHEETS.KPI>({
    menuId: MENU_ID,
    sheetName: SHEETS.KPI,
    tabId,
    filters,
    // 제품이 아직 비어 있어도 조회한다 — 다른 카드는 제품과 무관하고, 빈 제품이면 SP 가 대상 제품 전체로 계산.
    enabled: !!filters,
    // 제품 변경 재조회 중에도 이전 카드를 유지한다 — 비우면 KPI 줄 높이가 접혔다 펴지며 아래 위젯이
    //   전부 밀리고 차트가 리사이즈·재애니메이션되어 화면 전체가 재조회되는 것처럼 보인다.
    queryOptions: { placeholderData: prev => prev },
  });

  const cards = mapKpi(data?.o_rc1 ?? []);

  return (
    <div className={clsx(styles.panel)}>
      <div className={styles.panelHead}>
        <span className={styles.panelTitle}>{t(KPI_PANEL_TITLE_CODE, KPI_PANEL_TITLE_FALLBACK)}</span>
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
      <div className={styles.kpiRow}>
        {cards.map(card => {
          const Icon = ICON_MAP[card.icon];
          return (
            <div key={card.key} className={styles.kpiCard}>
              <span className={clsx(styles.kpiLabel, ACCENT_TEXT_CLASS[card.accent])}>
                {/* 정확도 카드는 '(MAPE)' 표기를 뺀다(사용자 요청 2026-12-10). DB 문구(LBL01287)에 포함돼 있어 FE 에서 제거. */}
                {card.key === MAPE_KPI_KEY
                  ? t(card.labelCode, card.labelFallback).replace(/\s*\(MAPE\)\s*$/i, '')
                  : t(card.labelCode, card.labelFallback)}
              </span>
              <div className={styles.kpiMain}>
                <span className={clsx(styles.kpiIcon, ACCENT_TEXT_CLASS[card.accent])}>
                  <Icon sx={{ fontSize: 34 }} />
                </span>
                <span className={styles.kpiValue}>
                  {card.key === MAPE_KPI_KEY ? (
                    <b className={signClass(card.value)}>{withPlus(card.value)}</b>
                  ) : (
                    <b>{card.value}</b>
                  )}
                  <span>{card.unit}</span>
                </span>
              </div>
              {card.key === MAPE_KPI_KEY ? (
                <div className={clsx(styles.kpiDelta, styles.kpiDeltaInline)}>
                  {/* '오차율' 라벨은 다른 카드의 '전월대비'와 같은 자리(하단 왼쪽)에 둔다. */}
                  <span className={styles.kpiDeltaLabel}>{t(...LBL.errorRate)}</span>
                  <em>{card.subValue ? renderSignedNumbers(card.subValue) : '—'}</em>
                </div>
              ) : (
                <div className={styles.kpiDelta}>
                  <span className={styles.kpiDeltaLabel}>{t(DELTA_LABEL_CODE, DELTA_LABEL_FALLBACK)}</span>
                  <em className={ACCENT_TEXT_CLASS[card.accent]}>{card.deltaValue}</em>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
