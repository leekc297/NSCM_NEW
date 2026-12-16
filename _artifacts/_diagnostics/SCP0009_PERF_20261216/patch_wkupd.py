import io, re, sys
src, dst = sys.argv[1], sys.argv[2]
t = io.open(src, encoding='utf-8').read()
L = t.split('\n')
def find(i0, i1, pat):
    r = [i for i in range(i0, i1) if re.search(pat, L[i])]
    assert len(r) == 1, (pat, r); return r[0]
TAG = '[E20261216-SCP0009WKUPD]'
# 범위: 주간 저장 프로시저
p0 = find(0, len(L), r'^\s*PROCEDURE P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY\s*$')
p1 = find(p0, len(L), r'END P_SCP0009_SAVE_ANL_SHIP_PLAN_FG_WEEKLY;')
decl = find(p0, p1, r'^\s*V_RTF_FAIL_CNT\s+PLS_INTEGER')
loop = find(p0, p1, r'^\s*FOR CUR IN \(SELECT P_DIVISION_ID\s*$')
u1 = find(loop, p1, r'^\s*UPDATE SCP_ANL_SHIPMENT_PLAN_FG A\s*$')
u2 = find(u1, p1, r'^\s*UPDATE SCP_ANL_SHIPMENT_PLAN_FIX A\s*$')
endl = [i for i in range(u2, p1) if re.search(r"^\s{12}END LOOP;\s*$", L[i])][0]
# u1 바로 앞 주석 3줄 포함 시작, u2 문장 끝(; 로 끝나는 줄) 뒤 주석 블록까지 = endl 직전
seg_start = u1 - 3
assert 'Daily Update' in L[seg_start], L[seg_start]
seg_end = endl - 1
while not L[seg_end].strip(): seg_end -= 1
seg = L[seg_start:seg_end + 1]
segtxt = '\n'.join(seg)
assert segtxt.count('CUR.P_SEQ') == 1 and segtxt.count('CUR.P_LAST_UPDATED_BY') == 2, (segtxt.count('CUR.P_SEQ'), segtxt.count('CUR.P_LAST_UPDATED_BY'))
inner = ['                /* ' + TAG + ' 입력 행 차수, 수정자가 2개 이상일 때만 행마다 반영(종전 방식) */',
         '                IF V_ONE_KEY = \'N\' THEN'] + ['    ' + x if x.strip() else x for x in seg] + ['                END IF;']
after = ['', '            /* ' + TAG + ' 입력 행 차수, 수정자가 1개씩이면 반복이 끝난 뒤 1번 반영.',
         '               종전 방식은 반복마다 쌓인 GT_SCP0009_LAST_INFO 전체로 다시 고쳐 마지막 반복 결과와 같음 */',
         '            IF V_ONE_KEY = \'Y\' THEN'] + \
        [x.replace('CUR.P_SEQ', 'V_ONE_SEQ').replace('CUR.P_LAST_UPDATED_BY', 'V_ONE_USER') for x in seg] + ['            END IF;']
pre = ['            /* ' + TAG + ' 입력 행 차수, 수정자 값 개수 */',
       '            SELECT CASE WHEN COUNT(DISTINCT NVL(P_SEQ, \'/\')) = 1 AND COUNT(DISTINCT NVL(P_LAST_UPDATED_BY, \'/\')) = 1 THEN \'Y\' ELSE \'N\' END',
       '                 , MAX(P_SEQ)',
       '                 , MAX(P_LAST_UPDATED_BY)',
       '              INTO V_ONE_KEY',
       '                 , V_ONE_SEQ',
       '                 , V_ONE_USER',
       '              FROM TABLE(P_SCP0009);', '']
dl = ['        V_ONE_KEY           VARCHAR2(1 CHAR) := \'N\';    /* ' + TAG + ' 입력 행 차수, 수정자가 1개씩이면 Y */',
      '        V_ONE_SEQ           VARCHAR2(4000 CHAR);',
      '        V_ONE_USER          VARCHAR2(4000 CHAR);']
N = L[:decl + 1] + dl + L[decl + 1:loop] + pre + L[loop:seg_start] + inner + L[seg_end + 1:endl + 1] + after + L[endl + 1:]
io.open(dst, 'w', encoding='utf-8', newline='\n').write('\n'.join(N))
print('lines', len(L), '->', len(N), 'seg', seg_start + 1, seg_end + 1, 'loop', loop + 1, 'endloop', endl + 1)
