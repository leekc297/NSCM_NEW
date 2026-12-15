import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import commonStyles from '@foundation/styles/common-styles.module.scss';
import { CustomDropdown, SearchArea } from '@shared/components';
import { useTabComboQueries } from '@shared/hooks';
import { FormItem } from '@shared/lges';
import { Grid } from '@shared/mui';

import { DateRangeField } from '../../../components/date-range-field';
import { ItemByDivisionModal } from '../../../components/model-item-popup';
import { PopupSearchInput } from '../../../components/popup-search-input';
import { toText } from '../../../lib/call-proc';
import { toMultiParam } from '../../../lib/search';
import { COMBO, LBL } from '../sample-demand.constants';
import { useSampleDemandStore } from '../useSampleDemandStore';

import styles from './SampleDemandForm.module.scss';

interface SampleDemandFormProps {
  onSearch: () => void;
  // ⭐ Division 변경 = 종속 콤보 reset + 그리드 비움 (설계서 개요 H13 "변경 시 컬럼정보를 재조회, 그리드 내용 초기화". 자동 재조회 금지)
  onDivisionChange: () => void;
}

// SDM4020 조회조건 10종 (설계서 개요 B12:H22 / 목업 3단 4칸):
//   Row1: 사업부*(MyDivision Single — 첫 값 기본) / 고객(EndCustomerByDivision Multi+ALL — 사업부 종속) /
//         D-PJT Code(Text) / All Version(contained-label Switch — Y/N, 기본 Y)
//   Row2: Cut-Off 주차(SpmsCutoffWeek Multi — 기본 최상단) / Plant Site(SpmsSopPlantByDiv Multi+ALL) /
//         생산 코드(Popup — ItemByDivisionModal, 콤마 다중) / 결재 Version(Switch — 기본 Y)
//   Row3: 등록 요청일*(From~To — 기본 Y-1~Today) / 생산 요청일*(From~To — 기본 Y-1~Today)
//   멀티 = 콤마 구분 string, 'ALL' = 전체 (CustomDropdown 계약).
export const SampleDemandForm = ({ onSearch, onDivisionChange }: SampleDemandFormProps) => {
  const { t } = useTranslation();

  const sc = useSampleDemandStore(s => s.searchCondition);
  const set = useSampleDemandStore(s => s.setSearchCondition);
  const openSearchArea = useSampleDemandStore(s => s.openSearchArea);

  const [divisions] = useTabComboQueries({ filters: [COMBO.DIVISION] });
  // ⭐ 사업부 종속 콤보 3종 — BE makeComboQuery 는 raw 치환이라 **따옴표 포함 전달** 계약 (SDM1020 동일).
  //   @divisionId 토큰이 없는 콤보는 여분 파라미터를 무시한다 (무해)
  const quotedDivision = `'${sc.divisionId}'`;
  const [endCustomers, cutoffWeeks, plants] = useTabComboQueries({
    filters: [
      { comboId: COMBO.END_CUSTOMER, divisionId: quotedDivision },
      { comboId: COMBO.CUTOFF_WEEK, divisionId: quotedDivision },
      { comboId: COMBO.PLANT, divisionId: quotedDivision },
    ],
  });

  const [modelPopupOpen, setModelPopupOpen] = useState(false);
  const [popupType, setPopupType] = useState('');
  const toOptions = (rows: Array<Record<string, unknown>> | undefined) =>
    (rows ?? []).map(r => ({ label: toText(r.NAME) || toText(r.CODE), value: toText(r.CODE) }));
  const divisionOptions = useMemo(() => toOptions(divisions as never), [divisions]);
  const endCustomerOptions = useMemo(() => toOptions(endCustomers as never), [endCustomers]);
  const cutoffWeekOptions = useMemo(() => toOptions(cutoffWeeks as never), [cutoffWeeks]);
  const plantOptions = useMemo(() => toOptions(plants as never), [plants]);

  // ⭐ Cut-Off 주차 기본값 = 최상단 (설계서 개요 F16) — 옵션 도착 후 빈 값이면 첫 코드로 보정 (유효값은 덮어쓰지 않는다)
  /*
  useEffect(() => {
    if (sc.cutoffWeeks !== '' || cutoffWeekOptions.length === 0) return;
    set({ cutoffWeeks: cutoffWeekOptions[0].value });
  }, [cutoffWeekOptions, sc.cutoffWeeks, set]);
  */

  const [preSearchParams, setPreSearchParams] = useState({
    divisionId: sc.divisionId || 'ALL',
    endCustomer: toMultiParam(sc.endCustomers),
    itemId: '',
  });
  return (
    <>
      <SearchArea
        isHidden={!openSearchArea}
        searchButtonLabel={t(LBL.SEARCH, '_Search')}
        onSearch={onSearch}
        conditions={
          <>
            {/* Row1 — 사업부* / 고객 / D-PJT Code / All Version */}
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
                      set({
                        divisionId: String(option ?? ''),
                        endCustomers: 'ALL',
                        cutoffWeeks: '',
                        plantIds: 'ALL',
                      });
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
                className={commonStyles.formItem}
                label={t(LBL.NICK_NAME, '_Nick name')}
                labelAlign='right'
                render={() => (
                  <PopupSearchInput
                    value={sc.nickName}
                    onValueChange={value => set({ nickName: value })}
                    onOpenPopup={() => {
                      setPopupType('nick');
                      setPreSearchParams({
                        divisionId: sc.divisionId || 'ALL',
                        endCustomer: toMultiParam(sc.endCustomers),
                        itemId: sc.nickName,
                      });
                      setModelPopupOpen(true);
                    }}
                  />
                )}
              />
            </Grid>

            {/* 생산 요청일* */}
            <Grid size={3}>
              <FormItem
                className={`${commonStyles.formItem} ${styles.keepWordsFormItem}`}
                label={t(LBL.PRD_REQ_DATE, '_생산 요청일')}
                labelAlign='right'
                required
                render={() => (
                  <DateRangeField
                    from={sc.prdReqDateFr}
                    to={sc.prdReqDateTo}
                    onChange={({ from, to }) => set({ prdReqDateFr: from, prdReqDateTo: to })}
                  />
                )}
              />
            </Grid>

            {/* Row2 — Cut-Off 주차 / Plant Site / 생산 코드(팝업) / 결재 Version */}
            <Grid size={3}>
              <FormItem
                className={`${commonStyles.formItem} ${styles.keepWordsFormItem}`}
                label={t(LBL.CUTOFF_WEEK, '_Cut-Off 주차')}
                labelAlign='right'
                render={() => (
                  <CustomDropdown
                    multiple
                    allOption
                    useClearIcon
                    limitTags={1}
                    value={sc.cutoffWeeks}
                    options={cutoffWeekOptions}
                    onChange={(_, options) =>
                      set({ cutoffWeeks: String(options ?? 'ALL') || 'ALL' })
                    }
                  />
                )}
              />
            </Grid>
            <Grid size={3}>
              <FormItem
                className={`${commonStyles.formItem} ${styles.keepWordsFormItem}`}
                label={t(LBL.PLANT_SITE, '_Plant Site')}
                labelAlign='right'
                render={() => (
                  <CustomDropdown
                    multiple
                    allOption
                    useClearIcon
                    limitTags={1}
                    value={sc.plantIds}
                    options={plantOptions}
                    onChange={(_, options) => set({ plantIds: String(options ?? 'ALL') || 'ALL' })}
                  />
                )}
              />
            </Grid>
            <Grid size={3}>
              <FormItem
                className={commonStyles.formItem}
                label={t(LBL.MODEL, '_Model')}
                labelAlign='right'
                render={() => (
                  <PopupSearchInput
                    value={sc.modelCode}
                    onValueChange={value => set({ modelCode: value })}
                    onOpenPopup={() => {
                      setPopupType('id');
                      setPreSearchParams({
                        divisionId: sc.divisionId || 'ALL',
                        endCustomer: toMultiParam(sc.endCustomers),
                        itemId: sc.modelCode,
                      });
                      setModelPopupOpen(true);
                    }}
                  />
                )}
              />
            </Grid>
          </>
        }
      />

      {/* 생산 코드 팝업 — 설계서 개요 H18 "품목 POPUP (샘플제작 요청 > 생산요청 참조)" = 같은 ItemByDivisionModal.
          선택값(콤마 다중 가능)을 생산 코드 칸에 그대로 넣는다 */}
      <ItemByDivisionModal
        open={modelPopupOpen}
        modalClose={() => setModelPopupOpen(false)}
        setSelectedValue={(items: string) => {
          if (popupType === 'id') {
            set({ modelCode: items });
          }
          if (popupType === 'nick') {
            set({ nickName: items });
          }
          setModelPopupOpen(false);
        }}
        preSearchParams={preSearchParams}
        popupType={popupType}
        headerTitle={t(LBL.MODEL, '_Model')}
        callFromCell={false}
      />
    </>
  );
};
