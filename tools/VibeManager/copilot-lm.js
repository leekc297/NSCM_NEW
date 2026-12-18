'use strict';
// 2026-12-07 사용자 지시 'claude 에 연결할지? copilot 에 연결할지? 에 대한 설정' → '지금 만들기'
//   VM 설정 aiProvider = 'copilot' 이면 VMU, VMA 채팅 프롬프트를 VS Code 언어 모델 기능(vscode.lm)으로 Copilot 채팅 모델에 보냄.
//   접속은 VS Code Copilot 채팅과 같은 GitHub 서버(Anthropic 서버 api.anthropic.com 을 쓰지 않음). 보안망에서 Claude Code 가 막히고 채팅 창의 Claude 는 될 때 씀.
//   도구 없음: 파일 읽기, 수정, 명령 실행은 하지 않고 답만 받음. 첨부 파일(@파일)은 내용을 프롬프트에 붙여 보냄.
//   필요 조건: VS Code 1.90 이상(vscode.lm), Copilot 로그인, 조직 정책에서 그 모델 허용, 첫 호출 때 VS Code 가 묻는 사용 동의 1회.
const fs = require('fs'); const path = require('path');

const FILE_MAX = 100 * 1024; const FILES_MAX = 8; const HIST_MAX = 20;
function provider() { try { const v = require('./vm-settings').get('aiProvider', 'claude'); return v === 'copilot' ? 'copilot' : 'claude'; } catch { return 'claude'; } }
function wantModel() { try { return String(require('./vm-settings').get('copilotModel', '') || '').trim(); } catch { return ''; } }
function hasLm(vscode) { return !!(vscode && vscode.lm && typeof vscode.lm.selectChatModels === 'function'); }
const info = m => ({ id: String(m.id || ''), family: String(m.family || ''), name: String(m.name || ''), vendor: String(m.vendor || ''), version: String(m.version || ''), maxInputTokens: m.maxInputTokens || 0 });

/** 이 PC 에서 고를 수 있는 Copilot 모델 목록 */
async function listModels(vscode) {
  if (!hasLm(vscode)) throw new Error('VS Code 언어 모델 기능(vscode.lm) 없음. VS Code 1.90 이상 필요');
  const ms = await vscode.lm.selectChatModels({ vendor: 'copilot' });
  return (ms || []).map(info);
}
/** 모델 고르기: 설정 copilotModel(id 또는 family 일치) → 이름에 claude 든 첫 모델 → 첫 모델 */
async function pickModel(vscode, want) {
  if (!hasLm(vscode)) throw new Error('VS Code 언어 모델 기능(vscode.lm) 없음. VS Code 1.90 이상 필요');
  const ms = (await vscode.lm.selectChatModels({ vendor: 'copilot' })) || [];
  if (!ms.length) throw new Error('Copilot 채팅 모델 없음. GitHub Copilot Chat 확장 설치와 로그인 확인');
  const w = String(want == null ? wantModel() : want).trim().toLowerCase();
  if (w) { const m = ms.find(x => String(x.id).toLowerCase() === w) || ms.find(x => String(x.family).toLowerCase() === w); if (m) return m; throw new Error(`설정한 Copilot 모델 없음: ${want == null ? wantModel() : want}. 고를 수 있는 모델 = ${ms.map(x => x.id).join(', ')}`); }
  return ms.find(x => /claude/i.test(`${x.id} ${x.family} ${x.name}`)) || ms[0];
}
/** 첨부 파일 내용 붙이기(파일 8개, 파일마다 100KB 까지) */
function withFiles(prompt, files) {
  const parts = []; let n = 0;
  for (const f of (files || []).slice(0, FILES_MAX)) {
    const fp = String(f && (f.path || f) || ''); if (!fp) continue;
    try { const st = fs.statSync(fp); if (!st.isFile()) continue; let t = fs.readFileSync(fp, 'utf8'); const cut = t.length > FILE_MAX; if (cut) t = t.slice(0, FILE_MAX); parts.push(`[첨부 ${path.basename(fp)}${cut ? `, 앞 ${FILE_MAX / 1024}KB` : ''}] ${fp}\n\`\`\`\n${t}\n\`\`\``); n++; } catch { parts.push(`[첨부 읽기 실패] ${fp}`); }
  }
  return { text: parts.length ? `${parts.join('\n\n')}\n\n${prompt}` : prompt, n };
}
/** 오류 글: vscode.LanguageModelError code 를 우리말로 */
function errText(e) {
  const code = String(e && (e.code || (e.cause && e.cause.code)) || ''); const msg = String(e && e.message || e);
  if (/NoPermissions/i.test(code) || /consent|permission/i.test(msg)) return `Copilot 모델 사용 동의 없음(VS Code 가 묻는 창에서 허용 필요): ${msg}`;
  if (/Blocked/i.test(code)) return `Copilot 요청 차단(요청 한도 또는 정책): ${msg}`;
  if (/NotFound/i.test(code)) return `Copilot 모델 없음: ${msg}`;
  return msg;
}
/**
 * 질의 1회. hist = [{ role: 'user'|'assistant', text }] (창마다 앞 대화, 최대 20개)
 * onText(조각) 는 받는 대로 부름. 반환 { text, model }
 */
async function ask(vscode, o) {
  const m = await pickModel(vscode, o.model);
  const M = vscode.LanguageModelChatMessage;
  const msgs = [];
  for (const h of (o.hist || []).slice(-HIST_MAX)) msgs.push(h.role === 'assistant' ? M.Assistant(String(h.text || '')) : M.User(String(h.text || '')));
  msgs.push(M.User(String(o.prompt || '')));
  const res = await m.sendRequest(msgs, { justification: 'VibeManager VMU, VMA 채팅 프롬프트를 Copilot 모델에 보냄' }, o.token);
  let text = '';
  for await (const ch of res.text) { text += ch; if (o.onText) try { o.onText(ch, text); } catch { /* 표시만 */ } }
  return { text, model: info(m) };
}
module.exports = { provider, wantModel, listModels, pickModel, withFiles, ask, errText, hasLm, HIST_MAX };
