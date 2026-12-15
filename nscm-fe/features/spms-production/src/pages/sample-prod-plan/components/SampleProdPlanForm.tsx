import dayjs from 'dayjs';
import { useTranslation } from 'react-i18next';

import commonStyles from '@foundation/styles/common-styles.module.scss';
import { SearchArea } from '@shared/components';
import { DatePickerCalendar, FormItem, InputField } from '@shared/lges';
import { Grid } from '@shared/mui';

import { LBL } from '../sample-prod-plan.constants';
import { useSampleProdPlanStore } from '../useSampleProdPlanStore';

import styles from './SampleProdPlanForm.module.scss';

interface Props {
  onSearch: () => void;
}

// yyyymmdd ↔ DatePickerCalendar(dayjs)
const toDay = (ymd: string) =>
  /^\d{8}$/.test(ymd) ? dayjs(`${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6, 8)}`) : null;
type PickedDate = { format: (template: string) => string } | null;

// 조회조건: 제목(부분일치) / 등록일 From~To
export const SampleProdPlanForm = ({ onSearch }: Props) => {
  const { t } = useTranslation();
  const sc = useSampleProdPlanStore(s => s.searchCondition);
  const set = useSampleProdPlanStore(s => s.setSearchCondition);
  const openSearchArea = useSampleProdPlanStore(s => s.openSearchArea);

  return (
    <SearchArea
      isHidden={!openSearchArea}
      searchButtonLabel={t(LBL.SEARCH, '_Search')}
      onSearch={onSearch}
      conditions={
        <>
          <Grid size={3}>
            <FormItem
              className={commonStyles.formItem}
              label={t(LBL.TITLE, '_제목')}
              labelAlign='right'
              render={() => (
                <InputField
                  fullWidth
                  allowHangul
                  value={sc.boardTitle}
                  onChange={e => set({ boardTitle: (e.target as HTMLInputElement).value })}
                />
              )}
            />
          </Grid>
          <Grid size={6}>
            <FormItem
              className={commonStyles.formItem}
              label={t(LBL.REG_DATE, '_등록일')}
              labelAlign='right'
              render={() => (
                <div className={styles.periodSplit}>
                  <div className={styles.datePickerFix}>
                    <DatePickerCalendar
                      usecase='date'
                      elevation
                      size='small'
                      format='YYYY.MM.DD'
                      value={toDay(sc.regDateFr)}
                      onChange={
                        ((date: PickedDate) =>
                          set({ regDateFr: date?.format('YYYYMMDD') ?? '' })) as never
                      }
                    />
                  </div>
                  <span className={styles.periodSep}>~</span>
                  <div className={styles.datePickerFix}>
                    <DatePickerCalendar
                      usecase='date'
                      elevation
                      size='small'
                      format='YYYY.MM.DD'
                      value={toDay(sc.regDateTo)}
                      mindate={toDay(sc.regDateFr) ?? undefined}
                      onChange={
                        ((date: PickedDate) =>
                          set({ regDateTo: date?.format('YYYYMMDD') ?? '' })) as never
                      }
                    />
                  </div>
                </div>
              )}
            />
          </Grid>
        </>
      }
    />
  );
};
