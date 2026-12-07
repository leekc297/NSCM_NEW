# 완료 정의(DoD) — SCP0104 2026-12-05 08:52

26/37 충족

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
| B08 | ✅ | As-is InsertButton override 있음 → hotkeyConfig.insert 가 false 가 아니어야 함 | As-is 기능 누락(members.csv InsertButton) |
| B08 | ✅ | As-is DeleteButton override 있음 → hotkeyConfig.delete 가 false 가 아니어야 함 | As-is 기능 누락(members.csv DeleteButton) |
| B08 | ✅ | As-is SaveButton override 있음 → hotkeyConfig.save 가 false 가 아니어야 함 | As-is 기능 누락(members.csv SaveButton) |
| B08 | ✅ | As-is ExcelButton 없음 — excel 기본 활성 허용(SubTitle 기본) | 정보 |
| B13 | ✅ | AS-IS 파일:라인 주석(// AS-IS …:L) | 이벤트 41건 대비 AS-IS 참조 주석 65건 — 1:1 추적 근거 |
| B14 | ✅ | Form: SearchArea(@shared/components) | 룰 25 §1.5.4 표준 5종 import |
| B15 | ✅ | Form: FormItem(@shared/lges) 라벨 규약 | 직접 <label> 금지 |
| B16 | ✅ | Form: 라벨 리터럴 직접 입력 없음(t('LBL…')) | 룰 13 i18n — 라벨은 LBL 코드 |
| B17 | ✅ | Form: 콤보는 useTabComboQueries(개별 lookup SP 호출 금지) | 룰 25 §1.5.4 |
| B18 | ✅ | Grid: DataGrid 래퍼 사용 | Wijmo FlexGrid 직접 배치 금지(룰 12) |
| B20 | ❌ | __tests__/*.spec.ts 단위 테스트 | 룰 17 9-Step ⑨ |
| B21 | ✅ | Doc/gen/SCP0104/register.json — 등록 3-키 초안 | 화면=FE+메타+PKG 한 세트(룰 17 9-Step ①②) |
| B21 | ✅ | Doc/gen/SCP0104/e2e_plan.json — E2E 플랜 | 화면=FE+메타+PKG 한 세트(룰 17 9-Step ①②) |
| B21 | ❌ | Doc/gen/SCP0104/SCP0104_registration.sql — Oracle 메타 등록 SQL(gen-register-sql.js) | 화면=FE+메타+PKG 한 세트(룰 17 9-Step ①②) |
| B21 | ❌ | Doc/gen/SCP0104/SCP0104_PKG.sql — Oracle PKG 골격(gen-pkg.js) | 화면=FE+메타+PKG 한 세트(룰 17 9-Step ①②) |
| B22 | ❌ | 조회 filter 키 = 사내 PROC_M COL_NM (P_SCP0104_GET_CAPA_LINE_ASSIGN_ASSEMBLY · 시트 'ASSEMBLY') | 누락 userId — 현재 키: p_version, p_version_seq, p_division_id, p_site_id, p_plant_id, p_factory_id, p_line_id, p_operation_id, p_item_id, p_electrode_type, p_valid_flag, p_program_id, p_sheet_name, debug_mode · BE positional 매핑이라 값이 NULL 로 감 |
| B22 | ❌ | 조회 filter 키 = 사내 PROC_M COL_NM (P_SCP0104_GET_CAPA_LINE_ASSIGN_ELTR · 시트 'ELTR') | 누락 userId — 현재 키: p_version, p_version_seq, p_division_id, p_site_id, p_plant_id, p_factory_id, p_line_id, p_operation_id, p_item_id, p_electrode_type, p_valid_flag, p_program_id, p_sheet_name, debug_mode · BE positional 매핑이라 값이 NULL 로 감 |
| B22 | ❌ | 조회 filter 키 = 사내 PROC_M COL_NM (P_SCP0104_GET_CAPA_LINE_ASSEMBLY · 시트 'LINE_ASSEMBLY') | 누락 userId — 현재 키: p_division_id, p_site_id, p_plant_id, p_factory_id, p_line_id, p_program_id, p_sheet_name, debug_mode · BE positional 매핑이라 값이 NULL 로 감 |
| B22 | ❌ | 조회 filter 키 = 사내 PROC_M COL_NM (P_SCP0104_GET_CAPA_LINE_ELTR · 시트 'LINE_ELTR') | 누락 userId — 현재 키: p_division_id, p_site_id, p_plant_id, p_factory_id, p_line_id, p_program_id, p_sheet_name, debug_mode · BE positional 매핑이라 값이 NULL 로 감 |
| B22 | ❌ | 조회 filter 키 = 사내 PROC_M COL_NM (P_SCP0104_GET_CAPA_LINE_SOP_ASSEMBLY · 시트 'SOP_ASSEMBLY') | 누락 userId — 현재 키: p_version, p_version_seq, p_division_id, p_site_id, p_plant_id, p_factory_id, p_line_id, p_operation_id, p_electrode_type, p_valid_flag, p_program_id, p_sheet_name, debug_mode · BE positional 매핑이라 값이 NULL 로 감 |
| B22 | ❌ | 조회 filter 키 = 사내 PROC_M COL_NM (P_SCP0104_GET_CAPA_LINE_SOP_ELTR · 시트 'SOP_ELTR') | 누락 userId — 현재 키: p_version, p_version_seq, p_division_id, p_site_id, p_plant_id, p_factory_id, p_line_id, p_operation_id, p_electrode_type, p_valid_flag, p_program_id, p_sheet_name, debug_mode · BE positional 매핑이라 값이 NULL 로 감 |
| B22 | ❌ | 조회 filter 키 = 사내 PROC_M COL_NM (P_SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ASSEMBLY · 시트 'SOP_MODEL_ASSEMBLY') | 누락 userId — 현재 키: p_version, p_version_seq, p_division_id, p_site_id, p_plant_id, p_factory_id, p_line_id, p_operation_id, p_item_id, p_electrode_type, p_program_id, p_sheet_name, debug_mode · BE positional 매핑이라 값이 NULL 로 감 |
| B22 | ❌ | 조회 filter 키 = 사내 PROC_M COL_NM (P_SCP0104_GET_CAPA_LINE_ASSIGN_MDL_ELTR · 시트 'SOP_MODEL_ELTR') | 누락 userId — 현재 키: p_version, p_version_seq, p_division_id, p_site_id, p_plant_id, p_factory_id, p_line_id, p_operation_id, p_item_id, p_electrode_type, p_program_id, p_sheet_name, debug_mode · BE positional 매핑이라 값이 NULL 로 감 |
| B22 | ✅ | 조회 filter 키 = 사내 PROC_M COL_NM (P_SCP0104_GET_SPREAD_TITLE · 시트 'spreadTitle') | IN 3개 일치 |
| B28 | ✅ | SubTitle 버튼 → 메뉴 버튼 권한 조회(useTabBtnPermissions) + hasButton(BTN_CD) 조건 | useTabBtnPermissions 호출 없음 — 메뉴 권한과 상관없이 버튼이 고정 표시됨(기준 화면 DMF0004~0006 패턴 · menu-button-dynamic-fetch) |
| B27 | ✅ | 동적 헤더 원천 SCP0104_GET_SPREAD_TITLE → FE 조회 | 시트 'spreadTitle' 조회 |
