"""MyBatis ${} 와 FE HTML 삽입 위치 목록, 값 출처 판정.

실행: python tools/Role/security/inject_scan.py [--root 저장소루트] [--out CSV경로]
출력: Doc/VMO_ROLES/security/inject_scan.csv
  열 location(파일:라인), kind(mybatis-dollar, html-sink, html-read), var, source(put 위치 또는 TS 식),
  verdict(request, meta, server-built, static, sanitized, unresolved, not-sink), test(Y/N), note

판정
  BE: mapper xml 의 ${var} 마다 nscm-be/src/main/java 에서 .put("var", 식) 을 찾고(주석 뺌),
      식 안 단독 변수는 같은 메서드 안 대입(=, +=, .add) 오른쪽 식을 4단계까지 따라간다.
      request  = 메서드 인자 Map(요청 맵)의 .get( 또는 요청 맵을 통째로 넘김, Map 아닌 메서드 인자 그대로 사용
      meta     = selectList(, selectOne(, DEFAULT_DATA_RESULT, .get("대문자키") 같은 DB 조회 결과
      server-built = 그 밖의 서버 조립(String.join, Integer.parseInt, 문자열 더하기)
      static   = 문자열, 숫자 상수만
      우선순위 request > meta > server-built > static. put 을 못 찾으면 unresolved.
  FE: innerHTML 대입, dangerouslySetInnerHTML 의 식을 본다. 읽기만 하면 html-read, not-sink.
      sanitized = sanitize, DOMPurify, escape 함수 통과(변수면 같은 파일 const 정의까지 따라감)
      static    = 문자열 상수, ${} 가 styles.x 나 대문자 상수뿐인 템플릿, renderToStaticMarkup 상수
      request   = 그 밖(데이터 행 값, 함수 인자)
한계: put 키가 문자열 상수가 아닌 경우, 다른 메서드로 넘어간 값의 호출부, FE 함수 인자의 호출부는 추적하지 않음.
"""
import argparse
import csv
import json
import os
import re
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".."))
SKIP_DIRS = {"node_modules", "dist", "build", ".git", "coverage", ".turbo", "target", "bin", "out"}
PRIORITY = ["request", "meta", "server-built", "static"]
JAVA_WORDS = {"new", "null", "true", "false", "this", "super", "return", "String", "Integer", "int",
              "long", "boolean", "Object", "Map", "List", "HashMap", "ArrayList", "instanceof", "final"}


def rel(root, p):
    return os.path.relpath(p, root).replace("\\", "/")


def walk(base, exts):
    for d, dirs, files in os.walk(base):
        dirs[:] = [x for x in dirs if x not in SKIP_DIRS]
        for f in files:
            if f.endswith(exts):
                yield os.path.join(d, f)


def read(p):
    with open(p, encoding="utf-8", errors="replace") as fh:
        return fh.read()


def line_of(text, pos):
    return text.count("\n", 0, pos) + 1


def strip_java_comments(src):
    """주석을 공백으로 바꾸고 줄바꿈은 남긴다(줄 번호 유지). 문자열 리터럴 안은 건드리지 않음."""
    out, i, n = [], 0, len(src)
    while i < n:
        c = src[i]
        if c in "\"'":
            j = i + 1
            while j < n and src[j] != c:
                j += 2 if src[j] == "\\" else 1
            out.append(src[i:j + 1])
            i = j + 1
        elif src.startswith("//", i):
            j = src.find("\n", i)
            j = n if j < 0 else j
            out.append(" " * (j - i))
            i = j
        elif src.startswith("/*", i):
            j = src.find("*/", i + 2)
            j = n if j < 0 else j + 2
            out.append(re.sub(r"[^\n]", " ", src[i:j]))
            i = j
        else:
            out.append(c)
            i += 1
    return "".join(out)


def strip_strings(expr):
    return re.sub(r'"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'', '""', expr)


def paren_arg(text, start):
    """text[start] 이후 ')' 로 닫히는 데까지(괄호 짝 맞춤) 잘라 돌려줌."""
    depth, i = 0, start
    while i < len(text):
        c = text[i]
        if c in "\"'":
            j = i + 1
            while j < len(text) and text[j] != c:
                j += 2 if text[j] == "\\" else 1
            i = j + 1
            continue
        if c in "([{":
            depth += 1
        elif c in ")]}":
            if depth == 0:
                return text[start:i]
            depth -= 1
        elif c == ";" and depth == 0:
            return text[start:i]
        i += 1
    return text[start:]


# ---------------- BE ----------------
SIG_RE = re.compile(r"(?:public|private|protected)[^;{}=]*?\b\w+\s*\(([^)]*)\)\s*(?:throws[^{;]*)?\{")


def enclosing_method(code, pos):
    last = None
    for m in SIG_RE.finditer(code, 0, pos):
        last = m
    if not last:
        return "", 0, {}
    params = {}
    parts, depth, cur = [], 0, ""
    for c in last.group(1):
        depth += (c == "<") - (c == ">")
        if c == "," and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += c
    parts.append(cur)
    for part in parts:
        part = re.sub(r"@\w+(\([^)]*\))?", "", part).strip()
        mm = re.match(r"(.+?)\s+(\w+)$", part)
        if mm:
            params[mm.group(2)] = mm.group(1).strip()
    return code[last.start():pos], last.start(), params


def assignments(body, ident):
    rhs = []
    for m in re.finditer(r"(?<![\w.])" + re.escape(ident) + r"\s*(\+?=)(?!=)", body):
        rhs.append(paren_arg(body, m.end()).strip())
    for m in re.finditer(r"(?<![\w.])" + re.escape(ident) + r"\s*\.\s*add\s*\(", body):
        rhs.append(paren_arg(body, m.end()).strip())
    return rhs


def bare_idents(expr):
    s = strip_strings(expr)
    out = []
    for m in re.finditer(r"(?<![\w.\"])([A-Za-z_]\w*)\b(?!\s*[.(\w])", s):
        w = m.group(1)
        if w in JAVA_WORDS or w.isupper():
            continue
        out.append(w)
    return out


DB_CALL_RE = re.compile(r"select(?:List|One|Map)?\s*\(|DEFAULT_DATA_RESULT")


def tainted_maps(body, mparams):
    """요청 맵 집합. Map 메서드 인자에서 시작해, DB 호출이 아닌 대입과 for-each 로 이어진 지역 변수까지 넓힌다."""
    taint = {k for k, t in mparams.items() if t.startswith("Map") or t.startswith("HashMap")}
    links = []
    for m in re.finditer(r"for\s*\(\s*[\w<>,\s?]+?\s+(\w+)\s*:\s*", body):
        links.append((m.group(1), paren_arg(body, m.end())))
    for m in re.finditer(r"(?<![\w.])(\w+)\s*=(?!=)\s*", body):
        links.append((m.group(1), paren_arg(body, m.end())))
    changed = True
    while changed:
        changed = False
        for ident, rhs in links:
            if ident in taint or DB_CALL_RE.search(rhs):
                continue
            s = strip_strings(rhs)
            if any(re.search(r"(?<![\w.])" + re.escape(t) + r"(?!\w)", s) for t in taint):
                taint.add(ident)
                changed = True
    return taint


def classify_java(exprs, mparams, body=""):
    req_maps = tainted_maps(body, mparams)
    other_params = set(mparams) - req_maps
    found = set()
    for e in exprs:
        s = strip_strings(e)
        if any(re.search(r"(?<![\w.])" + re.escape(r) + r"\s*\.\s*get\s*\(", s)
               or re.search(r"[(,]\s*" + re.escape(r) + r"\s*[),]", s) for r in req_maps):
            found.add("request")
        if any(re.search(r"(?<![\w.])" + re.escape(p) + r"(?![\w.(])", s) for p in other_params):
            found.add("request")
        if re.search(r'selectList\s*\(|selectOne\s*\(|DEFAULT_DATA_RESULT|\.get\(\s*"[A-Z0-9_]+"\s*\)', e):
            found.add("meta")
        rest = re.sub(r'""|\d+|[\s+()]', "", s)
        found.add("server-built" if rest else "static")
    for p in PRIORITY:
        if p in found:
            return p
    return "unresolved"


def trace_java(code, pos, expr):
    body, _, mparams = enclosing_method(code, pos)
    exprs, chain, seen, frontier = [expr], [], set(), [expr]
    for _ in range(4):
        nxt = []
        for e in frontier:
            for ident in bare_idents(e):
                if ident in seen or ident in mparams:
                    continue
                seen.add(ident)
                rhs = assignments(body, ident)
                if rhs:
                    chain.append(ident + "=" + " | ".join(r[:120] for r in rhs))
                    exprs.extend(rhs)
                    nxt.extend(rhs)
        frontier = nxt
    return classify_java(exprs, mparams, body), chain


def scan_be(root):
    rows = []
    res = os.path.join(root, "nscm-be", "src", "main", "resources")
    jdir = os.path.join(root, "nscm-be", "src", "main", "java")
    java = [(p, strip_java_comments(read(p))) for p in walk(jdir, (".java",))] if os.path.isdir(jdir) else []
    for xp in sorted(walk(res, (".xml",))) if os.path.isdir(res) else []:
        if os.path.basename(xp).lower().startswith("logback"):
            continue
        xt = read(xp)
        if "<mapper" not in xt:
            continue
        xt = re.sub(r"<!--.*?-->", lambda m: re.sub(r"[^\n]", " ", m.group(0)), xt, flags=re.S)
        for m in re.finditer(r"\$\{\s*([\w.]+)", xt):
            var = m.group(1)
            loc = "%s:%d" % (rel(root, xp), line_of(xt, m.start()))
            hits = []
            for jp, code in java:
                for pm in re.finditer(r"\.put\s*\(\s*\"" + re.escape(var) + r"\"\s*,", code):
                    expr = paren_arg(code, pm.end()).strip()
                    verdict, chain = trace_java(code, pm.start(), expr)
                    hits.append((jp, line_of(code, pm.start()), expr, verdict, chain))
            if not hits:
                rows.append([loc, "mybatis-dollar", var, "", "unresolved", "N", "put 위치 못 찾음"])
            for jp, ln, expr, verdict, chain in hits:
                rows.append([loc, "mybatis-dollar", var, "%s:%d put(%s)" % (rel(root, jp), ln, expr[:160]),
                             verdict, "N", " ; ".join(chain)[:400]])
    return rows


# ---------------- FE ----------------
SANITIZE_RE = re.compile(r"sanitize\w*\s*\(|DOMPurify|escape\w*\s*\(", re.I)


def const_def(text, ident, before):
    last = None
    for m in re.finditer(r"(?:const|let|var)\s+" + re.escape(ident) + r"\s*(?::[^=]+)?=\s*", text[:before]):
        last = m
    return paren_arg(text, last.end()).strip() if last else None


TS_RANK = ["request", "server-built", "sanitized", "static"]


def split_ternary(e):
    """최상위 cond ? a : b 를 (a, b) 로. 따옴표, 괄호 안과 ?. ?? 는 건너뜀."""
    depth, q, qi, i = 0, None, -1, 0
    while i < len(e):
        c = e[i]
        if c in "'\"`":
            j = i + 1
            while j < len(e) and e[j] != c:
                j += 2 if e[j] == "\\" else 1
            i = j + 1
            continue
        if c in "([{":
            depth += 1
        elif c in ")]}":
            depth -= 1
        elif depth == 0 and c == "?" and e[i + 1:i + 2] not in (".", "?") and e[i - 1:i] != "?" and qi < 0:
            qi = i
        elif depth == 0 and c == ":" and qi >= 0:
            return e[qi + 1:i], e[i + 1:]
        i += 1
    return None


def classify_ts(text, expr, pos, depth=0):
    e = expr.strip()
    tern = split_ternary(e)
    if tern and depth < 4:
        res = [classify_ts(text, x, pos, depth + 1) for x in tern]
        v = min((r[0] for r in res), key=TS_RANK.index)
        return v, "; ".join(r[1] for r in res if r[1])
    if SANITIZE_RE.search(e):
        return "sanitized", ""
    if re.fullmatch(r"'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"", e, re.S):
        return "static", ""
    if e.startswith("`") and e.endswith("`"):
        parts = re.findall(r"\$\{([^}]*)\}", e)
        data = [x for x in parts if not re.fullmatch(r"\s*(styles\.\w+|[A-Z][A-Z0-9_]*(\[[^\]]*\])?)\s*", x)]
        return ("request", "data: " + ", ".join(d.strip() for d in data)) if data else ("static", "")
    if re.search(r"renderToStaticMarkup\s*\(", e) and not re.search(r"=\{(?!['\"])", e):
        return "static", "renderToStaticMarkup"
    m = re.fullmatch(r"[A-Za-z_$][\w$]*", e)
    if m and depth < 4:
        d = const_def(text, e, pos)
        if d is not None:
            v, note = classify_ts(text, d, pos, depth + 1)
            return v, (e + " = " + d[:100] + ("; " + note if note else ""))
        return "request", "함수 인자 또는 외부 값(호출부 미추적)"
    return "request", ""


def scan_fe(root):
    rows = []
    fe = os.path.join(root, "nscm-fe")
    if not os.path.isdir(fe):
        return rows
    for p in sorted(walk(fe, (".ts", ".tsx"))):
        text = read(p)
        if "innerhtml" not in text.lower():
            continue
        r = rel(root, p)
        is_test = "Y" if re.search(r"\.(test|spec)\.tsx?$", p) else "N"
        lines = text.split("\n")
        offs = [0]
        for ln in lines:
            offs.append(offs[-1] + len(ln) + 1)
        for i, ln in enumerate(lines):
            if "innerhtml" not in ln.lower():
                continue
            loc = "%s:%d" % (r, i + 1)
            dm = re.search(r"dangerouslySetInnerHTML\s*=\s*\{\{\s*__html\s*:\s*", ln)
            wm = re.search(r"([\w$.?\]\[]+)\.innerHTML\s*=(?!=)\s*", ln)
            if dm:
                start = offs[i] + dm.end()
                expr = paren_arg(text, start).strip()
                var = "__html"
            elif wm:
                start = offs[i] + wm.end()
                expr = paren_arg(text, start).strip()
                var = wm.group(1) + ".innerHTML"
            else:
                rows.append([loc, "html-read", "innerHTML", ln.strip()[:160], "not-sink", is_test, "읽기만 함"])
                continue
            verdict, note = classify_ts(text, expr, offs[i])
            target = var.split(".")[0]
            if re.search(re.escape(target) + r"\s*=\s*[\w.]*createElement\(\s*['\"]template['\"]", text):
                note = (note + "; " if note else "") + "template 요소 안 파싱(스크립트 실행 안 됨)"
            rows.append([loc, "html-sink", var, " ".join(expr.split())[:200], verdict, is_test, note])
    return rows


HEADER = ["location", "kind", "var", "source", "verdict", "test", "note"]


def run(root, out):
    rows = scan_be(root) + scan_fe(root)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(HEADER)
        w.writerows(rows)
    cnt = {}
    for row in rows:
        k = row[1] + "/" + row[4] + ("/test" if row[5] == "Y" else "")
        cnt[k] = cnt.get(k, 0) + 1
    return rows, cnt


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=ROOT)
    ap.add_argument("--out", default=None)
    a = ap.parse_args()
    root = os.path.abspath(a.root)
    out = a.out or os.path.join(root, "Doc", "VMO_ROLES", "security", "inject_scan.csv")
    rows, cnt = run(root, out)
    print(json.dumps({"rows": len(rows), "out": rel(root, out) if out.startswith(root) else out,
                      "count": dict(sorted(cnt.items()))}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
