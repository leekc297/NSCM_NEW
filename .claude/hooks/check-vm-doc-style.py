# check-vm-doc-style.py — PostToolUse(Write|Edit|MultiEdit) 실행 hook. 막지 않고 알리기만 함
# 2026-11-27 개선안 20261126172039_SELF(L4 원장 20261125000616_VISION 단계 3) · 사용자 승인 2026-11-27 10:26 "hook 추가 승인"
#   tools/VibeManager/*.js 를 고친 직후, 이번 편집 직전 내용과 직후 내용의 문장 규칙 위반(tools/Docs/doc_style.py scan)을 비교해
#   새로 생긴 위반이 있으면 additionalContext 로 Claude 에 알림. 종료 코드 항상 0(작업을 막지 않음)
#   편집 직전 내용: Edit = 지금 파일에서 new_string 을 old_string 으로 되돌림(replace_all 반영), MultiEdit = edits 를 뒤에서부터 되돌림,
#   Write = git HEAD 판(없으면 빈 파일). 되돌리기가 맞지 않으면(new_string 을 찾지 못함) HEAD 판으로 비교
#   끄기 = .claude/settings.json PostToolUse 에서 이 줄 삭제
# 2026-12-14 개선안 20261210200115_SELF: 같은 편집 직후 고친 파일 1개의 정의 안 된 이름(no-undef)도 검사해 같은 출력에 붙임
#   검사 본체 = tools/VibeManager/selfcheck-s1.js --undef <파일>. harness.json orch.selfUndefCheck 가 true 일 때만 검사
#   이 검사만 끄기 = main 의 undef_lines 호출 줄 삭제
import collections, io, json, os, re, subprocess, sys, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
VM_JS = re.compile(r'(?:^|/)tools/VibeManager/([^/]+\.js)$', re.I)


def head_text(rel):
    r = subprocess.run(['git', 'show', f'HEAD:{rel}'], cwd=ROOT, capture_output=True, timeout=10)
    return r.stdout.decode('utf-8', 'replace') if r.returncode == 0 else ''


def before_text(tool, ti, now, rel):
    if tool == 'Edit':
        old, new = ti.get('old_string') or '', ti.get('new_string') or ''
        if new and new in now:
            return now.replace(new, old) if ti.get('replace_all') else now.replace(new, old, 1)
        return head_text(rel)
    if tool == 'MultiEdit':
        t = now
        for e in reversed(ti.get('edits') or []):
            old, new = e.get('old_string') or '', e.get('new_string') or ''
            if not new or new not in t:
                return head_text(rel)
            t = t.replace(new, old) if e.get('replace_all') else t.replace(new, old, 1)
        return t
    return head_text(rel)


def rows_of(scan, text, name):
    with tempfile.TemporaryDirectory() as td:
        p = os.path.join(td, name)
        with open(p, 'w', encoding='utf-8', newline='') as f:
            f.write(text)
        return scan(p)[0]


def undef_lines(fp, rel):
    """고친 파일 1개의 정의 안 된 이름 알림 줄. 검사기가 건너뛰면(설정 꺼짐, eslint 없음) 빈 목록"""
    try:
        r = subprocess.run(['node', os.path.join(ROOT, 'tools', 'VibeManager', 'selfcheck-s1.js'), '--undef', fp],
                           cwd=ROOT, capture_output=True, timeout=8)
        if r.returncode != 0:
            return [f'[정의 안 된 이름] hook 검사 못함: {r.stderr.decode("utf-8", "replace").strip()[-200:]}']
        hits = json.loads(r.stdout.decode('utf-8', 'replace'))['hits']
    except Exception as e:
        return [f'[정의 안 된 이름] hook 검사 못함: {e}']
    if not hits:
        return []
    out = [f'[정의 안 된 이름] {rel} {len(hits)}건. 막지 않음. 실행되는 순간 ReferenceError 가 남. 선언이 주석에 묻혔는지 확인']
    for h in hits[:10]:
        out.append(f"  '{h['name']}' {', '.join(str(n) for n in h['lines'][:5])}줄")
    return out


def emit(lines):
    if lines:
        print(json.dumps({'hookSpecificOutput': {'hookEventName': 'PostToolUse', 'additionalContext': '\n'.join(lines)}}, ensure_ascii=False))


def main():
    undef = []
    try:
        data = json.loads(sys.stdin.buffer.read().decode('utf-8', 'replace') or '{}')
        tool = data.get('tool_name') or ''
        ti = data.get('tool_input') or {}
        fp = str(ti.get('file_path') or '').replace('\\', '/')
        m = VM_JS.search(fp)
        if not m or not os.path.isfile(fp):
            return 0
        rel = f'tools/VibeManager/{m.group(1)}'
        undef = undef_lines(fp, rel)
        sys.path.insert(0, os.path.join(ROOT, 'tools', 'Docs'))
        from doc_style import scan
        now = io.open(fp, encoding='utf-8', errors='replace', newline='').read()
        after = rows_of(scan, now, m.group(1))
        before = rows_of(scan, before_text(tool, ti, now, rel), m.group(1))
        key = lambda r: (r[2], r[3], r[5])
        left = collections.Counter(key(r) for r in before)
        new = []
        for r in after:
            k = key(r)
            if left[k] > 0:
                left[k] -= 1
            else:
                new.append(r)
        if not new:
            emit(undef)
            return 0
        lines = [f'[문장 규칙 경고] {rel} 이번 편집으로 문장 위반 {len(before)} → {len(after)}건, 새 위반 {len(new)}건. 막지 않음. '
                 f'규칙 tools/VibeManager/rules/50_DOC_STYLE.md']
        for r in new[:10]:
            lines.append(f'  {r[1]} {r[2]}: …{r[3]}… ({r[4][:60]})')
        emit(undef + lines)
        return 0
    except Exception as e:  # 검사 실패로 작업을 막지 않는다
        emit(undef + [f'[문장 규칙 경고] hook 검사 못함: {e}'])
        return 0


if __name__ == '__main__':
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass
    sys.exit(main())
