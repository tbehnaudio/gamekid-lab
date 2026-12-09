import json, os, shutil, glob
O = "/home/claude/season_run/out/"; P = "/home/claude/season_run/page/"
d = json.load(open(O + "data.json"))
find = json.load(open("/home/claude/season_run/findings.json")) if os.path.exists("/home/claude/season_run/findings.json") else {"head": "", "items": []}
days = []
for i, day in enumerate(d["days"]):
    hrs = d["hours"][i - 1] if i > 0 and i - 1 < len(d["hours"]) else None
    row = {"day": day["day"], "t": []}
    for ti, t in enumerate(day["tribes"]):
        lit = sum(h[ti]["lit"] for h in hrs) if hrs else 0
        empty = round(sum(h[ti]["empty"] for h in hrs) / 24, 2) if hrs else 0
        jobs = {}
        if hrs:
            for h in hrs:
                for k, v in h[ti]["jobs"].items(): jobs[k] = jobs.get(k, 0) + v
        s = t["stock"] or {}
        row["t"].append({"s": [s.get("canes", 0), s.get("nuts", 0), s.get("sticks", 0), s.get("fronds", 0), s.get("leaves", 0), s.get("bare", 0)], "lit": lit, "empty": empty, "jobs": jobs,
                         "pts": {k: round(v, 1) for k, v in t["pts"].items()}, "built": {k: v for k, v in t["built"].items() if k not in ("well", "crate", "firepit")}, "sites": [[x[0], sum(x[1].values()), sum(x[2].values())] for x in t["sites"]], "wood": t["wood"], "torch": t["lying"].get("ttorch", 0) + t["lying"].get("ttorch_l", 0), "mats": t["mats"]})
    days.append(row)
for f in glob.glob(O + "day_*.png"): shutil.copy(f, P + os.path.basename(f))
shots = sorted(int(os.path.basename(f)[4:6]) for f in glob.glob(P + "day_*.png"))
data = {"tribes": d["setup"]["tribes"], "of": d["of"], "state": d["state"], "started": d["started"], "days": days, "shots": shots, "start": [60, 48, 192, 144, 60], "find": find, "builds": {k: v["needs"] for k, v in d["setup"]["builds"].items()}}
html = open("/home/claude/season_run/page.html").read().replace("/*DATA*/null", json.dumps(data, separators=(",", ":")))
open(P + "index.html", "w").write(html)
print(len(html), len(days) - 1, "days", shots[-3:])
