import type { Column, FlexGrid as FlexGridType, FormatItemEventArgs } from '@mescius/wijmo.grid';
import { AllowMerging, HeadersVisibility } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import {
  memo,
  type MutableRefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import type { FlexGridColumnConfig, RawFlexGridColumnConfig } from '@foundation/models';

import { toDisplayDate } from '../../lib/date';
import { DataGrid } from '../../lib/grid';

import {
  bucketOffset,
  buildNewAxis,
  endBucketIndex,
  exclusiveEnd,
  groupBuckets,
  isDarkColor,
  normalizeBucket,
  splitLanes,
  startBucketIndex,
  type GanttBucket,
  type GanttBucketType,
} from './gantt.utils';
import styles from './GanttGrid.module.scss';

// ⭐ SPMS 공통 Gantt 그리드 — 설계서 SDM4010 [GRID] 시트 목업 (좌측 고정열 + 연/월 2단 헤더 + 행 안 막대) 의 범용판.
//   공용 DataGrid(FlexGrid) 위에 그린다 — 좌측 고정열 = admin SHEET_COLUMNS 메타(staticColumns, FIXED_FLAG 가 고정 경계),
//   시간축 칸 = 동적 컬럼(dynamicColumns, 연도 그룹 → 월 leaf — 막대 날짜 범위로 FE 가 만든다).
//   막대 = cells 패널(wj-cells) **앞** 형제 layer (같은 left/top) — 시간축 셀을 투명하게 두어 막대가 셀 아래에서 비치고
//   셀 테두리(격자)가 막대 위에 그려져 "그리드에 박힌" 모양. 라벨 = wj-cells **뒤** 형제 layer (막대 가운데, 격자선이 글자를
//   가로지르지 않게). 둘 다 셀과 같은 좌표계(Column.pos / Row.pos)라 스크롤을 따라가고, 고정열 복제 셀(cloneFrozenCells)·헤더가
//   위에 그려져 그 아래로 들어가면 가려진다. wijmo 셀은 `position:absolute; overflow:hidden` 이라 셀 안 요소로는 여러 칸에
//   걸칠 수 없어 layer 를 쓴다 (하네스 실측 2026-09-28: refresh/스크롤/컬럼 리사이즈 후에도 layer 유지·좌표 일치).
//   셀 값에는 시작 칸에 "라벨 / 시작 ~ 종료 / 하단" 텍스트를 넣어 두되(엑셀용 — SubTitle → GridAction.excelDownload,
//   엑셀엔 막대가 없어 기간을 글자로) 화면에서는 formatItem 이 비운다.
//   고정열·필터(F4)·우클릭 메뉴는 공용 그대로. 엑셀은 라벨 텍스트만 (전 화면 공통으로 셀 배경색 미출력, gridAction 2026-07-01).
//   - staticColumns: 좌측 고정열 메타. 연속된 같은 값은 세로 병합 (공용 CustomMergeManager — 좌측 열 누적 키라 고객사가
//     같을 때만 PJT 가 병합된다). 행 값은 표시 컬럼(visible/display) 만 복사한다 — 숨김 컬럼(프로젝트 키 등)에 값이 들어가면
//     누적 키가 프로젝트마다 달라져 고객사 병합이 깨진다.
//   - rows[].tasks: 막대. 겹치면 줄을 나눠 그리드 행을 늘린다 (splitLanes) — 고정열 값이 같아 한 덩어리로 병합돼 보인다.
//   - bucket: D/W/M/Q/Y (콤보 코드 그대로 — normalizeBucket 이 보정). 축 구간 = 막대 최소 시작 ~ 최대 종료.

export interface GanttTask {
  id: string;
  start: Date;
  /** 포함 종료일 (그 날 하루까지 막대가 덮는다) */
  end: Date;
  /** 막대 상단 (예: 빌드 차수 'B1') */
  label: string;
  /** 막대 하단 (예: '24,635 셀' / 'TBD') */
  subLabel?: string;
  /** '#RRGGBB' — 없으면 defaultColor */
  color?: string;
  tooltip?: string;
}

export interface GanttRow {
  id: string;
  /** 커서 행 값 — staticColumns 의 colNm 으로 읽는다 */
  cells: Record<string, unknown>;
  tasks: GanttTask[];
}
//COL_DATE: '20261231', COL_GROUP: '2026', COL_LABEL: '12.31

export interface GanttLabel {
  COL_DATE: string;
  COL_GROUP: string;
  COL_LABEL: string;
}

export interface GanttGridProps {
  /** 좌측 고정열 — admin SHEET_COLUMNS 메타 (fixed = frozenColumns 경계) */
  staticColumns?: RawFlexGridColumnConfig[];
  rows: GanttRow[];
  bucket: string;
  /** 막대가 하나도 없을 때 축 구간 (기본 = 올해 1/1 ~ 12/31) */
  range?: { start: Date; end: Date };
  /** 막대 기본색 (기본 #EEEEEE — 설계서 확인사항 1.1.1) */
  defaultColor?: string;
  gridRef?: MutableRefObject<FlexGridType | undefined>;
  gridFilterRef?: MutableRefObject<FlexGridFilter | undefined>;
  className?: string;
  ganttLabel: GanttLabel[] | undefined;
}

// 컴포넌트 파일은 컴포넌트만 export (react-refresh/only-export-components) — 상수는 모듈 내부
/** 칸 폭 (px) — 축 단위별. 월 64 = 목업 월 칸 폭 */
const GANTT_BUCKET_WIDTH: Record<GanttBucketType, number> = {
  D: 32,
  W: 56,
  M: 64,
  Q: 96,
  Y: 160,
};

/** 행 높이 (px) — 라벨 2줄 (목업 행 높이) */
const GANTT_ROW_HEIGHT = 40;
/** 헤더 총 높이 (px) — 공용 정적 컬럼 기본 48 을 헤더 행 수로 나눠 지킨다 */
const HEADER_TOTAL_HEIGHT = 48;
const DEFAULT_COLOR = '#EEEEEE';
/** 라벨이 막대 안에 들어간다고 보는 최소 폭 (px) — 이보다 좁으면 라벨이 밖으로 삐져나오므로 글자색을 바꾸지 않는다 */
const LABEL_MIN_WIDTH = 48;
/** 하루짜리 등 0 에 가까운 막대도 보이게 */
const BAR_MIN_WIDTH = 2;
// 빈 기본값은 모듈 상수 — 렌더마다 새 배열이면 공용 DataGrid(memo) 가 컬럼을 통째로 재생성한다
const EMPTY_COLUMNS: RawFlexGridColumnConfig[] = [];

// 그리드 행 — 고정열 값 + 시작 칸 라벨(binding = 칸 key, 엑셀용) + 이 줄의 막대(overlay 용, 컬럼 없음)
const TASKS_KEY = '__tasks';
const SOP_DATE = 'SOP_DATE';
const BUCKET_PREFIX = 'G_';
const bindingOf = (bucket: GanttBucket): string => `${BUCKET_PREFIX}${bucket.key}`;
const labelOf = (task: GanttTask): string =>
  task.subLabel === undefined ? task.label : `${task.label}\n${task.subLabel}`;
/** 엑셀 셀 텍스트 — 엑셀엔 막대가 없으므로 기간을 함께 적는다 (라벨 / 시작 ~ 종료 / 하단) */
const excelTextOf = (task: GanttTask): string =>
  [task.label, `${toDisplayDate(task.start)} ~ ${toDisplayDate(task.end)}`, task.subLabel ?? '']
    .filter(line => line !== '')
    .join('\n');

interface GanttItem {
  [TASKS_KEY]: GanttTask[];
  [key: string]: unknown;
}

const toItems = (rows: GanttRow[], cellKeys: string[], buckets: GanttBucket[]): GanttItem[] =>
  rows.flatMap(row =>
    splitLanes(row.tasks).map(lane => {
      const item: GanttItem = { [TASKS_KEY]: lane };
      for (const key of cellKeys) item[key] = row.cells[key] ?? '';
      for (const task of lane) {
        const i = startBucketIndex(buckets, task);
        if (i < 0) continue;
        const key = bindingOf(buckets[i]);
        const text = excelTextOf(task);
        const prev = item[key];
        item[key] = typeof prev === 'string' && prev !== '' ? `${prev}\n${text}` : text;
      }
      return item;
    })
  );

export const GanttGrid = memo(function GanttGrid({
  staticColumns = EMPTY_COLUMNS,
  rows,
  bucket,
  range,
  defaultColor = DEFAULT_COLOR,
  gridRef,
  gridFilterRef,
  className,
  ganttLabel,
}: GanttGridProps) {
  const [bucketType, setBucketType] = useState(normalizeBucket(bucket));
  //const bucOldkets = useMemo(() => buildAxis([], bucketType, range), [rows, bucketType, range]);
  const buckets = useMemo(() => buildNewAxis(ganttLabel, bucketType), [ganttLabel, bucketType]);
  // 행에 복사할 고정열 = 표시 컬럼만 (visible/display 2 boolean — 숨김 컬럼은 비워 둔다, 상단 주석)
  const cellKeys = useMemo(
    () =>
      staticColumns
        .filter(column => column.visible !== false && column.display !== false)
        .map(column => column.colNm),
    [staticColumns]
  );

  // 시간축 — 그룹(연도 / 일 단위는 연월) → leaf(칸). 연 단위는 그룹 없이 1단
  const dynamicColumns = useMemo<FlexGridColumnConfig[]>(() => {
    const width = GANTT_BUCKET_WIDTH[bucketType];
    const leaf = (b: GanttBucket): FlexGridColumnConfig => ({
      binding: bindingOf(b),
      header: b.label,
      width,
      align: 'center',
      allowMerging: false,
      allowSorting: false,
      allowDragging: false,
      isReadOnly: true,
      // ⚠ 명시 필수 — 공용 GridAction.excelDownload 가 `new Column({ visible: config.visible })` 로 컬럼을 재구성하는데
      //   wijmo 는 visible: undefined 를 false 로 받아 엑셀에서 시간축 전부가 숨김 열이 된다 (하네스 실측 2026-09-28)
      visible: true,
    });
    const groups = groupBuckets(buckets);

    if (!groups.some(group => group.label !== '')) return buckets.map(leaf);
    let offset = 0;
    return groups.map(group => {
      const leaves = buckets.slice(offset, offset + group.span).map(leaf);
      offset += group.span;
      return { header: group.label, align: 'center', columns: leaves };
    });
  }, [buckets, bucketType]);

  const items = useMemo(() => toItems(rows, cellKeys, buckets), [rows, cellKeys, buckets]);

  // 핸들러는 1회 등록 — 최신 축/색은 ref 로 본다
  const bucketByBindingRef = useRef(new Map<string, number>());
  bucketByBindingRef.current = new Map(buckets.map((b, index) => [bindingOf(b), index]));
  const bucketsRef = useRef(buckets);
  bucketsRef.current = buckets;
  const defaultColorRef = useRef(defaultColor);
  defaultColorRef.current = defaultColor;

  // wijmo react 는 initialized 를 비동기로 부른다 — state 로 받아 등록 effect 를 그 뒤에 태운다 (SDM1020 동형)
  const [gridControl, setGridControl] = useState<FlexGridType | null>(null);
  const handleInitialized = useCallback((grid: FlexGridType) => {
    grid.rows.defaultSize = GANTT_ROW_HEIGHT;
    grid.alternatingRowStep = 0; // 막대 아래 zebra 금지
    setGridControl(grid);
  }, []);

  const [colWidth, setColWidth] = useState(0);
  useEffect(() => {
    const g = gridControl;
    const frozenCount = g?.frozenColumns;
    // console.log(`적용 너비: ${colWidth}`);
    g?.columns.forEach((c, i) => {
      if (i > 9) {
        const other = g?.columns[i];
        //console.log(`${i}.현재 너비: ${other.width}`);
        other.width = colWidth;
        // console.log(`${i}.변경 너비: ${other.width}`);
      }
    });
    g?.invalidate(true);
  }, [gridControl, colWidth]);

  // 셀 — 세로 중앙 클래스 + 시간축 셀은 값(엑셀용 라벨)을 감추고 걸치는 막대 툴팁을 title 로
  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected) return;
    const formatHandler = (_s: FlexGridType, e: FormatItemEventArgs) => {
      if (e.panel !== g.cells) return;
      e.cell.classList.add(styles.cell);
      const index = bucketByBindingRef.current.get(g.columns[e.col]?.binding ?? '');
      const item = g.rows[e.row]?.dataItem as GanttItem | undefined;

      // 시간축 셀 = 투명 (아래 막대 층이 비친다). wijmo 가 셀 DOM 을 재사용하므로 toggle 로 항상 맞춘다
      e.cell.classList.toggle(styles.bucketCell, index !== undefined);
      /*
      if (g.columns[e.col]?.binding === 'SOP_DATE') {
        const text = String(item?.[SOP_DATE]);
        e.cell.textContent = formatSopDate(text);
      }
        */
      if (index === undefined) return;
      e.cell.textContent = '';
      const buckets = bucketsRef.current;

      const tooltips = (item?.[TASKS_KEY] ?? [])
        .filter(
          task =>
            bucketOffset(buckets, task.start) < index + 1 &&
            bucketOffset(buckets, exclusiveEnd(task.end)) > index
        )
        .map(task => task.tooltip ?? '')
        .filter(text => text !== '');
      if (tooltips.length > 0) e.cell.title = tooltips.join('\n');
    };
    g.resizedColumn.addHandler((s, e) => {
      // console.log(`열 인덱스 ${e.col}의 크기가 변경되었습니다.`);
      const number = Number(s.columns[e.col].width);
      setColWidth(number);
    });
    g.formatItem.addHandler(formatHandler);

    g.invalidate(true);
    return () => {
      try {
        g.formatItem?.removeHandler(formatHandler);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl]);

  // 막대/라벨 layer — 보이는 행(viewRange)만, 렌더(updatedView — 스크롤·리사이즈·재조회 포함)마다 다시 그린다
  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected) return;
    const bars = document.createElement('div');
    bars.className = styles.layer;
    const labels = document.createElement('div');
    labels.className = styles.layer;
    // 포커스 막대 — 클릭한 막대 id (셀 선택과 별개. 시간축 셀 선택색은 CSS 로 숨긴다)
    let focusedTaskId: string | null = null;
    const paint = () => {
      const host = g.cells.hostElement;
      if (!host?.parentElement) return;
      // ⚠ layer 는 wj-cells 의 **형제** (같은 부모 = 스크롤 root, left/top 은 wj-cells 와 같게). 막대는 앞(셀 아래),
      //   라벨은 뒤(셀 위). wj-cells 안에 넣으면 안 된다 — wijmo 는 wj-cells 자식을 "행 컨테이너" 로 index 재사용하므로
      //   (1) 행이 늘면(조회 응답 바인딩) 새 행 컨테이너가 layer 뒤에 붙어 흰 셀이 막대를 덮고 (막대 1개만 보임)
      //   (2) layer 를 맨 뒤로 옮겨도 마지막 보이는 행의 셀을 layer 안에 그려 버려 paint 가 지운다 (마지막 행 격자 사라짐).
      //   형제로 두면 셀·고정열 복제·헤더 위 순서가 그대로다 (하네스 실측 2026-09-28). z-index 는 쓰지 않는다.
      if (bars.nextElementSibling !== host) host.insertAdjacentElement('beforebegin', bars);
      if (labels.previousElementSibling !== host) host.insertAdjacentElement('afterend', labels);
      for (const layer of [bars, labels]) {
        layer.style.left = `${host.offsetLeft}px`;
        layer.style.top = `${host.offsetTop}px`;
        layer.textContent = '';
      }
      const buckets = bucketsRef.current;
      const cols: Column[] = [];
      for (const b of buckets) {
        const col = g.columns.getColumn(bindingOf(b));
        if (!col) return;
        cols.push(col);
      }
      if (cols.length === 0) return;
      // 축 위치(칸 수 단위 실수) → 픽셀. 칸별 실제 폭(사용자 리사이즈 반영)
      const xOf = (offset: number): number => {
        const i = Math.min(Math.floor(offset), cols.length - 1);
        return cols[i].pos + (offset - i) * cols[i].renderWidth;
      };
      const view = g.viewRange;
      for (let r = Math.max(view.row, 0); r <= view.row2; r += 1) {
        const row = g.rows[r];
        const item = row?.dataItem as GanttItem | undefined;
        if (!row || !item) continue;
        for (const task of item[TASKS_KEY]) {
          const left = xOf(bucketOffset(buckets, task.start));
          let width = BAR_MIN_WIDTH;
          if (bucketType !== 'W') {
            width = Math.max(
              xOf(bucketOffset(buckets, exclusiveEnd(task.end))) - left,
              BAR_MIN_WIDTH
            );
          } else {
            width = Math.max(xOf(bucketOffset(buckets, task.end)) - left, BAR_MIN_WIDTH);
          }
          const color = task.color?.trim() || defaultColorRef.current;
          // 막대 = 행 높이 꽉 채움 (셀 채우기 모양 — 격자선은 위 셀 테두리가 그린다).
          //   오른쪽/아래 1px 은 셀 테두리(border-right/bottom) 자리라 막대 테두리가 그 밑에 숨는다 → 1px 줄여 위/왼쪽과 대칭
          const bar = document.createElement('div');
          bar.className = styles.bar;
          bar.style.left = `${left}px`;
          bar.style.top = `${row.pos}px`;
          bar.style.width = `${Math.max(width - 1, BAR_MIN_WIDTH)}px`;
          bar.style.height = `${row.renderHeight - 1}px`;
          bar.style.backgroundColor = color;
          bars.appendChild(bar);
          // 포커스 링 = 막대 테두리 위 (셀 위 층 — 격자선에 안 가린다)
          if (task.id === focusedTaskId) {
            const ring = document.createElement('div');
            ring.className = styles.barFocus;
            ring.style.left = bar.style.left;
            ring.style.top = bar.style.top;
            ring.style.width = bar.style.width;
            ring.style.height = bar.style.height;
            labels.appendChild(ring);
          }
          // 라벨 = 막대 가운데 (셀 위 층)
          const inside = width >= LABEL_MIN_WIDTH;
          const label = document.createElement('span');
          label.className = [
            styles.barLabel,
            inside && isDarkColor(color) ? styles.barLabelDark : '',
            inside ? '' : styles.barLabelSpill,
          ].join(' ');
          label.style.left = `${left + width / 2}px`;
          label.style.top = `${row.pos + row.renderHeight / 2}px`;
          label.textContent = labelOf(task);
          labels.appendChild(label);
        }
      }
    };
    g.updatedView.addHandler(paint);
    paint();

    // 막대 클릭 = 그 막대에 포커스 링 (셀 선택은 wijmo 기본대로 클릭 칸 하나 — 시간축 셀은 선택색을 숨긴다).
    //   막대가 걸치는 칸 어디를 눌러도 그 막대. 막대 없는 곳을 누르면 포커스 해제
    const clickHandler = (event: MouseEvent) => {
      const hit = g.hitTest(event);
      if (hit.panel !== g.cells || hit.row < 0 || hit.col < 0) return;
      const clicked = bucketByBindingRef.current.get(g.columns[hit.col]?.binding ?? '');
      const buckets = bucketsRef.current;
      const item = g.rows[hit.row]?.dataItem as GanttItem | undefined;
      const task =
        clicked === undefined
          ? undefined
          : (item?.[TASKS_KEY] ?? []).find(
              t => clicked >= startBucketIndex(buckets, t) && clicked <= endBucketIndex(buckets, t)
            );
      const next = task?.id ?? null;
      if (next === focusedTaskId) return;
      focusedTaskId = next;
      paint();
    };
    g.hostElement.addEventListener('click', clickHandler);

    return () => {
      try {
        g.updatedView?.removeHandler(paint);
        g.hostElement?.removeEventListener('click', clickHandler);
      } catch {
        /* unmount race */
      }
      bars.remove();
      labels.remove();
    };
  }, [gridControl, bucketType]);

  // 헤더 총 48px — 공용 정적 컬럼(1단)은 height 48 이 박혀 동적 2단이 붙으면 96 으로 벌어진다.
  //   실제 헤더 행 수로 나눠 전 행에 강제 (demand CustFcstWaterfallGrid 동형).
  useEffect(() => {
    const g = gridControl;
    if (!g || !g.hostElement?.isConnected) return;
    const applyHeaderHeight = () => {
      const headerRows = g.columnHeaders?.rows;
      if (!headerRows || headerRows.length === 0) return;
      const target = HEADER_TOTAL_HEIGHT / headerRows.length;
      let changed = false;
      for (let i = 0; i < headerRows.length; i += 1) {
        if (Math.round(headerRows[i].height ?? headerRows.defaultSize) !== Math.round(target)) {
          headerRows[i].height = target;
          changed = true;
        }
      }
      if (Math.round(headerRows.defaultSize) !== Math.round(target)) {
        headerRows.defaultSize = target;
        changed = true;
      }
      if (changed) g.invalidate(true);
    };
    applyHeaderHeight();
    g.updatedLayout.addHandler(applyHeaderHeight);
    return () => {
      try {
        g.updatedLayout?.removeHandler(applyHeaderHeight);
      } catch {
        /* unmount race */
      }
    };
  }, [gridControl, staticColumns, dynamicColumns]);

  useEffect(() => {
    setBucketType(normalizeBucket(bucket));
  }, [bucket]);

  return (
    <DataGrid
      className={`${styles.grid} ${className ?? ''}`}
      gridRef={gridRef}
      gridFilterRef={gridFilterRef}
      staticColumns={staticColumns}
      dynamicColumns={dynamicColumns}
      itemsSource={items as unknown as WijmoRowItem[]}
      autoGenerateColumns={false}
      // 정렬 금지 — 줄(lane) 행이 프로젝트 밖으로 흩어진다. 필터(F4)는 행 단위라 무방
      allowSorting={false}
      // 고정열 세로 병합 (Cells) + 헤더 병합 — 공용 CustomMergeManager
      allowMerging={AllowMerging.All}
      // 조회 전용 — 공용 DataGrid 가 rowHeader 상태(I/M/D) 컬럼을 만들지 않는다
      isReadOnly
      // No 행 헤더 없음 (2026-09-28 요청) — 컬럼 헤더만
      headersVisibility={HeadersVisibility.Column}
      initialized={handleInitialized}
    />
  );
});
