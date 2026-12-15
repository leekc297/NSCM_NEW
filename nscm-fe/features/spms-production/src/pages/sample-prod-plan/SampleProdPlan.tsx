import type { FlexGrid } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { type ChangeEvent, useCallback, useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { CRUD_MSG, CRUD_TYPE } from '@foundation/constants';
import type { HotkeyConfig, PageProps } from '@foundation/models';
import { type EditTracker, GridAction, GridUtils } from '@foundation/utils';
import { MainTitle, SubTitle } from '@shared/components';
import { useSaveWithValidation, useTabBtnPermissions, useTabProcQuery } from '@shared/hooks';
import { useMessageStore, useSessionStore } from '@shared/stores';

import { SampleProdPlanForm } from './components/SampleProdPlanForm';
import { SampleProdPlanGrid } from './components/SampleProdPlanGrid';
import {
  BTN,
  FILE_BINDING,
  MAX_FILE_MB,
  MENU_ID,
  MSG,
  SHEETS,
  THREE_MONTH_PERIOD_FILTERS,
} from './sample-prod-plan.constants';
import type { MainRow } from './sample-prod-plan.types';
import { useSampleProdPlanStore } from './useSampleProdPlanStore';
import { callSave, downloadAttachFile, fileToBase64 } from './utils/sample-prod-plan.api';

// SPL1010 샘플 생산 계획 업로드 — 게시판형 단일 그리드 (SPMS_BOARD_CONTENT_MST + SPMS_ATCH_FILE_MST).
//   [파일등록] 행 버튼으로 파일 선택(선택 사항 — 저장된 행은 교체) → Save(F7) 행별 call-proc (파일 = base64).
//   저장된 행의 첨부파일 셀 클릭 = 다운로드. 제목/내용 편집·필수 여부는 admin 메타(INPUT_TP_CD).
export const SampleProdPlan = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();

  const gridRef = useRef<FlexGrid<MainRow>>();
  const gridFilterRef = useRef<FlexGridFilter>();
  const editTrackerRef = useRef<EditTracker<MainRow>>();
  const fileInputRef = useRef<HTMLInputElement>(null);
  // 파일 선택 중인 행 / 행별 선택 파일 (저장 시 base64 로 읽는다)
  const pickingRowRef = useRef<MainRow>();
  const filesRef = useRef(new WeakMap<MainRow, File>());

  const { setAlert, setToast } = useMessageStore.getState();
  const { saveWithValidation } = useSaveWithValidation();
  const { hasButton } = useTabBtnPermissions({ menuId: MENU_ID });
  const canDownload = hasButton(BTN.DOWNLOAD);

  // 등록자 ≠ 로그인 사용자인 저장된 행 = 조회 전용 (신규행은 BOARD_ID 가 없어 제외)
  const sesUserId = useSessionStore(s => s.session.userId ?? '');
  const isLockedRow = useCallback(
    (row: MainRow) => !!row.BOARD_ID && row.USER_ID !== sesUserId,
    [sesUserId]
  );

  const filters = useSampleProdPlanStore(s => s.filters);
  const sc = useSampleProdPlanStore(s => s.searchCondition);
  const setSearchCondition = useSampleProdPlanStore(s => s.setSearchCondition);
  const setFilter = useSampleProdPlanStore(s => s.setFilter);
  const openSearchArea = useSampleProdPlanStore(s => s.openSearchArea);
  const setOpenSearchArea = useSampleProdPlanStore(s => s.setOpenSearchArea);
  const staticColumns = useSampleProdPlanStore(s => s.staticColumns);
  const init = useSampleProdPlanStore(s => s.init);

  const { data } = useTabProcQuery<MENU_ID, SHEETS.MAIN>({
    menuId: MENU_ID,
    sheetName: SHEETS.MAIN,
    tabId,
    filters,
    enabled: !!filters,
  });
  const rows = useMemo<MainRow[]>(() => data?.data ?? [], [data]);

  // 등록일 기본 구간 3개월 — period 시트(PKG_SDM1010.P_SDM1010_GET_PERIOD 공유) 결과로 채운다.
  //   두 날짜가 모두 빈 상태(최초 진입·조건 초기화)일 때만 — 사용자 입력은 보존 (SDM1020 과 동일)
  const { data: periodData } = useTabProcQuery<MENU_ID, SHEETS.PERIOD>({
    menuId: MENU_ID,
    sheetName: SHEETS.PERIOD,
    tabId,
    filters: THREE_MONTH_PERIOD_FILTERS,
    enabled: true,
  });
  useEffect(() => {
    const period = periodData?.data?.[0];
    if (!period || sc.regDateFr || sc.regDateTo) return;
    setSearchCondition({ regDateFr: String(period.YMD_FR), regDateTo: String(period.YMD_TO) });
  }, [periodData, sc.regDateFr, sc.regDateTo, setSearchCondition]);

  useEffect(() => {
    void init();
  }, [init]);

  // 재조회 = 편집 추적 초기화 (새 rows 가 단일 원천)
  useEffect(() => {
    editTrackerRef.current?.clearChanges();
  }, [data]);

  const alertMsg = (content: string) => void setAlert({ type: 'alert', content });

  const handleFileCellClick = useCallback(
    (row: MainRow) => {
      if (!canDownload || !row.ATCH_FILE_ID) return;
      void downloadAttachFile(row.ATCH_FILE_ID, row.ATCH_FILE_SAVE_NM).then(r => {
        if (!r.ok)
          void setAlert({
            type: 'alert',
            content: r.message || t(MSG.DOWNLOAD_FAIL, '_첨부파일 다운로드에 실패하였습니다.'),
          });
      });
    },
    [canDownload, setAlert, t]
  );

  // [파일등록] — 삭제 마킹 행은 무시
  const handleFileRegister = useCallback(
    (row: MainRow) => {
      if (row.CRUD_TYPE === CRUD_TYPE.DELETE || isLockedRow(row)) return;
      pickingRowRef.current = row;
      fileInputRef.current?.click();
    },
    [isLockedRow]
  );

  // 삭제(F9) — 남이 등록한 행이 선택에 섞이면 막는다. 나머지는 SubTitle 기본 삭제와 동일
  const handleDelete = () => {
    const grid = gridRef.current;
    if (!grid) return;
    if (GridUtils.getSelectedRows(grid)?.some(isLockedRow)) {
      alertMsg(t(MSG.NOT_OWNER, '_본인이 등록한 행만 수정/삭제할 수 있습니다.'));
      return;
    }
    if (!GridAction.removeRow(grid)) alertMsg(t('MSG00014', '_No selection'));
  };

  const handleFilePicked = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const row = pickingRowRef.current;
    e.target.value = ''; // 같은 파일을 다시 골라도 change 가 나게
    if (!file || !row) return;
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      alertMsg(
        t(MSG.FILE_TOO_LARGE, '_첨부 파일 용량 크기가 한도{0}를 초과하였습니다.').replace(
          '{0}',
          `${MAX_FILE_MB}MB`
        )
      );
      return;
    }
    filesRef.current.set(row, file);
    // 편집 추적에 기록 — 저장된 행은 M 으로 잡히고, 되돌리기 시 원래 파일로 복원된다.
    //   ATCH_FILE_ID 는 비워 저장 전까지 이전 파일 다운로드 링크를 끈다 (교체는 SP 가 BOARD_ID 기준 처리)
    const tracker = editTrackerRef.current;
    tracker?.storeChange(row, FILE_BINDING, row.ATCH_FILE_SAVE_NM, file.name);
    row.ATCH_FILE_SAVE_NM = file.name;
    tracker?.storeChange(row, 'ATCH_FILE_ID', row.ATCH_FILE_ID, '');
    row.ATCH_FILE_ID = '';
    gridRef.current?.invalidate();
  };

  // 행별 단건 저장 — SP 가 행마다 COMMIT 하므로 중간 실패여도 저장된 행이 있으면 재조회로 원장과 맞춘다
  const runSave = async (saveRows: MainRow[]) => {
    const ok = await setAlert({
      type: 'confirm',
      content: t(CRUD_MSG.SAVE_CONFIRM.id, CRUD_MSG.SAVE_CONFIRM.fallback),
    });
    if (!ok) return;

    let saved = 0;
    let failMessage: string | undefined;
    try {
      for (const row of saveRows) {
        const file = filesRef.current.get(row);
        const r = await callSave(row, file ? await fileToBase64(file) : '');
        if (!r.ok) {
          failMessage = r.message ?? '';
          break;
        }
        saved++;
      }
    } catch (e) {
      failMessage = (e as Error).message;
    }
    if (failMessage !== undefined) {
      alertMsg(failMessage || t(CRUD_MSG.SAVE_FAIL.id, CRUD_MSG.SAVE_FAIL.fallback));
    } else {
      setToast({ type: 'success', message: t(CRUD_MSG.SAVED.id, CRUD_MSG.SAVED.fallback) });
    }
    if (saved > 0) setFilter();
  };

  const handleSave = () => {
    const changed = GridUtils.getChangedRows<MainRow>(gridRef.current);
    if (changed.length === 0) {
      alertMsg(t(CRUD_MSG.NO_CHANGES.id, CRUD_MSG.NO_CHANGES.fallback));
      return;
    }
    saveWithValidation(changed, staticColumns, saveRows => void runSave(saveRows));
  };

  // Insert/Delete/Excel/Sort/Filter/Condition 은 SubTitle 기본 동작 — 권한 없는 버튼만 숨긴다
  const hotkeyConfig: HotkeyConfig = {
    search: hasButton('SEARCH') ? setFilter : false,
    save: hasButton(BTN.SAVE) ? handleSave : false,
    manual: false,
    upload: false,
    ...(hasButton('INSERT') ? {} : { insert: false as const }),
    delete: hasButton('DELETE') ? handleDelete : false,
  };

  return (
    <>
      <MainTitle
        title={title}
        menuId={MENU_ID}
        openSearchArea={openSearchArea}
        toggleOpenSearchArea={setOpenSearchArea}
      />

      {openSearchArea && <SampleProdPlanForm onSearch={setFilter} />}

      <SubTitle
        menuId={MENU_ID}
        grid={gridRef}
        gridFilter={gridFilterRef}
        dataCount={rows.length}
        excelFileName='SampleProdPlan'
        useHotkey={true}
        hotkeyConfig={hotkeyConfig}
        searchParam={sc}
      />

      <SampleProdPlanGrid
        rows={rows}
        gridRef={gridRef}
        gridFilterRef={gridFilterRef}
        editTrackerRef={editTrackerRef}
        staticColumns={staticColumns}
        isLockedRow={isLockedRow}
        onFileCellClick={handleFileCellClick}
        onFileRegister={hasButton(BTN.SAVE) ? handleFileRegister : undefined}
      />

      <input ref={fileInputRef} type='file' hidden onChange={handleFilePicked} />
    </>
  );
};
