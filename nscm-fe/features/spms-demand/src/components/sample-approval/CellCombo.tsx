import type { ChangeEvent } from 'react';

import { toText } from '../../lib/call-proc';

import styles from './CellCombo.module.scss';

// ⭐ SDM 샘플 품의 공용 — 고정 레이아웃 표 셀 안의 콤보 (현재 사용처 = SDM3010 [3.] Sales Site/출하처).
//   SampleDemandForm(SDM2050/2060 [3.] 개발단계) 내부 CellCombo 와 같은 코드·같은 모양의 사본 — 기존 파일 무수정 방침(2026-10-26)으로
//   SampleDemandForm 은 아직 자기 사본을 쓴다. 그쪽을 이 컴포넌트로 바꾸면 두 화면이 한 원천을 쓰게 된다.
//   생김새 = 설계서 'DV ▼' = 공용 그리드 콤보 셀(값 + 우측 회색 ▼ 글리프, 테두리 없음) — MUI 드롭다운이 아니라
//   네이티브 <select> 를 셀에 꽉 채우고 ▼ 는 foundation _grid.scss 의 wj-glyph-down 과 같은 CSS 삼각형으로 그린다 (2026-09-22 사용자 지적).
//   위치(inset)는 부모 셀이 className 으로 준다 — 셀은 **항상** position:relative 여야 한다 (absolute 콤보가 화면을 덮는 사고 방지).

/** 콤보 응답(CODE/NAME) → <option> 값. NAME 이 비면 CODE 를 그대로 보여준다 (SampleBuildHeader 와 동일) */
export const toComboOptions = (rows: { CODE?: unknown; NAME?: unknown }[] | undefined) =>
  (rows ?? [])
    .map(row => ({ value: toText(row.CODE), label: toText(row.NAME) || toText(row.CODE) }))
    .filter(option => option.value !== '');

interface Props {
  value: string;
  options: { value: string; label: string }[];
  editing: boolean;
  onChange: (value: string) => void;
  /** 부모 셀 안 위치 (inset) */
  className?: string;
}

/** 그리드 콤보 셀 모양의 select — 셀 꽉 채움, 편집 때만 ▼ 표시. 저장된 코드가 옵션에 없으면 그 코드를 임시 옵션으로 보여준다 */
export const CellCombo = ({ value, options, editing, onChange, className }: Props) => {
  const hasValue = value !== '' && options.some(option => option.value === value);
  return (
    <span className={`${styles.comboBox} ${editing ? styles.comboEditing : ''} ${className ?? ''}`}>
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
