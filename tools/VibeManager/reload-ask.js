// 2026-12-05 사용자 지시 '창을 다시 로드해야 하면 팝업으로 즉시 사용자 회신 받도록'
//   반영한 VM 코드가 창 다시 로드 뒤에 적용될 때, 오른쪽 아래 알림 대신 가운데 팝업(모달)으로 바로 묻는다.
//   버튼: '지금 다시 로드' / '작업 끝나면 다시 로드'(실행 중 체인이 있을 때) / 닫기(나중에)
//   팝업이 떠 있는 동안 들어온 요청은 파일만 모으고 팝업을 겹쳐 띄우지 않는다. 묻고 답한 기록은 orch events(reload.ask, reload.answer)에 남긴다.
'use strict';
const NOW = '지금 다시 로드'; const AFTER = '작업 끝나면 다시 로드';
/** o = { show(text, detail, buttons) → Promise<선택 또는 undefined>, reload(), busyCount() → 실행 중 체인 수, onChainEnd(fn) → 해제 함수, emit?(type, obj) } */
function make(o) {
  let open = false; let extra = new Set(); let waitOff = null;
  const emit = (t, x) => { try { if (o.emit) o.emit(t, x); } catch { /* 기록 실패는 묻기를 막지 않음 */ } };
  const count = () => { try { return Number(o.busyCount()) || 0; } catch { return 0; } };
  const stopWait = () => { if (waitOff) { try { waitOff(); } catch { } waitOff = null; } };
  const doReload = why => { stopWait(); emit('reload.run', { why }); try { o.reload(); } catch { } };
  function waitChains() {
    if (waitOff) return;
    const chk = () => { if (count() === 0) doReload('체인 끝'); };
    waitOff = o.onChainEnd(chk) || (() => { }); chk();
  }
  async function ask(text, files, info) {
    if (open) { for (const f of files || []) extra.add(f); return { merged: true }; }
    open = true; const t0 = Date.now(); const n = count(); const busy = !!(info && info.busy) || n > 0;
    const detail = busy ? `실행 중 체인 ${n}개. 지금 다시 로드하면 실행 중인 단계가 끊기고, 다시 로드 뒤 '끊긴 작업 재개'로 이어서 실행할 수 있습니다. '${AFTER}'를 고르면 실행 중 체인이 0개가 되면 자동으로 다시 로드합니다.` : '실행 중 체인 0개. 다시 로드해도 끊기는 작업이 없습니다.';
    const buttons = busy ? [NOW, AFTER] : [NOW];
    emit('reload.ask', { files: (files || []).slice(0, 20), busy: n });
    let a; try { a = await o.show(String(text || ''), detail, buttons); } catch { a = undefined; }
    open = false; const more = [...extra]; extra = new Set();
    emit('reload.answer', { answer: a || '나중에', waitMs: Date.now() - t0, more: more.length });
    if (a === NOW) doReload('사용자 지금');
    else if (a === AFTER) waitChains();
    return { answer: a || '', more };
  }
  return { ask, waiting: () => !!waitOff, dispose: stopWait, NOW, AFTER };
}
module.exports = { make, NOW, AFTER };
