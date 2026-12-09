# -*- coding: utf-8 -*-
"""의존 패키지 취약점 점검(오프라인 OSV 원장 대조).

실행: python tools/Role/security/dep_audit.py [--root C:/Projects/NSCM] [--osv tools/Role/security/osv]
        [--out Doc/VMO_ROLES/security/dep_audit.csv] [--inv-out Doc/VMO_ROLES/security/dep_inventory.csv]
        [--fe-lock nscm-fe/pnpm-lock.yaml] [--gradle nscm-be/build.gradle] [--pkg tools/VibeManager/package.json]

입력
- pnpm-lock.yaml(lockfileVersion 9.0) packages 절의 '이름@버전' 키 → npm
- build.gradle dependencies 의 'group:artifact:version' 줄, plugins 의 id 'x' version 'y' 줄 → Maven
  버전 없는 줄(Spring Boot BOM 관리)은 status=VERSION_UNKNOWN 으로 적음
- package.json dependencies, devDependencies → npm(범위 지정 ^ ~ 은 앞 기호를 떼고 대조, note 에 표시)
원장
- --osv 폴더 아래 *.json(OSV 항목 1건 또는 목록), *.zip(OSV 생태계 all.zip). 네트워크 접근 없음
- zip 은 대상 패키지 이름이 든 항목만 읽음
출력
- dep_audit.csv : 취약 행(status=VULN)과 버전 미확인 행(status=VERSION_UNKNOWN), 원장이 없으면 머리줄만
- dep_inventory.csv : 읽은 패키지 전체(출처, 생태계, 이름, 버전, 줄)
종료 코드 0 = 정상 실행(취약 건수와 무관), 2 = 입력 파일 읽기 실패
"""
import argparse
import csv
import glob
import json
import os
import re
import sys
import time
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))

AUDIT_COLS = ["source", "ecosystem", "package", "version", "vuln_id", "aliases",
              "severity", "fixed_version", "status", "line", "note"]
INV_COLS = ["source", "ecosystem", "package", "version", "line", "note"]


# ---------------------------------------------------------------- 입력 읽기
def read_pnpm_lock(path, rel):
    """packages: 절의 2칸 들여쓴 키만 읽음. snapshots 절은 같은 키 + 피어 표기라 건너뜀."""
    out, seen = [], set()
    in_pkgs = False
    key_re = re.compile(r"^  '?([^'\s][^']*?)'?:\s*$")
    with open(path, encoding="utf-8") as f:
        for no, line in enumerate(f, 1):
            if not line.strip():
                continue
            if not line.startswith(" "):
                in_pkgs = line.startswith("packages:")
                continue
            if not in_pkgs:
                continue
            m = key_re.match(line.rstrip("\n"))
            if not m:
                continue
            key = m.group(1)
            at = key.rfind("@")
            if at <= 0:
                continue
            name, ver = key[:at], key[at + 1:]
            ver = ver.split("(")[0]
            if (name, ver) in seen:
                continue
            seen.add((name, ver))
            out.append({"source": rel, "ecosystem": "npm", "package": name,
                        "version": ver, "line": no, "note": ""})
    return out


GRADLE_DEP_RE = re.compile(
    r"^\s*(implementation|api|compileOnly|runtimeOnly|testImplementation|testRuntimeOnly|"
    r"annotationProcessor|testCompileOnly|testAnnotationProcessor|developmentOnly|providedRuntime|"
    r"providedCompile)\s*\(?\s*['\"]([^'\"]+)['\"]")
GRADLE_PLUGIN_RE = re.compile(r"^\s*id\s*\(?\s*['\"]([^'\"]+)['\"]\s*\)?\s*version\s*['\"]([^'\"]+)['\"]")
# 플러그인 id → Maven 좌표(OSV Maven 원장 이름). 이 저장소 build.gradle 에 있는 것만 둠
PLUGIN_TO_MAVEN = {
    "org.springframework.boot": "org.springframework.boot:spring-boot",
    "io.spring.dependency-management": "io.spring.gradle:dependency-management-plugin",
    "com.diffplug.spotless": "com.diffplug.spotless:spotless-plugin-gradle",
}


def read_gradle(path, rel):
    out = []
    with open(path, encoding="utf-8") as f:
        for no, line in enumerate(f, 1):
            s = line.lstrip()
            if s.startswith("//") or s.startswith("*") or s.startswith("/*"):
                continue
            m = GRADLE_PLUGIN_RE.match(line)
            if m:
                pid, ver = m.group(1), m.group(2)
                name = PLUGIN_TO_MAVEN.get(pid, pid)
                out.append({"source": rel, "ecosystem": "Maven", "package": name, "version": ver,
                            "line": no, "note": "plugin " + pid})
                continue
            m = GRADLE_DEP_RE.match(line)
            if not m:
                continue
            parts = m.group(2).split(":")
            if len(parts) < 2:
                continue
            name = parts[0] + ":" + parts[1]
            ver = parts[2] if len(parts) >= 3 else ""
            out.append({"source": rel, "ecosystem": "Maven", "package": name, "version": ver,
                        "line": no, "note": m.group(1) + ("" if ver else " 버전 없음(BOM 관리)")})
    return out


def read_package_json(path, rel):
    out = []
    with open(path, encoding="utf-8") as f:
        text = f.read()
    data = json.loads(text)
    lines = text.splitlines()
    for sec in ("dependencies", "devDependencies", "optionalDependencies"):
        for name, spec in (data.get(sec) or {}).items():
            no = next((i for i, ln in enumerate(lines, 1) if ('"' + name + '"') in ln), 0)
            ver = re.sub(r"^[\^~>=<\s]+", "", str(spec))
            note = sec + ("" if ver == spec else " 범위 지정 " + str(spec))
            if not re.match(r"^\d", ver):
                note += " 버전 형식 미지원"
                ver = ""
            out.append({"source": rel, "ecosystem": "npm", "package": name, "version": ver,
                        "line": no, "note": note})
    return out


# ---------------------------------------------------------------- 버전 비교
_QUAL = {"alpha": 1, "a": 1, "beta": 2, "b": 2, "milestone": 3, "m": 3, "rc": 4, "cr": 4,
         "snapshot": 5, "": 6, "ga": 6, "final": 6, "release": 6, "sp": 7}


def _tokens(v):
    v = v.strip().lower().lstrip("v").split("+")[0]
    toks = re.findall(r"\d+|[a-z]+", v)
    return toks


def version_key(v, eco):
    """npm = semver(사전 배포 < 정식), Maven = ComparableVersion 근사.
    숫자 토큰은 (0,n), 한정자는 순위 표의 (−1,순위) 또는 모르는 한정자 (1,문자열)."""
    if eco == "npm":
        core, _, pre = v.lstrip("v").split("+")[0].partition("-")
        nums = [int(x) if x.isdigit() else 0 for x in core.split(".")]
        nums += [0] * (3 - len(nums))
        if not pre:
            return (tuple(nums), (1,))
        pk = tuple((0, int(p), "") if p.isdigit() else (1, 0, p) for p in pre.split("."))
        return (tuple(nums), (0,) + pk)
    key = []
    for t in _tokens(v):
        if t.isdigit():
            key.append((0, int(t), ""))
        elif t in _QUAL:
            key.append((-1, _QUAL[t], ""))
        else:
            key.append((1, 0, t))
    while key and key[-1] in ((0, 0, ""), (-1, 6, "")):
        key.pop()
    return tuple(key)


def _cmp(a, b, eco):
    ka, kb = version_key(a, eco), version_key(b, eco)
    if eco != "npm":
        n = max(len(ka), len(kb))
        pad = (0, 0, "")
        ka = ka + (pad,) * (n - len(ka))
        kb = kb + (pad,) * (n - len(kb))
    return (ka > kb) - (ka < kb)


def match_affected(aff, version, eco):
    """OSV affected 1개 대조. 반환 (영향 여부, 고친 버전 목록)."""
    fixed_all = []
    hit = version in (aff.get("versions") or [])
    for rg in aff.get("ranges") or []:
        if rg.get("type") not in ("SEMVER", "ECOSYSTEM"):
            continue
        start = None
        for ev in rg.get("events") or []:
            if "introduced" in ev:
                start = ev["introduced"]
            elif "fixed" in ev:
                fixed_all.append(ev["fixed"])
                if start is not None and not hit:
                    lo = start == "0" or _cmp(version, start, eco) >= 0
                    if lo and _cmp(version, ev["fixed"], eco) < 0:
                        hit = True
                start = None
            elif "last_affected" in ev:
                if start is not None and not hit:
                    lo = start == "0" or _cmp(version, start, eco) >= 0
                    if lo and _cmp(version, ev["last_affected"], eco) <= 0:
                        hit = True
                start = None
            elif "limit" in ev:
                if start is not None and not hit:
                    lo = start == "0" or _cmp(version, start, eco) >= 0
                    if lo and _cmp(version, ev["limit"], eco) < 0:
                        hit = True
                start = None
        if start is not None and not hit:
            if start == "0" or _cmp(version, start, eco) >= 0:
                hit = True
    return hit, fixed_all


def severity_of(vuln, aff):
    for src in (aff.get("database_specific") or {}, aff.get("ecosystem_specific") or {},
                vuln.get("database_specific") or {}):
        s = src.get("severity")
        if isinstance(s, str) and s:
            return s.upper()
    sev = vuln.get("severity") or aff.get("severity") or []
    if sev:
        return "미확인(" + "/".join(sorted({x.get("type", "") for x in sev})) + " 벡터만)"
    return "미확인"


# ---------------------------------------------------------------- 원장 읽기
def _norm_eco(e):
    e = (e or "").split(":")[0]
    return {"npm": "npm", "maven": "Maven"}.get(e.lower(), e)


def load_osv(osv_dir, wanted):
    """wanted = {(eco, name)}. 반환 {(eco,name): [vuln...]}, 읽은 파일 수, 읽은 항목 수."""
    idx, nfiles, nvulns = {}, 0, 0
    if not os.path.isdir(osv_dir):
        return idx, 0, 0
    names_b = {n.encode("utf-8") for _, n in wanted}

    def add(v):
        nonlocal nvulns
        if not isinstance(v, dict) or "id" not in v:
            return
        used = False
        for aff in v.get("affected") or []:
            p = aff.get("package") or {}
            k = (_norm_eco(p.get("ecosystem")), p.get("name"))
            if k in wanted:
                idx.setdefault(k, []).append(v)
                used = True
        nvulns += 1 if used else 0

    for path in sorted(glob.glob(os.path.join(osv_dir, "**", "*"), recursive=True)):
        low = path.lower()
        if low.endswith(".json"):
            nfiles += 1
            try:
                with open(path, encoding="utf-8") as f:
                    data = json.load(f)
            except (OSError, ValueError) as e:
                print(f"[dep_audit] 원장 읽기 실패 {os.path.basename(path)}: {e}", file=sys.stderr)
                continue
            for v in data if isinstance(data, list) else (data.get("vulns") or [data]):
                add(v)
        elif low.endswith(".zip"):
            nfiles += 1
            with zipfile.ZipFile(path) as z:
                for info in z.infolist():
                    if not info.filename.endswith(".json"):
                        continue
                    raw = z.read(info)
                    if not any(b'"' + n + b'"' in raw for n in names_b):
                        continue
                    try:
                        add(json.loads(raw.decode("utf-8")))
                    except ValueError:
                        continue
    return idx, nfiles, nvulns


# ---------------------------------------------------------------- 본체
def audit(pkgs, idx):
    rows = []
    for p in pkgs:
        if not p["version"]:
            rows.append({**p, "vuln_id": "", "aliases": "", "severity": "", "fixed_version": "",
                         "status": "VERSION_UNKNOWN"})
            continue
        for v in idx.get((p["ecosystem"], p["package"]), []):
            for aff in v.get("affected") or []:
                pk = aff.get("package") or {}
                if (_norm_eco(pk.get("ecosystem")), pk.get("name")) != (p["ecosystem"], p["package"]):
                    continue
                hit, fixed = match_affected(aff, p["version"], p["ecosystem"])
                if not hit:
                    continue
                later = sorted({x for x in fixed if _cmp(x, p["version"], p["ecosystem"]) > 0},
                               key=lambda x: version_key(x, p["ecosystem"]))
                rows.append({**p, "vuln_id": v["id"], "aliases": " ".join(v.get("aliases") or []),
                             "severity": severity_of(v, aff),
                             "fixed_version": " ".join(later) if later else "고친 버전 없음",
                             "status": "VULN"})
                break
    return rows


def write_csv(path, cols, rows):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    with open(path, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore")
        w.writeheader()
        for r in rows:
            w.writerow(r)


def main(argv=None):
    ap = argparse.ArgumentParser(description="의존 패키지 취약점 점검(오프라인 OSV)")
    ap.add_argument("--root", default=DEFAULT_ROOT)
    ap.add_argument("--fe-lock", default="nscm-fe/pnpm-lock.yaml")
    ap.add_argument("--gradle", default="nscm-be/build.gradle")
    ap.add_argument("--pkg", default="tools/VibeManager/package.json")
    ap.add_argument("--osv", default=os.path.relpath(os.path.join(HERE, "osv"), DEFAULT_ROOT))
    ap.add_argument("--out", default="Doc/VMO_ROLES/security/dep_audit.csv")
    ap.add_argument("--inv-out", default="Doc/VMO_ROLES/security/dep_inventory.csv")
    a = ap.parse_args(argv)
    t0 = time.time()

    def ab(p):
        return p if os.path.isabs(p) else os.path.join(a.root, p)

    pkgs, rc = [], 0
    for rel, fn in ((a.fe_lock, read_pnpm_lock), (a.gradle, read_gradle), (a.pkg, read_package_json)):
        if not rel:
            continue
        path = ab(rel)
        try:
            got = fn(path, rel.replace("\\", "/"))
        except (OSError, ValueError) as e:
            print(f"[dep_audit] 입력 읽기 실패 {rel}: {e}", file=sys.stderr)
            rc = 2
            continue
        print(f"[dep_audit] 입력 {rel}: {len(got)}개")
        pkgs.extend(got)

    wanted = {(p["ecosystem"], p["package"]) for p in pkgs if p["version"]}
    idx, nfiles, nvulns = load_osv(ab(a.osv), wanted)
    if nfiles == 0:
        print(f"[dep_audit] 원장 없음: {a.osv} 에 OSV json, zip 0개. 버전 미확인 행만 씀")
    else:
        print(f"[dep_audit] 원장 파일 {nfiles}개, 대상 패키지 관련 항목 {nvulns}건")

    rows = audit(pkgs, idx)
    write_csv(ab(a.out), AUDIT_COLS, rows)
    write_csv(ab(a.inv_out), INV_COLS, pkgs)
    nv = sum(1 for r in rows if r["status"] == "VULN")
    nu = sum(1 for r in rows if r["status"] == "VERSION_UNKNOWN")
    print(f"[dep_audit] 패키지 {len(pkgs)}개, 취약 {nv}건, 버전 미확인 {nu}건, "
          f"원장 {'있음' if nfiles else '없음'}, {time.time() - t0:.2f}초 → {a.out}")
    return rc


if __name__ == "__main__":
    sys.exit(main())
