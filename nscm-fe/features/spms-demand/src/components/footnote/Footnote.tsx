import { useTranslation } from 'react-i18next';

import { Tooltip, type TooltipProps } from '@shared/lges';

import styles from './Footnote.module.scss';
import type { FootnoteText } from './footnote.types';
import { FOOTNOTE_POPPER_CLASS, useFootnoteTooltip } from './useFootnoteTooltip';

interface FootnoteProps {
  note: FootnoteText;
  placement?: TooltipProps['placement'];
}

// ⭐ 그리드 밖 라벨 옆 ⓘ — lges Tooltip. 아이콘 hover = 미리보기, 클릭 = 고정 (useFootnoteTooltip)
//   사용: <span>라벨<Footnote note={…} /></span>
export const Footnote = ({ note, placement = 'top' }: FootnoteProps) => {
  const { t } = useTranslation();
  const { state, show, hide, togglePin } = useFootnoteTooltip();
  return (
    <Tooltip
      open={state?.open ?? false}
      title={t(note.id, note.fallback)}
      placement={placement}
      slotProps={{ popper: { className: FOOTNOTE_POPPER_CLASS } }}
    >
      <span
        className={styles.icon}
        onMouseEnter={e => show(e.currentTarget, note)}
        onMouseLeave={hide}
        onClick={e => togglePin(e.currentTarget, note)}
      />
    </Tooltip>
  );
};

// ⭐ 툴팁이 아니라 영역 아래 그대로 붙이는 가이드 문단 (예: SDM2010 빌드 차수 가이드)
//   다국어 1개 문구 — 줄바꿈·들여쓰기 공백을 그대로 보인다 (pre-wrap)
export const FootnoteGuide = ({ note }: { note: FootnoteText }) => {
  const { t } = useTranslation();
  return <div className={styles.guide}>{t(note.id, note.fallback)}</div>;
};
