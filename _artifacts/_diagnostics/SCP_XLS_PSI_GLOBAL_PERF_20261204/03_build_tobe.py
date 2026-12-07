"""PR_SCP_XLS_PSI_GLOBAL TOBE 생성 [E20261204-LINELOAD]
4727줄 INSERT 의 인라인 뷰 B(#LineLoad, 4772 ~ 4837줄)를 GT_XGLS_LINELOAD 에 먼저 담고 조인으로 바꿈.
사용: python 03_build_tobe.py [출력 이름(기본 PR_SCP_XLS_PSI_GLOBAL)]  → <이름>.TOBE.sql
출력 이름을 주면 PROCEDURE 이름도 그 이름으로 바꿈(사내 시험용 사본)"""
import os, sys
D = os.path.dirname(os.path.abspath(__file__))
NAME = sys.argv[1] if len(sys.argv) > 1 else 'PR_SCP_XLS_PSI_GLOBAL'
src = open(os.path.join(D, 'PR_SCP_XLS_PSI_GLOBAL.ASIS.sql'), encoding='utf-8', newline='').read()
L = src.split('\n')
NL = '\r'


def ln(i):
    return L[i - 1].rstrip('\r')


assert ln(4727).strip() == 'INSERT', ln(4727)
assert ln(4772).strip() == ', (SELECT /* DISTINCT */', ln(4772)
assert ln(4837).strip().startswith(')') and '#LineLoad' in ln(4837), ln(4837)
assert ln(4838).strip().startswith(', GT_XGLB_MEASURE'), ln(4838)
assert src.count('[E20261204-LINELOAD]') == 0

inner = []
for i in range(4773, 4837):
    s = ln(i)
    inner.append(s[9:] if s.startswith(' ' * 9) else s)
pre = [
    '        /* [E20261204-LINELOAD] 인라인 뷰 B(#LineLoad)를 바깥 GT_XGLB_PSI_GLOBAL_AUTO 행마다 다시 계산하던 계획',
    '           (클라우드 81 MA 회차 소요의 79 ~ 82%) → AS-IS #LineLoad 처럼 임시 테이블에 한 번 담고 조인함.',
    '           GT_XGLS_LINELOAD 는 칸 13개가 B 와 같고, PR_SCP_XLS_PSI_GLOBAL_S 가 시작할 때 DELETE 후 다시 채움 */',
    '        DELETE',
    '          FROM GT_XGLS_LINELOAD;',
    '',
    '        INSERT',
    '          INTO GT_XGLS_LINELOAD',
    '             ( DIVISION_ID',
    '             , SCM_SITE_ID',
    '             , OPERATION_GROUP',
    '             , OPERATION_ID',
    '             , LINE_ID',
    '             , MEASURE',
    '             , QTY',
    '             , CAPA_TACT',
    '             , WORKING_TIME',
    '             , YYYYMMDD',
    '             , ISO_YYYYWW',
    '             , TIME_TERM',
    '             , WEEK_COLUMN',
    '             )',
    '        SELECT /* DISTINCT */',
] + inner + ['        ;', '']
HIST = ' * 2026.12.04   ZIONEX       속도 개선 [E20261204-LINELOAD] : 생산 부하(#LineLoad)를 임시 테이블 GT_XGLS_LINELOAD 에 한 번 담고 조인함. 바깥 행마다 생산 계획을 다시 읽던 계획 제거'
hi = [i for i in range(1, 200) if ln(i).startswith(' * 2026.11.13   ZIONEX')]
assert hi == [112, 113], hi
hi = [hi[-1]]
head = [ln(i) for i in range(1, hi[0] + 1)] + [HIST] + [ln(i) for i in range(hi[0] + 1, 4727)]
out = head + pre + [ln(i) for i in range(4727, 4772)] + \
      ['             , GT_XGLS_LINELOAD        B   /* #LineLoad [E20261204-LINELOAD] */'] + \
      [ln(i) for i in range(4838, len(L) + 1)]
txt = '\r\n'.join(out)
if NAME != 'PR_SCP_XLS_PSI_GLOBAL':
    first = out[0]
    assert first.split()[-1] == 'PR_SCP_XLS_PSI_GLOBAL', first
    txt = txt.replace(first, first.replace('PR_SCP_XLS_PSI_GLOBAL', NAME), 1)
open(os.path.join(D, NAME + '.TOBE.sql'), 'w', encoding='utf-8', newline='').write(txt)
print(NAME, 'lines', len(out), 'marker', txt.count('[E20261204-LINELOAD]'))
