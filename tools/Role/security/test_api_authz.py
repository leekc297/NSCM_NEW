"""api_authz.py 시험.

실행: python tools/Role/security/test_api_authz.py
1) 실제 Controller: DynamicQueryController(본문 checkMenuBtnAuth) = Y, MenuController POST 7건 = N,
   TestController 주석 처리된 @PostMapping 3건 = 행 없음
2) 합성 Controller: 주석 처리한 권한 호출은 세지 않음, @AuthCheck(ALL) 경로 판정, 클래스 @RequestMapping 결합, skip-uris 매칭
"""
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import api_authz as A  # noqa: E402

BE = os.path.join(A.ROOT, "nscm-be", "src", "main", "java", "com", "lgcns", "nscm")

SYNTH = '''package x;
@RestController
@RequestMapping("/api/v1")
public class SynthController extends BaseController {
    @AuthCheck(Type.ALL)
    @PostMapping("/{shtNm}/call-proc")
    public ResponseEntity<String> callProc(@PathVariable String mnuId) { return ok(); }

    @PostMapping(value = "/save", produces = "application/json")
    public ResponseEntity<String> save(@LoginUser UserSession u) {
        // authService.checkMenuBtnAuth(u.getUserId(), "A", "B", "SAVE");
        return ok();
    }

    @PutMapping(path = {"/a", "/b"})
    public ResponseEntity<String> put(@LoginUser UserSession u) throws Exception {
        if (!authService.checkMenuAuth(u.getUserId(), "M")) throw new AccessDeniedException("x");
        return ok();
    }

    @AuthCheck(Type.ALL)
    @DeleteMapping("/item/{id}")
    public ResponseEntity<String> del(@PathVariable String id) { return ok(); }

    @RequestMapping(value = "/legacy", method = RequestMethod.POST)
    public ResponseEntity<String> legacy() { return ok(); }

    @GetMapping("/read")
    public ResponseEntity<String> read() { return ok(); }
}
'''


class RealControllers(unittest.TestCase):
    def test_dynamic_query_has_authz(self):
        p = os.path.join(BE, "admin", "dynamicquery", "DynamicQueryController.java")
        rows = A.scan_file(p, "DynamicQueryController.java", [])
        self.assertEqual(len(rows), 2)
        for r in rows:
            self.assertEqual(r["authz"], "Y", r)
            self.assertIn("checkMenuBtnAuth", r["evidence"])
            self.assertIn("AccessDeniedException", r["evidence"])

    def test_menu_controller_no_authz(self):
        # MenuController 는 GET checkMenuAuth(58행) 에만 권한 확인이 있고 POST 저장 API 7건에는 없음
        p = os.path.join(BE, "admin", "menu", "MenuController.java")
        rows = A.scan_file(p, "MenuController.java", [])
        self.assertEqual(len(rows), 7)
        self.assertNotIn("checkMenuAuth", [r["method"] for r in rows])
        for r in rows:
            self.assertEqual((r["http"], r["authz"], r["risk"]), ("POST", "N", "중간"), r)

    def test_test_controller_commented_post_excluded(self):
        # TestController 137~151행 주석 처리된 @PostMapping 3건은 행이 되면 안 됨
        p = os.path.join(BE, "admin", "test", "TestController.java")
        self.assertEqual(A.scan_file(p, "TestController.java", ["/test/**"]), [])


class Synthetic(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.path = os.path.join(cls.tmp.name, "SynthController.java")
        with open(cls.path, "w", encoding="utf-8") as f:
            f.write(SYNTH)
        rows = A.scan_file(cls.path, "SynthController.java", ["/api/v1/legacy"])
        cls.by = {}
        for r in rows:
            cls.by.setdefault(r["method"], []).append(r)

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_get_excluded(self):
        self.assertNotIn("read", self.by)

    def test_all_on_call_proc(self):
        r = self.by["callProc"][0]
        self.assertEqual((r["url"], r["authz"], r["note"]), ("/api/v1/{shtNm}/call-proc", "Y", ""))

    def test_commented_check_ignored(self):
        r = self.by["save"][0]
        self.assertEqual((r["url"], r["authz"], r["risk"]), ("/api/v1/save", "N", "중간"))

    def test_multi_path_and_body_check(self):
        rows = self.by["put"]
        self.assertEqual(sorted(r["url"] for r in rows), ["/api/v1/a", "/api/v1/b"])
        self.assertTrue(all(r["authz"] == "Y" and r["http"] == "PUT" for r in rows))

    def test_all_wrong_path_note(self):
        r = self.by["del"][0]
        self.assertEqual(r["authz"], "Y")
        self.assertIn("전부 거부", r["note"])

    def test_request_mapping_post_and_skip(self):
        r = self.by["legacy"][0]
        self.assertEqual((r["http"], r["skip_uri"], r["risk"]), ("POST", "/api/v1/legacy", "높음"))


if __name__ == "__main__":
    unittest.main(verbosity=2)
