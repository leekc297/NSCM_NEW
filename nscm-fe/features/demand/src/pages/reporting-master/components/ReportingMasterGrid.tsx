import { AllowMerging, type FlexGrid } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import type { MutableRefObject } from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import type { EditTracker } from '@foundation/utils';
import { DataGrid } from '@shared/components';

import { MENU_ID, SHEETS, TITLESET_COLUMN_TYPE } from '../reporting-master.constants';
import type { ReportingMasterRow } from '../reporting-master.types';

interface Props {
  gridRef: MutableRefObject<FlexGrid<ReportingMasterRow> | null>;
  gridFilterRef: MutableRefObject<FlexGridFilter | undefined>;
  editTrackerRef: MutableRefObject<EditTracker<ReportingMasterRow> | undefined>;
  data: ReportingMasterRow[];
  staticColumns: RawFlexGridColumnConfig[];
  divisionId: string;
}

// grid-1 (설계서 [개요] 컬럼 19칸). 편집 범위는 컬럼 메타 INPUT_TP_CD 가 정한다 — Applied Cell 만 O, 나머지 S.
//   셀 콤보 · 팝업 · 행 추가 · 삭제가 없어 화면 전용 이벤트 핸들러를 두지 않는다.
//   main / SAVE 권한이 없으면 공용 DataGrid 가 그리드를 잠근다(saveAuth).
export const ReportingMasterGrid = ({
  gridRef,
  gridFilterRef,
  editTrackerRef,
  data,
  staticColumns,
  divisionId,
}: Props) => (
  <DataGrid<ReportingMasterRow>
    gridRef={gridRef as never}
    gridFilterRef={gridFilterRef}
    editTrackerRef={editTrackerRef}
    itemsSource={data}
    staticColumns={staticColumns}
    autoGenerateColumns={false}
    sheetName={SHEETS.MAIN}
    saveAuth={{ sheetName: SHEETS.MAIN }}
    // 데이터 칸 세로 병합 — 기본값(ColumnHeaders)은 헤더만 병합한다. 공용 CustomMergeManager 가
    //   왼쪽 칸 값을 누적한 키로 병합하므로 Project · Team · End Customer 처럼 같은 값이 이어지는 칸만 합쳐진다.
    //   행 키 5칸이 모두 왼쪽에 있어 Model 부터 오른쪽 칸(Applied Cell 포함)은 행마다 따로 보인다.
    allowMerging={AllowMerging.All}
    // 헤더 경계 드래그 폭 자동 개인화 저장 — 키는 Column Setup 저장값과 같다.
    columnWidthAutoSave={{
      menuId: MENU_ID,
      columnType: TITLESET_COLUMN_TYPE,
      divisionId,
    }}
  />
);
