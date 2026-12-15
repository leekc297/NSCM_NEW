import { useCallback, useEffect, useRef, useState } from 'react';

import type { FootnoteText } from './footnote.types';

// ⭐ 각주 ⓘ 툴팁 상태 (Footnote / GridFootnotes 공용)
//   - 아이콘 hover = 미리보기 (아이콘을 벗어나면 닫힘)
//   - 아이콘 클릭 = 고정 — lges Tooltip type='click' 처럼 아이콘·툴팁 바깥을 누를 때까지 유지, 같은 아이콘 재클릭 = 닫기
//   anchor 는 아이콘 rect 스냅샷 — wijmo 가 셀 DOM 을 재사용·분리해도 툴팁 위치가 (0,0) 으로 튀지 않는다.

/** 툴팁 popper 표식 클래스 — 고정 상태에서 툴팁 본문 클릭은 바깥 클릭으로 치지 않는다 */
export const FOOTNOTE_POPPER_CLASS = 'spms-footnote-popper';

export interface FootnoteTooltipState {
  open: boolean;
  pinned: boolean;
  anchor: { getBoundingClientRect: () => DOMRect };
  note: FootnoteText;
}

const snapshot = (icon: Element): FootnoteTooltipState['anchor'] => {
  const rect = icon.getBoundingClientRect();
  return { getBoundingClientRect: () => rect };
};

export const useFootnoteTooltip = () => {
  const [state, setState] = useState<FootnoteTooltipState | null>(null);
  // 현재 툴팁 주인 아이콘 / 고정 여부 — 그리드 DOM 이벤트 핸들러가 최신 값을 읽도록 ref 로 둔다
  const iconRef = useRef<Element | null>(null);
  const pinnedRef = useRef(false);

  const show = useCallback((icon: Element, note: FootnoteText) => {
    if (pinnedRef.current || iconRef.current === icon) return;
    iconRef.current = icon;
    setState({ open: true, pinned: false, anchor: snapshot(icon), note });
  }, []);

  const hide = useCallback(() => {
    if (pinnedRef.current || !iconRef.current) return;
    iconRef.current = null;
    setState(prev => (prev ? { ...prev, open: false } : prev));
  }, []);

  const close = useCallback(() => {
    if (!iconRef.current) return;
    pinnedRef.current = false;
    iconRef.current = null;
    setState(prev => (prev ? { ...prev, open: false, pinned: false } : prev));
  }, []);

  const togglePin = useCallback(
    (icon: Element, note: FootnoteText) => {
      if (pinnedRef.current && iconRef.current === icon) {
        close();
        return;
      }
      pinnedRef.current = true;
      iconRef.current = icon;
      setState({ open: true, pinned: true, anchor: snapshot(icon), note });
    },
    [close]
  );

  // 고정 상태 — 아이콘·툴팁 바깥을 누르면 닫는다
  const pinned = state?.pinned ?? false;
  useEffect(() => {
    if (!pinned) return;
    const handleDown = (ev: MouseEvent) => {
      const target = ev.target as Element | null;
      if (!target) return;
      if (iconRef.current?.contains(target)) return;
      if (target.closest?.(`.${FOOTNOTE_POPPER_CLASS}`)) return;
      close();
    };
    document.addEventListener('mousedown', handleDown, true);
    return () => document.removeEventListener('mousedown', handleDown, true);
  }, [pinned, close]);

  return { state, show, hide, close, togglePin };
};
