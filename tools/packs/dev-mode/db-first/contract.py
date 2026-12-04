#!/usr/bin/env python3
# db-first 팩 계약(devMode). 2026-12-04 VMO 20261204080747_SELF
#   python tools/packs/dev-mode/db-first/contract.py [--json]
# scope() = harness.json repairScope, allowed_targets(scope) = pack.json scopes 표. contract.js 와 같은 표를 읽음
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))


def _read_json(path):
    with open(path, 'r', encoding='utf-8-sig') as f:
        return json.load(f)


def pack():
    return _read_json(os.path.join(HERE, 'pack.json'))


def scope(project=None):
    """작업 모드 이름. project = 설정 파일 경로(없으면 pack.json scope_source). 표에 없으면 None(미검증)"""
    p = pack()
    src = p['scope_source']
    path = project or os.path.join(ROOT, src['file'])
    if not os.path.isfile(path):
        return None
    try:
        val = _read_json(path).get(src['key'])
    except (ValueError, OSError):
        return None
    return val if val in p['scopes'] else None


def allowed_targets(scope_name=None):
    """{edit:[], guideOnly:[]}. scope_name 이 없으면 scope() 값. 표에 없으면 None(미검증)"""
    name = scope_name if scope_name is not None else scope()
    row = pack()['scopes'].get(name) if name else None
    if row is None:
        return None
    return {'edit': list(row['edit']), 'guideOnly': list(row['guideOnly'])}


allowedTargets = allowed_targets


def snapshot(project=None):
    s = scope(project)
    return {
        'scope': s,
        'allowedTargets': allowed_targets(s) if s else None,
        'byScope': {k: allowed_targets(k) for k in sorted(pack()['scopes'])},
        'unknown': allowed_targets('__NONE__'),
    }


if __name__ == '__main__':
    out = snapshot(sys.argv[2] if len(sys.argv) > 2 and sys.argv[1] == '--project' else None)
    sys.stdout.write(json.dumps(out, ensure_ascii=False, sort_keys=True) + '\n')
