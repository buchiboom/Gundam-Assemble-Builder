"""Bundle the offline app or check that the committed bundle is up to date."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "index.html"


def read(name):
    return (ROOT / "src" / name).read_text(encoding="utf-8-sig")


def bundle():
    cards, book = read("full.json"), read("book.json")
    ids = [card["id"] for card in json.loads(cards)]
    if len(ids) != len(set(ids)):
        raise ValueError("Duplicate card ID")
    scripts = [
        "vendor/pdf-lib.min", "pa", "core", "collection", "side",
        "reader", "events", "print",
    ]
    parts = {
        "fonts": read("vendor/embed.css"),
        "css": read("style.css") + read("extra.css") + read("phone.css"),
        "data": cards,
        "book": book,
        "js": "\n".join(read(name + ".js") for name in scripts),
        "lic": "".join(read("vendor/" + f) for f in
                       ["pdf-lib-LICENSE.md", "inter.txt", "barlowcondensed.txt"]),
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
