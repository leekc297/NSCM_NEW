// ⭐ SPMS 공통 — 샘플 화면(SDM2010/2020/2030) 빌드 권한 판정 단일 원천.
//   원천 = PKG_SDM2010.P_SDM2010_GET_PJT_SAMPLE_BUILD 커서 DPJT_AUTH_TYPE (ADMIN / WRITE / READ — 2026-09-10 사용자 확정).
//   ADMIN·WRITE = 조회·수정·등록 전부 가능 / READ = 조회만 (커스텀 버튼 disabled, 공통 버튼 숨김, 그리드 편집 잠금).
import { toText } from './call-proc';

export const SAMPLE_AUTH = {
  ADMIN: 'ADMIN',
  WRITE: 'WRITE',
  READ: 'READ',
} as const;

const normalize = (authType: unknown): string => toText(authType).trim().toUpperCase();

/** 수정·등록 가능 권한 (ADMIN / WRITE). 빈 값·NONE·READ = false */
export const isSampleAuthEditable = (authType: unknown): boolean => {
  const auth = normalize(authType);
  return auth === SAMPLE_AUTH.ADMIN || auth === SAMPLE_AUTH.WRITE;
};

/** 조회 전용 권한 (READ) — 공통 버튼 숨김 판정용. 빈 값(미선택)은 false */
export const isSampleAuthReadOnly = (authType: unknown): boolean =>
  normalize(authType) === SAMPLE_AUTH.READ;
