// vm-hot: plain
// 개선안 20261217043756_INC: 반영 지시문 줄 함수(moduleTestLines, gatePromptLines)를 orch-improve.js 에서 옮김.
//   orch-improve.js 는 타이머, 구독자를 쥐어 창 다시 로드 전까지 옛 판이라 12-17 00:07 반영한 줄이 00:36, 03:33 반영 지시문에 없었음.
//   상태 없음. 바깥 함수는 인자 d 로 받음(d.norm, d.testTargetsFor, d.gateSpec, d.note). './' 의존 없음 = 정기 점검 hotReload 로 바로 다시 읽음
'use strict';

const note = (d, what, ex) => { try { if (d && typeof d.note === 'function') d.note(what, ex); } catch { } };

/** [고친 모듈의 시험] 줄. targets 의 tools/VibeManager/<이름>.js 를 부르는 시험 합집합을 run_all.js --only 명령 1줄로 줌 */
// 개선안 20261216235857_INC, 20261217043754_INC: 모듈 줄은 건수만. 반영 전 실패한 시험(pre S2)은 명령에 두고 새 실패만 고치게 적음
function moduleTestLines(targets, pre, d) {
  const norm = d && typeof d.norm === 'function' ? d.norm : (s => String(s || '').replace(/\\/g, '/'));
  const mods = [...new Set((targets || []).map(norm).filter(t => /^tools\/VibeManager\/[^/]+\.js$/i.test(t)))];
  const rows = []; const all = new Set();
  for (const m of mods) {
    let ts = []; try { ts = d && typeof d.testTargetsFor === 'function' ? d.testTargetsFor([m]) : []; } catch (ex) { note(d, 'moduleTests', ex); }
    if (!ts.length) continue;
    for (const t of ts) all.add(t.replace(/^tools\/VibeManager\/test\//, '').replace(/\.js$/i, ''));
    rows.push(`- ${m.replace(/^tools\/VibeManager\//, '')}: 시험 ${ts.length}개`);
  }
  if (!rows.length) return [];
  const names = [...all].sort();
  const preF = new Set();
  for (const k of (pre && pre.detailKeys) || []) { const x = /^S2\|(t_[\w.-]+)\.js$/.exec(String(k)); if (x) preF.add(x[1]); }
  for (const s of (pre && pre.detail) || []) { const x = /^S2 (t_[\w.-]+)\.js 실패: /.exec(String(s)); if (x) preF.add(x[1]); }
  const preIn = names.filter(n => preF.has(n));
  const L = ['', `[고친 모듈의 시험] 고친 모듈을 부르는 시험 ${names.length}개다. 마치기 전에 아래 명령 1줄로 돌리고, 출력에 FAIL 줄이 있으면 targets 안 시험이나 소스를 고친 뒤 다시 돌려 verify_result 에 결과 줄을 인용한다. 고치지 않은 모듈의 시험은 돌리지 않는다. 전체 시험(run_all.js 인자 없이)은 게이트가 돌린다.`,
    `node tools/VibeManager/test/run_all.js tools/VibeManager --only ${names.join(',')}`, ...rows];
  if (preIn.length) L.push(`반영 전부터 실패한 시험(명령에 둠, 새 실패만 고침): ${preIn.join(', ')}`);
  return L;
}

/** 개선안 20261126163554_SELF: 반영 지시문의 [반영 뒤 게이트 검사] 줄. 목록 = d.gateSpec(targets), 문장 규칙 기준 = 반영 전 게이트 style.per */
function gatePromptLines(targets, pre, d) {
  let spec = []; try { if (d && typeof d.gateSpec === 'function') spec = d.gateSpec(targets) || []; } catch (ex) { note(d, 'gateSpec', ex); }
  const mt = moduleTestLines(targets, pre, d);
  if (!spec.length) return mt.length ? [...mt, ''] : [];
  const L = [...mt, '', '[반영 뒤 게이트 검사] 아래 검사에서 반영 전보다 새로 어긋난 항목이 나오면 VMO 가 반영을 되돌린다.', ...spec.map(s => `- ${s.id} ${s.what}${s.cmd ? `: ${s.cmd}` : ''}`)];
  if (spec.some(s => s.id === 'S11')) {
    const st = pre && pre.style;
    L.push('문장 규칙 검사(python tools/Docs/doc_style.py <파일> --quiet)는 파일별 위반 수가 아래 수보다 늘면 반영을 되돌림. 마치기 전에 이 명령을 돌려 늘지 않았는지 확인하고 결과를 verify_result 에 인용함.');
    L.push(st && st.ok ? `반영 전 문장 규칙 위반 수: ${Object.entries(st.per || {}).map(([f, n]) => `${f} ${n}`).join(', ') || '대상 0개'}` : `반영 전 문장 규칙 위반 수: 미측정${st && st.why ? `(${st.why})` : ''}. 편집 전에 위 명령으로 재고 그 수를 기준으로 삼음.`);
  }
  L.push('');
  return L;
}

module.exports = { moduleTestLines, gatePromptLines };
