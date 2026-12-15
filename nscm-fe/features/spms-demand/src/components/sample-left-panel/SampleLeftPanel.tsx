import type { ReactNode } from 'react';

import styles from './SampleLeftPanel.module.scss';

// ⭐ SPMS 공통 — 샘플 화면(SDM2010 생산요청 / SDM2020 계획수율 / SDM2030 Spec 확정 …) 좌측 패널 컨테이너.
//   세로 flex 골격(gap 8px, flex-shrink 0) + **고정 폭**(scss .panel width)을 한 곳에서 준다.
//   2026-11-04 사용자 지시: 좌측 폭은 컬럼 수·폭과 무관하게 고정 (이전 = SDM2020 요청법인 그리드 컬럼 폭 합 →
//   소재 컬럼 추가로 좌측이 넓어짐). 컬럼이 넘치면 그리드 안에서 가로 스크롤.

interface Props {
  className?: string;
  children: ReactNode;
}

export const SampleLeftPanel = ({ className, children }: Props) => (
  <div className={[styles.panel, className].filter(Boolean).join(' ')}>{children}</div>
);
