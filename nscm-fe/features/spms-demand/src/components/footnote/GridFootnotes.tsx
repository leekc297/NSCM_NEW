import type { FlexGrid, FormatItemEventArgs } from '@mescius/wijmo.grid';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { Tooltip } from '@shared/lges';

import styles from './Footnote.module.scss';
import type { FootnoteText, GridFootnoteSet } from './footnote.types';
import { FOOTNOTE_POPPER_CLASS, useFootnoteTooltip } from './useFootnoteTooltip';

// ⭐ wijmo 그리드 각주 — 정의(footnotes.ts)에 걸린 헤더/본문 셀에 ⓘ 를 달고, ⓘ hover = 미리보기 /
//   ⓘ 클릭 = 고정(lges Tooltip type='click' 처럼 바깥 클릭까지 유지). 사용: 그리드 컴포넌트 안에
//   <GridFootnotes grid={gridControl} footnotes={…} />
//   - 헤더는 leaf(병합 범위 아래 끝 = 마지막 헤더 행)만 — 상위 그룹 헤더는 빠진다. 편집 중 셀은 건드리지 않는다.
//   - ⓘ 는 셀 자식 <span> — formatItem 이 붙이고, 다른 formatItem 핸들러가 뒤에서 textContent 를 덮어
//     지워도 updatedView(렌더 완료)에서 표식 셀을 훑어 다시 붙인다 (핸들러 등록 순서와 무관).
//   - ⓘ 의 pointer/mouse/click 은 document capture 에서 먼저 받아 끊는다 — wijmo 가 못 보므로 헤더 정렬·셀 선택이
//     일어나지 않고, 선택 갱신으로 셀 자식이 분리돼 클릭이 유실되는 문제도 없다 (useCellButtonPress 주석 계보).
//   - React 아이콘은 wijmo 셀 DOM 에 못 넣으므로 Tooltip 하나를 제어형으로 두고 ⓘ rect 를 popper anchor 로 넘긴다.
//     스크롤하면 닫는다.
//   footnotes 는 모듈 상수로 넘긴다 (참조가 바뀌면 핸들러를 다시 건다).

/** 각주 대상 셀 표식 — updatedView 복구 대상 찾기용 (스타일 없음) */
const FOOTNOTE_CELL_CLASS = 'spms-footnote-cell';
const BLOCKED_EVENTS = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick'];

interface Props<T> {
  grid: FlexGrid<T> | null | undefined;
  footnotes: GridFootnoteSet;
}

export const GridFootnotes = <T,>({ grid, footnotes }: Props<T>) => {
  const { t } = useTranslation();
  const { state, show, hide, close, togglePin } = useFootnoteTooltip();

  useEffect(() => {
    const g = grid as unknown as FlexGrid | null | undefined;
    const host = g?.hostElement;
    if (!g || !host) return;
    const noteByCell = new WeakMap<Element, FootnoteText>();

    const resolve = (e: FormatItemEventArgs): FootnoteText | undefined => {
      const binding = g.columns[e.col]?.binding ?? '';
      if (e.panel === g.columnHeaders) {
        const range = g.getMergedRange(e.panel, e.row, e.col);
        if ((range?.row2 ?? e.row) !== e.panel.rows.length - 1) return undefined;
        return footnotes.headers?.[binding];
      }
      if (e.panel === g.cells) {
        if (g.editRange?.contains(e.row, e.col)) return undefined; // 편집기 <input> 보호
        const row = g.rows[e.row]?.dataItem as Record<string, unknown> | undefined;
        if (!row) return undefined;
        return footnotes.cells?.find(c => c.binding === binding && c.match(row))?.note;
      }
      return undefined;
    };

    // 헤더는 정렬 표시(◆/화살표) 앞에, 본문은 끝에 붙인다
    const ensureIcon = (cell: Element) => {
      if (cell.querySelector(`:scope > .${styles.gridIcon}`)) return;
      const icon = document.createElement('span');
      icon.className = styles.gridIcon;
      cell.insertBefore(
        icon,
        cell.querySelector(
          ':scope > .wj-sort-unsorted-icon, :scope > .wj-glyph-up, :scope > .wj-glyph-down'
        )
      );
    };

    // wijmo 는 셀 DOM 을 다른 위치에 재사용하므로 매번 판정해 표식/아이콘/문구를 다시 맞춘다
    const formatHandler = (_s: FlexGrid, e: FormatItemEventArgs) => {
      const note = resolve(e);
      e.cell.classList.toggle(FOOTNOTE_CELL_CLASS, !!note);
      if (note) {
        noteByCell.set(e.cell, note);
        ensureIcon(e.cell);
      } else {
        noteByCell.delete(e.cell);
        e.cell.querySelector(`:scope > .${styles.gridIcon}`)?.remove();
      }
    };
    const restoreIcons = () => {
      host.querySelectorAll(`.${FOOTNOTE_CELL_CLASS}`).forEach(ensureIcon);
    };

    const iconOf = (target: EventTarget | null): Element | null => {
      const icon = (target as Element | null)?.closest?.(`.${styles.gridIcon}`) ?? null;
      return icon && host.contains(icon) ? icon : null;
    };
    const noteOf = (icon: Element) => {
      const cell = icon.closest('.wj-cell');
      return cell ? noteByCell.get(cell) : undefined;
    };

    const handleOver = (ev: MouseEvent) => {
      const icon = iconOf(ev.target);
      const note = icon ? noteOf(icon) : undefined;
      if (icon && note) show(icon, note);
      else hide();
    };
    // ⓘ 위 포인터 이벤트는 wijmo 보다 먼저 받아 끊는다 — 클릭(=고정 토글)만 처리
    const handleBlocked = (ev: Event) => {
      const icon = iconOf(ev.target);
      if (!icon) return;
      ev.stopPropagation();
      if (ev.type === 'pointerdown' || ev.type === 'mousedown') ev.preventDefault();
      if (ev.type !== 'click') return;
      const note = noteOf(icon);
      if (note) togglePin(icon, note);
    };

    g.formatItem.addHandler(formatHandler);
    g.updatedView.addHandler(restoreIcons);
    g.scrollPositionChanged.addHandler(close);
    host.addEventListener('mouseover', handleOver);
    host.addEventListener('mouseleave', hide);
    BLOCKED_EVENTS.forEach(type => document.addEventListener(type, handleBlocked, true));
    g.invalidate();

    return () => {
      try {
        g.formatItem?.removeHandler(formatHandler);
        g.updatedView?.removeHandler(restoreIcons);
        g.scrollPositionChanged?.removeHandler(close);
      } catch {
        /* unmount race */
      }
      host.removeEventListener('mouseover', handleOver);
      host.removeEventListener('mouseleave', hide);
      BLOCKED_EVENTS.forEach(type => document.removeEventListener(type, handleBlocked, true));
      close();
    };
  }, [grid, footnotes, show, hide, close, togglePin]);

  return (
    <Tooltip
      open={state?.open ?? false}
      title={state ? t(state.note.id, state.note.fallback) : ''}
      placement='top'
      slotProps={{ popper: { anchorEl: state?.anchor, className: FOOTNOTE_POPPER_CLASS } }}
    >
      <span className={styles.anchor} />
    </Tooltip>
  );
};
