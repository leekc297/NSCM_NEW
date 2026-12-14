import csv, os, sys
for m in sys.argv[1:] or ["SCP0005", "DMF0042"]:
    src = list(csv.DictReader(open("Doc/asislive/%s/scenarios_src.csv" % m, encoding="utf-8-sig")))
    covp = "Doc/asislive/%s/scenarios_cov.csv" % m
    cov = {r["scenario_id"]: r for r in csv.DictReader(open(covp, encoding="utf-8-sig"))} if os.path.exists(covp) else {}
    lst = [x.strip() for x in open("Doc/asislive/%s/scen_only_run.txt" % m, encoding="utf-8") if x.strip()]
    sm = {r["scenario_id"]: r for r in src}
    print(m, len(lst))
    for i in lst[:40]:
        r = sm.get(i, {}); c = cov.get(i, {})
        print(" ", i, "|", r.get("entry"), "|cov", c.get("cov"), "|", r.get("type"))
