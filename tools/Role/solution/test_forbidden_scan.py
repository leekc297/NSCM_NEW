# -*- coding: utf-8 -*-
"""forbidden_scan.py 시험.

1) 규칙 12종 각각 위반 1건 이상, 허용 예외 미검출을 임시 폴더 표본으로 확인
2) 실제 기본 경로 3곳 건수를 2026-12-08 점검 기대값과 비교, 10초 이내 확인

실행: python tools/Role/solution/test_forbidden_scan.py
"""
import os
import sys
import tempfile
import time
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import forbidden_scan as fs  # noqa: E402


def w(base, relpath, text):
    p = os.path.join(base, *relpath.split("/"))
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write(text)


class FixtureTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        b = cls.tmp.name
        # FE packages
        w(b, "nscm-fe/packages/shared/src/a/A.tsx", "\n".join([
            "import { X } from '../x/X';",                 # R01
            "import { Y } from './Y';",                     # 같은 폴더는 대상 아님
            "import { F } from '@features/admin';",         # R02 packages → @features
            "console.log('a');",                            # R03
            "// console.log('주석');",                       # 주석 제외
            "const v = p as any;",                          # R04 as any
            "function f(a: any) {}",                        # R04 : any
            "const e = <div style={{ color: 'red' }} />;",   # R05
            "const url = 'http://x';",                      # // 가 문자열 안
        ]))
        w(b, "nscm-fe/packages/shared/vitest.config.ts", "import a from '../x';\n")  # src 밖 제외
        # FE features
        w(b, "nscm-fe/features/admin/src/pages/screen-a/ScreenA.tsx",
          "import { B } from '@features/demand';\nimport { C } from '@features/admin';\n")  # R02 1건
        w(b, "nscm-fe/features/admin/src/pages/screen-b/ScreenB.tsx", "export {};\n")
        w(b, "nscm-fe/features/admin/src/pages/screen-b/__asis-mapping__.md", "x\n")
        # BE
        w(b, "be/com/x/web/SampleController.java", "\n".join([
            "public class SampleController extends BaseController {",
            "    @Autowired",                                       # R07
            "    private FooService fooService;",
            "    @Autowired",
            "    public void setBar(Bar bar) {}",                    # setter 는 대상 아님
            "    public ResponseEntity<BaseResponse> a() {",
            "        System.out.println(\"x\");",                    # R03
            "        // System.out.println(\"c\");",
            "        ncommondao.selectList(\"q\", p);",              # R06
            "        return ResponseEntity.ok(r);",                 # R09
            "    }",
            "    public ResponseEntity<byte[]> img() {",
            "        return ResponseEntity.ok(bytes);",             # 허용(바이트 응답)
            "    }",
            "}",
        ]))
        w(b, "be/com/x/svc/SampleServiceImpl.java", "\n".join([
            "public class SampleServiceImpl extends BaseService {",
            "    void a() {",
            "        selectList(\"admin.sample.retrieve\", p);",    # R08
            "        selectList(nameSpace + \"retrieve\", p);",      # 대상 아님
            "        String q = \"SELECT GETDATE() FROM T\";",       # R10
            "        boolean n = NullUtils.isNull(v);",               # 메서드 이름은 대상 아님
            "    }",
            "}",
        ]))
        w(b, "be/framework/base/BaseController.java",
          "public class BaseController {\n  public ResponseEntity<BaseResponse> s() { return ResponseEntity.ok(x); }\n}\n")
        w(b, "be/mapper/m.xml", "<select>\n<!-- ISNULL(a) -->\nSELECT ISNULL(A,0) FROM T WITH (NOLOCK)\n-- DATEADD(\n</select>\n")
        cls.hits, _, cls.screens = fs.run([os.path.join(b, "nscm-fe"), os.path.join(b, "be")])
        cls.counts, _ = fs.summarize(cls.hits)

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_every_rule_detects(self):
        for r, _ in fs.RULES:
            self.assertGreaterEqual(self.counts[r], 1, r)

    def test_counts(self):
        c = self.counts
        self.assertEqual(c["R01_RELATIVE_IMPORT"], 1)
        self.assertEqual(c["R02_FEATURE_CROSS_IMPORT"], 2)
        self.assertEqual(c["R03_CONSOLE_PRINTLN"], 2)
        self.assertEqual(c["R04_ANY"], 2)
        self.assertEqual(c["R05_INLINE_STYLE"], 1)
        self.assertEqual(c["R06_CONTROLLER_SQL"], 1)
        self.assertEqual(c["R07_AUTOWIRED_FIELD"], 1)
        self.assertEqual(c["R08_HARDCODED_SQL_ID"], 1)
        self.assertEqual(c["R09_RESPONSE_ENTITY"], 1)
        self.assertEqual(c["R10_MSSQL_KEYWORD"], 3)  # GETDATE, ISNULL, NOLOCK
        self.assertEqual(c["R11_ASIS_MAPPING_MISSING"], 1)
        self.assertEqual(c["R12_LAYER_DIRECTION"], 1)  # shared → @features (R02 와 같은 줄)
        self.assertEqual(len(self.screens), 2)


class LayerDirectionTest(unittest.TestCase):
    """R12 위반 예시 3개, 정상 예시 2개."""

    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        b = cls.tmp.name
        # 위반 1: foundation → @shared, 상대경로로 shared 진입
        w(b, "nscm-fe/packages/foundation/src/a/A.ts", "\n".join([
            "import { useSessionStore } from '@shared/stores';",
            "import { Z } from '../../../shared/src/stores';",
            "// import { Q } from '@shared/hooks';",          # 주석 제외
            "import { F } from '@foundation/utils';",         # 같은 계층
        ]))
        # 위반 2: shared → feature alias(@admin)
        w(b, "nscm-fe/packages/shared/src/b/B.ts", "import { U } from '@admin/user-management';\n")
        # 위반 3: Controller 가 ServiceImpl import, 필드 주입, 생성자로 ServiceImpl, Mapper 받음
        w(b, "be/com/lgcns/x/web/FooController.java", "\n".join([
            "package com.lgcns.x.web;",
            "import com.lgcns.x.svc.FooServiceImpl;",
            "public class FooController extends BaseController {",
            "    private final FooServiceImpl fooService;",
            "    public FooController(FooServiceImpl fooService, BarMapper barMapper) {",
            "        this.fooService = fooService;",
            "    }",
            "}",
        ]))
        # 정상 1: shared → @foundation, @shared, ./
        w(b, "nscm-fe/packages/shared/src/c/C.tsx", "\n".join([
            "import { gridUtils } from '@foundation/utils';",
            "import { useMessageStore } from '@shared/stores';",
            "import { Local } from './Local';",
            "import { Up } from '../b/B';",                   # shared 안 상대경로(R01 대상, R12 아님)
        ]))
        # 정상 2: Controller 가 Service 인터페이스, 외부 ObjectMapper 사용. ServiceImpl 은 Mapper 주입 가능
        w(b, "be/com/lgcns/x/web/BarController.java", "\n".join([
            "package com.lgcns.x.web;",
            "import com.lgcns.x.svc.BarService;",
            "import com.fasterxml.jackson.databind.ObjectMapper;",
            "public class BarController extends BaseController {",
            "    private final BarService barService;",
            "    private final ObjectMapper objectMapper;",
            "}",
        ]))
        w(b, "be/com/lgcns/x/svc/BarServiceImpl.java",
          "import com.lgcns.x.mapper.BarMapper;\npublic class BarServiceImpl {\n  private final BarMapper barMapper;\n}\n")
        hits, _, _ = fs.run([os.path.join(b, "nscm-fe"), os.path.join(b, "be")])
        cls.r12 = [h for h in hits if h[0] == "R12_LAYER_DIRECTION"]

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def by_file(self, name):
        return [h for h in self.r12 if h[1].endswith(name)]

    def test_violation_foundation(self):
        d = [h[4] for h in self.by_file("foundation/src/a/A.ts")]
        self.assertEqual(d, ["foundation → @shared", "foundation → packages/shared (상대경로)"])

    def test_violation_shared_feature_alias(self):
        d = [h[4] for h in self.by_file("shared/src/b/B.ts")]
        self.assertEqual(d, ["shared → @admin"])

    def test_violation_controller(self):
        d = [(h[2], h[4]) for h in self.by_file("FooController.java")]
        self.assertEqual(d, [
            (2, "Controller import FooServiceImpl"),
            (4, "Controller 주입 FooServiceImpl"),
            (5, "Controller 주입 FooServiceImpl"),
            (5, "Controller 주입 BarMapper"),
        ])

    def test_normal_shared(self):
        self.assertEqual(self.by_file("shared/src/c/C.tsx"), [])

    def test_normal_controller(self):
        self.assertEqual(self.by_file("BarController.java"), [])
        self.assertEqual(self.by_file("BarServiceImpl.java"), [])

    def test_total(self):
        self.assertEqual(len(self.r12), 7)


class RealRepoTest(unittest.TestCase):
    def test_default_targets(self):
        t0 = time.perf_counter()
        hits, nfiles, _ = fs.run(fs.DEFAULT_TARGETS)
        elapsed = time.perf_counter() - t0
        c, f = fs.summarize(hits)
        as_any = sum(1 for h in hits if h[0] == "R04_ANY" and h[4] == "as any")
        print(f"\n[실측] 파일 {nfiles}개 {elapsed:.2f}초 counts={c}")
        self.assertEqual(f["R07_AUTOWIRED_FIELD"], 6)       # 필드 주입 6파일
        self.assertEqual(c["R03_CONSOLE_PRINTLN"], 1)       # println 1
        # 2026-12-08 23:06 점검 원본 Grep 결과(src 아래 from '../ 줄)는 15줄. 점검 요약의 13줄은 집계 오기
        self.assertEqual(c["R01_RELATIVE_IMPORT"], 15)
        self.assertEqual(c["R05_INLINE_STYLE"], 31)         # inline style 31
        self.assertEqual(as_any, 2)                         # as any 2
        self.assertEqual(c["R09_RESPONSE_ENTITY"], 1)       # WebServiceController.java:49
        self.assertEqual(c["R12_LAYER_DIRECTION"], 0)       # 2026-12-09 Grep 측정 0건
        self.assertLess(elapsed, 10.0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
