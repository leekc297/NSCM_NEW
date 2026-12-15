import { CellType, type FlexGrid, HeadersVisibility, SelectionMode } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { useMemo, useRef } from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import { buildNoColumn, GridUtils, withRowNo } from '@foundation/utils';
import { CustomDialog, DataGrid, ResultArea } from '@shared/components';
import { useTabProcQuery } from '@shared/hooks';
import { Button, ProgressIndicator } from '@shared/lges';
import { ControlConfirmIcon } from '@shared/lges-icons';

import { MENU_ID, MODAL_VERSION, SHEETS, VERSION_POPUP_COLUMNS } from '../../exchange-rate-report.constants';
import type { VersionRow } from '../../exchange-rate-report.types';

import styles from './ExchangeRateVersionModal.module.scss';

interface Props {
  open: boolean;
  modalClose: () => void;
  divisionId: string;
  setSelectedValue: (versionNo: string) => void;
}

type VersionGridRow = VersionRow & WijmoRowItem;

// Version 선택 (설계서 [개요] 팝업 목록 1 · popup-1). version / SEARCH → PKG_DMF0088.P_DMF0088_GET_VERSION.
//   첫 행 Current(82 환율 원장), 그 아래 82 SP_W 환율 컷오프 버전(마감일 · 버전 최신순).
//   한 줄을 골라(두 번 클릭 또는 OK) 누른 쪽 그리드의 Version 에 넣는다(호출부 setSelectedValue).
//   조회 버튼 없이 열 때 한 번 조회한다(popup-1 J41).
export const ExchangeRateVersionModal = ({ open, modalClose, divisionId, setSelectedValue }: Props) => {
  const { t } = useTranslation();
  const gridRef = useRef<FlexGrid<VersionGridRow>>();
  const gridFilterRef = useRef<FlexGridFilter | undefined>();

  const filters = useMemo(() => ({ divisionId }), [divisionId]);
  const { data, isLoading, isFetching } = useTabProcQuery<MENU_ID, SHEETS.VERSION>({
    menuId: MENU_ID,
    sheetName: SHEETS.VERSION,
    tabId: MODAL_VERSION,
    filters,
    enabled: open && !!divisionId,
  });
  const rows = useMemo(
    () => withRowNo((data?.o_rc1 ?? []) as unknown as VersionGridRow[]),
    [data]
  );

  // 칸 메타가 등록된 시트가 아니라 화면 상수로 칸을 만든다(constants VERSION_POPUP_COLUMNS 주석).
  const columns = useMemo<RawFlexGridColumnConfig[]>(
    () => [
      buildNoColumn(t('LBL00674', '_No')),
      ...VERSION_POPUP_COLUMNS.map(c => {
        const label = c.labelCode ? t(c.labelCode, c.header) : c.header;
        return {
          colNm: c.key,
          colLblNm: label,
          sClsLblNm: label,
          lClsLblNm: label,
          colWth: c.width,
          horzAlgnCd: 'L' as const,
          display: true,
          visible: true,
        };
      }),
    ],
    [t]
  );

  const pick = (row: VersionGridRow | undefined) => {
    if (!row?.VERSION_NO) return;
    setSelectedValue(String(row.VERSION_NO));
    modalClose();
  };

  const handleDblClick = (ev: MouseEvent) => {
    const grid = gridRef.current;
    if (!grid) return;
    const ht = grid.hitTest(ev);
    if (ht.cellType !== CellType.Cell) return;
    pick(GridUtils.getRow(grid, ht.row) as VersionGridRow | undefined);
  };

  const handleOk = () => {
    const grid = gridRef.current;
    pick(grid?.selectedItems?.[0] as VersionGridRow | undefined);
  };

  return (
    <CustomDialog
      size={640}
      type='modaless'
      position='basic'
      open={open}
      handleClose={modalClose}
      disableEnforceFocus
      customHeaderTitle={
        <div className='headerContainer'>
          <div className='headerDot' />
          <h2 className='headerTitle'>{t('LBL00606', '_Version')}</h2>
        </div>
      }
      customContentArea={
        <div className={styles.dialogContentWrapper}>
          <div className={styles.gridWrapper}>
            <ProgressIndicator
              shape='circular'
              apprearance='infinite'
              open={isLoading || isFetching}
              placement='parent'
            />
            <ResultArea title='' count={rows.length} gridRef={gridRef} gridFilterRef={gridFilterRef}>
              <DataGrid<VersionGridRow>
                gridRef={gridRef}
                gridFilterRef={gridFilterRef}
                isReadOnly
                selectionMode={SelectionMode.Row}
                headersVisibility={HeadersVisibility.Column}
                staticColumns={columns}
                itemsSource={rows}
                dblClick={handleDblClick}
              />
            </ResultArea>
          </div>
          <div className={styles.buttonWrapper}>
            <Button
              appearance='outlined'
              priority='normal'
              size='medium'
              buttonLabel='Close'
              onClick={modalClose}
            />
            <Button
              appearance='contained'
              buttonLabel='OK'
              iconComponent={<ControlConfirmIcon size='small' />}
              iconPosition='leading'
              priority='primary'
              size='medium'
              onClick={handleOk}
            />
          </div>
        </div>
      }
    />
  );
};
