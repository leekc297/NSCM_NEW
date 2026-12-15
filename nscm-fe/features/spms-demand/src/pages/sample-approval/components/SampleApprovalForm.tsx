import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import commonStyles from '@foundation/styles/common-styles.module.scss';
import { CustomDropdown, SearchArea } from '@shared/components';
import { useTabComboQueries } from '@shared/hooks';
import { FormItem, InputField } from '@shared/lges';
import { Grid } from '@shared/mui';

import { DateRangeField } from '../../../components/date-range-field';
import { toText } from '../../../lib/call-proc';
import { COMBO, LBL } from '../sample-approval.constants';
import { useSampleApprovalStore } from '../useSampleApprovalStore';

import styles from './SampleApprovalForm.module.scss';

interface YearlySampleDemandFormProps {
  onSearch: () => void;
  // ⭐ Division 변경 = 고객 ALL reset + Gantt 비움 (설계서 개요 H13 "변경 시 그리드 내용 초기화". 자동 재조회 금지)
  onDivisionChange: () => void;
}

// SDM4010 조회조건 8종 (설계서 개요 B12:H20 / 목업 2단 4칸):
//   Row1: 사업부*(MyDivision Single — 첫 값 기본) / 고객(EndCustomerByDivision Multi+ALL — 사업부 종속) /
//         Project 명(Text) / Bucket*(DpjtGanttBucket Single — 기본 M)
//   Row2: 모델 코드(Popup — ItemByDivisionModal, 콤마 다중) / 작성 상태(DpjtWriteStatus Multi+ALL) /
//         등록 완료일*(From~To — 기본 Y-1~Today) / My Team(contained-label Switch — Y/N, 기본 Y)
//   멀티 = 콤마 구분 string, 'ALL' = 전체 (CustomDropdown 계약).
export const SampleApprovalForm = ({ onSearch, onDivisionChange }: YearlySampleDemandFormProps) => {
  const { t } = useTranslation();

  const sc = useSampleApprovalStore(s => s.searchCondition);
  const set = useSampleApprovalStore(s => s.setSearchCondition);
  const openSearchArea = useSampleApprovalStore(s => s.openSearchArea);

  const [divisions, buckets] = useTabComboQueries({
    filters: [COMBO.DIVISION],
  });
  // ⭐ 고객 콤보 — division 종속. BE makeComboQuery 는 raw 치환이라 **따옴표 포함 전달** 계약 (SDM1020 동일)
  const [endCustomers, cutoffWeeks] = useTabComboQueries({
    filters: [{ comboId: COMBO.END_CUSTOMER, divisionId: `'${sc.divisionId}'` }],
  });

  const toOptions = (rows: Array<Record<string, unknown>> | undefined) =>
    (rows ?? []).map(r => ({ label: toText(r.NAME) || toText(r.CODE), value: toText(r.CODE) }));
  const divisionOptions = useMemo(() => toOptions(divisions as never), [divisions]);
  const endCustomerOptions = useMemo(() => toOptions(endCustomers as never), [endCustomers]);

  return (
    <>
      <SearchArea
        isHidden={!openSearchArea}
        searchButtonLabel={t(LBL.SEARCH, '_Search')}
        onSearch={onSearch}
        conditions={
          <>
            {/* Row1 — 사업부* / 고객 / Project 명 / Bucket* */}
            <Grid size={3}>
              <FormItem
                className={commonStyles.formItem}
                label={t(LBL.DIVISION, '_사업부')}
                labelAlign='right'
                required
                render={() => (
                  <CustomDropdown
                    value={sc.divisionId}
                    options={divisionOptions}
                    onChange={(_, option) => {
                      set({ divisionId: String(option ?? ''), endCustomers: 'ALL' });
                      onDivisionChange();
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={3}>
              <FormItem
                className={commonStyles.formItem}
                label={t(LBL.END_CUSTOMER, '_Customer')}
                labelAlign='right'
                render={() => (
                  <CustomDropdown
                    multiple
                    allOption
                    useClearIcon
                    limitTags={1}
                    value={sc.endCustomers}
                    options={endCustomerOptions}
                    onChange={(_, options) =>
                      set({ endCustomers: String(options ?? 'ALL') || 'ALL' })
                    }
                  />
                )}
              />
            </Grid>
            <Grid size={3}>
              <FormItem
                className={`${commonStyles.formItem} ${styles.keepWordsFormItem}`}
                label={t(LBL.PROJECT_NAME, '_Project Name')}
                labelAlign='right'
                render={() => (
                  <InputField
                    fullWidth
                    allowHangul
                    value={sc.dpjtName}
                    onChange={e => set({ dpjtName: (e.target as HTMLInputElement).value })}
                  />
                )}
              />
            </Grid>
            <Grid size={3}>
              <FormItem
                className={`${commonStyles.formItem} ${styles.keepWordsFormItem}`}
                label={t(LBL.TITLE, '_제목')}
                labelAlign='right'
                render={() => (
                  <InputField
                    fullWidth
                    allowHangul
                    value={sc.apprTitle}
                    onChange={e => set({ apprTitle: (e.target as HTMLInputElement).value })}
                  />
                )}
              />
            </Grid>

            <Grid size={3}>
              <FormItem
                className={`${commonStyles.formItem} ${styles.keepWordsFormItem}`}
                label={t(LBL.REG_NAME, '_작성자')}
                labelAlign='right'
                render={() => (
                  <InputField
                    fullWidth
                    allowHangul
                    value={sc.reqUser}
                    onChange={e => set({ reqUser: (e.target as HTMLInputElement).value })}
                  />
                )}
              />
            </Grid>
            <Grid size={3}>
              <FormItem
                className={`${commonStyles.formItem} ${styles.keepWordsFormItem}`}
                label={t(LBL.REG_DATA, '_요청일')}
                labelAlign='right'
                required
                render={() => (
                  <DateRangeField
                    from={sc.reqDateFr}
                    to={sc.reqDateTo}
                    onChange={({ from, to }) => set({ reqDateFr: from, reqDateTo: to })}
                  />
                )}
              />
            </Grid>
          </>
        }
      />
    </>
  );
};
