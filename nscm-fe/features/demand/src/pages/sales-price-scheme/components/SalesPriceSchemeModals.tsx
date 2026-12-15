import type { RawFlexGridColumnConfig } from '@foundation/models';
import { type ColumnLayoutRow, ColumnLayoutModal, saveTitleSet } from '@shared/components';

import { MENU_ID, MSG, SHEETS, TITLESET_COLUMN_TYPE } from '../sales-price-scheme.constants';
import { showAlert } from '../utils/sales-price-scheme.util';

import { ProjectInputModal, type ProjectInputField } from './modals/ProjectInputModal';
import { SalesPriceSchemeVersionModal } from './modals/SalesPriceSchemeVersionModal';

// 팝업마다 열림 상태를 따로 둔다(POP-10).
interface ModalSwitch {
  open: boolean;
  close: () => void;
}

interface Props {
  columnSetting: ModalSwitch;
  version: ModalSwitch;
  projectInput: ModalSwitch & {
    projectCode: string;
    projectName: string;
    fields: readonly ProjectInputField[];
    onApply: (values: Record<string, number | string>) => void;
  };
  divisionId: string;
  // 칸 설정 목록 — 양극재 관세 칸은 빠진 고정 칸(설계서 [개요] C78 ③ "Column Setting 목록에도 나오지 않음")
  staticColumns: RawFlexGridColumnConfig[];
  originalStaticColumns: RawFlexGridColumnConfig[];
  onColumnSettingSaved: () => void;
  onVersionSelected: (versionNo: string) => void;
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

// 화면 팝업 모음 (설계서 [개요] 팝업 목록) — Version 선택(전용), Project Input(전용), Column Setting(공용).
//   Project 검색(공용)은 조회조건 ProjectField 가 직접 연다.
export const SalesPriceSchemeModals = ({
  columnSetting,
  version,
  projectInput,
  divisionId,
  staticColumns,
  originalStaticColumns,
  onColumnSettingSaved,
  onVersionSelected,
}: Props) => {
  const { t } = useTranslation();
  return (
    <>
      {/* 저장은 OK 때만 하고(COL-13), 저장 뒤 그리드를 비워 다시 조회하게 한다(UI-08 — 호출부 onColumnSettingSaved). */}
      <ColumnLayoutModal
        open={columnSetting.open}
        modalClose={columnSetting.close}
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
            onColumnSettingSaved();
          });
        }}
      />
      <SalesPriceSchemeVersionModal
        open={version.open}
        modalClose={version.close}
        divisionId={divisionId}
        setSelectedValue={onVersionSelected}
      />
      <ProjectInputModal
        open={projectInput.open}
        modalClose={projectInput.close}
        projectCode={projectInput.projectCode}
        projectName={projectInput.projectName}
        fields={projectInput.fields}
        onApply={projectInput.onApply}
      />
    </>
  );
};
