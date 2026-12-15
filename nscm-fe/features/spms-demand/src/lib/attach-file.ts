// SDM 공통 — 첨부파일 base64 왕복 (BE 무수정: call-proc CLOB 파라미터 / 조각 커서만 사용).
//   업로드  : File → base64 본문 문자열 → PROC_M DATA_TP_CD 'CLOB' 파라미터 (SP 가 BLOB 로 디코딩 — PKG_SPL1010 F_INSERT_FILE 계열)
//   다운로드: PKG_SPL1010.P_SPL1010_GET_ATCH_FILE(atchFileId) 이 BLOB 을 1440 byte base64 조각 행(CHUNK_NO, CHUNK)으로 내린다
//             → 순서대로 이어 붙여 디코딩 → 브라우저 저장. 화면은 자기 메뉴 시트·버튼에 그 SP 를 배선해 부른다 (SDM3010 atchFile/DOWNLOAD).
//   spms-production SPL1010 의 같은 헬퍼를 SDM 쪽에 둔 것 (feature 간 import 금지).
import { apiClient } from '@foundation/apis';

import { toText } from './call-proc';

// ponytail: base64 JSON 전송 상한 (SPL1010 과 같은 값). BE Jackson 문자열 상한·요청 크기 안쪽 — 더 큰 파일은 multipart 공통 API 가 생기면 그쪽으로.
export const MAX_ATTACH_FILE_MB = 10;

export const isAttachFileTooLarge = (file: File): boolean =>
  file.size > MAX_ATTACH_FILE_MB * 1024 * 1024;

/** 'data:<mime>;base64,<본문>' 의 본문만 */
export const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    // readAsDataURL 결과는 항상 문자열 (ArrayBuffer 는 readAsArrayBuffer 일 때만)
    reader.onload = () =>
      resolve(typeof reader.result === 'string' ? (reader.result.split(',')[1] ?? '') : '');
    reader.onerror = () => reject(reader.error ?? new Error('file read failed'));
    reader.readAsDataURL(file);
  });

export interface DownloadResult {
  ok: boolean;
  message?: string;
}

// 응답 result = { data: 조각 행[], result: [{ CODE, MSG }] } — parseCallProcResult 는 첫 배열(조각)을 결과커서로 잡으므로 쓰지 않는다
type Cursors = Record<string, Record<string, unknown>[] | undefined>;

/** 조각 커서 → 다운로드 (url = '/<메뉴>/<시트>/<버튼>/call-proc'). SP 예외는 HTTP 500(resolve), BE code≠0·네트워크 오류는 throw — 둘 다 실패 */
export const downloadAttachFile = async (
  url: string,
  atchFileId: string,
  fileName: string
): Promise<DownloadResult> => {
  try {
    const res = await apiClient.post<Cursors>(url, { atchFileId });
    const rs = res.data?.result?.result?.[0];
    if (res.status >= 400 || !rs || toText(rs.CODE) !== '0') {
      return { ok: false, message: toText(rs?.MSG) || res.data?.message };
    }
    const binary = atob((res.data.result?.data ?? []).map(row => toText(row.CHUNK)).join(''));
    const blobUrl = URL.createObjectURL(
      new Blob([Uint8Array.from(binary, ch => ch.charCodeAt(0))])
    );
    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(blobUrl);
    return { ok: true };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
};
