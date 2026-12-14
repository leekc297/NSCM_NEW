using System;
namespace TrapI
{
    // 2026-11-29 T730: 인스턴스 필드(생성자 인자) 값은 그 인스턴스를 만든 인자로만 푼다
    public class FoxDataRequest { public FoxDataRequest(string id) { } }
    public static class Data { public static void RunPath(string p, string proc) { var r = new FoxDataRequest(p + proc); } }
    public class InstSql : IDisposable
    {
        string path = "";
        public InstSql(string definition_path) { path = definition_path; }
        public void Exec(string proc) { Data.RunPath(path, proc); }
        public void ExecChain(string proc) { Exec(proc); }                              // this 호출 = 같은 인스턴스
        public void ExecAlias(string proc) { string q = path; Data.RunPath(q, proc); }  // 지역변수에 옮긴 필드
        public void ExecSink(string proc) { var r = new FoxDataRequest(path + proc); }  // sink 가 필드를 바로 씀
        public void Dispose() { }
    }
    public class ScreenA
    {
        InstSql fld = new InstSql("DM.T_IF_");
        void S(string unknownPath)
        {
            using (InstSql sql = new InstSql("DM.T_IA_")) { sql.Exec("T_ONE"); sql.ExecChain("T_CHAIN"); sql.ExecAlias("T_ALIAS"); sql.ExecSink("T_SINK"); }
            using (InstSql sql = new InstSql("DM.T_IC_")) { sql.Exec("T_THREE"); }      // 같은 이름 다른 블록
            fld.Exec("T_FLD");
            new InstSql("DM.T_ID_").Exec("T_DIRECT");
            Make().Exec("T_FACTORY");                                                    // 어느 인스턴스인지 모름 = 미해결
        }
        InstSql Make() { return null; }
    }
    public class ScreenB
    {
        void S(bool b)
        {
            using (InstSql sql = new InstSql("DM.T_IB_")) { sql.Exec("T_TWO"); }
            InstSql two = null;
            if (b) two = new InstSql("DM.T_IX_"); else two = new InstSql("DM.T_IY_");
            two.Exec("T_MULTI");                                                         // 두 인스턴스 모두 닿음
            Via("DM.T_IV_");
        }
        void Via(string p) { var s = new InstSql(p); s.Exec("T_VIA"); }                  // 생성자 인자가 매개변수
    }
    public class InstPopup
    {
        string sp;
        public InstPopup(string x) { sp = x; }
        void Load() { Data.RunPath(sp, "T_LOAD"); }                                      // 팝업 안에서 끝남 = 여는 화면 값 전부
        void Go() { Helper("T_HELP"); }
        void Helper(string k) { Data.RunPath(sp, k); }
    }
    public class OpenA { void O() { var p = new InstPopup("DM.T_PA_"); } }
    public class OpenB { void O() { var p = new InstPopup("DM.T_PB_"); } }
    public class TwoCtor                                                                 // 생성자 2개 = 종전 합집합 그대로
    {
        string q;
        public TwoCtor(string a) { q = a; }
        public TwoCtor(int n) { q = "DM.T_TN_"; }
        void L() { Data.RunPath(q, "T_T"); }
    }
    public class OpenT { void O() { var t = new TwoCtor("DM.T_TS_"); } }
    // 2026-12-11 개선안 20261203090806_SELF: 종전 합집합 경로에서 생성 지점 메서드 매개변수가 남으면 {?this.필드} 로 둠
    public class OpenTP { void O(string pp) { var t = new TwoCtor(pp); } }
}
