"""배치 회차 소요 순위표 생성기.

속도점검 회신([L2] 회차 짝 맞춤 결과, [L1] END 로그 설명, [L2-0] 대상별 순위)과 대상 목록을 받아
Doc/PERF_점검/BATCH/<도메인>/<대상>_진행순서_<일자>.md 표를 만든다.

보정 규칙(결정 B3)
  1. END 로그 설명에 [분:초] 가 있으면 그 값을 회차 소요로 씀
  2. 없으면 첫 START ~ END(또는 ERROR) 시각 차로 계산함
  3. 호출 1번에 START 를 2번 남기는 프로그램은 END 없는 START 바로 뒤 START(간격 --double-start-sec 이하)를 한 회차로 묶음
정렬(결정 P11)
  끝난 회차 평균(소수 1자리 반올림) 큰 순서, 같으면 최대 큰 순서. 같은 값은 같은 순위([L2-0] RANK 와 같음).
  끝난 회차가 없는 대상은 그 뒤, 로그가 없는 대상은 맨 뒤.

입력
  --json <파일>       고정 입력 JSON(형식은 tools/Role/dbeng/skills/role-dbeng-batch-duration-rank/SKILL.md)
  --runs <txt|csv>    [L2] 결과. 머리 행 PROGRAM_NAME, START_DATE, END_DATE, END_TYPE, ELAPSED_MIN. 구분자 쉼표, 탭, |
  --end-desc <csv>    [L1] END 행. 머리 행 PROGRAM_NAME, EVENT_DATE, DESCRIPTION. END_DATE 와 EVENT_DATE 가 같은 회차에 붙임
  --summary <csv>     [L2-0] 결과. 회차 행이 없는 대상에만 씀. 머리 행 TARGET, RUNS, DONE_RUNS, ERR_RUNS, AVG_MIN, MAX_MIN, LAST_MIN
  --targets <파일|쉼표 목록>  대상 프로그램 목록. 로그가 없는 대상도 표 끝에 적음
  --double-start <쉼표 목록>  START 2번 기록 프로그램. 비우면 KNOWN_DOUBLE_START 2개와 간격 기준으로 묶음
출력
  --domain SCP --date 20261204 [--name PR_SCP_RPT_GLOBAL_PSI_MD_MM_외36] [--out-dir Doc/PERF_점검/BATCH] [--out <파일>] [--force]
  같은 이름 파일이 있으면 --force 없이는 쓰지 않음(손으로 만든 진행순서 md 보호)
"""
from __future__ import annotations

import argparse
import csv
import io
import json
import re
import sys
from dataclasses import dataclass, field
from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
BRACKET_MMSS = re.compile(r"\[(\d{1,4}):(\d{2})\]")
# 호출 1번에 START 를 2번 남기는 SP(진행순서_20261204.md 25, 36행). --double-start 를 주면 이 목록 대신 씀
KNOWN_DOUBLE_START = ("PR_SCP_XLS_PSI_GLOBAL_S", "PR_SCP_RPT_GLOBAL_PSI_STD_DIO")
DATE_FMTS = ("%Y-%m-%d %H:%M:%S", "%Y-%m-%d %H:%M", "%Y/%m/%d %H:%M:%S", "%Y/%m/%d %H:%M", "%Y%m%d%H%M%S")


@dataclass
class Run:
    start: datetime | None = None
    end: datetime | None = None
    end_type: str = ""          # END, ERROR, 빈 값 = 미종료
    elapsed: Decimal | None = None
    end_mmss: str = ""          # END 설명에서 뽑은 [분:초]
    starts: int = 1             # 묶은 START 수
    method: str = ""            # desc, start_end, start_end_min, raw
    whole_min: bool = False     # 회신이 첫 START ~ END 분 단위 값만 준 회차


@dataclass
class Target:
    name: str
    runs: list[Run] = field(default_factory=list)
    summary: dict | None = None
    note: str = ""


def parse_dt(v) -> datetime | None:
    if v is None:
        return None
    s = str(v).strip()
    if not s or s.upper() in ("NONE", "NULL"):
        return None
    for f in DATE_FMTS:
        try:
            return datetime.strptime(s, f)
        except ValueError:
            pass
    raise ValueError(f"날짜 형식 미지원: {s}")


def dec(v) -> Decimal | None:
    if v is None or str(v).strip() in ("", "None", "NULL"):
        return None
    return Decimal(str(v).strip())


def mmss_to_min(mmss: str) -> Decimal:
    m, s = mmss.split(":")
    return Decimal(int(m)) + Decimal(int(s)) / Decimal(60)


def mmss_from_desc(desc: str) -> str:
    m = BRACKET_MMSS.search(desc or "")
    return f"{m.group(1)}:{m.group(2)}" if m else ""


def r1(v: Decimal) -> Decimal:
    return v.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


# ---------------------------------------------------------------- 입력 읽기
def read_table(path: Path) -> list[dict]:
    text = path.read_text(encoding="utf-8-sig")
    lines = [ln for ln in text.splitlines() if ln.strip() and not set(ln.strip()) <= set("-|+ ")]
    if not lines:
        return []
    head = lines[0]
    delim = "|" if "|" in head else ("\t" if "\t" in head else ",")
    rdr = csv.reader(io.StringIO("\n".join(lines)), delimiter=delim)
    rows = [[c.strip() for c in r] for r in rdr]
    if delim == "|":
        rows = [[c for i, c in enumerate(r) if not (c == "" and i in (0, len(r) - 1))] for r in rows]
    keys = [k.upper() for k in rows[0]]
    return [dict(zip(keys, r)) for r in rows[1:]]


def load_csv_inputs(a) -> tuple[list[str], dict[str, Target]]:
    targets = read_targets(a.targets) if a.targets else []
    tmap: dict[str, Target] = {}
    if a.runs:
        for r in read_table(Path(a.runs)):
            t = tmap.setdefault(r["PROGRAM_NAME"], Target(r["PROGRAM_NAME"]))
            t.runs.append(Run(start=parse_dt(r.get("START_DATE")), end=parse_dt(r.get("END_DATE")),
                              end_type=(r.get("END_TYPE") or "").strip().upper().replace("NONE", ""),
                              elapsed=dec(r.get("ELAPSED_MIN"))))
    if a.end_desc:
        for r in read_table(Path(a.end_desc)):
            t = tmap.get(r["PROGRAM_NAME"])
            ed = parse_dt(r.get("EVENT_DATE"))
            if not t or ed is None:
                continue
            for run in t.runs:
                if run.end == ed and run.end_type == "END":
                    run.end_mmss = mmss_from_desc(r.get("DESCRIPTION", ""))
    if a.summary:
        for r in read_table(Path(a.summary)):
            t = tmap.setdefault(r["TARGET"], Target(r["TARGET"]))
            if not t.runs:
                t.summary = {k.lower(): r.get(k) for k in ("RUNS", "DONE_RUNS", "ERR_RUNS", "AVG_MIN", "MAX_MIN", "LAST_MIN")}
    return targets or sorted(tmap), tmap


def read_targets(v: str) -> list[str]:
    p = Path(v)
    if p.exists():
        txt = p.read_text(encoding="utf-8-sig")
        return [x.strip() for x in re.split(r"[\s,]+", txt) if x.strip()]
    return [x.strip() for x in v.split(",") if x.strip()]


def load_json(path: Path) -> tuple[dict, list[str], dict[str, Target]]:
    fx = json.loads(path.read_text(encoding="utf-8"))
    tmap: dict[str, Target] = {}
    for name, d in fx.get("data", {}).items():
        t = Target(name, note=d.get("note", ""))
        for r in d.get("runs", []):
            whole = r.get("start_end_min") is not None
            t.runs.append(Run(start=parse_dt(r.get("start")), end=parse_dt(r.get("end")),
                              end_type=(r.get("end_type") or "").upper(),
                              elapsed=dec(r.get("start_end_min") if whole else r.get("min")),
                              end_mmss=r.get("end_mmss") or mmss_from_desc(r.get("end_desc", "")),
                              whole_min=whole))
        if "summary" in d:
            t.summary = d["summary"]
        tmap[name] = t
    return fx, fx.get("targets") or list(tmap), tmap


# ---------------------------------------------------------------- 계산
def merge_double_start(runs: list[Run], gap_sec: int, forced: bool) -> list[Run]:
    """END 없는 START 바로 뒤 START 를 한 회차로 묶음. runs 는 시작 시각 오름차순."""
    out: list[Run] = []
    for r in runs:
        prev = out[-1] if out else None
        if (prev and not prev.end_type and prev.start and r.start
                and (forced or (r.start - prev.start).total_seconds() <= gap_sec)):
            prev.end, prev.end_type, prev.end_mmss = r.end, r.end_type, r.end_mmss
            prev.elapsed = None
            prev.starts += 1
            continue
        out.append(Run(**{k: getattr(r, k) for k in r.__dataclass_fields__}))
    return out


def run_minutes(r: Run) -> Decimal | None:
    if not r.end_type:
        return None
    if r.end_mmss:
        r.method = "desc"
        return mmss_to_min(r.end_mmss)
    if r.start and r.end:
        secs = Decimal(int((r.end - r.start).total_seconds()))
        whole_min = r.start.second == 0 and r.end.second == 0
        r.method = "start_end_min" if whole_min else "start_end"
        return secs / Decimal(60)
    if r.elapsed is not None:
        r.method = "start_end_min" if r.whole_min else "raw"
        return r.elapsed
    return None


def fmt(v: Decimal | None, whole: bool = False) -> str:
    if v is None:
        return ""
    if whole and v == v.to_integral_value():
        return str(int(v))
    return str(r1(v))


def summarize(t: Target, gap_sec: int, forced: set[str]) -> dict:
    if t.runs:
        runs = sorted(t.runs, key=lambda r: r.start or datetime.min)
        merged = merge_double_start(runs, gap_sec, t.name in forced)
        mins = [(r, run_minutes(r)) for r in merged]
        done = [(r, m) for r, m in mins if m is not None]
        whole = bool(done) and all(r.method == "start_end_min" for r, _ in done)
        avg = r1(sum(m for _, m in done) / len(done)) if done else None
        mx = max((m for _, m in done), default=None)
        last = done[-1][1] if done else None
        notes = []
        descs = [r.end_mmss for r, _ in done if r.method == "desc"]
        if descs:
            notes.append("END 설명 " + ", ".join(descs))
        if any(r.method in ("start_end", "start_end_min") for r, _ in done):
            notes.append("첫 START ~ END" + (" 분 단위" if whole else ""))
        if any(r.starts > 1 for r in merged):
            notes.append("호출 1번 START 2번 묶음")
        return {"runs": len(merged), "done": len(done),
                "err": sum(1 for r in merged if r.end_type == "ERROR"),
                "open": sum(1 for r in merged if not r.end_type),
                "avg": avg, "max": mx, "last": last, "whole": whole,
                "note": t.note or (". ".join(notes) if notes else "없음")}
    s = t.summary or {}
    runs = int(s.get("runs") or 0)
    done = int(s.get("done_runs") if s.get("done_runs") is not None else runs)
    return {"runs": runs, "done": done, "err": int(s.get("err_runs") or 0), "open": runs - done,
            "avg": dec(s.get("avg_min")), "max": dec(s.get("max_min")), "last": dec(s.get("last_min")),
            "whole": False, "note": t.note or ("없음" if runs else "")}


def rank_rows(targets: list[str], tmap: dict[str, Target], gap_sec: int, forced: set[str]) -> list[dict]:
    rows = []
    for name in dict.fromkeys(list(targets) + [n for n in tmap if n not in targets]):
        t = tmap.get(name)
        s = summarize(t, gap_sec, forced) if t else {"runs": 0, "done": 0, "err": 0, "open": 0, "avg": None,
                                                     "max": None, "last": None, "whole": False, "note": ""}
        s["target"] = name
        rows.append(s)
    # 그룹 0 = 끝난 회차 있음, 1 = 회차는 있으나 끝난 회차 없음, 2 = 로그 없음
    for s in rows:
        s["grp"] = 0 if s["avg"] is not None else (1 if s["runs"] else 2)
    order = sorted(rows, key=lambda s: (s["grp"], -(s["avg"] or 0), -(s["max"] or 0),
                                        s["target"] if s["grp"] < 2 else ""))
    order = [s for s in order if s["grp"] < 2] + [s for s in rows if s["grp"] == 2]
    prev_key, rank = None, 0
    for i, s in enumerate(order, 1):
        key = (s["grp"], s["avg"], s["max"]) if s["grp"] == 0 else (s["grp"],)
        if key != prev_key:
            rank, prev_key = i, key
        s["rank"] = rank
    return order


# ---------------------------------------------------------------- 출력
def row_cells(s: dict) -> list[str]:
    if s["grp"] == 2:
        return [str(s["rank"]), s["target"], "0", "회신 기간 실행 기록 없음", "", "", "", "", s["note"] or "로그 0건"]
    if s["grp"] == 1:
        return [str(s["rank"]), s["target"], str(s["runs"]), "끝난 회차 없음", "", "",
                str(s["err"]), str(s["open"]), s["note"]]
    return [str(s["rank"]), s["target"], str(s["runs"]), fmt(s["avg"]), fmt(s["max"], s["whole"]),
            fmt(s["last"], s["whole"]), str(s["err"]), str(s["open"]), s["note"]]


HEAD = ["순위", "대상", "회차 수", "평균", "최대", "최근 소요", "오류 회차", "미종료 회차", "보정"]


def render(rows: list[dict], domain: str, date: str, source: str) -> str:
    d = f"{date[:4]}-{date[4:6]}-{date[6:8]}"
    out = [f"# {domain} BATCH JOB 속도개선 진행 순서 ({d})", ""]
    if source:
        out.append(f"- 근거 회신: {source}")
    out += ["- 정렬: 끝난 회차 평균 소요 큰 순서, 같으면 최대 소요 큰 순서(결정 P11)",
            "- 보정 소요: END 로그 설명의 [분:초] 값을 먼저 쓰고, 없으면 첫 START ~ END 로 계산함. "
            "호출 1번에 START 를 2번 남기는 프로그램은 한 회차로 셈(결정 B3)",
            "- 단위: 분", "", "## 진행 순서", "",
            "| " + " | ".join(HEAD) + " |", "|" + "---|" * len(HEAD)]
    out += ["| " + " | ".join(row_cells(s)) + " |" for s in rows]
    return "\n".join(out) + "\n"


def out_path(out_dir: Path, domain: str, targets: list[str], date: str, name: str = "") -> Path:
    if not name:
        first = targets[0] if targets else "대상없음"
        name = first + (f"_외{len(targets) - 1}" if len(targets) > 1 else "")
    return out_dir / domain / f"{name}_진행순서_{date}.md"


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="배치 회차 소요 순위표 생성기")
    ap.add_argument("--json")
    ap.add_argument("--runs")
    ap.add_argument("--end-desc")
    ap.add_argument("--summary")
    ap.add_argument("--targets")
    ap.add_argument("--double-start", default="")
    ap.add_argument("--double-start-sec", type=int, default=60)
    ap.add_argument("--domain")
    ap.add_argument("--date")
    ap.add_argument("--source", default="")
    ap.add_argument("--out-dir", default=str(ROOT / "Doc" / "PERF_점검" / "BATCH"))
    ap.add_argument("--out")
    ap.add_argument("--name", default="", help="파일 이름 대상 부분. 비우면 첫 대상_외N")
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args(argv)
    meta = {}
    if a.json:
        meta, targets, tmap = load_json(Path(a.json))
    else:
        targets, tmap = load_csv_inputs(a)
    if a.targets and a.json:
        targets = read_targets(a.targets)
    domain = a.domain or meta.get("domain")
    date = a.date or meta.get("date")
    if not domain or not date:
        ap.error("--domain, --date 가 필요함(고정 입력 JSON 의 domain, date 로도 줄 수 있음)")
    ds = a.double_start or ",".join(meta.get("double_start", KNOWN_DOUBLE_START))
    forced = set(x.strip() for x in ds.split(",") if x.strip())
    rows = rank_rows(targets, tmap, a.double_start_sec, forced)
    md = render(rows, domain, date, a.source or meta.get("source_line", ""))
    path = Path(a.out) if a.out else out_path(Path(a.out_dir), domain, targets, date, a.name or meta.get("name", ""))
    if path.exists() and not a.force:
        print(f"이미 있음(덮어쓰려면 --force): {path}", file=sys.stderr)
        return 2
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(md, encoding="utf-8")
    print(f"작성 {path} · 대상 {len(rows)}개 · 끝난 회차 있는 대상 {sum(1 for s in rows if s['grp'] == 0)}개")
    return 0


if __name__ == "__main__":
    sys.exit(main())
