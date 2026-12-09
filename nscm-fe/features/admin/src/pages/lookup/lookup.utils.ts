import type { ActiveGrid, MENU_ID, RESPONSE_SET, SHEETS } from './lookup.constants';

type MasterRow = ResponseData<MENU_ID, SHEETS.LOOKUP_MASTER, RESPONSE_SET.SAVE>;
type DetailRow = ResponseData<MENU_ID, SHEETS.LOOKUP_DETAIL, RESPONSE_SET.SAVE>;

export const EMPTY_LOOKUP_MASTER_ROW = {
  LOOKUP_TYPE: '',
  DESCRIPTION: '',
  LOOKUP_GROUP: '',
  VALID_YN: 'Y',
  SEGMENT1: '',
  SEGMENT2: '',
  SEGMENT3: '',
  SEGMENT4: '',
  SEGMENT5: '',
  ATTRIBUTE1: '',
  ATTRIBUTE2: '',
  ATTRIBUTE3: '',
  ATTRIBUTE4: '',
  ATTRIBUTE5: '',
  ATTRIBUTE6: '',
  ATTRIBUTE7: '',
  ATTRIBUTE8: '',
  ATTRIBUTE9: '',
  ATTRIBUTE10: '',
  ATTRIBUTE11: '',
  ATTRIBUTE12: '',
  ATTRIBUTE13: '',
  ATTRIBUTE14: '',
  ATTRIBUTE15: '',
  CREATED_BY: '',
  CREATION_DATE: '',
  LAST_UPDATED_BY: '',
  LAST_UPDATE_DATE: '',
} as const satisfies MasterRow;

export const EMPTY_LOOKUP_DETAIL_ROW = {
  LOOKUP_TYPE: '',
  SEGMENT1: '-',
  SEGMENT2: '-',
  SEGMENT3: '-',
  SEGMENT4: '-',
  SEGMENT5: '-',
  VALID_YN: 'Y',
  ATTRIBUTE1: '',
  ATTRIBUTE2: '',
  ATTRIBUTE3: '',
  ATTRIBUTE4: '',
  ATTRIBUTE5: '',
  ATTRIBUTE6: '',
  ATTRIBUTE7: '',
  ATTRIBUTE8: '',
  ATTRIBUTE9: '',
  ATTRIBUTE10: '',
  ATTRIBUTE11: '',
  ATTRIBUTE12: '',
  ATTRIBUTE13: '',
  ATTRIBUTE14: '',
  ATTRIBUTE15: '',
  DISPLAY_SEQ: '0',
  DESCRIPTION: '',
  CREATED_BY: '',
  CREATION_DATE: '',
  LAST_UPDATED_BY: '',
  LAST_UPDATE_DATE: '',
} as const satisfies DetailRow;

const SEGMENT_FIELDS = ['SEGMENT1', 'SEGMENT2', 'SEGMENT3', 'SEGMENT4', 'SEGMENT5'] as const;

/*
 * 저장 전 키 중복 검사.
 *
 * 키가 겹치면 저장 SP 의 INSERT/UPDATE 가 PK 위반(ORA-00001)으로 실패하는데, BE 공통 예외 처리는
 * SQL 오류를 종류와 상관없이 "Sql Error"(-9994) 하나로 돌려준다. 그래서 응답으로는 중복인지 알 수
 * 없고, 저장 요청 전에 화면에서 걸러야 한다.
 *
 * 비교 값은 저장 SP 가 쓰는 값과 같게 맞춘다(PKG_SYS0010).
 *   - LOOKUP_TYPE: TRIM.
 *   - SEGMENT1~5: TRIM 후 빈 값은 '/'.
 *
 * 중복 판정은 대소문자를 무시한다(2026-12-04 요청). SP 와 PK 는 대소문자를 구분해 'abc' 와 'ABC' 가
 *   둘 다 들어가는데, 같은 정보로 보고 막는다. 그래서 중복 비교 키만 대문자로 바꾸고(toCompareKey),
 *   "키를 바꾼 행인가" 판정(is*KeyWrite)은 원래 글자 그대로 둔다 — 'abc' -> 'ABC' 처럼 대소문자만 고친
 *   수정도 저장 대상이 되고, 자기 원래 키와는 겹치지 않는 것으로 본다. 저장 값 자체는 바꾸지 않는다.
 */
const normalizeKeyValue = (value: WijmoPrimitive | null | undefined): string =>
  value == null ? '' : String(value).trim();

const normalizeSegment = (value: WijmoPrimitive | null | undefined): string => normalizeKeyValue(value) || '/';

/** 중복 비교용 키 — 대소문자 무시 */
const toCompareKey = (key: string): string => key.toUpperCase();

/** 하단 PK(SCM_ADM_LOOKUP_MASTER_DETAIL) = LOOKUP_TYPE + SEGMENT1~5 */
export const detailKeyOf = (row: DetailRow): string =>
  [
    normalizeKeyValue(row.LOOKUP_TYPE),
    normalizeSegment(row.SEGMENT1),
    normalizeSegment(row.SEGMENT2),
    normalizeSegment(row.SEGMENT3),
    normalizeSegment(row.SEGMENT4),
    normalizeSegment(row.SEGMENT5),
  ].join('||');

/** 저장으로 키가 새로 생기는 행인가 — 신규(I)이거나, 기존 행인데 키 값을 바꾼(M) 행 */
const isDetailKeyWrite = (
  row: DetailRow,
  originalValues?: Record<string, WijmoPrimitive>
): boolean => {
  if (row.CRUD_TYPE === 'I') return true;
  if (row.CRUD_TYPE !== 'M' || originalValues == null) return false;
  return SEGMENT_FIELDS.some(
    field =>
      field in originalValues &&
      normalizeSegment(originalValues[field]) !== normalizeSegment(row[field])
  );
};

/**
 * 하단(Lookup Values) 키 중복 행을 찾는다.
 *
 * 하단 조회 SP 는 그 Lookup Type 의 행을 Valid 여부와 상관없이 전부 내려주므로, 그리드 전체 행이
 * 곧 DB 에 있는 행이다. 그래서 변경 행끼리가 아니라 그리드 전체 행과 비교한다.
 *
 * 비교 범위
 *   - 검사 대상: 키가 새로 생기는 행(신규 I, 세그먼트를 바꾼 M).
 *   - 비교 상대: 그리드의 다른 모든 행. 삭제(D) 표시 행도 포함한다 — SP 는 행 순서대로 처리하므로
 *     같은 저장에서 지우고 다시 넣으면 순서에 따라 PK 위반이 날 수 있다. 삭제를 먼저 저장하면 된다.
 *   - 세그먼트를 바꾼 M 행은 원래 키를 비우므로, 다른 행과 비교할 때는 바뀐 키로 본다.
 */
export const findDuplicateDetailRow = (
  allRows: DetailRow[],
  getOriginalValues: (row: DetailRow) => Record<string, WijmoPrimitive> | undefined
): DetailRow | null => {
  const keyCount = new Map<string, number>();
  for (const row of allRows) {
    const key = toCompareKey(detailKeyOf(row));
    keyCount.set(key, (keyCount.get(key) ?? 0) + 1);
  }
  for (const row of allRows) {
    if (!isDetailKeyWrite(row, getOriginalValues(row))) continue;
    if ((keyCount.get(toCompareKey(detailKeyOf(row))) ?? 0) > 1) return row;
  }
  return null;
};

/** 상단 PK(SCM_ADM_LOOKUP_MASTER) = LOOKUP_TYPE */
const masterKeyOf = (row: MasterRow): string => normalizeKeyValue(row.LOOKUP_TYPE);

/** 조회 SP 가 LOOKUP_TYPE AS LOOKUP_TYPE_KEY 로 내려주는 원래 키(신규 행에는 없다) */
const masterOriginalKeyOf = (row: MasterRow): string =>
  normalizeKeyValue((row as MasterRow & { LOOKUP_TYPE_KEY?: string }).LOOKUP_TYPE_KEY);

/** 저장으로 키가 새로 생기는 행인가 — 신규(I)이거나, Lookup Type 이름을 바꾼(M) 행 */
const isMasterKeyWrite = (row: MasterRow): boolean => {
  if (row.CRUD_TYPE === 'I') return true;
  return row.CRUD_TYPE === 'M' && masterOriginalKeyOf(row) !== masterKeyOf(row);
};

/** 상단 저장 전 DB 전체 목록 조회가 필요한가 — 키가 새로 생기는 행이 있을 때만 */
export const hasMasterKeyWrite = (rows: MasterRow[]): boolean => rows.some(isMasterKeyWrite);

/**
 * 상단(Lookup Type) 키 중복 행을 찾는다.
 *
 * 상단 그리드는 검색 조건(Lookup Type 부분일치, Group, Valid)으로 거른 목록이라 화면에 없는
 * 기존 Lookup Type 이 있을 수 있다. 그래서 그리드 행에 더해 조건 없이 조회한 DB 전체 키(dbKeys)와도
 * 비교한다.
 *
 * 비교 범위
 *   - 검사 대상: 키가 새로 생기는 행(신규 I, 이름을 바꾼 M).
 *   - 같은 저장 안의 다른 행과 겹치면 중복.
 *   - DB 에 이미 있는 키와 겹치면 중복. 단 그 키가 이 행 자신의 원래 키면 제외한다.
 *     같은 저장에서 다른 행이 지우거나(D) 이름을 바꿔 비우는 키도 중복으로 본다 — SP 가 행 순서대로
 *     처리해 순서에 따라 PK 위반이 날 수 있다. 그 변경을 먼저 저장하면 된다.
 */
export const findDuplicateMasterRow = (
  gridRows: MasterRow[],
  dbKeys: ReadonlySet<string>
): MasterRow | null => {
  const keyCount = new Map<string, number>();
  for (const row of gridRows) {
    const key = toCompareKey(masterKeyOf(row));
    keyCount.set(key, (keyCount.get(key) ?? 0) + 1);
  }
  for (const row of gridRows) {
    if (!isMasterKeyWrite(row)) continue;
    const key = toCompareKey(masterKeyOf(row));
    // 빈 Lookup Type 은 중복이 아니라 필수값 누락이다 — 뒤의 필수값 검사(saveWithValidation)에 맡긴다.
    if (key === '') continue;
    if ((keyCount.get(key) ?? 0) > 1) return row;
    if (dbKeys.has(key) && key !== toCompareKey(masterOriginalKeyOf(row))) return row;
  }
  return null;
};

/** DB 전체 Lookup Type 키 집합(대소문자 무시 비교용 대문자) — 조건 없이 조회한 상단 결과에서 만든다 */
export const toMasterKeySet = (rows: MasterRow[]): Set<string> =>
  new Set(rows.map(row => toCompareKey(masterKeyOf(row))).filter(key => key !== ''));

/**
 * 저장 payload 정규화 — 비어 있거나 0 인 DISPLAY_SEQ 를 '0' 으로 채운다.
 *
 * 주의: DISPLAY_SEQ 는 타입 선언상 string 이지만 SP 결과(Oracle NUMBER)는 런타임에 number 로
 * 내려온다. 문자열 메서드(trim)를 직접 부르면 숫자 행에서 TypeError 가 나고, 그 예외가
 * onSave(클릭 핸들러) 밖으로 던져져 저장이 통째로 무반응이 된다. 반드시 String() 으로 감싼 뒤 판정한다.
 * 값 자체는 원본 타입 그대로 넘긴다 (숫자를 문자열로 바꾸지 않는다).
 */
export const sanitizeDetailRow = (row: DetailRow): DetailRow => {
  const displaySeq = row.DISPLAY_SEQ == null ? '' : String(row.DISPLAY_SEQ).trim();
  return {
    ...row,
    DISPLAY_SEQ: displaySeq === '' || displaySeq === '0' ? '0' : row.DISPLAY_SEQ,
  };
};

type SegmentKeyField = `${(typeof SEGMENT_FIELDS)[number]}_KEY`;

export type DetailSaveRow = DetailRow & Partial<Record<SegmentKeyField, string>>;

/**
 * 저장 payload 한 행 — 정규화 + UPDATE 대상 식별용 원본 세그먼트 값(SEGMENT1_KEY~5) 부착.
 *
 * Lookup Values 의 행 식별자는 LOOKUP_TYPE + SEGMENT1~5 다. 그래서 세그먼트를 수정한 뒤
 * 바뀐 값만 보내면 UPDATE 가 찾는 행이 없어 0건으로 끝나고, 오류도 없이 조용히 사라진다.
 * AS-IS(SCM0003_Lookup.cs "UPDATE용 KEY" 숨김 컬럼)는 바뀐 값과 원래 값을 함께 보내
 * 원래 값으로 대상을 찾고 바뀐 값을 쓴다. 그 규약을 그대로 따른다.
 *
 * 원본 값은 EditTracker 가 셀별로 보관한 편집 직전 값이다. 기록이 없는 셀은 편집된 적이
 * 없다는 뜻이므로 현재 값이 곧 원본이다. 조회 SP(P_SYS0010_GET_LOOKUP_MASTER_DETAIL)는
 * SEGMENT*_KEY 를 내려주지 않으므로 원본은 클라이언트에서만 알 수 있다.
 *
 * P_SYS0010_SAVE_LOOKUP_MASTER_DETAIL 은 UPDATE/DELETE 의 WHERE 에 NVL(SEGMENTn_KEY, SEGMENTn) 으로
 * 이 값을 쓴다(2026-12-03 로컬 DB 저장 본문 확인).
 */
export const toDetailSaveRow = (
  row: DetailRow,
  originalValues?: Record<string, WijmoPrimitive>
): DetailSaveRow => {
  const segmentKeys = {} as Record<SegmentKeyField, string>;
  SEGMENT_FIELDS.forEach(field => {
    const hasOriginal = originalValues != null && field in originalValues;
    const original = hasOriginal ? originalValues[field] : row[field];
    segmentKeys[`${field}_KEY`] = original == null ? '' : String(original);
  });

  return { ...sanitizeDetailRow(row), ...segmentKeys };
};

export interface SaveTarget {
  /** 저장할 영역 — 'main' 상단(Lookup Type) / 'sub' 하단(Lookup Values) */
  target: ActiveGrid;
  /** 저장 대상이 아닌 영역에도 변경분이 남는가 (사용자에게 알려야 한다) */
  otherHasChanges: boolean;
}

/**
 * 저장 대상 영역 판정 — 포커스가 아니라 변경분이 있는 영역을 고른다.
 *
 * 종전에는 포커스(activeGrid)만 봤다. 하단에 행을 넣은 뒤 상단을 한 번 클릭하고 저장하면
 * 상단이 대상이 되어, 상단에 변경이 없으면 "수정한 내용이 없습니다"가 뜨고 하단 신규행은
 * 그대로 남았다. 상단에 변경이 있었다면 상단만 저장되고 하단이 남는, 더 알아채기 어려운
 * 쪽으로 흘렀다.
 *
 * 입력은 CRUD_TYPE 이 붙은 행 수다. 그 값이 곧 그리드 행 앞의 상태 표시(I/M/D)라,
 * 화면에 표시가 보이는 영역이 저장 대상이 된다.
 *
 * 양쪽 다 변경분이 있으면 한 번에 한 영역만 저장된다(저장 SP 가 시트별로 갈린다). 이때만
 * 포커스를 쓰고, otherHasChanges 로 남는 쪽이 있음을 알린다.
 *
 * 둘 다 없으면 상단을 대상으로 돌려준다 — 저장 경로가 그대로 진행돼 "수정한 내용이 없습니다"가
 * 뜬다. 실제로 저장할 것이 없으므로 맞는 결과다.
 */
export const pickSaveTarget = (
  masterDirtyCount: number,
  detailDirtyCount: number,
  activeGrid: ActiveGrid
): SaveTarget => {
  if (masterDirtyCount > 0 && detailDirtyCount > 0) {
    return { target: activeGrid, otherHasChanges: true };
  }
  if (detailDirtyCount > 0) return { target: 'sub', otherHasChanges: false };
  return { target: 'main', otherHasChanges: false };
};
