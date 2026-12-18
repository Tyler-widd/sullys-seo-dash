# -*- coding: utf-8 -*-
"""Builds src/data/audit.json from the research snapshots + editorial copy."""
import json, re, os, sys, statistics as st
from urllib.parse import urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from editorial import SITE_COPY, TOPIC_COPY, OPPORTUNITIES, ROADMAP  # noqa: E402

R = os.path.join(HERE, "research")
crawl = json.load(open(os.path.join(R, "crawl.json")))
sitemaps = json.load(open(os.path.join(R, "sitemaps.json")))
coverage = json.load(open(os.path.join(R, "coverage.json")))
perf = json.load(open(os.path.join(R, "perf.json")))
scores = json.load(open(os.path.join(R, "scores.json")))
autocomplete = json.load(open(os.path.join(R, "autocomplete.json")))

SITE_ORDER = ["sullys", "anyhour", "atyourservice", "western", "paradise", "onehour"]
COMPETITORS = SITE_ORDER[1:]
CITIES = coverage["cities"]
COV = coverage["coverage"]

# Patch Sully's breadth to half credit for combined install + maintenance pages.
scores["sullys"]["breadth"] = 50.0
scores["sullys"]["breadthCount"] = 5.0
scores["sullys"]["score"] = round(
    scores["sullys"]["content"] * .30 + 50.0 * .20 + scores["sullys"]["local"]["score"] * .20
    + scores["sullys"]["tech"] * .20 + scores["sullys"]["speed"]["score"] * .10, 1)

SITE_IDENTITY = {
    "sullys": {"name": "Sully's Heating & Air", "shortName": "Sully's", "domain": "sullysheatingandair.com", "url": "https://sullysheatingandair.com/", "logo": "logos/sullys.png", "logoBg": "#fff1e4", "accent": "#e8782f"},
    "anyhour": {"name": "Any Hour Services", "shortName": "Any Hour", "domain": "anyhourservices.com", "url": "https://anyhourservices.com/", "logo": "logos/anyhour.webp", "logoBg": "#fff6df", "accent": "#e6a817"},
    "atyourservice": {"name": "At Your Service Pros", "shortName": "AYSP", "domain": "atyourservicepros.us", "url": "https://atyourservicepros.us/", "logo": "logos/atyourservice.webp", "logoBg": "#fdeeee", "accent": "#c43d3d"},
    "western": {"name": "Western Heating & Air", "shortName": "Western", "domain": "westernheatingair.com", "url": "https://westernheatingair.com/", "logo": "logos/western.svg", "logoBg": "#eef4ff", "accent": "#2b4fa5"},
    "paradise": {"name": "Paradise Heating and Air", "shortName": "Paradise", "domain": "getparadisehvac.com", "url": "https://getparadisehvac.com/", "logo": "logos/paradise.webp", "logoBg": "#eafaf6", "accent": "#1b9a8a"},
    "onehour": {"name": "One Hour Heating & Air", "shortName": "One Hour", "domain": "onehourheatandair.com", "url": "https://www.onehourheatandair.com/", "logo": "logos/onehour.webp", "logoBg": "#f2f2f2", "accent": "#d33a2c"},
}

SITEMAP_NOTE = {
    "anyhour": "Sitemap child files returned 403 to our audit fetcher; total URL count is not scored. Local coverage was counted from the public service-area directory.",
}

# ---------------------------------------------------------------------------
# Local coverage labels
# ---------------------------------------------------------------------------
CITY_NAMES = {
    "alpine": "Alpine", "alta": "Alta", "american-fork": "American Fork", "bluffdale": "Bluffdale", "brighton": "Brighton",
    "cedar-fort": "Cedar Fort", "cedar-hills": "Cedar Hills", "copperton": "Copperton", "cottonwood-heights": "Cottonwood Heights",
    "draper": "Draper", "eagle-mountain": "Eagle Mountain", "emigration-canyon": "Emigration Canyon", "herriman": "Herriman",
    "highland": "Highland", "holladay": "Holladay", "kearns": "Kearns", "lehi": "Lehi", "lindon": "Lindon", "magna": "Magna",
    "midvale": "Midvale", "millcreek": "Millcreek", "murray": "Murray", "orem": "Orem", "payson": "Payson",
    "pleasant-grove": "Pleasant Grove", "provo": "Provo", "riverton": "Riverton", "salt-lake-city": "Salt Lake City",
    "sandy": "Sandy", "saratoga-springs": "Saratoga Springs", "south-jordan": "South Jordan", "south-salt-lake": "South Salt Lake",
    "spanish-fork": "Spanish Fork", "springville": "Springville", "taylorsville": "Taylorsville", "vineyard": "Vineyard",
    "west-jordan": "West Jordan", "west-valley-city": "West Valley City", "woodland-hills": "Woodland Hills",
}
def city_name(slug):
    return CITY_NAMES.get(slug, slug.replace("-", " ").title())

# Sort cities by how many local pages the five competitors have (hottest first)
city_order = sorted(CITIES, key=lambda c: (-sum(COV[s][c] for s in COMPETITORS), city_name(c)))
local_coverage = {
    "cities": [{"slug": c, "name": city_name(c), "competitorPages": sum(COV[s][c] for s in COMPETITORS)} for c in city_order],
    "coverage": {s: COV[s] for s in SITE_ORDER},
    "labels": {s: SITE_IDENTITY[s]["shortName"] for s in SITE_ORDER},
}

# ---------------------------------------------------------------------------
# Sites
# ---------------------------------------------------------------------------
rankings = sorted(SITE_ORDER, key=lambda s: -scores[s]["score"])
sites = {}
for s in SITE_ORDER:
    ident = SITE_IDENTITY[s]
    sc = scores[s]
    copy = SITE_COPY[s]
    rows = [p for p in crawl.values() if p["site"] == s]
    sm = sitemaps[s]
    sites[s] = {
        **ident,
        "id": s,
        "isClient": s == "sullys",
        "rank": rankings.index(s) + 1,
        "score": sc["score"],
        "pillars": {
            "content": sc["content"],
            "breadth": sc["breadth"],
            "local": sc["local"]["score"],
            "tech": sc["tech"],
            "speed": sc["speed"]["score"],
        },
        "type": copy["type"],
        "verdict": copy["verdict"],
        "positioning": copy["positioning"],
        "market": copy["market"],
        "strengths": copy["strengths"],
        "weaknesses": copy["weaknesses"],
        "steal": copy["steal"],
        "sitemapUrls": sm["count"] if sm["count"] > 0 else None,
        "sitemapNote": SITEMAP_NOTE.get(s),
        "stats": {
            "benchmarkWords": sc["benchAvgWords"],
            "benchmarkWords": sc["benchAvgWords"],
            "benchmarkWordsByTopic": sc["benchWords"],
            "breadthCount": sc["breadthCount"],
            "localCities": sc["local"]["covered"],
            "localUrls": sc["local"]["totalLocal"],
            "localPerCity": sc["local"]["perCity"],
            "avgLcp": sc["speed"]["lcp"],
            "avgTbt": sc["speed"]["tbt"],
            "avgKb": sc["speed"]["kb"],
            "avgRequests": sc["speed"]["req"],
            "speedTests": sc["speed"]["n"],
            "samplePages": len(rows),
            "titleOk": sc["techMetrics"]["titleOk"],
            "metaOk": sc["techMetrics"]["metaOk"],
            "faqPages": sum(1 for p in rows if p["faqSchema"]),
            "faqShare": round(sum(1 for p in rows if p["faqSchema"]) / len(rows) * 100),
        },
        "techDetail": sc["techMetrics"],
        "localDetail": sc["local"],
        "speedDetail": sc["speed"],
        "citiesCovered": [city_name(c) for c in CITIES if COV[s][c] > 0],
    }

# ---------------------------------------------------------------------------
# Overview
# ---------------------------------------------------------------------------
comp_scores = [sites[s]["score"] for s in COMPETITORS]
client = sites["sullys"]
leader_id = rankings[0]
comp_avg_words = round(st.mean(sites[s]["stats"]["benchmarkWords"] for s in COMPETITORS))
comp_avg_lcp = round(st.mean(sites[s]["stats"]["avgLcp"] for s in COMPETITORS))
comp_avg_tbt = round(st.mean(sites[s]["stats"]["avgTbt"] for s in COMPETITORS))
comp_avg_kb = round(st.mean(sites[s]["stats"]["avgKb"] for s in COMPETITORS))
# Modeled 90-day scenario from ROADMAP: content 1,100 avg words; all 10 page types; 12 new city × service pages (39 → 51 local URLs); tech 95; speed 100
scenario = {
    "content": round(1100 / 1500 * 100, 1),
    "breadth": 100.0,
    "local": round(.5 * 100 + .5 * ((51 / 39) / 6 * 100), 1),
    "tech": 95.0,
    "speed": 100.0,
}
scenario["total"] = round(scenario["content"] * .30 + scenario["breadth"] * .20 + scenario["local"] * .20 + scenario["tech"] * .20 + scenario["speed"] * .10, 1)
scenario["label"] = "If all 16 roadmap moves ship"
scenario["note"] = "Directional on-page benchmark scenario, not a traffic or ranking forecast. Assumes 1,100 avg words on benchmark topics, all 10 page types, 12 new city × service pages (39 → 51 local URLs), technical score 95 and Sully's current speed retained."

overview = {
    "fieldMedian": round(st.median([sites[s]["score"] for s in SITE_ORDER]), 1),
    "fieldAverage": round(st.mean([sites[s]["score"] for s in SITE_ORDER]), 1),
    "leaderId": leader_id,
    "leaderScore": sites[leader_id]["score"],
    "leaderName": sites[leader_id]["name"],
    "gapToLeader": round(sites[leader_id]["score"] - client["score"], 1),
    "clientScore": client["score"],
    "clientRank": client["rank"],
    "competitorAvgWords": comp_avg_words,
    "competitorAvgLcp": comp_avg_lcp,
    "competitorAvgTbt": comp_avg_tbt,
    "competitorAvgKb": comp_avg_kb,
    "clientLcp": client["stats"]["avgLcp"],
    "clientKb": client["stats"]["avgKb"],
    "speedMultiple": round(comp_avg_lcp / max(1, client["stats"]["avgLcp"]), 1),
    "weightMultiple": round(comp_avg_kb / max(1, client["stats"]["avgKb"]), 0),
    "modeled": scenario,
    "speedTests": len([k for k, v in perf.items() if "lcp" in v]),
    "pagesSampled": len(crawl),
}

# ---------------------------------------------------------------------------
# Benchmark topics
# ---------------------------------------------------------------------------
BENCH_LABELS = {
    "ac_repair": "AC repair",
    "furnace_repair": "Furnace repair",
    "ac_install": "AC installation",
    "furnace_install": "Furnace installation",
    "maintenance": "Maintenance",
    "heat_pump": "Heat pumps",
}
benchmark = []
for key, label in BENCH_LABELS.items():
    vals = {}
    for s in SITE_ORDER:
        v = sites[s]["stats"]["benchmarkWordsByTopic"][list(BENCH_LABELS.keys()).index(key)]
        vals[s] = {"words": v, "missing": v == 0, "combined": s == "sullys" and key in ("ac_install", "furnace_install")}
    benchmark.append({"key": key, "label": label, "avgWords": round(st.mean(v["words"] for v in vals.values())), "values": vals})
# per-site benchmark averages already in stats

# ---------------------------------------------------------------------------
# Page comparison
# ---------------------------------------------------------------------------
def find_page(site, label):
    for p in crawl.values():
        if p["site"] == site and p["label"] == label:
            return p
    raise KeyError((site, label))

PAGE_TOPICS = [
    ("ac_repair", {
        "sullys": ("AC Repair", "Service page", None),
        "anyhour": ("AC Repair", "Service page", None),
        "atyourservice": ("AC Repair", "Service page", None),
        "western": ("AC Repair", "Service page", None),
        "paradise": ("AC Repair", "Service page", None),
        "onehour": ("AC Repair (national)", "National service page", None),
    }),
    ("furnace_repair", {
        "sullys": ("Furnace Repair", "Service page", None),
        "anyhour": ("Furnace Repair", "Service page", None),
        "atyourservice": ("Furnace Repair", "Service page", None),
        "western": ("Heating Repair", "Service page", "Western also has a 2,077-word /heating/furnaces/ page."),
        "paradise": ("Furnace Repair", "Service page", None),
        "onehour": ("Heater Repair (national)", "National service page", None),
    }),
    ("ac_install", {
        "sullys": ("HVAC Installation", "Combined AC + furnace", "Combined page: also has to cover furnace replacement."),
        "anyhour": ("AC Installation", "Service page", None),
        "atyourservice": ("AC Replacement", "Service page", None),
        "western": ("AC Installation", "Service page", None),
        "paradise": ("AC Installation", "Service page", None),
        "onehour": ("AC Installation (national)", "National service page", None),
    }),
    ("furnace_install", {
        "sullys": ("HVAC Installation", "Combined AC + furnace", "Same combined page as AC installation."),
        "anyhour": ("Furnace Installation", "Service page", None),
        "atyourservice": ("Furnace Replacement", "Service page", None),
        "western": ("Heating Installation", "Service page", None),
        "paradise": ("Furnace Installation", "Service page", None),
        "onehour": ("Heater Installation (national)", "National service page", None),
    }),
    ("maintenance", {
        "sullys": ("HVAC Maintenance", "Combined AC + furnace", "No tune-up price, plan option or booking offer."),
        "anyhour": ("AC Maintenance", "Service page", None),
        "atyourservice": ("Maintenance Plans", "Plan / offer page", None),
        "western": ("AC Maintenance", "Service page", None),
        "paradise": ("AC Maintenance", "Service page", None),
        "onehour": ("AC Maintenance (national)", "National service page", None),
    }),
    ("heat_pump", {
        "sullys": None,
        "anyhour": ("Heat Pump Repair", "Service page", "Also has a Heat Pump Installation page (846 words)."),
        "atyourservice": ("Heat Pumps", "Service page", None),
        "western": ("Heat Pumps", "Service page", None),
        "paradise": None,
        "onehour": ("Heat Pumps (national)", "National service page", None),
    }),
    ("air_quality", {
        "sullys": None,
        "anyhour": ("Indoor Air Quality Assessment", "Service page", None),
        "atyourservice": ("Indoor Air Quality", "Service page", None),
        "western": ("Indoor Air Quality", "Service page", None),
        "paradise": None,
        "onehour": ("Indoor Air Quality (national)", "National service page", None),
    }),
    ("emergency", {
        "sullys": ("Emergency HVAC Repair", "Service page", None),
        "anyhour": ("Emergency Services", "Service page", None),
        "atyourservice": ("Emergency HVAC", "Service page", None),
        "western": None,
        "paradise": None,
        "onehour": ("Emergency HVAC (national)", "National service page", None),
    }),
    ("local_lehi", {
        "sullys": ("Lehi (city hub)", "City hub", "No service × city page yet."),
        "anyhour": ("Lehi (city hub)", "City hub", None),
        "atyourservice": ("Lehi AC Repair", "Service × city", None),
        "western": ("Lehi AC Repair", "Service × city", None),
        "paradise": ("Lehi AC Repair", "Service × city", None),
        "onehour": ("Lehi (local landing)", "Local landing page", None),
    }),
]

GAP_NOTES = {
    ("sullys", "heat_pump"): "No page. The services hub mentions heat pumps, but there is no URL to rank.",
    ("sullys", "air_quality"): "No page. The services hub lists filtration, purification and humidity control.",
    ("paradise", "heat_pump"): "No service page. One heat pump blog post only.",
    ("paradise", "air_quality"): "No service page. A few IAQ blog posts only.",
    ("western", "emergency"): "No dedicated page. Blog posts only.",
    ("paradise", "emergency"): "No dedicated page. An emergency furnace guide only.",
}

page_compare = {}
for topic_key, mapping in PAGE_TOPICS:
    cells = {}
    for s in SITE_ORDER:
        spec = mapping[s]
        if spec is None:
            cells[s] = {"exists": False, "note": GAP_NOTES.get((s, topic_key), "No dedicated page found."), "pageType": "No dedicated page"}
            continue
        label, pageType, note = spec
        p = find_page(s, label)
        cells[s] = {
            "exists": True,
            "url": p["url"],
            "pageLabel": p["label"],
            "pageType": pageType,
            "note": note,
            "words": p["wordCount"],
            "h2Count": p["h2Count"],
            "faqSchema": p["faqSchema"],
            "schemas": p["schemas"],
            "titleLength": p["titleLength"],
            "metaLength": p["metaDescriptionLength"],
            "h1Count": p["h1Count"],
        }
    copy = TOPIC_COPY[topic_key]
    page_compare[topic_key] = {"key": topic_key, **copy, "cells": cells}

# ---------------------------------------------------------------------------
# Topic cluster footprint (sitemap URLs matching topic terms — directional)
# ---------------------------------------------------------------------------
CLUSTERS = [
    ("Blog & guides", [r"/blog/|/guides/|/expert-tips/|/resources/"], "Learning-center URLs in the sitemap. National sites include other markets."),
    ("Troubleshooting & symptoms", [r"/problems/|not-(cooling|heating|blowing|igniting|working)|troubleshoot|repair-tips|warning-signs|short-cycl|frozen|leaking"], "Problem/symptom pages: 'not cooling', 'not igniting', short cycling, leaks and more."),
    ("Comparisons & vs. pages", [r"/compare/|vs-|-vs-|versus"], "Repair-vs-replace, brand and system comparisons."),
    ("Cost & pricing", [r"(^|/)(cost|costs|pricing|price)(/|-|$)|-(cost|costs|price)(/|-|$)"], "Cost hubs, pricing guides and 'how much does it cost' pages."),
    ("Heat pumps", [r"heat-?pump"], "Heat pump repair, installation and comparison URLs."),
    ("Indoor air quality", [r"(indoor-air-quality|air-quality|air-purifier|air-filtration|humidifier|dehumidifier|duct-cleaning|air-duct)"], "IAQ, filtration, humidity and duct URLs."),
    ("Maintenance & tune-ups", [r"maintenance|tune-?up"], "Maintenance plans, tune-ups and seasonal service URLs."),
    ("AC install / replacement", [r"(ac|air-conditioning|air-conditioner)-(installation|replacement|install)|ac-replacement"], "Dedicated AC installation and replacement URLs."),
    ("Furnace / heating install", [r"(furnace|heating)-(installation|replacement|install)|furnace-replacement"], "Dedicated furnace and heating installation URLs."),
]
cluster_footprint = []
for name, pats, note in CLUSTERS:
    per = {}
    for s in SITE_ORDER:
        if s == "anyhour":
            per[s] = None
            continue
        urls = sitemaps[s]["urls"]
        per[s] = sum(1 for u in urls if any(re.search(pat, u.lower()) for pat in pats))
    total = sum(per[s] for s in COMPETITORS if per[s] is not None)
    cluster_footprint.append({"cluster": name, "sullys": per["sullys"], "bySite": per, "competitorTotal": total, "note": note})
cluster_footprint.sort(key=lambda x: -x["competitorTotal"])

# ---------------------------------------------------------------------------
# Opportunities: add computed field lengths and autocomplete signals
# ---------------------------------------------------------------------------
opps = []
for o in OPPORTUNITIES:
    o = dict(o)
    o["seoTitleLength"] = len(o["seoTitle"])
    o["metaDescriptionLength"] = len(o["metaDescription"])
    o["priorityOrder"] = {"P0": 0, "P1": 1, "P2": 2}[o["priority"]]
    # attach only relevant autocomplete signals (all non-empty suggestions are shown by keyword seeds)
    opps.append(o)
opps.sort(key=lambda o: (o["priorityOrder"], -o["impact"], o["effort"]))

autocomplete_signals = {k: v for k, v in autocomplete.items() if v}

weights = [
    {"key": "content", "label": "Content depth", "weight": 30, "detail": "Average word count on six benchmark commercial topics (AC repair, furnace repair, AC install, furnace install, maintenance, heat pumps). Missing pages count as 0; 1,500 words = full score."},
    {"key": "breadth", "label": "Service & topic breadth", "weight": 20, "detail": "Dedicated coverage of 10 commercial page types: AC repair, furnace repair, AC install, furnace install, AC maintenance, furnace maintenance, heat pumps, indoor air quality, emergency HVAC and a learning center. Combined pages earn half credit."},
    {"key": "local", "label": "Local coverage", "weight": 20, "detail": "50% city coverage (Sully's 39 target cities) + 50% local depth (local URLs per covered city, with 6 local pages per city = full marks). Market-adjusted to Sully's service area."},
    {"key": "tech", "label": "On-page & technical", "weight": 20, "detail": "Self-referencing canonicals, single H1, title and meta length, JSON-LD, LocalBusiness/HVACBusiness schema, Service schema on service pages, FAQPage coverage (70% target), breadcrumbs, viewport/lang and sitemap."},
    {"key": "speed", "label": "Speed & UX", "weight": 10, "detail": "Throttled mobile lab tests (18 pages, 3 per site): LCP (40%), blocking time (35%) and page weight (25%)."},
]

audit = {
    "meta": {
        "client": "Sully's Heating & Air",
        "domain": "sullysheatingandair.com",
        "url": "https://sullysheatingandair.com/",
        "market": "Utah County & Salt Lake County, Utah",
        "auditDate": "December 18, 2026",
        "auditDateISO": "2026-12-18",
        "pagesSampled": len(crawl),
        "speedTests": overview["speedTests"],
        "weights": weights,
        "labNote": "Mobile lab: Chromium mobile emulation (412×823), 4× CPU slowdown, 1.6 Mbps down / 750 Kbps up / 150ms RTT, 9-second observation window. Metrics are directional lab measurements, not field Core Web Vitals.",
        "pageSampleNote": "Each competitor was reviewed on a representative set of home, service, local and blog pages. Pages absent from the sample are marked as gaps only where no dedicated page exists in the sitemap or site navigation.",
        "sitemapNote": "Sitemap URL counts are sitewide. One Hour and At Your Service Pros include other markets or adjacent trades (plumbing/electrical), so raw URL totals are shown for context only and are not part of the score. Local coverage is market-adjusted to Sully's 39 target cities.",
        "autocompleteNote": "Demand signals are live Google Autocomplete suggestions captured December 18, 2026. They indicate query existence and phrasing, not search volume.",
        "scopeNote": "This is an on-page, content, local-coverage and page-speed benchmark. It does not include backlinks, search volume, Google Business Profile performance or live rankings. No Search Console data is connected yet.",
    },
    "siteOrder": SITE_ORDER,
    "competitors": COMPETITORS,
    "rankings": rankings,
    "sites": sites,
    "overview": overview,
    "benchmark": benchmark,
    "pageCompare": page_compare,
    "pageCompareOrder": [k for k, _ in PAGE_TOPICS],
    "clusterFootprint": cluster_footprint,
    "localCoverage": local_coverage,
    "opportunities": opps,
    "autocomplete": autocomplete_signals,
    "roadmap": ROADMAP,
    "methodology": {
        "weights": weights,
        "howScoresWork": "Each pillar is scored 0–100 on an absolute target-based scale, then weighted. Scores describe how well a site is built to compete on-page in Sully's market — not Google's ranking algorithm and not a traffic forecast.",
        "whatWeMeasured": [
            "102 pages fetched and parsed live (title, meta, H1/H2, canonicals, robots, schema, content depth, images, links, FAQs).",
            "Six XML sitemaps parsed (Sully's + 5 competitors); Any Hour child sitemaps returned 403 and were not scored.",
            "18 mobile lab speed tests (3 pages per site).",
            "39 target cities checked against every sitemap for local page coverage.",
            "Live Google Autocomplete checks for 25+ HVAC seed queries.",
        ],
    },
}

out = os.path.join(HERE, "..", "src", "data", "audit.json")
os.makedirs(os.path.dirname(out), exist_ok=True)
json.dump(audit, open(out, "w"), indent=1, ensure_ascii=False)
print("wrote", os.path.normpath(out))
print("rankings:", [(s, sites[s]["score"]) for s in rankings])
print("opportunities:", len(opps), "roadmap items:", sum(len(p["items"]) for p in ROADMAP["phases"]))
print("projected:", scenario["total"])
for o in opps:
    print(f" {o['priority']} {o['id']:22s} title={o['seoTitleLength']:2d} meta={o['metaDescriptionLength']:3d} {o['seoTitle']}")
