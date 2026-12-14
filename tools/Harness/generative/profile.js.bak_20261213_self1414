// 실효 프로필 계산 모듈(개선안 20261208230513_SELF, 2026-12-08)
//   근거 = Doc/VM_MULTI_PROJECT_PLAN_20261202.md 3.9.4 표(253~264줄)와 266줄 '등급은 항목별로 덮어쓸 수 있음'
//   effective(scale, overrides, opts) → 항목별 { grade, value, source, why }
//     source: scale = 규모 등급 그대로 · override = 항목별 덮어쓰기 · regulation = 규제 하한으로 올림
//   규제 하한: GMP 면 audit 를 L 이상으로 올림(덮어쓰기로 낮춰도 하한 적용)
//   기준값은 결정 D16 확정 전 권장안 초안. 표를 바꾸려면 opts.table 로 넘김
'use strict';

const GRADES = ['S', 'M', 'L', 'E'];
const GRADE_NAME = { S: '소규모', M: '중소', L: '중견', E: '엔터프라이즈' };

// 3.9.4 표(항목 키 → 등급별 값)
const TABLE = {
  orgKey: { label: '조직 키', S: '회사 1', M: '회사 1 + 사업장 n', L: '회사 n + 사업장 n', E: '그룹·법인·사업장, 테넌트' },
  auth: { label: '권한', S: '역할(메뉴)', M: '역할 + 버튼', L: '역할 + 버튼 + 데이터 범위(사업장)', E: '위 + 직무 분리, 위임, 결재선' },
  approval: { label: '결재', S: '없음', M: '단순 승인', L: '다단계 결재', E: '결재 엔진, 외부 결재 연동' },
  audit: { label: '이력·감사', S: '등록·수정 칸', M: '+ 변경 이력 표', L: '+ 감사 로그, 개인정보 접근 기록', E: '+ 전자서명, 보존 정책' },
  i18n: { label: '다국어·통화', S: '고정', M: '선택', L: '다국어', E: '다국어 + 다통화 + 시간대' },
  codeScheme: { label: '코드·번호 체계', S: '단순 코드', M: '공통 코드 그룹', L: '번호 규칙 엔진', E: '위 + 법인별 체계' },
  interface: { label: '인터페이스', S: '엑셀 업로드', M: '+ 파일 연동', L: '+ API 연동, 배치', E: '+ 메시지 큐, ERP·PLM·설비 연동' },
  screen: { label: '화면', S: '단일 그리드, 기본 CRUD', M: '마스터-디테일, 팝업', L: '복합 레이아웃, 개인화, 대시보드', E: '위 + 화면 메타 구동(권한·컬럼 동적), 대량 처리' },
  perf: { label: '성능·운영', S: '기본 인덱스', M: '조회 인덱스 설계', L: '이력 분리, 보관 정책', E: '파티셔닝, 아카이빙, 읽기 분리, 모니터링' },
  test: { label: '시험', S: 'CRUD', M: '+ 권한', L: '+ 대량 데이터, 동시성', E: '+ 부하, 장애 복구' },
};

// 규제별 항목 하한(규제 → { 항목: 최소 등급 })
const REG_FLOORS = {
  GMP: { audit: 'L' },
};

const rank = g => GRADES.indexOf(String(g || '').toUpperCase());
const norm = g => { const r = rank(g); return r >= 0 ? GRADES[r] : null; };

function effective(scale, overrides, opts) {
  const o = opts || {}; const table = o.table || TABLE;
  const base = norm(scale);
  if (!base) throw new Error(`규모 등급 값 오류: ${scale} (허용 ${GRADES.join(', ')})`);
  const ov = overrides || {};
  for (const k of Object.keys(ov)) {
    if (!table[k]) throw new Error(`덮어쓰기 항목 없음: ${k}`);
    if (!norm(ov[k])) throw new Error(`덮어쓰기 등급 값 오류: ${k}=${ov[k]}`);
  }
  const regs = (Array.isArray(o.regulation) ? o.regulation : o.regulation ? [o.regulation] : [])
    .map(r => String(r).toUpperCase()).filter(r => r && r !== '없음' && r !== 'NONE');
  const items = {};
  for (const k of Object.keys(table)) {
    let grade = base; let source = 'scale'; let why = `규모 등급 ${base}`;
    if (ov[k] != null) { grade = norm(ov[k]); source = 'override'; why = `덮어쓰기 ${k}=${grade}`; }
    for (const r of regs) {
      const floor = (REG_FLOORS[r] || {})[k];
      if (floor && rank(grade) < rank(floor)) { grade = floor; source = 'regulation'; why = `규제 ${r} 하한 ${floor}(${why} → ${floor})`; }
    }
    items[k] = { label: table[k].label, grade, value: table[k][grade], source, why };
  }
  return { scale: base, scaleName: GRADE_NAME[base], regulation: regs, items };
}

module.exports = { GRADES, GRADE_NAME, TABLE, REG_FLOORS, effective };
