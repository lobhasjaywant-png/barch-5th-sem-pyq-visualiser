import html as html_lib
import json
import os
import re

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
os.makedirs(DATA_DIR, exist_ok=True)

SUBJECTS = [
    ("hoa", "history-of-architecture", "AR 5.07", "History of Architecture 4", "history-of-architecture.html"),
    ("bc", "building-construction", "AR 5.02", "Building Construction", "building-construction.html"),
    ("tos", "theory-of-structures", "AR 5.03", "Theory of Structures 5", "theory-of-structures.html"),
    ("hvac", "hvac-mobility-fire", "AR 5.04", "HVAC, Mech. Mobility & Fire Safety", "hvac-mobility-fire.html"),
    ("esr", "energy-systems-renewables", "AR 5.05", "Energy Systems & Renewables", "energy-systems-renewables.html"),
    ("est", "estimating-costing", "AR 5.06", "Estimating & Costing", "estimating-costing.html"),
]


def strip_tags(s):
    return re.sub(r"\s+", " ", html_lib.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


intel = {"totalQuestions": 0, "subjects": {}, "searchIndex": []}
audit_failures = []

for slug, storage_slug, code, title, fname in SUBJECTS:
    fpath = os.path.join(BASE_DIR, fname)
    with open(fpath, encoding="utf-8") as f:
        html = f.read()

    chapter_matches = re.findall(
        r'<article\b[^>]*class="[^"]*chapter[^"]*"[^>]*id="([^"]+)"[^>]*>(.*?)</article>',
        html,
        re.S,
    )
    chapters = [cid for cid, _ in chapter_matches]
    for cid, cbody in chapter_matches:
        mh = re.search(r"<h[23][^>]*>(.*?)</h[23]>", cbody, re.S)
        ctitle = strip_tags(mh.group(1)) if mh else cid
        intel["searchIndex"].append(
            {
                "type": "chapter",
                "slug": slug,
                "code": code,
                "subject": title,
                "file": fname,
                "id": cid,
                "title": ctitle,
                "topic": "Study Guide",
                "session": "",
                "repeated": False,
                "keywords": [],
            }
        )

    # Extract formulas from Part I
    p1_end = html.find('id="pyqBank"')
    p1_html = html[:p1_end] if p1_end != -1 else html
    formulas = []
    for fm in re.finditer(r'<div class="formula-box"[^>]*>(.*?)</div>', p1_html, re.S):
        ctx = p1_html[max(0, fm.start() - 1200) : fm.start()]
        hs = re.findall(r"<h[234][^>]*>(.*?)</h[234]>", ctx, re.S)
        heading = strip_tags(hs[-1]) if hs else "Key Formula"
        formulas.append({"heading": heading, "body": html_lib.unescape(fm.group(1).strip())})

    cards = re.findall(r'<article\b[^>]*class="[^"]*q-card[^"]*"[^>]*>.*?</article>', html, re.S)
    topic_counts = {}
    sessions = set()
    repeat_count = 0
    dec2025_count = 0
    high_yield_qids = []

    for c in cards:
        mq = re.search(r'data-qid="([^"]+)"', c)
        qid = mq.group(1) if mq else "?"
        mtop = re.search(r'data-topic="([^"]*)"', c)
        topic = strip_tags(mtop.group(1)) if mtop else "General"
        msess = re.search(r'data-session="([^"]*)"', c)
        sess = strip_tags(msess.group(1)) if msess else ""
        for s_tok in re.findall(r"(?:Dec|May|Apr|Feb|Mar)\s*20\d\d", sess):
            sessions.add(s_tok)
        if "Dec 2025" in sess:
            dec2025_count += 1
        is_rep = 'data-repeated="true"' in c
        if is_rep:
            repeat_count += 1
        if is_rep or "Dec 2025" in sess:
            high_yield_qids.append(qid)

        topic_counts[topic] = topic_counts.get(topic, 0) + 1

        # 6-point completeness & verification audit
        mh2 = re.search(r'<div class="q-prompt"[^>]*>.*?<h2[^>]*>(.*?)</h2>', c, re.S)
        h2_txt = strip_tags(mh2.group(1)) if mh2 else ""
        if not mh2 or h2_txt == qid or len(h2_txt) < 5:
            audit_failures.append(f"{fname} {qid}: missing or bad .q-prompt h2 ('{h2_txt}')")
        if 'btn-recall' not in c or 'btn-revise' not in c:
            audit_failures.append(f"{fname} {qid}: missing .btn-recall or .btn-revise in .q-actions")
        mm = re.search(r'<div class="mental-model"[^>]*>(.*?)</div>', c, re.S)
        if not mm or len(strip_tags(mm.group(1))) < 20:
            audit_failures.append(f"{fname} {qid}: missing/short .mental-model")
        ma = re.search(r'<div class="(?:exam-answer|answer-body)[^"]*"[^>]*>(.*)', c, re.S)
        if not ma or len(strip_tags(ma.group(1))) < 100:
            audit_failures.append(f"{fname} {qid}: missing/short .exam-answer")
        if not re.search(r'<img\b[^>]+src="\./assets/img/', c) and "<svg" not in c:
            audit_failures.append(f"{fname} {qid}: missing visual")
        if "$$" in c:
            audit_failures.append(f"{fname} {qid}: contains raw $$ LaTeX")

        keywords = [strip_tags(k) for k in re.findall(r'<span class="key-chip"[^>]*>(.*?)</span>', c, re.S)]
        intel["searchIndex"].append(
            {
                "type": "pyq",
                "slug": slug,
                "code": code,
                "subject": title,
                "file": fname,
                "id": qid,
                "title": h2_txt,
                "topic": topic,
                "session": sess,
                "repeated": is_rep,
                "keywords": keywords,
            }
        )

    total_q = len(cards)
    intel["totalQuestions"] += total_q
    topic_breakdown = [
        {"topic": k, "count": v, "pct": round((v / total_q) * 100) if total_q else 0}
        for k, v in sorted(topic_counts.items(), key=lambda kv: (-kv[1], kv[0]))
    ]
    top3_topics = {t["topic"] for t in topic_breakdown[:3]}
    likelihood_map = {}
    for item in intel["searchIndex"]:
        if item["slug"] == slug and item["type"] == "pyq":
            sc = (2 if item["repeated"] else 0) + (1 if ("Dec 2025" in item["session"] or "Dec 2024" in item["session"]) else 0) + (1 if item["topic"] in top3_topics else 0)
            lvl = "high" if sc >= 3 else ("medium" if sc >= 1 else "low")
            item["likelihood"] = lvl
            likelihood_map[item["id"]] = lvl

    intel["subjects"][slug] = {
        "slug": slug,
        "storageSlug": storage_slug,
        "code": code,
        "title": title,
        "file": fname,
        "totalQuestions": total_q,
        "chapterCount": len(chapters),
        "repeatCount": repeat_count,
        "dec2025Count": dec2025_count,
        "sessions": sorted(sessions),
        "topicBreakdown": topic_breakdown,
        "topTopics": [t["topic"] for t in topic_breakdown[:3]],
        "highYieldQids": high_yield_qids,
        "likelihoodMap": likelihood_map,
        "formulas": formulas,
    }
    print(f"{code} ({fname}): {total_q} Qs | {len(chapters)} ch | {len(formulas)} formulas | {repeat_count} repeat | {dec2025_count} Dec2025")

out_path = os.path.join(DATA_DIR, "exam_intel.json")
with open(out_path, "w", encoding="utf-8") as f:
    json.dump(intel, f, indent=2, ensure_ascii=False)
print(f"\nWrote {out_path} | Total Questions: {intel['totalQuestions']} | searchIndex: {len(intel['searchIndex'])}")

if audit_failures:
    print(f"\nAUDIT WARNINGS ({len(audit_failures)}):")
    for w in audit_failures[:25]:
        print(" -", w)
    if len(audit_failures) > 25:
        print(f" ... +{len(audit_failures)-25} more")
else:
    print(f"\n{intel['totalQuestions']}/{intel['totalQuestions']} Q&A COMPLETENESS AUDIT: 100% PASSED!")
