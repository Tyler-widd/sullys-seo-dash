# -*- coding: utf-8 -*-
"""Builds src/data/audit.json for v2 (data-driven SEO intelligence) from research snapshots."""
import json, re, os, sys, statistics as st
from decimal import Decimal, ROUND_HALF_UP
from urllib.parse import urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from editorial import SITE_COPY, TOPIC_COPY, STRATEGY, OPPORTUNITIES, ROADMAP  # noqa: E402

R = os.path.join(HERE, "research")
crawl = json.load(open(os.path.join(R, "crawl.json")))
sitemaps = json.load(open(os.path.join(R, "sitemaps.json")))
coverage = json.load(open(os.path.join(R, "coverage.json")))
perf = json.load(open(os.path.join(R, "perf.json")))
scores = json.load(open(os.path.join(R, "scores.json")))
autocomplete = json.load(open(os.path.join(R, "autocomplete.json")))
full = json.load(open(os.path.join(R, "sullys_full.json")))

SITE_ORDER = ["sullys", "anyhour", "atyourservice", "western", "paradise", "onehour"]
COMPETITORS = SITE_ORDER[1:]
CITIES = coverage["cities"]
COV = coverage["coverage"]

def half_up(x, nd=1):
    q = Decimal(1).scaleb(-nd)
    return float(Decimal(str(x)).quantize(q, rounding=ROUND_HALF_UP))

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
city_name = lambda slug: CITY_NAMES.get(slug, slug.replace("-", " ").title())

city_order = sorted(CITIES, key=lambda c: (-sum(COV[s][c] for s in COMPETITORS), city_name(c)))
local_coverage = {
    "cities": [{"slug": c, "name": city_name(c), "competitorPages": sum(COV[s][c] for s in COMPETITORS)} for c in city_order],
    "coverage": {s: COV[s] for s in SITE_ORDER},
    "labels": {s: SITE_IDENTITY[s]["shortName"] for s in SITE_ORDER},
}

# ---------------------------------------------------------------------------
# Full-site technical crawl of Sully's 57 sitemap pages
# ---------------------------------------------------------------------------
raw_pages = full["pages"]
tp = []
for p in raw_pages:
    issues = list(p.get("issues", []))
    enhancements = list(p.get("enhancements", []))
    # Cloudflare's email-obfuscation path is not a content page; ignore it.
    if p["url"].startswith("https://sullysheatingandair.com/cdn-cgi/"):
        continue
    tp.append({
        "url": p["url"], "path": p["path"], "type": p["type"], "status": p["status"],
        "title": p["title"], "titleLength": p["titleLength"],
        "metaDescriptionLength": p["metaDescriptionLength"], "h1Count": p["h1Count"],
        "wordCount": p["wordCount"], "faqSchema": p["faqSchema"], "schemas": p["schemas"],
        "inbound": p["inbound"], "trust": p["trust"], "issues": issues, "enhancements": enhancements,
    })

def has_issue(p, severity=None, type_=None):
    return any((severity is None or i["severity"] == severity) and (type_ is None or i["type"] == type_) for i in p["issues"])

city_pages = [p for p in tp if p["type"] == "City hub"]
service_pages = [p for p in tp if p["type"] == "Service page"]
trust_pages = {
    "reviews": sum(1 for p in tp if p["trust"]["reviews"]),
    "pricing": sum(1 for p in tp if p["trust"]["pricing"]),
    "licensed": sum(1 for p in tp if p["trust"]["licensed"]),
    "warranty": sum(1 for p in tp if p["trust"]["warranty"]),
    "financing": sum(1 for p in tp if p["trust"]["financing"]),
}
creds_scores = {"sullys": 100, "anyhour": 90, "atyourservice": 75, "western": 100, "paradise": 85, "onehour": 55}
award_scores = {"sullys": 50, "anyhour": 50, "atyourservice": 85, "western": 100, "paradise": 70, "onehour": 40}

title_long_pages = [p["path"] for p in tp if any(i["type"] == "title-long" for i in p["issues"])]
meta_long_pages = [p["path"] for p in tp if any(i["type"] == "meta-long" for i in p["issues"])]
orphans = [p["path"] for p in tp if p["inbound"] == 0]
weak_links = [{"path": p["path"], "inbound": p["inbound"]} for p in tp if 0 < p["inbound"] <= 2]
fix_pages = [p for p in tp if any(i["severity"] in ("high", "medium") for i in p["issues"])]
city_words = [p["wordCount"] for p in city_pages]

technical = {
    "summary": {
        "crawled": len(tp), "okPages": sum(1 for p in tp if p["status"] == 200), "sitemapUrls": len(tp),
        "noindex": sum(1 for p in tp if any(i["type"] == "robots" for i in p["issues"])),
        "canonicalOk": sum(1 for p in tp if not has_issue(p, type_="canonical")),
        "h1Ok": sum(1 for p in tp if p["h1Count"] == 1),
        "titlesOk": sum(1 for p in tp if 25 <= p["titleLength"] <= 60),
        "titleLong": len(title_long_pages), "titleShort": sum(1 for p in tp if any(i["type"] == "title-short" for i in p["issues"])),
        "metasOk": sum(1 for p in tp if 70 <= p["metaDescriptionLength"] <= 160),
        "metaLong": len(meta_long_pages), "metaShort": sum(1 for p in tp if any(i["type"] == "meta-short" for i in p["issues"])),
        "dupTitles": sum(1 for p in tp if has_issue(p, type_="dup-title")),
        "dupMetas": sum(1 for p in tp if has_issue(p, type_="dup-meta")),
        "brokenInternal": 0,
        "orphans": orphans, "weakLinks": weak_links,
        "cityHubs": len(city_pages), "cityHubsFaq": sum(1 for p in city_pages if p["faqSchema"]),
        "servicePages": len(service_pages), "servicePagesFaq": sum(1 for p in service_pages if p["faqSchema"]),
        "faqSchemaTotal": sum(1 for p in tp if p["faqSchema"]), "jsonLdTotal": sum(1 for p in tp if p["schemas"]),
        "trustPages": trust_pages,
        "cityWordsAvg": round(st.mean(city_words)), "cityWordsMin": min(city_words), "cityWordsMax": max(city_words),
        "lowWordService": [{"path": p["path"], "words": p["wordCount"]} for p in service_pages if p["wordCount"] < 500],
        "serviceWordCounts": [{"path": p["path"], "words": p["wordCount"]} for p in sorted(service_pages, key=lambda x: x["path"])],
        "titleLongPages": title_long_pages, "metaLongPages": meta_long_pages,
        "fixCount": len(title_long_pages) + len(meta_long_pages) + len(orphans),
        "fixPages": len(fix_pages),
    },
    "pages": tp,
}

# ---------------------------------------------------------------------------
# Site scoring v2 — balanced around readiness, trust and local relevance
# ---------------------------------------------------------------------------
def is_local_page(p):
    return p["topic"] in ("city", "local_service") and p["label"] != "Service Areas"

site_scores, site_meta = {}, {}
for s in SITE_ORDER:
    rows = [p for p in crawl.values() if p["site"] == s]
    n = len(rows)
    ratio = lambda k: sum(1 for p in rows if p["feats"][k] and p["feats"][k] is not False and p["feats"][k] != 0) / n * 100
    reviews, pricing, licensed, warranty, financing = ratio("reviews"), ratio("pricing"), ratio("licensed"), ratio("warranty"), ratio("financing")
    trust = reviews * .20 + creds_scores[s] * .20 + licensed * .15 + pricing * .15 + warranty * .15 + financing * .05 + award_scores[s] * .10
    avg_words = scores[s]["benchAvgWords"]
    depth = min(100, avg_words / 900 * 100)
    breadth = 50.0 if s == "sullys" else scores[s]["breadth"]
    content = (depth + breadth) / 2
    local_pages = [p for p in rows if is_local_page(p)]
    local_faq = sum(1 for p in local_pages if p["faqSchema"]) / max(1, len(local_pages)) * 100
    covered = sum(1 for x in COV[s].values() if x > 0)
    total_local = sum(COV[s].values())
    per_city = total_local / max(1, covered)
    city_cov = covered / 39 * 100
    depth_local = min(100, per_city / 2 * 100)
    local = city_cov * .60 + depth_local * .20 + local_faq * .20
    tech = scores[s]["tech"]
    speed = scores[s]["speed"]["score"]
    total = tech * .25 + content * .20 + local * .20 + trust * .20 + speed * .15
    site_scores[s] = {
        "tech": round(tech, 1), "content": round(content, 1), "local": round(local, 1),
        "trust": round(trust, 1), "speed": round(speed, 1), "total": round(total, 1),
    }
    site_meta[s] = {
        "avgWords": avg_words, "depthScore": round(depth, 1), "breadthScore": round(breadth, 1),
        "trustDetail": {
            "reviews": round(reviews), "credentials": creds_scores[s], "licensed": round(licensed),
            "pricing": round(pricing), "warranty": round(warranty), "financing": round(financing),
            "awards": award_scores[s], "score": round(trust, 1),
            "weights": {"reviews": 20, "credentials": 20, "licensed": 15, "pricing": 15, "warranty": 15, "financing": 5, "awards": 10},
        },
        "localDetail": {
            "covered": covered, "totalLocal": total_local, "perCity": round(per_city, 1),
            "cityCov": round(city_cov, 1), "depthScore": round(depth_local, 1), "faqShare": round(local_faq, 1),
            "faqPages": sum(1 for p in local_pages if p["faqSchema"]), "localPagesSampled": len(local_pages), "score": round(local, 1),
        },
    }

rankings = sorted(SITE_ORDER, key=lambda s: -site_scores[s]["total"])
sites = {}
for s in SITE_ORDER:
    ident = SITE_IDENTITY[s]
    copy = SITE_COPY[s]
    rows = [p for p in crawl.values() if p["site"] == s]
    sm = sitemaps[s]
    meta = site_meta[s]
    sites[s] = {
        **ident, "id": s, "isClient": s == "sullys", "rank": rankings.index(s) + 1,
        "score": site_scores[s]["total"],
        "pillars": {k: site_scores[s][k] for k in ("tech", "content", "local", "trust", "speed")},
        "type": copy["type"], "verdict": copy["verdict"], "positioning": copy["positioning"], "market": copy["market"],
        "strengths": copy["strengths"], "weaknesses": copy["weaknesses"], "steal": copy["steal"],
        "sitemapUrls": sm["count"] if sm["count"] > 0 else None, "sitemapNote": SITEMAP_NOTE.get(s),
        "stats": {
            "benchmarkWords": meta["avgWords"], "benchmarkWordsByTopic": scores[s]["benchWords"],
            "breadthCount": meta["breadthScore"] / 10.0, "localCities": meta["localDetail"]["covered"],
            "localUrls": meta["localDetail"]["totalLocal"], "localPerCity": meta["localDetail"]["perCity"],
            "avgLcp": scores[s]["speed"]["lcp"], "avgTbt": scores[s]["speed"]["tbt"], "avgKb": scores[s]["speed"]["kb"],
            "avgRequests": scores[s]["speed"]["req"], "speedTests": scores[s]["speed"]["n"], "samplePages": len(rows),
            "titleOk": scores[s]["techMetrics"]["titleOk"], "metaOk": scores[s]["techMetrics"]["metaOk"],
            "faqPages": sum(1 for p in rows if p["faqSchema"]), "faqShare": round(sum(1 for p in rows if p["faqSchema"]) / len(rows) * 100),
            "trustScore": meta["trustDetail"]["score"], "localFaqShare": meta["localDetail"]["faqShare"],
        },
        "techDetail": scores[s]["techMetrics"], "trustDetail": meta["trustDetail"], "localDetail": meta["localDetail"],
        "contentDetail": {"avgWords": meta["avgWords"], "depthScore": meta["depthScore"], "breadthScore": meta["breadthScore"]},
        "speedDetail": scores[s]["speed"],
    }

# ---------------------------------------------------------------------------
# Overview + modeled scenario
# ---------------------------------------------------------------------------
client = sites["sullys"]
leader_id = rankings[0]
all_scores = [sites[s]["score"] for s in SITE_ORDER]
comp_avgs = {k: round(st.mean(sites[s]["stats"][k] for s in COMPETITORS)) for k in ("benchmarkWords", "avgLcp", "avgTbt", "avgKb")}
# Modeled 90-day scenario: fixes + trust proof + selective pages (no mass content)
scenario = {"tech": 93.0, "content": round((700 / 900 * 100 + 90) / 2, 1), "local": 84.0, "trust": 84.0, "speed": 100.0}
scenario["total"] = round(scenario["tech"] * .25 + scenario["content"] * .20 + scenario["local"] * .20 + scenario["trust"] * .20 + scenario["speed"] * .15, 1)
scenario["label"] = "If all 16 roadmap moves ship"
scenario["note"] = "Directional on-page scenario, not a traffic or ranking forecast. Assumes: 14 titles + 6 metas fixed and orphans linked (tech 93); trust proof sitewide (trust 84); 700 avg words on benchmark topics + 9/10 page types (content 83.9); FAQ schema and local proof on priority hubs (local 84); current speed retained."

overview = {
    "fieldMedian": half_up(st.median(all_scores), 1), "fieldAverage": half_up(st.mean(all_scores), 1),
    "leaderId": leader_id, "leaderScore": sites[leader_id]["score"], "leaderName": sites[leader_id]["name"],
    "gapToLeader": round(sites[leader_id]["score"] - client["score"], 1),
    "clientScore": client["score"], "clientRank": client["rank"],
    "competitorAvgWords": comp_avgs["benchmarkWords"], "competitorAvgLcp": comp_avgs["avgLcp"],
    "competitorAvgTbt": comp_avgs["avgTbt"], "competitorAvgKb": comp_avgs["avgKb"],
    "clientLcp": client["stats"]["avgLcp"], "clientKb": client["stats"]["avgKb"],
    "speedMultiple": round(comp_avgs["avgLcp"] / max(1, client["stats"]["avgLcp"]), 1),
    "weightMultiple": round(comp_avgs["avgKb"] / max(1, client["stats"]["avgKb"])),
    "modeled": scenario, "speedTests": len([k for k, v in perf.items() if "lcp" in v]), "pagesSampled": len(crawl),
    "pagesAnalysed": len(crawl) + len(tp),
}

# ---------------------------------------------------------------------------
# Benchmark topics
# ---------------------------------------------------------------------------
BENCH_LABELS = {"ac_repair": "AC repair", "furnace_repair": "Furnace repair", "ac_install": "AC installation", "furnace_install": "Furnace installation", "maintenance": "Maintenance", "heat_pump": "Heat pumps"}
benchmark = []
for key, label in BENCH_LABELS.items():
    vals = {}
    for s in SITE_ORDER:
        v = scores[s]["benchWords"][list(BENCH_LABELS.keys()).index(key)]
        vals[s] = {"words": v, "missing": v == 0, "combined": s == "sullys" and key in ("ac_install", "furnace_install")}
    benchmark.append({"key": key, "label": label, "avgWords": round(st.mean(v["words"] for v in vals.values())), "values": vals})

# ---------------------------------------------------------------------------
# Page comparison
# ---------------------------------------------------------------------------
def find_page(site, label):
    for p in crawl.values():
        if p["site"] == site and p["label"] == label:
            return p
    raise KeyError((site, label))

PAGE_TOPICS = [
    ("ac_repair", {"sullys": ("AC Repair", "Service page", None), "anyhour": ("AC Repair", "Service page", None), "atyourservice": ("AC Repair", "Service page", None), "western": ("AC Repair", "Service page", None), "paradise": ("AC Repair", "Service page", None), "onehour": ("AC Repair (national)", "National service page", None)}),
    ("furnace_repair", {"sullys": ("Furnace Repair", "Service page", None), "anyhour": ("Furnace Repair", "Service page", None), "atyourservice": ("Furnace Repair", "Service page", None), "western": ("Heating Repair", "Service page", "Western also has a 2,077-word /heating/furnaces/ page."), "paradise": ("Furnace Repair", "Service page", None), "onehour": ("Heater Repair (national)", "National service page", None)}),
    ("ac_install", {"sullys": ("HVAC Installation", "Combined AC + furnace", "Combined page: also has to cover furnace replacement."), "anyhour": ("AC Installation", "Service page", None), "atyourservice": ("AC Replacement", "Service page", None), "western": ("AC Installation", "Service page", None), "paradise": ("AC Installation", "Service page", None), "onehour": ("AC Installation (national)", "National service page", None)}),
    ("furnace_install", {"sullys": ("HVAC Installation", "Combined AC + furnace", "Same combined page as AC installation."), "anyhour": ("Furnace Installation", "Service page", None), "atyourservice": ("Furnace Replacement", "Service page", None), "western": ("Heating Installation", "Service page", None), "paradise": ("Furnace Installation", "Service page", None), "onehour": ("Heater Installation (national)", "National service page", None)}),
    ("maintenance", {"sullys": ("HVAC Maintenance", "Combined AC + furnace", "No tune-up price, plan option or booking offer."), "anyhour": ("AC Maintenance", "Service page", None), "atyourservice": ("Maintenance Plans", "Plan / offer page", None), "western": ("AC Maintenance", "Service page", None), "paradise": ("AC Maintenance", "Service page", None), "onehour": ("AC Maintenance (national)", "National service page", None)}),
    ("heat_pump", {"sullys": None, "anyhour": ("Heat Pump Repair", "Service page", "Also has a Heat Pump Installation page (846 words)."), "atyourservice": ("Heat Pumps", "Service page", None), "western": ("Heat Pumps", "Service page", None), "paradise": None, "onehour": ("Heat Pumps (national)", "National service page", None)}),
    ("air_quality", {"sullys": None, "anyhour": ("Indoor Air Quality Assessment", "Service page", None), "atyourservice": ("Indoor Air Quality", "Service page", None), "western": ("Indoor Air Quality", "Service page", None), "paradise": None, "onehour": ("Indoor Air Quality (national)", "National service page", None)}),
    ("emergency", {"sullys": ("Emergency HVAC Repair", "Service page", None), "anyhour": ("Emergency Services", "Service page", None), "atyourservice": ("Emergency HVAC", "Service page", None), "western": None, "paradise": None, "onehour": ("Emergency HVAC (national)", "National service page", None)}),
    ("local_lehi", {"sullys": ("Lehi (city hub)", "City hub", "No dedicated Lehi service page yet."), "anyhour": ("Lehi (city hub)", "City hub", None), "atyourservice": ("Lehi AC Repair", "Service × city", None), "western": ("Lehi AC Repair", "Service × city", None), "paradise": ("Lehi AC Repair", "Service × city", None), "onehour": ("Lehi (local landing)", "Local landing page", None)}),
]
GAP_NOTES = {
    ("sullys", "heat_pump"): "No page. The services hub mentions heat pumps, but there is no URL to rank or send traffic to.",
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
            "exists": True, "url": p["url"], "pageLabel": p["label"], "pageType": pageType, "note": note,
            "words": p["wordCount"], "h2Count": p["h2Count"], "faqSchema": p["faqSchema"], "schemas": p["schemas"],
            "titleLength": p["titleLength"], "metaLength": p["metaDescriptionLength"], "h1Count": p["h1Count"],
        }
    page_compare[topic_key] = {"key": topic_key, **TOPIC_COPY[topic_key], "cells": cells}

# ---------------------------------------------------------------------------
# Cluster footprint (context only — not a target)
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
        per[s] = sum(1 for u in sitemaps[s]["urls"] if any(re.search(pat, u.lower()) for pat in pats))
    total = sum(per[s] for s in COMPETITORS if per[s] is not None)
    cluster_footprint.append({"cluster": name, "sullys": per["sullys"], "bySite": per, "competitorTotal": total, "note": note})
cluster_footprint.sort(key=lambda x: -x["competitorTotal"])

# ---------------------------------------------------------------------------
# Opportunities: preserve curated order within priority
# ---------------------------------------------------------------------------
KIND_ORDER = {"fix": 0, "upgrade": 1, "guide": 2, "page": 3}
opps = []
for o in OPPORTUNITIES:
    item = dict(o)
    item.setdefault("kind", "page")
    item.setdefault("steps", [])
    item.setdefault("acceptance", [])
    item.setdefault("fixScope", "")
    item["seoTitleLength"] = len(item.get("seoTitle") or "")
    item["metaDescriptionLength"] = len(item.get("metaDescription") or "")
    item["priorityOrder"] = {"P0": 0, "P1": 1, "P2": 2}[item["priority"]]
    item["kindOrder"] = KIND_ORDER.get(item["kind"], 9)
    opps.append(item)
opps.sort(key=lambda o: (o["priorityOrder"], o["kindOrder"], -o["impact"], o["effort"]))

autocomplete_signals = {k: v for k, v in autocomplete.items() if v}

weights = [
    {"key": "tech", "label": "Technical & on-page", "weight": 25, "detail": "Self-referencing canonicals, single H1, title/meta length, JSON-LD, LocalBusiness/HVACBusiness schema, Service schema, FAQPage on service pages, breadcrumbs, viewport/lang and sitemap. Sample-based for all six sites; Sully's full 57-page crawl is shown separately in Technical Audit."},
    {"key": "content", "label": "Content & service coverage", "weight": 20, "detail": "50% usefulness/depth (average words on six benchmark topics, capped at 900 words — longer is not automatically better) + 50% dedicated coverage of 10 commercial page types (combined pages get half credit)."},
    {"key": "local", "label": "Local relevance", "weight": 20, "detail": "60% city coverage of Sully's 39 target cities + 20% local depth (2 local pages per city = full marks, so 38 template pages per city does not earn extra credit) + 20% FAQPage schema on sampled local pages."},
    {"key": "trust", "label": "Trust visibility", "weight": 20, "detail": "How visible proof is across sampled pages: reviews (20%), owner/team credentials (20%), licensed/insured (15%), pricing transparency (15%), warranty/guarantee (15%), financing (5%), awards/community (10%). Credentials and awards are scored from about/home-page evidence. This measures on-page visibility, not actual trustworthiness."},
    {"key": "speed", "label": "Speed & UX", "weight": 15, "detail": "Throttled mobile lab tests (18 pages, 3 per site): LCP (40%), blocking time (35%) and page weight (25%)."},
]

audit = {
    "meta": {
        "client": "Sully's Heating & Air", "domain": "sullysheatingandair.com", "url": "https://sullysheatingandair.com/",
        "market": "Utah County & Salt Lake County, Utah", "auditDate": "December 18, 2026", "auditDateISO": "2026-12-18",
        "pagesSampled": len(crawl), "fullSitePages": len(tp), "pagesAnalysed": len(crawl) + len(tp), "speedTests": overview["speedTests"],
        "weights": weights,
        "labNote": "Mobile lab: Chromium mobile emulation (412×823), 4× CPU slowdown, 1.6 Mbps down / 750 Kbps up / 150ms RTT, 9-second observation window. Metrics are directional lab measurements, not field Core Web Vitals.",
        "pageSampleNote": "Competitors were reviewed on a representative set of home, service, local and blog pages; Sully's was also fully crawled (all 57 sitemap URLs) for the Technical Audit. Pages absent from the competitor sample are marked as gaps only where no dedicated page exists in the sitemap or site navigation.",
        "sitemapNote": "Sitemap URL counts are sitewide. One Hour and At Your Service Pros include other markets or adjacent trades (plumbing/electrical), so raw URL totals are context only and are not part of the score. Local coverage is market-adjusted to Sully's 39 target cities.",
        "autocompleteNote": "Demand signals are live Google Autocomplete suggestions captured December 18, 2026. They indicate query phrasing, not search volume. Real query demand comes from the Search Console CSV import.",
        "scopeNote": "This is a search-readiness benchmark built from on-page structure, trust visibility, local relevance and mobile lab speed. It does not include backlinks, search volume, Google Business Profile performance or live rankings. No Search Console, Google Business Profile, rank-tracking or call-tracking API is connected; Search Console exports can be imported as CSV in your browser.",
    },
    "siteOrder": SITE_ORDER, "competitors": COMPETITORS, "rankings": rankings, "sites": sites,
    "overview": overview, "benchmark": benchmark,
    "pageCompare": page_compare, "pageCompareOrder": [k for k, _ in PAGE_TOPICS],
    "clusterFootprint": cluster_footprint, "localCoverage": local_coverage,
    "opportunities": opps, "autocomplete": autocomplete_signals,
    "strategy": {**STRATEGY, "legend": "Data first · fix what's measurable · publish only where a real gap exists"},
    "roadmap": ROADMAP, "technical": technical,
    "methodology": {
        "weights": weights,
        "howScoresWork": "Each pillar is scored 0–100 against absolute targets, then weighted. The score describes how ready a site is to compete on search and convert homeowners in Sully's market — it is not Google's algorithm, not a ranking forecast, and it deliberately stops rewarding extra words and extra near-duplicate city pages after a sensible point.",
        "whatWeMeasured": [
            "Full crawl of all 57 Sully sitemap pages: status, title, meta, H1, canonical, robots, JSON-LD, word count, inbound internal links, orphan pages, trust-signal presence and CTA links.",
            "102 additional pages sampled across all six sites for the benchmark, page comparison and trust visibility scores.",
            "Six XML sitemaps parsed; Any Hour's child sitemap files returned 403 and its total URL count is not scored.",
            "18 mobile lab speed tests (3 pages per site) under the same throttled mobile conditions.",
            "39 target cities checked against every sitemap for local page coverage.",
            "Google Autocomplete checked for 25+ HVAC seed queries (query phrasing only, not search volume).",
        ],
    },
}

out = os.path.join(HERE, "..", "src", "data", "audit.json")
os.makedirs(os.path.dirname(out), exist_ok=True)
json.dump(audit, open(out, "w"), indent=1, ensure_ascii=False)
print("wrote", os.path.normpath(out))
print("rankings:", [(s, sites[s]["score"]) for s in rankings])
print("overview:", {k: overview[k] for k in ("fieldMedian", "leaderScore", "gapToLeader", "clientScore", "clientRank", "competitorAvgWords", "speedMultiple", "weightMultiple")})
print("modeled:", scenario["total"], scenario)
print("opportunities:", len(opps), [(o["priority"], o["kind"], o["id"]) for o in opps])
print("roadmap:", sum(len(p["items"]) for p in ROADMAP["phases"]))
print("fixCount:", technical["summary"]["fixCount"], "fixPages:", technical["summary"]["fixPages"], "orphans:", technical["summary"]["orphans"], "trust:", technical["summary"]["trustPages"])
