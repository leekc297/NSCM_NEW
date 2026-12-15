import { type ChangeEvent, useMemo } from 'react';

import { CustomDropdown } from '@shared/components';
import { useTabComboQueries } from '@shared/hooks';
import { InputField } from '@shared/lges';
import { Button } from '@shared/lges';

import { toText } from '../../lib/call-proc';

import styles from './SampleBuildHeader.module.scss';

// SPMS 공통 — 샘플 빌드 헤더 (D-PJT 코드 / 빌드 차수 / 셀 타입 · 공법 / 특이사항) 4행 표.
//   원천 = PKG_SDM2010.P_SDM2010_GET_PJT_SAMPLE_BUILD 단건 커서 (SDM2010/SDM2020/SDM2030 공유).
//   기본은 조회 전용. `insertMode` 를 켜면 **빌드 차수·특이사항만** 편집 위젯으로 바뀐다
//   (SDM2010 생산요청의 [신규] 등록 모드 — 2026-09-08 SampleBuildPanel 에서 승격).
//   D-PJT 코드 / 셀 타입 / 공법은 선택 프로젝트 값이라 어느 모드에서든 조회 전용이다.
//   셀 타입·공법은 이름(…_NAME) 우선, 없으면 코드. 값이 없으면 빈 칸.
//   LBL 채번 = SDM2010_META_20260827/sql/03_META §[1] (LBL00873~01027) + SDM2020 LBL01035(셀 타입).

/** 헤더가 읽는 빌드 커서 필드 — 화면별 BuildRow 가 이 부분집합을 만족하면 그대로 넘긴다 */
export interface SampleBuildHeaderRow {
  DPJT_CODE?: string | number | null;
  DPJT_BUILD_TYPE?: string | number | null;
  DPJT_BUILD_SEQ?: string | number | null;
  DPJT_BIND_SEQ?: string | number | null;
  CELL_TYPE?: string | number | null;
  CELL_TYPE_NAME?: string | number | null;
  STACK_METHOD?: string | number | null;
  STACK_METHOD_NAME?: string | number | null;
  NOTE?: string | number | null;
  DPJT_NAME?: string | number | null;
}

/** 신규 빌드 등록 편집 상태 (설계서 SDM2010 GRID LEFT Insert View) */
export interface SampleBuildFormState {
  buildType: string; // 빌드 차수 구분 (A/B/…)
  buildSeq: string; // 빌드 차수 Sequence
  bindType: string; // 묶음 차수 구분 (화면 미노출 — 'N' 고정)
  bindSeq: string; // 묶음 차수 Sequence
  note: string; // 특이사항
}

// ⭐ 빌드 차수 드롭다운 원천 = admin 콤보(SCM_ADM_CMBO_SQL_M, MDU_DIVS_CD='SPMS') — 2026-09-08 사용자 확정.
//   예전엔 A~Z / 1~9 를 클라이언트에서 생성했는데, 실제 선택지는 DB 가 관리한다.
//   구분(DPJT_BUILD_TYPE) = 'DpjtBuildType' / 차수·묶음차수 Sequence = 'SpmsSeqList'
//   (SDM2030 화면설계서 [UI컬럼 및 Measure정의] 의 cellCboDataTp 와 같은 콤보 ID).
const COMBO_ID = {
  BUILD_TYPE: 'DpjtBuildType',
  SEQ: 'SpmsSeqListNo',
  SEQ2: 'SpmsSeqListNo',
} as const;
//const COMBO_ID = { BUILD_TYPE: 'DpjtBuildType', SEQ: 'SpmsSeqList' } as const;
const ZERO_SEQ = '0';
/** 콤보 응답(CODE/NAME) → CustomDropdown 옵션. NAME 이 비면 CODE 를 그대로 보여준다 */
const toOptions = (rows: { CODE?: unknown; NAME?: unknown }[] | undefined) =>
  (rows ?? [])
    .map(row => ({ value: toText(row.CODE), label: toText(row.NAME) || toText(row.CODE) }))
    .filter(option => option.value !== '');

interface SampleBuildHeaderProps {
  build?: SampleBuildHeaderRow;
  className?: string;
  /** 신규 등록 모드 — 빌드 차수·특이사항이 편집 위젯이 된다 (미지정 = 조회 전용) */
  insertMode?: boolean;
  /** insertMode 일 때의 편집 값 */
  form?: SampleBuildFormState;
  onFormChange?: (patch: Partial<SampleBuildFormState>) => void;
  /** 조회 모드에서 특이사항만 편집 — 지정 시 특이사항 셀이 입력칸이 된다 (SDM2010 기존 빌드 특이사항 수정) */
  noteEdit?: { value: string; onChange: (value: string) => void };
  onOpenPicUserPopup?: () => void;
  picUserName?: string;
  picTitle?: string;
  authReadOnly: boolean;
  numRows?: number;
}

export const SampleBuildHeader = ({
  build,
  className,
  insertMode = false,
  form,
  onFormChange,
  noteEdit,
  picUserName,
  onOpenPicUserPopup,
  authReadOnly,
  numRows,
  picTitle,
}: SampleBuildHeaderProps) => {
  const { t } = useTranslation();

  const editing = insertMode && !!form && !!onFormChange;

  // ⭐ 편집 모드에서만 콤보를 조회한다 — 조회 전용으로 쓰는 화면(SDM2020/SDM2030)은 요청 자체가 안 나간다.
  //   기본값을 넣지 않는다: 빌드 차수는 사용자가 직접 고르는 값이라 빈 칸에서 시작한다
  //   (프로젝트 노드에서 바로 신규로 들어오는 경로 — 2026-09-08 사용자 확정).
  const [buildTypeRows, seqRows, seqRows2] = useTabComboQueries({
    filters: [
      { comboId: COMBO_ID.BUILD_TYPE },
      { comboId: COMBO_ID.SEQ },
      { comboId: COMBO_ID.SEQ2 },
    ],
    enabled: editing,
  });
  const buildTypeOptions = useMemo(() => toOptions(buildTypeRows), [buildTypeRows]);
  const seqOptions = useMemo(() => toOptions(seqRows), [seqRows]);
  const seqOptions2 = useMemo(() => toOptions(seqRows2), [seqRows2]);
  // 묶음 차수 목록엔 0 을 빼되, 빌드 차수 0 으로 잠긴 동안은 그 0 을 표시하려고 남긴다
  const bindLocked = form?.buildSeq === ZERO_SEQ;
  const bindSeqOptions = useMemo(
    () => (bindLocked ? seqOptions2 : seqOptions2.filter(option => option.value !== ZERO_SEQ)),
    [seqOptions, bindLocked]
  );

  const buildSeqCells = build
    ? [build.DPJT_BUILD_TYPE, build.DPJT_BUILD_SEQ, '-', build.DPJT_BIND_SEQ]
    : ['', '', '', ''];
  const selectBtn = !authReadOnly && !editing && build !== undefined && build?.DPJT_CODE !== '';
  return (
    <div className={[styles.fieldTable, className].filter(Boolean).join(' ')}>
      <div className={styles.row}>
        <div className={styles.label}>{t('LBL01160', '_PJT 명')}</div>
        <div className={styles.value}>{toText(build?.DPJT_NAME)}</div>
      </div>
      <div className={styles.row}>
        <div className={styles.label}>{t('LBL00873', '_D-PJT 코드')}</div>
        <div className={styles.value}>{toText(build?.DPJT_CODE)}</div>
      </div>
      <div className={styles.row}>
        <div className={styles.label}>{t('LBL01026', '_빌드 차수')}</div>
        {editing ? (
          // 편집 모드 — 4칸을 하나로 합쳐 드롭다운 3개 + 구분자를 넣는다
          <div className={styles.value}>
            <div className={styles.seqEditors}>
              <CustomDropdown
                className={styles.seqEditor}
                value={form.buildType}
                options={buildTypeOptions}
                onChange={(_, value) => onFormChange({ buildType: value })}
              />
              {/* 빌드 차수 Seq 0 = 묶음 차수도 0 고정 (자동 입력 + 잠금). 0 에서 벗어나면 묶음 차수 0 을
                  비운다 — 묶음 목록엔 0 이 없어 빈 칸으로 보이는데 값만 0 으로 저장되지 않게 */}
              <CustomDropdown
                className={styles.seqEditor}
                value={form.buildSeq}
                options={seqOptions}
                onChange={(_, value) =>
                  onFormChange(
                    value === ZERO_SEQ
                      ? { buildSeq: value, bindSeq: ZERO_SEQ }
                      : form.bindSeq === ZERO_SEQ
                        ? { buildSeq: value, bindSeq: '' }
                        : { buildSeq: value }
                  )
                }
              />
              <span className={styles.separator}>-</span>
              {/* 묶음 차수 구분(bindType)은 화면에 노출하지 않고 'N' 고정 */}
              <input type='hidden' value={form.bindType || 'N'} readOnly />
              <CustomDropdown
                className={styles.seqEditor}
                value={form.bindSeq}
                options={bindSeqOptions}
                disabled={bindLocked}
                onChange={(_, value) => onFormChange({ bindSeq: value })}
              />
            </div>
          </div>
        ) : (
          buildSeqCells.map((v, i) => (
            <div key={i} className={styles.value}>
              {toText(v)}
            </div>
          ))
        )}
      </div>
      <div className={styles.row}>
        <div className={styles.label}>{t('LBL01035', '_셀 타입')}</div>
        <div className={styles.value}>
          {toText(build?.CELL_TYPE_NAME) || toText(build?.CELL_TYPE)}
        </div>
        <div className={styles.label}>{t('LBL01025', '_공법')}</div>
        <div className={styles.value}>
          {toText(build?.STACK_METHOD_NAME) || toText(build?.STACK_METHOD)}
        </div>
      </div>
      <div className={styles.row}>
        <div className={styles.label}>{t('LBL01027', '_특이사항')}</div>
        {/* 신규 모드 = InputField 가 셀 폭을 꽉 채운다 — .value 는 조회 텍스트 기준으로 가운데 정렬이라 그대로 두면
            textarea 가 제 본래 폭(약 200px)으로 가운데 떠 버린다 (2026-09-08).
            기존 빌드 수정(noteEdit) = SDM2050 결재의뢰 내용칸과 같은 모양 — 편집색(#fff8cd) 셀을 테두리 없는
            textarea 가 꽉 채운다 (조회 칸과 같은 높이라 모드 전환 시 표가 출렁이지 않는다) */}
        <div
          className={[
            styles.value,
            editing ? styles.editorCell : noteEdit ? styles.noteEditCell : styles.noteCell,
          ].join(' ')}
        >
          {editing ? (
            // rows 고정 — MUI multiline 은 rows 가 없으면 내용만큼 자라난다. 고정하면 넘칠 때 textarea 자체 스크롤
            <InputField
              allowHangul
              type='textarea'
              size='small'
              fullWidth
              rows={3}
              value={form.note}
              onChange={(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                onFormChange({ note: event.target.value })
              }
            />
          ) : noteEdit ? (
            <textarea
              className={styles.noteInput}
              value={noteEdit.value}
              onChange={(event: ChangeEvent<HTMLTextAreaElement>) =>
                noteEdit.onChange(event.target.value)
              }
            />
          ) : (
            <span>{toText(build?.NOTE)}</span>
          )}
        </div>
      </div>
      <div className={styles.row}>
        <div className={numRows === 1 ? '' : styles.subRow}>
          <span className={styles.subLabel}>{picTitle}</span>
          <span className={styles.subLabel}>{t('LBL01201', '_관리자')}</span>
        </div>
        <div className={numRows === 1 ? styles.users : styles.users2}>
          {!editing && (
            <textarea className={styles.noteInput} readOnly rows={numRows} value={picUserName} />
          )}
        </div>
        <div className={styles.btn}>
          {selectBtn && (
            <Button
              size='small'
              appearance='outlined'
              priority='normal'
              onClick={onOpenPicUserPopup}
            >
              {t('LBL01202', '_선택')}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
