"""사내 시험용 사본 생성(본 프로시저는 건드리지 않음).
PRE  = 557행 문장 직전(554행)까지만 실행하고 끝냄 → 557행 문장 변형을 같은 트랜잭션에서 잼
FULL = 11b ~ 정리(771 ~ 801행)와 COMMIT(810행)을 뺀 사본 → GT_PSIP_TMP 최종 상태를 남기고 ROLLBACK
사용: python 04_build_copies.py <원문 파일> <접미>"""
import os, sys
D = os.path.dirname(os.path.abspath(__file__))
src_file, suffix = sys.argv[1], sys.argv[2]
L = open(os.path.join(D, src_file), encoding='utf-8', newline='').read().split('\n')
def ln(i): return L[i-1].rstrip('\r')
def find(pred, start=1):
    for i in range(start, len(L)+1):
        if pred(ln(i)): return i
    raise SystemExit('not found')
assert ln(1).strip() == 'PROCEDURE         PR_SCP_ANL_PSI_PRODUCTION'
i_pn = find(lambda s: "V_PROGRAM_NAME  VARCHAR2(150 CHAR) := 'PR_SCP_ANL_PSI_PRODUCTION';" in s)
i_fill = find(lambda s: '전체 measure 일별 bucket NULL을 0으로 채우기' in s)
i_11b = find(lambda s: '11b. SCP_ANL_PSI_PRODUCTION 삭제' in s) - 1
i_txn = find(lambda s: s.strip() == '/* TXN LOG */')
i_commit = find(lambda s: s.strip() == 'COMMIT;', i_txn)
base = list(L)
base[0] = base[0].replace('PR_SCP_ANL_PSI_PRODUCTION', 'PR_SCP_ANL_PSI_PRODUCTION_' + suffix)
base[i_pn-1] = base[i_pn-1].replace("'PR_SCP_ANL_PSI_PRODUCTION'", "'PR_SCP_ANL_PSI_PRODUCTION_PERF1210'")
# FULL
full = [s for k, s in enumerate(base, 1) if not (i_11b <= k < i_txn) and k != i_commit]
open(os.path.join(D, 'COPY_%s_FULL.sql' % suffix), 'w', encoding='utf-8', newline='').write('\n'.join(full).replace('PR_SCP_ANL_PSI_PRODUCTION_' + suffix, 'PR_SCP_ANL_PSI_PRODUCTION_' + suffix + 'F', 1))
# PRE
pre = base[:i_fill-1] + ['    END;', '    O_RETURN := 1;', 'END;']
open(os.path.join(D, 'COPY_%s_PRE.sql' % suffix), 'w', encoding='utf-8', newline='').write('\n'.join(pre).replace('PR_SCP_ANL_PSI_PRODUCTION_' + suffix, 'PR_SCP_ANL_PSI_PRODUCTION_' + suffix + 'P', 1))
print('fill line', i_fill, '11b', i_11b, 'txn', i_txn, 'commit', i_commit, 'full lines', len(full), 'pre lines', len(pre))
