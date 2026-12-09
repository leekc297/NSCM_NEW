// AI Model 조정 팝업 — 스펙 'AI Model 조정' 시트(11/30 변경). 헤더 [AI Model조정] 버튼으로 연다.
//   헤더 = P_DMF0084_GET_AI_MODEL_ADJ_TITLE 의 Period 월 칸(연도 그룹 / 월). 고정 칸은 FIXED_COLUMNS.
//   데이터 = P_DMF0084_GET_AI_MODEL_ADJ(Model × MDM × 단위마다 구분 8행, 월 가로).
//   편집: FCST_ADJ 행(EDIT_FLAG='Y')의 월 칸만 — 월 칸을 OPTIONAL 로 두고 행 EDIT_FLAG 'N' 은
//     공통 판정(GridUtils.isEditableCell)이 막는다.
//   조회조건: Div·기준주차는 부모 값 표시. 제품(nickName)·Biz Type(bizType, 콤보 CODE)·Period(fromYyyymm·
//     toYyyymm)는 SP 인자로 서버에서 거른다(Search 시점 적용, PROC_M 실측 2026-12-07). Period 빈 값 = SP 기본
//     (AI 기준년월부터 14개월) — 처음 열 때 빈 값으로 조회하고 헤더 SP 의 월 범위를 Period 칸에 채운다.
//   저장: P_DMF0084_SAVE_AI_MODEL_ADJ — 바뀐 칸만 JSON 배열(CLOB data)로 보낸다. 사용자는 BE 가 sesUserId 로 주입.
import { AllowMerging, HeadersVisibility, type FlexGrid } from '@mescius/wijmo.grid';
import { PeriodField } from 'features/master/src/components';
import { useMemo, useRef, useState } from 'react';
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

// 팝업 쿼리 키 — 대시보드 탭 쿼리와 분리(POP-03). 서버로는 전달되지 않는다.
export const MODAL_AI_MODEL_ADJ = 'DMF0084_AI_MODEL_ADJ' as const;
export type MODAL_AI_MODEL_ADJ = typeof MODAL_AI_MODEL_ADJ;

type TitleRow = Record<string, string | number | null | undefined>;
type AdjRow = Record<string, unknown>;

const s = (v: unknown): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';
const align = (v: unknown): 'L' | 'R' | 'C' => (v === 'L' || v === 'R' ? v : 'C');

// 그리드 구성 — 스펙 예시 표(OEM | 제품 | Biz Type | Measure | 연도 그룹 / 월). 사용자 확인 2026-12-04.
//   고정 칸은 화면이 정한다(TITLE 의 고정 칸 메타 MODEL·MDM_CODE·QTY_UNIT_CODE 는 표 구성과 달라 쓰지 않는다).
//   GROUP_KEY(숨김, 맨 앞) = 모델 × MDM × 단위 — 공용 병합(CustomMergeManager)은 왼쪽 누적 키로 같은지
//     보므로, 이 키를 맨 앞에 둬야 OEM·제품·Biz Type 이 모델 묶음(8행) 안에서만 세로 병합된다.
//     (같은 OEM 의 다른 제품끼리는 병합되지 않는다 — 스펙 예시와 같음.) 같은 이유로 No 컬럼은 두지 않는다.
const FIXED_COLUMNS = (t: (code: string, fb: string) => string): RawFlexGridColumnConfig[] => [
  { colNm: 'GROUP_KEY', colLblNm: 'GROUP_KEY', visible: false, display: true },
  { colNm: 'END_CUSTOMER', colLblNm: t(...LBL.oem), colWth: 80, horzAlgnCd: 'L', visible: true, display: true },
  { colNm: 'PRODUCT', colLblNm: t(...LBL.product), colWth: 110, horzAlgnCd: 'L', visible: true, display: true },
  { colNm: 'BIZ_TYPE', colLblNm: t(...LBL.bizType), colWth: 80, horzAlgnCd: 'L', visible: true, display: true },
  { colNm: 'DEMAND_TYPE', colLblNm: t(...LBL.measure), colWth: 130, horzAlgnCd: 'L', visible: true, display: true },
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
interface AdjCell {
  DIVISION_ID: string;
  YYYYMM: string;
  MDM_CODE: string;
  END_CUSTOMER: string;
  TARGET_YYYYMM: string;
  QTY_UNIT_CODE: string;
  DEMAND_QTY: string;
}

// 'YYYYMM' + n개월 → 'YYYYMM' (SP 의 ADD_MONTHS(시작, 13) 기본 끝 달과 같은 계산).
const addMonths = (yyyymm: string, n: number): string => {
  const total = Number(yyyymm.slice(0, 4)) * 12 + Number(yyyymm.slice(4, 6)) - 1 + n;
  return `${Math.floor(total / 12)}${String((total % 12) + 1).padStart(2, '0')}`;
};

const EMPTY_CONDITION ={ product: 'ALL', bizType: 'ALL', from: '', to: '' };

interface AiModelAdjModalProps {
  open: boolean;
  modalClose: () => void;
  filters: { divisionId: string; yyyymmdd: string };
  weekLabel: string; // 기준주차 표시 문구 — 부모 콤보의 NAME('YYYY-MM-DD (W##)')
  productOptions: string[]; // 제품(NickName) — 부모의 DM_AS_FCST_NICK_NAME 목록
  initialBizType: string; // 부모 헤더에 선택된 Biz Type('ALL' | 콤마 CODE) — 열 때 초기값
}

export const AiModelAdjModal = ({
  open,
  modalClose,
  filters,
  weekLabel,
  productOptions,
  initialBizType,
}: AiModelAdjModalProps) => {
  const { t } = useTranslation();
  const gridRef = useRef<FlexGrid>(undefined);

  // 제품·Biz Type·Period — draft(선택) / applied(Search 시 반영). 열 때마다 부모 헤더의 Biz Type 을
  //   받고 제품은 전체·Period 는 SP 기본 기간으로 초기화한다(POP-08). 열리는 렌더에서 바로 맞춘다 —
  //   effect 로 하면 첫 렌더가 지난 조건으로 한 번 조회해 버린다.
  const [draft, setDraft] = useState(EMPTY_CONDITION);
  const [applied, setApplied] = useState(EMPTY_CONDITION);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      const init = { ...EMPTY_CONDITION, bizType: initialBizType };
      setDraft(init);
      setApplied(init);
    }
  }

  const [bizTypes] = useTabComboQueries({
    filters: [{ comboId: COMBO.BIZ_TYPE, mnuId: MENU_ID }],
    enabled: open,
  });
  const bizTypeOptions = useMemo(
    () => (bizTypes ?? []).map(r => ({ label: s(r.NAME) || s(r.CODE), value: s(r.CODE) })),
    [bizTypes]
  );
  const productDropdownOptions = useMemo(
    () => productOptions.map(p => ({ label: p, value: p })),
    [productOptions]
  );

  // SP 인자 — applied 가 바뀔 때만 참조가 바뀐다(useTabProcQuery 의 filters 참조 규약).
  //   제품·Biz Type 은 'ALL' 또는 콤마 CODE 를 그대로 넘긴다(SP 가 ALL·빈 값·다중을 처리).
  const titleFilters = useMemo(
    () => ({ ...filters, fromYyyymm: applied.from, toYyyymm: applied.to }),
    [filters, applied]
  );
  const dataFilters = useMemo(
    () => ({ ...titleFilters, bizType: applied.bizType, nickName: applied.product }),
    [titleFilters, applied]
  );

  const { data: title } = useTabProcQuery<MENU_ID, typeof SHEETS.AI_MODEL_ADJ_TITLE>({
    menuId: MENU_ID,
    sheetName: SHEETS.AI_MODEL_ADJ_TITLE,
    tabId: MODAL_AI_MODEL_ADJ,
    filters: titleFilters,
    enabled: open && !!filters.yyyymmdd,
  });
  const { data, refetch } = useTabProcQuery<MENU_ID, typeof SHEETS.AI_MODEL_ADJ>({
    menuId: MENU_ID,
    sheetName: SHEETS.AI_MODEL_ADJ,
    tabId: MODAL_AI_MODEL_ADJ,
    filters: dataFilters,
    enabled: open && !!filters.yyyymmdd,
  });

  const titleRows = useMemo(() => (title?.o_rc1 ?? []) as TitleRow[], [title]);
  const staticColumns = useMemo(
    () => [...FIXED_COLUMNS(t), ...toMonthColumns(titleRows)],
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

  // 행 가공 — 제품 = Model(ITEM_KEY) 끝 '_' + 제품명(배치 PR_DM_ANL_DMD_AS_FCST 매칭 규칙과 같음),
  //   제품 목록에 없으면 첫 '_' 뒤. Biz Type 은 SP 가 이름(Cell·Pack·Module)으로 준다.
  //   ROW_IDX = 원본(o_rc1) 위치 — 저장 시 편집값을 원본 값과 비교한다.
  const sourceRows = useMemo(() => (data?.o_rc1 ?? []) as AdjRow[], [data]);
  const rows = useMemo(() => {
    const productOf = (model: string): string => {
      const upper = model.toUpperCase();
      return (
        productOptions.find(p => upper.endsWith(`_${p.toUpperCase()}`)) ??
        model.slice(model.indexOf('_') + 1)
      );
    };
    return sourceRows.map((r, i) => ({
      ...r,
      ROW_IDX: i,
      GROUP_KEY: `${s(r.MODEL)}|${s(r.MDM_CODE)}|${s(r.QTY_UNIT_CODE)}`,
      PRODUCT: productOf(s(r.MODEL)),
    }));
  }, [sourceRows, productOptions]);

  // 새 참조로 넣는다 — 같은 조건이어도 useTabProcQuery 가 캐시를 비우고 다시 조회한다.
  const handleSearch = () => setApplied({ ...draft });

  // 바뀐 칸 수집 — FCST_ADJ 행(EDIT_FLAG 'Y')의 월 칸 중 원본과 값이 다른 칸만.
  const collectChangedCells = (): AdjCell[] => {
    const monthCols = staticColumns.filter(c => c.colNm.startsWith('M_')).map(c => c.colNm);
    const items = (gridRef.current?.collectionView?.items ?? rows) as AdjRow[];
    return items.flatMap(item => {
      if (s(item.EDIT_FLAG) !== 'Y') return [];
      const origin = sourceRows[Number(item.ROW_IDX)] ?? {};
      return monthCols
        .filter(col => qty(item[col]) !== qty(origin[col]))
        .map(col => ({
          DIVISION_ID: s(item.DIVISION_ID),
          YYYYMM: s(item.YYYYMM),
          MDM_CODE: s(item.MDM_CODE),
          END_CUSTOMER: s(item.END_CUSTOMER),
          TARGET_YYYYMM: col.slice(2),
          QTY_UNIT_CODE: s(item.QTY_UNIT_CODE),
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

  return (
    <CustomDialog
      // CustomDialog 는 size·height 를 1.5배로 그린다 — 실제 약 1350 x 630px.
      size={900}
      height={420}
      position='basic'
      open={open}
      title={AI_MODEL_ADJ_LABEL}
      handleClose={modalClose}
      customContentArea={
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 1, p: 1 }}>
          <Box sx={{ flexShrink: 0 }}>
            <SearchArea
              searchButtonLabel={t(...LBL.search)}
              onSearch={handleSearch}
              conditions={
                <>
                  {/* 순서: Div > 기준주차 > 제품 > Biz Type > Period (사용자 지시 2026-12-04). Div·기준주차는
                      표시 전용(비활성). 각 FormItem 에 commonStyles.formItem 을 단다 — 공통 PeriodField 가 같은
                      클래스(라벨 열 140px)를 쓰므로 빼면 Period 만 라벨·입력 위치가 어긋난다. 한 줄 3개(각 4칸) —
                      Period 칸 최소폭(388)이 같은 열 칸을 늘리므로 팝업 폭(약 1350px)과 함께 맞춘 배치다. */}
                  <Grid size={4}>
                    <FormItem
                      className={commonStyles.formItem}
                      label={t(...LBL.div)}
                      labelAlign='right'
                      render={() => <InputField fullWidth disabled value={filters.divisionId} />}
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
                      label={t(...LBL.product)}
                      labelAlign='right'
                      render={() => (
                        <CustomDropdown
                          multiple
                          allOption
                          useClearIcon
                          limitTags={1}
                          value={draft.product}
                          options={productDropdownOptions}
                          onChange={(_, value) => setDraft(prev => ({ ...prev, product: value }))}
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
            />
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
              onClick={modalClose}
            />
          </Box>
        </Box>
      }
    />
  );
};
