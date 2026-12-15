import { type ChangeEvent, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import type { ApprovalFileRow } from '../../../components/sample-approval/sampleApproval.types';
import { toText } from '../../../lib/call-proc';
import {
  ATTACH_SLOTS,
  type AttachSlotKey,
  LBL,
  SAMPLE_TEST_FLAG_OPTIONS,
} from '../sample-ship-approval.constants';
import type { ShipDraft, ShipFiles, ShipInfoRow } from '../sample-ship-approval.types';

import styles from './ShipForm.module.scss';

// ⭐ SDM3010 [4. 출하 평가 결과] — 설계서 [품의대상 GRID] 시트 R30~R34 고정 레이아웃 표 3행.
//   1행: * 출하 평가 결과 / * 사전 테스트 계획서 / * Check List — 칸마다 [파일명 링크 + 클립] 위, [내용 입력] 아래
//   2행: * 샘플 검사 결과 여부 — Choice Chip PASS / FAIL (5칸 병합)
//   3행: 기타 (Issue 등) — 첨부 칸 (5칸 병합)
//   - 설계서 3.1.1 "내용입력과 별개로 각각 첨부파일 첨부기능(첨부파일 Icon 클릭)" / 3.2 "첨부파일명을 클릭하면 다운로드".
//   - 클립 = 숨은 <input type=file> — 고른 파일은 페이지 state(ShipFiles)로만 들고 있다가 [결재의뢰 작성] 때 base64(CLOB)로 보낸다.
//     새 파일이 있으면 그 이름(기울임, 링크 아님), 없으면 저장된 첨부명(ATCH_FILE_NM_0n) = 다운로드 링크.
//   - 파일명 옆 [×] = 첨부 삭제 (2026-11-02) — 새로 고른 파일이면 선택만 취소, 저장된 첨부면 페이지가 삭제 SP 호출.
//   - 편집 = 권한(canEdit) × 단건 존재. 조회 전용에서도 저장된 첨부 다운로드는 된다.

const SLOT = Object.fromEntries(ATTACH_SLOTS.map(slot => [slot.key, slot])) as Record<
  AttachSlotKey,
  (typeof ATTACH_SLOTS)[number]
>;

/** 필수 표시 (설계서 '* 출하 평가 결과') — 다국어 문구와 분리한 마크업 */
const RequiredMark = () => <span className={styles.requiredMark}>*</span>;

/** 클립 아이콘 (설계서 목업) — lges-icons 에 대응 아이콘이 없어 인라인 SVG */
const ClipIcon = () => (
  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
    <path
      d='M21 11.5l-8.6 8.6a5.5 5.5 0 01-7.8-7.8l8.6-8.6a3.7 3.7 0 015.2 5.2l-8.6 8.6a1.8 1.8 0 01-2.6-2.6l7.9-7.9'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
  </svg>
);

/** 첨부 삭제 아이콘 (×) — 클립과 같은 인라인 SVG */
const DeleteIcon = () => (
  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
    <path d='M6 6l12 12M18 6L6 18' stroke='currentColor' strokeWidth='2' strokeLinecap='round' />
  </svg>
);

interface Props {
  info?: ShipInfoRow;
  draft: ShipDraft;
  /** 새로 고른 첨부 (결재의뢰 작성 전) */
  files: ShipFiles;
  newFiles: ApprovalFileRow[];
  onDraftChange: (patch: Partial<ShipDraft>) => void;
  onPickFile: (key: AttachSlotKey, file: File[]) => void;
  /** 저장된 첨부 다운로드 */
  onDownload: (atchFileId: string, fileName: string) => void;
  /** 첨부 삭제 — 새로 고른 파일 취소 또는 저장된 첨부 삭제 (판단은 페이지) */
  onDeleteFile: (slotNo: string, id: string) => void;
  /** 편집 권한 — 없으면 내용·첨부·검사결과 잠금 */
  canEdit: boolean;
}

export const ShipEvalForm = ({
  info,
  draft,
  files,
  newFiles,
  onDraftChange,
  onPickFile,
  onDownload,
  onDeleteFile,
  canEdit,
}: Props) => {
  const editing = !!info && canEdit;
  const { t } = useTranslation();
  // 칸별 숨은 파일 입력 — 클립 클릭이 대신 연다
  const fileInputs = useRef<Partial<Record<AttachSlotKey, HTMLInputElement | null>>>({});

  const attachCell = (key: AttachSlotKey, colSpan?: number) => {
    const slot = SLOT[key];
    const savedId = toText(info?.[slot.fileIdCol]).trim();
    const savedName = toText(info?.[slot.fileNmCol]).trim();
    const picked: ApprovalFileRow[] = newFiles.filter(row => row.SLOT === slot.slotNo);
    //const picked: File[] | undefined = files[key];
    return (
      <td className={`${styles.value} ${styles.attachCell}`} colSpan={colSpan}>
        <input
          className={styles.textInput}
          value={draft[key]}
          disabled={!editing}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            const patch: Partial<ShipDraft> = {};
            patch[key] = event.target.value;
            onDraftChange(patch);
          }}
        />
        <div className={styles.fileList}>
          {picked?.map((file, index) => (
            <div key={file.ATCH_FILE_ID}>
              <span
                className={styles.fileNew}
                onClick={() => onDownload(file.ATCH_FILE_ID, file.ATCH_FILE_SAVE_NM)}
              >
                {file.ATCH_FILE_SAVE_NM}
              </span>
              <span className={styles.fileBtn}>
                <button
                  type='button'
                  className={styles.clip}
                  title={t(LBL.ATTACH_DELETE, '_파일삭제')}
                  disabled={!editing}
                  onClick={() => onDeleteFile(slot.slotNo, file.ATCH_FILE_ID)}
                >
                  <DeleteIcon />
                </button>
              </span>
            </div>
          ))}
        </div>
        <div className={styles.fileRow}>
          <button
            type='button'
            className={styles.clip}
            title={t(LBL.ATTACH_FILE, '_첨부파일')}
            disabled={!editing}
            onClick={() => fileInputs.current[key]?.click()}
          >
            <ClipIcon />
          </button>
          <input
            ref={el => {
              fileInputs.current[key] = el;
            }}
            type='file'
            multiple
            className={styles.hiddenFile}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              const addFile: File[] = event.target.files ? Array.from(event.target.files) : [];
              const cnt: number = addFile?.length ?? 0;
              event.target.value = ''; // 같은 파일을 다시 골라도 change 가 나게
              if (cnt > 0) onPickFile(key, addFile);
            }}
          />
        </div>
      </td>
    );
  };

  return (
    <table className={styles.table}>
      <tbody>
        <tr>
          <th className={`${styles.label} ${styles.wideLabel}`}>
            <RequiredMark />
            {t(LBL.SHIP_EVAL_RESULT, '_출하 평가 결과')}
          </th>
          {attachCell('shipEvalResult')}
          <th className={`${styles.label} ${styles.wideLabel}`}>
            <RequiredMark />
            {t(LBL.PRE_TEST_PLAN, '_사전 테스트 계획서')}
          </th>
          {attachCell('preTestPlan')}
          <th className={`${styles.label} ${styles.wideLabel}`}>
            <RequiredMark />
            {t(LBL.CHECK_LIST, '_Check List')}
          </th>
          {attachCell('checkList')}
        </tr>
        <tr>
          <th className={`${styles.label} ${styles.wideLabel}`}>
            <RequiredMark />
            {t(LBL.SAMPLE_TEST_FLAG, '_샘플 검사 결과 여부')}
          </th>
          <td className={`${styles.value} ${styles.chipCell}`} colSpan={5}>
            {SAMPLE_TEST_FLAG_OPTIONS.map(option => {
              const on = draft.sampleTestFlag === option.value;
              return (
                <button
                  key={option.value}
                  type='button'
                  aria-pressed={on}
                  className={`${styles.chip} ${on ? styles.chipOn : ''}`}
                  disabled={!editing}
                  // 같은 칩을 다시 누르면 선택 해제
                  onClick={() => onDraftChange({ sampleTestFlag: on ? '' : option.value })}
                >
                  {t(option.label, option.fallback)}
                </button>
              );
            })}
          </td>
        </tr>
        <tr>
          <th className={`${styles.label} ${styles.wideLabel}`}>
            {t(LBL.ETC_MEMO, '_기타 (Issue 등)')}
          </th>
          {attachCell('etcMemo', 5)}
        </tr>
      </tbody>
    </table>
  );
};
