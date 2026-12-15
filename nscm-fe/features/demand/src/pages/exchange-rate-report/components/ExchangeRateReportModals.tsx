import type { RawFlexGridColumnConfig } from '@foundation/models';

import { BizPlanExchangeRateModal } from './modals/BizPlanExchangeRateModal';
import { ExchangeRateVersionModal } from './modals/ExchangeRateVersionModal';

interface Props {
  divisionId: string;
  // Version 선택 — 열린 동안 누른 쪽 그리드에 값을 넣는다
  version: { open: boolean; close: () => void; onSelected: (versionNo: string) => void };
  bizPlan: {
    open: boolean;
    close: (saved: boolean) => void;
    columnMeta: RawFlexGridColumnConfig[];
    canSave: boolean;
    canExcel: boolean;
  };
}

// 화면 팝업 모음 (설계서 [개요] 팝업 목록) — Version 선택(전용, grid-1 · 2 공용), Biz Plan Exchange Rate(전용).
export const ExchangeRateReportModals = ({ divisionId, version, bizPlan }: Props) => (
  <>
    <ExchangeRateVersionModal
      open={version.open}
      modalClose={version.close}
      divisionId={divisionId}
      setSelectedValue={version.onSelected}
    />
    <BizPlanExchangeRateModal
      open={bizPlan.open}
      modalClose={bizPlan.close}
      divisionId={divisionId}
      columnMeta={bizPlan.columnMeta}
      canSave={bizPlan.canSave}
      canExcel={bizPlan.canExcel}
    />
  </>
);
