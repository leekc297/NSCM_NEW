using System;
namespace TrapI
{
    // csproj Compile 목록에 없는 파일. OtherSql 은 InstSql 과 메서드 이름만 같음(21.WebService CallSapPi.cs 의 Sql ↔ DataNoSql)
    public class LooseCaller
    {
        void L()
        {
            using (OtherSql sql = new OtherSql("X")) { sql.Exec("T_LOOSE"); }
            var v = new OtherSql("X"); v.Exec("T_LOOSEVAR");
            using (InstSql sql = new InstSql("DM.T_IL_")) { sql.Exec("T_OK"); }
        }
    }
}
