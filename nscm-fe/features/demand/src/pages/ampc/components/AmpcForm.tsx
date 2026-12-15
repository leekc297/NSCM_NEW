import {
  buildComboOptions,
  PeriodField,
  ProjectField,
  VersionField,
} from 'features/master/src/components';

import commonStyles from '@foundation/styles/common-styles.module.scss';
import { CustomDropdown, SearchArea } from '@shared/components';
import { useTabComboQueries } from '@shared/hooks';
import { FormItem } from '@shared/lges';
import { Grid } from '@shared/mui';

import { BUCKET, BUCKET_CODES, SCREEN_DIVISION, SEARCH_COMBO } from '../ampc.constants';
import { useAmpcStore } from '../useAmpcStore';

interface Props {
  onSearch: () => void;
  onOpenVersion: () => void;
}

// 조회조건 (설계서 [개요] 조회 조건 9칸 + Bucket, 요청 2026-12-14). 2단 8칸 = Div · Version · Period · Bucket /
//   Team · End Customer · Project · Applied Cell, 넘는 Item Type · Biz. Type 은 펼침 영역에 둔다(SRCH-02).
//   콤보는 화면 진입 때 한 번 전량을 받고 buildComboOptions 로 사업부 · Team 으로 좁힌다(설계서 [콤보 조회 SQL]).
export const AmpcForm = ({ onSearch, onOpenVersion }: Props) => {
  const { t } = useTranslation();
  const searchParams = useAmpcStore(s => s.searchParams);
  const setSearchParams = useAmpcStore(s => s.setSearchParams);
  const openSearchArea = useAmpcStore(s => s.openSearchArea);

  const [divisions, teams, endCustomers, appliedCells, itemTypes, bizTypes, buckets] =
    useTabComboQueries({
      filters: [
        SEARCH_COMBO.division,
        SEARCH_COMBO.team,
        SEARCH_COMBO.endCustomer,
        SEARCH_COMBO.appliedCell,
        SEARCH_COMBO.itemType,
        SEARCH_COMBO.bizType,
        SEARCH_COMBO.bucket,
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
  const appliedCellOptions = buildComboOptions(appliedCells, { division });
  // ItemType 콤보는 DIVISION_ID 칸이 없어 사업부로 좁히지 않는다(SRCH-05 — 응답에 없는 칸으로 축을 걸지 않는다).
  const itemTypeOptions = buildComboOptions(itemTypes);
  const bizTypeOptions = buildComboOptions(bizTypes, { division });
  // Bucket — 콤보 세 값(MONTHLY · QUARTERLY · YEARLY) 중 Monthly · Yearly 만(요청 2026-12-14). 사업부 칸이 없는 콤보다.
  const bucketOptions = buildComboOptions(buckets).filter(o => BUCKET_CODES.has(o.value));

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
                      bizTypes: [],
                    })
                  }
                />
              )}
            />
          </Grid>
          {/* Version — 돋보기로 SP_W 버전 선택 창을 연다(설계서 [개요] I11). 직접 입력은 받지 않는다. */}
          <VersionField
            gridSize={3}
            value={searchParams.versionNo}
            emptyText=''
            onOpenPopup={onOpenVersion}
          />
          <PeriodField
            gridSize={3}
            mode='month'
            start={searchParams.fromYyyymm}
            end={searchParams.toYyyymm}
            onChange={(fromYyyymm, toYyyymm) => setSearchParams({ fromYyyymm, toYyyymm })}
          />
          {/* Bucket — 한 값 필수. Yearly 는 Year Sum 칸만 보이고 조회 전용이다(Ampc.tsx). 조회해야 그리드에 반영된다. */}
          <Grid size={3}>
            <FormItem
              className={commonStyles.formItem}
              label={t('LBL00710', '_Bucket')}
              labelAlign='right'
              required
              render={() => (
                <CustomDropdown
                  value={searchParams.bucket ?? BUCKET.MONTHLY}
                  options={bucketOptions}
                  onChange={(_, picked) => {
                    const code = String(picked ?? '');
                    if (BUCKET_CODES.has(code)) setSearchParams({ bucket: code as BUCKET });
                  }}
                />
              )}
            />
          </Grid>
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
          {multiField(
            'LBL01340',
            '_Applied Cell',
            searchParams.aplCels,
            appliedCellOptions,
            aplCels => setSearchParams({ aplCels })
          )}
        </>
      }
      extraConditions={
        <>
          {multiField('LBL00068', '_Item Type', searchParams.itemTypes, itemTypeOptions, itemTypes =>
            setSearchParams({ itemTypes })
          )}
          {multiField('LBL00085', '_Biz. Type', searchParams.bizTypes, bizTypeOptions, bizTypes =>
            setSearchParams({ bizTypes })
          )}
        </>
      }
    />
  );
};
