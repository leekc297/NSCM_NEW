import { buildComboOptions, ProjectField, VersionField } from 'features/master/src/components';

import commonStyles from '@foundation/styles/common-styles.module.scss';
import { CustomDropdown, SearchArea } from '@shared/components';
import { useTabComboQueries } from '@shared/hooks';
import { FormItem, InputField } from '@shared/lges';
import { Grid } from '@shared/mui';

import { SCREEN_DIVISION, SEARCH_COMBO } from '../sales-price-scheme.constants';
import { useSalesPriceSchemeStore } from '../useSalesPriceSchemeStore';

interface Props {
  onSearch: () => void;
  onOpenVersion: () => void;
}

// 조회조건 7칸 (설계서 [개요] 조회 조건 · [레이아웃] B6 ~ B7). 2단 안이라 extraConditions 없음(SRCH-02).
//   Div · Version · Team · End Customer / Project · Model/Nickname · Applied Cell. 기간 조건은 없다.
//   콤보는 화면 진입 때 한 번 전량을 받고 buildComboOptions 로 사업부 · Team 으로 좁힌다(설계서 [콤보 조회 SQL]).
export const SalesPriceSchemeForm = ({ onSearch, onOpenVersion }: Props) => {
  const { t } = useTranslation();
  const searchParams = useSalesPriceSchemeStore(s => s.searchParams);
  const setSearchParams = useSalesPriceSchemeStore(s => s.setSearchParams);
  const openSearchArea = useSalesPriceSchemeStore(s => s.openSearchArea);

  const [divisions, teams, endCustomers, appliedCells] = useTabComboQueries({
    filters: [
      SEARCH_COMBO.division,
      SEARCH_COMBO.team,
      SEARCH_COMBO.endCustomer,
      SEARCH_COMBO.appliedCell,
    ],
  });

  // 82 전용 화면 — 권한 사업부 목록 중 82 만 보인다. 권한이 없으면 목록이 비어 Div 가 빈 값으로 남는다.
  const divisionOptions = buildComboOptions(divisions).filter(o => o.value === SCREEN_DIVISION);
  const division = searchParams.divisionId;
  const teamOptions = buildComboOptions(teams, { division });
  const endCustomerOptions = buildComboOptions(endCustomers, {
    division,
    narrow: { column: 'DEPT_ID', codes: searchParams.deptIds },
  });
  // Applied Cell — Reporting Master 에 저장된 값의 고유 목록(설계서 [개요] O16).
  const appliedCellOptions = buildComboOptions(appliedCells, { division });

  const multiField = (
    labelCode: string,
    labelEn: string,
    value: string[],
    options: { label: string; value: string }[],
    onPick: (codes: string[]) => void
  ) => (
    <Grid size={3}>
      <FormItem
        className={commonStyles.formItem}
        label={t(labelCode, labelEn)}
        labelAlign='right'
        render={() => (
          <CustomDropdown
            multiple
            allOption
            useClearIcon
            limitTags={1}
            sortBy='label'
            value={value.join(',')}
            options={options}
            onChange={(_, picked) =>
              onPick(
                String(picked ?? '')
                  .split(',')
                  .filter(Boolean)
              )
            }
          />
        )}
      />
    </Grid>
  );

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
                  value={division}
                  options={divisionOptions}
                  onChange={(_, picked) =>
                    setSearchParams({
                      divisionId: String(picked ?? ''),
                      versionNo: '',
                      deptIds: [],
                      endCustomers: [],
                      aplCels: [],
                    })
                  }
                />
              )}
            />
          </Grid>
          {/* Version — 돋보기로 버전 선택 창을 연다(설계서 [개요] D11). 직접 입력은 받지 않는다. */}
          <VersionField
            gridSize={3}
            value={searchParams.versionNo}
            emptyText=''
            onOpenPopup={onOpenVersion}
          />
          {/* Team 을 바꾸면 End Customer 후보가 바뀌므로 고른 End Customer 를 비운다. */}
          {multiField('LBL00044', '_Team', searchParams.deptIds, teamOptions, deptIds =>
            setSearchParams({ deptIds, endCustomers: [] })
          )}
          {multiField(
            'LBL00080',
            '_End Customer',
            searchParams.endCustomers,
            endCustomerOptions,
            endCustomers => setSearchParams({ endCustomers })
          )}
          <ProjectField
            gridSize={3}
            value={searchParams.projectCodes}
            onChange={projectCodes => setSearchParams({ projectCodes })}
            division={division}
            deptIds={searchParams.deptIds}
            endCustomers={searchParams.endCustomers}
            projectCodes={searchParams.projectCodes}
            multiCheckbox
          />
          {/* Model/Nickname — 입력창 한 값, Model 코드 부분 일치(설계서 [개요] D15 · O15). 검색 창은 없다. */}
          <Grid size={3}>
            <FormItem
              className={commonStyles.formItem}
              label={t('LBL00618', '_Model/Nickname')}
              labelAlign='right'
              render={() => (
                <InputField
                  fullWidth
                  value={searchParams.itemId}
                  onChange={event => setSearchParams({ itemId: event.target.value })}
                />
              )}
            />
          </Grid>
          {multiField(
            'LBL01340',
            '_Applied Cell',
            searchParams.aplCels,
            appliedCellOptions,
            aplCels => setSearchParams({ aplCels })
          )}
        </>
      }
    />
  );
};
