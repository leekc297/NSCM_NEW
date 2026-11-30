namespace AsisFacts;

public sealed class Site
{
    public long Seq;
    public string File, ClassFull, ClassSimple, Member;
    public int MemberLine, Line;
    public string SiteKind;      // ctor | invoke | prop | reqparam | derived
    public string Target;        // 타입명/메서드명/속성명/파라미터명
    public string Kind;          // fox | biz | param
    public List<string> Values = new();
    public List<string> Values2 = new();   // biz: method 이름
    public string Raw;
    public string Receiver;      // 요청 객체 변수명
    public bool Active = true;   // #if 비활성 = false
    public bool Commented;
    public string Via = "";      // 파생 경로
    public long OriginSeq;       // 최초 UI 호출 지점
    public int Depth;
    // switch(param) case 가드: 호출자 인자와 일치할 때만 전파
    public int GuardIdx = -1;
    public string GuardName;
    public List<string> GuardLabels;
    public Dictionary<string, List<string>> ReqParams = new(StringComparer.OrdinalIgnoreCase);
    public List<long> ReqParamSeqs = new();
    // 2026-11-25 Roslyn 의미 분석: 값별 조건(매개변수 판정 연언 · ValueCond 형식). 전파 때 호출자 인자로 평가해 타지 않는 값을 뺀다
    public Dictionary<string, List<string>> ValueConds;

    public Site Clone()
    {
        var c = (Site)MemberwiseClone();
        c.Values = new(Values); c.Values2 = new(Values2);
        c.ValueConds = ValueConds?.ToDictionary(k => k.Key, v => new List<string>(v.Value));
        c.ReqParams = ReqParams.ToDictionary(k => k.Key, v => new List<string>(v.Value), StringComparer.OrdinalIgnoreCase);
        c.ReqParamSeqs = new(ReqParamSeqs);
        c.GuardLabels = GuardLabels == null ? null : new(GuardLabels);
        return c;
    }
}

public sealed class CallRec
{
    public long Seq;
    public string File, ClassSimple, Member;
    public string ArgsText; // 출력용 (메모리에는 해석 필요 인자만 유지)
    public int MemberLine, Line;
    public string Callee, Receiver;
    public List<List<string>> Args = new();
    public List<string> ArgNames = new();
    public bool IsCtor;
    // 2026-11-25 Roslyn 의미 분석: 의미 모델이 특정한 호출 대상 메서드 선언 위치 '파일|줄'(소스 메서드일 때만, 없으면 null = 종전 이름 기준)
    public string SemTarget;
    // 2026-11-29 T730: 수신 변수의 선언 형식 이름(같은 메서드 안 지역·using 선언, 'var' 는 new 형식). 의미 모델이 대상을 못 정한 호출의 수신 확인에만 씀
    public string ReceiverType;
    // 2026-11-29 T730: 인자 번호 → 인스턴스 자리표시자({p:this:형식.생성자인자})로 푼 값. 파생 사이트에 메서드 매개변수가 남을 때만 Args 대신 씀
    public Dictionary<int, List<string>> InstArgs;
    // 2026-11-29 T730: 이 호출의 수신 객체를 만든 생성자 인자 값(자리표시자 이름 → 값). null = 어느 인스턴스인지 모름
    public Dictionary<string, List<string>> RecvInst;
    public int GuardIdx = -1;
    public string GuardName;
    public List<string> GuardLabels;
}

public sealed class MemberRec
{
    public string File, ClassFull, ClassSimple, Member, Kind, Modifiers, Params, BaseList;
    public int Line, EndLine;
}

public sealed class EventRec { public string File, ClassSimple, Member, Target, EventName, Handler, Op; public int Line; }
public sealed class ControlRec { public string File, ClassSimple, Name, Type, Parent; public int Line; }
public sealed class PropRec { public string File, ClassSimple, Member, Target, Prop, Value; public int Line; }
public sealed class MetaRead { public string File, ClassSimple, Member, Receiver, Column, Via; public int Line; }
public sealed class LiteralRec { public string File, ClassSimple, Member, Value; public int Line; }
public sealed class TriviaRec { public string File, Kind; public int Line, EndLine, Sites; }

public sealed class GridCall
{
    public string File, ClassSimple, Member, Api, Receiver, Args, ArgNames, Source, Conditions, Raw, Columns;
    public int Line;
}
