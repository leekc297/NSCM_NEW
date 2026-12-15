// SPL1010 call-proc 직접 호출 — 저장(행별 단건) / 첨부파일 다운로드.
//   파일은 base64 문자열로 주고받는다 (BE 무수정 — call-proc CLOB 파라미터·커서 경로만 사용).
//   SP 예외(RAISE_APPLICATION_ERROR)는 HTTP 500 으로 오고 apiClient 가 resolve 하므로 status 로 거르고,
//   BE code≠0·네트워크 오류는 apiClient 가 throw 하므로 catch 로 받는다.
import { apiClient } from '@foundation/apis';
import type { ApiResponse } from '@foundation/models';

import { BTN, MENU_ID, SHEETS } from '../sample-prod-plan.constants';
import type { MainRow } from '../sample-prod-plan.types';

type Cursors = Record<string, Record<string, unknown>[] | undefined>;

export interface ProcResult {
  ok: boolean;
  message?: string;
  /** 커서 data 행 */
  rows: Record<string, unknown>[];
}

// 응답 result = { 커서명: rows[] } — 결과커서 'result' 의 CODE '0' 이 성공
export const parseProcResponse = (
  status: number,
  body: Partial<ApiResponse<Cursors>> | undefined
): ProcResult => {
  const rs = body?.result?.result?.[0];
  if (status >= 400 || !rs) return { ok: false, message: body?.message, rows: [] };
  return {
    ok: String(rs.CODE) === '0',
    message: typeof rs.MSG === 'string' ? rs.MSG : undefined,
    rows: body?.result?.data ?? [],
  };
};

const callProc = async (btnCd: string, payload: Record<string, string>): Promise<ProcResult> => {
  try {
    const res = await apiClient.post<Cursors>(
      `/${MENU_ID}/${SHEETS.MAIN}/${btnCd}/call-proc`,
      payload
    );
    return parseProcResponse(res.status, res.data);
  } catch (e) {
    return { ok: false, message: (e as Error).message, rows: [] };
  }
};

const text = (value: unknown) => (typeof value === 'string' ? value : '');

// SAVE 파라미터 (PKG_SPL1010.P_SPL1010_SAVE_PROD_PLAN — sesUserId 는 BE 세션 주입).
//   activeFlag = CRUD_TYPE 그대로 (I/M/D). 파일명은 base64 가 있을 때만 쓰인다 (I 신규 첨부 / M 교체).
export const callSave = (row: MainRow, fileBase64: string) =>
  callProc(BTN.SAVE, {
    activeFlag: text(row.CRUD_TYPE),
    boardId: text(row.BOARD_ID),
    boardTitle: text(row.BOARD_TITLE).trim(),
    boardContent: text(row.BOARD_CONTENT),
    atchFileName: text(row.ATCH_FILE_SAVE_NM),
    atchFileBase64: fileBase64,
  });

// 'data:<mime>;base64,<본문>' 의 본문만
export const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    // readAsDataURL 결과는 항상 문자열 (ArrayBuffer 는 readAsArrayBuffer 일 때만)
    reader.onload = () =>
      resolve(typeof reader.result === 'string' ? (reader.result.split(',')[1] ?? '') : '');
    reader.onerror = () => reject(reader.error ?? new Error('file read failed'));
    reader.readAsDataURL(file);
  });

// 다운로드 — SP 가 BLOB 을 base64 조각 행(CHUNK, CHUNK_NO 순)으로 돌려준다
export const downloadAttachFile = async (atchFileId: string, fileName: string) => {
  const r = await callProc(BTN.DOWNLOAD, { atchFileId });
  if (!r.ok) return r;
  const binary = atob(r.rows.map(row => text(row.CHUNK)).join(''));
  const url = URL.createObjectURL(new Blob([Uint8Array.from(binary, ch => ch.charCodeAt(0))]));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
  return r;
};
