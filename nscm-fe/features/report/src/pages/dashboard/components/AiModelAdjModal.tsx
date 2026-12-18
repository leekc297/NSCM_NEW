// AI Model 조정 팝업 — 스펙 'AI Model 조정' 시트(11/30 변경). 헤더 [AI Model조정] 버튼으로 연다.
//   헤더 = P_DMF0084_GET_AI_MODEL_ADJ_TITLE 의 Period 월 칸(연도 그룹 / 월). 고정 칸은 FIXED_SPEC(라벨 = TITLE 고정 칸 메타).
//   데이터 = P_DMF0084_GET_AI_MODEL_ADJ(Model × MDM × 단위마다 구분 8행, 월 가로).
//   편집: FCST_ADJ 행(EDIT_FLAG='Y')의 월 칸만 — 월 칸을 OPTIONAL 로 두고 행 EDIT_FLAG 'N' 은
//     공통 판정(GridUtils.isEditableCell)이 막는다.
//   조회조건: Div·기준주차는 부모 값 표시. OEM(endCustomer, 콤보 CODE)·Biz Type(bizType, 콤보 CODE)·Period(fromYyyymm·
//     toYyyymm)는 SP 인자로 서버에서 거른다(Search 시점 적용, PROC_M 실측 2026-12-09). Period 빈 값 = SP 기본
//     (AI 기준년월부터 14개월) — 처음 열 때 빈 값으로 조회하고 헤더 SP 의 월 범위를 Period 칸에 채운다.
//   저장: P_DMF0084_SAVE_AI_MODEL_ADJ — 바뀐 칸만 JSON 배열(CLOB data)로 보낸다. 사용자는 BE 가 sesUserId 로 주입.
//   조정 사유: SP 의 'ADJ Reason' 행(FCST_ADJ 아래) 월 칸을 클릭하면 AdjReasonEditModal(콤보 + 기타 Comment)로 입력하고
//     Save 에서 수량과 함께 보낸다.
import {
  AllowMerging,
  type CellRangeEventArgs,
  CellType,
  type FlexGrid,
  type FormatItemEventArgs,
  HeadersVisibility,
} from '@mescius/wijmo.grid';
import { PeriodField } from 'features/master/src/components';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { apiClient } from '@foundation/apis';
import { CELL_INPUT_EDIT_TYPE } from '@foundation/constants';
import type { RawFlexGridColumnConfig } from '@foundation/models';
import commonStyles from '@foundation/styles/common-styles.module.scss';
import { GridAction } from '@foundation/utils';
import { CustomDialog, CustomDropdown, DataGrid, SearchArea } from '@shared/components';
import { useTabComboQueries, useTabProcQuery } from '@shared/hooks';
import { Button, FormItem, InputField } from '@shared/lges';
import { FileExceldownloadIcon } from '@shared/lges-icons';
import { Box, Grid } from '@shared/mui';
import { useMessageStore } from '@shared/stores';

import { AI_MODEL_ADJ_LABEL, COMBO, MENU_ID, SHEETS } from '../demand-as-dashboard.constants';
import { LBL } from '../demand-as-dashboard.labels';

import { reasonDisplay } from './adjReason';
import { AdjReasonEditModal } from './AdjReasonEditModal';
import { useDivisionOptions } from './useDivisionOptions';

// 팝업 쿼리 키 — 대시보드 탭 쿼리와 분리(POP-03). 서버로는 전달되지 않는다.
export const MODAL_AI_MODEL_ADJ = 'DMF0084_AI_MODEL_ADJ' as const;
export type MODAL_AI_MODEL_ADJ = typeof MODAL_AI_MODEL_ADJ;

type TitleRow = Record<string, string | number | null | undefined>;
type AdjRow = Record<string, unknown>;

const s = (v: unknown): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';
const align = (v: unknown): 'L' | 'R' | 'C' => (v === 'L' || v === 'R' ? v : 'C');

// 그리드 구성 — 스펙 'grid-1 컬럼 정의'(최종 2026-12-09): OEM | MDM Code | Biz Type(QTY_UNIT_CODE) | Measure | 연도 그룹 / 월.
//   DIVISION_ID·EDIT_FLAG 는 숨김. 칸 구성·폭·정렬은 스펙대로 화면이 정하고, 헤더 문구는 TITLE 이 주는
//   고정 칸 메타(SCM_MST_SHEET_COLUMNS DMF0084·aiModelAdj 의 COLUMN_LABEL_NAME)를 쓴다(FE 하드코딩 금지).
//   GROUP_KEY(숨김, 맨 앞) = OEM × MDM × 단위(SP 의 묶음 단위) — 공용 병합(CustomMergeManager)은 왼쪽 누적
//     키로 같은지 보므로, 이 키를 맨 앞에 둬야 OEM·MDM Code·단위가 묶음(8행) 안에서만 세로 병합된다.
//   예외: QTY_UNIT_CODE 헤더는 스펙(최종 2026-12-09)이 'Biz Type' 인데 메타는 'QTY_UNIT_CD' 라 기존 다국어 코드
//   LBL.bizType 으로 덮는다(lbl).
const FIXED_SPEC: {
  colNm: string;
  colWth: number;
  visible: boolean;
  lbl?: readonly [string, string];
}[] = [
  { colNm: 'DIVISION_ID', colWth: 30, visible: false },
  { colNm: 'END_CUSTOMER', colWth: 80, visible: true },
  { colNm: 'MDM_CODE', colWth: 110, visible: true },
  { colNm: 'QTY_UNIT_CODE', colWth: 100, visible: true, lbl: LBL.bizType },
  { colNm: 'DEMAND_TYPE', colWth: 140, visible: true },
  { colNm: 'EDIT_FLAG', colWth: 60, visible: false },
];
const toFixedColumns = (
  rows: TitleRow[],
  t: (code: string, fb: string) => string
): RawFlexGridColumnConfig[] => [
  { colNm: 'GROUP_KEY', colLblNm: 'GROUP_KEY', visible: false, display: true },
  ...FIXED_SPEC.map(c => ({
    colNm: c.colNm,
    colLblNm: c.lbl
      ? t(...c.lbl)
      : s(rows.find(r => s(r.COLUMN_NAME) === c.colNm)?.COLUMN_LABEL_NAME) || c.colNm,
    colWth: c.colWth,
    horzAlgnCd: 'L' as const,
    visible: c.visible,
    display: true,
  })),
];

// TITLE 의 월 칸(소분류 'YYYY-MM' 있음) → 연도(YYYY) 그룹 / 월(YYYY-MM) 2단. FCST_ADJ 행만 편집.
const toMonthColumns = (rows: TitleRow[]): RawFlexGridColumnConfig[] =>
  rows
    .filter(r => s(r.SMALL_CLASS_LABEL_NAME))
    .map(r => {
      const month = s(r.SMALL_CLASS_LABEL_NAME);
      return {
        colNm: s(r.COLUMN_NAME),
        colLblNm: month,
        sClsLblNm: month.slice(0, 4),
        colWth: Number(r.COLUMN_WIDTH) || 70,
        horzAlgnCd: align(r.HORIZONTAL_ALIGN_CODE),
        inputTpCd: CELL_INPUT_EDIT_TYPE.OPTIONAL,
        scale: Number(r.DATA_SCALE_NUMBER) || 0,
        visible: true,
        display: true,
      };
    });

// 수량 칸 비교용 — 빈 값(null·'')은 같은 것으로 본다.
const qty = (v: unknown): number | null =>
  v === null || v === undefined || v === '' ? null : Number(v);

// 저장 칸 1건 — SP P_DATA JSON 배열 원소(PK 6 + 수량). END_CUSTOMER 빈 값은 SP 가 '/' 로 바꾼다.
//   DEMAND_TYPE 없음 = FCST_ADJ(SP 기본). 조정 사유 칸은 DEMAND_TYPE 'ADJ Reason' + ADJ_REASON.
interface AdjCell {
  DIVISION_ID: string;
  YYYYMM: string;
  MDM_CODE: string;
  END_CUSTOMER: string;
  TARGET_YYYYMM: string;
  QTY_UNIT_CODE: string;
  DEMAND_QTY: string;
  DEMAND_TYPE?: string;
  ADJ_REASON?: string;
}

// 조정 사유 행 — SP 가 Measure 값 'ADJ Reason' 으로 내려 주고(조회·저장 동일 리터럴, PKG_DMF0084 실측 2026-12-17),
//   원본 값은 월 칸 이름 + '_REASON' 칸에 둔다.
const REASON_TYPE = 'ADJ Reason';
const REASON_SUFFIX = '_REASON';

// 자동 계산 Measure — 조정 수량 입력 시 Model = 일반 + 보증, Total = Model + 조정(스펙 4번).
//   SAVE SP 는 수량 계산을 하지 않고 받은 값을 그대로 저장하므로 계산한 Model·Total 칸도 함께 보낸다.
const DT = {
  WARRANTY: 'FCST_WARRANTY',
  GENERAL: 'FCST_GENERAL',
  MODEL: 'FCST_MODEL',
  ADJ: 'FCST_ADJ',
  TOTAL: 'FCST_TOTAL',
} as const;
const CALC_TYPES: string[] = [DT.MODEL, DT.TOTAL];

// 한 묶음(GROUP_KEY)·한 달(col)의 Model·Total 을 다시 계산해 행에 쓴다(조회 직후 전체 + 조정 칸 편집 시).
//   보증·일반이 둘 다 빈 달은 Model 원래 값을 쓰고, Model 도 비면 Total 은 그대로 둔다(AI 가 Total 만 준 달).
const recalcMonth = (items: AdjRow[], groupKey: string, col: string) => {
  const find = (dt: string) =>
    items.find(r => r.GROUP_KEY === groupKey && s(r.DEMAND_TYPE) === dt);
  const modelRow = find(DT.MODEL);
  const totalRow = find(DT.TOTAL);
  const warranty = qty(find(DT.WARRANTY)?.[col]);
  const general = qty(find(DT.GENERAL)?.[col]);
  const model =
    warranty === null && general === null ? qty(modelRow?.[col]) : (warranty ?? 0) + (general ?? 0);
  if (model === null) return;
  if (modelRow) modelRow[col] = model;
  if (totalRow) totalRow[col] = model + (qty(find(DT.ADJ)?.[col]) ?? 0);
};

// 'YYYYMM' + n개월 → 'YYYYMM' (SP 의 ADD_MONTHS(시작, 13) 기본 끝 달과 같은 계산).
const addMonths = (yyyymm: string, n: number): string => {
  const total = Number(yyyymm.slice(0, 4)) * 12 + Number(yyyymm.slice(4, 6)) - 1 + n;
  return `${Math.floor(total / 12)}${String((total % 12) + 1).padStart(2, '0')}`;
};

const EMPTY_CONDITION ={ oem: 'ALL', bizType: 'ALL', from: '', to: '' };

interface AiModelAdjModalProps {
  open: boolean;
  modalClose: () => void;
  filters: { divisionId: string; yyyymmdd: string };
  weekLabel: string; // 기준주차 표시 문구 — 부모 콤보의 NAME('YYYY-MM-DD (W##)')
  initialBizType: string; // 부모 헤더에 선택된 Biz Type('ALL' | 콤마 CODE) — 열 때 초기값
  initialOem: string; // 부모 헤더에 선택된 OEM('ALL' | 콤마 CODE) — 열 때 초기값
}

export const AiModelAdjModal = ({
  open,
  modalClose,
  filters,
  weekLabel,
  initialBizType,
  initialOem,
}: AiModelAdjModalProps) => {
  const { t } = useTranslation();
  const gridRef = useRef<FlexGrid>(undefined);

  // OEM·Biz Type·Period — draft(선택) / applied(Search 시 반영). 열 때마다 부모 헤더의 Biz Type·
  //   OEM 을 받고 Period 는 SP 기본 기간으로 초기화한다(POP-08). 열리는 렌더에서 바로 맞춘다 —
  //   effect 로 하면 첫 렌더가 지난 조건으로 한 번 조회해 버린다.
  const [draft, setDraft] = useState(EMPTY_CONDITION);
  const [applied, setApplied] = useState(EMPTY_CONDITION);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      const init = { ...EMPTY_CONDITION, bizType: initialBizType, oem: initialOem };
      setDraft(init);
      setApplied(init);
    }
  }

  // Div 콤보 = 부모 헤더와 같은 콤보(useDivisionOptions). 값은 부모에서 선택한 Div(filters.divisionId).
  const divOptions = useDivisionOptions();
  // OEM 콤보 = 부모 헤더와 같은 정의(EndCustomerByDivisionDept, @divisionId=선택한 Div, @deptId=ALL).
  const [bizTypes, endCustomers, adjReasons] = useTabComboQueries({
    filters: [
      { comboId: COMBO.BIZ_TYPE, mnuId: MENU_ID },
      { comboId: COMBO.END_CUSTOMER, mnuId: MENU_ID, divisionId: filters.divisionId, deptId: 'ALL' },
      { comboId: COMBO.ADJ_REASON, mnuId: MENU_ID },
    ],
    enabled: open,
  });
  const reasonOptions = useMemo(
    () => (adjReasons ?? []).map(r => ({ label: s(r.NAME) || s(r.CODE), value: s(r.CODE) })),
    [adjReasons]
  );
  const bizTypeOptions = useMemo(
    () => (bizTypes ?? []).map(r => ({ label: s(r.NAME) || s(r.CODE), value: s(r.CODE) })),
    [bizTypes]
  );
  const oemOptions = useMemo(
    () => (endCustomers ?? []).map(r => ({ label: s(r.NAME) || s(r.CODE), value: s(r.CODE) })),
    [endCustomers]
  );

  // SP 인자 — applied 가 바뀔 때만 참조가 바뀐다(useTabProcQuery 의 filters 참조 규약).
  //   Biz Type·OEM 은 'ALL' 또는 콤마 CODE 를 그대로 넘긴다(SP 가 ALL·빈 값·다중을 처리).
  //   OEM = P_END_CUSTOMER(2026-12-09 SP 변경 — 기존 제품 P_NICK_NAME 대체).
  const titleFilters = useMemo(
    () => ({ ...filters, fromYyyymm: applied.from, toYyyymm: applied.to }),
    [filters, applied]
  );
  const dataFilters = useMemo(
    () => ({ ...titleFilters, bizType: applied.bizType, endCustomer: applied.oem }),
    [titleFilters, applied]
  );

  const { data: title } = useTabProcQuery<MENU_ID, typeof SHEETS.AI_MODEL_ADJ_TITLE>({
    menuId: MENU_ID,
    sheetName: SHEETS.AI_MODEL_ADJ_TITLE,
    tabId: MODAL_AI_MODEL_ADJ,
    filters: titleFilters,
    enabled: open && !!filters.yyyymmdd && !!filters.divisionId,
  });
  const { data, refetch } = useTabProcQuery<MENU_ID, typeof SHEETS.AI_MODEL_ADJ>({
    menuId: MENU_ID,
    sheetName: SHEETS.AI_MODEL_ADJ,
    tabId: MODAL_AI_MODEL_ADJ,
    filters: dataFilters,
    enabled: open && !!filters.yyyymmdd && !!filters.divisionId,
  });

  const titleRows = useMemo(() => (title?.o_rc1 ?? []) as TitleRow[], [title]);
  const staticColumns = useMemo(
    () => [...toFixedColumns(titleRows, t), ...toMonthColumns(titleRows)],
    [t, titleRows]
  );

  // Period 표시값 — SP 기본 규칙 그대로(P_FROM_YYYYMM·P_TO_YYYYMM):
  //   시작 빈 값 = AI 결과 기준년월, 끝 빈 값 = 시작 + 13개월. 빈 값은 그대로 SP 로 보내 같은 기본값을 쓴다.
  //   AI 결과 기준년월은 SP 가 정한다 — 빈 Period 조회 결과의 YYYYMM(데이터 행) 또는 헤더 첫 월 칸.
  //   기준주차 달 이하 AI 결과가 없으면(SP 빈 결과) 기준주차의 달을 시작으로 보여 준다(사용자 지시 2026-12-07,
  //   예: W48 2026-11-23 → 2026-11 ~ 2027-12).
  const aiYyyymm =
    s((data?.o_rc1 as AdjRow[] | undefined)?.[0]?.YYYYMM) ||
    s(titleRows.find(r => s(r.SMALL_CLASS_LABEL_NAME))?.SMALL_CLASS_LABEL_NAME).replace('-', '');
  const periodFrom = draft.from || aiYyyymm || filters.yyyymmdd.slice(0, 6);
  const periodTo = draft.to || (periodFrom ? addMonths(periodFrom, 13) : '');

  // 행 가공 — ROW_IDX = 원본(o_rc1) 위치(저장 시 편집값을 원본 값과 비교), GROUP_KEY = 병합 묶음 키.
  //   조정 사유 행(DEMAND_TYPE 'ADJ Reason')은 원본 '유형^Comment' 이 M_YYYYMM_REASON(숨김)에 오고 수량 칸
  //   M_YYYYMM 은 빈 칸이다(SP 실측 2026-12-11). 수량 칸에 표시 문구를 넣어 보이게 한다(엑셀도 이 문구).
  //   사유 목록이 늦게 와도 표시 문구가 맞도록 목록에 따라 다시 만든다(목록은 열 때 함께 와 편집 전이다).
  const sourceRows = useMemo(() => (data?.o_rc1 ?? []) as AdjRow[], [data]);
  //   Model·Total 은 조회 직후에도 보증·일반·조정으로 다시 계산해 보여 준다(저장은 조정 칸을 바꾼 달만 — collectChangedCells).
  const rows = useMemo(() => {
    const built = sourceRows.map((r, i) => {
      const row: AdjRow = {
        ...r,
        ROW_IDX: i,
        GROUP_KEY: `${s(r.END_CUSTOMER)}|${s(r.MDM_CODE)}|${s(r.QTY_UNIT_CODE)}`,
      };
      if (s(r.DEMAND_TYPE) === REASON_TYPE) {
        Object.keys(r)
          .filter(k => k.endsWith(REASON_SUFFIX))
          .forEach(k => {
            row[k.slice(0, -REASON_SUFFIX.length)] = reasonDisplay(s(r[k]), reasonOptions);
          });
      }
      return row;
    });
    const monthCols = Object.keys(sourceRows[0] ?? {}).filter(
      k => k.startsWith('M_') && !k.endsWith(REASON_SUFFIX)
    );
    new Set(built.map(r => s(r.GROUP_KEY))).forEach(groupKey =>
      monthCols.forEach(col => recalcMonth(built, groupKey, col))
    );
    return built;
    // open — 다시 열 때 새 사본으로 만든다(조회 캐시가 같으면 닫기 전 편집값이 남아 보이므로).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceRows, reasonOptions, open]);
  const [reasonEdit, setReasonEdit] = useState<{ item: AdjRow; col: string; month: string }>();

  // 사유 칸 — 공용 그리드 팝업 칸 표시(wj-cell-popup: 오른쪽 팝업 아이콘 + 포인터 커서)를 그대로 쓴다.
  //   공용 DataGrid 의 formatItem 이 이 클래스를 매번 다시 판정하므로, 그 뒤에 붙도록 그리드가 뜬 뒤 등록한다.
  useEffect(() => {
    const grid = gridRef.current;
    if (!open || !grid) return;
    const handler = (_: unknown, e: FormatItemEventArgs) => {
      if (e.panel.cellType !== CellType.Cell) return;
      const item = e.panel.rows[e.row]?.dataItem as AdjRow | undefined;
      const col = e.panel.columns[e.col]?.binding ?? '';
      if (!item || s(item.DEMAND_TYPE) !== REASON_TYPE || !col.startsWith('M_')) return;
      e.cell.classList.add('wj-cell-popup');
      // 사유 칸도 입력 가능한 칸이므로 수정가능 셀 배경(노란색)을 입힌다 — 읽기전용 그리드면 입히지 않는다(공용 판정과 동일).
      if (!e.panel.grid.isReadOnly) e.cell.classList.add('wj-cell-editable');
      // 사유를 바꾼 칸은 수량 칸과 같은 수정 표시(빨간 글씨, 공용 EditTracker 의 cell-changed)를 붙인다 —
      //   사유는 팝업으로 넣어 EditTracker 를 거치지 않으므로 원본(M_YYYYMM_REASON)과 직접 비교한다.
      const origin = sourceRows[Number(item.ROW_IDX)] ?? {};
      if (s(item[col + REASON_SUFFIX]) !== s(origin[col + REASON_SUFFIX])) {
        e.cell.classList.add('cell-changed');
      }
    };
    grid.formatItem.addHandler(handler);
    grid.invalidate();
    return () => grid.formatItem.removeHandler(handler);
  }, [open, rows, sourceRows]);

  // 사유 행의 월 칸 더블클릭 → 사유 입력 팝업. 사유 행은 EDIT_FLAG 'N' 이라 그리드 편집기는 열리지 않는다.
  const handleGridDblClick = (e: MouseEvent) => {
    const grid = gridRef.current;
    if (!grid || grid.isReadOnly) return;
    const ht = grid.hitTest(e);
    if (ht.row < 0 || ht.col < 0) return;
    const item = grid.rows[ht.row]?.dataItem as AdjRow | undefined;
    const col = grid.columns[ht.col]?.binding ?? '';
    if (!item || s(item.DEMAND_TYPE) !== REASON_TYPE || !col.startsWith('M_')) return;
    setReasonEdit({ item, col, month: s(grid.columns[ht.col]?.header) });
  };

  // 사유 칸(팝업 칸) 클릭 → 사유 입력 팝업.
  const handleGridClick = (e: MouseEvent) => {
    if ((e.target as HTMLElement | null)?.closest('.wj-cell-popup')) handleGridDblClick(e);
  };

  // 입력 반영 — 원본 칸(M_YYYYMM_REASON)과 표시 칸(M_YYYYMM)을 함께 바꾼다. 저장은 Save 버튼에서.
  const handleReasonConfirm = (raw: string) => {
    if (!reasonEdit) return;
    const { item, col } = reasonEdit;
    item[col + REASON_SUFFIX] = raw;
    item[col] = reasonDisplay(raw, reasonOptions);
    gridRef.current?.invalidate();
    setReasonEdit(undefined);
  };

  // 조정 칸 편집·붙여넣기 → 같은 묶음(GROUP_KEY)·같은 달의 Model·Total 다시 계산.
  const handleAdjEdit = (grid: FlexGrid, e: CellRangeEventArgs) => {
    const item = grid.rows[e.row]?.dataItem as AdjRow | undefined;
    const col = grid.columns[e.col]?.binding ?? '';
    if (!item || s(item.DEMAND_TYPE) !== DT.ADJ || !col.startsWith('M_')) return;
    recalcMonth((grid.collectionView?.items ?? []) as AdjRow[], s(item.GROUP_KEY), col);
    grid.invalidate();
  };

  // 새 참조로 넣는다 — 같은 조건이어도 useTabProcQuery 가 캐시를 비우고 다시 조회한다.
  const handleSearch = () => setApplied({ ...draft });

  // 바뀐 칸 수집 — FCST_ADJ 행(EDIT_FLAG 'Y')의 수량 칸, 조정 사유 행의 사유 칸 중 원본과 다른 칸만.
  //   사유 칸은 DEMAND_TYPE 'ADJ Reason' + ADJ_REASON('유형^Comment', 빈 값 = 지움)으로 보낸다 — SP 가 같은 키
  //   FCST_ADJ 행의 ADJ_REASON 만 바꾸고 수량은 그대로 둔다(SP 실측 2026-12-11).
  const collectChangedCells = (): AdjCell[] => {
    const monthCols = staticColumns.filter(c => c.colNm.startsWith('M_')).map(c => c.colNm);
    const items = (gridRef.current?.collectionView?.items ?? rows) as AdjRow[];
    // 조정 칸을 바꾼 묶음·달 — Model·Total 은 이 칸만 보낸다. 조회 직후 다시 계산된 값은 화면 표시용이라
    //   손대지 않은 달까지 DB 를 덮어쓰지 않게 한다.
    const adjChanged = new Set(
      items
        .filter(item => s(item.DEMAND_TYPE) === DT.ADJ)
        .flatMap(item => {
          const origin = sourceRows[Number(item.ROW_IDX)] ?? {};
          return monthCols
            .filter(col => qty(item[col]) !== qty(origin[col]))
            .map(col => `${s(item.GROUP_KEY)}|${col}`);
        })
    );
    return items.flatMap(item => {
      const origin = sourceRows[Number(item.ROW_IDX)] ?? {};
      const key = (col: string) => ({
        DIVISION_ID: s(item.DIVISION_ID),
        YYYYMM: s(item.YYYYMM),
        MDM_CODE: s(item.MDM_CODE),
        END_CUSTOMER: s(item.END_CUSTOMER),
        TARGET_YYYYMM: col.slice(2),
        QTY_UNIT_CODE: s(item.QTY_UNIT_CODE),
      });
      if (s(item.DEMAND_TYPE) === REASON_TYPE) {
        return monthCols
          .filter(col => s(item[col + REASON_SUFFIX]) !== s(origin[col + REASON_SUFFIX]))
          .map(col => ({
            ...key(col),
            DEMAND_TYPE: REASON_TYPE,
            DEMAND_QTY: '',
            ADJ_REASON: s(item[col + REASON_SUFFIX]),
          }));
      }
      // 자동 계산된 Model·Total 행은 DEMAND_TYPE 을 붙여 보낸다(없으면 SP 가 FCST_ADJ 로 본다).
      const calcType = CALC_TYPES.includes(s(item.DEMAND_TYPE)) ? s(item.DEMAND_TYPE) : '';
      if (s(item.EDIT_FLAG) !== 'Y' && !calcType) return [];
      return monthCols
        .filter(
          col =>
            qty(item[col]) !== qty(origin[col]) &&
            (!calcType || adjChanged.has(`${s(item.GROUP_KEY)}|${col}`))
        )
        .map(col => ({
          ...key(col),
          ...(calcType ? { DEMAND_TYPE: calcType } : {}),
          DEMAND_QTY: qty(item[col]) === null ? '' : String(qty(item[col])),
        }));
    });
  };

  // 저장 실패 문구 — SAVE SP 검증 실패는 CODE '-1' · MSG 고정('ERR_RTN: - Validation Check') ·
  //   EVENT = '메시지코드^추가문구'(TO-BE 저장 결과 규약, SP 실측 2026-12-07). 코드를 번역하고 추가문구는
  //   '{0}' 이 있으면 치환, 없으면 줄을 바꿔 잇는다. EVENT 가 없으면(SQL 예외 등) 오류 메시지 그대로.
  const saveErrorText = (e: unknown): string => {
    const rawEvent = e instanceof Error ? (e.cause as { EVENT?: unknown } | undefined)?.EVENT : undefined;
    const event = typeof rawEvent === 'string' ? rawEvent : '';
    const [code, ...rest] = event.split('^');
    const detail = rest.join('^').trim();
    if (/^MSG\d+$/.test(code)) {
      const body = t(code, code);
      if (body.includes('{0}')) return body.replace('{0}', detail);
      return detail ? `${body}\n${detail}` : body;
    }
    return (e instanceof Error && e.message) || t('MSG00003', '_저장에 실패하였습니다.');
  };

  const handleSave = async () => {
    gridRef.current?.finishEditing();
    const { setAlert, setToast } = useMessageStore.getState();
    const cells = collectChangedCells();
    if (!cells.length) {
      void setAlert({ type: 'alert', content: t('MSG00004', '_수정한 내용이 없습니다.') });
      return;
    }
    const ok = await setAlert({
      type: 'confirm',
      content: t('MSG00001', '_수정한 내용을 저장하시겠습니까?'),
    });
    if (!ok) return;
    try {
      // SP 거부(O_RESULT_CURSOR.CODE != 0)는 응답 인터셉터가 throw 한다(cause = 결과 행).
      await apiClient.post(`/${MENU_ID}/${SHEETS.AI_MODEL_ADJ}/SAVE/call-proc`, {
        data: JSON.stringify(cells),
      });
      setToast({ type: 'success', message: t('MSG00002', '_성공적으로 저장되었습니다!') });
      void refetch();
    } catch (e) {
      void setAlert({ type: 'alert', content: saveErrorText(e) });
    }
  };

  // 닫기(Close·X) — 저장 안 한 조정 수량·사유가 있으면 확인 후 닫는다(공통 닫기 문구 MSG00703).
  const handleClose = async () => {
    gridRef.current?.finishEditing();
    if (collectChangedCells().length) {
      const ok = await useMessageStore.getState().setAlert({
        type: 'confirm',
        content: t('MSG00703', '_작업중인 데이터가 있습니다. 이 화면을 닫으시겠습니까?'),
      });
      if (!ok) return;
    }
    modalClose();
  };

  return (
    <CustomDialog
      // CustomDialog 는 size·height 를 1.5배로 그린다 — 실제 약 1350 x 630px.
      size={900}
      height={420}
      position='basic'
      open={open}
      title={AI_MODEL_ADJ_LABEL}
      handleClose={() => void handleClose()}
      customContentArea={
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 1, p: 1 }}>
          <Box sx={{ flexShrink: 0 }}>
            <SearchArea
              searchButtonLabel={t(...LBL.search)}
              onSearch={handleSearch}
              conditions={
                <>
                  {/* 순서: Div > 기준주차 > OEM(2026-12-09 제품에서 변경) > Biz Type > Period (사용자 지시 2026-12-04). Div·기준주차는
                      표시 전용(비활성). 각 FormItem 에 commonStyles.formItem 을 단다 — 공통 PeriodField 가 같은
                      클래스(라벨 열 140px)를 쓰므로 빼면 Period 만 라벨·입력 위치가 어긋난다. 한 줄 3개(각 4칸) —
                      Period 칸 최소폭(388)이 같은 열 칸을 늘리므로 팝업 폭(약 1350px)과 함께 맞춘 배치다. */}
                  <Grid size={4}>
                    <FormItem
                      className={commonStyles.formItem}
                      label={t(...LBL.div)}
                      labelAlign='right'
                      render={() => (
                        <CustomDropdown
                          disabled
                          isInput={false}
                          value={filters.divisionId}
                          options={divOptions}
                          onChange={() => undefined}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={4}>
                    <FormItem
                      className={commonStyles.formItem}
                      label={t(...LBL.baseMonth)}
                      labelAlign='right'
                      render={() => <InputField fullWidth disabled value={weekLabel} />}
                    />
                  </Grid>
                  <Grid size={4}>
                    <FormItem
                      className={commonStyles.formItem}
                      label={t(...LBL.oem)}
                      labelAlign='right'
                      render={() => (
                        <CustomDropdown
                          multiple
                          allOption
                          useClearIcon
                          limitTags={1}
                          value={draft.oem}
                          options={oemOptions}
                          onChange={(_, value) => setDraft(prev => ({ ...prev, oem: value }))}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={4}>
                    <FormItem
                      className={commonStyles.formItem}
                      label={t(...LBL.bizType)}
                      labelAlign='right'
                      render={() => (
                        <CustomDropdown
                          multiple
                          allOption
                          useClearIcon
                          limitTags={1}
                          value={draft.bizType}
                          options={bizTypeOptions}
                          onChange={(_, value) => setDraft(prev => ({ ...prev, bizType: value }))}
                        />
                      )}
                    />
                  </Grid>
                  {/* 공통 PeriodField(월 모드, YYYYMM) — SP fromYyyymm·toYyyymm. Search 시 반영. */}
                  <PeriodField
                    gridSize={4}
                    mode='month'
                    start={periodFrom}
                    end={periodTo}
                    onChange={(from, to) => setDraft(prev => ({ ...prev, from, to }))}
                  />
                </>
              }
            />
          </Box>
          <Box sx={{ flex: 1, minHeight: 0 }}>
            <DataGrid
              gridRef={gridRef}
              headersVisibility={HeadersVisibility.Column}
              // 셀 병합 — OEM·제품·Biz Type 을 모델 묶음(GROUP_KEY) 안에서 세로로 합친다.
              allowMerging={AllowMerging.All}
              staticColumns={staticColumns}
              itemsSource={rows as never}
              dblClick={handleGridDblClick}
              click={handleGridClick}
              cellEditEnded={handleAdjEdit}
              pastedCell={handleAdjEdit}
              // 조정 칸 Undo 시 Model·Total 도 되돌린 값으로 다시 계산(결정적 계산이라 안전).
              reapplyEditOnUndo
            />
            {reasonEdit && (
              <AdjReasonEditModal
                title={`${REASON_TYPE} (${reasonEdit.month})`}
                options={reasonOptions}
                initial={s(reasonEdit.item[reasonEdit.col + REASON_SUFFIX])}
                onClose={() => setReasonEdit(undefined)}
                onConfirm={handleReasonConfirm}
              />
            )}
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, flexShrink: 0 }}>
            {/* Excel(스펙 grid-1 속성 '엑셀: 사용') — 다른 팝업과 같은 아이콘 버튼 + 공용 GridAction.excelDownload. */}
            <Button
              appearance='outlined'
              priority='normal'
              size='medium'
              title={t('LBL00670', 'Excel')}
              iconComponent={<FileExceldownloadIcon />}
              onClick={() => {
                if (gridRef.current) void GridAction.excelDownload(gridRef.current as never, AI_MODEL_ADJ_LABEL);
              }}
            />
            <Button
              appearance='contained'
              priority='primary'
              size='medium'
              buttonLabel={t('LBL00111', '_Save')}
              onClick={() => void handleSave()}
            />
            <Button
              appearance='outlined'
              priority='normal'
              size='medium'
              buttonLabel={t(...LBL.close)}
              onClick={() => void handleClose()}
            />
          </Box>
        </Box>
      }
    />
  );
};
