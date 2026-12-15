import type { FlexGrid as FlexGridType, FormatItemEventArgs } from '@mescius/wijmo.grid';
import { AllowMerging, CellType, HeadersVisibility } from '@mescius/wijmo.grid';
import { type Ref, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import { CustomMergeManager } from '@foundation/utils';
import { FunctionSearchIcon } from '@shared/lges-icons';

import { SampleBuildHeader } from '../../../components/sample-build-header';
import { SampleLeftPanel } from '../../../components/sample-left-panel';
import { toText } from '../../../lib/call-proc';
import { DataGrid, keepMergeColumnsByMeta, refreshLayoutOnHostResize } from '../../../lib/grid';
import {
  DEMAND_CONFIRM_BINDING,
  DEMAND_ITEM_BINDING,
  DEMAND_MERGE_BINDINGS,
  DEMAND_MGMT_NO_BINDING,
  DOE_FLAG_ON,
  LBL,
} from '../confirm-spec.constants';
import type { BuildRow, DemandRow } from '../confirm-spec.types';

import styles from './SampleDemandPanel.module.scss';

// ⭐ SDM2030 좌측 패널 — 설계서 [GRID LEFT] 시트.
//   상단 = 공용 SampleBuildHeader (D-PJT 코드 / 빌드 차수 / 셀 타입·공법 / 특이사항 — demand 시트 'data' 커서 단건)
//   중단 = [1. 샘플 요청 리스트] 그리드 (admin 메타 주도. 구분/공정 세로 병합, 확인 = 조회 전용 체크)
//     · 생산코드(ITEM_ID) 셀 클릭 = 우측 [3.] 조회 트리거 (설계서 샘플요청리스트 1.1) — 다른 컬럼 클릭은 무시
//       (+ 관리 No.(DPJT_MGMT_NO_DISP) 셀도 같은 링크 — 2026-09-16 사용자 요청)
//   하단 = [2. DOE 상세] 등록여부 + 검색 아이콘(클릭 시 DOE 상세 팝업 — 설계서 DOE 상세 1.1)
//   진척률 도넛 = demand 시트 'rate' 커서 (설계서 샘플요청리스트 1.2)

// 진행률 도넛 기하 (viewBox 40)
const DONUT_R = 16;
const DONUT_CIRC = 2 * Math.PI * DONUT_R;

const MERGE_BINDINGS = new Set<string>(DEMAND_MERGE_BINDINGS);
// 우측 [3.] 조회 트리거 컬럼 — 생산코드 + 관리 No. (밑줄 링크 표시 + 클릭 판정을 같은 집합으로 본다)
const LINK_BINDINGS = new Set<string>([DEMAND_ITEM_BINDING, DEMAND_MGMT_NO_BINDING]);

interface Props {
  build?: BuildRow;
  rows: DemandRow[];
  gridRef: Ref<FlexGridType<DemandRow>>;
  staticColumns?: RawFlexGridColumnConfig[];
  /** Spec 점검 진척률 0~100 */
  rate: number;
  /** DOE 등록여부 커서 값 ('Y'/'N') */
  doeFlag: string;
  /** 생산코드 / 관리 No. 셀 클릭 — 우측 [3.] 조회 */
  onSelectDemand: (row: DemandRow | undefined) => void;
  /** DOE 상세 팝업 열기 */
  onOpenDoe: () => void;
  /** 현재 선택된 관리 No. — 재조회로 행이 다시 바인딩돼도 강조를 유지한다 */
  selectedMgmtNo?: string;
  picUserName?: string;
  picTitle?: string;
  onOpenPicUserPopup: () => void;
  canSave: boolean;
}

export const SampleDemandPanel = ({
  build,
  rows,
  gridRef,
  staticColumns,
  rate,
  doeFlag,
  onSelectDemand,
  onOpenDoe,
  selectedMgmtNo,
  picUserName,
  picTitle,
  onOpenPicUserPopup,
  canSave,
}: Props) => {
  const { t } = useTranslation();

  // ⭐ 정적 컬럼 — admin 메타 100% 주도 (visible/display 2 boolean 만. FALLBACK 금지)
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );

  const selectedRef = useRef(selectedMgmtNo);
  selectedRef.current = selectedMgmtNo;
  const onSelectRef = useRef(onSelectDemand);
  onSelectRef.current = onSelectDemand;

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
      // 선택된 관리 No. 행 강조 (우측 [3.] 이 보고 있는 행)
      const isSelected = !!selectedRef.current && toText(row.DPJT_MGMT_NO) === selectedRef.current;
      e.cell.classList.toggle(styles.selectedRow, isSelected);
      // 생산코드 · 관리 No. = 조회 트리거 — 링크처럼 보이게 한다 (목업 밑줄)
      if (LINK_BINDINGS.has(binding)) e.cell.classList.add(styles.linkCell);
      // 확인 = 조회 전용 체크 (SPEC_CNF_FLAG 'Y'/'N')
      /*
      if (binding === DEMAND_CONFIRM_BINDING && !(g.editRange?.contains(e.row, e.col) ?? false)) {
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = styles.checkbox;
        checkbox.checked = toText(row[DEMAND_CONFIRM_BINDING]).trim().toUpperCase() === 'Y';
        checkbox.disabled = true;
        checkbox.tabIndex = -1;
        e.cell.classList.add(styles.checkboxCell); // flex 중앙 — 기본 셀은 baseline 이라 체크박스가 아래로 처진다
        e.cell.re
        placeChildren(checkbox);
      }
        */
      if (binding === DEMAND_CONFIRM_BINDING) {
        if (row[DEMAND_CONFIRM_BINDING] === 'Y') {
          e.cell.textContent = '확정';
        } else {
          e.cell.textContent = '미확정';
        }
      }
    };
    g.formatItem.addHandler(formatHandler);

    // 편집 없는 조회 전용 그리드 — 편집 진입 자체를 막는다
    const cancelEdit = (_s: FlexGridType<DemandRow>, e: { cancel: boolean }) => {
      e.cancel = true;
    };
    g.beginningEdit.addHandler(cancelEdit);
    g.pastingCell.addHandler(cancelEdit as never);

    // ⭐ 생산코드 · 관리 No. 셀 클릭만 우측 조회 트리거 (설계서 1.1 + 2026-09-16). 다른 컬럼 클릭은 행 선택만.
    const clickHandler = (ev: MouseEvent) => {
      const hit = g.hitTest(ev);
      if (!hit || hit.panel !== g.cells || hit.row < 0 || hit.col < 0) return;
      if (!LINK_BINDINGS.has(g.columns[hit.col]?.binding ?? '')) return;
      onSelectRef.current(g.rows[hit.row]?.dataItem as DemandRow | undefined);
    };
    g.hostElement.addEventListener('click', clickHandler);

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
        g.hostElement?.removeEventListener('click', clickHandler);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, visibleColumns]);

  // ⭐ 우측 '<' '>' 이동처럼 코드로 선택이 바뀌면 그리드를 다시 그려 강조 행을 옮기고 그 행을 보이게 한다
  //   (셀 클릭 선택은 wijmo 가 스스로 다시 그리므로 이 effect 없이도 맞는다)
  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;
    for (let i = 0; i < g.rows.length; i++) {
      const row = g.rows[i]?.dataItem as DemandRow | undefined;
      if (toText(row?.DPJT_MGMT_NO).trim() === selectedMgmtNo) {
        g.scrollIntoView(i, -1);
        break;
      }
    }
    g.invalidate(false);
  }, [gridControl, selectedMgmtNo]);

  const clampedRate = Math.max(0, Math.min(100, Number.isFinite(rate) ? rate : 0));
  const doeRegistered = toText(doeFlag).trim().toUpperCase() === DOE_FLAG_ON;
  const numRows: number = 1;
  // 컨테이너(세로 골격 + 폭 = SDM2010/SDM2020 좌측과 동일) = 공용 SampleLeftPanel
  return (
    <SampleLeftPanel>
      <div className={styles.title}>{`1. ${t(LBL.DEMAND_TITLE, '_샘플 요청 리스트')}`}</div>
      <SampleBuildHeader
        build={build}
        onOpenPicUserPopup={onOpenPicUserPopup}
        picUserName={picUserName}
        picTitle={picTitle}
        className={styles.buildHeader}
        authReadOnly={!canSave}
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
        {/* Spec 점검 진척률 (설계서 샘플요청리스트 1.2) */}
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
      <div className={styles.doeSection}>
        <div className={styles.title}>{`2. ${t(LBL.DOE_TITLE, '_DOE 상세')}`}</div>
        <div className={styles.doeRow}>
          <div className={styles.doeLabel}>{t(LBL.DOE_REGISTERED, '_등록여부')}</div>
          <div className={styles.doeValue}>{doeRegistered ? 'Y' : 'N'}</div>
          <button type='button' className={styles.doeSearch} onClick={onOpenDoe}>
            <FunctionSearchIcon appearance='lined' iconSize={16} />
          </button>
        </div>
      </div>
    </SampleLeftPanel>
  );
};
