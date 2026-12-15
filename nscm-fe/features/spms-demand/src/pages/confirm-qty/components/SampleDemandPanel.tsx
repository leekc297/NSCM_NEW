import type { FlexGrid as FlexGridType, FormatItemEventArgs } from '@mescius/wijmo.grid';
import { AllowMerging, CellType, HeadersVisibility } from '@mescius/wijmo.grid';
import { type Ref, useCallback, useEffect, useMemo, useState } from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import { CustomMergeManager } from '@foundation/utils';

import { SampleBuildHeader } from '../../../components/sample-build-header';
import { SampleLeftPanel } from '../../../components/sample-left-panel';
import { toText } from '../../../lib/call-proc';
import { DataGrid, keepMergeColumnsByMeta, refreshLayoutOnHostResize } from '../../../lib/grid';
import { DEMAND_CONFIRM_BINDING, DEMAND_MERGE_BINDINGS, LBL } from '../confirm-qty.constants';
import type { BuildRow, DemandRow } from '../confirm-qty.types';

import styles from './SampleDemandPanel.module.scss';

// ⭐ SDM2040 좌측 패널 — 설계서 [GRID LEFT] 시트 (SDM2030 좌측 패널에서 DOE 영역·생산코드 클릭 트리거를 뺀 조회 전용).
//   상단 = 공용 SampleBuildHeader (D-PJT 코드 / 빌드 차수 / 셀 타입·공법 / 특이사항 — build 시트 단건)
//   중단 = [1. 샘플 요청 리스트] 그리드 (admin 메타 주도. 구분/공정 세로 병합, 확인 = 조회 전용 체크)
//   하단 = 진척률 도넛 (demand 시트 'rate' 커서)
//   우측 [2.] 는 빌드 단위 조회라 이 그리드의 행 클릭은 아무 조회도 일으키지 않는다.

// 진행률 도넛 기하 (viewBox 40)
const DONUT_R = 16;
const DONUT_CIRC = 2 * Math.PI * DONUT_R;

const MERGE_BINDINGS = new Set<string>(DEMAND_MERGE_BINDINGS);

interface Props {
  build?: BuildRow;
  rows: DemandRow[];
  gridRef: Ref<FlexGridType<DemandRow>>;
  staticColumns?: RawFlexGridColumnConfig[];
  /** Spec 점검 진척률 0~100 */
  rate: number;
  picUserName?: string;
  picTitle?: string;
  onOpenPicUserPopup: () => void;
  canConfirm: boolean;
}

export const SampleDemandPanel = ({
  build,
  rows,
  gridRef,
  staticColumns,
  rate,
  picUserName,
  picTitle,
  onOpenPicUserPopup,
  canConfirm,
}: Props) => {
  const { t } = useTranslation();

  // ⭐ 정적 컬럼 — admin 메타 100% 주도 (visible/display 2 boolean 만. FALLBACK 금지)
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );

  // ⭐ initialized 를 state 로 받아 등록 effect 를 그 뒤에 태운다 (gridRef.current 직접 참조는 조용히 bail 한다)
  const [gridControl, setGridControl] = useState<FlexGridType<DemandRow> | null>(null);
  const handleGridInitialized = useCallback((grid: FlexGridType) => {
    setGridControl(grid as FlexGridType<DemandRow>);
  }, []);

  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;
    return refreshLayoutOnHostResize(g as FlexGridType);
  }, [gridControl]);

  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected || !g.columnHeaders?.rows) return;

    if (g.alternatingRowStep !== 0) g.alternatingRowStep = 0; // 병합 그리드 — zebra 충돌 방지
    const detachMerge = keepMergeColumnsByMeta(g as FlexGridType, binding =>
      MERGE_BINDINGS.has(binding)
    );
    if (!(g.mergeManager instanceof CustomMergeManager)) {
      g.mergeManager = new CustomMergeManager(g as never);
    }

    const formatHandler = (_s: FlexGridType<DemandRow>, e: FormatItemEventArgs) => {
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const row = g.rows[e.row]?.dataItem as DemandRow | undefined;
      if (!row) return;
      // 확인 = 조회 전용 체크 (SPEC_CNF_FLAG 'Y'/'N')
      if (binding === DEMAND_CONFIRM_BINDING && !(g.editRange?.contains(e.row, e.col) ?? false)) {
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = styles.checkbox;
        checkbox.checked = toText(row[DEMAND_CONFIRM_BINDING]).trim().toUpperCase() === 'Y';
        checkbox.disabled = true;
        checkbox.tabIndex = -1;
        e.cell.classList.add(styles.checkboxCell); // flex 중앙 — 기본 셀은 baseline 이라 체크박스가 아래로 처진다
        e.cell.replaceChildren(checkbox);
      }
    };
    g.formatItem.addHandler(formatHandler);

    // 편집 없는 조회 전용 그리드 — 편집 진입 자체를 막는다
    const cancelEdit = (_s: FlexGridType<DemandRow>, e: { cancel: boolean }) => {
      e.cancel = true;
    };
    g.beginningEdit.addHandler(cancelEdit);
    g.pastingCell.addHandler(cancelEdit as never);

    const cornerHandler = (_s: FlexGridType<DemandRow>, e: FormatItemEventArgs) => {
      if (e.panel.cellType !== CellType.TopLeft) return;
      e.cell.style.textAlign = 'center';
    };
    g.formatItem.addHandler(cornerHandler);

    g.invalidate(true);

    return () => {
      try {
        detachMerge();
        g.formatItem?.removeHandler(formatHandler);
        g.formatItem?.removeHandler(cornerHandler);
        g.beginningEdit?.removeHandler(cancelEdit);
        g.pastingCell?.removeHandler(cancelEdit as never);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, visibleColumns]);
  const numRows: number = 1;
  //const clampedRate = Math.max(0, Math.min(100, Number.isFinite(rate) ? rate : 0));
  const qtyCnfFlag = build?.QTY_CNF_FLAG;
  let clampedRate = 0;
  if (qtyCnfFlag === 'Y') {
    clampedRate = 100;
  } else {
    clampedRate = 0;
  }
  // 컨테이너(세로 골격 + 폭 = SDM2010/SDM2020/SDM2030 좌측과 동일) = 공용 SampleLeftPanel
  return (
    <SampleLeftPanel>
      <div className={styles.title}>{`1. ${t(LBL.DEMAND_TITLE, '_샘플 요청 리스트')}`}</div>
      <SampleBuildHeader
        build={build}
        onOpenPicUserPopup={onOpenPicUserPopup}
        picUserName={picUserName}
        picTitle={picTitle}
        className={styles.buildHeader}
        authReadOnly={!canConfirm}
        numRows={numRows}
      />
      <div className={styles.grid}>
        {/* ⭐ 컬럼 메타가 온 뒤에 그리드를 만든다 — 0 컬럼으로 먼저 만들면 메타 도착 시 key 가 바뀌며
            폐기되는데, 그때 예약된 wijmo refresh 가 널 참조로 터져 공용 refresh 큐를 끊는다 (SDM2020 실측) */}
        {visibleColumns.length > 0 && (
          <DataGrid
            key={visibleColumns.map(c => c.colNm).join(',')}
            gridRef={gridRef as never}
            initialized={handleGridInitialized}
            staticColumns={visibleColumns}
            itemsSource={rows as unknown as WijmoRowItem[]}
            autoGenerateColumns={false}
            allowSorting={false}
            allowMerging={AllowMerging.All}
            headersVisibility={HeadersVisibility.Column}
          />
        )}
      </div>
      <div className={styles.progress}>
        {/* Spec 점검 진척률 (설계서 샘플요청리스트 1.2 — 목업 도넛 67%) */}
        <svg viewBox='0 0 40 40' className={styles.donut} aria-hidden>
          <circle className={styles.donutTrack} cx='20' cy='20' r={DONUT_R} />
          <circle
            className={styles.donutValue}
            cx='20'
            cy='20'
            r={DONUT_R}
            strokeDasharray={`${(DONUT_CIRC * clampedRate) / 100} ${DONUT_CIRC}`}
          />
        </svg>
        <span className={styles.progressText}>{`${Math.round(clampedRate)}%`}</span>
      </div>
    </SampleLeftPanel>
  );
};
