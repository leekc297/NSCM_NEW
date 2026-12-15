// ⭐ SPMS 공통 — Gantt 시간축 순수함수 (GanttGrid 가 쓴다. 테스트 대상).
//   bucket 단위(D/W/M/Q/Y)로 축 칸(GanttBucket)을 만들고, 막대가 칸 안에서 덮는 구간을 0~1 비율로 구한다.
//   칸 폭은 균등 — 월별 일수 차이는 칸 안에서 비례 배분한다 (설계서 목업의 월 칸 폭이 같다).
//   종료일은 그 날 하루를 포함한다 (커서 END_DATE 는 일 단위 포함 종료 → 막대 오른쪽 = 다음 날 0시).
import dayjs from '@foundation/dayjs';

export const GANTT_BUCKET = {
  DAY: 'D',
  WEEK: 'W',
  MONTH: 'M',
  QUARTER: 'Q',
  YEAR: 'Y',
} as const;
export type GanttBucketType = (typeof GANTT_BUCKET)[keyof typeof GANTT_BUCKET];

export interface GanttBucket {
  key: string;
  /** 하단 헤더 — 월 '01' / 주 '01.05'(주 시작일) / 분기 'Q1' / 연 '2026' / 일 '05' */
  label: string;
  /** 상단 그룹 헤더 — 연도 '2026' (일 단위는 'YYYY.MM', 연 단위는 '' = 그룹 행 없음) */
  group: string;
  start: Date;
  /** 배타 종료 (= 다음 칸 시작) */
  end: Date;
}

export interface GanttSpan {
  start: Date;
  end: Date;
}

export interface GanttLabel {
  COL_DATE: string;
  COL_GROUP: string;
  COL_LABEL: string;
}

/** 축 칸 상한 — 일 단위로 수년을 펼치는 사고 방지 (넘으면 앞에서 자른다) */
export const MAX_BUCKETS = 1000;

const BUCKET_TYPES: string[] = Object.values(GANTT_BUCKET);

/** 콤보 코드 → 축 단위. 모르는 값은 월 */
export const normalizeBucket = (value: unknown): GanttBucketType => {
  const text = (typeof value === 'string' ? value : '').trim().toUpperCase();
  return BUCKET_TYPES.includes(text) ? (text as GanttBucketType) : GANTT_BUCKET.MONTH;
};

const floorTo = (d: dayjs.Dayjs, bucket: GanttBucketType): dayjs.Dayjs => {
  switch (bucket) {
    case GANTT_BUCKET.DAY:
      return d.startOf('day');
    case GANTT_BUCKET.WEEK:
      return d.startOf('week');
    case GANTT_BUCKET.QUARTER:
      return d.startOf('month').month(Math.floor(d.month() / 3) * 3);
    case GANTT_BUCKET.YEAR:
      return d.startOf('year');
    default:
      return d.startOf('month');
  }
};

const nextOf = (d: dayjs.Dayjs, bucket: GanttBucketType): dayjs.Dayjs => {
  switch (bucket) {
    case GANTT_BUCKET.DAY:
      return d.add(1, 'day');
    case GANTT_BUCKET.WEEK:
      return d.add(1, 'week');
    case GANTT_BUCKET.QUARTER:
      return d.add(3, 'month');
    case GANTT_BUCKET.YEAR:
      return d.add(1, 'year');
    default:
      return d.add(1, 'month');
  }
};

const labelOf = (d: dayjs.Dayjs, bucket: GanttBucketType): { label: string; group: string } => {
  switch (bucket) {
    case GANTT_BUCKET.DAY:
      return { label: d.format('DD'), group: d.format('YYYY.MM') };
    case GANTT_BUCKET.WEEK:
      return { label: d.format('MM.DD'), group: d.format('YYYY') };
    case GANTT_BUCKET.QUARTER:
      return { label: `Q${Math.floor(d.month() / 3) + 1}`, group: d.format('YYYY') };
    case GANTT_BUCKET.YEAR:
      return { label: d.format('YYYY'), group: '' };
    default:
      return { label: d.format('MM'), group: d.format('YYYY') };
  }
};

/** from 이 속한 칸부터 to 가 속한 칸까지 (양끝 포함) */
export const buildBuckets = (bucket: GanttBucketType, from: Date, to: Date): GanttBucket[] => {
  const result: GanttBucket[] = [];
  const last = dayjs(to);
  let cursor = floorTo(dayjs(from), bucket);
  if (!cursor.isValid() || !last.isValid()) return result;
  while (!cursor.isAfter(last) && result.length < MAX_BUCKETS) {
    const next = nextOf(cursor, bucket);
    result.push({
      key: cursor.format('YYYY-MM-DD'),
      ...labelOf(cursor, bucket),
      start: cursor.toDate(),
      end: next.toDate(),
    });
    cursor = next;
  }
  return result;
};

/** 상단 그룹 헤더 — 연속된 같은 group 을 묶어 colSpan 을 만든다 */
export const groupBuckets = (buckets: GanttBucket[]): { label: string; span: number }[] => {
  const groups: { label: string; span: number }[] = [];
  for (const b of buckets) {
    const last = groups[groups.length - 1];
    if (last && last.label === b.group) last.span += 1;
    else groups.push({ label: b.group, span: 1 });
  }
  return groups;
};

/** 막대 전체 구간 — 가장 이른 시작 ~ 가장 늦은 종료. 막대가 없으면 fallback */
export const spanRange = (spans: GanttSpan[], fallback: GanttSpan): GanttSpan => {
  let start: Date | undefined;
  let end: Date | undefined;
  for (const s of spans) {
    if (!start || s.start < start) start = s.start;
    if (!end || s.end > end) end = s.end;
  }
  return start && end ? { start, end } : fallback;
};

export const getStartOfWeekSunday = (date: Date): Date => {
  const result = date;
  const day = result.getDay();
  const diff = result.getDate() - day + (day === 0 ? -6 : 1);
  result.setDate(diff);
  return result;
};

export const getEndOfWeekSunday = (date: Date): Date => {
  const result = date;
  const day = result.getDay();
  const diff = result.getDate() - day + (day === 0 ? -6 : 1);
  result.setDate(diff);
  const monday = new Date(result.setDate(diff));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return sunday;
};

/** 축 칸 목록 — 막대 최소 시작 ~ 최대 종료 (막대 없으면 fallback, 기본 올해 1/1 ~ 12/31). 화면(GanttGrid)·엑셀이 같은 축을 쓴다 */
export const buildNewAxis = (
  spans: GanttLabel[] | undefined,
  bucket: GanttBucketType
): GanttBucket[] => {
  const result: GanttBucket[] = [];
  if (!spans) return result;
  for (const s of spans) {
    const test001 = String(s.COL_DATE).substring(0, 4);
    const test002 = String(s.COL_DATE).substring(4, 6);
    const test003 = String(s.COL_DATE).substring(6, 8);
    if (bucket === GANTT_BUCKET.WEEK) {
      const sdtDate = new Date(Number(test001), Number(test002) - 1, Number(test003));
      result.push({
        key: test001 + '-' + test002 + '-' + test003,
        label: String(s.COL_LABEL),
        group: String(s.COL_GROUP),
        start: sdtDate,
        end: getEndOfWeekSunday(sdtDate),
      });
    }

    if (bucket === GANTT_BUCKET.MONTH) {
      const sDate = new Date(Number(test001), Number(test002) - 1, 1);
      const edtDate = new Date(Number(test001), Number(test002) - 1, Number(test003));
      result.push({
        key: test001 + '-' + test002 + '-' + test003,
        label: String(s.COL_LABEL),
        group: String(s.COL_GROUP),
        start: sDate,
        end: edtDate,
      });
    }
    if (bucket === GANTT_BUCKET.DAY) {
      const sDate = new Date(Number(test001), Number(test002) - 1, Number(test003));
      const eDate = new Date(Number(test001), Number(test002) - 1, Number(test003));
      eDate.setDate(eDate.getDate() + 1);
      result.push({
        key: test001 + '-' + test002 + '-' + test003,
        label: String(s.COL_LABEL),
        group: String(s.COL_GROUP),
        start: sDate,
        end: eDate,
      });
    }
  }
  return result;
};

export const buildAxis = (
  spans: GanttSpan[],
  bucket: GanttBucketType,
  fallback?: GanttSpan
): GanttBucket[] => {
  const year = new Date().getFullYear();
  const all = spanRange(
    spans,
    fallback ?? { start: new Date(year, 0, 1), end: new Date(year, 11, 31) }
  );
  return buildBuckets(bucket, all.start, all.end);
};

/** 날짜 → 축 위치 (칸 수 단위 실수. 0 = 첫 칸 시작, buckets.length = 마지막 칸 끝. 축 밖은 양끝으로 클램프) */
export const bucketOffset = (buckets: GanttBucket[], date: Date): number => {
  if (buckets.length === 0) return 0;
  const t = date.getTime();
  if (t <= buckets[0].start.getTime()) return 0;
  const lastBucket = buckets[buckets.length - 1];
  if (t >= lastBucket.end.getTime()) return buckets.length;
  const i = buckets.findIndex(b => t >= b.start.getTime() && t <= b.end.getTime());
  if (i < 0) return 0;
  const b = buckets[i];
  return i + (t - b.start.getTime()) / (b.end.getTime() - b.start.getTime());
};

/** 포함 종료일 → 배타 종료 (다음 날 0시) */
export const exclusiveEnd = (end: Date): Date => dayjs(end).add(1, 'day').startOf('day').toDate();

/** 막대가 시작하는 칸 index (축 밖은 양끝으로 클램프 — 라벨은 이 칸에 적는다). 빈 축 = -1 */
export const startBucketIndex = (buckets: GanttBucket[], span: GanttSpan): number =>
  buckets.length === 0
    ? -1
    : Math.min(Math.floor(bucketOffset(buckets, span.start)), buckets.length - 1);

/** 막대가 끝나는 칸 index (포함 종료 — 시작 칸 이상, 마지막 칸 이하). 빈 축 = -1 */
export const endBucketIndex = (buckets: GanttBucket[], span: GanttSpan): number => {
  const start = startBucketIndex(buckets, span);
  if (start < 0) return -1;
  const end = Math.ceil(bucketOffset(buckets, exclusiveEnd(span.end))) - 1;
  return Math.max(start, Math.min(end, buckets.length - 1));
};

/**
 * 겹치는 막대를 아래 줄로 내린다 — 같은 행 안에서 시작순으로 첫 빈 줄에 배치.
 *   반환 lanes[i] = i 번째 막대의 줄 index (0 = 첫 줄), laneCount = 줄 수 (최소 1).
 *   종료일을 포함 종료로 보므로 앞 막대 종료일 = 뒤 막대 시작일이면 겹친다(다음 줄).
 */
export const packLanes = (spans: GanttSpan[]): { lanes: number[]; laneCount: number } => {
  const order = spans
    .map((_, i) => i)
    .sort((a, b) => spans[a].start.getTime() - spans[b].start.getTime());
  const laneEnds: number[] = [];
  const lanes = new Array<number>(spans.length).fill(0);
  for (const i of order) {
    const s = spans[i];
    const startT = s.start.getTime();
    let lane = laneEnds.findIndex(endT => endT <= startT);
    if (lane < 0) {
      lane = laneEnds.length;
      laneEnds.push(0);
    }
    laneEnds[lane] = Math.max(exclusiveEnd(s.end).getTime(), startT);
    lanes[i] = lane;
  }
  return { lanes, laneCount: Math.max(1, laneEnds.length) };
};

/** 줄별 막대 목록 — 반환[k] = k 번째 줄의 막대(입력 순서). 막대가 없어도 빈 줄 하나 (행은 남긴다) */
export const splitLanes = <T extends GanttSpan>(spans: T[]): T[][] => {
  const { lanes, laneCount } = packLanes(spans);
  const result: T[][] = Array.from({ length: laneCount }, () => []);
  spans.forEach((s, i) => result[lanes[i]].push(s));
  return result;
};

/** '#RGB' / '#RRGGBB' 배경이 어두우면 true (막대 글자색 흰색 전환용). 파싱 불가 = false */
export const isDarkColor = (hex: string): boolean => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const h = m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1];
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b < 140;
};

// 'YYYYMMDD' 8자리는 dayjs 가 그대로 못 읽어 'YYYY-MM-DD' 로 펼친다
const parseGridDate = (value: string | number | Date) =>
  dayjs(
    typeof value === 'string' && /^\d{8}$/.test(value)
      ? `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`
      : value
  );

export const formatSopDate = (value: string | undefined): string => {
  if (value == null || value === '') return '';
  if (typeof value === 'boolean') return String(value);
  const parsed = parseGridDate(value);
  return parsed.isValid() ? parsed.format('YYYY.MM.DD') : String(value);
};
