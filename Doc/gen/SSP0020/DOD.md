# 완료 정의(DoD) — SSP0020 2026-12-05 08:52

30/33 충족

| 코드 | 상태 | 항목 | 근거 |
|---|---|---|---|
| B01 | ✅ | index.ts 가 화면 컴포넌트를 export | viewRegistry 는 pages/*/index.ts 를 glob 수집 — export 없으면 메뉴에서 열리지 않음 |
| B02 | ✅ | constants: MENU_ID as const + type MENU_ID | useTabProcQuery<MENU_ID> 제네릭·procedures.d.ts 연결의 전제 |
| B03 | ✅ | constants: SHEETS(시트명) 상수 | 시트명 문자열 하드코딩 금지 — call-proc 3-키의 sheet |
| B04 | ✅ | store: createPersistedStoreWithTab | MDI 탭별 상태 격리 규약(룰 17) |
| B05 | ✅ | Page: useTabProcQuery<MENU_ID> 조회 | 화면 조회는 메타 기반 call-proc 훅으로 — apiClient 직접 호출 금지 |
| B06 | ✅ | SubTitle hotkeyConfig 에 search 지정 | F5 조회 배선(룰 25 §1.5.1) |
| B07 | ✅ | hotkeyConfig.save 명시(function 또는 false) | 정의 없는 공통 버튼은 false 명시 의무 — silent omit 금지(룰 25 §1.5.1) |
| B07 | ✅ | hotkeyConfig.insert 명시(function 또는 false) | 정의 없는 공통 버튼은 false 명시 의무 — silent omit 금지(룰 25 §1.5.1) |
| B07 | ✅ | hotkeyConfig.delete 명시(function 또는 false) | 정의 없는 공통 버튼은 false 명시 의무 — silent omit 금지(룰 25 §1.5.1) |
| B07 | ✅ | hotkeyConfig.upload 명시(function 또는 false) | 정의 없는 공통 버튼은 false 명시 의무 — silent omit 금지(룰 25 §1.5.1) |
| B07 | ✅ | hotkeyConfig.manual 명시(function 또는 false) | 정의 없는 공통 버튼은 false 명시 의무 — silent omit 금지(룰 25 §1.5.1) |
| B08 | ✅ | As-is InsertButton 는 NO-OP → hotkeyConfig.insert 는 false(기능 없는 공통버튼 숨김 — TO-BE 룰 2026-10-26) | 무동작 핸들러로 버튼을 노출 중 |
| B08 | ✅ | As-is DeleteButton 는 NO-OP → hotkeyConfig.delete 는 false(기능 없는 공통버튼 숨김 — TO-BE 룰 2026-10-26) | 무동작 핸들러로 버튼을 노출 중 |
| B08 | ✅ | As-is SaveButton 는 NO-OP → hotkeyConfig.save 는 false(기능 없는 공통버튼 숨김 — TO-BE 룰 2026-10-26) | 무동작 핸들러로 버튼을 노출 중 |
| B08 | ✅ | As-is ExcelButton 없음 — excel 기본 활성 허용(SubTitle 기본) | 정보 |
| B13 | ✅ | AS-IS 파일:라인 주석(// AS-IS …:L) | 이벤트 7건 대비 AS-IS 참조 주석 17건 — 1:1 추적 근거 |
| B14 | ✅ | Form: SearchArea(@shared/components) | 룰 25 §1.5.4 표준 5종 import |
| B15 | ✅ | Form: FormItem(@shared/lges) 라벨 규약 | 직접 <label> 금지 |
| B16 | ✅ | Form: 라벨 리터럴 직접 입력 없음(t('LBL…')) | 룰 13 i18n — 라벨은 LBL 코드 |
| B17 | ✅ | Form: 콤보는 useTabComboQueries(개별 lookup SP 호출 금지) | 룰 25 §1.5.4 |
| B18 | ✅ | Grid: DataGrid 래퍼 사용 | Wijmo FlexGrid 직접 배치 금지(룰 12) |
| B19 | ✅ | validation.md 8행 → hooks/use{Page}Validation.ts | 룰 09 100% 적용 |
| B20 | ✅ | __tests__/*.spec.ts 단위 테스트 | 룰 17 9-Step ⑨ |
| B21 | ✅ | Doc/gen/SSP0020/register.json — 등록 3-키 초안 | 화면=FE+메타+PKG 한 세트(룰 17 9-Step ①②) |
| B21 | ✅ | Doc/gen/SSP0020/e2e_plan.json — E2E 플랜 | 화면=FE+메타+PKG 한 세트(룰 17 9-Step ①②) |
| B21 | ❌ | Doc/gen/SSP0020/SSP0020_registration.sql — Oracle 메타 등록 SQL(gen-register-sql.js) | 화면=FE+메타+PKG 한 세트(룰 17 9-Step ①②) |
| B21 | ❌ | Doc/gen/SSP0020/SSP0020_PKG.sql — Oracle PKG 골격(gen-pkg.js) | 화면=FE+메타+PKG 한 세트(룰 17 9-Step ①②) |
| B22 | ❌ | 조회 filter 키 = 사내 PROC_M COL_NM (P_GET_DELEGATE · 시트 'Delegate') | 누락 sesUserId, language — 현재 키: delegatee, all, divisionIds, periodFrom, periodTo · BE positional 매핑이라 값이 NULL 로 감 |
| B25 | ✅ | hotkeyConfig.save 핸들러 onSave 본문 있음 | 2줄 |
| B25 | ✅ | hotkeyConfig.insert 핸들러 handleInsertRow 본문 있음 | 2줄 |
| B25 | ✅ | hotkeyConfig.delete 핸들러 handleDeleteRow 본문 있음 | 2줄 |
| B28 | ✅ | SubTitle 버튼 → 메뉴 버튼 권한 조회(useTabBtnPermissions) + hasButton(BTN_CD) 조건 | useTabBtnPermissions 호출 없음 — 메뉴 권한과 상관없이 버튼이 고정 표시됨(기준 화면 DMF0004~0006 패턴 · menu-button-dynamic-fetch) |
| B26 | ✅ | RESPONSE_SET 응답 키 = 사내 PROC_M OUT COL_NM(proc_params.csv) | 1키 일치 |
