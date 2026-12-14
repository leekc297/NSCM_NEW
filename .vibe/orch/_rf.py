import re
P='tools/Harness/verify/set_harness_flag.py'
s=open(P,encoding='utf-8').read()
lines=s.split('\n')
i=next(k for k,l in enumerate(lines) if l.startswith("    'orch.autoImproveOnStop'"))
assert lines[i+1]=='}'
lines[i+1:i+1]=["    'orch.roleEnabled': ('VMO Role 적용(역할 작업 실행, Role BATCH JOB)', True),  # 2026-12-10 사용자 지시 'ROLE 적용 멈춤을 설정에서 켜고 끄기'. 함께 바꾸는 값 = LINKED",
"}","",
"# 2026-12-10 키를 켜고 끌 때 같이 반대로 바꾸는 키와 뒤따라 실행할 명령. orch.roleEnabled 켬 = orch.roleBatchPark 끔 + 보관한 Role 요청을 줄로 되돌림, 끔 = 보관 켬 + 줄의 Role 요청 보관",
"LINKED = {",
"    'orch.roleEnabled': ('orch.roleBatchPark', ['node', os.path.join(os.path.dirname(PATH), '..', 'VibeManager', 'scripts', 'role_batch_park.js')], 'release', 'park'),"]
s='\n'.join(lines)
s=s.replace("import re\nimport sys","import re\nimport subprocess\nimport sys",1)
a="    print(f\"{'끔 → 켬' if on else '켬 → 끔'}. \" + describe(json.loads(out), key))\n"
assert s.count(a)==1
s=s.replace(a,a+"    if key in LINKED:\n        return run_linked(key, on)\n")
b="def selftest():\n"
assert s.count(b)==1
s=s.replace(b,'''def get_any(cfg, key):
    o = cfg.get('orch') if isinstance(cfg.get('orch'), dict) else {}
    return o.get(key[5:]) if key.startswith('orch.') else cfg.get(key)


def run_linked(key, on):
    """LINKED 키: 짝 키를 반대 값으로 쓰고 뒤따르는 명령 실행. 오류면 3"""
    pair, cmd, on_arg, off_arg = LINKED[key]
    raw = open(PATH, encoding='utf-8-sig').read()
    if get_any(json.loads(raw), pair) is not (not on):
        out = apply_text(raw, pair, not on)
        if out is None:
            print(f'[ERROR] harness.json 에 {pair} 키가 없음')
            return 3
        with open(PATH, 'w', encoding='utf-8', newline='') as f:
            f.write(out)
    print(f"함께 바꿈: {pair} = {'끔' if on else '켬'}")
    root = os.path.abspath(os.path.join(os.path.dirname(PATH), '..', '..'))
    try:
        r = subprocess.run(cmd + [on_arg if on else off_arg, '--root', root], capture_output=True, text=True, encoding='utf-8', timeout=60)
        print((r.stdout or '').strip() or (r.stderr or '').strip())
        if r.returncode != 0:
            print(f'[ERROR] {os.path.basename(cmd[-1])} 종료 코드 {r.returncode}')
            return 3
    except (OSError, subprocess.SubprocessError) as e:
        print(f'[ERROR] {os.path.basename(cmd[-1])} 실행 실패: {e}')
        return 3
    return 0


'''+b,1)
c="    print('SELFTEST ' + ('OK' if ok else 'FAIL'))"
assert s.count(c)==1
s=s.replace(c,"    chk('Role 적용 키 = 보관 키와 짝, 기본 켬', find_key('orch.roleEnabled') == 'orch.roleEnabled' and LINKED['orch.roleEnabled'][0] == 'orch.roleBatchPark' and get({}, 'orch.roleEnabled') is True)\n"+c)
open(P,'w',encoding='utf-8',newline='').write(s)
print('py ok')
