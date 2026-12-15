import { describe, expect, it } from 'vitest';

import { parseProcResponse } from './sample-prod-plan.api';

describe('parseProcResponse', () => {
  it('결과커서 CODE 0 = 성공, data 커서 행을 넘긴다', () => {
    const r = parseProcResponse(200, {
      result: { result: [{ CODE: '0', MSG: 'SUCCESS' }], data: [{ CHUNK: 'QUJD' }] },
    });
    expect(r).toEqual({ ok: true, message: 'SUCCESS', rows: [{ CHUNK: 'QUJD' }] });
  });

  it('CODE -1 = 검증 실패 (SP MSG 전달)', () => {
    const r = parseProcResponse(200, {
      result: { result: [{ CODE: '-1', MSG: '첨부파일 없음' }] },
    });
    expect(r.ok).toBe(false);
    expect(r.message).toBe('첨부파일 없음');
  });

  it('HTTP 500 (SP 예외) = 실패, BE message 전달', () => {
    const r = parseProcResponse(500, { message: 'ORA-20001', result: {} });
    expect(r).toEqual({ ok: false, message: 'ORA-20001', rows: [] });
  });

  it('결과커서 없음 = 실패', () => {
    expect(parseProcResponse(200, { result: {} }).ok).toBe(false);
  });
});
