import { FlexGrid } from '@mescius/wijmo.grid';
import { InputDate } from '@mescius/wijmo.input';
import { CollectionView } from '@mescius/wijmo';
import { buildConfirmNewPayload } from 'PAGE/utils/shipmentChangeRequestPlanSave';
import { buildNewRow, buildCopiedRow } from 'PAGE/utils/shipmentChangeRequestPlanInsert';
import { hasInvalidShipDate } from 'PAGE/hooks/useShipmentChangeRequestPlanValidation';
import { toDashDate, shipmentDateDerivedOf, str, firstMissingTransportModePrereq } from 'PAGE/utils/shipmentChangeRequestPlanDerive';
const isBlank = (v: any) => v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
const queried = { DIVISION_ID: '40', SHIPMENT_DATE: '2026-12-21', NEW_LT_DAY: '50', FROM_SITE: 'A', TO_SITE: 'B', INCOTERMS: 'DAP' };
const run = (name: string, src: any[], mk: () => any, edit: string | null, at = 0) => {
  const host = document.createElement('div'); document.body.appendChild(host);
  const grid = new FlexGrid(host, { autoGenerateColumns: false, columns: [{ binding: 'DIVISION_ID' }, { binding: 'SHIPMENT_DATE', format: 'yyyy-MM-dd' }], itemsSource: new CollectionView(src) });
  const row = { ...mk(), CRUD_TYPE: 'I', INCOTERMS: 'DAP' };
  if (at === 0) (grid.collectionView as any).sourceCollection.unshift(row); else (grid.collectionView as any).sourceCollection.push(row);
  grid.collectionView.refresh();
  const col = grid.getColumn('SHIPMENT_DATE'); const r = grid.rows.findIndex((x: any) => x.dataItem === row);
  if (edit) { const ed = new InputDate(document.createElement('div'), { format: 'yyyy-MM-dd', isRequired: false }); const [y, m, d] = edit.split('-').map(Number); ed.value = new Date(y, m - 1, d); grid.setCellData(r, col.index, ed.value, true); }
  const v = row.SHIPMENT_DATE as any;
  const before = hasInvalidShipDate([row]); if (row.SHIPMENT_DATE instanceof Date) row.SHIPMENT_DATE = toDashDate(v) as any;
  const der = shipmentDateDerivedOf(row, str(row.SHIPMENT_DATE)); if (der) row.SHIPMENT_DATE = der.date;
  const p = buildConfirmNewPayload([row], { userId: 'T', timeZone: 'AS054' } as any);
  console.log(JSON.stringify({ 경우: name, 컬럼형식: col.dataType, 값형식: v instanceof Date ? 'Date' : typeof v, 화면표시: grid.getCellData(r, col.index, true), 필수검사: isBlank(row.SHIPMENT_DATE) ? '막힘' : '통과', TransMode선행검사: firstMissingTransportModePrereq(row) ?? '통과', 문자변환전_검사: before, 저장전_검사: hasInvalidShipDate([row]), 보낸출하일: p.shipmentDate }));
};
run('조회 없이 New, 달력 선택', [], () => buildNewRow('40'), '2026-12-21');
run('조회 후 New(맨 위), 달력 선택', [{ ...queried }, { ...queried }], () => buildNewRow('40'), '2026-12-21');
run('조회 후 New(둘째 줄 이후), 달력 선택', [{ ...queried }], () => buildNewRow('40'), '2026-12-21', 1);
run('조회 후 Insert(복사), 날짜 그대로', [{ ...queried }], () => buildCopiedRow(queried, '40'), null);
run('조회 후 Insert(복사), 달력 선택', [{ ...queried }], () => buildCopiedRow(queried, '40'), '2026-12-28');
run('조회 없이 New, 날짜 비움', [], () => buildNewRow('40'), null);
