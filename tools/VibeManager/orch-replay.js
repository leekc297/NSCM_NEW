// 2026-12-08 사용자 지시 '아직 손대지 않은 것 보완 방안': 되돌린 반영의 AI 편집 결과 다시 쓰기(재반영 때 Claude 를 부르지 않음)
//   실측 12-08 13:59 지난 7일 반영 세션 992개 중 같은 개선안 두 번째 이후 반영 299개 = 반영 세션 맥락의 32.1%(VMO 전체 26.4%)
//   되돌림 뒤 다시 시작 308번 사유: 묶음 끝 되돌림 215, 창 종료로 끊김 42, 병렬 반영 불합격 25, 반영 실패 15, 게이트 실패 되돌림 10 (안 자체 실패가 아닌 되돌림이 대부분)
//   보관 = 안 자체는 합격(applied, verified)했는데 다른 안, 다른 작업 때문에 되돌릴 때만. AI 가 대상 밖 파일을 고쳤거나 사본 없는 대상이 있으면 보관하지 않음
//   다시 쓰기 = 대상 파일 내용(sha1)이 보관 때 반영 전 내용과 같고, 개선안 변경 내용(targets, before_after, verify)이 같을 때만. 하나라도 다르면 보관본을 지우고 종전대로 Claude 반영
//   끄기 = harness.json orch.applyReplay false
'use strict';
const fs = require('fs'); const path = require('path'); const crypto = require('crypto');
const sha = b => crypto.createHash('sha1').update(b).digest('hex');
const fileSha = f => { try { return sha(fs.readFileSync(f)); } catch { return 'absent'; } };
const propFp = pr => sha(JSON.stringify({ t: pr.targets || [], b: pr.before_after || '', v: pr.verify || '' })).slice(0, 16);
const rdir = snapDir => path.join(snapDir, 'replay');
const readJ = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

/** 되돌리기 직전 호출. o = { root, snapDir, pr, out, log, aiNew, skipped }. 반환 { kept, why } */
function keep(o) {
  const { root, snapDir, pr, out } = o;
  if (!out || !(out.applied === true || out.already_applied === true)) return { kept: false, why: '안 자체 반영 결과 없음' };
  if (o.aiNew && o.aiNew.length) return { kept: false, why: `AI 가 대상 밖 파일을 고침(${o.aiNew.slice(0, 3).join(', ')})` };
  if (o.skipped && o.skipped.length) return { kept: false, why: `사본 없는 대상 ${o.skipped.length}개` };
  const b = readJ(path.join(snapDir, 'before.json')); if (!b) return { kept: false, why: '반영 전 사본 없음' };
  const rels = [...(b.kept || []), ...(b.absent || [])]; if (!rels.length) return { kept: false, why: '대상 파일 없음' };
  const d = rdir(snapDir); try { fs.rmSync(d, { recursive: true, force: true }); } catch { }
  const pre = {}, post = {};
  for (const rel of rels) {
    pre[rel] = (b.kept || []).includes(rel) ? fileSha(path.join(snapDir, 'files', rel)) : 'absent';
    const cur = path.join(root, rel);
    if (fs.existsSync(cur) && fs.statSync(cur).isFile()) { const to = path.join(d, 'files', rel); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(cur, to); post[rel] = fileSha(to); }
    else post[rel] = 'absent';
  }
  if (rels.every(r => pre[r] === post[r]) && out.already_applied !== true) { try { fs.rmSync(d, { recursive: true, force: true }); } catch { } return { kept: false, why: '대상 파일 변경 없음' }; }
  const prev = readJ(path.join(snapDir, 'replay_n.json')) || {};
  fs.writeFileSync(path.join(d, 'replay.json'), JSON.stringify({ at: new Date().toISOString(), id: pr.id, fp: propFp(pr), out, log: o.log || '', pre, post }, null, 1), 'utf8');
  fs.writeFileSync(path.join(snapDir, 'replay_n.json'), JSON.stringify({ kept: (Number(prev.kept) || 0) + 1, used: Number(prev.used) || 0 }), 'utf8');
  return { kept: true, n: rels.length };
}

/** 반영 직전 호출(반영 전 사본을 뜬 뒤). o = { root, snapDir, pr, enabled }. 다시 쓸 수 있으면 대상 파일을 보관본으로 쓰고 runClaude 결과 모양을 돌려줌, 아니면 { skip: 이유 } */
function take(o) {
  const { root, snapDir, pr } = o; const d = rdir(snapDir); const j = readJ(path.join(d, 'replay.json'));
  if (!j) return { skip: '보관본 없음' };
  const drop = why => { try { fs.rmSync(d, { recursive: true, force: true }); } catch { } return { skip: why }; };
  if (o.enabled === false) return drop('설정 orch.applyReplay false');
  if (j.fp !== propFp(pr)) return drop('개선안 변경 내용이 보관 뒤 바뀜');
  const b = readJ(path.join(snapDir, 'before.json')); const rels = b ? [...(b.kept || []), ...(b.absent || [])] : [];
  const keys = Object.keys(j.pre); if (rels.length !== keys.length || rels.some(r => !(r in j.pre))) return drop('대상 파일 목록이 보관 때와 다름');
  for (const rel of keys) { const now = fileSha(path.join(root, rel)); if (now !== j.pre[rel]) return drop(`대상 파일이 보관 뒤 바뀜(${rel})`); }
  for (const rel of keys) { // 쓰기 전 보관본이 다 있는지 먼저 확인
    if (j.post[rel] !== 'absent' && fileSha(path.join(d, 'files', rel)) !== j.post[rel]) return drop(`보관본 손상(${rel})`);
  }
  for (const rel of keys) {
    const cur = path.join(root, rel);
    if (j.post[rel] === 'absent') { try { fs.rmSync(cur, { force: true }); } catch { } }
    else { fs.mkdirSync(path.dirname(cur), { recursive: true }); fs.copyFileSync(path.join(d, 'files', rel), cur); }
  }
  const n = readJ(path.join(snapDir, 'replay_n.json')) || {}; try { fs.writeFileSync(path.join(snapDir, 'replay_n.json'), JSON.stringify({ kept: Number(n.kept) || 0, used: (Number(n.used) || 0) + 1 }), 'utf8'); } catch { }
  drop('사용함');
  return { ok: true, replay: true, code: 0, ms: 0, log: j.log || '', text: '```json\n' + JSON.stringify(j.out) + '\n```', keptAt: j.at, files: keys.length };
}

module.exports = { keep, take, propFp, _fileSha: fileSha };
