import type { FlexGrid as FlexGridType, FormatItemEventArgs, GridPanel } from '@mescius/wijmo.grid';
import { AllowMerging, CellRange, CellType, HeadersVisibility } from '@mescius/wijmo.grid';
import {
  type MutableRefObject,
  type Ref,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import { CustomMergeManager, type EditTracker } from '@foundation/utils';
import { Button } from '@shared/lges';

import { SampleBuildHeader } from '../../../components/sample-build-header';
import { SampleLeftPanel } from '../../../components/sample-left-panel';
import { toText } from '../../../lib/call-proc';
import {
  DataGrid,
  keepMergeColumnsByMeta,
  keepServerComboOrder,
  refreshLayoutOnHostResize,
} from '../../../lib/grid';
import {
  LBL,
  MERGE_ATTR,
  PLANT_GROUP_BINDING,
  PLANT_ID_BINDING,
  PLANT_MTRL_BINDING,
  YIELD_CONFIRM_BINDING,
} from '../plan-yield.constants';
import type { BuildRow, PlantRow, SelectedOperationGroup } from '../plan-yield.types';
import {
  confirmedGroupKeys,
  groupRowRange,
  isPlantCellEditable,
  isPlantRowEditable,
  isRowGroupConfirmed,
  plantProgress,
} from '../utils/plan-yield.editLock';
import { isSameOperationGroup, toSelectedOperationGroup } from '../utils/plan-yield.payload';

import styles from './RequestPlantPanel.module.scss';

// ⭐ SDM2020 [1. 샘플 요청 법인] 패널 — 설계서 GRID LEFT 시트.
//   상단 = 빌드 헤더 4행(D-PJT 코드 / 빌드 차수 / 셀 타입·공법 / 특이사항 — PKG_SDM2010 build 단건, 조회 전용) =
//     공용 components/sample-build-header (2026-09-08 승격)
//   하단 = 공정별 요청법인 그리드 (admin 메타 100% 주도 — 구분(세로 병합, ATTRIBUTE1='MERGE') / 공정 /
//     소재(FPComboBox SpmsYieldMtrlType — 구분 병합, 양극·음극 행만 편집·구분 전 행 동기화, 2026-11-03) /
//     요청법인(FPComboBox PlantByDivisionCompany @divisionId=빌드 사업부) / 확인(FPCheckBox — 구분과 같은
//     범위로 세로 병합, 구분 단위 1개, 조회 전용 표시 — 화면에서 토글 불가)) + 진행률 도넛(확인 완료 구분 / 전체 구분).
//   No./상태(I·M·D) rowHeader 는 숨긴다 — 저장이 전 행 replace-set 이라 행별 상태 표시가 무의미 (목업에도 없음).
//   구분(공정 그룹) 셀 선택만 → 수율/Loss 그리드 조회 (페이지 onSelectRow). 다른 컬럼 선택은 트리거 아님.

const quoteCombo = (value?: string): string => `'${value && value.trim() !== '' ? value : 'ALL'}'`;

// 구분 단위 세로 병합 컬럼 — 구분(ATTRIBUTE1='MERGE') + 확인(FPCheckBox)
const isGroupMergeMeta = (meta: RawFlexGridColumnConfig | undefined): boolean =>
  !!meta &&
  (meta.attribute1 === MERGE_ATTR || (meta.cellCtrlObjTpCd as unknown as string) === 'FPCheckBox');

// ⭐ 구분 병합 매니저 — 공용 CustomMergeManager 는 좌측 전 컬럼 누적 키로 병합해 우측 확인 컬럼이
//   공정/요청법인 차이로 갈라진다. 구분 병합 컬럼은 PLANT_GROUP_BINDING 연속 범위(groupRowRange)로
//   병합하고(값이 같은 인접 구분도 넘지 않음), 나머지는 공용 동작 그대로 위임한다.
class PlantGroupMergeManager extends CustomMergeManager {
  constructor(
    grid: FlexGridType,
    private readonly isGroupColumn: (binding: string) => boolean
  ) {
    super(grid as never);
  }

  getMergedRange(panel: GridPanel, currentRow: number, currentCol: number): CellRange | null {
    const binding = panel.columns[currentCol]?.binding ?? '';
    if (panel.cellType === CellType.Cell && this.isGroupColumn(binding)) {
      const items: Record<string, unknown>[] = [];
      for (let i = 0; i < panel.rows.length; i++) {
        items.push((panel.rows[i]?.dataItem ?? {}) as Record<string, unknown>);
      }
      const [start, end] = groupRowRange(items, currentRow);
      return start === end ? null : new CellRange(start, currentCol, end, currentCol);
    }
    return super.getMergedRange(panel, currentRow, currentCol);
  }
}

// 진행률 도넛 기하 (viewBox 40) — 반지름·원주
const DONUT_R = 16;
const DONUT_CIRC = 2 * Math.PI * DONUT_R;

interface Props {
  build?: BuildRow;
  rows: PlantRow[];
  gridRef: Ref<FlexGridType<PlantRow>>;
  editTrackerRef?: MutableRefObject<EditTracker | undefined>;
  staticColumns?: RawFlexGridColumnConfig[];
  divisionId: string;
  /** 저장 버튼 표시 (선택 + 버튼 권한) */
  showSave: boolean;
  /** 저장·편집 가능 (showSave + 빌드 권한 ADMIN/WRITE). false = 버튼 disabled + 그리드 편집 잠금 */
  canSave: boolean;
  onSave: () => void;
  onSelectRow: (row: PlantRow | undefined) => void;
  /** 현재 선택 중인 구분(페이지 store) — 재조회로 행이 다시 바인딩돼도 선택을 이 구분에 붙잡아 둔다 */
  selectedGroup?: SelectedOperationGroup | null;
  picUserName?: string;
  picTitle?: string;
  onOpenPicUserPopup: () => void;
}

export const RequestPlantPanel = ({
  build,
  rows,
  gridRef,
  editTrackerRef,
  staticColumns,
  divisionId,
  showSave,
  canSave,
  onSave,
  onSelectRow,
  selectedGroup,
  picUserName,
  picTitle,
  onOpenPicUserPopup,
}: Props) => {
  const { t } = useTranslation();

  // ⭐ 정적 컬럼 — admin 메타 100% 주도 (visible/display 2 boolean 만. FALLBACK 금지)
  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );

  // ===== Grid 콤보 — 공용 DataGrid 가 admin 메타(FPComboBox + cellCboDataTp)로 조회한다 (ProjectListGrid 동일).
  //   @divisionId 토큰 해소용 comboParams 만 전달 (빌드 사업부, 따옴표 전달 계약).
  //   ⚠ 패널이 따로 조회해 col.dataMap 을 덮지 말 것 — DataGrid 는 comboParams 없이 조회한 자기 dataMap 을
  //     updatedLayout 마다 되돌리므로(appliedDataMapsRef 복원) 무필터 콤보가 이겨 사업부 필터가 안 걸린다
  //     (2026-09-04 요청법인 리포트). =====
  const comboParams = useMemo(() => ({ divisionId: quoteCombo(divisionId) }), [divisionId]);

  // ⭐ 메타 ref 미러 — 핸들러가 effect 안에서 등록되므로 최신 메타를 ref 로 본다
  const colMetaRef = useRef<Map<string, RawFlexGridColumnConfig>>(new Map());
  colMetaRef.current = new Map(visibleColumns.map(c => [c.colNm, c]));
  const canSaveRef = useRef(canSave);
  canSaveRef.current = canSave;
  const onSelectRowRef = useRef(onSelectRow);
  onSelectRowRef.current = onSelectRow;
  const selectedGroupRef = useRef(selectedGroup);
  selectedGroupRef.current = selectedGroup;
  // ⭐ 확정된 구분의 행은 편집 잠금 (서버 rows 기준 — 확인 컬럼은 화면에서 못 바꾼다). [취소] 후 재조회로 풀린다
  const confirmedGroups = useMemo(
    () => confirmedGroupKeys(rows as unknown as Record<string, unknown>[]),
    [rows]
  );
  const confirmedGroupsRef = useRef(confirmedGroups);
  confirmedGroupsRef.current = confirmedGroups;

  const progress = useMemo(
    () => plantProgress(rows as unknown as Record<string, unknown>[]),
    [rows]
  );

  // ⭐ 빌드 첫 조회 — 선택 구분이 없을 때만 첫 행 구분으로 수율 그리드를 연다 (2026-11-27).
  //   formatItem(셀 렌더마다)에서 부르면 스크롤·편집·재조회 때마다 우측이 첫 구분으로 되돌아가 좌우가 어긋났다
  useEffect(() => {
    if (selectedGroup || rows.length === 0) return;
    onSelectRowRef.current(rows[0]);
  }, [rows, selectedGroup]);

  // ⭐ SDM5010 TAB2 동일 처방 — gridRef.current 직접 참조 effect 는 그리드 미준비 시 조용히 bail 해
  //   핸들러(체크박스 렌더/구분 병합/클릭 토글/공정 선택)가 끝내 등록되지 않는다 (wijmo 기본 boolean
  //   체크박스가 행마다 보이던 원인). initialized 를 state 로 받아 등록 effect 를 그 뒤에 태운다.
  const [gridControl, setGridControl] = useState<FlexGridType<PlantRow> | null>(null);
  const handleGridInitialized = useCallback((grid: FlexGridType) => {
    setGridControl(grid as FlexGridType<PlantRow>);
  }, []);

  // ⭐ 레이아웃 재계산 옵저버 — 그리드 인스턴스당 1회만 붙인다 (deps 는 gridControl 뿐).
  //   메타/콤보 변경 effect 에 얹으면 옵저버가 재생성되면서 그 순간의 크기 변화를 놓쳐,
  //   "어떤 때는 클릭이 되고 어떤 때는 안 되는" 경쟁 조건이 된다 (2026-09-04).
  useEffect(() => {
    const g = gridControl;
    if (!g?.hostElement?.isConnected) return;
    return refreshLayoutOnHostResize(g as FlexGridType);
  }, [gridControl]);

  // ===== grid 핸들러 =====
  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected || !g.columnHeaders || !g.columnHeaders.rows) return;

    if (g.alternatingRowStep !== 0) g.alternatingRowStep = 0; // 병합 그리드 — zebra 는 병합 셀과 충돌
    keepServerComboOrder(g as FlexGridType);
    const isGroupColumn = (binding: string) => isGroupMergeMeta(colMetaRef.current.get(binding));
    const detachMerge = keepMergeColumnsByMeta(g as FlexGridType, isGroupColumn);
    // 그리드 인스턴스당 1회 — CustomMergeManager 생성자가 grid 이벤트를 구독하므로 effect 재실행마다 만들지 않는다
    if (!(g.mergeManager instanceof PlantGroupMergeManager))
      g.mergeManager = new PlantGroupMergeManager(g as FlexGridType, isGroupColumn);

    const sourceRows = () =>
      (g.collectionView?.sourceCollection ?? []) as unknown as Record<string, unknown>[];

    const formatHandler = (_s: FlexGridType<PlantRow>, e: FormatItemEventArgs) => {
      if (e.panel !== g.cells) return;
      const binding = g.columns[e.col]?.binding ?? '';
      const meta = colMetaRef.current.get(binding);
      const rowItem = g.rows[e.row]?.dataItem as Record<string, unknown> | undefined;
      if (!meta || !rowItem) return;
      const ctrlType = (meta.cellCtrlObjTpCd as unknown as string) ?? '';
      // ⭐ 구분(공정 그룹) 셀 = 수율/Loss 조회 트리거 — 링크처럼 밑줄 (셀 DOM 재사용이라 항상 toggle)
      e.cell.classList.toggle(styles.groupLink, binding === PLANT_GROUP_BINDING);
      const isEditing = g.editRange?.contains(e.row, e.col) ?? false;
      if (isEditing) return; // 편집기 <input> 보호 (DMF0044 계보)

      // ⭐ 확인 체크박스 — 구분 범위로 병합된 셀 1개 (렌더는 병합 첫 행). 병합이 풀린 행은 빈 셀.
      //   조회 전용 — 화면에서 토글 불가 (disabled 렌더, 편집 색 없음)
      /*
      if (ctrlType === 'FPCheckBox') {
        e.cell.classList.remove('wj-cell-editable');
        const all = sourceRows();
        const idx = all.indexOf(rowItem);
        if (!isFirstRowOfGroup(all, idx)) {
          e.cell.textContent = '';
          return;
        }
        renderCheckboxCell(e.cell, toText(rowItem[binding]), {
          className: styles.checkbox,
          enabled: false,
        });
        return;
      }
        */
      if (binding === YIELD_CONFIRM_BINDING) {
        if (isRowGroupConfirmed(confirmedGroupsRef.current, rowItem)) {
          e.cell.textContent = '확정';
        } else {
          e.cell.textContent = '미확정';
        }
      }

      // ⭐ 편집 색 — 편집 게이트와 같은 함수 (isPlantCellEditable)
      const editable =
        canSaveRef.current &&
        isPlantCellEditable(meta.inputTpCd, ctrlType) &&
        isPlantRowEditable(binding, rowItem) &&
        !isRowGroupConfirmed(confirmedGroupsRef.current, rowItem);
      e.cell.classList.toggle('wj-cell-editable', editable);
    };
    g.formatItem.addHandler(formatHandler);

    // 편집 시작 — INPUT_TP_CD 단일 원천. 체크박스 셀은 편집기 자체 차단(클릭 토글)
    const beginningEditHandler = (
      s: FlexGridType<PlantRow>,
      e: { cancel: boolean; row: number; col: number }
    ) => {
      const binding = s.columns[e.col]?.binding ?? '';
      const meta = colMetaRef.current.get(binding);
      if (!meta) return;
      const ctrlType = (meta.cellCtrlObjTpCd as unknown as string) ?? '';
      const row = s.rows[e.row]?.dataItem as Record<string, unknown> | undefined;
      e.cancel = !(
        canSaveRef.current &&
        isPlantCellEditable(meta.inputTpCd, ctrlType) &&
        isPlantRowEditable(binding, row) &&
        !isRowGroupConfirmed(confirmedGroupsRef.current, row)
      );
    };
    g.beginningEdit.addHandler(beginningEditHandler);
    g.pastingCell.addHandler(beginningEditHandler as never);

    // ⭐ 요청법인 초기 일괄 선택 — 전 행 요청법인이 비어 있을 때(빌드 첫 진입) 한 행을 고르면 나머지 행도
    //   같은 법인으로 채운다. 빈 상태 판정은 편집 시작 시점 — 한 행이라도 값이 있으면 행별 선택 그대로.
    //   채운 행도 EditTracker 에 기록해 수정 pending·셀 변경 표시가 직접 고른 행과 같게 잡힌다.
    let plantEmptyAtEdit = false;
    const plantEditStartHandler = (s: FlexGridType<PlantRow>, e: { row: number; col: number }) => {
      plantEmptyAtEdit =
        s.columns[e.col]?.binding === PLANT_ID_BINDING &&
        sourceRows().every(row => toText(row[PLANT_ID_BINDING]) === '');
    };
    const plantEditEndedHandler = (s: FlexGridType<PlantRow>, e: { row: number }) => {
      if (!plantEmptyAtEdit) return;
      plantEmptyAtEdit = false;
      const edited = s.rows[e.row]?.dataItem as Record<string, unknown> | undefined;
      const value = toText(edited?.[PLANT_ID_BINDING]);
      if (!edited || value === '') return;
      for (const row of sourceRows()) {
        if (row === edited || isRowGroupConfirmed(confirmedGroupsRef.current, row)) continue;
        editTrackerRef?.current?.storeChange(
          row as WijmoRowItem,
          PLANT_ID_BINDING,
          row[PLANT_ID_BINDING] as WijmoPrimitive,
          value
        );
        row[PLANT_ID_BINDING] = value;
      }
      g.invalidate();
    };
    g.beginningEdit.addHandler(plantEditStartHandler as never);
    g.cellEditEnded.addHandler(plantEditEndedHandler as never);

    // ⭐ 소재 (2026-11-03) — 구분 단위 값(세로 병합 셀 1개)이라 고른 값을 같은 구분 전 행에 채운다.
    //   저장은 행별 '^' 라 한 행만 바뀌면 SP 가 구분 안에서 다른 값을 받는다. 채운 행도 EditTracker 에 기록
    const mtrlEditEndedHandler = (s: FlexGridType<PlantRow>, e: { row: number; col: number }) => {
      if (s.columns[e.col]?.binding !== PLANT_MTRL_BINDING) return;
      const edited = s.rows[e.row]?.dataItem as Record<string, unknown> | undefined;
      const all = sourceRows();
      const index = edited ? all.indexOf(edited) : -1;
      if (!edited || index < 0) return;
      const value = edited[PLANT_MTRL_BINDING] as WijmoPrimitive;
      const [start, end] = groupRowRange(all, index);
      for (let i = start; i <= end; i++) {
        const row = all[i];
        if (row === edited || toText(row[PLANT_MTRL_BINDING]) === toText(value)) continue;
        editTrackerRef?.current?.storeChange(
          row as WijmoRowItem,
          PLANT_MTRL_BINDING,
          row[PLANT_MTRL_BINDING] as WijmoPrimitive,
          value
        );
        row[PLANT_MTRL_BINDING] = value;
      }
      g.invalidate();
    };
    g.cellEditEnded.addHandler(mtrlEditEndedHandler as never);

    // ⭐ 구분(공정 그룹) 셀 선택 → 수율/Loss 그리드 조회 (같은 구분이면 페이지가 무시).
    //   트리거는 **구분 컬럼만** — 공정/요청법인/확인 셀 선택은 조회를 바꾸지 않는다 (2026-09-04 사용자 확정.
    //   조회 단위가 공정 1건이 아니라 구분 1블록이라 공정 셀 클릭은 의미가 없다).
    //   hostElement click 이 아니라 wijmo selectionChanged 를 쓴다 — 편집 가능 그리드라 클릭 도중
    //   셀 DOM 이 교체되면 click 이 유실될 수 있고, 키보드 이동도 같은 경로로 잡힌다.
    const selectionHandler = () => {
      const { row = -1, col = -1 } = g.selection ?? {};
      if (row < 0 || col < 0) return;
      if (g.columns[col]?.binding !== PLANT_GROUP_BINDING) return;
      onSelectRowRef.current(g.rows[row]?.dataItem as PlantRow | undefined);
    };
    g.selectionChanged.addHandler(selectionHandler);

    // ⭐ 재조회(저장/확정 뒤 refreshSelected)로 행이 다시 바인딩되면 wijmo 는 새 CollectionView 의 현재 위치(= 0행)로
    //   선택을 옮기며 selectionChanged 를 낸다 (_bindGrid → _syncSelection). 0행은 보통 다른 구분(양극)이라 페이지가
    //   "구분이 바뀌었다"고 보고 수율 그리드 pending 확인 팝업을 띄웠다 (2026-09-08 확정 후 팝업). loadedRows 는
    //   _syncSelection 보다 먼저 오므로 여기서 현재 위치를 선택 중인 구분의 첫 행으로 옮겨 선택을 같은 구분에 붙잡아 둔다.
    //   선택 중인 구분이 없으면(빌드 첫 조회) 기존대로 0행.
    const loadedRowsHandler = () => {
      const target = selectedGroupRef.current;
      const cv = g.collectionView;
      if (!target || !cv) return;
      const items = cv.items;
      const index = items.findIndex(item =>
        isSameOperationGroup(toSelectedOperationGroup(item), target)
      );
      if (index >= 0 && cv.currentPosition !== index) cv.moveCurrentToPosition(index);
    };
    g.loadedRows.addHandler(loadedRowsHandler);

    g.invalidate(true);

    return () => {
      try {
        detachMerge();
        g.formatItem?.removeHandler(formatHandler);
        g.beginningEdit?.removeHandler(beginningEditHandler);
        g.pastingCell?.removeHandler(beginningEditHandler as never);
        g.beginningEdit?.removeHandler(plantEditStartHandler as never);
        g.cellEditEnded?.removeHandler(plantEditEndedHandler as never);
        g.cellEditEnded?.removeHandler(mtrlEditEndedHandler as never);
        g.selectionChanged?.removeHandler(selectionHandler);
        g.loadedRows?.removeHandler(loadedRowsHandler);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, visibleColumns, editTrackerRef]);
  const numRows: number = 2;
  // ⭐ 컨테이너 = 공용 SampleLeftPanel (고정 폭 — 컬럼이 넘치면 그리드 가로 스크롤, 2026-11-04)
  return (
    <SampleLeftPanel>
      <div className={styles.header}>
        <span
          className={styles.title}
        >{`1. ${t(LBL.REQUEST_PLANT_TITLE, '_샘플 요청 법인')}`}</span>
        {/* 커스텀 버튼 — 선택+버튼권한이면 노출, 빌드 권한 READ 면 disabled (lib/sampleAuth, 2026-09-10) */}
        {showSave && (
          <div className={styles.actions}>
            <Button
              size='small'
              appearance='contained'
              onClick={onSave}
              disabled={!build || !canSave}
            >
              {t(LBL.SAVE, '_저장')}
            </Button>
          </div>
        )}
      </div>

      {/* 빌드 헤더 — 공용 (SDM2010/SDM2020 같은 build 커서) */}
      <SampleBuildHeader
        build={build}
        onOpenPicUserPopup={onOpenPicUserPopup}
        picUserName={picUserName}
        picTitle={picTitle}
        authReadOnly={!canSave}
        numRows={numRows}
      />

      {/* ⭐ 컬럼 메타가 온 뒤에 그리드를 만든다 — 0 컬럼으로 먼저 만들면 메타 도착 시 key 가 바뀌며
          그 그리드가 폐기되는데, 폐기 시점에 예약돼 있던 wijmo refresh 가 뒤늦게 돌아
          `finishEditing` 널 참조로 터진다. 이 예외가 wijmo 의 공용 refresh 큐를 끊어 **뒤이어 만들어진
          그리드의 레이아웃 계산까지 중단**되고, 그 결과 hitTest 가 cellType=None/row=-1 을 돌려
          셀을 클릭해도 선택이 안 옮겨진다 = "그리드 클릭이 안 된다" (2026-09-04 콘솔 실측). */}
      <div className={styles.grid}>
        {visibleColumns.length > 0 && (
          <DataGrid
            key={visibleColumns.map(c => c.colNm).join(',')}
            className={styles.plantGrid}
            gridRef={gridRef as never}
            editTrackerRef={editTrackerRef as never}
            initialized={handleGridInitialized}
            staticColumns={visibleColumns}
            itemsSource={rows as unknown as WijmoRowItem[]}
            comboParams={comboParams}
            autoGenerateColumns={false}
            allowSorting={false}
            allowMerging={AllowMerging.All}
            headersVisibility={HeadersVisibility.Column} // No./상태 rowHeader 숨김
            useContextMenu={false}
          />
        )}
      </div>

      {/* 진행률 도넛 — 확인 완료 구분 / 전체 구분 (목업 우하단 67%). SVG stroke-dasharray (인라인 style 금지) */}
      <div className={styles.progress} title={t(LBL.PROGRESS, '_진행률')}>
        <svg
          className={styles.donut}
          viewBox='0 0 40 40'
          role='img'
          aria-label={`${progress.percent}%`}
        >
          <circle className={styles.donutTrack} cx='20' cy='20' r={DONUT_R} />
          <circle
            className={styles.donutValue}
            cx='20'
            cy='20'
            r={DONUT_R}
            strokeDasharray={`${(DONUT_CIRC * progress.percent) / 100} ${DONUT_CIRC}`}
          />
          <text className={styles.donutText} x='20' y='20'>
            {`${progress.percent}%`}
          </text>
        </svg>
      </div>
    </SampleLeftPanel>
  );
};
