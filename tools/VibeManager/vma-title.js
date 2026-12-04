// vma-title.js: VMA 창 이름(2026-12-03 사용자 지시 'VMA 명칭 = 최초 프롬프트 내용을 간단히 표현한 이름, VMA - "간단명칭". 클릭해서 수정')
//   Claude Code 입력창처럼 첫 프롬프트로 대화 제목을 붙인다.
//   quick(text) = 바로 붙이는 임시 이름(입력 글 첫 문장 앞부분). ai(p, text) = Claude(haiku) 한 번 호출로 짧은 이름. 실패하면 null(임시 이름 유지)
//   ai 호출은 임시 폴더에서 띄움: 프로젝트 hook(프롬프트마다 룰 문맥 22KB 첨부), 프로젝트 CLAUDE.md 가 붙지 않게
'use strict';
const os = require('os');
const MAX = 24;

/** 이름 다듬기: 줄바꿈, 따옴표, 마크다운 기호, 앞뒤 공백 제거 뒤 MAX 자 */
function clean(s) {
  let t = String(s || '').replace(/\r/g, '').split('\n').map(x => x.trim()).find(x => x) || '';
  t = t.replace(/^(제목|이름|title)\s*[:：]\s*/i, '').replace(/^[#>*\-\s"'“”‘’`「『\[]+|["'“”‘’`」』\]\s.。]+$/g, '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
  return t.length > MAX ? t.slice(0, MAX).trim() : t;
}

/** 임시 이름: '!full', '!lite' 와 '[...]' 머리를 떼고 첫 문장 앞부분 */
function quick(text) {
  let t = String(text || '').replace(/^\s*!(full|lite)\b\s*/i, '').replace(/^\s*\[[^\]]{0,80}\]\s*/, '');
  t = (t.split(/\r?\n/).map(x => x.trim()).find(x => x) || '').replace(/https?:\/\/\S+/g, '').trim();
  const m = /^(.{4,}?[.?!。]|.{4,}?(?:해주세요|해 주세요|해줘|하세요|합니다|입니다|인가요|나요)(?=\s|$))/.exec(t); if (m) t = m[1];
  t = t.replace(/\s*(을|를)?\s*(해주세요|해 주세요|해줘|하세요|부탁합니다)[.?!]?$/, '').replace(/[.?!。]+$/, '').trim();
  if (t.length > MAX) t = t.slice(0, MAX - 1).trim() + '…';
  return t || 'VM 작업';
}

const PROMPT = '아래 요청을 한국어 짧은 제목으로 바꿔라. 4~16자 명사구 하나만 출력. 따옴표, 마침표, 설명, 머리말 없이 제목만.\n\n[요청]\n';

/** Claude(haiku) 한 번 호출. p = { claude, root }. 반환 Promise<string|null> */
function ai(p, text, o) {
  o = o || {};
  return new Promise(resolve => {
    const bin = (p && p.claude) || 'claude'; const ms = o.timeoutMs || 45000;
    let child; let out = ''; let done = false; const fin = v => { if (done) return; done = true; clearTimeout(t); resolve(v); };
    const args = ['-p', '--output-format', 'text', '--model', o.model || 'haiku'];
    try {
      const cp = o.cp || require('./proc-registry').cp('vma-title');
      child = cp.spawn(/\s/.test(bin) ? `"${bin}"` : bin, args, { cwd: os.tmpdir(), shell: process.platform === 'win32', windowsHide: true, env: Object.assign({}, process.env, { NSCM_SKIP_RULE_READ: '1', VIBE_HARNESS: '1' }) });
    } catch { return resolve(null); }
    const t = setTimeout(() => { try { require('./proc-registry').killTree(child.pid); } catch { /* 이미 끝남 */ } fin(null); }, ms);
    child.stdout.on('data', d => { out += d; if (out.length > 4000) out = out.slice(0, 4000); });
    child.on('error', () => fin(null));
    child.on('close', code => { const s = (o.clean || clean)(out); fin(code === 0 && s && s.length >= 2 ? s : null); });
    try { child.stdin.end((o.prompt || PROMPT) + String(text || '').slice(0, o.maxIn || 2000)); } catch { fin(null); } // 2026-12-04 next-prompt.js 가 지시문, 정리 함수, 입력 길이를 바꿔 씀
  });
}

module.exports = { quick, ai, clean, MAX, PROMPT };
