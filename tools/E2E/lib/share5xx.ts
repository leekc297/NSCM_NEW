// 읽기 시험 세션 공유(fixtures/test.ts D2)에서 /api/ 5xx 가 공유 화면을 버릴 사유인지 가린다(2026-12-01, 개선안 20261201021803_SELF).
//   근거: J20261130_220739 SCP0005 '버림(서버 5xx)' 59건의 5xx 는 notice/44/attachments 1건씩(Doc/verify/SCP0005/_test_timing.jsonl 1722~1791줄).
//   예외 = GET 이고 주소 경로가 /api/notice/<숫자>/attachments 인 5xx. 화면 밖 공지 첨부 조회라 화면 상태를 바꾸지 않는다.
//   call-proc, 화면 ID 주소, 다른 메서드, 메서드를 모르는 건, 그 밖의 5xx 는 종전대로 버린다.
//   판정(dberr 주석, 화면 실패 귀속)은 이 함수를 쓰지 않는다. 예외 건도 serverErrors 에 그대로 남는다.
export type ServerErr = { url: string; status: number; method?: string; body?: string };

const NOTICE_ATTACH = /^\/api\/notice\/\d+\/attachments$/;

/** 주소에서 경로만 꺼낸다(출처, 쿼리, 해시 제외). /api/ 가 없으면 빈 문자열 */
export function apiPath(url: string): string {
  const u = String(url || '').replace(/[?#].*$/, '');
  const i = u.indexOf('/api/');
  return i < 0 ? '' : u.slice(i);
}

/** 공유 화면을 버리지 않아도 되는 5xx 인가 */
export function shareSafe5xx(e: ServerErr): boolean {
  return String(e.method || '').toUpperCase() === 'GET' && NOTICE_ATTACH.test(apiPath(e.url));
}

/** 5xx 목록에서 공유 화면을 버릴 건만 돌려준다 */
export function shareDirty5xx(errs: ServerErr[]): ServerErr[] {
  return (errs || []).filter(e => !shareSafe5xx(e));
}

/** 버린 사유 문구: '서버 5xx <상태> <주소의 /api/ 뒤>'. 버릴 건이 없으면 빈 문자열 */
export function shareDirtyReason(errs: ServerErr[]): string {
  const d = shareDirty5xx(errs);
  if (!d.length) return '';
  return `서버 5xx ${d[0].status} ${String(d[0].url || '').replace(/^.*\/api\//, '')}`;
}
