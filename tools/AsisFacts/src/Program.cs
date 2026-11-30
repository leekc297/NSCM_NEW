using System.Collections.Concurrent;
using System.Diagnostics;
using Microsoft.CodeAnalysis.CSharp;

namespace AsisFacts;

public static class Program
{
    public static int Main(string[] args)
    {
        Console.OutputEncoding = System.Text.Encoding.UTF8;
        string cfgPath = Path.Combine(AppContext.BaseDirectory, "asisfacts.json");
        string rootOverride = null, outOverride = null, only = null;
        var cmd = args.Length > 0 && !args[0].StartsWith("--") ? args[0] : "scan";
        for (int i = 0; i < args.Length; i++)
        {
            if (args[i] == "--config" && i + 1 < args.Length) cfgPath = args[++i];
            else if (args[i] == "--root" && i + 1 < args.Length) rootOverride = args[++i];
            else if (args[i] == "--out" && i + 1 < args.Length) outOverride = args[++i];
            else if (args[i] == "--only" && i + 1 < args.Length) only = args[++i];
        }
        var cfg = Config.Load(cfgPath);
        var root = Path.GetFullPath(Config.NormPath(rootOverride ?? cfg.asisRoot));
        var outDir = Path.GetFullPath(Config.NormPath(outOverride ?? cfg.outDir));
        if (cmd is "scan" or "pack" or "agent" or "resolve" && !Directory.Exists(root)) { Console.Error.WriteLine("asisRoot not found: " + root); return 2; }
        if (outDir.StartsWith(root.TrimEnd(Path.DirectorySeparatorChar) + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
        { Console.Error.WriteLine("outDir 는 asisRoot 바깥이어야 합니다 (As-is 원본은 읽기 전용)."); return 2; }
        Directory.CreateDirectory(outDir);

        return cmd switch
        {
            "scan" => Scan.Run(cfg, root, outDir, only),
            "db" => DbExtract.Run(cfg, outDir),
            "grid" => DbGrid.Run(cfg, outDir, args.Contains("--plan-only")),
            "agent" => Agent.Run(cfg, outDir, args.Skip(1).Where(a => !a.StartsWith("--") && !IsOptValue(args, a)).ToList(), Opt(args, "--driver"), Opt(args, "--model"), Opt(args, "--agent-out"), Opt(args, "--phase")),
            "sqltest" => SqlTest(args[1]),
            "pack" => Pack.Run(cfg, root, outDir, args.Skip(1).Where(a => !a.StartsWith("--") && !IsOptValue(args, a)).ToList()),
            "resolve" => ResolveCmd.Run(cfg, root, Opt(args, "--in"), Opt(args, "--result")),   // 2026-11-25 의미 분석 값 일괄 조회(검사 하네스용)
            _ => Usage()
        };
    }

    /// <summary>개발용: SQL 파일 하나의 참조/분기 분석 결과 출력</summary>
    static int SqlTest(string file)
    {
        var sql = TextIO.Read(file).text;
        var r = SqlAnalyzer.Analyze(sql);
        Console.WriteLine($"mode={r.Mode} err={r.ParseError}");
        foreach (var x in r.Refs) Console.WriteLine($"  {x.Kind}\t{x.Access}\t{x.Name}\tL{x.Line}");
        foreach (var b in SqlAnalyzer.Branches(sql, out var e)) Console.WriteLine($"  IF {b.Variable}='{b.Value}' L{b.Line}: " + string.Join(", ", b.Refs.Select(x => x.Access + ":" + x.Name)));
        return 0;
    }

    static string Opt(string[] args, string name) { var i = Array.IndexOf(args, name); return i >= 0 && i + 1 < args.Length ? args[i + 1] : null; }

    static bool IsOptValue(string[] args, string a)
    {
        var i = Array.IndexOf(args, a);
        return i > 0 && args[i - 1].StartsWith("--");
    }

    static int Usage()
    {
        Console.WriteLine("AsisFacts scan [--config path] [--root asisRoot] [--out outDir] [--only relPathPrefix]");
        Console.WriteLine("AsisFacts db [--config path] [--out outDir]   (As-is MSSQL 카탈로그·메타 추출, SELECT 전용)");
        Console.WriteLine("AsisFacts grid [--plan-only]   (division×sheet Grid 정의: 쓰기 없는 *_SPREAD_TITLE SP 를 트랜잭션 내 실행 후 ROLLBACK)");
        Console.WriteLine("AsisFacts agent 화면ID... [--driver claude-cli|api|dry] [--model m] [--agent-out dir] [--phase all|analysis|docs]   (Fact Pack → 분석서 5종 + 업무분석서·화면설계서·단위테스트 + 건수 게이트)");
        Console.WriteLine("AsisFacts pack [화면ID ...] [--config path] [--out outDir]   (인자 없으면 전체 화면)");
        return 1;
    }
}

public static class Scan
{
    public static int Run(Config cfg, string root, string outDir, string only)
    {
        var sw = Stopwatch.StartNew();
        var log = new List<string>();
        void Log(string s) { Console.WriteLine($"[{sw.Elapsed:mm\\:ss}] {s}"); log.Add(s); }

        // ── 0. 파일 인벤토리
        var csFiles = SourceScan.Enumerate(cfg, root, ".cs");
        var csprojs = SourceScan.Enumerate(cfg, root, ".csproj");
        var projMap = SourceScan.ProjectMap(root, csprojs);
        var extractFiles = only == null ? null : new HashSet<string>(csFiles.Where(f => SourceScan.Rel(root, f).StartsWith(only, StringComparison.OrdinalIgnoreCase)), StringComparer.Ordinal);
        Log($"cs files: {csFiles.Count}, csproj: {csprojs.Count}");

        // ── 1. FoxQuery
        var foxErr = new List<string>();
        var cat = FoxQueryParser.ParseAll(cfg, root, foxErr);
        Log($"foxquery endpoints: active {cat.Count(c => !c.Commented)}, commented {cat.Count(c => c.Commented)}, file errors {foxErr.Count}");
        WriteFox(outDir, cat, foxErr);

        // ── 2. 1차 패스: 색인
        var popt = CsIndex.ParseOptions(cfg);
        var ix = new CsIndex();
        // 2026-11-30: 병렬로 읽되 색인 추가와 결과 쓰기는 파일 순서대로(종전엔 끝난 순서라 실행마다 행 순서와 seq 가 달랐음)
        var files = new List<SourceFile>(csFiles.Count);
        ForOrdered(csFiles, () => 0, (f, _) =>
        {
            var rel = SourceScan.Rel(root, f);
            var (text, enc) = TextIO.Read(f);
            var sf = new SourceFile
            {
                FullPath = f, RelPath = rel, Layer = rel.Split('\\')[0], Project = SourceScan.NearestProject(projMap, f, root),
                ScreenId = SourceScan.ScreenIdOf(cfg, rel), Encoding = enc, Sha256 = TextIO.Sha256(f), Lines = text.Count(c => c == '\n') + 1
            };
            var tree = CSharpSyntaxTree.ParseText(text, popt, path: rel);
            tree.GetRoot();
            return (sf, tree);
        }, r => { files.Add(r.sf); ix.AddFile(r.tree, r.sf.RelPath); });
        Log($"index: methods {ix.MethodsByName.Values.Sum(l => l.Count)}, fields {ix.FieldsByClassField.Count}, biz {ix.BizMethods.Count}");

        // ── 3. 2차 패스: 사실 추출 (파일별 즉시 출력)
        var linker = new Linker(ix, cat, cfg.sinks.requestParams);
        var streams = new Streams(outDir, linker);
        var facts = new List<(SourceFile sf, FileFacts ff)>();
        long seq = 0;
        var fileList = files.Where(f => extractFiles == null || extractFiles.Contains(f.FullPath)).OrderBy(f => f.RelPath, StringComparer.Ordinal).ToList();
        ForOrdered(fileList, () => new CsExtractor(cfg, ix),
            (sf, ex) =>
            {
                var (text, _) = TextIO.Read(sf.FullPath);
                var tree = CSharpSyntaxTree.ParseText(text, popt, path: sf.RelPath);
                return (sf, ff: ex.Extract(tree, sf.RelPath));
            },
            r =>
            {
                seq = CsExtractor.Renumber(r.ff, seq);
                streams.Write(r.sf, r.ff);
                facts.Add(r);
            });
        streams.Dispose();
        var sites = facts.SelectMany(x => x.ff.Sites).ToList();
        var calls = facts.SelectMany(x => x.ff.Calls).ToList();
        Log($"extract: sites {sites.Count} (commented {sites.Count(s => s.Commented)}, inactive {sites.Count(s => !s.Active)}), calls {calls.Count}");
        // 2026-11-28 R268(개선안 20261128162859_SELF): 모듈별 추출 줄(Semantic.cs 'semantic module' 과 같은 묶음 · ModuleOrder 순서, 0건 모듈도 남김)
        var screenOfRel = facts.ToDictionary(x => x.sf.RelPath, x => x.sf.ScreenId, StringComparer.OrdinalIgnoreCase);
        string ModuleOfFile(string rel) => SemanticRefine.ModuleOf(rel != null && screenOfRel.TryGetValue(rel, out var sid) ? sid : null, rel ?? "");
        var sitesByMod = sites.GroupBy(s => ModuleOfFile(s.File)).ToDictionary(g => g.Key, g => g.ToList(), StringComparer.Ordinal);
        var callsByMod = calls.GroupBy(c => ModuleOfFile(c.File)).ToDictionary(g => g.Key, g => g.Count(), StringComparer.Ordinal);
        foreach (var mk in SemanticRefine.ModuleOrder.Concat(sitesByMod.Keys.Concat(callsByMod.Keys).Distinct().Except(SemanticRefine.ModuleOrder).OrderBy(k => k, StringComparer.Ordinal)))
        {
            var ms = sitesByMod.TryGetValue(mk, out var l) ? l : new List<Site>();
            Log($"extract module {mk}: sites {ms.Count} (commented {ms.Count(s => s.Commented)}, inactive {ms.Count(s => !s.Active)}), calls {(callsByMod.TryGetValue(mk, out var cn) ? cn : 0)}");
        }

        // ── 3.5 Roslyn 의미 분석으로 덜 풀린 값 보완(2026-11-25 · 범위 = asisfacts.json semanticScreens · semanticAlwaysPaths)
        SemanticRefine.Run(cfg, root, files, sites, calls, log, outDir);

        // ── 4. 결합 + 전파
        Linker.AttachReqParams(sites);
        GC.Collect();
        Log($"memory after extract: {GC.GetTotalMemory(true) / 1024 / 1024} MB");
        linker.InstUnion = SemanticRefine.InstUnion;   // 2026-11-29 T730
        var allSites = linker.Propagate(sites, calls, log, ModuleOfFile);
        Log($"sites after propagation: {allSites.Count}");

        // ── 5. 출력
        Output.Write(outDir, root, facts, allSites, calls, linker, ix);
        File.WriteAllLines(Path.Combine(outDir, "_run.log"), log);
        Log($"done → {outDir}");
        return 0;
    }

    /// <summary>work 는 병렬, commit 은 items 순서대로 한 번에 하나. 앞 항목을 기다리는 결과는 보관한다.</summary>
    static void ForOrdered<T, L, R>(IReadOnlyList<T> items, Func<L> local, Func<T, L, R> work, Action<R> commit)
    {
        var lk = new object();
        var pending = new Dictionary<int, R>();
        int next = 0;
        Parallel.ForEach(Partitioner.Create(Enumerable.Range(0, items.Count), EnumerablePartitionerOptions.NoBuffering),
            new ParallelOptions { MaxDegreeOfParallelism = Environment.ProcessorCount }, local,
            (i, _, l) =>
            {
                var r = work(items[i], l);
                lock (lk)
                {
                    pending[i] = r;
                    while (pending.Remove(next, out var d)) { commit(d); next++; }
                }
                return l;
            }, _ => { });
        if (next != items.Count) throw new InvalidOperationException($"ForOrdered {next}/{items.Count}");
    }

    static void WriteFox(string outDir, List<FoxEndpoint> cat, List<string> errs)
    {
        var sqlDir = Path.Combine(outDir, "foxquery_sql");
        Directory.CreateDirectory(sqlDir);
        using var w = new CsvOut(Path.Combine(outDir, "foxquery_endpoints.csv"), "key", "dialect", "scope", "id", "element", "parent_id", "method_name", "sp_name", "param_count", "text_sha", "text_file", "file", "line", "commented", "dup_count", "attrs");
        using var wp = new CsvOut(Path.Combine(outDir, "foxquery_params.csv"), "key", "commented", "seq", "name", "property", "db_type", "size", "direction", "replace_what", "attrs");
        using var wr = new CsvOut(Path.Combine(outDir, "foxquery_sql_refs.csv"), "key", "ref_kind", "name", "raw", "access", "line_in_text", "parse_mode", "parse_error");
        var dup = cat.Where(c => !c.Commented).GroupBy(c => c.Key, StringComparer.OrdinalIgnoreCase).ToDictionary(g => g.Key, g => g.Count(), StringComparer.OrdinalIgnoreCase);
        foreach (var e in cat)
        {
            string tf = "";
            if (!string.IsNullOrEmpty(e.Text) && string.IsNullOrEmpty(e.SpName))
            {
                tf = Path.Combine("foxquery_sql", Safe(e.Key) + (e.Commented ? ".commented" : "") + ".sql");
                File.WriteAllText(Path.Combine(outDir, tf), e.Text, new System.Text.UTF8Encoding(true));
            }
            w.Row(e.Key, e.Dialect, e.Scope, e.Id, e.Element, e.ParentId, e.MethodName, e.SpName, e.Params.Count, TextIO.Sha256Text(e.Text), tf, e.File, e.Line, e.Commented, e.Commented ? 0 : dup[e.Key], e.Attrs);
            int i = 0;
            foreach (var p in e.Params)
            {
                string G(string k) => p.TryGetValue(k, out var v) ? v : "";
                wp.Row(e.Key, e.Commented, ++i, G("name"), G("property"), G("dbType"), G("size") + G("dbLen"), G("direction"), G("replace-what"), string.Join(";", p.Select(kv => kv.Key + "=" + kv.Value)));
            }
            if (!e.Commented && !string.IsNullOrEmpty(e.Text))
            {
                if (!string.IsNullOrEmpty(e.SpName)) { wr.Row(e.Key, "EXEC", SqlAnalyzer.NormName(e.SpName), e.SpName, "EXEC", 1, "procedure", ""); continue; }
                var r = SqlAnalyzer.Analyze(e.Text);
                foreach (var rf in r.Refs) wr.Row(e.Key, rf.Kind, rf.Name, rf.Raw, rf.Access, rf.Line, r.Mode, r.ParseError);
                if (r.Refs.Count == 0) wr.Row(e.Key, "NONE", "", "", "", 0, r.Mode, r.ParseError);
            }
        }
        File.WriteAllLines(Path.Combine(outDir, "foxquery_errors.txt"), errs);
    }

    static string Safe(string s) => string.Concat(s.Select(c => Path.GetInvalidFileNameChars().Contains(c) || c == '\\' || c == '/' || c == '#' ? '_' : c));
}
