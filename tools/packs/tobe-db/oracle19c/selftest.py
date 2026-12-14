# -*- coding: utf-8 -*-
"""oracle19c 팩 자기 시험. 표본 문자열 검사만 함. DB 접속, 쓰기 없음."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import contract  # noqa: E402

fails = []


def expect(name, cond, detail=""):
    print(("PASS " if cond else "FAIL ") + name + (" : " + detail if detail else ""))
    if not cond:
        fails.append(name)


mssql_sample = "SELECT GETDATE() FROM T WITH (NOLOCK)"
oracle_sample = "SELECT NVL(A, 0), SYSDATE FROM T WHERE INSTR(B, 'x') > 0 -- GETDATE() 주석"

h1 = contract.check(mssql_sample)
expect("MSSQL 표본 'GETDATE() NOLOCK' 잔존 2건", len(h1) == 2, "%d건 %s" % (len(h1), [h["rule"] for h in h1]))
h2 = contract.check(oracle_sample)
expect("Oracle 표본 0건", len(h2) == 0, "%d건" % len(h2))
h3 = contract.check("SELECT ISNULL(A,0), IIF(B=1,1,0), CHARINDEX('a',C), N'x' FROM T /* DATEADD( */")
expect("ISNULL, IIF, CHARINDEX, N' 4건(블록 주석 제외)", len(h3) == 4, "%d건" % len(h3))

expect("rules mssql→oracle 8건", len(contract.rules("mssql", "oracle") or []) == 8)
expect("rules 같은 DB 빈 목록", contract.rules("oracle", "oracle") == [])
expect("convert 같은 DB 원문", contract.convert("SELECT 1 FROM DUAL", "oracle", "oracle") == "SELECT 1 FROM DUAL")
expect("convert mssql→oracle 미검증(None)", contract.convert("SELECT 1", "mssql", "oracle") is None)

srcs = contract.rule_sources()
expect("규칙 원본 경로 2건 존재", all(s["exists"] for s in srcs), json.dumps(srcs, ensure_ascii=False))

with open(os.path.join(contract.PACK_DIR, "pack.json"), encoding="utf-8") as fh:
    pack = json.load(fh)
expect("pack.json provides", pack.get("provides") == ["tobeDb", "dbConvert"])
expect("pack.json skills", pack.get("skills") == ["db"])
expect("pack.json requires", pack.get("requires") == ["oracledb", "sqlplus"])
expect("pack.json tobeDb.compile 파일 존재", os.path.exists(os.path.join(contract.PACK_DIR, "..", "..", "..", "..", pack["tobeDb"]["compile"])))

print("RESULT %s %d/%d" % ("FAIL" if fails else "PASS", 12 - len(fails), 12))
sys.exit(1 if fails else 0)
