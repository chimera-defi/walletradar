#!/usr/bin/env python3
"""Validate Merchant Center feed and pricing inputs."""
from __future__ import annotations

import json
import re
import sys
import xml.etree.ElementTree as ET
from datetime import date
from pathlib import Path
from urllib.parse import unquote, urlsplit

from generate_merchant_feed import slugify

BASE_DIR = Path(__file__).resolve().parents[1]
PRICING_FILE = BASE_DIR / "data" / "merchant_pricing.json"
HARDWARE_TABLE = BASE_DIR / "data" / "tables" / "HARDWARE_WALLETS.md"
FEED_FILE = BASE_DIR / "frontend" / "public" / "merchant-center.xml"
PUBLIC_DIR = BASE_DIR / "frontend" / "public"
SITE_HOST = "walletradar.org"

DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
# Merchant Center accepts any ISO currency. The Bitkey feed price is the EUR one; bitkey.world
# shows 230 EUR to EU visitors and 250 USD to US visitors (2026-12-30).
PRICE_RE = re.compile(r"^\d+(?:\.\d+)? (?:USD|EUR)\Z")
AVAILABILITY_VALUES = ("in stock", "out of stock", "preorder", "backorder")


def parse_hardware_wallet_names() -> set[str]:
    content = HARDWARE_TABLE.read_text(encoding="utf-8").splitlines()
    names: set[str] = set()
    header: list[str] | None = None
    for line in content:
        if not line.strip().startswith("|"):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if header is None:
            header = cells
            continue
        if not all(re.match(r"^:?-+:?$", c) for c in cells):
            if "Wallet" not in header or len(cells) != len(header):
                continue
            wallet_cell = cells[header.index("Wallet")]
            name = re.sub(r"\[?\*\*([^*\]]+)\*\*\]?\(?[^)]*\)?", r"\1", wallet_cell).strip()
            name = name.replace("~~", "").strip()
            if name:
                names.add(name)
    return names


def valid_iso_date(value: str) -> bool:
    if not isinstance(value, str) or not DATE_RE.match(value):
        return False
    try:
        date.fromisoformat(value)
    except ValueError:
        return False
    return True


def validate_pricing(pricing: dict[str, dict[str, str]] | object, names: set[str]) -> list[str]:
    if not isinstance(pricing, dict):
        return ["pricing: top-level JSON value must be an object"]
    errors: list[str] = []
    for name, entry in pricing.items():
        if not isinstance(entry, dict):
            errors.append(f"pricing: {name} entry must be an object")
            continue
        price = entry.get("price", "")
        source = entry.get("source", "")
        checked = entry.get("last_checked", "")
        if not isinstance(price, str) or not PRICE_RE.match(price):
            errors.append(f"pricing: {name} price not USD/EUR: {price}")
        if not isinstance(source, str) or not source:
            errors.append(f"pricing: {name} missing source")
        if not valid_iso_date(checked):
            errors.append(f"pricing: {name} invalid last_checked: {checked}")
        if name not in names:
            errors.append(f"pricing: {name} not found in hardware table")
    return errors


def has_unsafe_url_chars(url: str) -> bool:
    return any(ch.isspace() or ord(ch) < 0x20 or 0x7F <= ord(ch) <= 0x9F for ch in url)


def link_problem(url: str) -> str | None:
    """Return why a link is invalid for Merchant Center, or None when it is an https URL on the site."""
    if not isinstance(url, str) or not url:
        return "is missing"
    if has_unsafe_url_chars(url):
        return "contains whitespace or control characters"
    try:
        parts = urlsplit(url)
    except ValueError:
        return "is not a valid URL"
    if parts.scheme != "https" or parts.netloc != SITE_HOST:
        return f"not on https://{SITE_HOST}/"
    return None


def image_error(url: str, public_dir: Path = PUBLIC_DIR) -> str | None:
    """Return why an image_link is invalid, or None if it maps to a file inside public_dir."""
    if not isinstance(url, str):
        return "is not a URL string"
    if has_unsafe_url_chars(url):
        return "contains whitespace or control characters"
    try:
        parts = urlsplit(url)
    except ValueError:
        return "is not a valid URL"
    if parts.scheme != "https" or parts.netloc != SITE_HOST:
        return f"not on https://{SITE_HOST}/"
    root = public_dir.resolve()
    try:
        target = (root / unquote(parts.path).lstrip("/")).resolve()
    except (OSError, ValueError, RuntimeError):
        return "has an invalid path in frontend/public"
    if not target.is_relative_to(root) or not target.is_file():
        return "has no file in frontend/public"
    return None


def validate_feed(pricing: dict[str, dict[str, str]] | object) -> list[str]:
    errors: list[str] = []
    pricing_map = pricing if isinstance(pricing, dict) else {}
    try:
        tree = ET.parse(FEED_FILE)
    except ET.ParseError as exc:
        return [f"feed: malformed XML -- {exc}"]
    except OSError as exc:
        return [f"feed: cannot read feed file -- {exc}"]
    root = tree.getroot()
    if root.tag != "rss":
        return [f"feed: root element must be rss, got {root.tag}"]
    channel = root.find("channel")
    if channel is None:
        return ["feed: missing channel element"]
    items = channel.findall("item")
    if not items:
        return ["feed: no items"]
    ns = {"g": "http://base.google.com/ns/1.0"}
    titles: list[str] = []
    for item in items:
        price = item.findtext("g:price", default="", namespaces=ns)
        product_type = item.findtext("g:product_type", default="", namespaces=ns)
        title = item.findtext("g:title", default="", namespaces=ns)
        titles.append(title)
        availability = item.findtext("g:availability", default="", namespaces=ns)
        link = item.findtext("g:link", default="", namespaces=ns)
        if not PRICE_RE.match(price):
            errors.append(f"feed: {title} price not USD/EUR: {price}")
        if product_type != "Hardware Wallet":
            errors.append(f"feed: {title} unexpected product_type: {product_type}")
        if availability not in AVAILABILITY_VALUES:
            errors.append(f"feed: {title} unexpected availability: {availability!r}")
        link_error = link_problem(link)
        if link_error:
            errors.append(f"feed: {title} link {link_error}: {link}")
        if title not in pricing_map:
            errors.append(f"feed: {title} missing pricing entry")
        image = item.findtext("g:image_link", default="", namespaces=ns)
        problem = image_error(image)
        if problem:
            errors.append(f"feed: {title} image_link {problem}: {image}")
    for title in sorted(set(pricing_map) - set(titles)):
        errors.append(f"feed: {title} has pricing but no item")
    return errors


def main() -> None:
    if len(sys.argv) > 1:
        print("Usage: validate_merchant_feed.py", file=sys.stderr)
        sys.exit(2)
    if not PRICING_FILE.exists():
        print("Missing merchant_pricing.json", file=sys.stderr)
        sys.exit(1)
    try:
        pricing = json.loads(PRICING_FILE.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError) as exc:
        print(f"Invalid JSON in {PRICING_FILE}: {exc}", file=sys.stderr)
        sys.exit(1)
    if not isinstance(pricing, dict):
        print(f"Invalid merchant_pricing.json: expected a JSON object", file=sys.stderr)
        sys.exit(1)
    try:
        names = parse_hardware_wallet_names()
    except OSError as exc:
        print(f"Cannot read hardware table: {exc}", file=sys.stderr)
        sys.exit(1)
    errors = []
    errors.extend(validate_pricing(pricing, names))
    if isinstance(pricing, dict):
        if FEED_FILE.exists():
            errors.extend(validate_feed(pricing))
        else:
            errors.append("feed: merchant-center.xml not found")

    if errors:
        print("Merchant feed validation failed:")
        for error in errors:
            flat = error.replace("\r", "").replace("\n", "\\n")
            flat = re.sub(r"\x1b(?:\[[0-9;:?]*[ -/]*[@-~]|\][^\x07\x1b]*(?:\x07|\x1b\\)|.)", "", flat)
            flat = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", "", flat)
            print(f"- {flat}")
        sys.exit(1)
    print("Merchant feed validation passed")


if __name__ == "__main__":
    main()
