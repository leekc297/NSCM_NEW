import type { FlexGrid } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { buildComboOptions, PeriodField } from 'features/master/src/components';
import { useEffect, useMemo, useRef, useState } from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import commonStyles from '@foundation/styles/common-styles.module.scss';
import { GridAction, type EditTracker } from '@foundation/utils';
import { CustomDialog, CustomDropdown, ResultArea, SearchArea } from '@shared/components';
import { useTabComboQueries, useTabProcQuery } from '@shared/hooks';
import { Button, FormItem, ProgressIndicator } from '@shared/lges';
import { FileExceldownloadIcon } from '@shared/lges-icons';
import { Grid } from '@shared/mui';
import { useMessageStore } from '@shared/stores';

import {
  LBL,
  LOOKUP,
  LOOKUP_COMBO,
  MENU_ID,
  MODAL_BIZ_PLAN,
  MSG,
  SHEETS,
} from '../../exchange-rate-report.constants';
import type { BizPlanResultRow, RateRow } from '../../exchange-rate-report.types';
import { useBizPlanSave } from '../../hooks/useBizPlanSave';
import {
  buildPeriodColumns,
  defaultBizPlanPeriod,
  showAlert,
  toBizPlanTable,
  toFixedColumns,
} from '../../utils/exchange-rate-report.util';
import { RateGrid } from '../RateGrid';

import styles from './BizPlanExchangeRateModal.module.scss';

interface Props {
  open: boolean;
  // 닫기 — saved = 이번에 연 뒤 저장한 적이 있는가(호출부가 화면을 다시 조회한다)
  modalClose: (saved: boolean) => void;
  divisionId: string;
  // bizPlan 시트 컬럼 메타 (CURRENCY · YYYYMM · EXCHANGE_PRICE)
  columnMeta: RawFlexGridColumnConfig[];
  // bizPlan / SAVE 권한 · Div 82 — 없으면 조회 전용, Save 를 그리지 않는다(설계서 [권한] L8)
  canSave: boolean;
  // bizPlan / EXCEL 권한
  canExcel: boolean;
}

// Biz Plan Exchange Rate (설계서 [개요] 팝업 목록 2 · popup-2) — 사업계획 환율 월별 조회 · 입력.
//   조건 = Exchange Rate Type(Biz Plan 고정 · 비활성, 서버로 보내지 않음) · Period(월, 기본 올해 1 ~ 12월, 화면 Period 와 따로).
//   열면 기본 조건으로 바로 조회한다. 통화 행 x 월 칸만 있고 분기 · 연 평균 칸은 없다.
//   저장에 성공하면 팝업은 열린 채 같은 조건으로 다시 조회하고, 닫을 때 저장한 적이 있으면 화면을 다시 조회한다.
//   저장하지 않고 닫으면 고친 값은 남지 않는다(설계서 popup-2 B3).
export const BizPlanExchangeRateModal = ({
  open,
  modalClose,
  divisionId,
  columnMeta,
  canSave,
  canExcel,
}: Props) => {
  const { t } = useTranslation();
  const gridRef = useRef<FlexGrid<RateRow> | null | undefined>(undefined);
  const gridFilterRef = useRef<FlexGridFilter | undefined>(undefined);
  const editTrackerRef = useRef<EditTracker<RateRow> | undefined>(undefined);
  const savedRef = useRef(false);

  // 팝업 조건 — 팝업 안에서만 쓰는 값이라 화면 store 가 아니라 팝업 상태로 둔다(STR-10 예외: modal).
  const [period, setPeriod] = useState(defaultBizPlanPeriod);
  const [applied, setApplied] = useState<{ fromYyyymm: string; toYyyymm: string } | null>(null);

  // 열 때마다 기본 조건으로 바로 조회한다.
  useEffect(() => {
    if (!open) return;
    const initial = defaultBizPlanPeriod();
    savedRef.current = false;
    editTrackerRef.current?.clearChanges();
    setPeriod(initial);
    setApplied({ fromYyyymm: initial.from, toYyyymm: initial.to });
  }, [open]);

  const filters = useMemo(
    () => (applied ? { divisionId, ...applied } : undefined),
    [applied, divisionId]
  );
  const { data, isLoading, isFetching, refetch } = useTabProcQuery<MENU_ID, SHEETS.BIZ_PLAN>({
    menuId: MENU_ID,
    sheetName: SHEETS.BIZ_PLAN,
    tabId: MODAL_BIZ_PLAN,
    filters,
    enabled: open && !!filters && !!divisionId,
  });
  const table = useMemo(
    () => toBizPlanTable(data?.o_rc1 as unknown as BizPlanResultRow[] | undefined),
    [data]
  );
  const fixedColumns = useMemo(() => toFixedColumns(columnMeta), [columnMeta]);
  const periodColumns = useMemo(
    () => buildPeriodColumns(table.slots, columnMeta),
    [table.slots, columnMeta]
  );

  // Exchange Rate Type — Biz Plan 한 값 고정(룩업 DMF0088_BIZ_PLN_TYPE, 설계서 [사업부별 분기] G6).
  const [typeRows] = useTabComboQueries({
    filters: [{ comboId: LOOKUP_COMBO, lookupType: LOOKUP.BIZ_PLN_TYPE }],
    enabled: open,
  });
  const typeOptions = buildComboOptions(typeRows);

  const { handleSave, saving } = useBizPlanSave({
    gridRef,
    editTrackerRef,
    divisionId,
    onSaved: () => {
      savedRef.current = true;
      void refetch();
    },
  });

  // 조회 — 기간 검사(MSG00665 · MSG00108) 뒤, 고치던 값이 있으면 버릴지 묻는다(MSG00704).
  const handleSearch = async () => {
    if (!period.from || !period.to) {
      showAlert(t(MSG.REQUIRE_PERIOD, '_조회 기간을 입력하세요.'));
      return;
    }
    if (period.from > period.to) {
      showAlert(t(MSG.PERIOD_INVERTED, '_조회 기간이 잘못되었습니다 (시작일 > 종료일).'));
      return;
    }
    if (editTrackerRef.current?.hasChanges()) {
      const confirmed = await useMessageStore.getState().setAlert({
        type: 'confirm',
        content: t(MSG.PENDING_CHANGES, '_수정 중인 데이터가 있습니다. 조회 하시겠습니까?'),
      });
      if (!confirmed) return;
    }
    editTrackerRef.current?.clearChanges();
    const next = { fromYyyymm: period.from, toYyyymm: period.to };
    if (applied && applied.fromYyyymm === next.fromYyyymm && applied.toYyyymm === next.toYyyymm) {
      void refetch();
    } else {
      setApplied(next);
    }
  };

  const handleExcel = () => {
    const g = gridRef.current;
    if (g) void GridAction.excelDownload(g as never, t(LBL.BIZ_PLAN, 'Biz Plan Exchange Rate'));
  };

  const handleClose = () => {
    editTrackerRef.current?.clearChanges();
    modalClose(savedRef.current);
  };

  return (
    <CustomDialog
      size={1200}
      type='modal'
      position='basic'
      open={open}
      handleClose={handleClose}
      disableButtonCancel
      disableEnforceFocus
      customHeaderTitle={
        <div className='headerContainer'>
          <div className='headerDot' />
          <h2 className='headerTitle'>{t(LBL.BIZ_PLAN, '_Biz Plan Exchange Rate')}</h2>
        </div>
      }
      customContentArea={
        <div className={styles.dialogContentWrapper}>
          <SearchArea
            searchButtonLabel={t(LBL.SEARCH, '_Search')}
            onSearch={() => void handleSearch()}
            conditions={
              <>
                <Grid size={4}>
                  <FormItem
                    className={commonStyles.formItem}
                    label={t(LBL.EXRT_TYPE, '_Exchange Rate Type')}
                    labelAlign='right'
                    required
                    render={() => (
                      <CustomDropdown
                        disabled
                        value={typeOptions[0]?.value ?? ''}
                        options={typeOptions}
                      />
                    )}
                  />
                </Grid>
                <PeriodField
                  gridSize={8}
                  mode='month'
                  label={t(LBL.PERIOD, '_Period')}
                  start={period.from}
                  end={period.to}
                  onChange={(from, to) => setPeriod({ from, to })}
                />
              </>
            }
          />
          <div className={styles.gridWrapper}>
            <ProgressIndicator
              shape='circular'
              apprearance='infinite'
              open={isLoading || isFetching}
              placement='parent'
            />
            <ResultArea
              title=''
              count={table.rows.length}
              gridRef={gridRef as never}
              gridFilterRef={gridFilterRef}
            >
              <RateGrid
                gridRef={gridRef}
                gridFilterRef={gridFilterRef}
                editTrackerRef={editTrackerRef}
                data={table.rows}
                staticColumns={fixedColumns}
                periodColumns={periodColumns}
                slots={table.slots}
                actualKeys={table.actualKeys}
                isReadOnly={!canSave}
              />
            </ResultArea>
          </div>
          <ProgressIndicator shape='circular' placement='parent' open={saving} />
          {/* 버튼 순서 Excel · Save · Close, 그리드 아래 오른쪽(설계서 popup-2 L48). */}
          <div className={styles.buttonWrapper}>
            {canExcel && (
              <Button
                appearance='outlined'
                priority='normal'
                size='medium'
                title={t(LBL.EXCEL, 'Excel')}
                iconComponent={<FileExceldownloadIcon />}
                onClick={handleExcel}
              />
            )}
            {canSave && (
              <Button
                appearance='contained'
                priority='primary'
                size='medium'
                buttonLabel={t(LBL.SAVE, '_Save')}
                disabled={saving}
                onClick={() => void handleSave()}
              />
            )}
            <Button
              appearance='outlined'
              priority='normal'
              size='medium'
              buttonLabel={t(LBL.CLOSE, '_Close')}
              onClick={handleClose}
            />
          </div>
        </div>
      }
    />
  );
};
