import { describe, expect, it } from 'vitest';

import type { RawFlexGridColumnConfig } from '@foundation/models';

import type { MainColumnMeta } from '../shipment-plan-fg.types';

import { buildColumns } from './shipment-plan-fg.buildColumns';

const admin = (colNm: string, display: boolean): RawFlexGridColumnConfig =>
  ({ colNm, colLblNm: colNm, visible: true, display }) as RawFlexGridColumnConfig;

// ShipmentPlanFgGrid 의 division overlay 입력 — 40 전용 컬럼은 visible = (division === '40')
const meta = (is40: boolean): MainColumnMeta[] =>
  [{ key: 'PRODUCT_GROUP', header: 'Product Group', visible: is40 }] as MainColumnMeta[];

const pick = (cols: RawFlexGridColumnConfig[], name: string) => {
  const c = cols.find(col => col.colNm === name);
  return { visible: c?.visible, display: c?.display };
};

describe('buildColumns division overlay', () => {
  it('40 사업부여도 개인화로 제외한 40 전용 컬럼(display=false)은 다시 켜지 않는다', () => {
    const out = buildColumns(meta(true), [admin('PRODUCT_GROUP', false)]);
    expect(pick(out, 'PRODUCT_GROUP').display).toBe(false);
  });

  it('40 사업부에서 개인화로 표시한 40 전용 컬럼은 보인다', () => {
    const out = buildColumns(meta(true), [admin('PRODUCT_GROUP', true)]);
    expect(pick(out, 'PRODUCT_GROUP')).toStrictEqual({ visible: true, display: true });
  });

  it('40 이 아닌 사업부에서는 개인화 표시여도 40 전용 컬럼을 숨긴다', () => {
    const out = buildColumns(meta(false), [admin('PRODUCT_GROUP', true)]);
    expect(pick(out, 'PRODUCT_GROUP')).toStrictEqual({ visible: false, display: false });
  });
});
