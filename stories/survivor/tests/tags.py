"""Which tests cover what. Worked out from what each test touches, so there is no list to keep up.
   python3 tags.py            every tag and how many tests it has
   python3 tags.py events     the tests for that tag, one a line
   TAG=events bash runfast.sh runs them (two at a time)."""
import glob, re, sys, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
RULES = {                                   # tag: found in the test's name, or in its text
    "events":  (r"event|tribal|opening|swap|tie|vote|call_0541|exile", r"data-ev=|#evbring|data-stage"),
    "bots":    (r"bot|brain", r"CREWVIEW\.bot|isBot|addBots|\bbots\b"),
    "catalog": (r"catalog|views_match", r"SURVIVOR_CATALOG|SURVIVOR_TABLES|survivor_balance"),
    "world":   (r"world|landing|bamboo|flint|palm|grub|spawn|well|plant", r"islandGround|ISLAND_SET|islandStands|survivorPine"),
    "moves":   (r"trip|boat|move|landing", r"CREWVIEW\.trips|#moveback|makeTrip"),
    "items":   (r"pack|board|chair|table|rack|torch|cook|food|belly|fire|sleep|mat", r"survivorBox|G\.S\.flags\.pack|\.pack\b"),
}
def tags_of(f):
    t = open(f).read(); n = os.path.basename(f)
    got = [k for k, (name, text) in RULES.items() if re.search(name, n) or re.search(text, t)]
    return got + (["host"] if "survivor_crew.html" in t else []) + (["game"] if "survivor.html" in t else [])
tests = sorted(glob.glob("*_test.py")); by = {}
for f in tests:
    for k in tags_of(f): by.setdefault(k, []).append(f)
if len(sys.argv) > 1: print("\n".join(by.get(sys.argv[1], [])))
else:
    for k in sorted(by): print("%-8s %d" % (k, len(by[k])))
    print("%-8s %d" % ("(none)", len([f for f in tests if not tags_of(f)])), "of", len(tests))
