import { useState, useCallback, useEffect } from 'react';

import { Button } from '@shared/lges';
import { useMessageStore } from '@shared/stores';

import { toText } from '../../../lib/call-proc';
import { formatThousands } from '../../../lib/number';
import { LBL, MSG } from '../confirm-spec.constants';
import type { SpecRow } from '../confirm-spec.types';

import styles from './SpecConfirmPanel.module.scss';
import type { SpecDraft } from './useSpecDraft';

// ⭐ SDM2030 [3. 샘플별 SPEC] Spec. 정보 — sdm2030/SPEC_수정 Layout 참조.xlsx [GRID RIGHT] '*최종안' (2026-10-07).
//   그리드가 아니라 고정 레이아웃 표다 (커서 단건의 필드를 목업 자리에 그대로 박는다 — 필드 매핑은 같은 파일 [Sheet2]).
//   표 4개 모두 8칸 격자(최종안 V~AC 열) — 기본 정보 / 전극(양극·음극) / 조립 / 배치 수 환산자(단위·양극·음극).
//   편집 가능 = 배치 수 환산자의 1batch 고형분량 3칸 (음극 상층 M·하층 N + 양극 Total A — 최종안 "숫자 편집 가능하도록").
//   음극 Total(O = M + N) 은 입력 중인 M·N 으로 바로 다시 더해 보여준다. 나머지는 조회 전용.
//   관리 No. 좌우 이동('<' '>') = 좌측 [1.] 그리드 행 순서의 이전/다음 관리 No. (호출부가 계산해 넘긴다 — 끝이면 비활성.
//   목업 배치 = "* 관리 No." 라벨 → '<' → 값 → '>' — 2026-09-10 사용자 요청).
//   ⭐ 2026-09-10 분리: MgmtNoHeader(관리 No. 이동 + 버튼, 우측 상단 고정·아래 구분선) / SpecConfirmPanel(표만 —
//   [3. 샘플별 SPEC] 아래, 그 밑이 [4.] 생산량 그리드). 스크롤은 호출부(ConfirmSpec .scroll) 1개 — 이 표는 자체 스크롤을 갖지 않는다.
//   [저장] = P_SDM2030_SAVE_SPEC_N_PROD_QTY + P_SDM2030_SAVE_OPER_STOCK_QTY (확인 버튼 왼쪽, 2026-10-07 사용자 요청).
//   [확인] = P_SDM2030_CNF_SPEC_ONLY — 조회된 현재 c-DN 버전을 확인 버전으로 확정한다.
//   [취소] = P_SDM2030_CANCEL_CNFM_SPEC — 확인을 되돌린다 (2026-09-16 사용자 요청).
//   편집 칸은 포커스 밖에서 천단위 콤마로 보여주고(lib/number formatThousands) 편집 중엔 원문 (2026-09-16 사용자 요청).

/** 한 칸 — 필드 키 + 가로 폭(격자 칸 수) */
interface SpecCell {
  key: keyof SpecRow & string;
  span?: number;
  editable?: boolean;
}

interface ElectrodeRow {
  label: string;
  name: string;
  /** 양극 — span 합 3 */
  left: SpecCell[];
  /** 음극 — span 합 3 */
  right: SpecCell[];
}

// 전극 블록 — 최종안 R10~R20 / [Sheet2] R10~R20 (좌 양극 / 우 음극, 각 3칸)
const ELECTRODE_ROWS: ElectrodeRow[] = [
  {
    label: 'LBL01242',
    name: '계열 구분 / 절연 여부',
    left: [{ key: 'THERMAL_TYPE', span: 3 }],
    right: [
      { key: 'INPUT_AN_DAM_OPT' },
      { key: 'C_INSUL_COAT_GRADE' },
      { key: 'C_INSUL_COAT_TYPE' },
    ],
  },
  {
    label: 'LBL01243',
    name: 'Layer(S/D)',
    left: [{ key: 'INPUT_CA_COATING_TYPE', span: 3 }],
    right: [{ key: 'INPUT_AN_COATING_TYPE', span: 3 }],
  },
  {
    label: 'LBL01244',
    name: '코팅폭(mm)',
    left: [{ key: 'CA_COAT_TOTAL_WD', span: 3 }],
    right: [{ key: 'AN_COAT_TOTAL_WD', span: 3 }],
  },
  {
    label: 'LBL01245',
    name: '코팅 패턴 / 슬리팅 레인 수',
    left: [{ key: 'CA_COAT_PATTERN', span: 3 }],
    right: [{ key: 'AN_COAT_PATTERN', span: 3 }],
  },
  {
    label: 'LBL01246',
    name: '압연 (열간/냉간)',
    left: [{ key: 'C_PRESS_TYPE', span: 3 }],
    right: [{ key: 'A_PRESS_TYPE', span: 3 }],
  },
  {
    label: 'LBL01247',
    name: '슬리팅 폭(mm)',
    left: [{ key: 'CA_SLIT_COAT_W', span: 3 }],
    right: [{ key: 'AN_SLIT_COAT_W', span: 3 }],
  },
  {
    label: 'LBL01248',
    name: '활물질',
    left: [{ key: 'CA_AM1' }, { key: 'CA_AM2' }, { key: 'CA_AM3' }],
    right: [{ key: 'AN_AM1' }, { key: 'AN_AM2' }, { key: 'AN_AM3' }],
  },
  {
    label: 'LBL01249',
    name: '도전재',
    left: [{ key: 'CA_COND1', span: 2 }, { key: 'CA_COND2' }],
    right: [{ key: 'AN_COND1', span: 2 }, { key: 'AN_COND2' }],
  },
  {
    label: 'LBL01250',
    name: '바인더',
    left: [{ key: 'CA_BIND1', span: 2 }, { key: 'CA_BIND2' }],
    right: [{ key: 'AN_BIND1', span: 2 }, { key: 'AN_BIND2' }],
  },
  {
    label: 'LBL01251',
    name: '첨가제 / CMC',
    left: [{ key: 'CA_ADDI1', span: 2 }, { key: 'CA_ADDI2' }],
    right: [{ key: 'AN_CMC1' }, { key: 'AN_CMC2' }, { key: 'AN_CMC3' }],
  },
  {
    label: 'LBL01252',
    name: 'Foil',
    left: [{ key: 'C_FOIL_TYPE', span: 3 }],
    right: [{ key: 'A_FOIL_TYPE', span: 3 }],
  },
];

// 조립 셀 치수 — 최종안 R23 (라벨·값 4쌍, 각 1칸)
const CELL_SIZE_PAIRS: [string, string, keyof SpecRow & string][] = [
  ['LBL01254', '셀 전장 (mm)', 'FN_CELL_LEN'],
  ['LBL01255', '셀 전폭 (mm)', 'FN_CELL_WD'],
  ['LBL01256', '셀 두께 (mm)', 'FN_CELL_TH'],
  ['LBL01257', '셀 무게 (g)', 'SAMPLE_WEIGHT'],
];
const setAlert = useMessageStore.getState().setAlert;
interface BatchRow {
  label: string;
  name: string;
  /** 단위 커서 필드 */
  unit: keyof SpecRow & string;
  /** 양극 — span 합 2. null = '-' (양극은 상/하층 구분 없음) */
  left: SpecCell[] | null;
  /** 음극 — span 합 2 */
  right: SpecCell[];
}

// 배치 수 환산자 블록 — 최종안 R26~R38 / [Sheet2] R26~R38 (단위 / 양극 / 음극, 각 2칸)
const BATCH_ROWS: BatchRow[] = [
  {
    label: 'LBL01261',
    name: '상/하층 1batch 고형분량',
    unit: 'BATCH_UNIT',
    left: null,
    right: [
      { key: 'AN_1BATCH_TOP', editable: true },
      { key: 'AN_1BATCH_DOWN', editable: true },
    ],
  },
  {
    label: 'LBL01262',
    name: 'Total 1batch 고형분량',
    unit: 'BATCH_TOT_UNIT',
    left: [{ key: 'CA_1BATCH_TOT', span: 2, editable: true }],
    right: [{ key: 'AN_1BATCH_TOT', span: 2 }],
  },
  {
    label: 'LBL01263',
    name: '상+하층 Loading량',
    unit: 'COAT_LOADING_UNIT',
    left: [{ key: 'CA_COAT_LOADING', span: 2 }],
    right: [{ key: 'AN_COAT_LOADING', span: 2 }],
  },
  {
    label: 'LBL01264',
    name: 'Lane당 코팅폭',
    unit: 'COAT_WD_UNIT',
    left: [{ key: 'CA_COAT_WD', span: 2 }],
    right: [{ key: 'AN_COAT_WD', span: 2 }],
  },
  {
    label: 'LBL01265',
    name: 'Lane수',
    unit: 'COAT_LANE_UNIT',
    left: [{ key: 'CA_COAT_LANE_CNT', span: 2 }],
    right: [{ key: 'AN_COAT_LANE_CNT', span: 2 }],
  },
  {
    label: 'LBL01266',
    name: '1pitch 길이',
    unit: 'FN_WD_UNIT',
    left: [{ key: 'FN_CA_WD', span: 2 }],
    right: [{ key: 'FN_AN_WD', span: 2 }],
  },
  {
    label: 'LBL01267',
    name: '전극 낱장수/cell',
    unit: 'STACK_NO_UNIT',
    left: [{ key: 'STACK_NO', span: 2 }],
    right: [{ key: 'STACK_NO_AN', span: 2 }],
  },
  {
    label: 'LBL01268',
    name: 'Foil 폭',
    unit: 'FOIL_W_UNIT',
    left: [{ key: 'CA_FOIL_W', span: 2 }],
    right: [{ key: 'AN_FOIL_W', span: 2 }],
  },
  {
    label: 'LBL01269',
    name: 'cell수/pancake m',
    unit: 'CELL_PANCAKE_UNIT',
    left: [{ key: 'CELL_PANCAKE_CA', span: 2 }],
    right: [{ key: 'CELL_PANCAKE_AN', span: 2 }],
  },
  {
    label: 'LBL01270',
    name: 'cell수/batch',
    unit: 'CELL_BATCH_UNIT',
    left: [{ key: 'CELL_BATCH_CA', span: 2 }],
    right: [{ key: 'CELL_BATCH_AN', span: 2 }],
  },
  {
    label: 'LBL01271',
    name: 'pancake m /cell',
    unit: 'PANCAKE_CELL_UNIT',
    left: [{ key: 'PANCAKE_CELL_CA', span: 2 }],
    right: [{ key: 'PANCAKE_CELL_AN', span: 2 }],
  },
  {
    label: 'LBL01272',
    name: '표준폭 점보롤 m/batch',
    unit: 'STAND_WD_UNIT',
    left: [{ key: 'STAND_WD_CA', span: 2 }],
    right: [{ key: 'STAND_WD_AN', span: 2 }],
  },
  {
    label: 'LBL01273',
    name: '광폭 점보롤 m/batch',
    unit: 'WIDE_WD_UNIT',
    left: [{ key: 'WIDE_WD_CA', span: 2 }],
    right: [{ key: 'WIDE_WD_AN', span: 2 }],
  },
];

/** 8칸 격자 — 표 4개가 같은 열 폭을 쓴다 (최종안 V~AC) */
const GRID_COLUMNS = 8;
const GridColGroup = () => (
  <colgroup>
    {Array.from({ length: GRID_COLUMNS }, (_, index) => (
      <col key={index} />
    ))}
  </colgroup>
);

/** 입력값 → 숫자 문자열 (숫자·소수점 1개만 남긴다 — SP 가 TO_NUMBER 실패를 NULL 로 저장하므로 문자 차단) */
const toNumericInput = (text: string): string => {
  const cleaned = text.replace(/[^\d.]/g, '');
  const dot = cleaned.indexOf('.');
  return dot < 0 ? cleaned : cleaned.slice(0, dot + 1) + cleaned.slice(dot + 1).replace(/\./g, '');
};

/** 숫자로 읽히는 입력값만 number (빈 값·'.' 은 null) */
const toNumberOrNull = (text: string): number | null => {
  const trimmed = text.trim();
  if (trimmed === '' || trimmed === '.') return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
};

interface MgmtNoHeaderProps {
  /** 좌측에서 선택한 관리 No. (Spec. 미조회 상태에서도 보여준다) */
  mgmtNo: string;
  /** 좌측 그리드 행 순서상 이전/다음 관리 No. — 빈 문자열이면 그 방향 버튼 비활성 */
  prevMgmtNo: string;
  nextMgmtNo: string;
  /** 관리 No. 이동 ('<' / '>') — prevMgmtNo / nextMgmtNo 를 그대로 돌려준다 */
  onMoveMgmtNo: (dpjtMgmtNo: string) => void;
  /** Spec. 조회 결과 유무 — 없으면 버튼 disabled */
  hasSpec: boolean;
  /** 저장 버튼 표시 (선택 + SAVE 버튼 권한 + 미확인) */
  showSave: boolean;
  /** 저장 가능 (showSave + 빌드 권한 ADMIN/WRITE). false = 버튼 disabled */
  canSave: boolean;
  onSave: () => void;
  /** 확인 버튼 표시 (선택 + 버튼 권한) */
  showConfirm: boolean;
  /** 확인 가능 (showConfirm + 빌드 권한 ADMIN/WRITE). false = 버튼 disabled */
  canConfirm: boolean;
  onConfirm: () => void;
  /** 취소 버튼 표시 (선택 + CANCEL 버튼 권한) */
  showCancel: boolean;
  /** 취소 가능 (showCancel + 빌드 권한 ADMIN/WRITE). false = 버튼 disabled */
  canCancel: boolean;
  onCancel: () => void;
}

/** 우측 상단 고정 헤더 — "* 관리 No." → '<' → 값 → '>' + [취소] / [저장][확인]. 아래 구분선(.header) */
export const MgmtNoHeader = ({
  mgmtNo,
  prevMgmtNo,
  nextMgmtNo,
  onMoveMgmtNo,
  hasSpec,
  showSave,
  canSave,
  onSave,
  showConfirm,
  canConfirm,
  onConfirm,
  showCancel,
  canCancel,
  onCancel,
}: MgmtNoHeaderProps) => {
  const { t } = useTranslation();
  const prevNo = prevMgmtNo.trim();
  const nextNo = nextMgmtNo.trim();

  return (
    <div className={styles.header}>
      <div className={styles.mgmtNo}>
        <span className={styles.mgmtNoLabel}>{`* ${t(LBL.MGMT_NO, '_관리 No.')}`}</span>
        <button
          type='button'
          className={styles.moveButton}
          disabled={!prevNo}
          onClick={() => onMoveMgmtNo(prevNo)}
          aria-label='prev'
        >
          {'<'}
        </button>
        <span className={styles.mgmtNoValue}>{mgmtNo}</span>
        <button
          type='button'
          className={styles.moveButton}
          disabled={!nextNo}
          onClick={() => onMoveMgmtNo(nextNo)}
          aria-label='next'
        >
          {'>'}
        </button>
      </div>
      {/* 커스텀 버튼 — 선택+버튼권한이면 노출, 빌드 권한 READ 면 disabled (lib/sampleAuth, 2026-09-10).
          미확인 = [저장][확인] (저장이 확인 왼쪽 — 2026-10-07), 확인됨 = [취소] */}
      <div className={styles.actions}>
        {showCancel && (
          <Button
            size='small'
            appearance='outlined'
            priority='normal'
            onClick={onCancel}
            disabled={!hasSpec || !canCancel}
          >
            {t(LBL.CANCEL, '_취소')}
          </Button>
        )}
        {showSave && (
          <Button
            size='small'
            appearance='outlined'
            priority='normal'
            onClick={onSave}
            disabled={!hasSpec || !canSave}
          >
            {t(LBL.SAVE, '_저장')}
          </Button>
        )}
        {showConfirm && (
          <Button
            size='small'
            appearance='contained'
            onClick={onConfirm}
            disabled={!hasSpec || !canConfirm}
          >
            {t(LBL.CONFIRM, '_확인')}
          </Button>
        )}
      </div>
    </div>
  );
};

interface Props {
  spec?: SpecRow;
  draft: SpecDraft;
  onDraftChange: (draft: SpecDraft) => void;
  /** 편집 가능 (저장 권한). false = 1batch 고형분량 입력 잠금 */
  canEdit: boolean;
  confirmed?: boolean;
}

export const SpecConfirmPanel = ({ spec, draft, onDraftChange, canEdit, confirmed }: Props) => {
  const { t } = useTranslation();

  // 음극 Total(O = M + N) — 입력 중인 상층·하층으로 다시 더한다. 둘 중 하나라도 숫자가 아니면 조회값
  const anTop = toNumberOrNull(draft.AN_1BATCH_TOP);
  const anDown = toNumberOrNull(draft.AN_1BATCH_DOWN);
  const anTotal =
    anTop !== null && anDown !== null
      ? String(Number((anTop + anDown).toFixed(10)))
      : toText(spec?.AN_1BATCH_TOT);

  const value = (key: keyof SpecRow & string): string =>
    key === 'AN_1BATCH_TOT' ? anTotal : toText(spec?.[key]);

  // 편집 중인 칸 — 포커스 중엔 원문(커서 위치 유지), 밖에선 천단위 콤마 표시. 초안엔 항상 콤마 없는 원문만 둔다
  const [editingKey, setEditingKey] = useState<keyof SpecDraft | null>(null);

  /** numeric = 천단위 콤마 표시 (배치 수 환산자 블록) */
  const renderCells = (cells: SpecCell[], numeric = false) =>
    cells.map(cell => {
      if (!cell.editable) {
        return (
          <td key={cell.key} colSpan={cell.span ?? 1} className={styles.value}>
            {numeric ? formatThousands(value(cell.key)) : value(cell.key)}
          </td>
        );
      }
      const draftKey = cell.key as keyof SpecDraft;
      const raw = draft[draftKey] ?? '';
      return (
        <td
          key={cell.key}
          colSpan={cell.span ?? 1}
          className={`${styles.value} ${styles.editValue}`}
        >
          <input
            className={styles.editInput}
            value={editingKey === draftKey ? raw : formatThousands(raw)}
            disabled={!spec || !canEdit}
            onFocus={() => setEditingKey(draftKey)}
            onBlur={() => setEditingKey(null)}
            onChange={event =>
              onDraftChange({ ...draft, [draftKey]: toNumericInput(event.target.value) })
            }
          />
        </td>
      );
    });

  const alertMsg = useCallback(
    (msgId: string, fallback: string) => {
      void setAlert({ type: 'alert', content: t(msgId, fallback) });
    },
    [setAlert, t]
  );

  useEffect(() => {
    if (confirmed) {
      if (
        (value('VER_ID_CDN') === null || value('VER_ID_CDN') === '') &&
        (value('CNF_VER_ID_CDN') === null || value('CNF_VER_ID_CDN') === '')
      ) {
        return;
      }
      if (value('VER_ID_CDN') !== value('CNF_VER_ID_CDN')) {
        alertMsg(MSG.NOT_SPEC, '_Spec 최신 버전과 현재 확인 버전이 같지 않습니다.');
        return;
      }
    } else {
      if (value('VER_ID_CDN') === null || value('VER_ID_CDN') === '') {
        return;
      }
      if (value('CNF_VER_ID_CDN') === null || value('CNF_VER_ID_CDN') === '') {
        return;
      }
      if (value('VER_ID_CDN') !== value('CNF_VER_ID_CDN')) {
        alertMsg(MSG.NOT_SPEC, '_Spec 최신 버전과 현재 확인 버전이 같지 않습니다.');
        return;
      }
    }
  }, [value('VER_ID_CDN'), value('CNF_VER_ID_CDN')]);

  return (
    <div className={styles.panel}>
      {/* 기본 정보 — 최종안 R6~R7 (생산코드·셀 코드 한 줄, c-PS 행 삭제) */}
      <table className={styles.specTable}>
        <GridColGroup />
        <tbody>
          <tr>
            <th className={styles.label} colSpan={2}>
              {t(LBL.PRO_CODE, '_생산 코드')}
            </th>
            <td className={styles.value} colSpan={2}>
              {value('ITEM_ID')}
            </td>
            <th className={styles.label} colSpan={2}>
              {t(LBL.CELL_CODE, '_셀 코드')}
            </th>
            <td className={styles.value} colSpan={2}>
              {value('CELL_ID')}
            </td>
          </tr>
          <tr>
            <th className={styles.label} colSpan={2}>
              {t(LBL.C_DN, '_-DN Design Case No.')}
            </th>
            <td className={styles.value} colSpan={2}>
              {value('CASE_NO')}
            </td>
            <td className={styles.value}>{value('VER_ID_CDN')}</td>
            <th className={styles.label} colSpan={2}>
              {t(LBL.CONFIRM_VERSION, '_확인버전')}
            </th>
            <td className={styles.value}>{value('CNF_VER_ID_CDN')}</td>
          </tr>
        </tbody>
      </table>

      {/* 전극 — 최종안 R9~R20 */}
      <table className={styles.specTable}>
        <GridColGroup />
        <tbody>
          <tr>
            <th className={styles.sectionLabel} colSpan={2}>
              {t(LBL.ELECTRODE, '_전극')}
            </th>
            <th className={styles.groupHead} colSpan={3}>
              {t(LBL.ANODE, '_양극')}
            </th>
            <th className={styles.groupHead} colSpan={3}>
              {t(LBL.SILV_SCR, '_음극')}
            </th>
          </tr>
          {ELECTRODE_ROWS.map(row => (
            <tr key={`${t(row.label, '_' + row.name)}`}>
              <th className={styles.label} colSpan={2}>
                {t(row.label, '_' + row.name)}
              </th>
              {renderCells(row.left)}
              {renderCells(row.right)}
            </tr>
          ))}
        </tbody>
      </table>
      {/* 조립 — 최종안 R22~R23 (활성화 블록 삭제) */}
      <table className={styles.specTable}>
        <GridColGroup />
        <tbody>
          <tr>
            <th className={styles.label} colSpan={2}>
              {t(LBL.STACT_MET, '_Stack 공법')}
            </th>
            <td className={styles.value} colSpan={2}>
              {value('ASSEMBLY_TYPE')}
            </td>
            <th className={styles.label} colSpan={2}>
              {t(LBL.CELL_TYPE, '_셀 타입')}
            </th>
            <td className={styles.value} colSpan={2}>
              {value('CELL_TYPE')}
            </td>
          </tr>
          <tr>
            {CELL_SIZE_PAIRS.map(([label, name, key]) => [
              <th key={`${t(label, '_' + name)}`} className={styles.label}>
                {t(label, '_' + name)}
              </th>,
              <td key={key} className={styles.value}>
                {value(key)}
              </td>,
            ])}
          </tr>
        </tbody>
      </table>
      <table className={styles.specTable}>
        <GridColGroup />
        <tbody>
          <tr>
            <th className={styles.label2} colSpan={8}>
              {t(LBL.MOD_PAC, '_모듈/팩 환산자')}
            </th>
          </tr>
          <tr>
            <th className={styles.label} colSpan={2}>
              Cell/Module
            </th>
            <td className={`${styles.value} ${styles.editValue}`} colSpan={2}>
              <input
                className={styles.editInput}
                value={formatThousands(draft['CELL_MOD_VAL'])}
                disabled={!spec || !canEdit || spec?.CELL_MOD_FLAG !== 'Y'}
                onChange={event =>
                  onDraftChange({ ...draft, ['CELL_MOD_VAL']: toNumericInput(event.target.value) })
                }
              />
            </td>
            <th className={styles.label} colSpan={2}>
              Module/Pack
            </th>
            <td className={`${styles.value} ${styles.editValue}`} colSpan={2}>
              <input
                className={styles.editInput}
                value={formatThousands(draft['MOD_PAK_VAL'])}
                disabled={!spec || !canEdit || spec?.MOD_PAK_FLAG !== 'Y'}
                onChange={event =>
                  onDraftChange({ ...draft, ['MOD_PAK_VAL']: toNumericInput(event.target.value) })
                }
              />
            </td>
          </tr>
        </tbody>
      </table>

      {/* 배치 수 환산자 — 최종안 R25~R38 (신규) */}
      <table className={styles.specTable}>
        <GridColGroup />
        <tbody>
          <tr>
            <th className={styles.sectionLabel} colSpan={2}>
              {t(LBL.BATCH_CNT, '_배치 수 환산자')}
            </th>
            <th className={styles.groupHead} colSpan={2}>
              {t(LBL.UNIT, '_단위')}
            </th>
            <th className={styles.groupHead} colSpan={2}>
              {t(LBL.ANODE, '_양극')}
            </th>
            <th className={styles.groupHead} colSpan={2}>
              {t(LBL.SILV_SCR, '_음극')}
            </th>
          </tr>
          {BATCH_ROWS.map(row => (
            <tr key={`${t(row.label, '_' + row.name)}`}>
              <th className={styles.label} colSpan={2}>
                {t(row.label, '_' + row.name)}
              </th>
              <td className={styles.value} colSpan={2}>
                {value(row.unit)}
              </td>
              {row.left ? (
                renderCells(row.left, true)
              ) : (
                <td className={styles.value} colSpan={2}>
                  -
                </td>
              )}
              {renderCells(row.right, true)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
