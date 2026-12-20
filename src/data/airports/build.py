"""Build the Penn Jets airport picker files from OurAirports (public domain).

Usage: python3 build.py <folder with airports.csv and runways.csv> <output folder>
Data: https://github.com/davidmegginson/ourairports-data (airports.csv, runways.csv)

Rules (change them here only):
  LIGHT_MIN    light-jet rule: longest paved, open runway in feet
  MIDSIZE_MIN  midsize-jet rule
  FLOOR        shortest paved runway offered in the search at all

What goes in the picker (lower 48 + DC only):
  - type small/medium/large airport (no heliports, seaplane bases, balloonports, closed)
  - has an FAA location identifier (local_code). Entries without one are dropped:
    they cannot be verified or stored safely (placeholder idents such as US-0248).
  - public use, judged by the FAA identifier: FAA gives public-use airports a
    3-character identifier and private-use facilities a 4-character one
    (e.g. NJ05, 0NJ7). 4-character identifiers are left out.
  - not military. Military is judged by the name (Air Force Base, AFB, Naval,
    NAS, MCAS, Marine Corps, Army Air Field, AAF, Air National Guard, Joint
    Base, Air Reserve Base, Space Force, Coast Guard, ...) plus a short list of
    bases whose names carry none of those words (MILITARY_EXTRA). Restricted
    government fields (GOVERNMENT_RESTRICTED) are removed the same way.
    Private-use fields on PRIVATE_ALLOW stay in despite the 4-character rule.
    Shared civil-military airports (a military name that also names a civil
    airport, or one with scheduled airline service) are REMOVED too: no
    airport whose name carries a base name is offered (Joseph, 2026-12-15).
    A shared airport stays in only if its FAA identifier is on JOINT_ALLOW.
    SHARED_EXTRA names shared airports the name test cannot see, where the
    FAA records a military owner (FAA check, 2026-12-16). BASE_NAMED names
    civil airports whose names carry a base name; they are removed the same way.
  - not closed per the FAA (CLOSED_FAA).
  - paved, open runway of FLOOR feet or more.

Codes:
  - The FAA identifier is the key: shown in the results and stored on the lead.
    It is unique across the file, 4-character allow-listed codes included
    (checked below; the build stops if not).
  - The IATA code, where different, is searchable (e.g. Scottsdale: FAA SDL,
    IATA SCF; East Hampton: FAA JPX, IATA HTO).
  - Former codes from OurAirports keywords are searchable, except any that
    equal a live FAA, IATA or ICAO code in the file; those are dropped.
    Metro city codes (NYC, WAS, CHI, ...) and any code found on more than
    one airport are not former codes and are dropped too.
  - Search ranking for an exact code match: FAA > IATA > ICAO > former code.
"""
import csv, json, re, sys
from collections import Counter

LIGHT_MIN, MIDSIZE_MIN, FLOOR = 3500, 5000, 3000  # feet, longest paved open runway
TURBOPROP_MIN = 3000  # feet: the floor, so every airport in the file fits (Joseph, WO-4.78)
EXCLUDE_REGIONS = {"US-AK", "US-HI"}
KEEP_TYPES = {"small_airport", "medium_airport", "large_airport"}
# PER (permanent) is a paved surface in OurAirports (Cedar Rapids CID; FAA check, 2026-12-16).
# COP and COM (composite) are NOT counted: a composite runway can be part turf, so its length
# overstates the paved length (Solberg N51: 5,598 ft, about 3,700 ft of it asphalt).
PAVED = re.compile(r"ASP|CON|PEM|BIT|PAV|TAR|MAC|PSP|CEM|BRI|PER", re.I)
MILITARY = re.compile(r"\b(Air Force|AFB|Naval|Navy|NAS|NAF|NOLF|OLF|MCAS|MCAF|Marine Corps|Army|AAF|AHP|Air National Guard|ANGB|Joint Base|JRB|Air Reserve|ARB|Space Force|Coast Guard|Military|Air Station)\b", re.I)
CIVIL = re.compile(r"\b(Municipal|Regional|International|Civil|County Airport|Metropolitan|Midamerica|MidAmerica)\b", re.I)
# Military fields whose names carry no military word (Joseph, 2026-12-15)
MILITARY_EXTRA = {"POB", "HRT", "EGI", "XMR", "AFF", "MMT", "NID", "NXP", "9L2", "NUQ", "NEL", "TNX", "W94", "SH1", "CKA",
                  # military-owned per the FAA file of 2026-11-26 (T4, WO-4.69 report): Volk Field ANG, Port Angeles CGAS,
                  # Mettie Airstrip (Yakima Training Center), Camp Guernsey
                  "VOK", "NOW", "Z99", "GUR"}
# Restricted government fields, removed like military (Joseph, 2026-12-15)
GOVERNMENT_RESTRICTED = {"WAL", "TTS", "PMD", "L23"}  # L23: Pahute Mesa, Nevada Test Site (FAA check, 2026-12-16)
# Shared civil-military airports whose OurAirports names carry no base word; the FAA owner is military
# (FAA check, 2026-12-16): Destin-Fort Walton Beach (Eglin AFB), Charleston Intl (Charleston AFB),
# Waynesville-St Robert (Fort Leonard Wood), Sparta/Fort McCoy. Removed like every shared airport
# unless the FAA identifier is on JOINT_ALLOW.
SHARED_EXTRA = {"VPS", "CHS", "TBN", "CMY"}
# Civil airports whose names carry an Army post's name (Lawton-Fort Sill Regional, Fort Meade Executive).
# Civil-owned, but no airport whose name carries a base name is offered. Removed unless on JOINT_ALLOW.
BASE_NAMED = {"LAW", "FME"}
# Closed indefinitely per the FAA file of 2026-11-26 (T4, WO-4.69 report)
CLOSED_FAA = {"3A7", "M90", "8M9", "20R"}
# Metro city codes, not former airport codes; never searchable as "formerly" (T4, WO-4.69 report)
METRO_CODES = {"NYC", "WAS", "CHI", "DTT", "MFW", "QDF", "QHO"}
# Private-use fields that stay in the picker despite the 4-character rule (Joseph, 2026-12-15)
PRIVATE_ALLOW = {"07FA": "Ocean Reef Club", "FA54": "Coral Creek"}
# Shared civil-military airports that stay in the picker. Empty: none is offered (Joseph, 2026-12-15).
# To put one back, add its FAA identifier here, e.g. {"NYL": "Yuma International"}, and rebuild.
JOINT_ALLOW = {}

def main(raw, out):
    airports = {}
    with open(f"{raw}/airports.csv", newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if r["iso_country"] == "US" and r["iso_region"] not in EXCLUDE_REGIONS and r["type"] in KEEP_TYPES:
                airports[r["id"]] = r

    best = {}
    with open(f"{raw}/runways.csv", newline="", encoding="utf-8") as f:
        for r in csv.DictReader(f):
            a = r["airport_ref"]
            if a not in airports or r["closed"] == "1":
                continue
            try:
                L = int(r["length_ft"])
            except ValueError:
                continue
            b = best.setdefault(a, {"any": 0, "surf": "", "paved": 0, "lit": 0, "n": 0})
            b["n"] += 1
            if L > b["any"]:
                b["any"], b["surf"] = L, r["surface"]
            if PAVED.search(r["surface"] or ""):
                b["paved"] = max(b["paved"], L)
                if r["lighted"] == "1":
                    b["lit"] = max(b["lit"], L)

    rows = []
    for aid, r in airports.items():
        b = best.get(aid, {"any": 0, "surf": "", "paved": 0, "lit": 0, "n": 0})
        faa = r["local_code"].strip()
        name = r["name"]
        is_mil = bool(MILITARY.search(name)) or "military" in r["keywords"].lower() or faa in MILITARY_EXTRA
        joint = faa in SHARED_EXTRA or faa in BASE_NAMED or (is_mil and (bool(CIVIL.search(name)) or r["scheduled_service"] == "yes"))
        if not faa:
            use = "no FAA identifier"
        elif faa in CLOSED_FAA:
            use = "closed per FAA"
        elif faa in GOVERNMENT_RESTRICTED:
            use = "restricted government"
        elif faa in MILITARY_EXTRA:
            use = "military"
        elif is_mil and not joint:
            use = "military"
        elif joint:
            use = "joint civil-military"
        elif len(faa) == 4 and faa in PRIVATE_ALLOW:
            use = "private use, allow-listed"
        elif len(faa) == 4:
            use = "private use (4-character FAA identifier)"
        else:
            use = "public use"
        iata = r["iata_code"].strip()
        icao = (r["icao_code"] or r["gps_code"]).strip()
        rows.append({
            "faa": faa, "iata": iata, "icao": icao, "ourairports_ident": r["ident"],
            "name": name, "city": r["municipality"],
            "state": r["iso_region"].replace("US-", "").replace("U-A", "unassigned"),
            "type": r["type"].replace("_airport", ""), "use": use,
            "latitude": round(float(r["latitude_deg"]), 5), "longitude": round(float(r["longitude_deg"]), 5),
            "elevation_ft": r["elevation_ft"], "scheduled_service": r["scheduled_service"],
            "open_runways": b["n"], "longest_runway_ft": b["any"] or "", "longest_runway_surface": b["surf"],
            "longest_paved_ft": b["paved"] or "", "longest_paved_lighted_ft": b["lit"] or "",
            "meets_light_jet": "yes" if b["paved"] >= LIGHT_MIN else "no",
            "meets_midsize_jet": "yes" if b["paved"] >= MIDSIZE_MIN else "no",
            "keywords": r["keywords"],
        })

    for x in rows:
        x["in_picker"] = "yes" if ((x["use"] in ("public use", "private use, allow-listed") or (x["use"] == "joint civil-military" and x["faa"] in JOINT_ALLOW)) and x["longest_paved_ft"] and x["longest_paved_ft"] >= FLOOR) else "no"
    pick = [x for x in rows if x["in_picker"] == "yes"]

    dup = [k for k, c in Counter(x["faa"] for x in pick).items() if c > 1]
    if dup:
        sys.exit(f"FAA identifier not unique in picker: {dup}")
    live = {c for x in pick for c in (x["faa"], x["iata"], x["icao"]) if c}

    def former(x):
        toks = [t.strip() for t in re.split(r"[,;]", x["keywords"])]
        own = {x["faa"], x["iata"], x["icao"]}
        return [t for t in toks if re.fullmatch(r"K?[A-Z0-9]{3}", t) and t not in own and t not in live and t not in METRO_CODES]

    # A former code belongs to one airport. A code found on two or more is a city or metro code: drop it.
    shared_codes = {t for t, c in Counter(t for x in pick for t in set(former(x))).items() if c > 1}
    if shared_codes:
        print("former codes on more than one airport, dropped:", sorted(shared_codes))
    for x in rows:
        x["former_codes_searchable"] = " ".join(t for t in former(x) if t not in shared_codes) if x["in_picker"] == "yes" else ""

    cols = ["faa", "iata", "icao", "ourairports_ident", "name", "city", "state", "type", "use", "in_picker",
            "latitude", "longitude", "elevation_ft", "scheduled_service", "open_runways", "longest_runway_ft",
            "longest_runway_surface", "longest_paved_ft", "longest_paved_lighted_ft", "meets_light_jet",
            "meets_midsize_jet", "former_codes_searchable", "keywords"]
    rows.sort(key=lambda x: (x["state"], x["faa"] or x["ourairports_ident"]))
    pick.sort(key=lambda x: (x["state"], x["faa"]))
    with open(f"{out}/lower48-airports-all.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=cols); w.writeheader(); w.writerows(rows)
    with open(f"{out}/lower48-airports-picker.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=cols); w.writeheader(); w.writerows(pick)

    def paved(x):
        return x["longest_paved_ft"] or 0
    flagged = {**{c: "military (named list)" for c in MILITARY_EXTRA}, **{c: "restricted government (named list)" for c in GOVERNMENT_RESTRICTED},
               **{c: "shared civil-military (named list, FAA owner is military)" for c in SHARED_EXTRA},
               **{c: "civil airport named for a base (named list)" for c in BASE_NAMED}}
    found = {x["faa"] for x in rows}
    missing = sorted(c for c in set(flagged) | set(PRIVATE_ALLOW) | set(JOINT_ALLOW) | CLOSED_FAA if c not in found)
    if missing:
        print("WARNING: named codes not found in the data:", missing)
    rev = [x for x in rows if x["use"] in ("military", "joint civil-military", "restricted government") and paved(x) >= FLOOR]
    with open(f"{out}/military-fields-for-review.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["decision", "how identified", "faa", "name", "city", "state", "longest_paved_ft", "scheduled_service"])
        order = {"joint civil-military": 0, "restricted government": 1, "military": 2}
        for x in sorted(rev, key=lambda x: (order[x["use"]], x["state"], x["faa"])):
            how = flagged.get(x["faa"]) or ("name names a civil airport or has airline service" if x["use"] == "joint civil-military" else "military word in the name or keywords")
            dec = ("KEPT: shared civil-military (allow-list)" if x["faa"] in JOINT_ALLOW else "REMOVED: shared civil-military") if x["use"] == "joint civil-military" else ("REMOVED: restricted government" if x["use"] == "restricted government" else "REMOVED: military only")
            w.writerow([dec, how, x["faa"], x["name"], x["city"], x["state"], x["longest_paved_ft"], x["scheduled_service"]])
    priv = [x for x in rows if x["use"].startswith("private use") and paved(x) >= FLOOR]
    with open(f"{out}/private-fields-for-review.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["in_picker", "faa", "name", "city", "state", "longest_paved_ft", "longest_paved_lighted_ft", "meets_light_jet", "meets_midsize_jet"])
        for x in sorted(priv, key=lambda x: (-paved(x), x["state"], x["faa"])):
            w.writerow(["yes (allow-list)" if x["use"] == "private use, allow-listed" else "no", x["faa"], x["name"], x["city"], x["state"], x["longest_paved_ft"], x["longest_paved_lighted_ft"], x["meets_light_jet"], x["meets_midsize_jet"]])
    print("military review rows:", len(rev), "| private review rows:", len(priv), "| allow-listed in picker:", [x["faa"] for x in pick if x["use"] == "private use, allow-listed"])

    compact = []
    for x in pick:
        e = {"c": x["faa"], "n": x["name"], "m": x["city"], "s": x["state"],
             "la": x["latitude"], "lo": x["longitude"], "r": x["longest_paved_ft"],
             # airport size from OurAirports type, for "best first" in the search (WO-4.75 rule 5)
             "z": {"large": "l", "medium": "m", "small": "s"}[x["type"]]}
        if x["iata"] and x["iata"] != x["faa"]:
            e["t"] = x["iata"]
        if x["icao"]:
            e["i"] = x["icao"]
        if x["former_codes_searchable"]:
            e["a"] = x["former_codes_searchable"].split()
        if x["use"] == "joint civil-military":  # only reached for JOINT_ALLOW entries
            e["j"] = 1
        if x["use"] == "private use, allow-listed":
            e["p"] = 1
        compact.append(e)
    doc = {
        "source": "OurAirports (public domain), airports.csv and runways.csv",
        "rules": {"turboprop_min_paved_ft": TURBOPROP_MIN, "light_jet_min_paved_ft": LIGHT_MIN, "midsize_jet_min_paved_ft": MIDSIZE_MIN, "floor_ft": FLOOR},
        "keys": {"c": "FAA identifier: shown and stored", "t": "IATA code if different (searchable)",
                 "i": "ICAO code (searchable)", "a": "former codes (searchable, never equal to a live code)",
                 "n": "name", "m": "city", "s": "state", "la": "latitude", "lo": "longitude",
                 "r": "longest paved open runway, ft", "z": "size from OurAirports type: l large, m medium, s small", "j": "shared civil-military airport on the allow-list", "p": "private-use field on the allow-list"},
        "match_order": ["c", "t", "i", "a", "name or city"],
        "airports": compact,
    }
    with open(f"{out}/lower48-airports-picker.json", "w", encoding="utf-8") as f:
        json.dump(doc, f, separators=(",", ":"))

    print("all:", len(rows), "| picker:", len(pick),
          "| light:", sum(x["meets_light_jet"] == "yes" for x in pick),
          "| midsize:", sum(x["meets_midsize_jet"] == "yes" for x in pick))
    print("use (rows with paved >= floor):", Counter(x["use"] for x in rows if x["longest_paved_ft"] and x["longest_paved_ft"] >= FLOOR))
    print("IATA differs from FAA in picker:", sum(1 for e in compact if "t" in e))
    tcount = Counter(e["t"] for e in compact if "t" in e)
    clash = sorted({e["t"] for e in compact if "t" in e} & {e["c"] for e in compact})
    print("IATA codes that are another airport's FAA identifier:", len(clash), clash)
    print("shared civil-military kept:", [(e["c"], e["n"]) for e in compact if e.get("j")])
    print("shared civil-military removed:", [x["faa"] for x in rows if x["use"] == "joint civil-military" and x["in_picker"] == "no" and paved(x) >= FLOOR])

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
