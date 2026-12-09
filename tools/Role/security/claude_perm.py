# -*- coding: utf-8 -*-
"""VM Claude 실행 권한, 허용 도구, 차단 규칙 점검.

실행: python tools/Role/security/claude_perm.py [--root C:/Projects/NSCM] [--out Doc/VMO_ROLES/security/claude_perm.csv]

입력
- tools/VibeManager/*.js(test 이름 파일 제외): --permission-mode, permissionMode 기본값 글자, --allowedTools/allowedTools 문자열
  (같은 파일 상수 ALLOWED_TOOLS, READ_TOOLS 등은 값으로 풀어 씀)
- tools/VibeManager/package.json: *PermissionMode 설정 기본값
- .claude/settings*.json: permissions.allow/deny 건수, hooks(PreToolUse) 건수

판정
- bypass: 줄 안 bypassPermissions 또는 --dangerously-skip-permissions 글자 = Y.
  모드 글자 없이 p.permissionMode, paths().permissionMode 를 받는 줄 = 설정 기본값을 따름(package.json 기본값이 bypass 면 Y(설정))
- 위험도: bypass 이고 deny 0건 = high, bypass 이고 deny 1건 이상 = low, bypass 아님 = low
  bypass 모드에서는 --allowedTools 목록이 막지 않고 permissions.deny 와 PreToolUse hook 만 막음
"""
import argparse
import csv
import glob
import json
import os
import re
import sys

MODES = ("bypassPermissions", "acceptEdits", "default", "plan", "dontAsk")
MODE_LIT = re.compile(r"""['"`](%s)['"`]""" % "|".join(MODES))
CONST_DEF = re.compile(r"""^\s*(?:const|let|var)\s+([A-Z_][A-Z0-9_]*TOOLS[A-Z0-9_]*)\s*=\s*(?:'([^']*)'|"([^"]*)"|\[([^\]]*)\])""")
ALLOWED_LIT = re.compile(r"""(?:'--allowedTools'|"--allowedTools"|allowedTools\s*:)\s*,?\s*(?:'([^']*)'|"([^"]*)"|\[([^\]]*)\]|([A-Za-z_.]+(?:\s*\|\|\s*[A-Za-z_.]+)*))""")
INHERIT = re.compile(r"(?:\bp|paths\(\))\.permissionMode")

# 파일 → 실행 경로
PATH_MAP = {
    "orch-improve.js": "반영",
    "orch-replay.js": "반영",
    "workbench.js": "VMU/VMA",
    "chain-runner.js": "VMU/VMA",
    "extension.js": "VMU/VMA",
    "prompt-panel.js": "VMU/VMA",
}


def route_of(name):
    if name in PATH_MAP:
        return PATH_MAP[name]
    if name.startswith("orch") or name in ("vm-tobe-propose.js",):
        return "VMO"
    return "기타"


def is_comment(s):
    t = s.lstrip()
    return t.startswith("//") or t.startswith("*") or t.startswith("/*")


def load_settings(root):
    allow = deny = pre = 0
    files = []
    for f in sorted(glob.glob(os.path.join(root, ".claude", "settings*.json"))):
        try:
            with open(f, encoding="utf-8") as fh:
                d = json.load(fh)
        except Exception as e:  # 깨진 설정은 건수 0으로 두고 파일 이름만 남김
            files.append(os.path.basename(f) + "(읽기 실패 " + type(e).__name__ + ")")
            continue
        p = d.get("permissions") or {}
        a, n = len(p.get("allow") or []), len(p.get("deny") or [])
        h = sum(len(g.get("hooks") or []) for g in (d.get("hooks") or {}).get("PreToolUse") or [])
        allow += a
        deny += n
        pre += h
        files.append("%s(allow %d, deny %d, PreToolUse hook %d)" % (os.path.basename(f), a, n, h))
    return {"allow": allow, "deny": deny, "pre_hooks": pre, "files": files}


def pkg_defaults(root):
    """package.json *PermissionMode 기본값 → [(key, default, line)]"""
    f = os.path.join(root, "tools", "VibeManager", "package.json")
    out = []
    if not os.path.isfile(f):
        return out, f
    with open(f, encoding="utf-8") as fh:
        text = fh.read()
    lines = text.split("\n")
    try:
        d = json.loads(text)
    except Exception:
        return out, f
    conf = (d.get("contributes") or {}).get("configuration") or {}
    confs = conf if isinstance(conf, list) else [conf]
    for c in confs:
        for k, v in (c.get("properties") or {}).items():
            if not k.lower().endswith("permissionmode") or not isinstance(v, dict):
                continue
            ln = 0
            for i, s in enumerate(lines, 1):
                if '"%s"' % k in s:
                    ln = i
                    # 기본값 줄로 옮김
                    for j in range(i, min(i + 8, len(lines))):
                        if '"default"' in lines[j]:
                            ln = j + 1
                            break
                    break
            out.append((k, v.get("default", ""), ln))
    return out, f


def resolve_tools(m, consts):
    if not m:
        return ""
    s1, s2, arr, ident = m.groups()
    if s1 is not None or s2 is not None:
        return s1 if s1 is not None else s2
    if arr is not None:
        return ",".join(re.findall(r"""['"]([^'"]+)['"]""", arr))
    parts = []
    for name in re.split(r"\s*\|\|\s*", ident or ""):
        base = name.split(".")[-1]
        if base in consts:
            parts.append(consts[base])
        else:
            parts.append("<" + name + ">")
    return " || ".join(parts)


def scan(root):
    st = load_settings(root)
    pk, pkf = pkg_defaults(root)
    pkg_mode = next((dv for k, dv, _ in pk if k.endswith("defaultPermissionMode")), "")
    rows = []

    def risk(bypass):
        if bypass.startswith("Y"):
            return "high" if st["deny"] == 0 else "low"
        return "low"

    deny_txt = "Y(deny %d건)" % st["deny"] if st["deny"] else "N(deny 0건)"

    rel_pk = os.path.relpath(pkf, root).replace("\\", "/")
    for k, dv, ln in pk:
        bp = "Y" if dv == "bypassPermissions" else "N"
        rows.append({"file_line": "%s:%d" % (rel_pk, ln), "route": "VMU/VMA", "kind": "설정 기본값",
                     "perm_mode": "%s=%s" % (k, dv), "allowed_tools": "", "bypass": bp,
                     "deny": deny_txt, "pre_hooks": st["pre_hooks"], "risk": risk(bp),
                     "note": "설정 화면에서 바꿀 수 있음"})

    vm = os.path.join(root, "tools", "VibeManager")
    for f in sorted(glob.glob(os.path.join(vm, "*.js"))):
        name = os.path.basename(f)
        if "test" in name.lower():
            continue
        with open(f, encoding="utf-8", errors="replace") as fh:
            lines = fh.read().split("\n")
        consts = {}
        for s in lines:
            m = CONST_DEF.match(s)
            if m:
                if m.group(4) is not None:
                    consts[m.group(1)] = ",".join(re.findall(r"""['"]([^'"]+)['"]""", m.group(4)))
                else:
                    consts[m.group(1)] = m.group(2) if m.group(2) is not None else m.group(3)
        rel = os.path.relpath(f, root).replace("\\", "/")
        for i, s in enumerate(lines, 1):
            if is_comment(s):
                continue
            has_flag = "--permission-mode" in s or "--dangerously-skip-permissions" in s
            has_pm = "permissionMode" in s or "PermissionMode" in s
            modes = MODE_LIT.findall(s) if has_pm or has_flag else []
            inherit = bool(INHERIT.search(s)) and not modes
            tm = ALLOWED_LIT.search(s)
            tools = resolve_tools(tm, consts) if tm else ""
            if not (has_flag or modes or (inherit and has_pm and ("--permission-mode" in s or "mode" in s)) or (tools and (has_pm or "--allowedTools" in s))):
                continue
            if not (has_flag or modes or inherit or tools):
                continue
            src_var = ""
            fm = re.search(r"""['"]--permission-mode['"]\s*,\s*([A-Za-z_]\w*)\s*[,\]]""", s)
            if fm and not modes:
                # 같은 함수 안 앞 20줄에서 변수 정의를 찾아 그 줄의 모드 값을 따름(workbench.js mode 변수)
                var = fm.group(1)
                for j in range(i - 2, max(-1, i - 22), -1):
                    if re.search(r"(?:const|let|var)\s+%s\s*=" % re.escape(var), lines[j]):
                        modes = MODE_LIT.findall(lines[j])
                        src_var = "%s 변수(%s:%d)" % (var, name, j + 1)
                        break
            if "--dangerously-skip-permissions" in s or "bypassPermissions" in modes:
                bp = "Y"
            elif inherit and pkg_mode == "bypassPermissions":
                bp = "Y(설정)"
            else:
                bp = "N"
            mode_txt = ",".join(dict.fromkeys(modes)) if modes else ("설정 defaultPermissionMode=%s" % pkg_mode if inherit else "호출 인자")
            kind = "CLI 인자" if has_flag else ("허용 도구" if tools and not modes else "모드 값")
            note = []
            if src_var:
                note.append("모드 = " + src_var)
            if "opts.permissionMode" in s:
                note.append("호출 인자 opts.permissionMode 가 먼저(.claude/ 대상 반영이면 orch-improve.js:514 가 bypass 를 넘김)" if name == "orch-agent.js" else "호출 인자 opts.permissionMode 가 먼저")
            if "cfg." in s and has_pm:
                note.append("다음 cfg 설정 값, 없으면 글자 기본값")
            if bp.startswith("Y") and tools:
                note.append("bypass 라 허용 도구 목록은 막지 않음")
            rows.append({"file_line": "%s:%d" % (rel, i), "route": route_of(name), "kind": kind,
                         "perm_mode": mode_txt, "allowed_tools": tools[:400], "bypass": bp,
                         "deny": deny_txt, "pre_hooks": st["pre_hooks"], "risk": risk(bp),
                         "note": ", ".join(note)})
    return rows, st


COLS = ["file_line", "route", "kind", "perm_mode", "allowed_tools", "bypass", "deny", "pre_hooks", "risk", "note"]
HEAD = ["파일:라인", "실행 경로", "종류", "권한 모드", "허용 도구", "bypass", "deny 적용", "PreToolUse hook 수", "위험도", "비고"]


def write_csv(rows, out):
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    with open(out, "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(HEAD)
        for r in rows:
            w.writerow([r[c] for c in COLS])


def main(argv=None):
    ap = argparse.ArgumentParser()
    here = os.path.dirname(os.path.abspath(__file__))
    ap.add_argument("--root", default=os.path.abspath(os.path.join(here, "..", "..", "..")))
    ap.add_argument("--out", default=None)
    a = ap.parse_args(argv)
    out = a.out or os.path.join(a.root, "Doc", "VMO_ROLES", "security", "claude_perm.csv")
    rows, st = scan(a.root)
    write_csv(rows, out)
    cnt = {}
    for r in rows:
        cnt[r["risk"]] = cnt.get(r["risk"], 0) + 1
    print(json.dumps({"rows": len(rows), "risk": cnt, "settings": st["files"], "out": out}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
