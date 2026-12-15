// ⭐ SDM4020 — 저장 payload 순수함수 (테스트 대상).
import { toText } from '../../../lib/call-proc';
import type { DemandRow } from '../sample-demand.types';

import type { SaveDemandPayload } from './sample-demand.api';

/** CRUD_TYPE 'M' 행만 (공용 EditTracker 가 편집 확정 시 마킹) */
export const pickModifiedRows = (rows: DemandRow[]): DemandRow[] =>
  rows.filter(row => toText(row.CRUD_TYPE).trim() === 'M');

/** 행 1건 → 저장 SP IN (스칼라 단건 — SP 에 '^' 파서 없음) */
export const toSavePayload = (row: DemandRow, sesDivisionId: string): SaveDemandPayload => ({
  activeFlag: 'M',
  dpjtKey: toText(row.DPJT_KEY),
  dpjtMgmtNo: toText(row.DPJT_MGMT_NO),
  sampleVersion: toText(row.SAMPLE_VERSION),
  caCoatYn: toText(row.CA_COAT_YN),
  anCoatYn: toText(row.AN_COAT_YN),
  pkgYn: toText(row.PKG_YN),
  moduleYn: toText(row.MODULE_YN),
  prodCompCaYn: toText(row.PROD_COMP_CA_YN),
  prodCompAnYn: toText(row.PROD_COMP_AN_YN),
  prodCompAssyYn: toText(row.PROD_COMP_ASSY_YN),
  prodCompModlYn: toText(row.PROD_COMP_MODL_YN),
  sesDivisionId,
});
