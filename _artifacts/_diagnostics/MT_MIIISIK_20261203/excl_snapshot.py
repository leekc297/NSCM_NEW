"""전 화면 대조표 parse_mapping 결과의 상태·제외 행 스냅샷 (20261202063739_SELF_2 반영 전후 비교)
사용: python excl_snapshot.py <출력.json>"""
import sys, os, json, glob, importlib.util
out = sys.argv[1]
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
sys.argv = ['mapping_trace.py', '--selftest']
spec = importlib.util.spec_from_file_location('mt', os.path.join(root, 'tools', 'Harness', 'verify', 'mapping_trace.py'))
mt = importlib.util.module_from_spec(spec); spec.loader.exec_module(mt)
res = {}
files = glob.glob(os.path.join(root, 'nscm-fe', '**', '__asis-mapping__.md'), recursive=True)
for f in files:
    page = os.path.dirname(f)
    rows, _ = mt.parse_mapping(page)
    rel = os.path.relpath(f, root).replace('\\', '/')
    for r in rows:
        res[f"{rel}:{r['line']}"] = {'status': r['status'], 'excl': mt.is_excl(r)}
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False)
print(f"files {len(files)} rows {len(res)} excl {sum(v['excl'] for v in res.values())}")
