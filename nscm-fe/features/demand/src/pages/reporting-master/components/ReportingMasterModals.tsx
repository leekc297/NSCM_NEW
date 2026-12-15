import type { RawFlexGridColumnConfig } from '@foundation/models';
import { type ColumnLayoutRow, ColumnLayoutModal, saveTitleSet } from '@shared/components';

import { MENU_ID, MSG, SHEETS, TITLESET_COLUMN_TYPE } from '../reporting-master.constants';
import { showAlert } from '../utils/reporting-master.util';

interface Props {
  open: boolean;
  close: () => void;
  divisionId: string;
  staticColumns: RawFlexGridColumnConfig[];
  originalStaticColumns: RawFlexGridColumnConfig[];
  onSaved: () => void;
}

// ColumnLayoutModal 행 — 표시 여부는 그리드와 같은 visible 기준.
const toLayoutRows = (cols: RawFlexGridColumnConfig[]): ColumnLayoutRow[] =>
  cols.map((c, i) => {
    const label = c.colLblNm ?? c.colNm;
    return {
      COLUMN_NAME: c.colNm,
      COLUMN_LABEL_NAME: label,
      USER_FLAG: c.visible === false ? 'N' : 'Y',
      SORT_ORDER_NO: i + 1,
      COL_WIDTH: c.colWth ?? 100,
      CELL_COLOR: c.cellColor ?? '',
      TEXT_COLOR: c.textColor ?? '',
      isKey: label.trim().endsWith('*'),
    };
  });

// Column Setup (공용 칸 설정 창, 설계서 [개요] 팝업 목록 3). 전용 팝업은 없다.
//   저장은 OK 때만 하고(COL-13), 저장 뒤 그리드를 비워 다시 조회하게 한다(UI-08 — 호출부 onSaved).
export const ReportingMasterModals = ({
  open,
  close,
  divisionId,
  staticColumns,
  originalStaticColumns,
  onSaved,
}: Props) => {
  const { t } = useTranslation();
  return (
    <ColumnLayoutModal
      open={open}
      modalClose={close}
      menuId={MENU_ID}
      sheetName={SHEETS.MAIN}
      columnType={TITLESET_COLUMN_TYPE}
      divisionId={divisionId}
      initialSettings={toLayoutRows(staticColumns)}
      defaultSettings={toLayoutRows(originalStaticColumns)}
      onSave={settings => {
        const visible = settings.filter(s => s.USER_FLAG === 'Y');
        void saveTitleSet({
          menuId: MENU_ID,
          sheetName: SHEETS.MAIN,
          columnType: TITLESET_COLUMN_TYPE,
          rows: visible.map((s, i) => ({
            name: s.COLUMN_NAME,
            sortOrderNo: i + 1,
            colWidth: s.COL_WIDTH,
            cellColor: s.CELL_COLOR,
            textColor: s.TEXT_COLOR,
          })),
        }).then(ok => {
          if (!ok) {
            showAlert(t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'));
            return;
          }
          onSaved();
        });
      }}
    />
  );
};
