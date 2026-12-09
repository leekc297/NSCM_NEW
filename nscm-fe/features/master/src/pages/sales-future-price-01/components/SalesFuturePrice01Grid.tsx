import { toggleClass } from '@mescius/wijmo';
import {
  AllowMerging,
  CellRange,
  CellType,
  DataMap,
  type FlexGrid as FlexGridType,
  type FormatItemEventArgs,
  type GridPanel,
  MergeManager,
} from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { type MutableRefObject, useCallback, useEffect, useMemo, useRef, type Ref } from 'react';

import { CELL_CONTROL_TYPE, CELL_INPUT_EDIT_TYPE } from '@foundation/constants';
import type { FlexGridColumnConfig, RawFlexGridColumnConfig } from '@foundation/models';
import type { EditTracker } from '@foundation/utils';
import { DataGrid } from '@shared/components';
import { useMessageStore } from '@shared/stores';

import {
  BUCKET_TYPE,
  DIVISION,
  GRID_CASCADE_CLEAR,
  MAIN_COLUMNS,
  MENU_ID,
  MSG,
  SHEETS,
  TITLESET_COLUMN_TYPE,
  TITLESET_SHEET,
} from '../sales-future-price-01.constants';
import type { FuturePriceRow } from '../sales-future-price-01.types';
import styles from '../SalesFuturePrice01.module.scss';
import {
  currencyCodesFromRateMap,
  type ExchangeRateMap,
  getExchangeRate,
  isExchangeTargetMeasure,
} from '../salesPriceExchange';
import type { MeasureMeta } from '../useSalesFuturePrice01Store';
import {
  applyStaticCellBackground,
  groupKeyOf,
  isOverRangeCell,
  originalGroupKeyOf,
} from '../utils/grid.util';
import {
  deriveEndCustomer,
  isAutoMappedColumn,
  stripEndCustomerComboBinding,
} from '../utils/salesPriceAutoMap';

interface Props {
  rows: FuturePriceRow[];
  gridRef: Ref<FlexGridType<FuturePriceRow>>;
  // ⭐ F4 Filter — 공용 DataGrid 가 만든 FlexGridFilter 를 받는 ref. filterApplied 시
  //   헤더높이/LOC backcolor 재적용(invalidate(true)→updatedLayout) → 머지헤더/높이 충돌 없이 활성 (2026-06-28).
  gridFilterRef?: MutableRefObject<FlexGridFilter | undefined>;
  // F7 Save(편집행 'U') — 변경 셀 추적 (EditTracker.getOriginalValues()). 비-insert 행 자동 CRUD_TYPE='M' 마킹.
  //   FuturePriceRow 는 WijmoRowItem 제약 위반(index sig) → EditTracker default generic 사용.
  editTrackerRef?: MutableRefObject<EditTracker | undefined>;
  onPopupCellDblClick?: (modalKey: string, row: FuturePriceRow) => void;
  divisionId?: string;
  // ⭐ 편집가능 division 게이트 (메타/LOOKUP 구동 — SalesFuturePrice01.tsx isEditableDivision).
  //   false = 편집제약 division → 동적 셀 편집불가(노랑 미표시) + beginningEdit 차단. 기본 true(호환).
  editable?: boolean;
  // 조회한 버전이 Current 인지 (AS-IS isCurVersion). false = 과거 버전 조회 → 셀 편집·붙여넣기 진입 차단(안내 없음,
  //   AS-IS EditButton `if(!isCurVersion) return` 과 동일) + 편집가능(노란) 표시 안 함. 기본 true(호환).
  //   종전에는 입력은 되고 Save 에서만 MSG00448 로 막혀 입력값이 버려졌다(통합테스트 지적 2026-10-08).
  isCurrentVersion?: boolean;
  bucketType?: BUCKET_TYPE;
  // ⭐ master hook §2.5 — admin SYS0004 UI Category Setup 동적 메타 (전체 속성 반영)
  staticColumns?: RawFlexGridColumnConfig[];
  staticMeasures?: MeasureMeta[];
  // Insert LOC 행 동적셀 편집 시 형제 measure 환율 재계산 연동용 (부모가 exchangeData 로 build).
  exchangeRateMap?: ExchangeRateMap;
  // ⭐ Sales Site → End Customer 자동 매핑 맵 (콤보 'SiteEndCustomerMapDMF0082', 부모가 division 단위로 fetch).
  //   신규행에서 Sales Site 콤보 변경 시 cellEditEnded 가 이 맵으로 END_CUSTOMER 를 파생한다.
  siteEndCustomerMap?: Map<string, string>;
  // 조회 기간 시간축 컬럼 키(W_/M_) — 부모가 시간축 SP(main/SPREAD_TITLE_DATE)로 받아 넘긴다.
  //   BE 가 NULL 컬럼을 응답에서 빼기 때문에 행 키만으로는 값 없는 주차 컬럼이 서지 않는다(utils/period.util).
  //   행 키와 합집합으로 쓴다 — 미지정/빈 배열이면 종전처럼 행 키만으로 컬럼을 만든다(시간축 조회 실패 시 폴백).
  periodBindings?: string[];
  // 신규 행 묶음의 고정 칸(Sales Site · Project · Model · Incoterms · FCST Type · Currency 등)을 고친 직후 부모에 알린다.
  //   부모가 키 6개가 다 찼는지 보고 Model Group 판가를 받아 가격 칸을 채운다(SalesFuturePrice01 fillInsertedGroupPrice).
  //   직접 입력 · 콤보 · 붙여넣기는 여기로 오고, Project · Model 팝업 선택은 부모 콜백이 직접 부른다.
  onInsertKeyEdited?: (groupId: string) => void;
}

// 조회된(기존) 행에서도 편집 가능한 고정 칸인지 — UI Category Setup 입력 구분 M(필수)/O(선택).
//   IM/IO 는 신규 행 전용, S 는 조회 전용. 자동 매핑 칸(Team/End Customer)과 팝업 칸은 기존 행에서 열지 않는다.
const isAlwaysEditableMeta = (meta: {
  binding?: string;
  _inputEditType?: string;
  _ctrlType?: string;
}): boolean =>
  (meta._inputEditType === CELL_INPUT_EDIT_TYPE.MANDATORY ||
    meta._inputEditType === CELL_INPUT_EDIT_TYPE.OPTIONAL) &&
  meta._ctrlType !== 'FPModal' &&
  meta._ctrlType !== 'FPTextModal' &&
  !isAutoMappedColumn(meta.binding ?? '');

// 통화 미설정 판정 — 빈 값과 '/' 를 같이 본다. 조회 SP(DMF0020_GET_SCM_MST_FUTURE_PRICE)가 빈 통화를
//   NVL(NULLIF(RTRIM(CURRENCY),''), '/') 로 내려주므로 '/' 도 통화가 없는 행이다(2026-11-10 사용자 확인).
const isCurrencyUnset = (v: unknown): boolean => {
  const s = typeof v === 'string' ? v.trim() : '';
  return s === '' || s === '/';
};

// 셀 값 → 문자열 (unknown 안전 변환 — no-base-to-string 회피, 편집 전후 값 비교용)
const cellStr = (v: unknown): string =>
  typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';

// DMF0020_01 대표 모델 잠금 — 82 에서 Price Master Representative(PRC_RPSN)가 'Y' 인 묶음은
//   DMF0083(Model Group 판가)이 단가를 정하므로 이 화면에서 LOC 를 넣지 못한다(설계서 [사업부별 분기] D10).
//   PRC_RPSN 은 조회 프로시저가 묶음 키(사업부 · Project · Sales Site · Model · Incoterms · FCST Type ·
//   Currency)로 계산해 묶음의 모든 Measure 행에 같은 값으로 붙인다(PKG_DMF0020_01 L5912~5925).
//   신규 행은 키 6개(Sales Site · Project · Model · Incoterms · FCST Type · Currency)가 다 차면 부모가
//   P_DMF0020_01_GET_MDL_GR_PRICE 로 대표 여부와 판가를 받아 붙인다(2026-11-12) — 'Y' 면 신규 행도 여기서 잠긴다.
const isRepresentativeLocked = (row: FuturePriceRow | undefined): boolean =>
  cellStr(row?.DIVISION_ID).trim() === DIVISION.POWER && cellStr(row?.PRC_RPSN).trim() === 'Y';

// 대표 묶음 판정 키 중 화면 칸 — 기존 행에서 이 칸을 바꾸면 묶음이 대표 묶음에서 빠지므로 대표 행에서는
//   함께 잠근다(사용자 결정 2026-11-10: Currency 도 잠금). 지금 메타에서 기존 행이 열리는 칸은 Currency(M)
//   하나뿐이고, 나머지는 메타가 M/O 로 바뀌어도 같은 이유로 잠기도록 키 칸 전부를 둔다.
const REPRESENTATIVE_KEY_COLUMNS: ReadonlySet<string> = new Set([
  'DIVISION_ID',
  'PROJECT_CODE',
  'SCM_SITE_ID',
  'ITEM_ID',
  'INCOTERMS',
  'FCST_TYPE',
  'CURRENCY',
]);

// FlexGridColumn 렌더링용 통합 column meta
interface MergedColumnMeta {
  binding: string;
  header: string;
  width: number;
  align: 'L' | 'R' | 'C';
  visible: boolean;
  fixed: boolean;
  scale?: number;
  _ctrlType?:
    | 'FPText'
    | 'FPModal'
    | 'FPTextModal'
    | 'FPComboBox'
    | 'FPCheckBox'
    | 'FPDate'
    | 'FPDateTime'
    | 'FPNumber';
  _inputEditType?: 'S' | 'M' | 'O' | 'IM' | 'IO';
  _modalKey?: string;
  _comboKey?: string;
  // 셀 콤보 좁힘 계약 — 관리자 컬럼 메타 원문 그대로 공용 DataGrid 로 넘긴다.
  //   PARAM2(_comboBindings)  : '행컬럼:콤보컬럼' 또는 PARAM10='D' 일 때 '행컬럼:SQL바인드명'.
  //   PARAM9(_insertComboKey) : 신규행 전용 콤보 SQL_ID.
  //   PARAM10(_comboMode)     : 'D' = 행 값 조합마다 재조회 / 그 외 = 전량 받아 행 필터.
  _comboBindings?: string;
  _insertComboKey?: string;
  _comboMode?: string;
  cellColor?: string;
  textColor?: string;
  // hook #92 column-division-id-visibility — admin DIVISION_ID(콤마 토큰 리스트) 복사값(ATTRIBUTE3).
  //   공란/undefined = 항상 표시 / 값 있으면 선택 division 토큰 포함 시만 표시.
  _divisionAllow?: string;
}

// SP P_DMF0020_GET_SCM_MST_FUTURE_PRICE_M 결과는 wide format —
//   28 fixed cols + 동적 W_YYYYMMDD 또는 M_YYYYMM cols
// FE 가 동적 col binding 을 결과 keys 에서 추출

const getDynKey = (
  binding: string
): { kind: 'W' | 'M' | null; ym: string; mmdd: string; wk: string } => {
  if (/^W_\d{8}$/.test(binding)) {
    const d = binding.slice(2);
    const y = Number(d.slice(0, 4));
    const m = Number(d.slice(4, 6)) - 1;
    const dd = Number(d.slice(6, 8));
    const date = new Date(Date.UTC(y, m, dd));
    const dn = date.getUTCDay() || 7;
    date.setUTCDate(date.getUTCDate() + 4 - dn);
    const yStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
    const wk = Math.ceil(((date.getTime() - yStart.getTime()) / 86400000 + 1) / 7);
    return {
      kind: 'W',
      ym: `${d.slice(0, 4)}-${d.slice(4, 6)}`,
      mmdd: `${d.slice(4, 6)}${d.slice(6, 8)}`,
      wk: `W${String(wk).padStart(2, '0')}`,
    };
  }
  if (/^M_\d{6}$/.test(binding)) {
    const d = binding.slice(2);
    return { kind: 'M', ym: `${d.slice(0, 4)}-${d.slice(4, 6)}`, mmdd: '', wk: '' };
  }
  return { kind: null, ym: '', mmdd: '', wk: '' };
};

export const SalesFuturePrice01Grid = ({
  rows,
  gridRef,
  gridFilterRef,
  editTrackerRef,
  onPopupCellDblClick,
  divisionId,
  editable = true,
  isCurrentVersion = true,
  bucketType = BUCKET_TYPE.WEEKLY,
  staticColumns,
  staticMeasures,
  exchangeRateMap,
  siteEndCustomerMap,
  periodBindings,
  onInsertKeyEdited,
}: Props) => {
  const { t } = useTranslation();
  // 핸들러 effect 의 deps 에 넣지 않으려고 ref 로 본다 — deps 에 넣으면 부모 렌더마다 핸들러 전체가 다시 등록된다.
  const onInsertKeyEditedRef = useRef(onInsertKeyEdited);
  onInsertKeyEditedRef.current = onInsertKeyEdited;
  const bucketPrefix = bucketType === BUCKET_TYPE.MONTHLY ? 'M' : 'W';
  // cellEditEnded 핸들러(effect 내부)가 최신 환율맵을 stale 없이 참조 — ref 로 보관.
  const exchangeRateMapRef = useRef(exchangeRateMap);
  exchangeRateMapRef.current = exchangeRateMap;
  // Sales Site → End Customer 맵도 같은 이유로 ref 보관 (cellEditEnded 가 deps 밖에서 참조).
  const siteEcMapRef = useRef<Map<string, string>>(new Map<string, string>());
  siteEcMapRef.current = siteEndCustomerMap ?? new Map<string, string>();

  // ⭐ MEASURE 표시명 = UI Category Setup Measure 메타(COLUMN_NAME→COLUMN_LABEL_NAME) 기반 DataMap.
  //   (2026-07-07 사용자 요구) admin 이 COLUMN_NAME='RTF_SYS_RP' / COLUMN_LABEL_NAME='RTF' 로 등록 →
  //   SP 원시 measure 코드('RTF_SYS_RP')를 라벨('RTF')로 표시 + 콤보(옵션=measure 목록)로 동작.
  //   ⚠️ 하드코딩 금지 — 코드→라벨 리터럴 매핑 대신 admin 메타를 단일 source 로 사용. 메타 미로드 시 null(=raw 코드 표시).
  //   staticMeasures 는 SalesFuturePrice01.tsx 의 handleInsert(신규행 measure 개수)에서도 사용.
  const measureDataMap = useMemo<DataMap | null>(() => {
    // BE GridMeasure DTO = camelCase(colNm/colLblNm). 정렬은 SP 반환 순서 유지(배열 순서).
    const list = (staticMeasures ?? [])
      .filter(m => !!(m.colNm ?? '').trim())
      .map(m => ({
        CODE: m.colNm.trim(),
        NAME: (m.colLblNm ?? m.colNm).trim() || m.colNm.trim(),
      }));
    if (list.length === 0) return null;
    return new DataMap(list, 'CODE', 'NAME');
  }, [staticMeasures]);

  // ⭐ master hook §4 — admin SYS0004 staticColumns 가 있으면 전체 속성 사용,
  //   없으면 MAIN_COLUMNS hardcode fallback (BE 실패 시 화면 작동 보장)
  const mergedColumns = useMemo<MergedColumnMeta[]>(() => {
    if (!staticColumns || staticColumns.length === 0) {
      return MAIN_COLUMNS.map<MergedColumnMeta>(c => ({
        binding: c.key,
        header: c.header,
        width: c.width ?? 100,
        align: c.align ?? 'C',
        visible: true,
        fixed: false,
        _ctrlType: c._ctrlType,
        _inputEditType: c._inputEditType,
        _modalKey: c._modalKey,
        _comboKey: c._comboKey,
      }));
    }
    // staticColumns 미로드 fallback 에는 PARAM2/PARAM9/PARAM10 이 없다 — 좁힘 없는 전량 콤보로
    //   뜬다. 상수는 화면이 죽지 않게 하는 최소 보루일 뿐이고, 좁힘 계약의 단일 원천은 admin 메타다.
    return staticColumns.map(sc => {
      const fb = MAIN_COLUMNS.find(m => m.key === sc.colNm);
      const label = sc.colLblNm || fb?.header || sc.colNm;
      return {
        binding: sc.colNm,
        header: label,
        width: sc.colWth ?? fb?.width ?? 100,
        align: sc.horzAlgnCd ?? fb?.align ?? 'C',
        visible: sc.visible !== false,
        fixed: sc.fixed === true,
        scale: sc.scale,
        // ⭐ cell type / combo 는 UI Category(DB) 를 authoritative 로 사용 — 상수 fallback 제거 (2026-07-01).
        //   기존 `?? fb?._ctrlType` 는 admin 이 cell type 을 '삭제(NULL)' 해도 MAIN_COLUMNS 상수(FPComboBox)로
        //   되돌려 콤보가 계속 표시되는 사고 (DIVISION_ID '82 명칭'). staticColumns 미로드 시엔 상단 MAIN_COLUMNS 분기가 담당.
        _ctrlType: sc.cellCtrlObjTpCd,
        _inputEditType: sc.inputTpCd ?? fb?._inputEditType,
        _modalKey: sc.attribute1 ?? fb?._modalKey,
        // ⭐ 콤보 SQL_ID = UI Category Setup 의 CELL_COMBO_DATA_TYPE(cellCboDataTp). 삭제(NULL) 시 콤보 미적용(상수 fallback 제거).
        //   금지: `?? sc.attribute2` fallback 부활. attribute2 는 PARAM2(좁힘 선언)라 콤보 SQL_ID 가
        //   아니고, cellCboDataTp 가 빈 컬럼에서 'DIVISION_ID:DIVISION_ID' 같은 문자열이 comboId 로
        //   나가 400/빈 결과가 된다.
        _comboKey: sc.cellCboDataTp,
        _comboBindings: sc.attribute2,
        _insertComboKey: sc.attribute9,
        _comboMode: sc.attribute10,
        cellColor: sc.cellColor,
        textColor: sc.textColor,
      } as MergedColumnMeta;
    });
  }, [staticColumns]);

  // ⭐ division 필터는 SP(PR_GET_SHEET_COLUMN_LIST)가 SCM_MST_SHEET_COLUMNS.DIVISION_ID 컬럼으로
  //   서버측 처리 (store.fetchStaticColumns(divisionId), 2026-07-07 — attribute3 미사용).
  //   FE 는 visible 만 필터. (divisionId 변경 시 store 가 컬럼 재조회 → staticColumns 갱신.)
  // divisionId 는 컬럼 조회에는 쓰지 않는다(SP 서버측 필터). 아래 Team 콤보 파라미터로만 쓴다.
  const visibleColumns = useMemo(() => mergedColumns.filter(c => c.visible), [mergedColumns]);
  const fixedBindings = useMemo(() => visibleColumns.map(c => c.binding), [visibleColumns]);

  // ===== Grid 셀 콤보 — 공용 DataGrid 가 admin 컬럼 메타로 전부 처리한다 (2026-09-01) =====
  //   조회(comboId=CELL_COMBO_DATA_TYPE)·후보 좁힘(PARAM2)·행 조합별 재조회(PARAM10='D')·
  //   신규행 전용 콤보(PARAM9)·DataMap 생성까지 mainStaticColumns 로 넘긴 메타 한 벌이 원천이다.
  //   화면은 콤보를 따로 조회하지도, col.dataMap 을 직접 붙이지도 않는다.
  //   이유(구조): 화면이 자체 조회 + updatedLayout 재부착을 하면 공용 경로가 만든 DataMap 을
  //     덮어써 PARAM10/PARAM2 설정이 통째로 무효가 된다. 또 그 재부착은 `dm && ...` 가드라
  //     콤보가 0건([])으로 바뀌어도 직전 목록이 컬럼에 그대로 남아 드롭다운이 안 바뀌었다
  //     (사용자 보고 2026-09-01 Sales Site). 공용 경로는 0건이면 후보를 빈 목록으로 만든다.
  //   금지: 편집 진입 시 col.dataMap 스왑. dataMap 은 셀이 아니라 컬럼 속성이라 그 컬럼 전 행이
  //     좁혀진 맵을 탄다 (foundation getRowParamDataMap 주석 / 2026-08-21 DMF0049 실사고).
  //   Team(DEPT_ID) 은 TeambyDivision 이 divisionId 분기를 타므로 아래 comboParams 로 해소한다.

  const comboParams = useMemo(() => ({ divisionId: `'${divisionId ?? ''}'` }), [divisionId]);

  // 편집 시작 셀의 (binding, oldVal) — cellEditEnded 에서 실제 값 변경 여부 판정(불필요 clear 방지).
  // block = 기존 행 Currency 편집을 시작한 시점의 묶음 행(편집값이 머지 범위에 퍼지기 전에 잡아 둔다).
  const editingCellRef = useRef<{
    binding: string;
    oldVal: unknown;
    block?: FuturePriceRow[];
  } | null>(null);
  // 기존 행 Currency 변경 안내(MSG01429)를 이미 본 묶음(groupKeyOf) — 같은 묶음에서 안내가 반복되지 않게 한다.
  //   조회 결과가 바뀌면(rows) 비운다. AS-IS 는 칸을 누를 때마다 띄우지만(.cs L3686~3691) 편집기와 alert 가
  //   한 번의 동작에 겹치면 콤보가 닫히므로, 첫 진입은 안내만 띄우고 다음 진입부터 편집기를 연다.
  const currencyNoticeRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    currencyNoticeRef.current = new Set();
  }, [rows]);
  // 편집제약 사업부 안내(MSG01430)가 떠 있는 동안 beginningEdit 가 연속 발화해도 alert 를 겹쳐 띄우지 않는다.
  const delegatedAlertOpenRef = useRef(false);
  // 조회 버전 Current 여부 — 아래 핸들러 effect 의 deps 에 없어 closure 가 stale 할 수 있으므로 ref 로 최신값을 본다.
  //   (Current → 과거 버전으로 재조회해도 기간이 같으면 dynBindings 가 바뀌지 않아 effect 가 다시 돌지 않는다.)
  const isCurrentVersionRef = useRef(isCurrentVersion);
  isCurrentVersionRef.current = isCurrentVersion;

  // 동적 컬럼 keys 추출 — 조회 기간 시간축(periodBindings) ∪ SP 결과 모든 row 의 키
  //   Bucket=W → W_yyyymmdd 중 주 시작일(월요일 OR 월 1일) / Bucket=M → M_yyyymm 만
  //   ⭐ 2026-06-28: SP 는 월경계에서 주차를 분할 반환(W_20260629(6월 월요일) + W_20260701(7월 1일)).
  //      "월요일만" 필터는 월경계 분할 주차(비월요일 시작=월 1일)를 버려 7/1 시작 주차가 누락됨 →
  //      "월요일 OR 월 1일" 로 완화(YYYYMM 단위로 동일 주차라도 월 다르면 표현 — 사용자 요구).
  //   ⭐ 2026-10-13: 행 키만 보면 BE 가 NULL 컬럼을 빼서 값 있는 주차만 선다(통테 "5주만 표시").
  //      시간축 키를 먼저 넣고 행 키를 합친다 — 달력 주 시작일과 다른 날짜로 저장된 판가 컬럼(행 키에만 있음)도
  //      종전처럼 남는다. 데이터 0건이어도 시간축이 있으면 컬럼은 선다(AS-IS 헤더 동작).
  const dynBindings = useMemo<string[]>(() => {
    const set = new Set<string>();
    const matchPrefix = bucketPrefix === 'M' ? /^M_\d+$/ : /^W_\d+$/;
    const add = (k: string) => {
      if (!matchPrefix.test(k)) return;
      if (bucketPrefix === 'W') {
        const d = k.slice(2);
        const dt = new Date(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6, 8)));
        // 주 시작일 = 월요일(getUTCDay===1) 또는 월 1일(getUTCDate===1, 월경계 분할 주차)
        if (dt.getUTCDay() !== 1 && dt.getUTCDate() !== 1) return;
      }
      set.add(k);
    };
    for (const k of periodBindings ?? []) add(k);
    for (const r of rows ?? []) for (const k of Object.keys(r)) add(k);
    return [...set].sort();
  }, [rows, bucketPrefix, periodBindings]);

  // ⭐ 과거 주차/월 편집불가 cutoff = "이번 주 월요일" (AS-IS L893: Today + (Monday(1) - DayOfWeek)).
  //   formatItem(gray) + beginningEdit(lock) 동일 기준. JS getDay(Sun=0)는 .NET DayOfWeek 와 동일.
  const todayCutoff = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    now.setDate(now.getDate() + (1 - now.getDay())); // 이번 주 월요일
    const ymd = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate()
    ).padStart(2, '0')}`;
    return { week: ymd, month: ymd.slice(0, 6) };
  }, []);

  // 동적 컬럼 과거 여부.
  //   Weekly(W_yyyymmdd): 주 시작일 < 이번 주 월요일.
  //   Monthly(M_yyyymmdd, SP 는 '월 1일' 8자리로 내려준다): 그 달 마지막 날 < 이번 주 월요일, 즉 그 달이
  //   이번 주 월요일이 속한 달보다 앞설 때만 과거다. 이번 달은 1일이 월요일보다 앞서도 편집 가능하다
  //   (2026-10-07 리포트 — 종전 '월 1일 < 월요일' 판정은 이번 달을 과거로 잠가 월 단위 판가 입력이
  //   다음 달부터만 가능했다. 2026-08-26 에 AS-IS 정합으로 둔 판정을 사용자 결정으로 바꾼다).
  //   이번 달 월 칸에 넣은 값은 저장 시 이번 주 월요일 이후 주에만 전개한다(SalesFuturePrice01.tsx handleSave).
  //   SP 가 6자리(M_yyyymm)로 내려주는 등록본은 앞 6자리 비교로 같은 결과가 된다.
  const isPastDynCol = useCallback(
    (binding: string): boolean => {
      const tag = binding.slice(2);
      if (binding.startsWith('M_')) return tag.slice(0, 6) < todayCutoff.month;
      return tag.length <= 6 ? tag < todayCutoff.month : tag < todayCutoff.week;
    },
    [todayCutoff]
  );

  // ⭐ combo dataMap 적용 = 아래 헤더높이와 동일한 persistent `updatedLayout` 핸들러에 통합(L621~).
  //   이유: 공유 DataGrid 가 매 렌더 columnGroups 재적용 시 컬럼의 dataMap 을 undefined 로 덮음
  //         (DataGrid.tsx §wrapper-level only — 화면 useEffect/one-shot 은 rebuild 에 덮여 무효).
  //   → one-shot 으로 set 하면 직후 rebuild 에 코드(명칭 미표시) 회귀. updatedLayout 마다 재적용(guard)으로 영속.
  //   ⚠️ 다중 updatedLayout 핸들러는 hook #93 경쟁 사고 원인 → 헤더높이 핸들러 1곳에 합쳐서 처리(invalidate 미호출).

  // ⭐ 룰 #60 — DataGrid wrapper 의무. visibleColumns + dynBindings → staticColumns + dynamicColumns prop.
  //    initialized prop 미사용 (wrapper 의 자동 기능 보존 — `{...gridProps}` override 회피).
  //    복합 로직 (3단 헤더 / formatItem / beginningEdit / cellEditEnded / mergeManager / dblclick / scroll)
  //    은 useEffect 로 분리 등록 + cleanup.
  const mainStaticColumns = useMemo<RawFlexGridColumnConfig[]>(
    () =>
      visibleColumns.map(c => ({
        colNm: c.binding,
        colLblNm: c.header,
        sClsLblNm: (c as { _sClsLblNm?: string })._sClsLblNm,
        lClsLblNm: (c as { _lClsLblNm?: string })._lClsLblNm,
        colWth: c.width,
        horzAlgnCd: c.align,
        fixed: c.fixed,
        visible: true,
        display: true,
        inputTpCd:
          c._inputEditType === 'S'
            ? CELL_INPUT_EDIT_TYPE.SEARCH_ONLY
            : c._inputEditType === 'M'
              ? CELL_INPUT_EDIT_TYPE.MANDATORY
              : c._inputEditType === 'IM'
                ? CELL_INPUT_EDIT_TYPE.MANDATORY_INSERT_ONLY
                : c._inputEditType === 'IO'
                  ? CELL_INPUT_EDIT_TYPE.OPTIONAL_INSERT_ONLY
                  : CELL_INPUT_EDIT_TYPE.OPTIONAL,
        scale: c.scale,
        // 셀 콤보 계약만 원문 그대로 넘긴다 — 공용 DataGrid 가 이 네 값으로 조회·좁힘·DataMap 을
        //   전부 만든다. cellCtrlObjTpCd 는 콤보 컬럼에만 싣는다: 다른 타입까지 넘기면 공용
        //   매핑의 format/editor/dataType(날짜 편집기, n{scale} 서식 등)이 새로 붙어 이 화면이
        //   직접 그리던 정적 컬럼 표시가 바뀐다. 콤보(FPComboBox)는 그 셋이 전부 undefined 라
        //   추가 부작용이 없다.
        cellCtrlObjTpCd:
          c._ctrlType === CELL_CONTROL_TYPE.COMBO ? CELL_CONTROL_TYPE.COMBO : undefined,
        cellCboDataTp: c._comboKey,
        // Sales Site 콤보는 End Customer 축으로 후보를 좁히지 않는다 — End Customer 는 이제 사용자
        //   입력이 아니라 Sales Site 에서 파생되는 값이라, 신규행에서 공란인 그 값으로 좁히면
        //   Sales Site 목록이 비거나 잘못 좁혀진다 (Business Plan DROP_SITE_BINDS 와 같은 처리, 이 화면 한정).
        attribute2:
          c.binding === 'SCM_SITE_ID'
            ? stripEndCustomerComboBinding(c._comboBindings)
            : c._comboBindings,
        attribute9: c._insertComboKey,
        attribute10: c._comboMode,
      })),
    [visibleColumns]
  );
  // ⭐ 3단 nested (사용자 요구 2026-06-21 유지) — year-month → week → day.
  //   1단 group  = 대상년월 ('YYYY-MM') / Monthly: ymLabel.
  //   2단 group  = 주차 ('Wxx', ISO week native Date) / Monthly: 'SUM'.
  //   3단 leaf   = 일자 ('MMDD') / Monthly: ''.
  //   height 미지정 — Wijmo Column 은 height 속성 미지원(무시). 헤더 높이는 updatedLayout 효과가 columnHeaders.rows 로 전담.
  const mainDynamicColumns = useMemo<FlexGridColumnConfig[]>(() => {
    if (dynBindings.length === 0) return [];
    const isoWeek = (yyyymmdd: string): number => {
      const d = new Date(
        Date.UTC(+yyyymmdd.slice(0, 4), +yyyymmdd.slice(4, 6) - 1, +yyyymmdd.slice(6, 8))
      );
      const day = d.getUTCDay() || 7;
      d.setUTCDate(d.getUTCDate() + 4 - day);
      const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
      return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
    };
    type YmBucket = { ymLabel: string; weeks: Map<string, FlexGridColumnConfig[]> };
    const ymMap = new Map<string, YmBucket>();
    for (const b of dynBindings) {
      const isMonthly = b.startsWith('M_');
      const ymd = b.slice(2);
      const ym = ymd.slice(0, 6);
      const ymLabel = `${ym.slice(0, 4)}-${ym.slice(4, 6)}`;
      const mmdd = isMonthly ? '' : ymd.slice(4, 8);
      const wLabel = isMonthly ? 'SUM' : `W${isoWeek(ymd)}`;
      let bucket = ymMap.get(ym);
      if (!bucket) {
        bucket = { ymLabel, weeks: new Map() };
        ymMap.set(ym, bucket);
      }
      if (!bucket.weeks.has(wLabel)) bucket.weeks.set(wLabel, []);
      bucket.weeks.get(wLabel)!.push({
        binding: b,
        header: mmdd,
        align: 'right',
        format: 'n3',
        width: 90,
        allowDragging: true,
        allowMerging: false,
        allowResizing: true,
        allowSorting: false,
        visible: true,
        // ⭐ LOC-only editable (#70 P7) — 동적 셀은 'S'(read-only) 로 wrapper 자동 editable 색/편집 차단.
        //   LOC row 만 아래 beginningEdit 에서 명시적으로 e.cancel=false 로 편집 허용.
        _inputEditType: CELL_INPUT_EDIT_TYPE.SEARCH_ONLY,
        _display: true,
      });
    }
    // Monthly 는 2단(년월 + SUM) — AS-IS 헤더와 동일. 월 컬럼은 년월당 1개뿐이라 주차 그룹 아래 다시
    //   일자 leaf 를 두면 3단이 되고, 그 leaf 헤더가 비어 공용 wrapper 가 binding(M_20260801)을
    //   그대로 표시한다(사용자 보고 2026-08-26). 중간 그룹 없이 leaf 헤더를 'SUM' 으로 둔다.
    if (bucketPrefix === 'M') {
      return [...ymMap.values()].map(bucket => ({
        header: bucket.ymLabel,
        align: 'center',
        columns: [...bucket.weeks.values()].flat().map(col => ({ ...col, header: 'SUM' })),
      }));
    }
    return [...ymMap.values()].map(bucket => ({
      header: bucket.ymLabel,
      align: 'center',
      columns: [...bucket.weeks.entries()].map(([wLabel, dayCols]) => ({
        header: wLabel,
        align: 'center',
        columns: dayCols,
      })),
    }));
  }, [dynBindings, bucketPrefix]);

  // ⭐ grid 핸들러 + mergeManager useEffect 분리 등록.
  //    DataGrid wrapper 의 자동 기능 (setEditableColumns / setSortableColumns / formatItem default 등) 보존.
  //    deps = [visibleColumns, dynBindings] — column 변경 시 handler 재등록 (closure 정합).
  //    null guard 강화 — DataGrid wrapper 의 initialized handler 시점 vs useEffect timing 차이.
  //    ⚠ 헤더 높이는 본 효과에서 조작하지 않음 — 아래 updatedLayout 단일 효과가 전담 (height 경쟁 금지).
  useEffect(() => {
    const g = (gridRef as { current: FlexGridType<FuturePriceRow> | null } | null)?.current;
    if (!g || !g.columnHeaders || !g.columnHeaders.rows) return;

    if (g.alternatingRowStep !== 1) g.alternatingRowStep = 1;

    const formatHandler = (_s: FlexGridType<FuturePriceRow>, e: FormatItemEventArgs) => {
      const col = e.panel.columns[e.col];
      if (!col) return;

      if (e.panel.cellType === CellType.ColumnHeader) {
        // 동적 W/M = Wijmo nested 자동 (group cell + leaf).
        // 정적 column verticalSpan = mergeManager 의 ColumnHeader 분기로 row 0~2 merge.
        e.cell.style.textAlign = 'center';
        return;
      }

      if (e.panel.cellType !== CellType.Cell) return;
      if (!col.binding) return;
      const rowItem = (e.panel.rows[e.row] as unknown as { dataItem?: FuturePriceRow })?.dataItem;
      const meta = visibleColumns.find(c => c.binding === col.binding);
      const isDyn = !meta && /^[WM]_/.test(col.binding);
      const isInsert = rowItem?.CRUD_TYPE === 'I';
      const isLocRow = String(rowItem?.MEASURE ?? '') === 'LOC';
      // 그리드가 읽기전용(main SAVE 권한 없음, saveAuth 자동 잠금)이면 편집가능(노란) 표시를 하지 않는다.
      //   division 게이트(editable)만 보면 82 에서 SAVE 권한이 없어도 입력 항목처럼 보인다.
      const canEdit = editable && !g.isReadOnly;

      // 범위 초과 분홍 (AS-IS L1475~1488 [PJ20200138]) — SP 가 행마다 내려주는 COL_LIST 에 든
      //   동적 컬럼(W_yyyymmdd) 셀만 분홍. COL_LIST 는 measure 무관 목록이라 같은 품목의 4행이
      //   통째로 칠해진다(AS-IS 동일). 색 우선순위는 scss 담당 — 선택(하늘) > 분홍 > 노랑 > 회색.
      //   주의: 정적 col 까지 포함해 매 셀 toggle 한다. Wijmo 는 셀 엘리먼트를 컬럼 간 재활용하므로
      //   동적 분기 안에서만 끄면 정적 컬럼으로 넘어간 셀에 분홍이 잔존한다.
      //   (정적 binding 은 COL_LIST 에 없으므로 항상 false 로 해제된다.)
      toggleClass(e.cell, 'is-over-range', isOverRangeCell(rowItem, col.binding));

      // 동적 col — LOC row 만 editable (AS-IS L2108: Measure='LOC' 가 아니면 LockRange2)
      //   ⚠ Wijmo 셀 재활용 시 editable/non-editable 클래스가 한 셀에 동시 잔존 →
      //     나중 정의된 non-editable(!important)이 이겨 회색 표시 사고. 두 클래스 상호배타 toggle 의무.
      //     wrapper formatEditableColumns 가 'S' 동적 col 의 editable 을 먼저 끄지만 feature 가 나중 실행 → 우선.
      if (isDyn) {
        // ⭐ backcolor 규칙 (사용자 명시 2026-06-28):
        //   - 과거 주차/월은 MEASURE 와 무관하게 Gray(편집불가, AS-IS L893~921).
        //   - 현재/미래 주차/월은 LOC 행만 Yellow(편집가능), 비-LOC(RTF/KRW/USD)는 White.
        const isPast = isPastDynCol(col.binding);
        if (!isLocRow) {
          toggleClass(e.cell, 'wj-cell-editable', false);
          toggleClass(e.cell, 'wj-cell-non-editable', isPast);
          return;
        }
        // 편집제약 division(메타 LOOKUP 구동, 82만 편집) 과 과거 버전 조회는 편집가능(노란) 표시 안 함.
        //   대표 모델(PRC_RPSN='Y') 묶음의 LOC 도 입력 불가라 노랑을 빼서 흰색으로 둔다(과거 칸은 그대로 회색).
        toggleClass(
          e.cell,
          'wj-cell-editable',
          !isPast && canEdit && isCurrentVersionRef.current && !isRepresentativeLocked(rowItem)
        );
        toggleClass(e.cell, 'wj-cell-non-editable', isPast);
        // ⭐ 변경 셀 빨강 (AS-IS red cell) — EditTracker 가 기록한 사용자 변경 셀만 빨간 글자.
        //   Wijmo 셀 재활용 → 미변경 셀은 color 제거(잔존 방지).
        const changedRec = editTrackerRef?.current?.getOriginalValues().get(rowItem as never);
        if (changedRec && col.binding in changedRec) {
          e.cell.style.setProperty('color', '#d32f2f', 'important');
        } else {
          e.cell.style.removeProperty('color');
        }
        return;
      }

      // Fixed col cell coloring
      //   Insert row 의 IM (필수) + IO (옵션) 모두 editable (사용자 요구 2026-06-03 v3)
      //   MEASURE 는 'S' (read-only, RTF/KRW/USD/LOC 고정)
      //   FPModal (popup) 은 cell 우측에 공용 OpenInNew 아이콘(DMF0006 동일) 표시 + dblClick popup
      if (meta) {
        // INSERT 고정컬럼(MEASURE 앞, 머지된 공유셀) = 편집가능 Yellow. MEASURE='S' → White.
        //   (가격 동적셀의 LOC-한정 backcolor 는 위 isDyn 분기에서 별도 처리.)
        // ⭐ 정적 컬럼 backcolor (사용자 명시 2026-06-28): InsertRow 의 IM/IO = Yellow(편집가능),
        //   그 외(조회/비-insert) = White(기본). gray 미적용 — 정적 컬럼은 절대 회색칠하지 않음.
        //   FPModal/FPTextModal 팝업셀(MODEL/PROJECT)은 insert 시 팝업으로 편집 가능하므로 _inputEditType 무관 색칠.
        //   Team(DEPT_ID) / End Customer(END_CUSTOMER) 는 자동 매핑 컬럼이라 편집 불가 —
        //   노랑(편집가능)으로 표시하지 않는다 (Business Plan insertStaticEditable=false 대응).
        //   입력 구분 M/O(어느 행이든 편집)도 신규 행에서 노랑 — beginningEdit 은 신규 행의 M/O 칸 편집을 이미
        //   허용하는데 여기서 IM/IO 만 보아, M 으로 바뀐 Currency 가 신규 행에서 입력은 되고 노랑이 빠졌다.
        const insertEditable =
          !g.isReadOnly &&
          isInsert &&
          !isAutoMappedColumn(col.binding) &&
          (meta._inputEditType === 'IM' ||
            meta._inputEditType === 'IO' ||
            isAlwaysEditableMeta(meta) ||
            meta._ctrlType === 'FPModal' ||
            meta._ctrlType === 'FPTextModal');
        // 기존 행 — UI Category Setup 입력 구분이 M(필수)/O(선택)인 칸은 조회된 행에서도 편집 가능하다.
        //   종전에는 신규 행 여부만 보고 흰색으로 덮어, 설정을 M 으로 바꿔도 노랑이 안 보였다(사용자 보고
        //   2026-10-13, Currency). beginningEdit 의 진입 조건(isAlwaysEditableMeta + 편집 가능 사업부 +
        //   Current 버전)과 같은 기준이다. 칸 이름을 보지 않는다 — 어느 칸을 열지는 설정이 정한다.
        const existingEditable =
          !isInsert &&
          isAlwaysEditableMeta(meta) &&
          canEdit &&
          isCurrentVersionRef.current &&
          // 대표 모델 묶음의 키 칸(Currency 등)은 잠근다 — beginningEdit 와 같은 기준.
          !(isRepresentativeLocked(rowItem) && REPRESENTATIVE_KEY_COLUMNS.has(col.binding));
        const editableForInsert = insertEditable || existingEditable;
        toggleClass(e.cell, 'wj-cell-editable', editableForInsert);
        toggleClass(e.cell, 'wj-cell-non-editable', false);
        // ⭐ 전용 클래스 is-insert-editable 로 solid Yellow 보장(scss `.grid` scope !important).
        toggleClass(e.cell, 'is-insert-editable', editableForInsert);
        applyStaticCellBackground(e.cell, { editableForInsert, cellColor: meta.cellColor });
        // 개인화 글자색 — 지정 시 적용, 없으면 잔존 제거(셀 재활용 대비).
        if (meta.textColor) e.cell.style.setProperty('color', meta.textColor, 'important');
        else e.cell.style.removeProperty('color');
        // FPModal 팝업셀 아이콘 = DMF0006 과 동일(MUI OpenInNew). (2026-07-01 사용자 요구로 구 이모지에서 변경)
        //   wj-cell-popup 클래스를 쓰지 않고 전용 span(.popup-icon + styles.popupIcon)으로 같은 SVG 만 렌더한다.
        //   이유: 이 화면은 insert 셀에 solid Yellow 를 깔아야 하는데, 클래스를 붙이면 공용 wrapper
        //   formatEditableColumns 의 재부착과 배경 규칙이 얽힌다. (2026-08-24: 회피 대상이던 module scss 의
        //   wj-cell-popup 그라데이션 override 는 전역 누수라 제거됨 — 그래도 전용 span 방식은 그대로 유지.)
        toggleClass(e.cell, 'wj-cell-popup', false);
        if (
          editableForInsert &&
          (meta._ctrlType === 'FPModal' || meta._ctrlType === 'FPTextModal')
        ) {
          const cellEl = e.cell;
          cellEl.style.cursor = 'pointer';
          cellEl.title = `${meta.header} 팝업 (더블클릭)`;
          // ⚠️ cellEl.style.position 은 절대 건드리지 않음 — Wijmo 셀 position:absolute override 시 머지셀 파손(2026-06-30).
          //   아이콘 span(position:absolute)은 셀의 기존 absolute 를 containing block 으로 anchor 하므로 override 불필요.
          cellEl.style.paddingRight = '20px';
          if (!cellEl.querySelector('.popup-icon')) {
            const icon = document.createElement('span');
            icon.className = `popup-icon ${styles.popupIcon}`;
            cellEl.appendChild(icon);
          }
        } else {
          // 팝업 아닌 편집셀/비-insert 셀 — 잔존 아이콘 span 제거(셀 재활용 대비).
          e.cell.querySelector('.popup-icon')?.remove();
        }
      }
    };
    g.formatItem.addHandler(formatHandler);

    // 기존 행의 묶음 식별 — 조회 시점 통화 기준 키(originalGroupKeyOf). 저장 전 Currency 를 바꿔
    //   현재 통화가 이웃 묶음과 같아져도 두 묶음을 섞지 않는다 (저장 siblingsOf 와 같은 키).
    const origKeyOf = (item: FuturePriceRow): string =>
      originalGroupKeyOf(
        item as Record<string, unknown>,
        editTrackerRef?.current?.getOriginalValues().get(item as never) as
          | Record<string, unknown>
          | undefined
      );
    // row 가 속한 묶음 = 같은 origKeyOf 로 화면에서 이어진 기존 행.
    const origBlockOf = (items: FuturePriceRow[], row: FuturePriceRow): FuturePriceRow[] => {
      const at = items.indexOf(row);
      if (at < 0) return [row];
      const key = origKeyOf(row);
      const same = (item: FuturePriceRow | undefined): boolean =>
        !!item && item.CRUD_TYPE !== 'I' && origKeyOf(item) === key;
      let top = at;
      let bottom = at;
      while (top > 0 && same(items[top - 1])) top--;
      while (bottom < items.length - 1 && same(items[bottom + 1])) bottom++;
      return items.slice(top, bottom + 1);
    };

    // 편집 시작 시 row 단위 제어 — Insert row 만 fixed cols 편집 허용
    //   FPModal popup cell 은 직접 입력 차단 (dblClick popup 만 허용)
    //   동적 col 은 LOC row 만 편집 허용 (AS-IS .cs L2108)
    const beginningEditHandler = (
      s: FlexGridType<FuturePriceRow>,
      e: { cancel: boolean; row: number; col: number }
    ) => {
      const col = s.columns[e.col];
      const binding = col.binding ?? '';
      const row = s.rows[e.row].dataItem as FuturePriceRow | undefined;
      // 편집제약 division(메타 LOOKUP 구동, 82만 편집) 컨텍스트는 읽기전용 — 모든 셀 편집 차단.
      //   조용히 막기만 하면 어디서 고쳐야 하는지 알 수 없다(통합테스트 지적 2026-10-08). AS-IS EditButton 이
      //   EDIT_YN='N' 사업부에서 띄우던 안내(.cs L870~876, "해당 사업부 편집은 Demand - Demand Plan - FcstPrice MGMT 에서…")를
      //   편집 가능 사업부였다면 열렸을 셀(LOC 행의 현재·미래 가격 셀)에 한해 띄운다 — 그 밖의 셀은 사업부와 무관하게
      //   원래 읽기 전용이라 안내가 오히려 오해를 준다. 더블클릭 1회 = beginningEdit 1회라 alert 1회.
      if (!editable) {
        e.cancel = true;
        const isLocPriceCell =
          /^[WM]_/.test(binding) && String(row?.MEASURE ?? '') === 'LOC' && !isPastDynCol(binding);
        if (isLocPriceCell && !delegatedAlertOpenRef.current) {
          delegatedAlertOpenRef.current = true;
          void useMessageStore
            .getState()
            .setAlert({
              type: 'alert',
              content: t(
                MSG.EDIT_DIVISION_DELEGATED,
                '_해당 사업부 편집은 Demand - Demand Plan - FcstPrice MGMT 에서 할 수 있습니다.'
              ),
            })
            .finally(() => {
              delegatedAlertOpenRef.current = false;
            });
        }
        return;
      }
      // 과거 버전 조회 — 편집 진입 자체를 막는다(AS-IS EditButton `if(!isCurVersion) return`, 안내 없음).
      //   종전에는 여기서 열어 두고 Save 에서 MSG00448 로 막아 입력값이 버려졌다(통합테스트 지적 2026-10-08).
      if (!isCurrentVersionRef.current) {
        e.cancel = true;
        return;
      }
      const isInsert = row?.CRUD_TYPE === 'I';
      // INSERT: 고정컬럼(MEASURE 앞)은 머지된 공유셀이라 행 무관 편집 허용(앵커=최상단 행, cellEditEnded 가 4행 동기화).
      //   가격(동적 W_/M_) 컬럼은 아래 분기에서 LOC 행만 편집 허용. MEASURE='S' 는 meta 분기에서 차단.
      const meta = visibleColumns.find(c => c.binding === binding);

      // Fixed col — Insert row 의 IM/IO + popup 차단
      if (meta) {
        if (!isInsert) {
          // ⭐ 기존 행 편집 허용 여부는 UI Category Setup 입력 구분이 정한다 — M/O 인 칸만 연다
          //   (IM/IO = 신규 전용, S = 조회 전용은 종전대로 차단). 칸 이름으로 판정하지 않는다.
          if (!isAlwaysEditableMeta(meta) || !row) {
            e.cancel = true;
            return;
          }
          // 대표 모델 묶음의 키 칸 — 안내 없이 막는다(사용자 결정 2026-11-10, 칸은 흰색으로 보인다).
          if (isRepresentativeLocked(row) && REPRESENTATIVE_KEY_COLUMNS.has(binding)) {
            e.cancel = true;
            return;
          }
          // Currency 는 변경 범위 안내가 먼저다 (AS-IS [E20250113-000150], spdMain_CellClick .cs L3686~3691).
          //   AS-IS 는 LOC 행 칸만 풀고 Currency 머지를 끊지만, TO-BE 는 묶음 4행이 한 머지 셀이라
          //   어느 행에서 진입해도 받는다 — 묶음 전파는 cellEditEnded(A2)가 한다.
          if (binding === 'CURRENCY') {
            const noticeKey = groupKeyOf(row as Record<string, unknown>);
            if (!currencyNoticeRef.current.has(noticeKey)) {
              currencyNoticeRef.current.add(noticeKey);
              e.cancel = true;
              void useMessageStore.getState().setAlert({
                type: 'alert',
                content: t(
                  MSG.CURRENCY_CHANGE_SCOPE,
                  '화면에 조회된 기간의 데이터만 Currency가 변경됩니다. 기간을 확인하시고 Currency 변경을 진행해주세요.'
                ),
              });
              return;
            }
          }
          editingCellRef.current = {
            binding,
            oldVal: (row as Record<string, unknown>)[binding],
            block: binding === 'CURRENCY' ? origBlockOf(s.collectionView.items, row) : undefined,
          };
          e.cancel = false;
          return;
        }
        if (meta._ctrlType === 'FPModal') {
          e.cancel = true;
          return;
        }
        if (meta._inputEditType === 'S') {
          e.cancel = true;
          return;
        }
        // Team(DEPT_ID) / End Customer(END_CUSTOMER) 는 사용자 직접 입력 불가 — 기준정보 자동 매핑 전용.
        //   (Business Plan insertStaticEditable → DEPT_ID40/END_CUSTOMER40 = false 와 동일.)
        if (isAutoMappedColumn(binding)) {
          e.cancel = true;
          return;
        }
        // 콤보 후보 좁힘은 여기서 하지 않는다 — 공용 DataGrid 가 컬럼 메타(PARAM2/PARAM10)로
        //   드롭다운 후보를 만든다(위 콤보 섹션 주석). 여기는 clear 판정용 원본값만 기록한다.
        editingCellRef.current = {
          binding,
          oldVal: row ? (row as Record<string, unknown>)[binding] : undefined,
        };
        return;
      }
      // Dynamic col — LOC row 만 편집 허용 (#70 P7: wrapper read-only 'S' 를 LOC 만 명시 override).
      //   FIFO 마지막 핸들러 → e.cancel 명시 설정이 wrapper setEditableColumns 보다 우선.
      if (/^[WM]_/.test(binding)) {
        const isLoc = String(row?.MEASURE ?? '') === 'LOC';
        if (!isLoc) {
          e.cancel = true; // LOC 외 동적 셀 편집 차단
          return;
        }
        // AS-IS L893~921 — LOC 라도 과거 주차/월(이번 주 월요일 이전)은 lock (formatItem gray 와 동일 cutoff).
        if (isPastDynCol(binding)) {
          e.cancel = true; // 과거 주차/월 편집 차단
          return;
        }
        // 대표 모델 묶음 LOC — 안내 없이 막는다(사용자 결정 2026-11-10). 통화 안내보다 먼저 본다 —
        //   어차피 넣을 수 없는 칸에 "Currency 가 비어 있습니다" 를 띄우지 않기 위해서다.
        if (isRepresentativeLocked(row)) {
          e.cancel = true;
          return;
        }
        // Currency 빈값 가드 (MSG00447) — 통화 미설정 행은 가격(LOC) 편집 불가 (AS-IS spdMain_CellClick).
        if (isCurrencyUnset(row?.CURRENCY)) {
          e.cancel = true;
          void useMessageStore.getState().setAlert({
            type: 'alert',
            content: t(MSG.CURRENCY_EMPTY, 'Currency 가 비어 있습니다.'),
          });
          return;
        }
        e.cancel = false; // LOC + 현재/미래 + 통화 있음 → 편집 허용
      }
    };
    g.beginningEdit.addHandler(beginningEditHandler);

    const pastingCellHandler = (
      s: FlexGridType<FuturePriceRow>,
      e: { cancel: boolean; row: number; col: number }
    ) => {
      if (!editable) return; // 편집제약 division — wrapper cancel 유지
      // 읽기전용(main SAVE 권한 없음) — 아래 LOC 분기의 e.cancel=false 가 잠금을 뒤집지 않도록 먼저 차단.
      if (s.isReadOnly) {
        e.cancel = true;
        return;
      }
      // 과거 버전 조회 — 붙여넣기도 편집이므로 명시 차단 (beginningEdit 의 isCurrentVersion 게이트와 동일 기준).
      if (!isCurrentVersionRef.current) {
        e.cancel = true;
        return;
      }
      const binding = s.columns[e.col].binding ?? '';
      // Team / End Customer 는 자동 매핑 전용 — 붙여넣기로도 값이 들어오지 못하게 명시 차단.
      if (isAutoMappedColumn(binding)) {
        e.cancel = true;
        return;
      }
      const row = s.rows[e.row].dataItem as FuturePriceRow | undefined;
      // 대표 모델 묶음 — LOC 가격 칸과 키 칸(Currency 등)은 붙여넣기도 막는다(beginningEdit 와 같은 기준).
      //   신규 행의 키 칸은 막지 않는다 — 신규 행은 키를 바꾸면 대표 여부를 다시 받아 오므로 직접 입력과 같이 연다.
      if (
        isRepresentativeLocked(row) &&
        (/^[WM]_/.test(binding) ||
          (row?.CRUD_TYPE !== 'I' && REPRESENTATIVE_KEY_COLUMNS.has(binding)))
      ) {
        e.cancel = true;
        return;
      }
      if (!/^[WM]_/.test(binding)) return; // 정적 col 은 wrapper 판정 유지 (insert IM/IO 는 wrapper 가 이미 허용)
      if (String(row?.MEASURE ?? '') !== 'LOC') return; // LOC 행만
      if (isPastDynCol(binding)) return; // 과거 주차/월
      if (isCurrencyUnset(row?.CURRENCY)) return; // 통화 미설정 (alert 는 편집 진입 시에만)
      e.cancel = false; // LOC + 현재/미래 + 통화 있음 → 붙여넣기 허용
    };
    g.pastingCell.addHandler(pastingCellHandler);

    // Insert row 편집 종료 시 — 같은 INSERT_GROUP_ID 4 measure row 동기화.
    const cellEditEndedHandler = (
      s: FlexGridType<FuturePriceRow>,
      e: { row: number; col: number }
    ) => {
      const binding = s.columns[e.col].binding ?? '';
      const row = s.rows[e.row].dataItem as FuturePriceRow | undefined;
      if (!row) return;
      const items = s.collectionView.items;

      // (A) 동적 W_/M_ 셀 — LOC 행 입력/수정 시 형제 measure(KRW/USD/RTF) 환율 재계산 연동.
      //   insert('I') = 같은 INSERT_GROUP_ID / 기존('M'·조회) = 같은 groupKeyOf 형제 (저장 siblingsOf 동일 키).
      //   ⭐ 기존행도 즉시 표시 갱신 (AS-IS Dsdm_Changed) — 저장 payload 는 handleSave 가 LOC 기준 재계산(정합).
      if (/^[WM]_/.test(binding) && (row.MEASURE ?? '') === 'LOC') {
        const div = String(row.DIVISION_ID ?? '');
        const baseCur = String(row.CURRENCY ?? '');
        const yyyymm = binding.slice(2, 8); // W_yyyymmdd / M_yyyymm → yyyymm
        const locRaw = (row as Record<string, unknown>)[binding];
        const locPrice = locRaw == null || locRaw === '' ? '0' : String(locRaw as string | number);
        const erMap = exchangeRateMapRef.current;
        // ⭐ AS-IS 정합(사용자 실측 2026-07-08) — LOC 입력 시 통화 measure(KRW/USD)만 환율 재계산.
        //   RTF(RTF_SYS_RP)는 시스템 생성 measure(이동계획 판가) → 변경하지 않음(재조회 시 시스템 값이 정본).
        //   판정 = 환율 데이터의 통화코드 집합(하드코딩 금지). 미로드 시 기존 동작.
        const currencyCodes = currencyCodesFromRateMap(erMap);
        const isInsert = row.CRUD_TYPE === 'I';
        const gid = row.INSERT_GROUP_ID;
        const gkey = isInsert ? '' : origKeyOf(row);
        for (const item of items) {
          if ((item.MEASURE ?? '') === 'LOC' || item === row) continue;
          const isSibling = isInsert
            ? item.CRUD_TYPE === 'I' && item.INSERT_GROUP_ID === gid
            : item.CRUD_TYPE !== 'I' && origKeyOf(item) === gkey;
          if (!isSibling) continue;
          const sm = String(item.MEASURE ?? '');
          if (!isExchangeTargetMeasure(currencyCodes, sm, baseCur)) continue; // RTF 등 비통화 measure 미변경
          const rawSib = erMap
            ? getExchangeRate(erMap, div, baseCur, sm, yyyymm, locPrice, null)
            : locPrice;
          // 셀에는 숫자 타입으로 넣는다 — getExchangeRate 는 string 을 돌려주는데 문자열 값에는
          // 컬럼 format('n3') 이 적용되지 않아 천단위 콤마/소수 3자리 없이 raw 로 표시된다.
          const sibNum = rawSib === '' ? NaN : Number(rawSib);
          (item as Record<string, unknown>)[binding] = Number.isNaN(sibNum) ? null : sibNum;
        }
        s.invalidate(true);
        return;
      }

      // (A2) 기존 행 Currency 변경 — AS-IS spdMain_ComboSelChange CURRENCY 분기(.cs L2780~2901) 1:1.
      //   ① 묶음 전 행에 새 통화 전파 ② 이번 주 이후 칸의 KRW·USD 를 새 통화 기준으로 재환산
      //   ③ 저장 대상 지정 — AS-IS 는 미래 칸을 Red 로 칠해 저장 수집 대상으로 만든다. TO-BE 는
      //      LOC 행의 CURRENCY 변경 기록(EditTracker)이 그 표식이고, handleSave(collectDynKeys)가
      //      그 기록을 보고 값이 있는 현재·미래 칸 전부를 보낸다.
      if (row.CRUD_TYPE !== 'I' && binding === 'CURRENCY') {
        const prev = editingCellRef.current;
        editingCellRef.current = null;
        if (prev?.binding !== 'CURRENCY') return;
        const rec = row as Record<string, unknown>;
        const oldCur = cellStr(prev.oldVal);
        const newCur = cellStr(rec.CURRENCY).trim();
        const tracker = editTrackerRef?.current;
        const track = (item: FuturePriceRow, from: string, to: string) =>
          tracker?.storeChange(item as never, 'CURRENCY', from as never, to as never);
        // 묶음 = 편집을 시작할 때 잡아 둔 행(beginningEdit 의 origBlockOf).
        //   주의: 이 시점의 통화 값으로 묶음을 찾으면 안 된다. Currency 칸은 묶음 4행이 머지된 한 칸이라
        //   그리드가 편집값을 머지 범위의 모든 행에 써 넣는다 — 형제 행은 이미 새 통화다. 종전에는
        //   "통화가 옛 값이거나 새 값인 이어진 행"으로 찾았는데, 새 통화가 바로 옆 묶음의 통화와 같으면
        //   (JPY 묶음을 USD 로 되돌릴 때 옆의 원래 USD 묶음) 그 묶음까지 삼켜 엉뚱한 LOC 행을 대표로
        //   잡았다 (사용자 보고 2026-10-14).
        const block = prev.block ?? [row];
        // 빈 통화로는 바꾸지 않는다 — 통화는 가격 행의 키라 비우면 저장할 수 없다. 묶음 전체를 원래 값으로 되돌린다.
        if (newCur === '') {
          for (const item of block) {
            (item as Record<string, unknown>).CURRENCY = oldCur;
            track(item, oldCur, oldCur);
          }
          s.invalidate(true);
          return;
        }
        if (newCur === oldCur) return;
        const loc = block.find(item => (item.MEASURE ?? '') === 'LOC');
        for (const item of block) {
          // 통화는 묶음 전 행의 값이 바뀌므로 전 행에 변경 기록을 남긴다 — 수정 표시(M)가 묶음 단위로 붙는다
          //   (AS-IS 도 묶음 전 행 Currency 를 Red 로 칠한다, .cs L2791~2798). 종전에는 LOC 행에만 남겨
          //   한 행만 수정으로 보였다(사용자 보고 2026-10-13). 저장은 그대로 LOC 행이 묶음 대표다 —
          //   handleSave 는 M 행 중 LOC 만 골라 보내므로 형제 행의 M 은 전송량에 영향이 없다.
          //   주의: 편집한 행(row)은 여기서 다시 기록하지 않는다. 공용 EditTracker 가 이 핸들러보다 먼저
          //   그 행을 처리했다 — 원래 통화로 되돌린 경우 이미 기록을 지웠는데, 여기서 직전 값(oldCur)을
          //   원본으로 다시 넘기면 그 값이 새 원본으로 잡혀 묶음 맨 위 행만 M 이 남는다.
          if (item !== row) track(item, oldCur, newCur);
          (item as Record<string, unknown>).CURRENCY = newCur;
        }
        if (loc) {
          const locRec = loc as Record<string, unknown>;
          const div = String(loc.DIVISION_ID ?? '');
          const erMap = exchangeRateMapRef.current;
          const currencyCodes = currencyCodesFromRateMap(erMap);
          for (const b of dynBindings) {
            if (isPastDynCol(b)) continue; // 지난 주차/월은 옛 통화 그대로 (AS-IS iResultCol+1 부터)
            const locRaw = locRec[b];
            if (locRaw == null || locRaw === '') continue; // 가격이 없는 칸은 바꿀 데이터가 없다
            const locPrice = String(locRaw as string | number);
            for (const item of block) {
              if (item === loc) continue;
              const sm = String(item.MEASURE ?? '');
              if (!isExchangeTargetMeasure(currencyCodes, sm, newCur)) continue; // RTF 등 비통화 제외
              const rawSib = erMap
                ? getExchangeRate(erMap, div, newCur, sm, b.slice(2, 8), locPrice, null)
                : locPrice;
              const sibNum = rawSib === '' ? NaN : Number(rawSib);
              (item as Record<string, unknown>)[b] = Number.isNaN(sibNum) ? null : sibNum;
            }
          }
        }
        // 통화가 바뀌면 묶음 키도 바뀐다 — 방금 바꾼 묶음에 안내가 다시 뜨지 않게 새 키도 등록한다.
        currencyNoticeRef.current.add(groupKeyOf(rec));
        s.invalidate(true);
        return;
      }

      // (B) 고정 col — insert 전용 (같은 INSERT_GROUP_ID 4 measure row 좌측 fixed cols 동기화).
      if (row.CRUD_TYPE !== 'I') return;
      const gid = row.INSERT_GROUP_ID;
      if (!gid) return;
      const meta = visibleColumns.find(c => c.binding === binding);
      if (!meta) return;
      const newVal = (row as Record<string, unknown>)[binding];
      for (const item of items) {
        if (item.CRUD_TYPE === 'I' && item.INSERT_GROUP_ID === gid && item !== row) {
          (item as Record<string, unknown>)[binding] = newVal;
        }
      }

      // ⭐ cascade 계단식 리셋 (AS-IS ComboSelChange clear 체인 L2666~2679/2706~2717/2727~2736/
      //   2740~2747 1:1) — 상위 combo 값이 실제로 바뀐 경우만, 같은 INSERT_GROUP_ID 4행의 하위 셀 clear.
      const clearTargets = GRID_CASCADE_CLEAR[binding];
      const prev = editingCellRef.current;
      const changed = prev?.binding === binding && cellStr(prev.oldVal) !== cellStr(newVal);
      if (clearTargets && changed) {
        for (const item of items) {
          if (item.CRUD_TYPE === 'I' && item.INSERT_GROUP_ID === gid) {
            const rec = item as Record<string, unknown>;
            clearTargets.forEach(k => {
              rec[k] = '';
            });
          }
        }
      }

      // ⭐ End Customer 자동 매핑 — Sales Site 콤보 변경 시 SCM_MST_SITE 기준정보
      //   (콤보 'SiteEndCustomerMapDMF0082')로 END_CUSTOMER 를 파생한다. 사용자 직접 입력 불가
      //   컬럼이라 여기서만 값이 채워진다. 유효 매핑이 없으면 위 clearTargets 가 이미 비운 상태 유지.
      //   (Business Plan div40 Model 팝업 파생 패턴의 Sales Price 판 — 여기선 Sales Site 콤보가 트리거.)
      if (binding === 'SCM_SITE_ID' && changed) {
        const ec = deriveEndCustomer(siteEcMapRef.current, cellStr(newVal));
        for (const item of items) {
          if (item.CRUD_TYPE === 'I' && item.INSERT_GROUP_ID === gid) {
            (item as Record<string, unknown>).END_CUSTOMER = ec;
          }
        }
      }
      editingCellRef.current = null;
      s.invalidate(true);
      // 묶음 동기화 · 하위 칸 비우기가 끝난 값으로 부모가 Model Group 판가 조회 여부를 판단한다.
      onInsertKeyEditedRef.current?.(gid);
    };
    g.cellEditEnded.addHandler(cellEditEndedHandler);
    g.pastedCell.addHandler(cellEditEndedHandler);

    const dblclickHandler = (ev: MouseEvent) => {
      // 읽기전용(main SAVE 권한 없음)이면 신규행 입력 팝업도 띄우지 않는다.
      if (g.isReadOnly) return;
      const ht = g.hitTest(ev);
      if (ht.cellType !== CellType.Cell) return;
      const col = g.columns[ht.col];
      const meta = visibleColumns.find(c => c.binding === col.binding);
      // 아이콘 표시 조건(formatHandler :485-489, 504)과 동일화 — _inputEditType 무관,
      //   FPModal/FPTextModal 이면 insert 시 팝업 편집 가능(주석 :500-502 의도와 일치).
      if (meta?._ctrlType !== 'FPModal' && meta?._ctrlType !== 'FPTextModal') return;
      const row = g.rows[ht.row].dataItem as FuturePriceRow | undefined;
      if (!row || row.CRUD_TYPE !== 'I') return;
      if (meta._modalKey) onPopupCellDblClick?.(meta._modalKey, row);
    };
    // ⭐ 더블클릭 — 네이티브 'dblclick' 대신 click 2회를 직접 판정한다 (BusinessPlanGrid.tsx
    //   2026-09-02 선례 1:1). 원인: 공용 DataGrid 의 selectionChanged → refresh(false) 가
    //   첫 클릭마다 셀 DOM 을 다시 그려 두 클릭이 서로 다른 DOM 엘리먼트에 떨어지고, 브라우저가
    //   dblclick 을 합성하지 못한다(실측: click 은 오지만 dblclick 은 오지 않음). click 은 DOM
    //   재생성과 무관하게 매번 발생하므로 같은 논리 셀(hitTest row/col)을 임계시간 안에 두 번
    //   클릭하면 더블클릭으로 본다.
    const DBLCLICK_MS = 400;
    let lastClickTs = 0;
    let lastClickRow = -1;
    let lastClickCol = -1;
    let lastClickType: CellType | -1 = -1;
    const clickAsDblHandler = (ev: MouseEvent) => {
      const ht = g.hitTest(ev);
      const now = ev.timeStamp;
      const sameCell =
        ht.row === lastClickRow && ht.col === lastClickCol && ht.cellType === lastClickType;
      if (sameCell && now - lastClickTs > 0 && now - lastClickTs < DBLCLICK_MS) {
        // 3연속 클릭이 계속 더블로 잡히지 않도록 리셋.
        lastClickTs = 0;
        lastClickRow = -1;
        lastClickCol = -1;
        lastClickType = -1;
        dblclickHandler(ev);
        return;
      }
      lastClickTs = now;
      lastClickRow = ht.row;
      lastClickCol = ht.col;
      lastClickType = ht.cellType;
    };
    g.hostElement.addEventListener('click', clickAsDblHandler);

    // ⭐ v4 (2026-06-21) — Scroll 시 머지 그룹 재계산 trigger.
    //   scrollPositionChanged → g.invalidate() → mergeManager 가 새 viewRange.row/row2 로
    //   머지 범위 재계산 → 새 viewport 첫 row 가 머지 그룹 top → cell content 항상 표시.
    const handleScrollInvalidate = () => g.invalidate();
    g.scrollPositionChanged.addHandler(handleScrollInvalidate);

    // ===== 머지 활성 (Wijmo API: g.allowMerging + g.mergeManager) =====
    //   AllowMerging.All = ColumnHeaders | RowHeaders | Cells (헤더 + 데이터 cell 모두)
    g.allowMerging = AllowMerging.All;

    // 좌측 fixed cols + 동적 cols ColumnHeader 의 allowMerging 강제 (column 단위 flag)
    for (let i = 0; i < g.columns.length; i++) {
      g.columns[i].allowMerging = true;
    }

    // MergeManager subclass — 헤더 + Cell 계층 머지 (사용자 요구 2026-06-03 v5)
    class HierarchicalMergeManager extends MergeManager {
      getMergedRange(panel: GridPanel, r: number, c: number, _clip = true): CellRange | null {
        const col = panel.columns[c];
        if (!col) return null;
        const binding = col.binding ?? '';

        // ===== ① Data Cell — 좌측 fixed cols 계층 머지 (v4 viewport row 제한 패턴) =====
        if (panel.cellType === CellType.Cell && fixedBindings.includes(binding)) {
          const view = panel.rows;
          const rowItem = (i: number): Record<string, unknown> | undefined =>
            (view[i] as unknown as { dataItem?: Record<string, unknown> })?.dataItem;
          const cur = rowItem(r);
          if (!cur) return null;
          const minRow = panel.viewRange.row;
          const maxRow = panel.viewRange.row2;
          const measureIdx = fixedBindings.indexOf('MEASURE');
          const curIdx = fixedBindings.indexOf(binding);

          // 신규행(INSERT): 같은 INSERT_GROUP_ID 4행의 MEASURE 앞 고정컬럼만 세로 머지.
          //   (MEASURE 및 이후·가격 컬럼은 행별 분리 — measure 별 distinct.)
          //   머지셀 앵커=그룹 최상단 행 → beginningEdit 가 고정컬럼은 행 무관 편집 허용(공유값).
          if (cur.CRUD_TYPE === 'I') {
            if (measureIdx >= 0 && curIdx >= measureIdx) return null;
            const gid = cur.INSERT_GROUP_ID;
            const sameGroup = (i: number): boolean => {
              const it = rowItem(i);
              return !!it && it.CRUD_TYPE === 'I' && it.INSERT_GROUP_ID === gid;
            };
            let g1 = r,
              g2 = r;
            while (g1 > minRow && sameGroup(g1 - 1)) g1--;
            while (g2 < maxRow && sameGroup(g2 + 1)) g2++;
            if (g1 === g2) return null;
            return new CellRange(g1, c, g2, c);
          }

          const fixedIdx = fixedBindings.indexOf(binding);
          const leftBindings = fixedBindings.slice(0, fixedIdx + 1);
          const sameRow = (a: number, b: number): boolean => {
            const ra = rowItem(a);
            const rb = rowItem(b);
            if (!ra || !rb) return false;
            // 기존행이 신규행으로 확장/신규행과 병합 방지 (신규행은 위 분기에서 그룹 머지).
            if (ra.CRUD_TYPE === 'I' || rb.CRUD_TYPE === 'I') return false;
            // 조회 당시 통화가 다른 묶음끼리는 합치지 않는다 — 저장 전에 통화를 바꿔 지금 값이 같아져도
            //   (예: JPY 로 분리된 묶음을 USD 로 되돌림) 아직 별개의 묶음이다. 합쳐 그리면 Currency 칸이
            //   두 묶음에 걸친 한 칸이 되어 한쪽만 고를 수 없고, 편집이 맨 윗행(원래 묶음)으로 잡혀 엉뚱한
            //   묶음의 통화가 바뀌었다(사용자 보고 2026-10-14). 기준은 저장·묶음 찾기와 같은 origKeyOf.
            if (
              origKeyOf(ra as unknown as FuturePriceRow) !==
              origKeyOf(rb as unknown as FuturePriceRow)
            )
              return false;
            return leftBindings.every(
              k =>
                ((ra as Record<string, string>)[k] ?? '') ===
                ((rb as Record<string, string>)[k] ?? '')
            );
          };
          let r1 = r,
            r2 = r;
          while (r1 > minRow && sameRow(r1 - 1, r)) r1--;
          while (r2 < maxRow && sameRow(r2 + 1, r)) r2++;
          if (r1 === r2) return null;
          return new CellRange(r1, c, r2, c);
        }

        // ===== ② ColumnHeader — 정적 column verticalSpan + 동적 column horizontal merge =====
        if (panel.cellType === CellType.ColumnHeader) {
          if (fixedBindings.includes(binding)) {
            return new CellRange(0, c, panel.rows.length - 1, c);
          }
          const dyn = getDynKey(binding);
          if (dyn.kind === 'W') {
            if (r === 0) {
              let c1 = c,
                c2 = c;
              while (c1 > 0) {
                const p = getDynKey(panel.columns[c1 - 1].binding ?? '');
                if (p.kind === 'W' && p.ym === dyn.ym) c1--;
                else break;
              }
              while (c2 < panel.columns.length - 1) {
                const n = getDynKey(panel.columns[c2 + 1].binding ?? '');
                if (n.kind === 'W' && n.ym === dyn.ym) c2++;
                else break;
              }
              return new CellRange(0, c1, 0, c2);
            }
            if (r === 1) {
              let c1 = c,
                c2 = c;
              while (c1 > 0) {
                const p = getDynKey(panel.columns[c1 - 1].binding ?? '');
                if (p.kind === 'W' && p.wk === dyn.wk && p.ym === dyn.ym) c1--;
                else break;
              }
              while (c2 < panel.columns.length - 1) {
                const n = getDynKey(panel.columns[c2 + 1].binding ?? '');
                if (n.kind === 'W' && n.wk === dyn.wk && n.ym === dyn.ym) c2++;
                else break;
              }
              return new CellRange(1, c1, 1, c2);
            }
          }
        }
        return null;
      }
    }
    g.mergeManager = new HierarchicalMergeManager();

    g.invalidate(true);

    return () => {
      // cleanup 시점에 grid 가 unmount 됐을 수도 — null safe.
      try {
        g.formatItem?.removeHandler(formatHandler);
      } catch {
        /* unmount race */
      }
      try {
        g.beginningEdit?.removeHandler(beginningEditHandler);
      } catch {
        /* unmount race */
      }
      try {
        g.pastingCell?.removeHandler(pastingCellHandler);
      } catch {
        /* unmount race */
      }
      try {
        g.cellEditEnded?.removeHandler(cellEditEndedHandler);
      } catch {
        /* unmount race */
      }
      try {
        g.pastedCell?.removeHandler(cellEditEndedHandler);
      } catch {
        /* unmount race */
      }
      try {
        g.hostElement?.removeEventListener('click', clickAsDblHandler);
      } catch {
        /* unmount race */
      }
      try {
        g.scrollPositionChanged?.removeHandler(handleScrollInvalidate);
      } catch {
        /* unmount race */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleColumns, dynBindings, onPopupCellDblClick, todayCutoff, isPastDynCol]);

  // ⭐ hook #93 P-B — 다단 헤더 총높이 = 48px 고정 (1단 48 / 2단 24×2 / 3단 16×3).
  //   별도 단일 효과(merge/format 효과와 분리 = 무간섭). height 조작은 오직 이 한 곳.
  //   원인: 공유 wrapper 가 columnGroups 재적용 시 정적 1단 컬럼에 height 48 부여 →
  //         Wijmo 규칙(헤더 row 높이 = 그 row 컬럼 height 의 max) → 정적 48 잔여 → 3행×48=144 비대.
  //   처리: 실제 rowCount(columnHeaders.rows.length) 로 per=48/rowCount → rows.defaultSize + 각 row.height.
  //         (Wijmo: Column 에는 height 속성 없음(no-op) → 헤더 row 높이는 columnHeaders.rows(Row.height)로만 제어.)
  //         정적 컬럼은 mergeManager verticalSpan(CellRange(0,c,rows-1,c)) 으로 시각적 풀높이 48 유지.
  //   wrapper rebuild 가 height 를 되돌리므로 updatedLayout 에 재적용 + guard 로 무한루프 방지.
  useEffect(() => {
    const g = (gridRef as { current: FlexGridType<FuturePriceRow> | null } | null)?.current;
    if (!g) return;

    const applyHeaderHeight = () => {
      // (0-b) MEASURE DataMap 재부착 — UI Category Measure 메타(RTF_SYS_RP→'RTF') 는 콤보가 아니라
      //     화면이 만드는 맵이라 공용 staticColumns 경로를 안 탄다. wrapper 가 columnGroups 를
      //     재적용하며 col.dataMap 을 undefined 로 덮으므로 매 layout 재부착한다
      //     (guard: 동일 참조면 skip → 무한루프 차단, invalidate 미호출). 메타 없으면 해제(raw 코드).
      //   셀 콤보는 여기서 손대지 않는다 — 공용 DataGrid 가 컬럼 메타로 만든 DataMap 이 그대로
      //     columnGroups 에 실려 온다. 여기서 다시 붙이면 PARAM10/PARAM2 결과를 덮어쓴다.
      for (let i = 0; i < g.columns.length; i++) {
        const col = g.columns[i];
        if ((col.binding ?? '') !== 'MEASURE') continue;
        if (measureDataMap) {
          if (col.dataMap !== measureDataMap) col.dataMap = measureDataMap;
        } else if (col.dataMap) {
          col.dataMap = null;
        }
      }
      const headerRows = g.columnHeaders?.rows;
      if (!headerRows || headerRows.length === 0) return;
      const rowCount = headerRows.length; // 실제 rowCount (1/2/3) — dynBindings 파생 추정 금지
      const per = Math.round(48 / rowCount); // 1단 48 / 2단 24 / 3단 16
      // guard: 이미 목표면 skip (무한루프 방지). 모든 단을 본다 — 첫 단만 보면 일부 단만 되돌아간 경우를
      //   놓친다. 형제 PriceBatchInputModal normalizeHeader 와 같은 판정(2026-10-14 보강).
      if (
        Math.round(headerRows.defaultSize) === per &&
        Array.from({ length: rowCount }).every(
          (_, i) => Math.round(headerRows[i]?.height ?? 0) === per
        )
      ) {
        return;
      }
      headerRows.defaultSize = per;
      for (let i = 0; i < headerRows.length; i++) headerRows[i].height = per;
    };

    g.updatedLayout.addHandler(applyHeaderHeight);
    applyHeaderHeight();

    return () => {
      try {
        g.updatedLayout?.removeHandler(applyHeaderHeight);
      } catch {
        /* unmount race */
      }
    };
  }, [dynBindings, visibleColumns, measureDataMap, gridRef]);

  // ⭐ F4 Filter — FlexGridFilter 는 공용 DataGrid 가 만든다(아래 JSX 의 gridFilterRef). 여기서는 핸들러만 얹는다.
  //   금지: 여기서 new FlexGridFilter 를 만들지 말 것. DataGrid 밖에서 만든 필터에는 재조회 시 필터 유지
  //   (itemsSourceChanged 캡처/복원 · 끊긴 컬럼 재바인딩)가 걸리지 않아, 조회할 때마다 필터가 풀렸다
  //   (2026-10-27 DM 필터 유지 점검). 필터 대상 [''](F4 로 켠 컬럼만)·Clear 즉시 반영도 DataGrid 기본값이다.
  //   filterApplied: g.invalidate(true) → updatedLayout(applyHeaderHeight: 헤더48/dataMap) + formatItem(LOC backcolor) 재적용
  //   deps 에 dynBindings/visibleColumns 포함 → grid ready(데이터 로드) 후 실행.
  useEffect(() => {
    const g = (gridRef as { current: FlexGridType<FuturePriceRow> | null } | null)?.current;
    const f = gridFilterRef?.current;
    if (!g || f?.grid !== g) return;

    const onFilterApplied = () => {
      g.invalidate(true); // 헤더높이/LOC backcolor 재적용 (updatedLayout + formatItem)
    };
    f.filterApplied.addHandler(onFilterApplied);

    return () => {
      try {
        f?.filterApplied.removeHandler(onFilterApplied);
      } catch {
        /* unmount race */
      }
    };
  }, [dynBindings, visibleColumns, gridRef, gridFilterRef]);

  // ⭐ 조회조건 열기/닫기(extraConditions expand/collapse) 등으로 컨테이너 높이가 바뀌면
  //   계속 마운트된 Wijmo 그리드가 host 를 재측정하지 않아 하단 여백이 남는 사고(2026-06-30).
  //   래퍼 div 대신 그리드 자신의 hostElement(위 dblclickHandler 와 동일 참조)를 ResizeObserver 로
  //   감시 → invalidate(true) 로 레이아웃 재계산해 빈틈 제거 (wrapper div 없이도 앵커 확보).
  useEffect(() => {
    const g = (gridRef as { current: FlexGridType<FuturePriceRow> | null } | null)?.current;
    const el = g?.hostElement;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      try {
        g.invalidate(true);
      } catch {
        /* unmount race */
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [gridRef]);

  return (
    // <div className={styles.gridContainer} ref={gridBoxRef}>
    <DataGrid
      // ⚠️ key prop 금지 — sCls/lCls 는 이 화면에서 항상 undefined 라 실질 key 값은 colNm 목록뿐.
      //   즉 컬럼 표시/순서만 바뀌어도(Column Setting 저장 등) 매번 wrapper 를 통째로 재마운트해
      //   조회 완료 후 컬럼 추가 시 그리드가 재초기화되며 편집 가능 상태가 깨졌다(#23 회귀).
      //   컬럼 변경은 staticColumns/dynamicColumns prop 변경만으로 반영 — 아래 useEffect(dep에
      //   visibleColumns 포함)가 핸들러 재등록을 이미 전담하므로 remount 불필요.
      className={styles.grid}
      gridRef={gridRef as never}
      // 필수: gridFilterRef 를 넘겨 FlexGridFilter 를 DataGrid 가 만들게 한다 — 재조회 시 필터 유지가 여기 걸려 있다.
      gridFilterRef={gridFilterRef}
      // ⭐ F7 Save(편집행 'U') — EditTracker 로 변경 셀 추적 + 비-insert 행 자동 CRUD_TYPE='M' 마킹.
      editTrackerRef={editTrackerRef as never}
      staticColumns={mainStaticColumns}
      dynamicColumns={mainDynamicColumns}
      // @divisionId 토큰 콤보 해소 — TeambyDivision 은 40 이 owner 경로 전용 분기라 division 을
      //   안 실으면('ALL' 분기) 팀이 0건으로 와 DEPT_ID 가 코드로 노출된다(2026-08-26 보고).
      //   토큰이 없는 콤보는 BE makeComboQuery 가 여분 파라미터를 무시한다.
      //   따옴표는 apiClient.getCombo 의 quoteComboParams 가 멱등 처리하지만, 다른 화면
      //   (customer-model-mapping 등)과 같은 형태로 맞춰 캐시 키가 갈리지 않게 한다.
      comboParams={comboParams}
      itemsSource={rows as unknown as WijmoRowItem[]}
      autoGenerateColumns={false}
      // 읽기전용 자동 잠금을 main 시트 SAVE 권한으로 판정(메뉴 단위면 팝업 시트 SAVE 와 섞임)
      saveAuth={{ sheetName: SHEETS.MAIN }}
      // allowSorting prop 은 넘기지 않는다 - grid.allowSorting 이 truthy 면 wijmo
      //   _MouseHandler._mousedown 이 헤더 클릭 시 열 전체 선택(_mouseSelect)을 건너뛴다.
      //   공용 정렬(F3 스위치 + 헤더 클릭 + 아이콘)은 이 prop 없이도 그대로 동작한다.
      // ⭐ 데이터 셀 머지 — wrapper 가 allowMerging prop(default ColumnHeaders)을 매 렌더 재적용해
      //   effect 의 g.allowMerging=All 을 되돌림 → 셀 머지 OFF. prop 으로 All 전달해 일관 적용.
      allowMerging={AllowMerging.All}
      // ⭐ 헤더 높이 — wrapper prop 미사용. 위 단일 useEffect(hook #93 P-B)가 전담
      //   (정적 48 잔여까지 정규화 필요 → prop 의 defaultSize 단독으로는 불가, height 조작 일원화).
      // 헤더 경계 드래그 폭 자동 개인화 저장 — 키는 ColumnLayoutModal 저장값과 동일.
      columnWidthAutoSave={{
        menuId: MENU_ID,
        sheetName: TITLESET_SHEET,
        columnType: TITLESET_COLUMN_TYPE,
        divisionId,
      }}
    />
    // </div>
  );
};
