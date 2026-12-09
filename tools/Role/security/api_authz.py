#!/usr/bin/env python
"""저장 API 권한 확인 목록.

nscm-be Controller 의 @PostMapping, @PutMapping, @DeleteMapping
(@RequestMapping(method=POST/PUT/DELETE) 포함) 메서드마다 URL 과 권한 확인 유무를 CSV 로 씀.

판정 근거(nscm-be 에서 확인한 구조)
- CustomAuthorizationManager.java:39-50 : @AuthCheck 값으로 분기. NONE = 확인 없음, LOGIN(기본) = 세션만, ALL = 메뉴 버튼 권한
- CustomAuthorizationManager.java:86-91 : ALL 은 /*/*/*/call-proc, call-proc-stream, excel-upload 경로만 통과, 나머지는 거부
- SecurityConfig.java:85-87 : application*.yml common.security.skip-uris 는 permitAll(권한 관리자 안 거침)
- 메서드 본문 authService.checkMenuAuth / checkMenuBtnAuth + AccessDeniedException = 권한 확인 (DynamicQueryController.java:48-50)

쓰는 법
  python tools/Role/security/api_authz.py                 # 기본 경로, CSV 저장, 건수 출력
  python tools/Role/security/api_authz.py --src <java 루트> --out <csv> --yml-dir <resources>
"""
from __future__ import annotations

import argparse
import csv
import glob
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
DEF_SRC = os.path.join(ROOT, "nscm-be", "src", "main", "java")
DEF_YML = os.path.join(ROOT, "nscm-be", "src", "main", "resources")
DEF_OUT = os.path.join(ROOT, "Doc", "VMO_ROLES", "security", "api_authz.csv")

SAVE_ANN = {"PostMapping": "POST", "PutMapping": "PUT", "DeleteMapping": "DELETE"}
ALL_OK_PATTERNS = ["/*/*/*/call-proc", "/*/*/*/call-proc-stream", "/*/*/*/excel-upload"]

BODY_CHECKS = [
    ("checkMenuBtnAuth", re.compile(r"\bcheckMenuBtnAuth\s*\(")),
    ("checkMenuAuth", re.compile(r"\bcheckMenuAuth\s*\(")),
    ("AccessDeniedException", re.compile(r"throw\s+new\s+AccessDeniedException\s*\(")),
    ("hasAuthority", re.compile(r"\bhas(Any)?Authority\s*\(")),
    ("hasRole", re.compile(r"\bhas(Any)?Role\s*\(")),
]
ANN_CHECKS = [
    ("@PreAuthorize", re.compile(r"@PreAuthorize\b")),
    ("@Secured", re.compile(r"@Secured\b")),
    ("@RolesAllowed", re.compile(r"@RolesAllowed\b")),
]

COLUMNS = ["file_line", "controller", "method", "http", "url", "auth_check",
           "authz", "evidence", "skip_uri", "risk", "note"]


# ---------------------------------------------------------------- 소스 전처리
def strip_comments(text: str) -> str:
    """주석을 공백으로 바꿈. 줄 번호 유지를 위해 개행은 남김. 문자열 리터럴 안은 건드리지 않음."""
    out = []
    i, n = 0, len(text)
    while i < n:
        c = text[i]
        if c == '"' or c == "'":
            q = c
            j = i + 1
            if text.startswith('"""', i):  # text block
                end = text.find('"""', i + 3)
                end = n if end < 0 else end + 3
                out.append(text[i:end]); i = end; continue
            while j < n and text[j] != q and text[j] != "\n":
                j += 2 if text[j] == "\\" else 1
            out.append(text[i:j + 1]); i = j + 1; continue
        if text.startswith("//", i):
            j = text.find("\n", i)
            j = n if j < 0 else j
            out.append(" " * (j - i)); i = j; continue
        if text.startswith("/*", i):
            j = text.find("*/", i + 2)
            j = n if j < 0 else j + 2
            out.append(re.sub(r"[^\n]", " ", text[i:j])); i = j; continue
        out.append(c); i += 1
    return "".join(out)


def match_paren(text: str, start: int, open_c: str = "(", close_c: str = ")") -> int:
    """text[start] == open_c 일 때 짝 닫힘 위치. 문자열 안 괄호는 셈하지 않음."""
    depth, i, n = 0, start, len(text)
    while i < n:
        c = text[i]
        if c == '"':
            i += 1
            while i < n and text[i] != '"':
                i += 2 if text[i] == "\\" else 1
        elif c == open_c:
            depth += 1
        elif c == close_c:
            depth -= 1
            if depth == 0:
                return i
        i += 1
    return -1


def line_of(text: str, pos: int) -> int:
    return text.count("\n", 0, pos) + 1


def ann_paths(args: str) -> list[str]:
    """매핑 어노테이션 인자에서 경로 문자열 목록. value/path 키 우선, 없으면 첫 위치 인자."""
    if args is None:
        return [""]
    m = re.search(r"\b(?:value|path)\s*=\s*(\{[^}]*\}|\"(?:[^\"\\]|\\.)*\"|[A-Za-z_][\w.]*)", args)
    if m:
        val = m.group(1)
    else:
        first = args.strip()
        if not first or re.match(r"^\w+\s*=", first):
            return [""]
        val = first
    lits = re.findall(r"\"((?:[^\"\\]|\\.)*)\"", val)
    if lits:
        return lits
    return ["${" + val.strip().split(",")[0].strip() + "}"]  # 상수 참조는 이름 그대로 표시


def join_url(base: str, sub: str) -> str:
    url = "/" + "/".join(p.strip("/") for p in (base, sub) if p and p.strip("/"))
    return url if url != "" else "/"


# ---------------------------------------------------------------- ant 경로 매칭
def ant_to_regex(pattern: str) -> re.Pattern:
    out, i = "", 0
    while i < len(pattern):
        if pattern.startswith("/**", i):
            out += "(?:/.*)?"; i += 3
        elif pattern.startswith("**", i):
            out += ".*"; i += 2
        elif pattern[i] == "*":
            out += "[^/]*"; i += 1
        elif pattern[i] == "?":
            out += "[^/]"; i += 1
        else:
            out += re.escape(pattern[i]); i += 1
    return re.compile("^" + out + "$")


def url_as_pattern_matches(url: str, ant: str) -> bool:
    """{var} 를 한 마디로 바꿔 ant 패턴과 비교."""
    probe = re.sub(r"\{[^}]+\}", "x", url)
    return bool(ant_to_regex(ant).match(probe))


def load_skip_uris(yml_dir: str) -> list[str]:
    uris: list[str] = []
    for path in sorted(glob.glob(os.path.join(yml_dir, "application*.yml"))):
        with open(path, encoding="utf-8", errors="replace") as f:
            lines = f.read().splitlines()
        for idx, ln in enumerate(lines):
            m = re.match(r"^(\s*)skip-?uris\s*:\s*$", ln, re.I)
            if not m:
                continue
            ind = len(m.group(1))
            for nxt in lines[idx + 1:]:
                if not nxt.strip() or nxt.strip().startswith("#"):
                    continue
                if len(nxt) - len(nxt.lstrip()) <= ind and not nxt.lstrip().startswith("-"):
                    break
                mm = re.match(r"^\s*-\s*['\"]?([^'\"#]+?)['\"]?\s*(#.*)?$", nxt)
                if not mm:
                    break
                if mm.group(1) not in uris:
                    uris.append(mm.group(1))
    return uris


# ---------------------------------------------------------------- Controller 분석
ANN_RE = re.compile(r"@(\w+)")


def scan_file(path: str, rel: str, skip_uris: list[str]) -> list[dict]:
    with open(path, encoding="utf-8", errors="replace") as f:
        raw = f.read()
    src = strip_comments(raw)
    if not re.search(r"@(RestController|Controller)\b", src):
        return []
    cls_m = re.search(r"\bclass\s+(\w+)", src)
    if not cls_m:
        return []
    cls_name = cls_m.group(1)

    # 클래스 머리 @RequestMapping
    head = src[:cls_m.start()]
    bases = [""]
    rm = None
    for m in re.finditer(r"@RequestMapping\b", head):
        rm = m
    if rm:
        p = rm.end()
        while p < len(head) and head[p].isspace():
            p += 1
        args = head[p + 1:match_paren(head, p)] if p < len(head) and head[p] == "(" else None
        bases = ann_paths(args)

    rows = []
    body_src = src[cls_m.end():]
    off = cls_m.end()
    for m in ANN_RE.finditer(body_src):
        name = m.group(1)
        is_rm = name == "RequestMapping"
        if name not in SAVE_ANN and not is_rm:
            continue
        a_start = off + m.start()
        p = off + m.end()
        while p < len(src) and src[p].isspace():
            p += 1
        args = None
        if p < len(src) and src[p] == "(":
            close = match_paren(src, p)
            args = src[p + 1:close]
            p = close + 1
        if is_rm:
            verbs = re.findall(r"RequestMethod\.(POST|PUT|DELETE|PATCH|GET)", args or "")
            verbs = [v for v in verbs if v in ("POST", "PUT", "DELETE")]
            if not verbs:
                continue
            http = "/".join(verbs)
        else:
            http = SAVE_ANN[name]

        # 메서드 선언: 어노테이션 뒤 첫 '(' 앞 이름, 그 뒤 '{' 본문
        # 사이에 다른 어노테이션 인자 '(' 가 먼저 나올 수 있어 어노테이션을 건너뜀
        q = p
        while True:
            mm = re.compile(r"\s*@(\w+)(?:\.\w+)*").match(src, q)
            if not mm:
                break
            q = mm.end()
            while q < len(src) and src[q].isspace():
                q += 1
            if q < len(src) and src[q] == "(":
                q = match_paren(src, q) + 1
        sig = re.compile(r"\b(\w+)\s*\(").search(src, q)
        if not sig:
            continue
        m_name = sig.group(1)
        params_close = match_paren(src, sig.end() - 1)
        brace = src.find("{", params_close)
        semi = src.find(";", params_close)
        if brace < 0 or (0 <= semi < brace):
            continue  # 인터페이스 선언 등 본문 없음
        b_end = match_paren(src, brace, "{", "}")
        body = src[brace:b_end + 1]

        # 메서드 앞 어노테이션 블록(직전 메서드 끝 '}' 또는 ';' 이후 ~ 선언부)
        prev = max(src.rfind("}", 0, a_start), src.rfind(";", 0, a_start), src.rfind("{", 0, a_start))
        ann_block = src[prev + 1:sig.start()]

        ac = re.search(r"@AuthCheck\s*\(\s*(?:value\s*=\s*)?(?:AuthCheck\.)?(?:Type\.)?(NONE|LOGIN|ALL)\s*\)", ann_block)
        if ac:
            auth_check = ac.group(1)
        elif re.search(r"@AuthCheck\b(?!\s*\()", ann_block):
            auth_check = "LOGIN"
        else:
            auth_check = "LOGIN(기본)"

        evid = []
        for label, rx in ANN_CHECKS:
            if rx.search(ann_block):
                evid.append(label)
        for label, rx in BODY_CHECKS:
            if rx.search(body):
                evid.append(label)

        for base in bases:
            for sub in ann_paths(args):
                url = join_url(base, sub)
                note = []
                if auth_check == "ALL":
                    ok = any(url_as_pattern_matches(url, pt) for pt in ALL_OK_PATTERNS)
                    evid_all = ["@AuthCheck(ALL)"] + evid
                    if not ok:
                        note.append("ALL 인데 call-proc, call-proc-stream, excel-upload 경로가 아니라 권한 관리자가 전부 거부함")
                    row_evid = evid_all
                else:
                    row_evid = list(evid)
                skip = [s for s in skip_uris if url_as_pattern_matches(url, s)]
                authz = "Y" if row_evid else "N"
                if authz == "Y":
                    risk = "낮음"
                elif skip or auth_check == "NONE":
                    risk = "높음"
                    note.append("로그인 확인도 없음")
                else:
                    risk = "중간"
                    note.append("로그인만 확인, 메뉴 권한 없음")
                if url.startswith("/${") or "${" in url:
                    note.append("경로가 상수라 원문 확인 필요")
                rows.append({
                    "file_line": f"{rel}:{line_of(src, a_start)}",
                    "controller": cls_name,
                    "method": m_name,
                    "http": http,
                    "url": url,
                    "auth_check": auth_check,
                    "authz": authz,
                    "evidence": ";".join(row_evid),
                    "skip_uri": ";".join(skip),
                    "risk": risk,
                    "note": "; ".join(note),
                })
    return rows


def scan(src_root: str, yml_dir: str, rel_root: str = ROOT) -> list[dict]:
    skip = load_skip_uris(yml_dir) if yml_dir and os.path.isdir(yml_dir) else []
    rows: list[dict] = []
    for path in sorted(glob.glob(os.path.join(src_root, "**", "*.java"), recursive=True)):
        rel = os.path.relpath(path, rel_root).replace("\\", "/")
        rows.extend(scan_file(path, rel, skip))
    return rows


def write_csv(rows: list[dict], out: str) -> None:
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=COLUMNS)
        w.writeheader()
        w.writerows(rows)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="저장 API 권한 확인 목록")
    ap.add_argument("--src", default=DEF_SRC)
    ap.add_argument("--yml-dir", default=DEF_YML)
    ap.add_argument("--out", default=DEF_OUT)
    a = ap.parse_args(argv)
    if not os.path.isdir(a.src):
        print(f"[ERROR] 소스 폴더 없음: {a.src}", file=sys.stderr)
        return 2
    rows = scan(a.src, a.yml_dir)
    write_csv(rows, a.out)
    no = [r for r in rows if r["authz"] == "N"]
    ctrls = sorted({r["controller"] for r in rows})
    print(f"저장 API 전체 {len(rows)}행 (Controller {len(ctrls)}개)")
    print(f"권한 확인 없음 {len(no)}행 (위험 높음 {sum(1 for r in no if r['risk']=='높음')}, 중간 {sum(1 for r in no if r['risk']=='중간')})")
    print(f"출력 {os.path.relpath(a.out, ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
