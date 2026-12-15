import { ControlAddIcon, ControlSubstractIcon } from '@lges/design-system/icon';
import { type MouseEvent, useMemo, useState, useEffect } from 'react';

import { Switch, Tag, type TagColorType, Tree } from '@shared/lges';

import { toText } from '../../lib/call-proc';

import styles from './SampleStatusTree.module.scss';
import {
  collectExpandedIds,
  collectExpandedIdsAll,
  filterProgressRows,
  parseBuildNodeId,
  parseProjectNodeId,
  type ProjectLabelRenderer,
  type SampleTreeRow,
  type SelectedBuild,
  toTreeData,
} from './sampleStatusTree.utils';

// 프로젝트(레벨 2) 노드 = 코드 + 우측 권한 태그. 텍스트 = DPJT_AUTH_TYPE_DISP, 색 = COLOR_TYPE (Tag colorType 값을
//   SP 가 lookup SPMS_DPJT_AUTH_TYPE 에서 그대로 내린다 — 비면 Tag 기본색). 표시명이 없으면 코드만 그린다.
//   LGES TreeNode 는 nodeName 을 Typography children 으로 그대로 그리므로 ReactNode 가 통한다 — 타입만 string 이라 캐스팅.
const renderProjectLabel: ProjectLabelRenderer = (row, name) => {
  const authName = toText(row.DPJT_AUTH_TYPE_DISP);
  // data-project = 펼침 토글 시 노드 id 복원용 (handleToggleCapture)
  if (!authName) return (<span data-project={name}>{name}</span>) as unknown as string;
  const colorType = (toText(row.COLOR_TYPE).trim() || undefined) as TagColorType | undefined;
  return (
    <span className={styles.projectLabel} data-project={name}>
      {row.ITEM_NM}
      {/* <span className={styles.subTitle}>({name})</span> */}
      <Tag appearance='boxing' colorType={colorType}>
        {authName}
      </Tag>
    </span>
  ) as unknown as string;
};

interface SampleStatusTreeProps {
  rows: SampleTreeRow[];
  /** 진행 샘플 현황 스위치 (설계서 Tree 시트 상단 — 기본 On) */
  inProgressOnly: boolean;
  onToggleProgress: (on: boolean) => void;
  /** 빌드 No. 노드 선택 — 고객 노드 클릭은 펼침만(조회 트리거 아님, 호출되지 않는다) */
  onSelectBuild: (selected: SelectedBuild) => void;
  /**
   * 프로젝트(레벨 2) 노드 선택 — 넘기지 않으면 프로젝트 클릭은 펼침만 한다(기존 동작).
   * SDM2010 생산요청 = 빌드 없는 프로젝트에 새 빌드 등록 / SDM2020·2030·2040 = 선택 해제(Clear).
   */
  onSelectProject?: (dpjtCode: string) => void;
  /** 현재 선택 빌드 — 노드 강조 (다른 화면에서 인계받아 코드로 선택된 경우도 포함) */
  selected?: SelectedBuild;
  menuId: string;
}

// SPMS 공통 — 좌측 샘플 현황 Tree (고객 > 프로젝트 > 빌드 No.). SDM2010/SDM2020 이 공유한다.
//   LGES Tree 는 expandedNodes 배열 "참조"가 바뀔 때마다 펼침 상태를 리셋하므로 useMemo 로 고정한다.
//   LBL 채번 = SDM2010_META_20260827/sql/03_META §[1] (LBL01020 샘플 현황 / LBL01021 진행 샘플 현황)
export const SampleStatusTree = ({
  rows,
  inProgressOnly,
  onToggleProgress,
  onSelectBuild,
  onSelectProject,
  selected,
  menuId,
}: SampleStatusTreeProps) => {
  const { t } = useTranslation();
  const nodes = useMemo(
    () => toTreeData(filterProgressRows(rows, inProgressOnly), selected, renderProjectLabel),
    [rows, inProgressOnly, selected]
  );
  const [expandedIds, setExpandedIds] = useState<string[]>([]);

  // 데이터/선택 변경 시 펼침을 리셋하지 않고 필요한 노드만 추가로 연다 — 빌드를 옮겨 선택해도 이전 프로젝트가 접히지 않게.
  useEffect(() => {
    const openTree = localStorage.getItem(menuId + 'CollectExpanded');
    const required = openTree === 'true' ? collectExpandedIdsAll(nodes) : collectExpandedIds(nodes);
    setExpandedIds(prev => {
      const add = required.filter(id => !prev.includes(id));
      return add.length > 0 ? [...prev, ...add] : prev;
    });
  }, [nodes, menuId]);

  // const expandedIds = useMemo(() => collectExpandedIds(nodes), [nodes]);
  const handleClick = (id: string) => {
    const build = parseBuildNodeId(id);
    if (build) {
      onSelectBuild(build);
      return;
    }
    const dpjtCode = onSelectProject ? parseProjectNodeId(id) : null;
    if (dpjtCode) onSelectProject?.(dpjtCode);
  };
  /*
  const handleClick = (id: string) => {
    const build = parseBuildNodeId(id);
    if (build) {
      onSelectBuild(build);
      return;
    }
    const index = expandedIds.indexOf(id);
    if (index > -1) {
      for (let i = 0; i < expandedIds.length; i++) {
        if (expandedIds[i] === id) {
          expandedIds.splice(i, 1);
        }
      }
      setExpandedIds([...expandedIds]);
    } else {
      setExpandedIds([...expandedIds, id]);
    }
  };
  */

  // 고객/프로젝트 노드의 이름·화살표 클릭 = 펼침 토글만 (선택 강조·onClick 없음).
  //   LGES 화살표는 자기 내부 상태만 토글해 expandedIds 와 어긋나고, 다음 expandedIds 변경 때 접혀 버린다.
  //   그래서 캡처 단계에서 둘 다 막고 expandedIds 를 직접 토글한다 (펼침 상태의 단일 원천).
  //   노드 id = 프로젝트 'project|{data-project}' / 고객 'customer|{표시 텍스트}' (sampleStatusTree.utils 인코딩과 동일).
  //   LGES Tree DOM 구조(줄 = [들여쓰기, 화살표, 이름 Typography])에 의존 — design-system 버전업 시 확인.
  const handleToggleCapture = (e: MouseEvent<HTMLDivElement>) => {
    for (
      let el = e.target as HTMLElement | null;
      el && el !== e.currentTarget;
      el = el.parentElement
    ) {
      const isLine =
        el.children.length === 3 &&
        el.children[0].childElementCount === 0 &&
        el.lastElementChild?.classList.contains('MuiTypography-root');
      if (!isLine) continue;
      // 빌드 No.(화살표 없음) — 기존 동작(선택)
      if (el.children[1].childElementCount === 0) return;
      const name = el.lastElementChild as HTMLElement;
      const project = name.querySelector<HTMLElement>('[data-project]')?.dataset.project;
      const id =
        project !== undefined ? `project|${project}` : `customer|${name.textContent ?? ''}`;
      e.stopPropagation();
      setExpandedIds(ids => (ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id]));
      return;
    }
  };

  const handleClickOpen = () => {
    setExpandedIds(collectExpandedIdsAll(nodes));
    localStorage.setItem(menuId + 'CollectExpanded', 'true');
  };
  const handleClickFold = () => {
    setExpandedIds(collectExpandedIds(nodes));
    localStorage.removeItem(menuId + 'CollectExpanded');
  };

  return (
    <div className={styles.container}>
      <div className={styles.title}>{t('LBL01020', '_샘플 현황')}</div>

      <div className={styles.progressSwitch}>
        <div className={styles.progressSwitchDiv}>
          <span className={styles.progressSwitchSpan} onClick={handleClickOpen}>
            <ControlAddIcon size='small' />
          </span>
          <span className={styles.progressSwitchSpan} onClick={handleClickFold}>
            <ControlSubstractIcon size='small' />
          </span>
        </div>
        <div>
          <Switch
            checked={inProgressOnly}
            checkedText={t('LBL01021', '_진행 샘플 현황')}
            text={t('LBL01021', '_진행 샘플 현황')}
            type='contained-label'
            onChange={(_, checked) => onToggleProgress(checked)}
            size='small'
          />
        </div>
      </div>
      <div className={styles.tree} onClickCapture={handleToggleCapture}>
        {nodes.length > 0 && (
          <Tree
            data={nodes}
            expandedNodes={expandedIds}
            maxDepth={3}
            onClick={handleClick}
            variant='triangle'
          />
        )}
      </div>
    </div>
  );
};
