import { useCallback, useRef } from 'react';

import { useMutation } from '@foundation/query-client';

/**
 * 전역 스피너(MDIContainer `useIsBusy([tabId])`)를 화면 코드가 직접 켜고 끄게 해 주는 훅.
 *
 * 왜 필요한가:
 *   전역 스피너는 react-query 의 fetch·mutation 개수만 센다. `apiClient.post` 직호출로 도는 저장·승인
 *   연쇄는 거기에 안 잡혀서, 일부 화면이 자체 오버레이(딤 + 원형 스피너)를 따로 그렸다. 그러면 작업 뒤
 *   재조회가 전역 스피너를 켜는 순간 스피너가 두 개로 보인다(SSP 통합테스트 2026-11-27, SSP0200 Request
 *   Complete). 이 훅은 "끝나지 않는 mutation" 을 걸어 전역 스피너 하나가 이어서 뜨게 한다 — 작업 종료와
 *   재조회 시작이 같은 순간이라 스피너가 끊기지 않는다.
 *
 * 반환값 `setBusy(on)`:
 *   - `setBusy(true)`  : 전역 스피너를 켠다(이미 켜져 있으면 무시).
 *   - `setBusy(false)` : 끈다. 여러 번 불러도 안전하다.
 *   켠 쪽이 `finally` 에서 반드시 끄게 쓴다 — 끄지 않으면 스피너가 남는다.
 *
 * 구현 메모:
 *   - mutationFn 은 `mutate()` 직후가 아니라 조금 뒤에 실행된다. 그 사이에 꺼졌으면(`wanted=false`) 붙잡지 않고
 *     바로 끝낸다. 붙잡은 resolve 는 배열에 모아 끌 때 전부 푼다(켜기·끄기·켜기가 겹쳐도 남는 것이 없게).
 *   - `retry: 0` — 기본값(1)이면 실패로 끝난 mutation 을 다시 돌린다. 여기선 실패가 없지만 자매 감싸개와 맞춘다.
 *   - `networkMode: 'always'` — 오프라인이면 mutation 이 멈춰 mutationFn 이 안 불리고, 끌 대상이 없어진다.
 */
export const useTabBusyHold = (tabId: string, name: string) => {
  const wantedRef = useRef(false);
  const releasesRef = useRef<(() => void)[]>([]);
  const { mutate } = useMutation({
    mutationKey: [tabId, name, 'busy'],
    mutationFn: () =>
      new Promise<void>(resolve => {
        if (!wantedRef.current) resolve();
        else releasesRef.current.push(resolve);
      }),
    retry: 0,
    networkMode: 'always',
  });

  return useCallback(
    (on: boolean) => {
      if (on) {
        if (wantedRef.current) return;
        wantedRef.current = true;
        mutate();
        return;
      }
      wantedRef.current = false;
      const releases = releasesRef.current;
      releasesRef.current = [];
      releases.forEach(release => release());
    },
    [mutate]
  );
};
