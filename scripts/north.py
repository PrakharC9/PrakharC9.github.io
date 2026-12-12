"""Build the observatory's small northern catalogue from a local HYG v4.1 CSV."""

import csv
import json
from pathlib import Path
import sys

CREDIT = """/*! Northern subset of HYG v4.1 by David Nash (Astronomy Nexus).
 * https://github.com/astronexus/HYG-Database/tree/main/hyg/CURRENT
 * Filtered, rounded and sorted by scripts/north.py. Data under CC BY-SA 4.0
 * https://creativecommons.org/licenses/by-sa/4.0/
 */
// J2000 right ascension and declination in degrees, visual magnitude,
// and a few bright star names for the text alternative. Paint faint stars first.
"""


def main(source):
    stars = []
    with source.open(encoding="utf-8", newline="") as handle:
        for row in csv.DictReader(handle):
            if row["id"] == "0":  # The Sun
                continue
            dec, mag = float(row["dec"]), float(row["mag"])
            if dec < 0 or mag > 5.6:
                continue
            star = [round(float(row["ra"]) * 15, 2), round(dec, 2), round(mag, 1)]
            if mag <= 2.2 and row["proper"]:
                star.append(row["proper"])
            stars.append(star)
    stars.sort(key=lambda star: -star[2])
    target = Path(__file__).resolve().parents[1] / "src/demo/north.js"
    with target.open("w", encoding="utf-8", newline="\n") as output:
        output.write(CREDIT + "export const stars = [\n")
        for star in stars:
            output.write("  " + json.dumps(star, separators=(",", ":")) + ",\n")
        output.write("];\n")
    print(f"Wrote {len(stars)} stars to {target.name}")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
