"""묶음2 E2E lib 자리표시 60행 대상 줄 출력 (개선안 20261202234727_SELF)"""
import csv, re, sys, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..'))
CSV = os.path.join(ROOT, 'Doc', 'vm_multi_project', 'p3', 'tpl_code_deferred.csv')
SID = re.compile(r'\b(?:(?:DEMO|DMF|DM|FDM|FM|FPC|FP|GSD|MM|NLE|NMM|NPP|NSD|SCM|SCP|SSP)\d{3,}|GSCM_[A-Z]+)\b')
FE = re.compile(r'nscm-(?:fe|be)')
DB = re.compile(r'ZIOUI1|ZIOUI|GSCM_DEV|NSCM_[A-Z]+|\bSCMDB\b|ORCL', re.I)
out = []
rows = [r for r in csv.DictReader(open(CSV, encoding='utf-8-sig')) if 'E2E/lib' in r['파일']]
for r in rows:
    f = os.path.join(ROOT, r['파일'])
    txt = open(f, encoding='utf-8').read().split('\n')
    out.append(f"## {r['순번']} {r['파일']} | {r['근거 원문']}")
    for i, ln in enumerate(txt, 1):
        kinds = []
        if FE.search(ln): kinds.append('FE')
        if SID.search(ln): kinds.append('SID')
        if DB.search(ln): kinds.append('DB')
        if kinds:
            out.append(f"  {i}:{','.join(kinds)}: {ln.strip()[:220]}")
open(os.path.join(os.path.dirname(__file__), 'scan_out.txt'), 'w', encoding='utf-8').write('\n'.join(out))
print('rows', len(rows), 'lines', len(out))
