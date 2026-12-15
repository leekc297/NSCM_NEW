import { type ComponentProps, useLayoutEffect, useRef, useState } from 'react';

import { ProcessTab } from '@shared/lges';

import styles from './ProcessFlow.module.scss';

type Props = ComponentProps<typeof ProcessTab> & {
  /** 테두리로 묶을 단계 구간 [시작, 끝] index (data 기준) — 없으면 묶지 않음 */
  groupRanges?: [number, number][];
};

interface GroupBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** 묶음 테두리가 단계 박스 바깥으로 벌어지는 여백(px) */
const GROUP_PAD = 4;

/**
 * SDM 공통 — LGES ProcessTab(Complex) 래퍼.
 *
 * 단계별 진행 건수/진행률을 표시하는 프로세스 흐름 바.
 * SDM 화면들은 "지연" 영역을 쓰지 않는데 LGES 컴포넌트에는
 * 이를 끄는 prop이 없어 래퍼 CSS로 숨긴다(모듈 scss 참고).
 *
 * ⭐ 단계 묶음 테두리 (groupRanges, 2026-10-06) — ProcessTab 은 단계·화살표를 한 줄 flex 의 형제로만 그려
 *   구간을 감쌀 DOM 이 없다. 그래서 단계 박스 위치를 재서 그 위에 테두리 박스를 겹쳐 그린다(클릭 통과).
 *   ponytail: LGES 1.0.17 DOM 순서 의존 — 루트 > 흐름 줄 > [시작선, 단계0, 화살표0, 단계1, …] (단계 i = 줄 자식 1+2i).
 *   라이브러리 올릴 때 확인.
 */
export const ProcessFlow = ({ groupRanges, ...props }: Props) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = useState<GroupBox[]>([]);
  const rangesKey = (groupRanges ?? []).map(range => range.join('-')).join(',');

  useLayoutEffect(() => {
    const host = hostRef.current;
    const row = host?.firstElementChild?.firstElementChild;
    if (!host || !row || !rangesKey) {
      setBoxes([]);
      return;
    }
    const measure = () => {
      const base = host.getBoundingClientRect();
      setBoxes(
        (groupRanges ?? []).flatMap(([from, to]: [number, number]) => {
          const rects: DOMRect[] = [];
          for (let i = from; i <= to; i++) {
            const step = row.children[1 + 2 * i];
            if (step) rects.push(step.getBoundingClientRect());
          }
          if (rects.length === 0) return [];
          const left = Math.min(...rects.map(r => r.left));
          const top = Math.min(...rects.map(r => r.top));
          const right = Math.max(...rects.map(r => r.right));
          const bottom = Math.max(...rects.map(r => r.bottom));
          return [
            {
              left: left - base.left - GROUP_PAD,
              top: top - base.top - GROUP_PAD,
              width: right - left + GROUP_PAD * 2,
              height: bottom - top + GROUP_PAD * 2,
            },
          ];
        })
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rangesKey, props.data]);

  return (
    <div ref={hostRef} className={styles.processFlow}>
      <ProcessTab appearance='complex' {...props} />
      {boxes.map(box => (
        <div
          key={`${box.left}-${box.top}`}
          className={styles.groupBox}
          style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
        />
      ))}
    </div>
  );
};
