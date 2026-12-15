import { describe, expect, it } from 'vitest';

import { isDemandCellEditable } from './production-request.editLock';

describe('isDemandCellEditable — 프로젝트 권한 × INPUT_TP_CD 메타', () => {
  it('권한(isEditable)이 없으면 편집형 컬럼이라도 잠금', () => {
    expect(isDemandCellEditable(false, 'O')).toBe(false);
    expect(isDemandCellEditable(false, 'M')).toBe(false);
  });

  it('권한이 있으면 편집형(O/IO/M/IM) 컬럼만 편집 가능', () => {
    expect(isDemandCellEditable(true, 'O')).toBe(true);
    expect(isDemandCellEditable(true, 'IO')).toBe(true);
    expect(isDemandCellEditable(true, 'M')).toBe(true);
    expect(isDemandCellEditable(true, 'IM')).toBe(true);
  });

  it('권한이 있어도 조회전용(S)·미지정 컬럼은 편집 불가', () => {
    expect(isDemandCellEditable(true, 'S')).toBe(false);
    expect(isDemandCellEditable(true, undefined)).toBe(false);
  });
});
