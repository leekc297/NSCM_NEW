import csv, subprocess, sys, time, os

out = sys.argv[1]
root = r"C:\Projects\NSCM"
os.chdir(root)
log = out + ".log"
t0 = time.time()
print("start", time.strftime("%Y-%m-%d %H:%M:%S"), flush=True)
with open(log, "w", encoding="utf-8") as f:
    try:
        r = subprocess.run(
            ["dotnet", "tools/AsisFacts/_bin/AsisFacts.dll", "scan",
             "--config", "tools/AsisFacts/asisfacts.json",
             "--only", r"06.UIL\GSCM.SCP.Forms.UIL\Analysis\SCP0017_WaterfallProductionPlan",
             "--out", out],
            stdout=f, stderr=subprocess.STDOUT, timeout=600)
        print("exit", r.returncode, flush=True)
    except subprocess.TimeoutExpired:
        print("TIMEOUT", flush=True)
print("end", time.strftime("%Y-%m-%d %H:%M:%S"), "sec", round(time.time() - t0, 1), flush=True)
p = os.path.join(out, "sites.csv")
if not os.path.exists(p):
    print("no sites.csv; files:", os.listdir(out) if os.path.isdir(out) else None)
    sys.exit(1)
with open(p, encoding="utf-8-sig", newline="") as f:
    rows = list(csv.DictReader(f))
print("cols", list(rows[0].keys()) if rows else [])
print("rows", len(rows))
for tgt in ("QueryId", "QueryID"):
    hit = [r for r in rows if r.get("site_kind") == "prop" and r.get("target") == tgt]
    print("prop", tgt, len(hit))
    for r in hit if tgt == "QueryId" else []:
        print("  ", {k: v for k, v in r.items() if v})
