"""Bundle the offline app or check that the committed bundle is up to date."""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "index.html"


def read(name):
    return (ROOT / "src" / name).read_text(encoding="utf-8-sig")


def bundle():
    cards, book = read("full.json"), read("book.json")
    records = json.loads(cards)
    ids = [card["id"] for card in records]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate card ID")
    thai = read("thai.json")
    data = json.loads(thai)
    pages, glossary, _ = json.loads(book)
    effects = {text for c in records for row in c["skills"]
               for text in row[3:5] if text and text != "-"}
    if effects != set(data["effects"]):
        raise ValueError("Thai effect translations do not match card data")
    names = {c["n"] for c in records} | {row[2] for c in records for row in c["skills"]}
    terms = {t for t, *_ in glossary} | {n for n in names if n and n != "-"}
    patterns = [(t, re.compile(r"\b" + re.escape(t) + r"\b")) for t in terms]
    for text, translation in data["effects"].items():
        for term, pattern in patterns:
            if pattern.search(text) and term not in translation:
                raise ValueError(f"Missing name or keyword {term} in Thai effect {text}")
        tokens = r"\[[^\]]+\]"
        if not translation or sorted(re.findall(tokens, text)) != sorted(re.findall(tokens, translation)):
            raise ValueError(f"Check bracketed terms in Thai translation of {text}")
    if {t for t, *_ in glossary} != set(data["glossary"]) or not all(data["glossary"].values()):
        raise ValueError("Thai glossary does not match rulebook")
    if len(data["pages"]) != len(pages) or any(len(p) < 2 for p in data["pages"]):
        raise ValueError("Check Thai rulebook pagination")
    scripts = [
        "core", "i18n", "collection", "side",
        "reader", "events", "native",
    ]
    parts = {
        "fonts": read("vendor/embed.css"),
        "css": read("style.css") + read("extra.css") + read("phone.css") + read("i18n.css"),
        "data": cards,
        "thai": thai,
        "book": book,
        "js": "\n".join(read(name + ".js") for name in scripts),
        "lic": "".join(read("vendor/" + f) for f in
                       ["inter.txt", "barlowcondensed.txt"]),
    }
    html = read("app.html")
    for key, value in parts.items():
        marker = "/*" + key + "*/"
        if html.count(marker) != 1:
            raise ValueError(f"Expected one {marker} placeholder")
        html = html.replace(marker, value)
    # Keep the standalone Windows download byte-identical across platforms.
    return html.replace("\n", "\r\n").encode("utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    output = bundle()
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_bytes() != output:
            raise SystemExit("Run python build.py to update index.html")
        print("index.html matches the source.")
    else:
        OUTPUT.write_bytes(output)
        print(f"Wrote {len(output):,} bytes to {OUTPUT.name}")
