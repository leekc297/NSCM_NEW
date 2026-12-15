import { describe, expect, it } from 'vitest';

import {
  bucketOffset,
  buildAxis,
  buildBuckets,
  endBucketIndex,
  exclusiveEnd,
  groupBuckets,
  isDarkColor,
  normalizeBucket,
  packLanes,
  spanRange,
  splitLanes,
  startBucketIndex,
} from './gantt.utils';

const d = (s: string) => new Date(`${s}T00:00:00`);

describe('normalizeBucket', () => {
  it('D/W/M/Q/Y 만 통과, 그 외는 월', () => {
    expect(normalizeBucket('w')).toBe('W');
    expect(normalizeBucket('Q')).toBe('Q');
    expect(normalizeBucket('')).toBe('M');
    expect(normalizeBucket('PW')).toBe('M');
    expect(normalizeBucket(undefined)).toBe('M');
  });
});

describe('buildBuckets', () => {
  it('월 — from 이 속한 달부터 to 가 속한 달까지, 연도 그룹', () => {
    const buckets = buildBuckets('M', d('2026-01-15'), d('2026-03-02'));
    expect(buckets.map(b => b.label)).toEqual(['01', '02', '03']);
    expect(buckets.map(b => b.group)).toEqual(['2026', '2026', '2026']);
    expect(buckets[0].start).toEqual(d('2026-01-01'));
    expect(buckets[0].end).toEqual(d('2026-02-01'));
  });

  it('분기 — 라벨 Q1~Q4, 3개월 폭', () => {
    const buckets = buildBuckets('Q', d('2026-02-10'), d('2026-11-30'));
    expect(buckets.map(b => b.label)).toEqual(['Q1', 'Q2', 'Q3', 'Q4']);
    expect(buckets[1].start).toEqual(d('2026-04-01'));
  });

  it('연 — 그룹 없음', () => {
    const buckets = buildBuckets('Y', d('2026-05-01'), d('2027-01-01'));
    expect(buckets.map(b => b.label)).toEqual(['2026', '2027']);
    expect(buckets[0].group).toBe('');
  });

  it('연도 경계 — 그룹 헤더가 연도별로 묶인다', () => {
    const buckets = buildBuckets('M', d('2026-11-01'), d('2027-02-28'));
    expect(groupBuckets(buckets)).toEqual([
      { label: '2026', span: 2 },
      { label: '2027', span: 2 },
    ]);
  });

  it('잘못된 날짜 = 빈 축', () => {
    expect(buildBuckets('M', new Date('x'), d('2026-01-01'))).toEqual([]);
  });

  it('buildAxis — 막대 최소 시작 ~ 최대 종료, 막대 없으면 fallback', () => {
    const axis = buildAxis(
      [
        { start: d('2026-03-10'), end: d('2026-04-02') },
        { start: d('2026-01-20'), end: d('2026-02-01') },
      ],
      'M'
    );
    expect(axis.map(b => b.label)).toEqual(['01', '02', '03', '04']);
    const fallback = buildAxis([], 'Q', { start: d('2025-01-01'), end: d('2025-12-31') });
    expect(fallback.map(b => b.label)).toEqual(['Q1', 'Q2', 'Q3', 'Q4']);
  });
});

describe('bucketOffset / startBucketIndex / bucketCoverage', () => {
  const buckets = buildBuckets('M', d('2026-01-01'), d('2026-04-30')); // 4칸

  it('칸 안에서 일수 비례 (1월 16일 = 0.5 근처)', () => {
    expect(bucketOffset(buckets, d('2026-01-01'))).toBe(0);
    expect(bucketOffset(buckets, d('2026-01-16'))).toBeCloseTo(15 / 31, 5);
    expect(bucketOffset(buckets, d('2026-03-01'))).toBe(2);
  });

  it('축 밖은 양끝으로 클램프', () => {
    expect(bucketOffset(buckets, d('2025-06-01'))).toBe(0);
    expect(bucketOffset(buckets, d('2027-01-01'))).toBe(4);
  });

  it('라벨 칸 = 막대가 시작하는 칸 (축 밖은 양끝, 빈 축 -1)', () => {
    expect(startBucketIndex(buckets, { start: d('2026-02-15'), end: d('2026-03-10') })).toBe(1);
    expect(startBucketIndex(buckets, { start: d('2025-01-01'), end: d('2026-01-10') })).toBe(0);
    expect(startBucketIndex(buckets, { start: d('2027-01-01'), end: d('2027-01-10') })).toBe(3);
    expect(startBucketIndex([], { start: d('2026-02-01'), end: d('2026-02-28') })).toBe(-1);
  });

  it('끝 칸 = 포함 종료일이 속한 칸 (시작 칸 이상, 축 끝 이하)', () => {
    expect(endBucketIndex(buckets, { start: d('2026-02-15'), end: d('2026-03-10') })).toBe(2);
    expect(endBucketIndex(buckets, { start: d('2026-02-01'), end: d('2026-02-28') })).toBe(1);
    expect(endBucketIndex(buckets, { start: d('2026-02-05'), end: d('2026-02-05') })).toBe(1);
    expect(endBucketIndex(buckets, { start: d('2026-04-10'), end: d('2027-01-10') })).toBe(3);
    expect(endBucketIndex([], { start: d('2026-02-01'), end: d('2026-02-28') })).toBe(-1);
  });

  it('막대 오른쪽 = 포함 종료일 다음 날 0시 (2월 한 달 = 1 ~ 2)', () => {
    const span = { start: d('2026-02-01'), end: d('2026-02-28') };
    expect(bucketOffset(buckets, span.start)).toBe(1);
    expect(bucketOffset(buckets, exclusiveEnd(span.end))).toBe(2);
  });
});

describe('spanRange', () => {
  it('가장 이른 시작 ~ 가장 늦은 종료', () => {
    const r = spanRange(
      [
        { start: d('2026-03-01'), end: d('2026-04-01') },
        { start: d('2026-01-10'), end: d('2026-02-01') },
      ],
      { start: d('2000-01-01'), end: d('2000-12-31') }
    );
    expect(r).toEqual({ start: d('2026-01-10'), end: d('2026-04-01') });
  });

  it('막대 없음 = fallback', () => {
    const fb = { start: d('2000-01-01'), end: d('2000-12-31') };
    expect(spanRange([], fb)).toBe(fb);
  });
});

describe('packLanes / splitLanes', () => {
  it('겹치지 않으면 한 줄', () => {
    const r = packLanes([
      { start: d('2026-01-01'), end: d('2026-01-31') },
      { start: d('2026-02-01'), end: d('2026-02-28') },
    ]);
    expect(r).toEqual({ lanes: [0, 0], laneCount: 1 });
  });

  it('겹치면 다음 줄 — 종료일과 같은 날 시작도 겹침', () => {
    const r = packLanes([
      { start: d('2026-01-01'), end: d('2026-01-31') },
      { start: d('2026-01-31'), end: d('2026-02-10') },
      { start: d('2026-02-11'), end: d('2026-02-20') },
    ]);
    expect(r.lanes).toEqual([0, 1, 0]);
    expect(r.laneCount).toBe(2);
  });

  it('입력 순서와 무관 (시작순 배치) — 반환 index 는 입력 index', () => {
    const r = packLanes([
      { start: d('2026-02-01'), end: d('2026-02-28') },
      { start: d('2026-01-01'), end: d('2026-02-05') },
    ]);
    expect(r.lanes).toEqual([1, 0]);
  });

  it('막대 없음 = 1줄', () => {
    expect(packLanes([])).toEqual({ lanes: [], laneCount: 1 });
  });

  it('splitLanes — 줄별 막대 목록, 막대 없으면 빈 줄 하나', () => {
    const a = { id: 'a', start: d('2026-01-01'), end: d('2026-01-31') };
    const b = { id: 'b', start: d('2026-01-31'), end: d('2026-02-10') };
    const c = { id: 'c', start: d('2026-02-11'), end: d('2026-02-20') };
    expect(splitLanes([a, b, c])).toEqual([[a, c], [b]]);
    expect(splitLanes([])).toEqual([[]]);
  });
});

describe('isDarkColor', () => {
  it('어두운 색만 true, 파싱 불가 false', () => {
    expect(isDarkColor('#2F6FB2')).toBe(true);
    expect(isDarkColor('#EEEEEE')).toBe(false);
    expect(isDarkColor('#fff')).toBe(false);
    expect(isDarkColor('blue')).toBe(false);
    expect(isDarkColor('')).toBe(false);
  });
});
