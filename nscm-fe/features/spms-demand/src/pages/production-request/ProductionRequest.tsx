import type { FlexGrid as FlexGridType } from '@mescius/wijmo.grid';
import type { FlexGridFilter } from '@mescius/wijmo.grid.filter';
import { useCallback, useEffect, useRef, useState, useMemo } from 'react';

import { apiClient } from '@foundation/apis';
import type { HotkeyConfig, PageProps } from '@foundation/models';
import { GridAction, GridUtils, type EditTracker } from '@foundation/utils';
import { MainTitle, SubTitle } from '@shared/components';
import { useSaveWithValidation, useTabProcQuery } from '@shared/hooks';
import { useMessageStore } from '@shared/stores';

import { PicUserPopup } from '../../components/sample-approval';
import { SampleProcessFlow } from '../../components/sample-process-flow';
import { SampleStatusTree, type SelectedBuild } from '../../components/sample-status-tree';
import { runPerRowProc, toText } from '../../lib/call-proc';
import { excelDownloadWithDisplayDates } from '../../lib/grid';
import {
  takePendingBuild,
  usePendingBuildMountSeq,
  usePendingBuildStore,
} from '../../lib/pendingBuild';
import { isSampleAuthEditable, isSampleAuthReadOnly, SAMPLE_AUTH } from '../../lib/sampleAuth';

import { SampleBuildPanel } from './components/SampleBuildPanel';
import { SampleDemandGrid } from './components/SampleDemandGrid';
import { DEMAND_KEY_BINDINGS, MENU_ID, MSG, SHEETS } from './production-request.constants';
import type {
  BuildFormState,
  BuildRow,
  DemandRow,
  ProcessRow,
  TreeRow,
} from './production-request.types';
import styles from './ProductionRequest.module.scss';
import { useProductionRequestStore } from './useProductionRequestStore';
import {
  callSavePicAuth,
  callSaveSampleBuild,
  callSaveSampleBuildNote,
  callSaveSampleDemand,
  collectMissAuth,
  callDeleteSampleBuild,
  toSaveDemandPayload,
  type SaveSampleDemandResult,
} from './utils/production-request.api';

// SDM2010 Production Request (샘플 수요 > 샘플제작 요청 > 생산 요청 — ROUTE_PATH
// 'spms-demand/production-request').
//   ⭐ 정본 원천 = 화면설계서 SDM2010_ProdReq_화면설계서_20260824.xlsx (순수 신규 — AS-IS 부재).
//   조회조건(SearchArea) 없음 — 좌측 샘플 현황 Tree 의 빌드 No. 선택이 곧 조회 트리거
//   (§확인사항 1.1.1). 선택 시 Process/빌드 패널/수요 그리드 3종을 함께 조회한다.
//   샘플 빌드 저장 = 단건 call-proc (P_SDM2010_SAVE_PJT_SAMPLE_BUILD — CODE '0'+EVENT 판정,
//   EVENT 0 = 성공 토스트 금지). 수요 그리드 저장 = 공통 useProcMutation (SP 등재 시 확정 —
//   constants.ts 정오 메모).
export const ProductionRequest = ({ tabId, title }: PageProps<MENU_ID>) => {
  const { t } = useTranslation();

  const gridRef = useRef<FlexGridType<DemandRow>>(null);
  const gridFilterRef = useRef<FlexGridFilter>(undefined);
  const editTrackerRef = useRef<EditTracker>(undefined);

  const setAlert = useMessageStore.getState().setAlert;
  const setToast = useMessageStore.getState().setToast;
  const confirmMsg = useCallback(
    (msgId: string, fallback: string) => setAlert({ type: 'confirm', content: t(msgId, fallback) }),
    [setAlert, t]
  );

  // Store selector — 개별 selector 로만 구독 (객체 통째 destructuring 금지 규칙)
  const filters = useProductionRequestStore(s => s.filters);
  const selected = useProductionRequestStore(s => s.selected);
  const inProgressOnly = useProductionRequestStore(s => s.inProgressOnly);
  const buildInsertMode = useProductionRequestStore(s => s.buildInsertMode);
  const staticColumns = useProductionRequestStore(s => s.staticColumns);
  const setTreeFilter = useProductionRequestStore(s => s.setTreeFilter);
  const selectBuild = useProductionRequestStore(s => s.selectBuild);
  const refreshSelected = useProductionRequestStore(s => s.refreshSelected);
  const setInProgressOnly = useProductionRequestStore(s => s.setInProgressOnly);
  const setBuildInsertMode = useProductionRequestStore(s => s.setBuildInsertMode);
  const fetchStaticColumns = useProductionRequestStore(s => s.fetchStaticColumns);

  //const divisionId = useSessionStore.getState().session.div ?? '';
  const [divisionId, setDivisionId] = useState<string>('');

  // 샘플 빌드 등록 패널 편집 값 — 신규 진입 시 현재 빌드 값으로 초기화되는 일시 상태
  const [buildForm, setBuildForm] = useState<BuildFormState>({
    buildType: '',
    buildSeq: '',
    bindType: '',
    bindSeq: '',
    note: '',
  });

  const { saveWithValidation } = useSaveWithValidation();

  // ===== 조회 — filters 는 store 보관 참조만 (인라인 객체 금지 — 참조 비교 함정) =====
  const { data: treeData } = useTabProcQuery<MENU_ID, SHEETS.TREE>({
    menuId: MENU_ID,
    sheetName: SHEETS.TREE,
    tabId,
    filters: filters[SHEETS.TREE],
    enabled: !!filters[SHEETS.TREE],
  });
  const { data: processData } = useTabProcQuery<MENU_ID, SHEETS.PROCESS>({
    menuId: MENU_ID,
    sheetName: SHEETS.PROCESS,
    tabId,
    filters: filters[SHEETS.PROCESS],
    // Tree 선택(레벨숫자 무관 — LEVEL2 프로젝트/LEVEL3 빌드 No. 공통) 시 활성화
    enabled: !!filters[SHEETS.PROCESS],
  });
  const { data: buildData } = useTabProcQuery<MENU_ID, SHEETS.BUILD>({
    menuId: MENU_ID,
    sheetName: SHEETS.BUILD,
    tabId,
    filters: filters[SHEETS.BUILD],
    // Tree 선택(레벨숫자 무관 — LEVEL2 프로젝트/LEVEL3 빌드 No. 공통) 시 활성화
    enabled: !!filters[SHEETS.BUILD],
  });
  const { data: demandData } = useTabProcQuery<MENU_ID, SHEETS.DEMAND>({
    menuId: MENU_ID,
    sheetName: SHEETS.DEMAND,
    tabId,
    filters: filters[SHEETS.DEMAND],
    // Tree 선택(레벨숫자 무관 — LEVEL2 프로젝트/LEVEL3 빌드 No. 공통) 시 활성화
    enabled: !!filters[SHEETS.DEMAND],
  });

  const treeRows = useMemo<TreeRow[]>(() => treeData?.data ?? [], [treeData]);
  const processRows = useMemo<ProcessRow[]>(() => processData?.data ?? [], [processData]);
  const buildRow = ((buildData?.data ?? []) as unknown as BuildRow[])[0] || undefined;
  const demandRows = useMemo<DemandRow[]>(() => demandData?.data ?? [], [demandData]);
  const [newRow, setNewRow] = useState<string>('');
  const [isDelete, setIsDelete] = useState<boolean>(false);
  const [picUserName, setPicUserName] = useState<string>('');

  // 현재 선택 빌드/프로젝트의 권한 — 빌드 커서(P_SDM2010_GET_PJT_SAMPLE_BUILD) DPJT_AUTH_TYPE 이 1순위
  //   (2026-09-10 사용자 확정 — SDM2020/2030 과 같은 원천, lib/sampleAuth). 빌드 커서가 없는 경우(프로젝트 노드
  //   선택 = 빌드 미존재 / 응답 전)만 Tree 커서 DPJT_AUTH_TYPE 로 판정한다.
  //   ADMIN/WRITE = 수정 모드, READ/빈 값(NONE) = 조회 모드.
  //   LEVEL2(프로젝트) 선택시 dpjtBuildNo 가 비어있으므로 ITEM_ID(=dpjtCode) 기준으로 프로젝트 행을 찾는다.
  const currentAuthType = useMemo(() => {
    if (!selected) return null;
    const fromBuild = toText(buildRow?.DPJT_AUTH_TYPE).toUpperCase().trim();
    if (fromBuild) return fromBuild;
    const treeRow = selected.dpjtBuildNo
      ? treeRows.find(r => toText(r.DPJT_BUILD_NO) === selected.dpjtBuildNo)
      : treeRows.find(r => toText(r.LEVEL_NO) === '2' && toText(r.ITEM_ID) === selected.dpjtCode);
    return toText(treeRow?.DPJT_AUTH_TYPE).toUpperCase().trim() || null;
  }, [selected, buildRow, treeRows]);

  // 해당 프로젝트가 등록, 수정이 가능한 상태인지 (READ = 조회 전용 — 커스텀 버튼 disabled / 공통 버튼 숨김 / 그리드 잠금)
  const isProjectEditable = useMemo(
    () => Boolean(selected && isSampleAuthEditable(currentAuthType)),
    [selected, currentAuthType]
  );

  // 재조회 = EditTracker clear (서버 커서가 새 단일 원천)
  useEffect(() => {
    setIsDelete(false);
    if (!demandData) return;
    editTrackerRef.current?.clearChanges();
    if (demandData.data.length === 0) setIsDelete(true);
  }, [demandData]);

  const process = processRows.find(row => toText(row.ATTRIBUTE1) === MENU_ID);
  const [picTitle, setPicTitle] = useState<string>('');
  const handleTitle = (title: string) => {
    setPicTitle(title);
  };
  const target = {
    dpjtKey: toText(buildRow?.DPJT_KEY) ?? '',
    dpjtBuildNo: toText(buildRow?.DPJT_BUILD_NO) ?? '',
    dpjtBuildProcess: toText(process?.DPJT_BUILD_PROCESS) ?? '',
    sesDivisionId: toText(buildRow?.DIVISION_ID) ?? '',
  };

  const fetchPicuUsers = async () => {
    setPicUserName('');
    const res = await apiClient.callProc(MENU_ID, SHEETS.PIC, 'SEARCH', { ...target });
    if (res.result?.data.length > 0) {
      setPicUserName(res.result?.data[0].PIC_USER_NAME);
    }
  };

  useEffect(() => {
    if (!buildRow) return;
    setDivisionId(String(buildRow?.DIVISION_ID));
    fetchPicuUsers();
  }, [buildRow]);

  // mount 시 admin 메타 fetch + Tree 조회 (조회 버튼이 없는 화면 — 진입 즉시)
  useEffect(() => {
    void fetchStaticColumns([SHEETS.DEMAND]);
    setTreeFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  // 수요 그리드 수정 pending — Tree 이동 confirm 축
  const hasPendingChanges = () =>
    (editTrackerRef.current?.getOriginalValues()?.size ?? 0) > 0 ||
    GridUtils.isDirty(gridRef.current);

  // ===== Tree 빌드 No. 선택 — process/build/demand 필터 확정 (§확인사항 1.1.1) =====
  const handleSelectBuild = (next: SelectedBuild) => {
    if (selected?.dpjtCode === next.dpjtCode && selected?.dpjtBuildNo === next.dpjtBuildNo) return;
    void (async () => {
      if (hasPendingChanges()) {
        const ok = await confirmMsg(
          MSG.PENDING_SEARCH_CONFIRM,
          '_수정 중인 내용이 있습니다. 조회하시겠습니까?'
        );
        if (!ok) return;
      }
      selectBuild(next);
    })();
  };

  // ⭐ 다른 단계 화면의 ProcessFlow 클릭으로 인계된 빌드 — 이 화면 앞으로 온 것만 1회 소비해 바로 선택.
  //   MDI keep-alive 라 마운트 시점이 아니라 store 변경마다 본다 (이미 열린 탭으로 돌아오는 경우 포함).
  const pendingBuild = usePendingBuildStore(s => s.pending);
  const pendingMountSeq = usePendingBuildMountSeq();
  useEffect(() => {
    const build = takePendingBuild(MENU_ID, pendingMountSeq);
    if (build) handleSelectBuild(build);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingBuild]);

  // ⭐ 프로젝트에 빌드가 하나라도 있는지 — Tree 커서 레벨 3 행(UPPER_ITEM_ID = 프로젝트 코드) 중 DPJT_BUILD_NO
  //   가 있는 행. 빌드 없는 프로젝트는 레벨 3 행의 DPJT_BUILD_NO 가 비어 온다 (sampleStatusTree.utils 계약).
  const projectHasBuilds = (dpjtCode: string) =>
    treeRows.some(
      r =>
        toText(r.LEVEL_NO) === '3' &&
        toText(r.UPPER_ITEM_ID) === dpjtCode &&
        toText(r.DPJT_BUILD_NO) !== ''
    );
  // 빌드가 없는 프로젝트의 첫 빌드 기본 차수 = A 1 - 1 (2026-09-09 사용자 확정)
  const firstBuildForm = (): BuildFormState => ({
    buildType: 'A',
    buildSeq: '1',
    bindType: '',
    bindSeq: '1',
    note: '',
  });

  // ⭐ 프로젝트(레벨 2) 노드 선택 — 빌드가 없는 프로젝트에 새 빌드를 등록하는 진입점.
  //   선택 즉시 [신규] 를 누른 것과 같은 상태로 만든다. 빌드 차수는 빌드가 없는 프로젝트면 A 1 - 1,
  //   있으면 **공백**에서 시작한다 (기존 빌드 값 승계 없음 — 2026-09-08 사용자 확정).
  const handleSelectProject = (dpjtCode: string) => {
    if (selected?.dpjtCode === dpjtCode && !selected.dpjtBuildNo) return;
    void (async () => {
      if (hasPendingChanges()) {
        const ok = await confirmMsg(
          MSG.PENDING_SEARCH_CONFIRM,
          '_수정 중인 내용이 있습니다. 조회하시겠습니까?'
        );
        if (!ok) return;
      }
      selectBuild({ dpjtCode, dpjtBuildNo: '' }); // buildInsertMode 를 false 로 되돌린 뒤
      setBuildForm(
        projectHasBuilds(dpjtCode)
          ? { buildType: '', buildSeq: '', bindType: '', bindSeq: '', note: '' }
          : firstBuildForm()
      );
      setBuildInsertMode(true); // 신규 모드로 다시 켠다
    })();
  };

  // ===== 샘플 빌드 등록 패널 (§확인사항 1.1 조회/편집 모드) =====
  //   [신규] 진입 시 빌드 차수는 **빈 값**에서 시작한다 (기존 빌드 값 승계 없음 — 2026-09-09 사용자 확정.
  //   설계서 Insert View "기존 값이 선택된 채 시작"은 폐기). 예외 = 빌드가 없는 프로젝트(프로젝트 노드 선택 상태)
  //   → 첫 빌드 기본 차수 A 1 - 1 (handleSelectProject 와 같은 규칙).
  const handleBuildInsert = () => {
    // 입력 권한이 없을 경우 편집창 진입 차단
    if (!isProjectEditable || !selected) return;
    const isFirstBuild = !selected.dpjtBuildNo && !projectHasBuilds(selected.dpjtCode);
    setBuildForm(
      isFirstBuild
        ? firstBuildForm()
        : { buildType: '', buildSeq: '', bindType: '', bindSeq: '', note: '' }
    );
    setBuildInsertMode(true);
  };
  const handleBuildCancel = () => setBuildInsertMode(false);

  // ===== 기존 빌드 특이사항 수정 (신규 모드가 아닐 때) — 빌드 커서가 바뀌면(선택 변경/재조회) 원본으로 되돌린다 =====
  const [noteDraft, setNoteDraft] = useState('');
  useEffect(() => {
    setNoteDraft(toText(buildRow?.NOTE));
  }, [buildRow]);
  const noteEditable = Boolean(
    !buildInsertMode && isProjectEditable && selected?.dpjtBuildNo && buildRow
  );
  const noteDirty = noteEditable && noteDraft !== toText(buildRow?.NOTE);
  const handleNoteSave = () => {
    // 입력 권한이 없을 경우 저장 차단
    if (!noteEditable || !selected || !buildRow) return;
    void (async () => {
      if (!(await confirmMsg(MSG.SAVE_CONFIRM, '_저장 하시겠습니까?'))) return;
      const result = await callSaveSampleBuildNote({
        dpjtKey: toText(buildRow.DPJT_KEY),
        dpjtBuildNo: selected.dpjtBuildNo,
        note: noteDraft,
        sesDivisionId: divisionId,
      });
      if (!result.ok) {
        void setAlert({
          type: 'alert',
          content: t(result.messageId ?? MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
        });
        return;
      }
      if (result.event === 0) {
        // EVENT 0 — 처리된 건 없음 (허위성공 방지: 성공 토스트 금지)
        setToast({ type: 'default', message: t(MSG.NO_CHANGES, '_수정된 내용이 없습니다.') });
        return;
      }
      setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
      refreshSelected();
    })();
  };
  const handleBuildSave = () => {
    // 입력 권한이 없을 경우 편집창 진입 차단
    if (!isProjectEditable || !selected) return;
    // 필수값 검증 (사용자가 입력한 빌드/묶음 차수 구분·시퀀스 필수 체크 — 빌드 No. 채번의 재료)
    if (!buildForm.buildType || !buildForm.buildSeq || !buildForm.bindSeq) {
      void setAlert({ type: 'alert', content: t(MSG.REQUIRED_INPUT, '_필수값을 입력하세요.') });
      return;
    }
    // ⭐ 신규 빌드 No. 채번 — dpjtCode-빌드차수-묶음차수 (예 '26VW01-A1-N1', 정오 메모 [D3] 역산 포맷).
    //   selected.dpjtBuildNo(기존 선택 빌드)를 그대로 보내면 SP 가 새 차수 조합과 다른 기존 행을 찾다가
    //   0건으로 끝난다 — 반드시 사용자가 고른 차수 값으로 새로 조립해서 보낸다.
    const newBuildNo = `${selected.dpjtCode}-${buildForm.buildType}${buildForm.buildSeq}-N${buildForm.bindSeq}`;
    void (async () => {
      if (!(await confirmMsg(MSG.SAVE_CONFIRM, '_저장 하시겠습니까?'))) return;
      const result = await callSaveSampleBuild({
        dpjtCode: selected.dpjtCode,
        dpjtBuildNo: newBuildNo,
        dpjtBuildType: buildForm.buildType,
        dpjtBuildSeq: buildForm.buildSeq,
        dpjtBindType: 'N', // [임시] 화면에는 없지만 백엔드 전달용 고정값 'N' 주입
        dpjtBindSeq: buildForm.bindSeq,
        note: buildForm.note,
        sesDivisionId: divisionId,
      });
      if (!result.ok) {
        void setAlert({
          type: 'alert',
          // ⭐ SP 가 검증에 걸리면 결과커서 EVENT 에 다국어 코드를 담아 온다 (예: 중복 등록 → 'MSG00060^ ').
          //   MSG 원문("ERR_RTN: - Validation Check")은 개발용 문구라 사용자에게 보이면 안 된다 —
          //   messageId 가 있으면 그것을 번역해 띄운다 (SDM1010 ProjectRegistration 과 동일 처방).
          content: t(result.messageId ?? MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
        });
        return;
      }
      if (result.event === 0) {
        // EVENT 0 — 처리된 건 없음 (허위성공 방지: 성공 토스트 금지)
        setToast({ type: 'default', message: t(MSG.NO_CHANGES, '_수정된 내용이 없습니다.') });
        return;
      }
      setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
      const newSelected = {
        dpjtCode: selected.dpjtCode,
        dpjtBuildNo: String(result.dpjtBuildNo),
      };
      handleSelectBuild(newSelected);
      setBuildInsertMode(false);
      setTreeFilter(); // 신규 빌드가 Tree 에 나타나도록 재조회
      refreshSelected();
    })();
  };

  // ===== 샘플 수요 등록 그리드 — 추가(F8)/삭제(F9)/저장(F7) =====
  const handleInsert = () => {
    // 입력 권한이 없을 경우 편집창 진입 차단
    if (!isProjectEditable) return;
    const grid = gridRef.current;
    if (!grid || !selected) return;
    // 신규 행 키 — Tree 선택 정보(빌드 차수 — 저장 SP IN 파라미터 원천). demand 커서에 없는 DPJT_CODE 는 주입하지 않는다.
    GridAction.addRow(grid, {
      [DEMAND_KEY_BINDINGS.DPJT_BUILD_NO]: selected.dpjtBuildNo,
    });
  };

  const handlePanelDelete = () => {
    // 입력 권한이 없을 경우 편집창 진입 차단
    // 입력 권한이 없을 경우 저장 차단
    if (!noteEditable || !selected || !buildRow) return;
    void (async () => {
      if (!(await confirmMsg(MSG.DELETE_CONFIRM, '_삭제 하시겠습니까?'))) return;
      const result = await callDeleteSampleBuild({
        dpjtKey: toText(buildRow.DPJT_KEY),
        dpjtBuildNo: selected.dpjtBuildNo,
      });
      if (!result.ok) {
        void setAlert({
          type: 'alert',
          content: t(result.messageId ?? MSG.DELETE_FAIL, '_삭제시 오류가 발생하였습니다.'),
        });
        return;
      }
      setToast({ type: 'success', message: t(MSG.DELETE, '_삭제 하였습니다.') });
      setTreeFilter();
      refreshSelected();
      setIsDelete(false);
    })();
  };

  const handleDelete = () => {
    // 입력 권한이 없을 경우 편집창 진입 차단
    if (!isProjectEditable) return;
    const grid = gridRef.current;
    if (!grid) return;
    const selectedRows = GridUtils.getSelectedRows(grid) ?? [];
    if (selectedRows.length === 0) {
      void setAlert({ type: 'alert', content: t(MSG.NO_SELECTION, '_No selection') });
      return;
    }
    GridAction.removeRow(grid);
  };
  const approvalKey = null;
  const [picUserOpen, setPicUserOpen] = useState(false);
  const handlePicUserPopup = () => {
    setPicUserOpen(true);
  };

  //const handlePopupSaved = r{es }=> fetchPicuUsers();
  // 수요 저장 후 PIC 중 프로젝트 권한 없는 사용자 → confirm(대상 목록 표시) → 예 = WRITE 권한 부여
  //   (P_SDM2010_SAVE_PIC_AUTH — 수요 저장은 이미 COMMIT 된 뒤라 아니오여도 저장은 유지된다)
  const grantMissAuth = async (missAuth: Map<string, string>) => {
    const ok = await setAlert({
      type: 'confirm',
      // 다이얼로그 본문은 white-space: pre-line — 다음 줄에 대상(MISS_AUTH '이름[ID]') 목록
      content: `${t(MSG.MISS_AUTH_CONFIRM, '_권한이 없는 사용자가 있습니다. 권한을 부여하시겠습니까?')}\n${[...missAuth.values()].join(', ')}`,
    });
    if (!ok) return;
    const result = await callSavePicAuth({
      dpjtKey: toText(buildRow?.DPJT_KEY),
      missAuthUser: [...missAuth.keys()].join('^'),
      dpjtAuthType: SAMPLE_AUTH.WRITE,
    });
    if (!result.ok || result.event === 0) {
      void setAlert({
        type: 'alert',
        content: t(result.messageId ?? MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
      });
      return;
    }
    setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
  };

  const picMissAuth = async (missAuth: Map<string, string>) => {
    const ok = await setAlert({
      type: 'confirm',
      content: `${t(MSG.MISS_AUTH_CONFIRM, '_권한이 없는 사용자가 있습니다. 권한을 부여하시겠습니까?')}\n${[...missAuth.values()].join(', ')}`,
    });
    if (!ok) return;
    const result = await callSavePicAuth({
      dpjtKey: toText(buildRow?.DPJT_KEY),
      missAuthUser: [...missAuth.keys()].join('^'),
      dpjtAuthType: SAMPLE_AUTH.WRITE,
    });
    if (!result.ok || result.event === 0) {
      void setAlert({
        type: 'alert',
        content: t(result.messageId ?? MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
      });
      return;
    } else {
      void setAlert({
        type: 'alert',
        content: t(result.messageId ?? MSG.SAVED, '_성공적으로 저장되었습니다!'),
      });
      fetchPicuUsers();
      return;
    }
  };

  const handlePopupSaved = (res: SaveSampleDemandResult) => {
    void (async () => {
      const missAuth = new Map<string, string>();
      if (res.ok) collectMissAuth(missAuth, res.missAuth, res.missAuthUser);
      if (missAuth.size > 0) {
        await picMissAuth(missAuth);
      } else {
        fetchPicuUsers();
      }
    })();
  };

  // ⭐ 저장 = 행별 단건 call-proc (SDM1020 확정 계보 — '^' bulk join 금지) + EVENT 판정
  //   (EVENT 0 = 성공 토스트 금지 — 허위성공 방지. 중도 실패 시 SP 내부 COMMIT 분은 재조회로 정합)
  const handleSave = () => {
    // 입력 권한이 없을 경우 편집창 진입 차단
    if (!isProjectEditable || !selected) return;
    const grid = gridRef.current;
    const saveData = GridUtils.getChangedRows(grid) as DemandRow[] | undefined;
    if (!saveData || saveData.length === 0) {
      void setAlert({ type: 'alert', content: t(MSG.NO_CHANGES, '_수정된 내용이 없습니다.') });
      return;
    }
    void (async () => {
      if (!(await confirmMsg(MSG.SAVE_CONFIRM, '_저장 하시겠습니까?'))) return;
      saveWithValidation(saveData, staticColumns[SHEETS.DEMAND] ?? [], rows => {
        void (async () => {
          // 행별 결과커서의 권한 없는 PIC (MISS_AUTH/MISS_AUTH_USER) 를 모아 저장 후 권한 부여 confirm 에 쓴다
          const missAuth = new Map<string, string>();
          const exists = saveData.some(
            row =>
              (!Object.hasOwn(row, 'NOTE') ||
                row.NOTE === null ||
                row.NOTE === '' ||
                row.NOTE === row.OLD_NOTE) &&
              row.STATUS !== null &&
              row.STATUS === 'Y' &&
              row.CRUD_TYPE === 'M'
          );
          if (exists) {
            void setAlert({
              type: 'alert',
              content: t(MSG.REQUIRED_VALUE, '_{0} value is required.').replace('{0}', '변경사유'),
            });
            return;
          }
          const result = await runPerRowProc(
            rows.map(row => async () => {
              const res = await callSaveSampleDemand(
                // 신규행에는 없는 빌드 단위 키를 선택 빌드 커서 값으로 메운다 (SP IN 이 요구)
                toSaveDemandPayload(row, {
                  divisionId: toText(buildRow?.DIVISION_ID) || divisionId,
                  dpjtKey: toText(buildRow?.DPJT_KEY),
                  cellType: toText(buildRow?.CELL_TYPE),
                  stackMethod: toText(buildRow?.STACK_METHOD),
                  bizType: toText(buildRow?.BIZ_TYPE),
                })
              );
              if (res.ok) collectMissAuth(missAuth, res.missAuth, res.missAuthUser);
              return res;
            })
          );
          if (!result.ok) {
            void setAlert({
              type: 'alert',
              // 빌드 저장과 같은 규칙 — EVENT 다국어 코드 우선 (runPerRowProc 은 실패한 행의 message 만 전달)
              content: t(result.messageId ?? MSG.SAVE_FAIL, '_저장에 실패하였습니다.'),
            });
            if (result.totalEvent > 0) refreshSelected();
            return;
          }
          if (result.totalEvent === 0) {
            setToast({ type: 'default', message: t(MSG.NO_CHANGES, '_수정된 내용이 없습니다.') });
            return;
          }
          setToast({ type: 'success', message: t(MSG.SAVED, '_성공적으로 저장되었습니다!') });
          refreshSelected();
          if (missAuth.size > 0) await grantMissAuth(missAuth);
        })();
      });
    })();
  };

  // 공통 버튼 — Insert/Delete/Save/Excel/Filter/Sort. 조회조건 없는 화면이라 Search 는 끈다.
  // 쓰기[WRITE] 권한 공통 적용. READ 권한 = Excel Download 만 남긴다 (2026-09-10 사용자 확정 — 나머지 공통 버튼 숨김)
  const authReadOnly = !!selected && isSampleAuthReadOnly(currentAuthType);
  const hotkeyConfig: HotkeyConfig = {
    insert: isProjectEditable && selected ? handleInsert : false,
    delete: isProjectEditable && selected ? handleDelete : false,
    save: isProjectEditable && selected ? handleSave : false,
    search: false,
    manual: false,
    upload: false,
    // 날짜 컬럼을 화면 표시('YYYY.MM.DD')대로 내보낸다 (lib/grid excelDownloadWithDisplayDates 주석)
    excel: () => excelDownloadWithDisplayDates(gridRef.current, 'ProductionRequest'),
    ...(authReadOnly
      ? { sort: false, filter: false, condition: false, resetCondition: false }
      : {}),
  };

  // 툴바(SubTitle) 버튼 노출 여부 — 내부 패딩이 이 값에 따라 달라서(12px/4px 상단) 상쇄 마진도 갈린다.
  //   빌드 선택 + (수정 권한 또는 READ — READ 는 Excel Download 만 보인다)
  const showToolbarButtons = Boolean(
    selected && selected.dpjtBuildNo && (isProjectEditable || authReadOnly)
  );

  const showGrid = Boolean(selected && !showToolbarButtons);
  // ⭐ 페이지 최상위 = fragment (래퍼 div 금지 — hook #132)

  return (
    <>
      {/* 조회조건(SearchArea) 없는 화면 — Search Area 토글 자체를 숨긴다 */}
      <MainTitle title={title} menuId={MENU_ID} disableSearchArea />
      <div className={styles.content}>
        <SampleStatusTree
          rows={treeRows}
          inProgressOnly={inProgressOnly}
          onToggleProgress={setInProgressOnly}
          onSelectBuild={handleSelectBuild}
          onSelectProject={handleSelectProject}
          selected={selected ?? undefined}
          menuId={MENU_ID}
        />
        <div className={styles.right}>
          <SampleProcessFlow
            rows={processRows}
            menuId={MENU_ID}
            build={selected ?? undefined}
            onTitle={handleTitle}
          />
          <div className={styles.panels}>
            <SampleBuildPanel
              build={buildRow || ({ DPJT_CODE: selected?.dpjtCode ?? '' } as BuildRow)}
              insertMode={buildInsertMode}
              form={buildForm}
              onFormChange={patch => setBuildForm(prev => ({ ...prev, ...patch }))}
              onInsert={handleBuildInsert}
              onCancel={handleBuildCancel}
              onDelete={handlePanelDelete}
              // 신규 모드 = 빌드 등록, 아니면 기존 빌드 특이사항 저장
              onSave={buildInsertMode ? handleBuildSave : handleNoteSave}
              noteEdit={noteEditable ? { value: noteDraft, onChange: setNoteDraft } : undefined}
              noteDirty={noteDirty}
              // [추가] 권한 변수 전달,
              isEditable={isProjectEditable}
              // 버튼행 = 선택이 있을 때만 그린다 (미선택 = 숨김 / READ 권한 = 보이되 disabled)
              showActions={!!selected}
              isDelete={isDelete}
              authReadOnly={authReadOnly}
              onOpenPicUserPopup={handlePicUserPopup}
              picUserName={picUserName}
              picTitle={picTitle}
            />
            <div className={styles.demandSection}>
              {/* ⭐ 제목행 / 툴바행 2행 — 좌측 빌드 패널과 같은 구조·높이 (SDM2020 계획수율 동일).
                  SubTitle 에 title 을 넘기지 않아 툴바만 두 번째 줄에 온다 (2026-09-08 사용자 요청).
                  LBL 채번 = SDM2010_META_20260827/sql/03_META §[1] */}
              <div className={styles.demandHeader}>
                <div className={styles.demandTitle}>{`2. ${t('LBL01023', '_샘플 수요 등록')}`}</div>
                {/* SubTitle 내부 패딩을 상쇄해 계획수율과 같은 높이로 맞춘다 (버튼 유무로 값이 다르다) */}
                <div
                  className={showToolbarButtons ? styles.demandToolbar : styles.demandToolbarPlain}
                >
                  <SubTitle
                    menuId={MENU_ID}
                    grid={gridRef}
                    gridFilter={gridFilterRef}
                    dataCount={demandRows.length}
                    excelFileName='ProductionRequest'
                    // [수정] 권한 연동
                    useHotkey={showToolbarButtons}
                    hotkeyConfig={hotkeyConfig}
                  />
                </div>
              </div>
              <div className={showGrid ? styles.demandGridTop : styles.demandGrid}>
                <SampleDemandGrid
                  rows={demandRows}
                  gridRef={gridRef as never}
                  gridFilterRef={gridFilterRef}
                  editTrackerRef={editTrackerRef}
                  divisionId={divisionId}
                  // 요청공정 lookup 을 이 빌드의 공법 행으로 좁힌다 (SPMS_REQ_OPERATION.STACK_METHOD)
                  stackMethod={toText(buildRow?.STACK_METHOD)}
                  staticColumns={staticColumns[SHEETS.DEMAND]}
                  // [추가] 권한 변수 전달, 빌드가 선택되지 않은 상태에서는 그리드 자체를 ReadOnly 모드로 고정
                  isEditable={Boolean(selected && selected.dpjtBuildNo && isProjectEditable)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <PicUserPopup
        menuId={MENU_ID}
        open={picUserOpen}
        buildRow={target}
        onClose={() => setPicUserOpen(false)}
        onSaved={handlePopupSaved}
      />
    </>
  );
};
