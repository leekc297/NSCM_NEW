import type { FlexGrid, FormatItemEventArgs } from '@mescius/wijmo.grid';
import { type ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { RawFlexGridColumnConfig } from '@foundation/models';
import { Button } from '@shared/lges';
import { useMessageStore } from '@shared/stores';

// 화면은 결재 [결재의뢰] 첨부 박스와 똑같이 그린다 — 스타일·문구 원천을 그대로 쓴다 (사본은 데이터 경로만 다름)
import styles from '../../../components/sample-approval/ApprovalFileBox.module.scss';
import {
  APPROVAL_LBL as LBL,
  APPROVAL_MSG as MSG,
} from '../../../components/sample-approval/sampleApproval.constants';
import { isAttachFileTooLarge, MAX_ATTACH_FILE_MB } from '../../../lib/attach-file';
import { toText } from '../../../lib/call-proc';
import { collectCheckedRows, DataGrid, restoreMultiRangeSelection } from '../../../lib/grid';
import type { YieldFileRow } from '../plan-yield.types';
import {
  deleteYieldFile,
  downloadYieldFile,
  fetchYieldFiles,
  uploadYieldFile,
  type YieldFileKey,
  type YieldFileResult,
} from '../utils/plan-yield.api';

// ⭐ SDM2020 [2. 수율/Loss] 첨부 박스 (2026-10-30) — 결재 화면 공용 [결재의뢰] 첨부(components/sample-approval/ApprovalFileBox)와
//   같은 화면: 체크 목록 + 요약 줄 + [다운로드][파일추가][파일삭제]. 다른 것은 데이터 경로뿐 —
//   품의(aprId) 대신 빌드 No. + 구분(공정 그룹) 키로 yieldFile 시트 call-proc 을 부른다 (BE 무수정 —
//   SP 가 ATCH_FILE_KDN_CD '{빌드}_{구분}_YIELD' 로 저장·조회, 본문은 base64 — utils/plan-yield.api).
//   목록 컬럼 = admin 메타 SDM2020 'Approval File List' (결재 화면과 같은 시트명·컬럼 — sdm2020/sql/10).
//   다운로드 = 조회 권한(항상), 추가·삭제 = 편집 가능(확정 전 + 빌드 쓰기 권한)일 때만.

const NAME_COL = 'ATCH_FILE_SAVE_NM';
const SIZE_COL = 'ATCH_FILE_SIZE';

const formatSize = (bytes: number): string => {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
};

// 파일 이름 앞 확장자 아이콘 — 종이 + 색 배지 글자 (엑셀 X / 워드 W / 파워포인트 P / PDF), 그 외 회색 종이
const FILE_BADGES: [RegExp, string, string][] = [
  [/\.(xls|xlsx|xlsm|xlsb|csv)$/i, '#1d6f42', 'X'],
  [/\.(doc|docx)$/i, '#2b579a', 'W'],
  [/\.(ppt|pptx)$/i, '#d24726', 'P'],
  [/\.pdf$/i, '#e2312f', 'A'],
];

const fileIconSvg = (fileName: string): string => {
  const badge = FILE_BADGES.find(([pattern]) => pattern.test(fileName));
  const paper =
    '<path d="M4 1.5h6l3.5 3.5v9.5H4z" fill="#fff" stroke="#9aa0a6"/><path d="M10 1.5V5h3.5" fill="none" stroke="#9aa0a6"/>';
  const mark = badge
    ? `<rect x="1" y="6.5" width="8" height="8" rx="1" fill="${badge[1]}"/><text x="5" y="13" font-size="7" font-weight="700" font-family="Arial" fill="#fff" text-anchor="middle">${badge[2]}</text>`
    : '';
  return `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">${paper}${mark}</svg>`;
};

const DownloadIcon = () => (
  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
    <path
      d='M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M4 17v3h16v-3'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
  </svg>
);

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

const TrashIcon = () => (
  <svg width='14' height='14' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
    <path
      d='M4 6h16M9 6V4h6v2M6 6l1 14h10l1-14M10 10v6M14 10v6'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
    />
  </svg>
);

const ACTION_BUTTON_SX = { minWidth: 104 };

// 파일 이름 = 확장자 아이콘 + 이름, 파일 크기 = Byte → 'KB/MB' 굵게 (그 외 셀은 메타 그대로)
const formatFileCell = (grid: FlexGrid, e: FormatItemEventArgs) => {
  if (e.panel !== grid.cells) return;
  const binding = grid.columns[e.col]?.binding;
  const row = grid.rows[e.row]?.dataItem as YieldFileRow | undefined;
  if (binding === SIZE_COL) {
    e.cell.textContent = formatSize(Number(row?.[SIZE_COL]) || 0);
    e.cell.style.fontWeight = '700';
    return;
  }
  if (binding !== NAME_COL) return;
  const name = toText(row?.[NAME_COL]);
  e.cell.innerHTML = `<span class="${styles.fileName}">${fileIconSvg(name)}<span></span></span>`;
  const label = e.cell.querySelector(`.${styles.fileName} > span`);
  if (label) label.textContent = name; // 파일명은 텍스트로만 (HTML 해석 금지)
};

// ⭐ 높이 고정 = 헤더 + 3행 (SDM2020 요구 2026-10-30 5행 → 2026-12-10 3행 — 결재 화면 박스는 최소 3행·자동 늘어남과 다르다).
//   래퍼 높이를 고정하면 공용 DataGrid(flex:1 / min-height:0)가 그 안을 채우고, 4건부터 그리드 세로 스크롤이 생긴다
const VISIBLE_ROWS = 3;

const handleGridInitialized = (grid: FlexGrid) => {
  restoreMultiRangeSelection(grid);
  grid.rowHeaders.columns[0].width = 32; // 체크박스 칸만
  grid.formatItem.addHandler(formatFileCell);
  const wrap = grid.hostElement.parentElement;
  if (wrap)
    wrap.style.height = `${grid.columnHeaders.height + VISIBLE_ROWS * grid.rows.defaultSize + 2}px`;
};

interface Props {
  /** 첨부 단위 — 빌드 No. + 구분(공정 그룹). 구분 미선택이면 null (목록 비움·추가 불가) */
  fileKey: YieldFileKey | null;
  /** 편집 가능 — 없으면 다운로드만 */
  editing: boolean;
  /** 'Approval File List' 메타 (SDM2020) */
  staticColumns?: RawFlexGridColumnConfig[];
}

export const YieldFileBox = ({ fileKey, editing, staticColumns }: Props) => {
  const { t } = useTranslation();
  const setAlert = useMessageStore.getState().setAlert;
  const [files, setFiles] = useState<YieldFileRow[]>([]);
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const gridRef = useRef<FlexGrid<YieldFileRow>>();

  const dpjtBuildNo = fileKey?.dpjtBuildNo ?? '';
  const operationGroup = fileKey?.operationGroup ?? '';

  useEffect(() => {
    setFiles([]);
    if (!dpjtBuildNo || !operationGroup) return;
    let alive = true; // 구분을 빨리 바꿔도 이전 구분 응답이 덮지 않게
    void fetchYieldFiles({ dpjtBuildNo, operationGroup }).then(result => {
      if (alive && result.ok) setFiles(result.rows);
    });
    return () => {
      alive = false;
    };
  }, [dpjtBuildNo, operationGroup]);

  const totalBytes = useMemo(
    () => files.reduce((sum, row) => sum + (Number(row.ATCH_FILE_SIZE) || 0), 0),
    [files]
  );

  const visibleColumns = useMemo<RawFlexGridColumnConfig[]>(
    () => (staticColumns ?? []).filter(c => c.visible !== false && c.display !== false),
    [staticColumns]
  );

  const alertText = useCallback(
    (content: string) => void setAlert({ type: 'alert', content }),
    [setAlert]
  );

  const checkedRows = (): YieldFileRow[] => {
    const checked = collectCheckedRows<YieldFileRow>(gridRef.current);
    if (checked.length === 0) alertText(t(MSG.NO_SELECTION, '_선택된 항목이 없습니다.'));
    return checked;
  };

  // 업로드·삭제 공통 — 순차 실행, 성공할 때마다 BE 최신 목록 반영. 실패하면 그 건에서 멈추고 BE 메시지(없으면 저장 실패)
  const runFileChanges = async (changes: (() => Promise<YieldFileResult>)[]) => {
    setBusy(true);
    for (const change of changes) {
      const result = await change();
      if (!result.ok) {
        alertText(result.message || t(MSG.SAVE_FAIL, '_저장에 실패하였습니다.'));
        break;
      }
      setFiles(result.rows);
    }
    setBusy(false);
  };

  const handlePickFiles = (picked: File[]) => {
    if (!fileKey) return;
    if (picked.some(isAttachFileTooLarge)) {
      alertText(
        t(MSG.FILE_TOO_LARGE, '_첨부 파일 용량 크기가 한도{0}를 초과하였습니다.').replace(
          '{0}',
          `${MAX_ATTACH_FILE_MB}MB`
        )
      );
      return;
    }
    void runFileChanges(picked.map(file => () => uploadYieldFile(fileKey, file)));
  };

  const handleDelete = async () => {
    if (!fileKey) return;
    const checked = checkedRows();
    if (checked.length === 0) return;
    if (
      !(await setAlert({ type: 'confirm', content: t(MSG.DELETE_CONFIRM, '_삭제 하시겠습니까?') }))
    )
      return;
    void runFileChanges(
      checked.map(row => () => deleteYieldFile(fileKey, toText(row.ATCH_FILE_ID)))
    );
  };

  const handleDownload = async () => {
    if (!fileKey) return;
    const checked = checkedRows();
    if (checked.length === 0) return;
    setBusy(true);
    for (const row of checked) {
      const result = await downloadYieldFile(
        toText(row.ATCH_FILE_ID),
        toText(row.ATCH_FILE_SAVE_NM)
      );
      if (!result.ok) {
        alertText(result.message || t(MSG.DOWNLOAD_FAIL, '_첨부파일 다운로드에 실패하였습니다.'));
        break;
      }
    }
    setBusy(false);
  };

  return (
    <div className={styles.box}>
      <div className={styles.listPanel}>
        <div className={styles.gridWrap}>
          {/* 컬럼 메타가 온 뒤에 그리드를 만든다 (0 컬럼 선생성 시 폐기 race) */}
          {visibleColumns.length > 0 && (
            <DataGrid<YieldFileRow>
              key={visibleColumns.map(c => c.colNm).join(',')}
              gridRef={gridRef}
              itemsSource={files}
              staticColumns={visibleColumns}
              useCheckbox
              isReadOnly
              excludeFromDirtyCheck
              allowSorting={false}
              useContextMenu={false}
              initialized={handleGridInitialized}
            />
          )}
        </div>
        <div className={styles.summary}>
          <span>
            {/* 개수·용량 요약은 다국어 대상 아님 (결재 첨부 박스와 같음) */}
            <span className={styles.total}>
              {files.length} 개, {formatSize(totalBytes)}
            </span>{' '}
            추가됨
          </span>
        </div>
      </div>
      <div className={styles.actions}>
        <Button
          size='small'
          appearance='outlined'
          priority='normal'
          iconComponent={<DownloadIcon />}
          sx={ACTION_BUTTON_SX}
          disabled={busy || files.length === 0}
          onClick={() => void handleDownload()}
        >
          {t(LBL.ATTACH_DOWNLOAD, '_다운로드')}
        </Button>
        {editing && (
          <>
            <Button
              size='small'
              appearance='outlined'
              priority='normal'
              iconComponent={<ClipIcon />}
              sx={ACTION_BUTTON_SX}
              disabled={busy || !fileKey}
              onClick={() => fileInput.current?.click()}
            >
              {t(LBL.ATTACH_ADD, '_파일추가')}
            </Button>
            <Button
              size='small'
              appearance='outlined'
              priority='normal'
              iconComponent={<TrashIcon />}
              sx={ACTION_BUTTON_SX}
              disabled={busy || files.length === 0}
              onClick={() => void handleDelete()}
            >
              {t(LBL.ATTACH_DELETE, '_파일삭제')}
            </Button>
            <input
              ref={fileInput}
              type='file'
              multiple
              className={styles.hiddenFile}
              onChange={(event: ChangeEvent<HTMLInputElement>) => {
                const picked: File[] = event.target.files ? Array.from(event.target.files) : [];
                event.target.value = ''; // 같은 파일을 지웠다 다시 골라도 change 가 나게
                if (picked.length > 0) handlePickFiles(picked);
              }}
            />
          </>
        )}
      </div>
    </div>
  );
};
