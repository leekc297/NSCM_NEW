import type { FlexGrid as FlexGridType } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { IcGridColumnSetup } from '@foundation/assets';
import type { HotkeyConfig, PageProps } from '@foundation/models';
import type { EditTracker } from '@foundation/utils';
import { ColumnLayoutModal, MainTitle, saveTitleSet, SubTitle } from '@shared/components';
import { useTabBtnPermissions, useTabComboQueries, useTabProcQuery } from '@shared/hooks';
import { useMessageStore, useSessionStore } from '@shared/stores';

import { runPerRowProc, toText } from '../../lib/call-proc';
import { excelDownloadWithDisplayDates } from '../../lib/grid';
import { usePendingBuildStore } from '../../lib/pendingBuild';
import { isSampleAuthEditable } from '../../lib/sampleAuth';
import { DoeSheetPopup } from '../confirm-spec/components/DoeSheetPopup';
import {
  MSG as DOE_MSG,
  MENU_ID as DOE_MENU_ID,
  SHEETS as DOE_SHEETS,
} from '../confirm-spec/confirm-spec.constants';
import type { BuildRow, DoeCellRow } from '../confirm-spec/confirm-spec.types';
import { useConfirmSpecStore } from '../confirm-spec/useConfirmSpecStore';
import { callSaveDoe } from '../confirm-spec/utils/confirm-spec.api';
import { toSaveDoePayload } from '../confirm-spec/utils/confirm-spec.payload';

import { ConFirmQtyPopup } from './components/ConFirmQtyPopup';
import { SampleDemandForm } from './components/SampleDemandForm';
import { SampleDemandGrid } from './components/SampleDemandGrid';
import {
  BTN,
  BUILD_KEY_BINDINGS,
  COLUMN_SHEET,
  COMBO,
  EXCEL_FILE_NAME,
  LBL,
  MENU_ID,
  MSG,
  SHEETS,
  STATUS_LINK_MENU,
  DOE_BINDING,
  ONE_YEAR_PERIOD_FILTERS,
  MENU_ID1010,
  OLD_BINDINGS,
} from './sample-demand.constants';
import type { DemandRow, OldRow } from './sample-demand.types';
import { useSampleDemandStore } from './useSampleDemandStore';
import { callSaveDemand } from './utils/sample-demand.api';
import { pickModifiedRows, toSavePayload } from './utils/sample-demand.payload';
import { validateSearch } from './utils/sample-demand.validate';

// SDM4020 Sample Demand (샘플 수요 > 샘플 수요 현황 > 프로젝트 별 수요 — ROUTE_PATH 'spms-demand/sample-demand').
//   ⭐ 골격 = SDM1020/SDM4010 (MainTitle + SearchArea + SubTitle + 단일 그리드) 승계.
//   조회 SP = PKG_SDM4020.P_SDM4020_GET_SAMPLE_DEMAND (관리번호 1행) / 저장 SP = P_SDM4020_SAVE_SAMPLE_DEMAND (행별 단건).
//   그리드 컬럼 = admin SHEET_COLUMNS 메타 시트 'Sample Demand' (store.fetchStaticColumns — mount + Division 변경 시).
//   [저장](F7) = CRUD_TYPE 'M' 행(Sample Version / 계획반영여부 편집)을 행별 call-proc → CODE '0' + EVENT 합산 > 0 만 성공.
//   Status 링크(생산요청~제작품의) = 그 단계 화면으로 이동 + 빌드 인계 (lib/pendingBuild — SampleProcessFlow 와 같은 계약).
//   Excel = lib/grid excelDownloadWithDisplayDates (생산 요청일 FPDate 를 화면 표시대로) / 컬럼 설정 = 공용 ColumnLayoutModal.
export const SampleDemand = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const gridRef = useRef<FlexGridType<DemandRow>>(null);
  const gridFilterRef = useRef<FlexGridFilter>(undefined);
  const editTrackerRef = useRef<EditTracker>(undefined);

  const setAlert = useMessageStore.getState().setAlert;
  const setToast = useMessageStore.getState().setToast;
  const alertMsg = useCallback(
    (msgId: string, fallback: string) => {
      void setAlert({ type: 'alert', content: t(msgId, fallback) });
    },
    [setAlert, t]
  );
  const confirmMsg = useCallback(
    (msgId: string, fallback: string) => setAlert({ type: 'confirm', content: t(msgId, fallback) }),
    [setAlert, t]
  );

  const sc = useSampleDemandStore(s => s.searchCondition);
  const setSearchCondition = useSampleDemandStore(s => s.setSearchCondition);
  const filters = useSampleDemandStore(s => s.filters);
  const setFilter = useSampleDemandStore(s => s.setFilter);
  const clearFilters = useSampleDemandStore(s => s.clearFilters);
  const openSearchArea = useSampleDemandStore(s => s.openSearchArea);
  const setOpenSearchArea = useSampleDemandStore(s => s.setOpenSearchArea);
  const restoreSearchCondition = useSampleDemandStore(s => s.restoreSearchCondition);
  const staticColumns = useSampleDemandStore(s => s.staticColumns);
  const fetchStaticColumns = useSampleDemandStore(s => s.fetchStaticColumns);
  const columnSettingOpen = useSampleDemandStore(s => s.columnSettingOpen);
  const setColumnSettingOpen = useSampleDemandStore(s => s.setColumnSettingOpen);

  const sesDivisionId = useSessionStore.getState().session.div ?? '';
  const findMenuPath = useSessionStore(state => state.findMenuPath);
  const setPendingBuild = usePendingBuildStore(state => state.setPendingBuild);
  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID }); // SPMS Administrator / Planner

  const [reStart, setReStart] = useState<string>(`now_${Date.now()}`);
  const selectBuild = useConfirmSpecStore(s => s.selectBuild);
  const clearBuild = useConfirmSpecStore(s => s.clearBuild);
  // ===== DOE 상세 팝업 =====

  const doeFilters = useConfirmSpecStore(s => s.filters);
  const selected = useConfirmSpecStore(s => s.selected);
  const setDoeFilter = useConfirmSpecStore(s => s.setDoeFilter);
  const setSearchOld = useSampleDemandStore(s => s.setSearchOld);
  const clearSearchOld = useSampleDemandStore(s => s.clearSearchOld);
  const [dpjtBuildNo, setBpjtBuildNo] = useState<string>('');

  const { data: periodData } = useTabProcQuery<MENU_ID1010, SHEETS.PERIOD>({
    menuId: MENU_ID1010,
    sheetName: SHEETS.PERIOD,
    tabId,
    filters: ONE_YEAR_PERIOD_FILTERS,
    enabled: true,
  });
  useEffect(() => {
    const row = periodData?.data?.[0];
    if (!row || sc.prdReqDateFr || sc.prdReqDateTo) return;
    setSearchCondition({ prdReqDateFr: String(row.YMD_FR), prdReqDateTo: String(row.YMD_TO) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [periodData, sc.prdReqDateFr, sc.prdReqDateTo]);

  const { data: buildData } = useTabProcQuery<DOE_MENU_ID, DOE_SHEETS.BUILD>({
    menuId: DOE_MENU_ID,
    sheetName: DOE_SHEETS.BUILD,
    tabId,
    filters: doeFilters[DOE_SHEETS.BUILD],
    enabled: !!doeFilters[DOE_SHEETS.BUILD],
  });

  const { data: doeData } = useTabProcQuery<DOE_MENU_ID, DOE_SHEETS.DOE>({
    menuId: DOE_MENU_ID,
    sheetName: DOE_SHEETS.DOE,
    tabId,
    filters: doeFilters[DOE_SHEETS.DOE],
    enabled: !!doeFilters[DOE_SHEETS.DOE],
  });

  const { data: oldData } = useTabProcQuery<MENU_ID, SHEETS.OLD_DEMAND>({
    menuId: MENU_ID,
    sheetName: SHEETS.OLD_DEMAND,
    tabId,
    filters: filters[SHEETS.OLD_DEMAND],
    enabled: !!filters[SHEETS.OLD_DEMAND],
  });

  const buildRow: BuildRow | undefined = buildData?.data?.[0];
  const authEditable = isSampleAuthEditable(buildRow?.DPJT_AUTH_TYPE);
  const doeCells = useMemo<DoeCellRow[]>(() => doeData?.data ?? [], [doeData]);
  const oldCells = useMemo<OldRow[]>(() => oldData?.data ?? [], [oldData]);

  const canSaveDoe = false;
  const [doeOpen, setDoeOpen] = useState(false);
  const [oldOpen, setOldOpen] = useState(false);
  const handleOpenDoe = () => {
    setDoeFilter(true);
    setDoeOpen(true);
  };
  const handleCloseDoe = () => {
    setDoeOpen(false);
    setDoeFilter(false);
    clearBuild();
  };

  const handleCloseOld = () => {
    setOldOpen(false);
  };
  const handleSaveDoe = async (cells: DoeCellRow[]): Promise<boolean> => {
    const payload = toSaveDoePayload(cells, {
      dpjtCode: selected?.dpjtCode ?? '',
      sesDivisionId,
    });
    if (!payload) {
      alertMsg(DOE_MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
      return false;
    }
    if (!(await confirmMsg(DOE_MSG.SAVE_CONFIRM, '_저장 하시겠습니까?'))) return false;
    const result = await callSaveDoe(payload);
    if (!result.ok) {
      void setAlert({
        type: 'alert',
        content: result.message || t(DOE_MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
      });
      return false;
    }
    setToast({ type: 'success', message: t(DOE_MSG.SAVED, '_성공적으로 저장되었습니다!') });
    //refreshSelected(); // DOE 등록여부 갱신
    return true;
  };

  // ===== 조회 — filters 는 store 보관 참조만 (인라인 객체 금지 — 참조 비교 함정) =====
  const appliedFilter = filters[SHEETS.DEMAND];
  const { data } = useTabProcQuery<MENU_ID, SHEETS.DEMAND>({
    menuId: MENU_ID,
    sheetName: SHEETS.DEMAND,
    tabId,
    filters: appliedFilter,
    enabled: !!appliedFilter,
  });

  // mount 시 persist filters 무효화 + 컬럼 메타 fetch + 저장된 조회조건 복원
  useEffect(() => {
    clearFilters();
    void fetchStaticColumns([COLUMN_SHEET.DEMAND, COLUMN_SHEET.OLD_DEMAND]);
    void restoreSearchCondition();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  const rows = useMemo<DemandRow[]>(() => data?.data ?? [], [data]);

  // 재조회 = EditTracker clear (서버 커서가 새 단일 원천)
  useEffect(() => {
    if (!data) return;
    editTrackerRef.current?.clearChanges();
  }, [data]);

  // F5 Search — 검증(Division / 등록·생산 요청일) → 조회 (setFilter 단독 경로. 미저장 변경 confirm 은 SubTitle 공용 가드)
  const handleSearch = () => {
    const v = validateSearch(sc);
    if (!v.ok) {
      void setAlert({ type: 'alert', content: t(v.msgId ?? '', '_조회 조건을 확인하세요.') });
      return;
    }
    setReStart(`now_${Date.now()}`);
    setFilter();
  };

  // ⭐ Division 변경 = 그리드 비움 (filters 제거 → 쿼리키 이탈) + 컬럼 메타 재조회 (Division 종속). 자동 재조회 금지
  const handleDivisionChange = useCallback(() => {
    editTrackerRef.current?.clearChanges();
    clearFilters();
  }, [clearFilters]);

  // ⭐ 사업부 기본값 보정 (MyDivision 첫 값. 유효값은 덮어쓰지 않는다 — SDM1010/1020 페이지 레벨 관례)
  const [divisions] = useTabComboQueries({ filters: [COMBO.DIVISION] });

  const [cutoffWeeks] = useTabComboQueries({
    filters: [{ comboId: COMBO.CUTOFF_WEEK, divisionId: sc.divisionId }],
  });

  const [firstWeeks, setFirstWeeks] = useState<string>('');
  const [firstCode, setFirstCode] = useState<string>('');
  useEffect(() => {
    const name = (cutoffWeeks ?? []).map(item => String(item.NAME));
    const code = (cutoffWeeks ?? []).map(item => String(item.CODE));
    // 기본 선택 = 두 번째 항목(직전 Cutoff 주차). 항목이 하나뿐이면 첫 항목
    const defaultCode = code[1] ?? code[0];
    setSearchCondition({
      cutoffWeeks: defaultCode,
    });
    if (name.length === 0) return;
    setFirstCode(defaultCode);
    setFirstWeeks(name[0]);
  }, [cutoffWeeks]);

  useEffect(() => {
    const codes = (divisions ?? []).map(item => String(item.CODE));
    if (codes.length === 0 || codes.includes(sc.divisionId)) return;
    setSearchCondition({
      divisionId: codes[0],
      cutoffWeeks: firstCode,
      endCustomers: 'ALL',
      plantIds: 'ALL',
    });
    handleDivisionChange();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [divisions, sc.divisionId]);

  // ===== [저장] — CRUD_TYPE 'M' 행을 행별 단건 call-proc (SP 에 '^' 파서 없음) =====
  const handleSave = () => {
    const source = (gridRef.current?.collectionView?.sourceCollection ??
      rows) as unknown as DemandRow[];
    const modified = pickModifiedRows(source);
    if (modified.length === 0) {
      alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.');
      return;
    }
    void (async () => {
      if (!(await confirmMsg(MSG.SAVE_CONFIRM, '_저장하시겠습니까?'))) return;
      const result = await runPerRowProc(
        modified.map(row => () => callSaveDemand(toSavePayload(row, sesDivisionId)))
      );
      if (!result.ok) {
        void setAlert({
          type: 'alert',
          content: result.messageId
            ? t(result.messageId, result.message ?? '_저장에 실패하였습니다.')
            : result.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
        });
        if (result.totalEvent > 0) setFilter(); // 앞선 행은 이미 COMMIT — 원장과 정합
        return;
      }
      if (result.totalEvent === 0) {
        alertMsg(MSG.NO_CHANGES, '_수정한 내용이 없습니다.'); // SP 스텁/no-op — 허위성공 방지
        return;
      }
      setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
      editTrackerRef.current?.clearChanges();
      setReStart(`now_${Date.now()}`);
      setFilter();
    })();
  };

  // ===== Status 링크 — 그 단계 화면으로 이동 + 빌드 인계 (설계서 1.2.1 — SampleProcessFlow 와 같은 계약) =====
  const handleStatusClick = useCallback(
    (binding: string, row: DemandRow) => {
      if (binding === DOE_BINDING) {
        const next = {
          dpjtCode: toText(row[BUILD_KEY_BINDINGS.CODE]),
          dpjtBuildNo: toText(row[BUILD_KEY_BINDINGS.BUILD_NO]),
        };
        selectBuild(next);
        handleOpenDoe();
      } else {
        if (toText(firstWeeks) === toText(row[BUILD_KEY_BINDINGS.CUTOFF_WEEK])) {
          const menuId = STATUS_LINK_MENU[binding];
          // 권한 없는 메뉴로 보내면 셸이 탭을 못 열어 빈 화면이 된다 — 세션 메뉴에 있을 때만 이동
          if (!menuId || !findMenuPath(menuId)) return;
          setPendingBuild({
            menuId,
            build: {
              dpjtCode: toText(row[BUILD_KEY_BINDINGS.CODE]),
              dpjtBuildNo: toText(row[BUILD_KEY_BINDINGS.BUILD_NO]),
            },
          });
          void navigate(`/view/${encodeURIComponent(menuId)}`);
        } else {
          const next = {
            cutoffVerId: toText(row[OLD_BINDINGS.CUTOFF_VER_ID]),
            dpjtKey: toText(row[OLD_BINDINGS.DPJT_KEY]),
            dpjtBuildNo: toText(row[OLD_BINDINGS.DPJT_BUILD_NO]),
          };
          setBpjtBuildNo(toText(row[OLD_BINDINGS.DPJT_BUILD_NO]));
          setSearchOld(next);
          setOldOpen(true);
          //생산량 확정 - 빌드 생산 총량 확정 그리드 팝업
        }
      }
    },
    [findMenuPath, navigate, setPendingBuild, selectBuild, firstWeeks, setSearchOld]
  );

  const canEdit = hasButton(BTN.SAVE);

  // 공통 버튼 — Search / Save / Excel (Sort/Filter/Condition/Reset Condition 은 SubTitle 공용 경로)
  const hotkeyConfig: HotkeyConfig = {
    search: hasButton(BTN.SEARCH) ? () => void handleSearch() : false,
    save: canEdit ? handleSave : false,
    insert: false,
    delete: false,
    manual: false,
    upload: false,
    // 날짜 컬럼(생산 요청일)을 화면 표시('YYYY.MM.DD')대로 내보낸다 (lib/grid excelDownloadWithDisplayDates 주석)
    excel: () => excelDownloadWithDisplayDates(gridRef.current, EXCEL_FILE_NAME),
  };

  const customButtons = [
    {
      label: t(LBL.COLUMN_SETTING, 'Column Setting'),
      title: t(LBL.COLUMN_SETTING, 'Column Setting'),
      action: () => setColumnSettingOpen(true),
      iconComponent: <IcGridColumnSetup />,
      buttonLabel: '',
    },
  ];
  // ⭐ 페이지 최상위 = fragment (래퍼 div 금지 — hook #132)
  return (
    <>
      <MainTitle
        title={title}
        menuId={MENU_ID}
        openSearchArea={openSearchArea}
        toggleOpenSearchArea={setOpenSearchArea}
      />

      {openSearchArea && (
        <SampleDemandForm
          onSearch={() => void handleSearch()}
          onDivisionChange={handleDivisionChange}
        />
      )}

      <SubTitle
        menuId={MENU_ID}
        grid={gridRef}
        gridFilter={gridFilterRef}
        dataCount={rows.length}
        excelFileName={EXCEL_FILE_NAME}
        useHotkey={true}
        hotkeyConfig={hotkeyConfig}
        searchParam={sc}
        customButtons={customButtons}
      />

      <SampleDemandGrid
        rows={rows}
        gridRef={gridRef as never}
        gridFilterRef={gridFilterRef}
        editTrackerRef={editTrackerRef}
        staticColumns={staticColumns[COLUMN_SHEET.DEMAND]}
        canEdit={canEdit}
        onStatusClick={handleStatusClick}
        reStart={reStart}
      />

      <ColumnLayoutModal
        open={columnSettingOpen}
        modalClose={() => setColumnSettingOpen(false)}
        menuId={MENU_ID}
        sheetName={COLUMN_SHEET.DEMAND}
        columnType='C'
        divisionId={sc.divisionId}
        fallbackColumns={(staticColumns[COLUMN_SHEET.DEMAND] ?? []).map(column => ({
          key: column.colNm,
          header: column.colLblNm ?? column.colNm,
          width: column.colWth ?? 100,
          display: column.display,
          personalizable: column.personalizable,
        }))}
        title={t(LBL.COLUMN_SETTING, 'Column Setting')}
        leftTitle={t(LBL.INVISIBLE, 'Invisible')}
        rightTitle={t(LBL.VISIBLE, 'Visible')}
        onSave={settings => {
          const visible = settings.filter(setting => setting.USER_FLAG === 'Y');
          void saveTitleSet({
            menuId: MENU_ID,
            sheetName: COLUMN_SHEET.DEMAND,
            columnType: 'C',
            rows: visible.map((setting, index) => ({
              name: setting.COLUMN_NAME,
              sortOrderNo: index + 1,
              colWidth: setting.COL_WIDTH,
              cellColor: setting.CELL_COLOR,
              textColor: setting.TEXT_COLOR,
            })),
          }).then(ok => {
            if (!ok) {
              void setAlert({
                type: 'alert',
                content: t('MSG00618', '_An error occurred while saving.'),
              });
              return;
            }
            void fetchStaticColumns([COLUMN_SHEET.DEMAND, COLUMN_SHEET.OLD_DEMAND]);
            setToast({
              type: 'success',
              message: t('MSG_LAYOUT_SAVED', '_레이아웃이 저장되었습니다.'),
            });
          });
        }}
      />
      <DoeSheetPopup
        open={doeOpen}
        onClose={handleCloseDoe}
        rows={doeCells}
        gridId={selected?.dpjtBuildNo ?? ''}
        canEdit={canSaveDoe}
        onSave={handleSaveDoe}
      />
      <ConFirmQtyPopup
        open={oldOpen}
        onClose={handleCloseOld}
        rows={oldCells}
        dpjtBuildNo={dpjtBuildNo}
        staticColumns={staticColumns[COLUMN_SHEET.OLD_DEMAND]}
      />
    </>
  );
};
