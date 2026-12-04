'use strict';
// wijmo-flexgrid 팩 계약 tobeProbe (contract_v1.json tobeProbe 절)
// 계약 함수 grid, cond, button, popup 의 각 동작을 tools/E2E/lib 기존 함수 경로에 대응시킴.
// lib 파일은 고치지 않음(CheckList 가 읽음). 여기서는 위치만 적고 불러오지 않음(lib 는 Playwright TS).
// kind: export = 모듈 export 함수, method = Nscm 클래스 메서드, member = export const probe 객체 멤버
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..', '..', '..');
const LIB = 'tools/E2E/lib';

const at = (file, name, kind) => ({ file: `${LIB}/${file}`, name, kind });

const CONTRACT = {
  name: 'tobeProbe',
  axis: 'tobeGrid',
  version: 'v1',
  functions: {
    grid: {
      args: ['page', 'gridId'],
      ops: {
        rows: [at('probe.ts', 'rowCount', 'member'), at('nscm.ts', 'gridRowCount', 'method')],
        cell: [at('probe.ts', 'value', 'member'), at('nscm.ts', 'gridCell', 'method')],
        setCell: [at('probe.ts', 'setByEditor', 'member'), at('nscm.ts', 'setCell', 'method')],
        select: [at('probe.ts', 'pickGrid', 'member'), at('sheetid.ts', 'pickSheetGrid', 'export')],
      },
    },
    cond: {
      args: ['page', 'name'],
      ops: {
        get: [at('nscm.ts', 'fieldByLabel', 'method'), at('nscm.ts', 'fieldExists', 'method')],
        set: [at('nscm.ts', 'applyUserConds', 'method')],
        options: [at('probe.ts', 'dropdownOptions', 'export')],
      },
    },
    button: {
      args: ['page', 'label'],
      ops: {
        exists: [at('nscm.ts', 'subButtonVisible', 'method')],
        enabled: [at('nscm.ts', 'toolbarButton', 'method')],
        click: [at('nscm.ts', 'toolbarButton', 'method')],
        list: [at('nscm.ts', 'visibleButtons', 'method')],
      },
    },
    popup: {
      args: ['page', 'name'],
      ops: {
        open: [at('probe.ts', 'popupOnDblclick', 'member'), at('popupprobe.ts', 'waitPopup', 'export')],
        rows: [at('popupprobe.ts', 'popRows', 'export'), at('popupprobe.ts', 'popRowCount', 'export')],
        pick: [at('popupprobe.ts', 'pickRows', 'export')],
        close: [at('popupprobe.ts', 'closePopup', 'export')],
      },
    },
  },
  // contract_v1.json missing_rule: 대응 없음이면 미검증. 해당없음으로 바꾸지 않음
  whenMissing: '미검증',
};

// 계약 함수·동작 이름으로 lib 경로 목록을 돌려줌. 없으면 null(호출 측이 미검증으로 표시)
function impl(fn, op) {
  const f = CONTRACT.functions[fn];
  if (!f) return null;
  if (op == null) return f.ops;
  return f.ops[op] || null;
}

// 대응 전체를 평평한 목록으로 돌려줌
function entries() {
  const out = [];
  for (const [fn, f] of Object.entries(CONTRACT.functions)) {
    for (const [op, list] of Object.entries(f.ops)) {
      for (const e of list) out.push({ fn, op, ...e, abs: path.join(ROOT, e.file) });
    }
  }
  return out;
}

module.exports = { CONTRACT, impl, entries, ROOT };
