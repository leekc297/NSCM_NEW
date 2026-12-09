# -*- coding: utf-8 -*-
"""CLAUDE.md 절대 금지 11종 일괄 검사(이미 있는 위반 수집용).

check-fe-import 훅은 쓰기 직전 파일 1개만 본다. 이 도구는 대상 경로 전체를 훑어
규칙, 파일, 라인, 원문을 CSV 로 남기고 규칙별 건수를 출력한다.

사용:
  python tools/Role/solution/forbidden_scan.py                 # 기본 경로 3곳
  python tools/Role/solution/forbidden_scan.py nscm-fe/features/admin --out Doc/VMO_ROLES/solution/x.csv
  python tools/Role/solution/forbidden_scan.py --json          # 규칙별 건수 JSON 한 줄 추가 출력
  python tools/Role/solution/forbidden_scan.py --no-csv        # CSV 를 쓰지 않음(시험용)

규칙(CLAUDE.md §4 번호 순):
  R01 상대경로 import(../)            FE ts/tsx
  R02 feature 간 직접 import          FE: packages 에서 @features/@web, features/<A> 에서 @features/<B>
  R03 console.log / System.out.print  FE ts/tsx, BE java
  R04 any(as any, : any, <any>, any[]) FE ts/tsx. 세부 열에 형태 표시
  R05 inline style(style={{ ... }})   FE tsx
  R06 Controller SQL 직접             BE *Controller.java 에서 DAO/JdbcTemplate/SqlSession/SQL 문 리터럴
  R07 @Autowired 필드 주입            BE java. @Autowired 뒤 첫 선언이 필드(괄호 없음)
  R08 하드코딩 SQL ID                 BE java. SQL ID 인자 자리에 점 포함 문자열 리터럴
  R09 ResponseEntity 직접             BE java. 허용 예외 json 적용
  R10 MSSQL 키워드                    BE java/xml/sql
  R11 __asis-mapping__.md 누락        FE features/<f>/src/pages/<화면폴더>
  R12 계층 의존 방향 위반             CLAUDE.md §1-3
      FE: foundation 이 @shared, @features, @web, feature alias(@admin 등) import
          shared 가 @features, @web, feature alias import
          상대경로(../)가 위 상위 계층 폴더로 들어가는 import 도 포함
          feature alias = configs/tsconfig.base.json paths 중 features/ 로 가는 키
      BE: *Controller.java 가 *ServiceImpl, *Mapper, *Dao, *DAO 를 import 하거나
          필드, 생성자 인자로 받음. 외부 패키지(java., org., com.fasterxml. 등) 클래스 제외
      R02 의 'packages → @features/@web' 행과 같은 줄이 겹칠 수 있음. R02 건수는 바꾸지 않음
"""
from __future__ import annotations

import argparse
import csv
import datetime as _dt
import json
import os
import re
import sys
import time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
DEFAULT_TARGETS = [
    "nscm-fe/packages/foundation",
    "nscm-fe/packages/shared",
    "nscm-be/src/main",
]
ALLOW_PATH = os.path.join(os.path.dirname(__file__), "forbidden_scan_allow.json")
SKIP_DIRS = {"node_modules", "dist", "build", "coverage", ".turbo", "storybook-static", ".git", "target", "out", ".gradle"}

RULES = [
    ("R01_RELATIVE_IMPORT", "상대경로 import"),
    ("R02_FEATURE_CROSS_IMPORT", "feature 간 직접 import"),
    ("R03_CONSOLE_PRINTLN", "console.log / System.out.println"),
    ("R04_ANY", "any 타입"),
    ("R05_INLINE_STYLE", "inline style"),
    ("R06_CONTROLLER_SQL", "Controller SQL 직접"),
    ("R07_AUTOWIRED_FIELD", "@Autowired 필드 주입"),
    ("R08_HARDCODED_SQL_ID", "하드코딩 SQL ID"),
    ("R09_RESPONSE_ENTITY", "ResponseEntity 직접"),
    ("R10_MSSQL_KEYWORD", "MSSQL 키워드"),
    ("R11_ASIS_MAPPING_MISSING", "__asis-mapping__.md 누락"),
    ("R12_LAYER_DIRECTION", "계층 의존 방향 위반"),
]

# ---------- R12 계층 의존 방향 ----------
TSCONFIG_BASE = os.path.join(ROOT, "nscm-fe", "configs", "tsconfig.base.json")
FEATURE_ALIAS_FALLBACK = ["admin", "authority", "master", "demand", "supply", "factory", "shipping", "report"]
RE_ANY_ALIAS_IMPORT = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+|\brequire\s*\(\s*)['"]@([\w-]+)""")
RE_ANY_REL_IMPORT = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+|\brequire\s*\(\s*)['"](\.\.?/[^'"]*)['"]""")
RE_FE_LAYER = re.compile(r"(?:^|.*/)nscm-fe/packages/(foundation|shared)/")
RE_JAVA_IMPORT = re.compile(r"^\s*import\s+(?:static\s+)?([\w.]+)\s*;")
BE_BAD_SUFFIX = r"(?:ServiceImpl|Mapper|Dao|DAO)"
RE_BE_BAD_NAME = re.compile(rf"^[A-Z]\w*{BE_BAD_SUFFIX}$")
RE_BE_BAD_DECL = re.compile(rf"\b([A-Z]\w*{BE_BAD_SUFFIX})\s*(?:<[^>]*>)?\s+\w+\s*[;,)=]")
BE_EXTERNAL_PKG = ("java.", "javax.", "jakarta.", "org.", "com.fasterxml.", "com.google.", "lombok.", "io.", "reactor.")


def load_feature_aliases(path=TSCONFIG_BASE):
    """tsconfig.base.json paths 에서 features/ 로 가는 alias 이름을 뽑는다(주석, 끝 쉼표 허용)."""
    try:
        with open(path, encoding="utf-8") as f:
            txt = f.read()
    except OSError:
        return list(FEATURE_ALIAS_FALLBACK)
    names = re.findall(r'"@([\w-]+)/\*"\s*:\s*\[\s*"features/', txt)
    return names or list(FEATURE_ALIAS_FALLBACK)


FEATURE_ALIASES = set(load_feature_aliases())
# 계층마다 import 하면 안 되는 alias
LAYER_FORBIDDEN = {
    "foundation": {"shared", "features", "web"} | FEATURE_ALIASES,
    "shared": {"features", "web"} | FEATURE_ALIASES,
}
# 상대경로 import 가 들어가면 안 되는 폴더(nscm-fe 기준)
LAYER_FORBIDDEN_DIRS = {
    "foundation": ("packages/shared/", "features/", "apps/"),
    "shared": ("features/", "apps/"),
}


def scan_fe_layer(rpath, no, code, text, hits):
    m = RE_FE_LAYER.match(rpath)
    if not m:
        return
    layer = m.group(1)
    for am in RE_ANY_ALIAS_IMPORT.finditer(code):
        alias = am.group(1)
        if alias in LAYER_FORBIDDEN[layer]:
            hits.append(("R12_LAYER_DIRECTION", rpath, no, text, f"{layer} → @{alias}"))
    for rm in RE_ANY_REL_IMPORT.finditer(code):
        fe_root = rpath[: rpath.index("nscm-fe/") + len("nscm-fe/")]
        target = os.path.normpath(os.path.join(os.path.dirname(rpath), rm.group(1))).replace("\\", "/")
        if not target.startswith(fe_root):
            continue
        sub = target[len(fe_root):] + "/"
        for d in LAYER_FORBIDDEN_DIRS[layer]:
            if sub.startswith(d):
                hits.append(("R12_LAYER_DIRECTION", rpath, no, text, f"{layer} → {d.rstrip('/')} (상대경로)"))
                break


def scan_be_layer(rpath, codes, lines, hits):
    """Controller 가 ServiceImpl, Mapper, Dao 를 import 하거나 필드, 생성자 인자로 받는지 본다."""
    external = set()
    for code in codes:
        im = RE_JAVA_IMPORT.match(code)
        if im and im.group(1).startswith(BE_EXTERNAL_PKG):
            external.add(im.group(1).rsplit(".", 1)[-1])
    for no, code in enumerate(codes, 1):
        if not code.strip():
            continue
        text = lines[no - 1].rstrip("\r\n")
        im = RE_JAVA_IMPORT.match(code)
        if im:
            fq = im.group(1)
            cls = fq.rsplit(".", 1)[-1]
            if not fq.startswith(BE_EXTERNAL_PKG) and RE_BE_BAD_NAME.match(cls):
                hits.append(("R12_LAYER_DIRECTION", rpath, no, text, f"Controller import {cls}"))
            continue
        for dm in RE_BE_BAD_DECL.finditer(code):
            cls = dm.group(1)
            if cls in external:
                continue
            hits.append(("R12_LAYER_DIRECTION", rpath, no, text, f"Controller 주입 {cls}"))

# ---------- FE 패턴 ----------
RE_REL_IMPORT = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+|\brequire\s*\(\s*)['"]\.\./""")
RE_ALIAS_IMPORT = re.compile(r"""(?:\bfrom\s*|\bimport\s*\(\s*|^\s*import\s+)['"]@(features|web)(?:/([\w-]+))?""")
RE_CONSOLE = re.compile(r"\bconsole\.log\s*\(")
RE_ANY = [
    ("as any", re.compile(r"\bas\s+any\b")),
    (": any", re.compile(r":\s*any\b(?!\s*[-\w])")),
    ("<any>", re.compile(r"<\s*any\s*>")),
    ("any[]", re.compile(r"\bany\s*\[\s*\]")),
]
RE_INLINE_STYLE = re.compile(r"\bstyle\s*=\s*\{\s*\{")

# ---------- BE 패턴 ----------
RE_PRINTLN = re.compile(r"\bSystem\.(?:out|err)\.print(?:ln|f)?\s*\(")
RE_AUTOWIRED = re.compile(r"^\s*@Autowired\b(.*)$")
RE_CTRL_SQL = [
    ("DAO 직접", re.compile(r"\b(?:ncommondao|NCommonDAO|ndbconnection|NDBConnection)\s*\.")),
    ("JdbcTemplate", re.compile(r"\b(?:JdbcTemplate|NamedParameterJdbcTemplate|SqlSession(?:Template)?)\b")),
    ("SQL 문", re.compile(r'"\s*(?:SELECT\s+.+\s+FROM|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|MERGE\s+INTO|BEGIN\s|CALL\s)', re.I)),
]
RE_SQL_ID = re.compile(
    r"\b(?:selectList|selectOne|selectListToStream|insert|update|delete|callProc\w*)\s*\(\s*"
    r"(?:\"[\w]+\"\s*,\s*)?\"([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)+)\""
)
RE_RESP = re.compile(
    r"\bnew\s+ResponseEntity\b|\bResponseEntity\s*\.\s*(?:ok|status|badRequest|noContent|notFound|accepted|created|internalServerError|unprocessableEntity|of|ofNullable)\s*\("
)
RE_METHOD_SIG = re.compile(r"^\s*(?:@\w+(?:\([^)]*\))?\s*)*(?:public|protected|private)\s+(?:static\s+)?(?:final\s+)?(?:<[^>]+>\s+)?([\w<>\[\]?,.\s]+?)\s+\w+\s*\(")
RE_MSSQL = [
    ("DATEADD", re.compile(r"\bDATEADD\s*\(", re.I)),
    ("CHARINDEX", re.compile(r"\bCHARINDEX\s*\(", re.I)),
    ("STRING_SPLIT", re.compile(r"\bSTRING_SPLIT\s*\(", re.I)),
    ("GETDATE", re.compile(r"\bGETDATE\s*\(", re.I)),
    ("ISNULL", re.compile(r"\bISNULL\s*\(", re.I)),
    ("IIF", re.compile(r"\bIIF\s*\(", re.I)),
    ("N'", re.compile(r"(?<![\w'])N'")),
    ("NOLOCK", re.compile(r"\bNOLOCK\b", re.I)),
]

RE_JAVA_STR = re.compile(r'"((?:[^"\\]|\\.)*)"')

FE_EXT = (".ts", ".tsx")
BE_SQL_EXT = (".java", ".xml", ".sql")


def rel(p: str) -> str:
    return os.path.relpath(p, ROOT).replace("\\", "/")


def load_allow(path: str) -> dict:
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    out = {}
    for rule, _ in RULES:
        v = data.get(rule, {}) or {}
        out[rule] = {
            "files": [s.replace("\\", "/") for s in v.get("files", [])],
            "method_return": [re.compile(s) for s in v.get("method_return", [])],
            "line": [re.compile(s) for s in v.get("line", [])],
        }
    return out


def file_allowed(allow: dict, rule: str, rpath: str) -> bool:
    return any(rpath.endswith(s) for s in allow[rule]["files"])


def line_allowed(allow: dict, rule: str, text: str) -> bool:
    return any(r.search(text) for r in allow[rule]["line"])


def strip_comment_js(line: str, in_block: bool):
    """// 와 /* */ 주석을 지운다(문자열 안 판정은 하지 않음). 반환 (코드, in_block)."""
    out = []
    i, n = 0, len(line)
    while i < n:
        if in_block:
            j = line.find("*/", i)
            if j < 0:
                return "".join(out), True
            i, in_block = j + 2, False
            continue
        if line.startswith("/*", i):
            in_block = True
            i += 2
            continue
        if line.startswith("//", i):
            # URL(http://) 등 문자열 안 // 는 따옴표 개수로 거른다
            before = "".join(out)
            if before.count("'") % 2 == 0 and before.count('"') % 2 == 0 and before.count("`") % 2 == 0:
                break
        out.append(line[i])
        i += 1
    return "".join(out), in_block


def iter_files(targets):
    for t in targets:
        ap = t if os.path.isabs(t) else os.path.join(ROOT, t)
        if os.path.isfile(ap):
            yield ap
            continue
        for dp, dns, fns in os.walk(ap):
            dns[:] = [d for d in dns if d not in SKIP_DIRS]
            for fn in fns:
                yield os.path.join(dp, fn)


def fe_in_src(rpath: str) -> bool:
    # 패키지 루트 설정 파일(vitest.config.ts 등)은 제외, src 아래만 본다
    return "/src/" in "/" + rpath


def feature_of(rpath: str):
    m = re.match(r"(?:.*/)?nscm-fe/features/([\w-]+)/", rpath)
    return m.group(1) if m else None


def scan_fe(path, rpath, lines, allow, hits):
    is_tsx = rpath.endswith(".tsx")
    own_feature = feature_of(rpath)
    in_pkg = "/packages/" in "/" + rpath
    in_block = False
    for no, raw in enumerate(lines, 1):
        code, in_block = strip_comment_js(raw, in_block)
        if not code.strip():
            continue
        text = raw.rstrip("\r\n")
        if RE_REL_IMPORT.search(code):
            hits.append(("R01_RELATIVE_IMPORT", rpath, no, text, ""))
        m = RE_ALIAS_IMPORT.search(code)
        if m:
            kind, name = m.group(1), m.group(2)
            if in_pkg:
                hits.append(("R02_FEATURE_CROSS_IMPORT", rpath, no, text, f"packages → @{kind}"))
            elif own_feature and kind == "features" and name and name != own_feature:
                hits.append(("R02_FEATURE_CROSS_IMPORT", rpath, no, text, f"{own_feature} → {name}"))
            elif own_feature and kind == "web":
                hits.append(("R02_FEATURE_CROSS_IMPORT", rpath, no, text, f"{own_feature} → @web"))
        if RE_CONSOLE.search(code):
            hits.append(("R03_CONSOLE_PRINTLN", rpath, no, text, "console.log"))
        for label, rx in RE_ANY:
            c = len(rx.findall(code))
            for _ in range(c):
                hits.append(("R04_ANY", rpath, no, text, label))
        if is_tsx:
            for _ in RE_INLINE_STYLE.findall(code):
                hits.append(("R05_INLINE_STYLE", rpath, no, text, ""))
        if in_pkg:
            scan_fe_layer(rpath, no, code, text, hits)


def strip_comment_java(line: str, in_block: bool):
    return strip_comment_js(line, in_block)


def scan_java(path, rpath, lines, allow, hits):
    is_ctrl = os.path.basename(rpath).endswith("Controller.java")
    in_block = False
    cur_ret = ""
    pending_aw = None  # (line_no, text)
    codes = []
    for raw in lines:
        code, in_block = strip_comment_java(raw, in_block)
        codes.append(code)
    if is_ctrl:
        scan_be_layer(rpath, codes, lines, hits)
    for no, code in enumerate(codes, 1):
        text = lines[no - 1].rstrip("\r\n")
        if not code.strip():
            continue
        ms = RE_METHOD_SIG.match(code)
        if ms and "=" not in code.split("(")[0]:
            cur_ret = ms.group(1)
        # R03
        if RE_PRINTLN.search(code):
            hits.append(("R03_CONSOLE_PRINTLN", rpath, no, text, "System.out"))
        # R07: @Autowired 다음 첫 선언 줄
        if pending_aw is not None:
            s = code.strip()
            if s.startswith("@"):
                pass  # 다른 어노테이션(@Qualifier 등)은 건너뜀
            else:
                if "(" not in s and (s.endswith(";") or re.match(r"^[\w<>\[\],.?\s]+\s+\w+\s*;?$", s)):
                    hits.append(("R07_AUTOWIRED_FIELD", rpath, pending_aw[0], pending_aw[1], s))
                pending_aw = None
        m = RE_AUTOWIRED.match(code)
        if m:
            tail = m.group(1).strip()
            if tail and not tail.startswith("("):
                # 같은 줄 선언: @Autowired private Foo foo;
                if "(" not in tail and tail.endswith(";"):
                    hits.append(("R07_AUTOWIRED_FIELD", rpath, no, text, tail))
            else:
                pending_aw = (no, text)
        # R08
        for mm in RE_SQL_ID.finditer(code):
            hits.append(("R08_HARDCODED_SQL_ID", rpath, no, text, mm.group(1)))
        # R09
        if RE_RESP.search(code):
            if not file_allowed(allow, "R09_RESPONSE_ENTITY", rpath) and not line_allowed(allow, "R09_RESPONSE_ENTITY", text) \
                    and not any(r.search(cur_ret) for r in allow["R09_RESPONSE_ENTITY"]["method_return"]):
                hits.append(("R09_RESPONSE_ENTITY", rpath, no, text, cur_ret.strip()))
        # R06
        if is_ctrl and not file_allowed(allow, "R06_CONTROLLER_SQL", rpath):
            for label, rx in RE_CTRL_SQL:
                if rx.search(code) and not re.match(r"^\s*import\s", code):
                    hits.append(("R06_CONTROLLER_SQL", rpath, no, text, label))
                    break
        # R10 (Java 는 문자열 리터럴 안 SQL 만 본다. isNull( 같은 메서드 이름 오탐 방지)
        lits = " ".join(RE_JAVA_STR.findall(code))
        if lits:
            scan_mssql_line(rpath, no, lits, text, hits)


def scan_mssql_line(rpath, no, code, text, hits):
    for label, rx in RE_MSSQL:
        if rx.search(code):
            hits.append(("R10_MSSQL_KEYWORD", rpath, no, text, label))


def scan_sqlfile(path, rpath, lines, allow, hits):
    in_xml_comment = False
    for no, raw in enumerate(lines, 1):
        code = raw
        # XML 주석, SQL 한 줄 주석 제거
        if rpath.endswith(".xml"):
            out = ""
            i = 0
            while i < len(code):
                if in_xml_comment:
                    j = code.find("-->", i)
                    if j < 0:
                        i = len(code)
                        break
                    in_xml_comment = False
                    i = j + 3
                    continue
                j = code.find("<!--", i)
                if j < 0:
                    out += code[i:]
                    break
                out += code[i:j]
                in_xml_comment = True
                i = j + 4
            code = out
        code = re.sub(r"--.*$", "", code)
        if not code.strip():
            continue
        scan_mssql_line(rpath, no, code, raw.rstrip("\r\n"), hits)


def scan_asis_mapping(targets, hits, checked):
    """features/<f>/src/pages/<화면폴더> 에 tsx 가 있고 __asis-mapping__.md 가 없으면 위반."""
    for t in targets:
        ap = t if os.path.isabs(t) else os.path.join(ROOT, t)
        for dp, dns, fns in os.walk(ap):
            dns[:] = [d for d in dns if d not in SKIP_DIRS]
            r = rel(dp)
            m = re.match(r"(?:.*/)?nscm-fe/features/[\w-]+/src/pages/[^/]+$", r)
            if not m:
                continue
            if not any(f.endswith(".tsx") for f in fns):
                continue
            checked.append(r)
            if "__asis-mapping__.md" not in fns:
                hits.append(("R11_ASIS_MAPPING_MISSING", r, 0, "", "화면 폴더에 __asis-mapping__.md 없음"))


def run(targets, allow_path=ALLOW_PATH):
    allow = load_allow(allow_path)
    hits = []
    nfiles = 0
    for path in iter_files(targets):
        rpath = rel(path)
        low = path.lower()
        if low.endswith(FE_EXT):
            if "nscm-fe/" in "/" + rpath and not fe_in_src(rpath):
                continue
            kind = "fe"
        elif low.endswith(".java"):
            kind = "java"
        elif low.endswith((".xml", ".sql")):
            kind = "sql"
        else:
            continue
        try:
            with open(path, encoding="utf-8", errors="replace") as f:
                lines = f.readlines()
        except OSError:
            continue
        nfiles += 1
        if kind == "fe":
            scan_fe(path, rpath, lines, allow, hits)
        elif kind == "java":
            scan_java(path, rpath, lines, allow, hits)
        else:
            scan_sqlfile(path, rpath, lines, allow, hits)
    checked_screens = []
    scan_asis_mapping(targets, hits, checked_screens)
    # 규칙 전역 line 예외
    hits = [h for h in hits if not line_allowed(allow, h[0], h[3]) and not (h[0] not in ("R09_RESPONSE_ENTITY", "R06_CONTROLLER_SQL") and file_allowed(allow, h[0], h[1]))]
    return hits, nfiles, checked_screens


def summarize(hits):
    counts = {r: 0 for r, _ in RULES}
    files = {r: set() for r, _ in RULES}
    for h in hits:
        counts[h[0]] += 1
        files[h[0]].add(h[1])
    return counts, {k: len(v) for k, v in files.items()}


def main(argv=None):
    ap = argparse.ArgumentParser(description="CLAUDE.md 절대 금지 11종 + 계층 의존 방향(R12) 일괄 검사")
    ap.add_argument("targets", nargs="*", default=None, help="대상 경로(기본 foundation, shared, nscm-be/src/main)")
    ap.add_argument("--out", default=None, help="CSV 경로(기본 Doc/VMO_ROLES/solution/forbidden_scan_<일자>.csv)")
    ap.add_argument("--allow", default=ALLOW_PATH, help="허용 예외 json")
    ap.add_argument("--no-csv", action="store_true")
    ap.add_argument("--json", action="store_true", help="규칙별 건수 JSON 한 줄 추가 출력")
    a = ap.parse_args(argv)
    targets = a.targets or DEFAULT_TARGETS
    t0 = time.perf_counter()
    hits, nfiles, checked = run(targets, a.allow)
    hits.sort(key=lambda h: ([r for r, _ in RULES].index(h[0]), h[1], h[2]))
    counts, fcounts = summarize(hits)
    out = a.out or os.path.join(ROOT, "Doc", "VMO_ROLES", "solution", f"forbidden_scan_{_dt.date.today():%Y%m%d}.csv")
    if not a.no_csv:
        os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
        with open(out, "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f)
            w.writerow(["규칙", "규칙명", "파일", "라인", "원문", "세부"])
            names = dict(RULES)
            for r, p, no, text, det in hits:
                w.writerow([r, names[r], p, no, text.strip(), det])
    elapsed = time.perf_counter() - t0
    print(f"대상: {', '.join(targets)}")
    print(f"검사 파일 {nfiles}개, 화면 폴더 {len(checked)}개, 위반 {len(hits)}건, {elapsed:.2f}초")
    for r, name in RULES:
        print(f"  {r:<26} {name:<32} {counts[r]:>5}건 {fcounts[r]:>4}파일")
    if not a.no_csv:
        print(f"CSV: {rel(out)}")
    if a.json:
        print(json.dumps({"counts": counts, "files": fcounts, "elapsed": round(elapsed, 3), "nfiles": nfiles}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
