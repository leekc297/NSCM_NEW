import { useCallback, useMemo, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useTabLookupQueries } from '@shared/hooks';
import { Switch } from '@shared/lges';
import { useSessionStore } from '@shared/stores';

import { toText } from '../../lib/call-proc';
import { issueNewTabSeq, usePendingBuildStore } from '../../lib/pendingBuild';
import { ProcessFlow } from '../process-flow';
import type { SelectedBuild } from '../sample-status-tree/sampleStatusTree.utils';

import styles from './SampleProcessFlow.module.scss';
import {
  findProcessIndex,
  PROCESS_LOOKUP,
  type SampleProcessRow,
  toProcessGroupRanges,
  toProcessMenuId,
  toProcessTabData,
  toShellProcessRows,
} from './sampleProcessFlow.utils';

// SPMS 공통 — 샘플 현황 Process 흐름 바 (생산요청 → 계획수율 → Spec. → 생산량 확정 → 요청품의 →
// 제작품의 → 계획반영). SDM2010/SDM2020 이 공유한다.
//   단계 정의·건수·상태는 P_SDMxxxx_GET_PJT_SAMPLE_PROCESS 커서가 단일 원천 — FE 는 단계명을 하드코딩하지
//   않고 상태도 재파생하지 않는다 (sampleProcessFlow.utils). 현재 화면 단계는 선택 표시(selectedIndex).
//   ⭐ 단계 클릭 = 그 단계 화면을 새 탭으로 연다 (커서 ATTRIBUTE1 = 메뉴 ID). MDI 탭 열기는 앱 셸의
//     '/view/:mnuId' 딥링크 + state { newTab: true } 계약이 담당한다 — 이미 열려 있어도 새로 연다
//     (apps/web RouterSync, 2026-10-28). 여기서 MDI 스토어를 직접 건드리지 않는 이유다.
//   ⭐ Process Area 스위치 (2026-09-10 사용자 요청) — MainTitle 의 Search Area 스위치와 같은 역할. 켜면 흐름 바 표시,
//     끄면 숨김. 세 화면(SDM2010/2020/2030)이 이 컴포넌트를 쓰므로 여기 한 곳에 둔다 (@shared MainTitle 무수정 —
//     SDM 로컬 공통 원칙). 상태는 컴포넌트 로컬(기본 ON) — MDI keep-alive 라 탭 전환에도 유지된다.

interface Props {
  rows: SampleProcessRow[];
  /** 현재 화면이 담당하는 단계 코드 (예: SDM2020 = 'PLAN_YIELD') — 해당 단계를 선택 표시 */
  menuId?: string;
  /** 현재 선택 빌드 — 단계 클릭 이동 시 넘어가는 화면에 인계해 그 화면이 바로 선택하게 한다 (lib/pendingBuild) */
  build?: SelectedBuild;
  onTitle?: (title: string) => void;
}

export const SampleProcessFlow = ({ rows, menuId: currentMenuId, build, onTitle }: Props) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(true);
  const findMenuPath = useSessionStore(state => state.findMenuPath);
  const setPendingBuild = usePendingBuildStore(state => state.setPendingBuild);

  // ⭐ 진입 직후 껍데기 — 빌드 미선택(rows 없음)이면 lookup SPMS_DPJT_BUILD_PROCESS 로 전 단계를 대기로 그린다
  //   (sampleProcessFlow.utils toShellProcessRows). 빌드를 고르면 SP 커서(rows)가 그대로 대체한다.
  const [processLookup] = useTabLookupQueries({ filters: [PROCESS_LOOKUP.type] });
  const flowRows = useMemo(
    () => (rows.length > 0 ? rows : toShellProcessRows(processLookup)),
    [rows, processLookup]
  );
  useEffect(() => {
    if (!flowRows) return;
    const process = flowRows.find(row => toText(row.ATTRIBUTE1) === currentMenuId);
    onTitle?.(String(process?.DPJT_BUILD_PROCESS_NAME));
  }, [flowRows]);

  const data = useMemo(() => toProcessTabData(flowRows), [flowRows]);
  // 같은 PROCESS_GROUP 연속 단계 = 테두리로 묶음 (2026-10-06)
  const groupRanges = useMemo(
    () => toProcessGroupRanges(flowRows, processLookup),
    [flowRows, processLookup]
  );

  const selectedIndex = useMemo(
    () => findProcessIndex(flowRows, currentMenuId),
    [flowRows, currentMenuId]
  );

  // ⭐ 단계 링크는 빌드가 선택된 경우에만 (2026-09-10 사용자 요청) — 클릭 이동 + 포인터 커서/hover 모두.
  //   커서/hover 는 LGES ProcessTab 의 hoverStyleDisabled 가 끈다(라이브러리가 그 prop 으로 `cursor: pointer` 와
  //   `:hover` 를 같이 생략). onClick 은 prop 과 무관하게 호출되므로 여기서 빌드 없으면 되돌린다.
  //   프로젝트(레벨 2) 노드 선택은 build 가 { dpjtCode, dpjtBuildNo: '' } 로 오므로 객체 유무가 아니라
  //   빌드 No. 로 판정한다 — 빌드 No. 없는 선택도 링크 비활성.
  const linkEnabled = !!build?.dpjtBuildNo;
  const handleSelect = useCallback(
    (index: number) => {
      if (!linkEnabled) return; // 빌드 No. 미선택(프로젝트 노드·껍데기 포함) — 링크 비활성
      const menuId = toProcessMenuId(flowRows[index]);
      if (!menuId) return; // 메뉴가 안 붙은 단계 — 클릭 무시
      // 권한 없는 메뉴로 보내면 셸이 탭을 못 열어 빈 화면이 된다 — 세션 메뉴에 있을 때만 이동
      if (!findMenuPath(menuId)) return;
      // 현재 화면 단계 = 새 탭 없이 기존처럼 이 화면이 소비
      if (menuId === currentMenuId) {
        if (build) setPendingBuild({ menuId, build });
        return;
      }
      // ⭐ 신규 탭 (2026-10-28 사용자 요청) — 같은 메뉴 탭이 열려 있어도 새로 연다 (apps/web RouterSync state.newTab).
      //   빌드는 seq 를 실어 새 탭만 소비하게 한다 (lib/pendingBuild).
      if (build) setPendingBuild({ menuId, build, seq: issueNewTabSeq() }); // 이동 전에 실어 둔다 — 새 탭이 마운트되며 소비
      void navigate(`/view/${encodeURIComponent(menuId)}`, { state: { newTab: true } });
    },
    [linkEnabled, flowRows, build, currentMenuId, findMenuPath, setPendingBuild, navigate]
  );

  // 스위치는 흐름 바 **아래** (2026-09-10 사용자 요청)
  return (
    <div className={styles.container}>
      {open && data.length > 0 && (
        <ProcessFlow
          data={data}
          selectedIndex={selectedIndex}
          onSelect={handleSelect}
          hoverStyleDisabled={!linkEnabled}
          groupRanges={groupRanges}
        />
      )}
      <div className={styles.switchRow}>
        <Switch
          color='primary'
          label={t('LBL01044', '_Process Area')}
          checked={open}
          onChange={(_, checked) => setOpen(checked)}
        />
      </div>
    </div>
  );
};
