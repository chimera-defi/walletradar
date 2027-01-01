#!/usr/bin/env python3
"""Generate a Google Merchant Center feed from wallet tables.

Notes:
- Pricing is sourced from `data/merchant_pricing.json`; an optional `availability` field
  (in stock | out of stock | preorder | backorder) defaults to in stock.
- Items without verified pricing are skipped to avoid placeholder values.
"""
from __future__ import annotations

import argparse
import json
import html
import os
import re
import sys
import tempfile
from pathlib import Path
from typing import List, Dict, Any

BASE_URL = os.environ.get("WALLET_BASE_URL", "https://walletradar.org")
BASE_DIR = Path(__file__).resolve().parents[1]

TABLE_FILES = {
    "hardware": BASE_DIR / "data" / "tables" / "HARDWARE_WALLETS.md",
}
PRICING_FILE = BASE_DIR / "data" / "merchant_pricing.json"
# Keep in sync with validate_merchant_feed.py: Merchant Center accepts the currencies we verify.
SUPPORTED_CURRENCIES = ("USD", "EUR")
PRICE_RE = re.compile(r"^\d+(?:\.\d+)? (" + "|".join(SUPPORTED_CURRENCIES) + r")\Z")


def slugify(value: str) -> str:
    value = re.sub(r"\*\*|__", "", value)
    value = re.sub(r"\[[^\]]+\]\([^\)]+\)", lambda m: re.sub(r"\[(.*?)\]\(.*\)", r"\1", m.group(0)), value)
    value = re.sub(r"<[^>]+>", "", value)
    value = re.sub(r"[^a-zA-Z0-9]+", "-", value).strip("-")
    return value.lower()


def clean_cell(value: str) -> str:
    value = re.sub(r"\*\*", "", value)
    value = re.sub(r"\[[^\]]+\]\([^\)]+\)", lambda m: re.sub(r"\[(.*?)\]\(.*\)", r"\1", m.group(0)), value)
    value = re.sub(r"<[^>]+>", "", value)
    value = re.sub(r"\s+", " ", value).strip()
    return value


def parse_table(lines: List[str]) -> List[Dict[str, str]]:
    header_idx = None
    for i, line in enumerate(lines):
        if line.strip().startswith("|") and "|" in line:
            header_idx = i
            break
    if header_idx is None:
        return []

    if header_idx + 1 >= len(lines) or not re.match(r"^\s*\|[\s:|-]+\|\s*$", lines[header_idx + 1]):
        raise ValueError("malformed table: missing separator row")
    header = [h.strip() for h in lines[header_idx].strip().strip("|").split("|")]
    separator = [c.strip() for c in lines[header_idx + 1].strip().strip("|").split("|")]
    if len(separator) != len(header) or not all(re.match(r"^:?-+:?$", c) for c in separator):
        raise ValueError("malformed table: invalid separator row")
    rows = []
    for line in lines[header_idx + 2 :]:
        if not line.strip().startswith("|"):
            break
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if len(cells) != len(header):
            continue
        rows.append({header[i]: clean_cell(cells[i]) for i in range(len(header))})
    return rows


def load_pricing(path: Path = PRICING_FILE) -> Dict[str, Dict[str, Any]]:
    # A missing pricing file is an error: an empty feed would silently delist every wallet.
    if not path.is_file():
        raise FileNotFoundError(f"Pricing file not found: {path}")
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError("pricing file must contain a JSON object")
    return data


AVAILABILITY_VALUES = {"in stock", "out of stock", "preorder", "backorder"}


def normalize_availability(value: Any) -> str:
    """Return a Merchant Center availability value; default to 'in stock'."""
    if not value:
        return "in stock"
    value = str(value).strip().lower().replace("_", " ")
    if value not in AVAILABILITY_VALUES:
        raise ValueError(f"Unsupported availability: {value!r}")
    return value


def build_item(row: Dict[str, str], pricing: Dict[str, Dict[str, Any]]) -> Dict[str, str] | None:
    raw_name = row.get("Wallet") or "Unknown"
    if "~~" in raw_name:
        return None
    name = raw_name.replace("~~", "").strip()
    price_entry = pricing.get(name)
    if not isinstance(price_entry, dict):
        return None
    price_value = price_entry.get("price", "")
    if not isinstance(price_value, str) or not PRICE_RE.match(price_value):
        return None
    slug = slugify(name)
    # Page ids spell "+" as "plus" (card-lifecycle.js); g:id keeps the old slug.
    url = f"{BASE_URL}/wallets/hardware/{slugify(name.replace('+', '-plus'))}/"
    product_type = "Hardware Wallet"

    brand = name.split(" ")[0]
    return {
        "id": f"hardware-{slug}",
        "title": name,
        "description": f"{name} - {product_type} listed on Wallet Radar.",
        "link": url,
        "image_link": f"{BASE_URL}/og-hardware-wallets-table.png",
        "availability": normalize_availability(price_entry.get("availability")),
        "condition": "new",
        "price": price_value,
        "brand": brand,
        "google_product_category": "Electronics",
        "product_type": product_type,
    }


def write_feed(items: List[Dict[str, str]], output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    # A unique O_EXCL temp file (not a pid-predictable name) so a planted symlink cannot redirect the write.
    fd, tmp_name = tempfile.mkstemp(prefix=f".{output_path.name}.", suffix=".tmp", dir=output_path.parent)
    tmp_path = Path(tmp_name)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n")
            f.write("<rss version=\"2.0\" xmlns:g=\"http://base.google.com/ns/1.0\">\n")
            f.write("  <channel>\n")
            f.write("    <title>Wallet Radar Merchant Feed</title>\n")
            f.write(f"    <link>{html.escape(BASE_URL)}</link>\n")
            f.write("    <description>Wallet Radar product feed for hardware wallets.</description>\n")
            for item in items:
                f.write("    <item>\n")
                for key, value in item.items():
                    f.write(f"      <g:{key}>{html.escape(value)}</g:{key}>\n")
                f.write("    </item>\n")
            f.write("  </channel>\n")
            f.write("</rss>\n")
        os.chmod(tmp_path, 0o644)
        os.replace(tmp_path, output_path)
    finally:
        if tmp_path.exists():
            tmp_path.unlink()


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", default=str(BASE_DIR / "frontend" / "public" / "merchant-center.xml"))
    parser.add_argument("--pricing", default=str(PRICING_FILE))
    args = parser.parse_args()

    items: List[Dict[str, str]] = []
    try:
        pricing = load_pricing(Path(args.pricing))
        for _, path in TABLE_FILES.items():
            content = path.read_text(encoding="utf-8").splitlines()
            rows = parse_table(content)
            if not rows:
                raise ValueError(f"No hardware wallet rows found in {path}")
            for row in rows:
                if not row.get("Wallet"):
                    continue
                item = build_item(row, pricing)
                if item:
                    items.append(item)

        output_path = Path(args.output)
        write_feed(items, output_path)
    except (OSError, ValueError, json.JSONDecodeError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        raise SystemExit(2)



if __name__ == "__main__":
    main()
