import { type ChangeEvent, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useTabComboQueries } from '@shared/hooks';

import { toText } from '../../lib/call-proc';
import { toDisplayDate } from '../../lib/date';

import { DEMAND_DEV_SP_COMBO_ID, APPROVAL_LBL as LBL } from './sampleApproval.constants';
import { buildNoDisp } from './sampleApproval.payload';
import type { DemandInfoDraft, DemandInfoRow } from './sampleApproval.types';
import styles from './SampleDemandForm.module.scss';

// ⭐ SDM 샘플 품의 공용 [3. 샘플 요청정보] (SDM2050 / SDM2060 — 두 설계서 같은 표) —
//   설계서 [품의대상 GRID] 시트 R22~R23 고정 레이아웃 표 2행 (2026-09-22 설계서대로 그리드 → 고정표).
//   1행: 프로젝트 명 / Nickname / SOP 생산지 / SOP 일정 (조회 전용 — approval mid 커서 단건)
//   2행: 당사 개발단계 = [빌드 차수 'B2-1'][콤보] / 고객 개발단계 = [콤보] / 기타사항 = 서술형(textarea, 3칸 병합)
//   - 개발단계 콤보 원천 = admin 콤보 'CustDevSp'(설계서 [UI컬럼] Cell Combo Data Type — sdm2050/sql/05) 를 useTabComboQueries 로 1회 조회.
//     그리드 셀 콤보와 같은 SCM_ADM_CMBO_SQL_M 파이프라인이라 화면이 콤보 SQL 을 따로 갖지 않는다.
//   - 편집값(DemandInfoDraft)은 페이지 상태 — [결재의뢰 작성] SP IN(P_DEV_SP_CD / P_CUST_DEV_SP_CD / P_ETC_MATR).
//     서버 커서 도착·[취소] 때 페이지가 toDemandInfoDraft(info) 로 되돌린다.
//   - 편집 = 권한(canEdit) × 단건 존재. 조회 전용이면 콤보·textarea 를 disabled 로 잠근다 (편집색 #fff8cd 는 편집 때만).
//   - 콤보 생김새 = 설계서 'DV ▼' = 공용 그리드 콤보 셀(값 + 우측 회색 ▼ 글리프, 테두리 없음) — MUI 드롭다운이 아니라
//     네이티브 <select> 를 셀에 꽉 채우고 ▼ 는 foundation _grid.scss 의 wj-glyph-down 과 같은 CSS 삼각형으로 그린다 (2026-09-22 사용자 지적).

/** 콤보 응답(CODE/NAME) → <option> 값. NAME 이 비면 CODE 를 그대로 보여준다 (SampleBuildHeader 와 동일) */
const toOptions = (rows: { CODE?: unknown; NAME?: unknown }[] | undefined) =>
  (rows ?? [])
    .map(row => ({ value: toText(row.CODE), label: toText(row.NAME) || toText(row.CODE) }))
    .filter(option => option.value !== '');

interface ComboProps {
  value: string;
  options: { value: string; label: string }[];
  editing: boolean;
  onChange: (value: string) => void;
}

/** 그리드 콤보 셀 모양의 select — 셀 꽉 채움, 편집 때만 ▼ 표시. 저장된 코드가 옵션에 없으면 그 코드를 임시 옵션으로 보여준다 */
const CellCombo = ({ value, options, editing, onChange }: ComboProps) => {
  const hasValue = value !== '' && options.some(option => option.value === value);
  return (
    <span className={`${styles.comboBox} ${editing ? styles.comboEditing : ''}`}>
      <select
        className={styles.combo}
        value={value}
        disabled={!editing}
        onChange={(event: ChangeEvent<HTMLSelectElement>) => onChange(event.target.value)}
      >
        <option value='' />
        {!hasValue && value !== '' && <option value={value}>{value}</option>}
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  );
};

interface Props {
  info?: DemandInfoRow;
  draft: DemandInfoDraft;
  onDraftChange: (patch: Partial<DemandInfoDraft>) => void;
  /** 편집 권한 — 없으면 개발단계·기타사항 잠금 */
  canEdit: boolean;
}

export const SampleDemandForm = ({ info, draft, onDraftChange, canEdit }: Props) => {
  const editing = !!info && canEdit;
  const { t } = useTranslation();
  // 콤보는 단건이 있을 때만 조회 (품의 미선택 상태에서는 요청 자체가 안 나간다)
  const [devSpRows] = useTabComboQueries({
    filters: [{ comboId: DEMAND_DEV_SP_COMBO_ID }],
    enabled: !!info,
  });
  const devSpOptions = useMemo(() => toOptions(devSpRows), [devSpRows]);

  // ⚠ 입력칸이 있는 셀은 **항상** position:relative(.inputCell) — 편집 여부는 배경색(.editable)만 바꾼다
  //   (ReqApprovalForm 과 같은 이유 — absolute 입력칸이 화면 전체를 덮는 사고 방지)
  const inputCell = `${styles.value} ${styles.inputCell} ${editing ? styles.editable : ''}`;

  return (
    <table className={styles.table}>
      <tbody>
        <tr>
          <th className={styles.label}>{t(LBL.PROJECT_NAME, '_프로젝트 명')}</th>
          <td className={styles.value}>{toText(info?.DPJT_NAME)}</td>
          <th className={styles.label}>{t(LBL.NICK_NAME, '_Nickname')}</th>
          <td className={styles.value}>{toText(info?.NICK_NAME)}</td>
          <th className={styles.label}>{t(LBL.SOP_PLANT, '_SOP 생산지')}</th>
          <td className={styles.value}>
            {toText(info?.SOP_PLANT_NAME) || toText(info?.SOP_PLANT_ID)}
          </td>
          <th className={styles.label}>{t(LBL.SOP_DATE, '_SOP 일정')}</th>
          <td className={styles.value}>{toDisplayDate(info?.SOP_DATE)}</td>
        </tr>
        <tr>
          <th className={styles.label}>{t(LBL.DEV_SP, '_당사 개발단계')}</th>
          {/* 설계서: 빌드 차수(B2-1) 칸 + 콤보 칸 — 한 셀 안에서 좌/우로 나눈다 */}
          <td className={`${styles.value} ${styles.devSpCell}`}>
            <span className={styles.buildNo}>{buildNoDisp(info)}</span>
            <CellCombo
              value={draft.devSpCd}
              options={devSpOptions}
              editing={editing}
              onChange={value => onDraftChange({ devSpCd: value })}
            />
          </td>
          <th className={styles.label}>{t(LBL.CUST_DEV_SP, '_고객 개발단계')}</th>
          <td className={`${styles.value} ${styles.comboCell}`}>
            <CellCombo
              value={draft.custDevSpCd}
              options={devSpOptions}
              editing={editing}
              onChange={value => onDraftChange({ custDevSpCd: value })}
            />
          </td>
          <th className={styles.label}>{t(LBL.ETC_MATR, '_기타사항')}</th>
          <td className={`${inputCell} ${styles.etcCell}`} colSpan={3}>
            <textarea
              className={`${styles.editInput} ${styles.etcInput}`}
              rows={1}
              value={draft.etcMatr}
              disabled={!editing}
              onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
                onDraftChange({ etcMatr: event.target.value })
              }
            />
          </td>
        </tr>
      </tbody>
    </table>
  );
};
