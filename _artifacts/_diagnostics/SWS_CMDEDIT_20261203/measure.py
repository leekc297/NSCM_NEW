"""session_work_scan 처음부터 읽기 소요, cmd_edits 합, 명령 편집 목록 기록. 상태·결과는 임시 폴더에만 씀
사용: python measure.py <session_work_scan.py 경로> <결과 json>"""
import importlib.util, json, os, sys, tempfile, time

src, outp = sys.argv[1], sys.argv[2]
spec = importlib.util.spec_from_file_location('sws_m', src)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
td = tempfile.mkdtemp(prefix='sws_m_')
m.STATE = os.path.join(td, 'state.json')
m.OUT_DEF = os.path.join(td, 'out.json')
t0 = time.time()
recs = m.read_sessions(7)
r = m.build(recs, 7, 8, m.load_areas())
el = time.time() - t0
cmd = [[x['id'], e[0], e[1]] for x in recs for e in x.get('edlog', []) if e[2:] == ['cmd']]
res = {'sec': round(el, 2), 'sessions_read': r.get('sessions_read'), 'cmd_edits_sum': sum(g['cmd_edits'] for g in r['areas']),
       'edlog_cmd': len(cmd), 'unresolved_cmds': r.get('unresolved_cmds'), 'cmd': cmd, 'REC_V': m.REC_V}
json.dump(res, open(outp, 'w', encoding='utf-8'), ensure_ascii=False)
print({k: v for k, v in res.items() if k != 'cmd'})
