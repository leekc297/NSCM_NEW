// SDM2010 요청공정(REQ_ROUTE) 콤보 행 좁힘 — 순수함수 (테스트 대상. JSX 없는 파일로 분리).
//
// 원천 = admin 메타 CELL_COMBO_DATA_TYPE 의 콤보 SQL(SCM_ADM_CMBO_SQL_M, 다른 화면과 같은 경로).
// 콤보 SQL 이 SPMS_REQ_OPERATION 의 공법 5종(ALS_L/ALS_S/AZS/ETC/SF_D) × 공정 행을 그대로 주면
// 같은 공정명이 여러 번 뜬다. 공법은 행 컬럼이 아니라 선택 빌드 값이라 SQL 로 못 거르므로 여기서 좁힌다:
//   1) 선택 빌드의 공법(STACK_METHOD 컬럼)과 같은 행만
//   2) 1)이 0건이면(공법 값이 lookup 도메인과 어긋난 경우) 공법 조건을 버린다 — 빈 콤보 방지
//   3) 남은 행에서 코드 중복 제거 (2)로 떨어졌을 때 대비. 첫 행 우선 = 콤보 SQL ORDER BY 순서)
// '수요입력'(ATTRIBUTE7)='Y' 거르기는 콤보 SQL WHERE 몫이다.
import { toText } from '../../../lib/call-proc';
import { REQ_ROUTE_STACK_METHOD_KEY } from '../production-request.constants';

/** 콤보 SQL 응답 1행 */
export type LookupRow = Record<string, string>;

export const narrowReqRouteRows = (
  rows: LookupRow[],
  stackMethod: string | undefined,
  codeKey: string
): LookupRow[] => {
  const method = toText(stackMethod).trim();
  const byMethod = method
    ? rows.filter(row => toText(row[REQ_ROUTE_STACK_METHOD_KEY]).trim() === method)
    : [];
  const scoped = byMethod.length > 0 ? byMethod : rows;

  const seen = new Set<string>();
  return scoped.filter(row => {
    const code = toText(row[codeKey]);
    if (!code || seen.has(code)) return false;
    seen.add(code);
    return true;
  });
};
