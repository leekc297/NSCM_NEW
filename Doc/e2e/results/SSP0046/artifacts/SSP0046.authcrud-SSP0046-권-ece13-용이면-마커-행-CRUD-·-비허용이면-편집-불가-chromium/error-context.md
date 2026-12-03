# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: SSP0046.authcrud.spec.ts >> SSP0046 권한별 CRUD @authcrud [kijung03.kim GUEST/SSP Viewer] >> 메뉴 접근 → 기대 버튼(SAVE/INSERT/DELETE/EDIT) ↔ 실제 노출·편집 → 허용이면 마커 행 CRUD · 비허용이면 편집 불가
- Location: ..\..\Doc\e2e\specs\SSP0046.authcrud.spec.ts:17:9

# Error details

```
Error: [kijung03.kim] 대표 Division 40 가 Division 후보에 있음

expect(received).toBeTruthy()

Received: false
```

# Page snapshot

```yaml
- generic [ref=f2e1]:
  - generic [ref=f2e2]:
    - banner [ref=f2e3]:
      - link "SCM 공급망관리시스템 Supply Chain Management system" [ref=f2e5] [cursor=pointer]:
        - /url: /view/SSP0046
        - generic [ref=f2e6]: SCM
        - generic [ref=f2e7]:
          - generic [ref=f2e8]: 공급망관리시스템
          - generic [ref=f2e9]: Supply Chain Management system
      - navigation [ref=f2e10]:
        - link "Demand" [ref=f2e11] [cursor=pointer]:
          - /url: /view/SSP0046
        - link "Supply" [ref=f2e12] [cursor=pointer]:
          - /url: /view/SSP0046
        - link "Shipping" [ref=f2e13] [cursor=pointer]:
          - /url: /view/SSP0046
        - link "Authority" [ref=f2e14] [cursor=pointer]:
          - /url: /view/SSP0046
      - generic [ref=f2e15]:
        - button "KOR" [ref=f2e17] [cursor=pointer]
        - button "김 김기정" [ref=f2e21] [cursor=pointer]:
          - paragraph [ref=f2e26]: 김
          - generic [ref=f2e27]: 김기정
    - generic [ref=f2e28]:
      - button [ref=f2e29] [cursor=pointer]
      - complementary [ref=f2e35]:
        - navigation [ref=f2e36]:
          - paragraph [ref=f2e37]: Shipping
          - generic [ref=f2e38]:
            - link [ref=f2e39] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e40]: Shipping Master
            - link "Distribution Route":
              - /url: /view/SSP0046
              - paragraph [ref=f2e43] [cursor=pointer]: Distribution Route
            - link "SSP Model PIC":
              - /url: /view/SSP0046
              - paragraph [ref=f2e44] [cursor=pointer]: SSP Model PIC
            - link "SSP Lot Size":
              - /url: /view/SSP0046
              - paragraph [ref=f2e45] [cursor=pointer]: SSP Lot Size
            - link "SSP Master Electrode":
              - /url: /view/SSP0046
              - paragraph [ref=f2e46] [cursor=pointer]: SSP Master Electrode
            - link "SSP Requestor PIC":
              - /url: /view/SSP0046
              - paragraph [ref=f2e47] [cursor=pointer]: SSP Requestor PIC
            - link "SSP Working Day":
              - /url: /view/SSP0046
              - paragraph [ref=f2e48] [cursor=pointer]: SSP Working Day
          - generic [ref=f2e49]:
            - link [ref=f2e50] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e51]: Shipping Schedule
            - link [ref=f2e54] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e55]: SSP Plan(Mobility & IT)
            - link [ref=f2e56] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e57]: SSP Request(Auto&ESS)
            - link [ref=f2e58] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e59]: SSP Plan(Electrode)
            - link [ref=f2e60] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e61]: SSP Plan(Auto & ESS)-WA_UC
            - link [ref=f2e62] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e63]: SSP Plan Detail
            - link [ref=f2e64] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e65]: SSP Change History
            - link [ref=f2e66] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e67]: SSP Plan(Auto & ESS)
            - link [ref=f2e68] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e69]: SSP Request(Mobility & IT)
            - link [ref=f2e70] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e71]: SSP Request(Electrode)
            - link [ref=f2e72] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e73]: SSP Change Request
            - link [ref=f2e74] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e75]: SSP Change Request Confirm
            - link [ref=f2e76] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e77]: Inventory Raw(Mobility & IT)
            - link [ref=f2e78] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e79]: SSP Change Request(Packer)
            - link [ref=f2e80] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e81]: SSP Change Request Confirm(Packer)
            - link [ref=f2e82] [cursor=pointer]:
              - /url: /view/SSP0046
              - paragraph [ref=f2e83]: SSP Request SEMI
      - main [ref=f2e84]:
        - generic [ref=f2e86]:
          - generic [ref=f2e87]:
            - generic [ref=f2e88]:
              - button "Home" [ref=f2e89] [cursor=pointer]
              - button "SSP Request(Auto&ESS)" [ref=f2e91] [cursor=pointer]
            - generic [ref=f2e96]:
              - button "Scroll tabs left" [disabled] [ref=f2e97]
              - button "Scroll tabs right" [disabled] [ref=f2e100]
              - button "Close others" [ref=f2e103] [cursor=pointer]
              - button "Close All" [ref=f2e104] [cursor=pointer]
          - generic [ref=f2e105]:
            - generic [ref=f2e108]:
              - generic [ref=f2e110]:
                - generic [ref=f2e111]:
                  - img [aria-hidden] [ref=f2e113] [cursor=pointer]
                  - paragraph [ref=f2e116]: SSP Request(Auto&ESS)
                - generic [ref=f2e117]:
                  - generic [ref=f2e118]: Shipping
                  - generic [ref=f2e123]: Shipping Schedule
                  - generic [ref=f2e128]: SSP Request(Auto&ESS)
                - generic [ref=f2e130]:
                  - generic [ref=f2e131]: Search Area
                  - switch [checked] [ref=f2e134] [cursor=pointer]
                - button "Full screen" [ref=f2e137] [cursor=pointer]
              - generic [ref=f2e147]:
                - generic [ref=f2e148]:
                  - generic [ref=f2e149]:
                    - generic [ref=f2e151]:
                      - generic [ref=f2e152]: Div
                      - generic [ref=f2e162]:
                        - combobox [ref=f2e163]
                        - button "Open" [ref=f2e165] [cursor=pointer]
                        - group [aria-hidden]
                    - generic [ref=f2e170]:
                      - generic [ref=f2e171]: Team
                      - generic [ref=f2e179] [cursor=pointer]:
                        - combobox "ALL" [ref=f2e180]
                        - button "Open" [ref=f2e182]
                        - group [aria-hidden]
                    - generic [ref=f2e187]:
                      - generic [ref=f2e188]: End Customer
                      - generic [ref=f2e196] [cursor=pointer]:
                        - combobox "ALL" [ref=f2e197]
                        - button "Open" [ref=f2e199]
                        - group [aria-hidden]
                    - generic [ref=f2e204]:
                      - generic [ref=f2e205]: Period
                      - generic [ref=f2e212]:
                        - textbox "YYYY.MM.DD" [disabled] [ref=f2e225]: 2026.12.02
                        - generic [ref=f2e226]: ~
                        - textbox "YYYY.MM.DD" [disabled] [ref=f2e239]: 2027.01.26
                    - generic [ref=f2e241]:
                      - generic [ref=f2e242]: Sales Site
                      - generic [ref=f2e250] [cursor=pointer]:
                        - combobox "ALL" [ref=f2e251]
                        - button "Open" [ref=f2e253]
                        - group [aria-hidden]
                    - generic [ref=f2e258]:
                      - generic [ref=f2e259]: PJT
                      - generic [ref=f2e264]:
                        - textbox [disabled] [ref=f2e267]
                        - button [disabled]
                    - generic [ref=f2e269]:
                      - generic [ref=f2e270]: Model/Nickname
                      - generic [ref=f2e276]:
                        - textbox [ref=f2e277]
                        - button [ref=f2e278] [cursor=pointer]
                    - generic [ref=f2e284]:
                      - generic [ref=f2e285]: From Site
                      - generic [ref=f2e293] [cursor=pointer]:
                        - combobox "ALL" [disabled] [ref=f2e294]
                        - generic [ref=f2e295]:
                          - button "Open" [disabled]
                        - group [aria-hidden]
                  - generic [ref=f2e296]:
                    - button [active] [ref=f2e297] [cursor=pointer]
                    - button [ref=f2e302] [cursor=pointer]
                - generic [ref=f2e307]:
                  - separator [ref=f2e308]
                  - generic [ref=f2e312]:
                    - generic [ref=f2e313]: Bucket
                    - generic [ref=f2e321]:
                      - combobox [ref=f2e322]: Daily
                      - button "Open" [ref=f2e324] [cursor=pointer]
                      - group [aria-hidden]
              - generic [ref=f2e328]:
                - generic:
                  - paragraph
                - generic [ref=f2e329]:
                  - generic "Measure" [ref=f2e330]:
                    - button "Measure" [ref=f2e331] [cursor=pointer]
                  - generic "Sort" [ref=f2e335]:
                    - button [ref=f2e336] [cursor=pointer]
                  - generic "Filter" [ref=f2e341]:
                    - button [ref=f2e342] [cursor=pointer]
                  - generic "Condition" [ref=f2e347]:
                    - button [ref=f2e348] [cursor=pointer]
                  - generic "Reset Condition" [ref=f2e358]:
                    - button [ref=f2e359] [cursor=pointer]
                  - generic "Excel" [ref=f2e366]:
                    - button [ref=f2e367] [cursor=pointer]
              - generic [ref=f2e377]:
                - button "Pack Biz" [ref=f2e378]
                - button "Cell Biz" [ref=f2e380]
              - generic [ref=f2e383]:
                - grid [ref=f2e384]:
                  - rowgroup [ref=f2e385]:
                    - generic:
                      - row "Div Model Nick Name From ( Plant ) To ( Sales-Site ) Team End Customer Project Code Incoterms FCST Type Trans Mode Measure Requestor No":
                        - columnheader "Div" [ref=f2e386]
                        - columnheader "Model" [ref=f2e387]
                        - columnheader "Nick Name" [ref=f2e388]
                        - columnheader "From ( Plant )" [ref=f2e389]
                        - columnheader "To ( Sales-Site )" [ref=f2e390]
                        - columnheader "Team" [ref=f2e391]
                        - columnheader "End Customer" [ref=f2e392]
                        - columnheader "Project Code" [ref=f2e393]
                        - columnheader "Incoterms" [ref=f2e394]
                        - columnheader "FCST Type" [ref=f2e395]
                        - columnheader "Trans Mode" [ref=f2e396]
                        - columnheader "Measure" [ref=f2e397]
                        - columnheader "Requestor" [ref=f2e398]
                        - gridcell "No" [ref=f2e399]
                        - gridcell [ref=f2e400]
                  - rowgroup [ref=f2e401]:
                    - row "Focus helper":
                      - gridcell "Focus helper" [ref=f2e403]
                  - generic [ref=f2e405]:
                    - generic:
                      - row "No"
                - generic [ref=f2e406]:
                  - status
                  - generic [ref=f2e407]: "0"
            - alert [ref=f2e408]:
              - generic [ref=f2e409] [cursor=pointer]
  - link "Wijmo Evaluation Version (5.20252.44)" [ref=f2e412] [cursor=pointer]:
    - /url: https://developer.mescius.com/licensing/wijmo?utm_source=Wijmo-In-App&utm_medium=Click-to-Site&utm_campaign=Wijmo-User-Analysis
```

# Test source

```ts
  1  | // 자동 생성 — tools/E2E/gen-e2e.js (2026-12-02) · 원천: Doc/gen/SSP0046/e2e_plan.json · 손으로 고치지 말고 룰/플랜을 고칠 것
  2  | import { test, expect } from '../../../tools/E2E/fixtures/test';
  3  | import * as fs from 'node:fs';
  4  | const PLAN = JSON.parse(fs.readFileSync(__dirname + '/SSP0046.plan.json', 'utf8'));
  5  | const MENU = "SSP0046";
  6  | import { crudCycle } from '../../../tools/E2E/lib/crud';
  7  | import { divisionCascade } from '../../../tools/E2E/lib/cascade';
  8  | 
  9  | // 계정별 권한 CRUD — 기대 권한은 To-Be 메타(그룹 소속 user_group_user.csv × 버튼 권한 btn_auth.csv), 데이터셋 그룹은 표기만. 로그인은 비밀번호 없는 /user/login(id)
  10 | const CODES: string[] = PLAN.menuBtnCodes || [];
  11 | const has = (arr: string[] | null, code: string) => arr ? arr.includes(code) : null;
  12 | for (const acc of PLAN.accounts) {
  13 |   const G = (acc.tobeGroups && acc.tobeGroups.length ? acc.tobeGroups : acc.groups) as string[];
  14 |   test.describe(`${MENU} 권한별 CRUD @authcrud [${acc.id} ${G.join('/')}]`, () => {
  15 |     test.use({ account: acc.id });
  16 |     const MARK = "E2E_" + acc.id.replace(/[^A-Za-z0-9]/g, '').slice(0, 6).toUpperCase() + Date.now().toString(36).toUpperCase().slice(-4);
  17 |     test('메뉴 접근 → 기대 버튼(SAVE/INSERT/DELETE/EDIT) ↔ 실제 노출·편집 → 허용이면 마커 행 CRUD · 비허용이면 편집 불가', async ({ nscm }) => {
  18 |       test.setTimeout(420_000); // 로그인 → 조회(최대 searchTimeoutMs) → CRUD 사이클(저장·재조회 반복) 예산
  19 |       const expSave = has(acc.expectedBtns, 'SAVE'), expIns = CODES.includes('INSERT') ? has(acc.expectedBtns, 'INSERT') : null, expDel = CODES.includes('DELETE') ? has(acc.expectedBtns, 'DELETE') : null, expEdit = CODES.includes('EDIT') ? has(acc.expectedBtns, 'EDIT') : null;
  20 |       test.info().annotations.push({ type: 'authcrud', description: `tobeGroups=${G.join('|') || '-'} menuAccess=${acc.menuAccess || '?'} expected=${acc.expectedBtns ? acc.expectedBtns.join('|') : '(btn_auth 미등록)'} dataset=${acc.groups.join('|')} matrix=${(acc.matrix || []).join(' ') || '-'}` });
  21 |       const r = await nscm.openScreen(MENU);
  22 |       if (!r.authorized || r.notFound) { expect.soft(acc.menuAccess, `[${acc.id}] 메뉴 권한 있음(user_group_menu) 인데 접근 불가 (authorized=${r.authorized} notFound=${r.notFound})`).not.toBe('Y'); return; }
  23 |       // 메뉴 권한 없는 계정도 URL 직접 접근으로는 열린다(To-Be FE 라우트 가드 없음) → 기록하고, 버튼·편집은 '없어야 함' 으로 계속 검증
  24 |       if (acc.menuAccess === 'N') test.info().annotations.push({ type: 'gap', description: `메뉴 권한(user_group_menu) 없는 계정이 /view/${MENU} 직접 접근으로 열림` });
  25 |       // 2026-10-27: division 모드(사용자가 화면 지정) = 계정이 대표하는 Division 마다 CASCADE → 조회 → CRUD. 그 외 모드 = 첫 Division 1회(CASCADE 확인 포함)
  26 |       const divs: string[] = (PLAN.mode === 'division' ? (acc.divisions && acc.divisions.length ? acc.divisions : [PLAN.sample.div]) : [(acc.divisions && acc.divisions[0]) || PLAN.sample.div]).filter(Boolean);
  27 |       test.setTimeout(120_000 + Math.max(1, divs.length) * 420_000);
  28 |       let out: any = null;
  29 |       for (const div of divs) {
  30 |         const cas = await divisionCascade(nscm, test.info(), PLAN, acc, div);
  31 |         if (acc.expectedDivs) expect.soft(cas.leak, `[${acc.id} ${div}] Division 후보 ⊆ 계정 Division 권한(unit_auth) — 권한 밖 Division 노출 0`).toEqual([]);
> 32 |         if (cas.divListed !== null) expect.soft(cas.divListed, `[${acc.id}] 대표 Division ${div} 가 Division 후보에 있음`).toBeTruthy();
     |                                                                                                                    ^ Error: [kijung03.kim] 대표 Division 40 가 Division 후보에 있음
  33 |         for (const d of cas.deps) expect.soft(d.count, `[${acc.id} ${div}] Division 연동 조회조건 [${d.label}] 후보 1건 이상(CASCADE)`).toBeGreaterThan(0);
  34 |         const calls = await nscm.search(); for (const c of calls) expect.soft(c.status, `[${acc.id} ${div}] call-proc ${c.sheet}/${c.btn}`).toBeLessThan(400);
  35 |         const alert = await nscm.alertText(); if (alert) await nscm.closeAlert();
  36 |         const divVals = (await nscm.gridColumnValues('DIVISION')).concat(await nscm.gridColumnValues('DIVISION_ID')).concat(await nscm.gridColumnValues('Division'));
  37 |         if (divVals.length) expect.soft(divVals.every(v => !v || v.startsWith(div)), `[${acc.id} ${div}] 조회 결과 DIVISION 값 = 선택 Division`).toBeTruthy();
  38 |         const o = await crudCycle(nscm, test.info(), PLAN, MARK + (divs.length > 1 ? div.replace(/[^A-Za-z0-9]/g, '') : ''));
  39 |         test.info().annotations.push({ type: 'authcrud', description: `${acc.id} div=${div} mode=${o.mode} save=${o.saveVisible} insert=${o.insertVisible} delete=${o.deleteVisible} editable=${o.editable} saved=${o.saved} found=${o.found} cleaned=${o.cleaned} restored=${o.restored}` });
  40 |         out = out ? Object.assign({}, out, { saved: out.saved && o.saved, found: out.found && o.found, cleaned: out.cleaned && o.cleaned, restored: out.restored && o.restored, saveCalls: out.saveCalls + o.saveCalls, saveErrors: out.saveErrors.concat(o.saveErrors) }) : o;
  41 |       }
  42 |       if (!out) return;
  43 |       // 버튼 노출 ↔ 기대
  44 |       if (expSave != null) expect.soft(out.saveVisible, `[${acc.id} ${G.join('/')}] btn_auth SAVE=${expSave ? 'Y' : 'N'} → Save 버튼 ${expSave ? '노출' : '비노출'}`).toBe(expSave);
  45 |       if (expIns != null) expect.soft(out.insertVisible, `[${acc.id}] btn_auth INSERT=${expIns ? 'Y' : 'N'} → Insert 버튼`).toBe(expIns);
  46 |       if (expDel != null) expect.soft(out.deleteVisible, `[${acc.id}] btn_auth DELETE=${expDel ? 'Y' : 'N'} → Delete 버튼`).toBe(expDel);
  47 |       // EDIT 코드 = 셀 편집 권한 → 편집기 열림 여부와 대조(판정 가능할 때만)
  48 |       if (expEdit != null && out.editable != null) expect.soft(out.editable, `[${acc.id}] btn_auth EDIT=${expEdit ? 'Y' : 'N'} → 셀 편집기 ${expEdit ? '열림' : '안 열림'}`).toBe(expEdit);
  49 |       if (expSave === true) {
  50 |         if (out.mode === 'insert') { expect.soft(out.saved, `[${acc.id}] 허용 계정 마커 행 저장 ${out.saveErrors.join(' / ')}`).toBeTruthy(); expect.soft(out.found, `[${acc.id}] 재조회 후 신규 행 존재`).toBeTruthy(); expect(out.cleaned, `[${acc.id}] 마커 행 정리 완료`).toBeTruthy(); }
  51 |         else if (out.mode === 'edit-save') { expect.soft(out.editable, `[${acc.id}] 허용 계정 편집 가능 셀 존재`).toBeTruthy(); if (out.editable) { expect.soft(out.saved, `[${acc.id}] 수정 저장 성공 ${out.saveErrors.join(' / ')}`).toBeTruthy(); expect.soft(out.found, `[${acc.id}] 재조회 후 수정값 반영`).toBeTruthy(); expect(out.restored, `[${acc.id}] 원래 값 복원 저장·확인`).toBeTruthy(); } }
  52 |       } else if (expSave === false) {
  53 |         if (out.editable != null) expect.soft(out.editable, `[${acc.id}] 비허용 계정 셀 편집 불가`).toBeFalsy();
  54 |         expect.soft(out.saveCalls, `[${acc.id}] 비허용 계정 SAVE 계열 call-proc 0`).toBe(0);
  55 |       } else test.info().annotations.push({ type: 'note', description: 'btn_auth 에 이 계정 그룹의 행이 없어 실측만 기록(기대 없음)' });
  56 |       await nscm.snapshot(`${MENU}_authcrud_${acc.id}`);
  57 |     });
  58 |   });
  59 | }
  60 | 
```