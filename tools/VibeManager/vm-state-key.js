// 창 상태 키 함수(2026-12-02 개선안 20261202171745_SELF, 멀티 프로젝트 플랜 Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.6절)
//   key(projectId, name): 프로젝트마다 workspaceState, globalState 키가 섞이지 않게 키 앞에 프로젝트 id 를 붙인다.
//   NSCM(기본 프로젝트) = 종전 이름 그대로(이전 값 옮기기 없음). 그 밖 = '<id>:<name>'.
//   제외 키(PC 캐시)는 프로젝트와 상관없어 접두를 붙이지 않는다.
'use strict';

const DEFAULT_PROJECT = 'NSCM';

// 대상 키(실측 위치)
const KEYS = [
  { name: 'vibeManager.runs', store: 'workspaceState', at: 'extension.js:15,198,200' },
  { name: 'vibeManager.lastId', store: 'workspaceState', at: 'extension.js:215,217,425,426,568,1050, workbench.js:1101,4578,4620,4624,4787,4791,5052,5056, prompt-panel.js:131,136' },
  { name: 'vibe.wb.state', store: 'workspaceState', at: 'workbench.js:1083', suffix: true }, // 두 번째 창부터 vibe.wb.state.<n>
  { name: 'vibe.wbfree.state', store: 'workspaceState', at: 'workbench.js:1083' }, // 공통 작업 창(VMA) stateKey()
  { name: 'vibe.prompt.state', store: 'workspaceState', at: 'prompt-panel.js:129,135,146' },
  { name: 'vibeManager.orch.logOn', store: 'globalState', at: 'workbench.js:4476,4929,5598' },
];

// 제외 키(PC 캐시)
const EXCLUDE = [
  { name: 'vibeManager.claudeVer', store: 'globalState', at: 'extension.js:39,44', why: 'PC 캐시' },
];

const isDefault = id => !id || String(id).toUpperCase() === DEFAULT_PROJECT;
const isExcluded = name => EXCLUDE.some(e => e.name === name);

function key(projectId, name) {
  if (isDefault(projectId) || isExcluded(name)) return name;
  return `${projectId}:${name}`;
}

module.exports = { key, KEYS, EXCLUDE, DEFAULT_PROJECT, isExcluded };
