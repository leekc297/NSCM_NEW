import { buildComboOptions, PeriodField } from 'features/master/src/components';

import commonStyles from '@foundation/styles/common-styles.module.scss';
import { CustomDropdown, SearchArea } from '@shared/components';
import { useTabComboQueries } from '@shared/hooks';
import { FormItem } from '@shared/lges';
import { Grid } from '@shared/mui';

import { LBL, SCREEN_DIVISION, SEARCH_COMBO } from '../exchange-rate-report.constants';
import { useExchangeRateReportStore } from '../useExchangeRateReportStore';

interface Props {
  onSearch: () => void;
}

// 조회조건 한 줄 (설계서 [개요] 조회 조건 · [레이아웃] B6) — Div · Period. extraConditions 없음(SRCH-02).
//   Exchange Rate Type · Version 은 그리드마다 달라 각 그리드 제목 줄에 둔다(components/RateTypeBar).
export const ExchangeRateReportForm = ({ onSearch }: Props) => {
  const { t } = useTranslation();
  const searchParams = useExchangeRateReportStore(s => s.searchParams);
  const setSearchParams = useExchangeRateReportStore(s => s.setSearchParams);
  const openSearchArea = useExchangeRateReportStore(s => s.openSearchArea);

  const [divisions] = useTabComboQueries({ filters: [SEARCH_COMBO.division] });
  // 82 전용 화면 — 권한 사업부 목록 중 82 만 보인다. 권한이 없으면 목록이 비어 Div 가 빈 값으로 남는다.
  const divisionOptions = buildComboOptions(divisions).filter(o => o.value === SCREEN_DIVISION);

  return (
    <SearchArea
      searchButtonLabel={t('LBL00112', '_Search(F5)')}
      isHidden={!openSearchArea}
      onSearch={onSearch}
      conditions={
        <>
          <Grid size={3}>
            <FormItem
              className={commonStyles.formItem}
              label={t('LBL00001', '_Div')}
              labelAlign='right'
              required
              render={() => (
                <CustomDropdown
                  value={searchParams.divisionId}
                  options={divisionOptions}
                  onChange={(_, picked) => setSearchParams({ divisionId: String(picked ?? '') })}
                />
              )}
            />
          </Grid>
          {/* Period — 일자 2개(YYYY.MM.DD). 환율은 월 단위라 고른 날짜가 든 달 전체를 조회한다(설계서 [개요] O11). */}
          <PeriodField
            gridSize={6}
            label={t(LBL.PERIOD, '_Period')}
            start={searchParams.fromYyyymmdd}
            end={searchParams.toYyyymmdd}
            onChange={(fromYyyymmdd, toYyyymmdd) => setSearchParams({ fromYyyymmdd, toYyyymmdd })}
          />
        </>
      }
    />
  );
};
