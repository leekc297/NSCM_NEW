"""inject_scan.py 시험.

실행: python tools/Role/security/test_inject_scan.py
1) 가짜 xml, java, tsx 3개: request, server-built, sanitized 판정, 주석 안 put 무시, for-each 요청 맵, 삼항식
2) 실제 저장소: LookupServiceImpl sQuery = request, FileServiceImpl dynamicBlankCond = server-built,
   NoticePreviewModal = sanitized
"""
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import inject_scan as S  # noqa: E402

XML = '''<?xml version="1.0" encoding="UTF-8"?>
<mapper namespace="x">
  <!-- ${commentOnly} 는 주석이라 세지 않음 -->
  <select id="a">${sQuery}</select>
  <update id="b">UPDATE T SET A = 1 WHERE ${blankCond}</update>
  <select id="c">${loopQuery}</select>
</mapper>
'''

JAVA = '''package x;
public class FakeServiceImpl {
    public Map<String, Object> run(Map<String, Object> params) throws Exception {
        Map<String, Object> q = new HashMap<String, Object>();
        String query = "SELECT * FROM T WHERE A = " + params.get("a");
        q.put("sQuery", query);
        /* q.put("blankCond", params.get("x")); */
        List<String> conds = new ArrayList<>();
        conds.add("TRIM(ATTRIBUTE" + Integer.parseInt("3") + ") IS NULL");
        q.put("blankCond", String.join(" AND ", conds));
        return q;
    }
    public void loop(Map<String, Object> listParams) {
        List<Map<String, Object>> items = (List<Map<String, Object>>) listParams.get("items");
        for (Map<String, Object> p : items) {
            String sql = build(((List<Map<String, Object>>) meta.get(DEFAULT_DATA_RESULT)).get(0).get("SQL_DTL_CTN").toString(), p);
            m.put("loopQuery", sql);
        }
    }
}
'''

TSX = '''import { sanitizeNoticeHtml } from './util';
const ICON = '<svg></svg>';
export const View = ({ content, row }: Props) => {
  const safeContent = sanitizeNoticeHtml(content);
  const cell = document.createElement('div');
  cell.innerHTML = row.name;
  cell.innerHTML = row.ok ? `<span class="${styles.a}">ok</span>` : '';
  cell.innerHTML = ICON;
  const text = cell.innerHTML;
  return <div dangerouslySetInnerHTML={{ __html: safeContent }} />;
};
'''


def write(root, rel_path, text):
    p = os.path.join(root, *rel_path.split("/"))
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as fh:
        fh.write(text)


class FakeRepo(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        r = cls.tmp.name
        write(r, "nscm-be/src/main/resources/sql/Fake.xml", XML)
        write(r, "nscm-be/src/main/resources/logback.xml", "<configuration>${LOG_PATH}</configuration>")
        write(r, "nscm-be/src/main/java/x/FakeServiceImpl.java", JAVA)
        write(r, "nscm-fe/src/View.tsx", TSX)
        cls.rows, _ = S.run(r, os.path.join(r, "out", "inject_scan.csv"))
        cls.by = {}
        for row in cls.rows:
            cls.by.setdefault(row[2], []).append(row)

    @classmethod
    def tearDownClass(cls):
        cls.tmp.cleanup()

    def test_request(self):
        self.assertEqual([x[4] for x in self.by["sQuery"]], ["request"])

    def test_server_built_and_comment_put_ignored(self):
        rows = self.by["blankCond"]
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0][4], "server-built")
        self.assertIn("FakeServiceImpl.java:10", rows[0][3])

    def test_foreach_request_map(self):
        self.assertEqual([x[4] for x in self.by["loopQuery"]], ["request"])

    def test_xml_comment_and_logback_skipped(self):
        self.assertNotIn("commentOnly", self.by)
        self.assertNotIn("LOG_PATH", self.by)

    def test_fe_sanitized(self):
        self.assertEqual([x[4] for x in self.by["__html"]], ["sanitized"])

    def test_fe_request_static_ternary_read(self):
        sinks = [(x[3], x[4]) for x in self.rows if x[1] == "html-sink" and x[2] == "cell.innerHTML"]
        self.assertEqual(sinks[0], ("row.name", "request"))
        self.assertEqual(sinks[1][1], "static")
        self.assertEqual(sinks[2], ("ICON", "static"))
        reads = [x for x in self.rows if x[1] == "html-read"]
        self.assertEqual(len(reads), 1)
        self.assertEqual(reads[0][4], "not-sink")


class RealRepo(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        tmp = tempfile.mkdtemp()
        cls.rows, _ = S.run(S.ROOT, os.path.join(tmp, "inject_scan.csv"))

    def pick(self, file_part, var):
        return [r for r in self.rows if file_part in (r[0] + r[3]) and r[2] == var]

    def test_lookup_squery_request(self):
        rows = self.pick("LookupServiceImpl.java", "sQuery")
        self.assertTrue(rows)
        self.assertEqual({r[4] for r in rows}, {"request"})

    def test_dynamic_blank_cond_server_built(self):
        rows = self.pick("FileServiceImpl.java", "dynamicBlankCond")
        self.assertEqual([r[4] for r in rows], ["server-built"])

    def test_notice_preview_sanitized(self):
        rows = [r for r in self.rows if "NoticePreviewModal.tsx" in r[0]]
        self.assertEqual([r[4] for r in rows], ["sanitized"])


if __name__ == "__main__":
    unittest.main(verbosity=2)
