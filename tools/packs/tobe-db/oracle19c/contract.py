# -*- coding: utf-8 -*-
"""oracle19c 팩 계약(contract_v1.json tobeDb 축, dbConvert 계약).

기존 구현을 감싸기만 함. 변환 규칙 원본 = tools/Harness/rules/norm_rules.csv,
tools/Harness/prompts/port_pkg.md. DB 접속, 쓰기 없음.
"""
import os
import re

PACK_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(PACK_DIR, "..", "..", "..", ".."))

RULE_SOURCES = [
    "tools/Harness/rules/norm_rules.csv",
    "tools/Harness/prompts/port_pkg.md",
]

# CLAUDE.md 절대 금지 10번 MSSQL 키워드
MSSQL_KEYWORDS = [
    {"rule": "DATEADD", "pattern": r"\bDATEADD\s*\(", "replace": "ADD_MONTHS(d, n) 또는 d + n", "note": "날짜 더하기"},
    {"rule": "CHARINDEX", "pattern": r"\bCHARINDEX\s*\(", "replace": "INSTR(str, sub)", "note": "인자 순서 바뀜"},
    {"rule": "STRING_SPLIT", "pattern": r"\bSTRING_SPLIT\s*\(", "replace": "FN_SPLITSTRING", "note": "NSCM 공용 함수"},
    {"rule": "GETDATE", "pattern": r"\bGETDATE\s*\(", "replace": "SYSDATE", "note": ""},
    {"rule": "ISNULL", "pattern": r"\bISNULL\s*\(", "replace": "NVL(a, b)", "note": ""},
    {"rule": "IIF", "pattern": r"\bIIF\s*\(", "replace": "CASE WHEN c THEN a ELSE b END", "note": ""},
    {"rule": "N'", "pattern": r"\bN'", "replace": "'", "note": "유니코드 문자열 접두어"},
    {"rule": "NOLOCK", "pattern": r"\bNOLOCK\b", "replace": "(삭제)", "note": "Oracle 은 읽기 잠금 없음"},
]
_COMPILED = [(k, re.compile(k["pattern"], re.IGNORECASE)) for k in MSSQL_KEYWORDS]
_BLOCK_COMMENT = re.compile(r"/\*.*?\*/", re.DOTALL)
_LINE_COMMENT = re.compile(r"--[^\n]*")


def _norm(db):
    return (db or "").strip().lower()


def rules(src_from="mssql", src_to="oracle"):
    """변환 규칙 목록 [{pattern, replace, note}]. 같은 DB 면 빈 목록."""
    f, t = _norm(src_from), _norm(src_to)
    if f == t or not f:
        return []
    if f == "mssql" and t.startswith("oracle"):
        return [{"pattern": k["pattern"], "replace": k["replace"], "note": k["note"], "rule": k["rule"]}
                for k in MSSQL_KEYWORDS]
    return None  # 계약 missing_rule: 미검증


def rule_sources():
    """규칙 원본 경로와 존재 여부."""
    return [{"path": p, "exists": os.path.isfile(os.path.join(REPO_ROOT, p))} for p in RULE_SOURCES]


def convert(sql, src_from="mssql", src_to="oracle"):
    """같은 DB 면 원문 그대로. MSSQL → Oracle 변환은 port_pkg.md 절차(AI 판단)라 이 팩은 None(미검증)."""
    f, t = _norm(src_from), _norm(src_to)
    if f == t or not f:
        return sql
    return None


def check(sql):
    """MSSQL 키워드 잔존 검사. 주석 제외. 반환 [{rule, line, text}]."""
    body = _BLOCK_COMMENT.sub(lambda m: "\n" * m.group(0).count("\n"), sql or "")
    hits = []
    for no, line in enumerate(body.splitlines(), 1):
        code = _LINE_COMMENT.sub("", line)
        for k, rx in _COMPILED:
            for _ in rx.finditer(code):
                hits.append({"rule": k["rule"], "line": no, "text": line.strip()})
    return hits


def check_file(path):
    with open(path, encoding="utf-8", errors="replace") as fh:
        return check(fh.read())


CONTRACT = {
    "dbConvert": {"convert": convert, "rules": rules, "check": check},
    "tobeDb": {"runner": "tools/DbConn/run_sql.py", "check_file": check_file},
}
