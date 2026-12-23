"""Import checked imagegen PNGs into the phone catalogue without replacing assets.

Usage: python scripts/import-phone-image-batch.py batch.json
The JSON file is an array of {brand, model, modelId, color, colorHex,
referenceSource, issue, views: {front, back, side, three-quarter}}.
"""

import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "public/phones/catalog/manifest.json"
VIEWS = ("front", "back", "side", "three-quarter")


def slug(value):
    import re
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def main():
    batch = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    existing = {(x["brand"], x["model"], x["color"]): x for x in data["combinations"]}
    for item in batch:
        universal = item.get("universal", False)
        key = (item["brand"], item["model"], item.get("color", "universal"))
        if not universal and key in existing and existing[key]["generationStatus"].startswith("ai-"):
            raise ValueError(f"Completed combination already exists: {key}")
        existing_model = next((x for x in data.get("modelReferences", []) if x["brand"] == item["brand"] and x["modelId"] == item["modelId"]), None)
        if universal and existing_model and existing_model["generationStatus"].startswith("ai-"):
            raise ValueError(f"Completed model already exists: {key}")
        if set(item["views"]) != set(VIEWS):
            raise ValueError(f"Expected four views for {key}")
        paths = {}
        for view in VIEWS:
            source = Path(item["views"][view])
            with Image.open(source) as image:
                image.load()
                if image.width < 600 or image.height < 600:
                    raise ValueError(f"Small image: {source}")
            rel = Path("phones/catalog") / slug(item["brand"]) / item["modelId"] / ("universal" if universal else slug(item["color"])) / f"{view}.webp"
            dest = ROOT / "public" / rel
            if dest.exists():
                raise FileExistsError(dest)
            dest.parent.mkdir(parents=True, exist_ok=True)
            with Image.open(source) as image:
                image.convert("RGB").save(dest, "WEBP", quality=88, method=6)
            with Image.open(dest) as check:
                check.load()
                if check.format != "WEBP":
                    raise ValueError(f"WebP verification failed: {dest}")
            paths[view] = "/" + rel.as_posix()
        fields = ("modelId", "brand", "model", "referenceSource", "issue") if universal else ("modelId", "brand", "model", "color", "colorHex", "referenceSource", "issue")
        row = {k: item[k] for k in fields}
        row["generatedPaths"] = paths
        row["generationStatus"] = "ai-illustrative-unverified"
        if universal:
            row["representativeColor"] = item.get("representativeColor")
            if existing_model:
                data["modelReferences"][data["modelReferences"].index(existing_model)] = row
            else:
                data.setdefault("modelReferences", []).append(row)
        elif key in existing:
            data["combinations"][data["combinations"].index(existing[key])] = row
        else:
            data["combinations"].append(row)
        data["expectedCombinationCount"] = len(data["combinations"])
        data["expectedImageCount"] = len(data["combinations"]) * 4
        data["generatedAt"] = datetime.now(timezone.utc).isoformat()
        MANIFEST.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Imported {item['brand']} {item['model']} / {item.get('color', 'universal')}: 4 views")


if __name__ == "__main__":
    main()
