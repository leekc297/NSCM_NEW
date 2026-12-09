import { apiClient } from '@foundation/apis';
import { API_CONFIG } from '@foundation/constants';
import { useQueries, useQuery } from '@foundation/query-client';

/**
 * 홈 공지 첨부파일 목록 · 다운로드 URL 유틸.
 * apps/web 는 admin 피처를 프로젝트 참조하지 않아(@admin import 시 rootDir 위반) 여기서 처리한다.
 */

export interface HomeNoticeAttachment {
  fileId: string;
  fileName: string;
  size: number;
  ext: string;
}

export const getAttachmentDownloadUrl = (fileId: string) => {
  const baseUrl = String(API_CONFIG.BASE_URL ?? '').replace(/\/$/, '');
  return `${baseUrl}/file/download/${encodeURIComponent(fileId)}`;
};

/**
 * 주어진 공지들 중 첨부가 1건 이상인 NOTICE_ID 집합 — 홈 공지 목록의 "클립 아이콘" 표시 판정용.
 * BE 변경 없이 기존 공지별 첨부 엔드포인트(/notice/{id}/attachments)를 useQueries 로 병렬 호출한다.
 * 홈 목록은 활성·기간 내 공지 소수라 호출 수가 적고, queryKey 가 상세 모달(useHomeNoticeAttachments)과
 * 같아 캐시를 공유한다(모달을 이미 연 공지는 재요청 없음).
 */
export const useHomeNoticeAttachmentIds = (noticeIds: string[]): ReadonlySet<string> => {
  const results = useQueries({
    queries: noticeIds.map(noticeId => ({
      queryKey: ['home-notice-attachments', noticeId],
      enabled: !!noticeId,
      queryFn: async () => {
        const response = await apiClient.get<HomeNoticeAttachment[]>(
          `/notice/${encodeURIComponent(noticeId)}/attachments`
        );
        return response.data.result ?? [];
      },
    })),
  });

  const withAttachments = new Set<string>();
  noticeIds.forEach((noticeId, index) => {
    const data = results[index]?.data;
    if (data && data.length > 0) withAttachments.add(noticeId);
  });
  return withAttachments;
};

export const useHomeNoticeAttachments = (noticeId: string) =>
  useQuery({
    queryKey: ['home-notice-attachments', noticeId],
    enabled: !!noticeId,
    queryFn: async () => {
      const response = await apiClient.get<HomeNoticeAttachment[]>(
        `/notice/${encodeURIComponent(noticeId)}/attachments`
      );
      return response.data.result ?? [];
    },
  });
