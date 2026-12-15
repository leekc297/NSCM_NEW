import { apiClient } from '@foundation/apis';
import { useQuery } from '@foundation/query-client';
import { useSessionStore } from '@shared/stores';

/** 로그인 사용자 소속 그룹 한 건 (BE `/user/{userId}/groups` 응답 행). */
export interface MyAuthority {
  USER_GR_ID: string;
  USER_GR_NM: string;
}

const EMPTY: MyAuthority[] = [];

/**
 * 홈 My Authorities 조회.
 * session.groups 는 그룹명(USER_GR_NM)만 담고 있어 그룹 ID 로 거를 수 없으므로,
 * 사용자 소속 그룹(ID+명, USE_YN='Y')을 내려주는 `/user/{userId}/groups`(로그인 전용)를 따로 조회한다.
 *
 * ※ 캐시 정책은 useHomeNotices 와 동일하게 staleTime 0 + gcTime 0 — 권한 변경분이 새로고침·재로그인 때 반영된다.
 */
export const useMyAuthorities = (): MyAuthority[] => {
  const isLogin = useSessionStore(state => state.isLogin);
  const userId = useSessionStore(state => state.session?.userId);

  const { data } = useQuery<MyAuthority[]>({
    queryKey: ['home-authorities', userId],
    enabled: isLogin && !!userId,
    staleTime: 0,
    gcTime: 0,
    queryFn: async () => {
      const response = await apiClient.get<MyAuthority[]>(
        `/user/${encodeURIComponent(userId)}/groups`
      );
      return response.data.result ?? [];
    },
  });

  return data ?? EMPTY;
};
