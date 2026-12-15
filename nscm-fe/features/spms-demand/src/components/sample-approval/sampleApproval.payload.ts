// SDM 샘플 품의 공용 순수함수 — 신규품의 임시 Key / 체크 초기값 / 편집 초안 / 결재자 순번 재번호 / 결재선·통보선 벌크
//   (테스트 대상. JSX 없는 파일로 분리). 결재의뢰 작성 payload 는 화면마다 IN 이 달라 각 화면 utils 에 둔다.
//   벌크 규약 = lib/bulk-save 와 동일: 컬럼별 '^' 조인 1건, 빈 값은 ' '(공백 1칸) 센티널.
import { BULK_EMPTY, BULK_SEP } from '../../lib/bulk-save';
import { toText } from '../../lib/call-proc';

import type {
  ApprovalLineListPayload,
  ApprovalLinePayload,
  PicUserIdPayload,
} from './sampleApproval.api';
import {
  APR_DIVS_BINDING,
  APR_ORD_BINDING,
  DRAFTER_DIVS,
  DRAFTER_DIVS_CODE,
  DRAFTER_ORD,
  FLAG_ON,
  LAST_ORD,
  TARGET_AVAIL_BINDING,
  TARGET_CHECK_BINDING,
  TARGET_KEY_BINDING,
  TEMP_APR_ID_PREFIX,
} from './sampleApproval.constants';
import type {
  ApprovalUserRow,
  CutoffRow,
  DemandInfoDraft,
  DemandInfoRow,
  ReqApprovalDraft,
  ReqApprovalRow,
  SelectedApproval,
  SelectedPicuser,
  TargetRow,
  PicUserRow,
} from './sampleApproval.types';

/** 셀 값 → '^' 토큰 (빈 값 = ' ' 센티널) */
const token = (value: unknown): string => {
  const text = toText(value).trim();
  return text === '' ? BULK_EMPTY : text;
};

/**
 * 신규품의 임시 Key — 'TEMP' + 랜덤 32 hex = 36자 (2026-10-02).
 * crypto.randomUUID 는 secure context(https/localhost) 전용이라 http 서버에서 undefined — getRandomValues 를 쓴다.
 */
export const newTempAprId = (): string =>
  TEMP_APR_ID_PREFIX +
  Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), byte =>
    byte.toString(16).padStart(2, '0')
  ).join('');

/** 아직 결재의뢰 작성 전(서버 품의 행 없음)인 신규품의 Key 인가 */
export const isTempAprId = (aprId: string | null): boolean =>
  !!aprId && aprId.startsWith(TEMP_APR_ID_PREFIX);

/**
 * [1.] 품의 행의 저장 Cutoff(APR.CUTOFF_VER_ID) → 라디오 값.
 * 라디오 목록에 없으면(NULL·지난 주차) Current = 마지막 행 (SP 가 ORDER BY ISO_YYYYWW — 당주가 맨 뒤).
 * SP 도 전주 주차가 아닌 값은 전부 Current 로 조회하므로 화면 데이터와 라디오가 일치한다.
 */
export const pickCutoffVerId = (rows: CutoffRow[], saved: unknown): string => {
  const id = toText(saved).trim();
  if (rows.some(row => toText(row.CUTOFF_VER_ID) === id)) return id;
  return rows.length > 0 ? toText(rows[rows.length - 1].CUTOFF_VER_ID) : '';
};

/** 품의대상 커서 → 체크 초기 집합 (CNSN_REQ_CHO_YN = 'Y' 인 관리 No.) */
export const initialCheckedMgmtNos = (rows: TargetRow[]): Set<string> =>
  new Set(
    rows
      .filter(row => toText(row[TARGET_CHECK_BINDING]).trim().toUpperCase() === FLAG_ON)
      .map(row => toText(row[TARGET_KEY_BINDING]).trim())
      .filter(key => key !== '')
  );

/** 품의대상 행 체크 가능 여부 — CHECKED_AVAIL_YN = 'N' 만 잠금 */
export const isTargetCheckable = (row: TargetRow | undefined): boolean =>
  toText(row?.[TARGET_AVAIL_BINDING]).trim().toUpperCase() !== 'N';

/** 체크된 관리 No. — 그리드 행 순서 그대로 (결재의뢰 작성 ',' 리스트 순서 = 이 순서) */
export const checkedMgmtNosInOrder = (rows: TargetRow[], checked: ReadonlySet<string>): string[] =>
  rows
    .map(row => toText(row[TARGET_KEY_BINDING]).trim())
    .filter(key => key !== '' && checked.has(key));

/** 샘플요청정보 커서 단건 → [3.] 편집 초안 (없으면 빈 값) */
export const toDemandInfoDraft = (info: DemandInfoRow | undefined): DemandInfoDraft => ({
  devSpCd: toText(info?.DEV_SP_CD),
  custDevSpCd: toText(info?.CUST_DEV_SP_CD),
  etcMatr: toText(info?.ETC_MATR),
});

/** 결재의뢰 커서 → [결재의뢰] 편집 초안 */
export const toReqApprovalDraft = (req: ReqApprovalRow | undefined): ReqApprovalDraft => ({
  aprTitNm: toText(req?.APR_TIT_NM),
  ctn: toText(req?.CTN),
});

/** [3.] 당사 개발단계 왼쪽 칸 — 빌드 차수 표시 (SampleBuildHeader 와 같은 조립: 구분+차수-묶음차수. 예 'B2-1') */
export const buildNoDisp = (info: DemandInfoRow | undefined): string => {
  if (!info) return '';
  const head = `${toText(info.DPJT_BUILD_TYPE)}${toText(info.DPJT_BUILD_SEQ)}`;
  const bind = toText(info.DPJT_BIND_SEQ);
  if (head === '' && bind === '') return '';
  return bind === '' ? head : `${head}-${bind}`;
};

/** 기안자 행 — SP 가 순서/구분에 '기안' 리터럴을 내린다. 이동·삭제·구분 편집 대상이 아니다 */
export const isDrafterRow = (row: ApprovalUserRow | undefined): boolean =>
  !!row &&
  (toText(row[APR_DIVS_BINDING]).trim() === DRAFTER_DIVS ||
    toText(row[APR_ORD_BINDING]).trim() === DRAFTER_ORD);

/**
 * 결재자 순번 재번호 — 기안자는 항상 맨 위(고정, 설계서 결재자지정 2.1), 나머지는 1..n, 마지막 행은 '최종' (2.2).
 * 기안자가 여럿이면 첫 행만 기안자로 두고 나머지는 결재자로 본다(방어).
 */
export const renumberApprovers = (rows: ApprovalUserRow[]): ApprovalUserRow[] => {
  const drafterIndex = rows.findIndex(isDrafterRow);
  const drafter = drafterIndex >= 0 ? rows[drafterIndex] : undefined;
  const others = rows.filter((_, index) => index !== drafterIndex);
  const numbered = others.map((row, index) => ({
    ...row,
    [APR_ORD_BINDING]: index === others.length - 1 ? LAST_ORD : String(index + 1),
  }));
  return drafter ? [drafter, ...numbered] : numbered;
};

/** 결재선 / 통보선 저장 payload — 행 컬럼 '^' 벌크 1건 (activeFlag 전부 'I'). 행 0건이면 null */
export const toApprovalLinePayload = (
  rows: ApprovalUserRow[],
  context: SelectedApproval & { sesDivisionId: string }
): ApprovalLinePayload | null => {
  if (rows.length === 0) return null;
  return {
    activeFlag: rows.map(() => 'I').join(BULK_SEP),
    dpjtCode: context.dpjtCode,
    dpjtBuildNo: context.dpjtBuildNo,
    aprId: context.aprId,
    userId: rows.map(row => token(row.USER_ID)).join(BULK_SEP),
    aprOrd: rows.map(row => token(row[APR_ORD_BINDING])).join(BULK_SEP),
    // 기안 행은 PKG 기안 코드 99 로 저장 — 결재요청 SP 가 99·90 을 빼고 결재선(NEXT_APPROVER)을 만든다
    aprDivs: rows
      .map(row => (isDrafterRow(row) ? DRAFTER_DIVS_CODE : token(row[APR_DIVS_BINDING])))
      .join(BULK_SEP),
    sesDivisionId: context.sesDivisionId,
  };
};

export const toPicUseridload = (
  rows: PicUserRow[],
  context: SelectedPicuser
): PicUserIdPayload | null => {
  return {
    dpjtKey: context.dpjtKey,
    dpjtBuildNo: context.dpjtBuildNo,
    dpjtBuildProcess: context.dpjtBuildProcess,
    picUserId: rows.map(row => token(row.USER_ID)).join(','),
    sesDivisionId: context.sesDivisionId,
  };
};

/**
 * 결재선명 저장 payload — 현재 결재선의 결재자 행을 이름과 함께 등록 ('I'). 결재자 0건이면 null.
 * 기안 행은 뺀다 — 불러오기 SP(P_SDM2050_GET_MY_APPROVAL_LINE)가 세션 사용자를 기안으로 맨 앞에 붙인다.
 */
export const toApprovalLineListPayload = (
  allRows: ApprovalUserRow[],
  aprLnNm: string,
  sesDivisionId: string
): ApprovalLineListPayload | null => {
  const rows = allRows.filter(row => !isDrafterRow(row));
  if (rows.length === 0) return null;
  return {
    activeFlag: rows.map(() => 'I').join(BULK_SEP),
    aprLnNm: aprLnNm.trim(),
    userId: rows.map(row => token(row.USER_ID)).join(BULK_SEP),
    aprOrd: rows.map(row => token(row[APR_ORD_BINDING])).join(BULK_SEP),
    aprDivs: rows.map(row => token(row[APR_DIVS_BINDING])).join(BULK_SEP),
    sesDivisionId,
  };
};

/**
 * 불러온 사용자 결재선 → 결재선 그리드 행. SP 가 붙인 기안(첫 행)만 남기고, 예전에 기안 행까지 저장된 결재선의
 * 중복 기안 행은 버린 뒤 재번호한다.
 */
export const toLoadedApprovalLine = (rows: ApprovalUserRow[]): ApprovalUserRow[] => {
  const drafterIndex = rows.findIndex(isDrafterRow);
  return renumberApprovers(
    rows.filter((row, index) => index === drafterIndex || !isDrafterRow(row))
  );
};

/** 통보자 순번 — 1..n (기안 없음, '최종' 없음) */
export const renumberNotifiers = (rows: ApprovalUserRow[]): ApprovalUserRow[] =>
  rows.map((row, index) => ({ ...row, [APR_ORD_BINDING]: String(index + 1) }));

export const renumberPicfiers = (rows: PicUserRow[]): PicUserRow[] =>
  rows.map((row, index) => ({ ...row }));

/** [2.] 체크 / [3.] 개발단계·기타사항 / [결재의뢰] 제목·내용 초안이 서버 값과 다른가 — Tree 이동 pending confirm 판정 */
export const hasDraftChanges = (
  checked: ReadonlySet<string>,
  targetRows: TargetRow[],
  demandDraft: DemandInfoDraft,
  info: DemandInfoRow | undefined,
  reqDraft: ReqApprovalDraft,
  req: ReqApprovalRow | undefined
): boolean => {
  const base = initialCheckedMgmtNos(targetRows);
  if (base.size !== checked.size || [...base].some(key => !checked.has(key))) return true;
  const demandBase = toDemandInfoDraft(info);
  if (
    demandBase.devSpCd !== demandDraft.devSpCd ||
    demandBase.custDevSpCd !== demandDraft.custDevSpCd ||
    demandBase.etcMatr !== demandDraft.etcMatr
  )
    return true;
  const reqBase = toReqApprovalDraft(req);
  return reqBase.aprTitNm !== reqDraft.aprTitNm || reqBase.ctn !== reqDraft.ctn;
};
