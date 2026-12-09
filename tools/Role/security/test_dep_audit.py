# -*- coding: utf-8 -*-
"""dep_audit.py 시험. 실행: python tools/Role/security/test_dep_audit.py

임시 폴더에 가짜 pnpm lock 1개(취약 버전 1.0.0, 고친 버전 1.2.0 두 줄)와 OSV JSON 1개를 두고
- 취약 버전 1건 검출(고친 버전 1.2.0, 위험도 HIGH)
- 고친 버전 0건 검출
- snapshots 절의 같은 키는 두 번 세지 않음
- Gradle 버전 없는 줄 = 버전 미확인 1건, Maven 한정자 버전(2.0.0-M4 < 2.0.0) 대조
- 원장 폴더가 비면 취약 0건, 머리줄만 있는 csv
를 확인함.
"""
import csv
import json
import os
import sys
import tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dep_audit  # noqa: E402

LOCK = """lockfileVersion: '9.0'

importers:

  .:
    dependencies:
      fake-vuln-pkg:
        specifier: ^1.0.0
        version: 1.0.0

packages:

  fake-vuln-pkg@1.0.0:
    resolution: {integrity: sha512-AAAA}

  fake-vuln-pkg@1.2.0:
    resolution: {integrity: sha512-BBBB}

  '@fake/scoped@3.0.0':
    resolution: {integrity: sha512-CCCC}

snapshots:

  fake-vuln-pkg@1.0.0: {}

  fake-vuln-pkg@1.2.0: {}
"""

GRADLE = """plugins {
    id 'java'
}
dependencies {
    implementation 'org.example:fake-lib:2.0.0-M4'
    implementation 'org.example:fake-lib-ok:2.0.0'
    implementation 'org.example:managed-lib'
//  implementation 'org.example:commented:0.1'
}
"""

OSV_NPM = {
    "id": "GHSA-fake-0001-test",
    "aliases": ["CVE-2099-0001"],
    "database_specific": {"severity": "HIGH"},
    "affected": [{
        "package": {"ecosystem": "npm", "name": "fake-vuln-pkg"},
        "ranges": [{"type": "SEMVER", "events": [{"introduced": "0"}, {"fixed": "1.2.0"}]}],
    }],
}
OSV_MVN = [{
    "id": "GHSA-fake-0002-test",
    "severity": [{"type": "CVSS_V3", "score": "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H"}],
    "affected": [
        {"package": {"ecosystem": "Maven", "name": "org.example:fake-lib"},
         "ranges": [{"type": "ECOSYSTEM", "events": [{"introduced": "0"}, {"fixed": "2.0.0"}]}]},
        {"package": {"ecosystem": "Maven", "name": "org.example:fake-lib-ok"},
         "ranges": [{"type": "ECOSYSTEM", "events": [{"introduced": "0"}, {"fixed": "2.0.0"}]}]},
    ],
}]


def read(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def main() -> int:
    fails = []
    with tempfile.TemporaryDirectory() as td:
        with open(os.path.join(td, "pnpm-lock.yaml"), "w", encoding="utf-8") as f:
            f.write(LOCK)
        with open(os.path.join(td, "build.gradle"), "w", encoding="utf-8") as f:
            f.write(GRADLE)
        os.makedirs(os.path.join(td, "osv", "npm"))
        with open(os.path.join(td, "osv", "npm", "GHSA-fake-0001-test.json"), "w", encoding="utf-8") as f:
            json.dump(OSV_NPM, f)
        os.makedirs(os.path.join(td, "osv_empty"))

        # 1) 가짜 lock 1개만: 취약 1건, 고친 버전 0건
        out1 = os.path.join(td, "o1", "audit.csv")
        rc = dep_audit.main(["--root", td, "--fe-lock", "pnpm-lock.yaml", "--gradle", "", "--pkg", "",
                             "--osv", "osv", "--out", out1, "--inv-out", os.path.join(td, "o1", "inv.csv")])
        rows = read(out1)
        inv = read(os.path.join(td, "o1", "inv.csv"))
        vuln = [r for r in rows if r["status"] == "VULN"]
        if rc != 0:
            fails.append(f"종료 코드 {rc}")
        if len(vuln) != 1:
            fails.append(f"취약 {len(vuln)}건, 기대 1건")
        elif (vuln[0]["package"], vuln[0]["version"], vuln[0]["vuln_id"], vuln[0]["severity"],
              vuln[0]["fixed_version"]) != ("fake-vuln-pkg", "1.0.0", "GHSA-fake-0001-test", "HIGH", "1.2.0"):
            fails.append(f"취약 행 값 {vuln[0]}")
        if [r for r in vuln if r["version"] == "1.2.0"]:
            fails.append("고친 버전 1.2.0 검출됨")
        if len(inv) != 3:
            fails.append(f"목록 {len(inv)}개, 기대 3개(snapshots 중복 제외)")
        if not [r for r in inv if r["package"] == "@fake/scoped" and r["version"] == "3.0.0"]:
            fails.append("범위 이름(@scope) 분리 실패")

        # 2) Gradle: 한정자 버전 취약 1건, 2.0.0 은 0건, 버전 없는 줄 1건, 주석 줄 0건
        with open(os.path.join(td, "osv", "mvn.json"), "w", encoding="utf-8") as f:
            json.dump(OSV_MVN, f)
        out2 = os.path.join(td, "o2", "audit.csv")
        dep_audit.main(["--root", td, "--fe-lock", "", "--gradle", "build.gradle", "--pkg", "",
                        "--osv", "osv", "--out", out2, "--inv-out", os.path.join(td, "o2", "inv.csv")])
        rows2 = read(out2)
        v2 = [(r["package"], r["version"]) for r in rows2 if r["status"] == "VULN"]
        u2 = [r["package"] for r in rows2 if r["status"] == "VERSION_UNKNOWN"]
        if v2 != [("org.example:fake-lib", "2.0.0-M4")]:
            fails.append(f"Maven 취약 {v2}")
        if u2 != ["org.example:managed-lib"]:
            fails.append(f"버전 미확인 {u2}")
        sev = [r["severity"] for r in rows2 if r["status"] == "VULN"]
        if sev and not sev[0].startswith("미확인"):
            fails.append(f"CVSS 벡터만 있는 위험도 {sev}")

        # 3) 원장 없음: 머리줄만
        out3 = os.path.join(td, "o3", "audit.csv")
        dep_audit.main(["--root", td, "--fe-lock", "pnpm-lock.yaml", "--gradle", "", "--pkg", "",
                        "--osv", "osv_empty", "--out", out3, "--inv-out", os.path.join(td, "o3", "inv.csv")])
        if read(out3):
            fails.append("원장 없을 때 행이 있음")

    print(f"[test] npm 취약={len(vuln)} maven 취약={len(v2)} 버전미확인={len(u2)}")
    if fails:
        for x in fails:
            print("[FAIL]", x)
        return 1
    print("[PASS] 취약 버전 1건 검출, 고친 버전 0건")
    return 0


if __name__ == "__main__":
    sys.exit(main())
