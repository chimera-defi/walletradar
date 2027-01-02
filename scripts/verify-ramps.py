#!/usr/bin/env python3
"""
Verify RAMPS provider URLs from data/tables/RAMPS.md.
Outputs JSON + text summary under artifacts/.
"""

from __future__ import annotations

import csv
import http.client
import io
import ipaddress
import json
import re
import socket
import sys
import time
from datetime import date, datetime
from urllib.parse import urlparse, urlsplit, urlunsplit
from dataclasses import dataclass, asdict
from pathlib import Path
from urllib.request import (
    DataHandler,
    FTPHandler,
    FileHandler,
    HTTPHandler,
    HTTPRedirectHandler,
    HTTPSHandler,
    ProxyHandler,
    Request,
    build_opener,
)
from urllib.error import URLError, HTTPError

ROOT = Path(__file__).resolve().parents[1]
RAMPS_MD = ROOT / "data" / "tables" / "RAMPS.md"
ARTIFACTS = ROOT / "artifacts"


@dataclass
class CheckResult:
    name: str
    url: str
    direct_ok: bool
    direct_error: str | None
    direct_len: int
    proxy_ok: bool
    proxy_error: str | None
    proxy_len: int
    notes: list[str]
    mica_status: str = "not_checked"
    mica_detail: dict | None = None


ESMA_CASP_URL = "https://www.esma.europa.eu/sites/default/files/2024-12/CASPS.csv"
MAX_RESPONSE_BYTES = 10 * 1024 * 1024
MAX_CASP_BYTES = 32 * 1024 * 1024
LOCAL_HOST_SUFFIXES = (".local", ".lan", ".home", ".internal", ".intranet", ".corp")
BLOCKED_V4_NETS = (
    ipaddress.ip_network("192.88.99.0/24"),   # deprecated 6to4 relay anycast
    ipaddress.ip_network("192.0.0.0/24"),      # IETF protocol assignments
    ipaddress.ip_network("192.31.196.0/24"),  # AS112-v4
    ipaddress.ip_network("192.52.193.0/24"),  # AMT
    ipaddress.ip_network("192.175.48.0/24"),   # direct delegation AS112
)
BLOCKED_V6_NETS = (
    ipaddress.ip_network("::/96"),            # IPv4-compatible (deprecated)
    ipaddress.ip_network("64:ff9b::/96"),     # well-known NAT64
    ipaddress.ip_network("64:ff9b:1::/48"),   # local-use NAT64
    ipaddress.ip_network("100::/64"),         # discard-only
    ipaddress.ip_network("100:0:0:1::/64"),   # dummy IPv6 prefix
    ipaddress.ip_network("2001::/23"),        # IETF protocol assignments + anycasts
    ipaddress.ip_network("2001:2::/48"),      # benchmarking
    ipaddress.ip_network("2001:3::/32"),      # AMT
    ipaddress.ip_network("2001:4:112::/48"),  # AS112-v6
    ipaddress.ip_network("2001:10::/28"),     # ORCHIDv1
    ipaddress.ip_network("2001:20::/28"),     # ORCHIDv2
    ipaddress.ip_network("2001:30::/28"),     # drone Remote ID entity tags
    ipaddress.ip_network("2001:db8::/32"),    # documentation
    ipaddress.ip_network("2002::/16"),        # 6to4
    ipaddress.ip_network("2620:4f:8000::/48"),# direct delegation AS112
    ipaddress.ip_network("3ffe::/16"),        # 6bone (deprecated)
    ipaddress.ip_network("3fff::/20"),        # documentation
    ipaddress.ip_network("5f00::/16"),        # SRv6 SIDs
    ipaddress.ip_network("fc00::/7"),         # unique local
    ipaddress.ip_network("fe80::/10"),        # link-local
    ipaddress.ip_network("fec0::/10"),        # site-local (deprecated)
    ipaddress.ip_network("ff00::/8"),         # multicast
    ipaddress.ip_network("::ffff:0:0/96"),    # IPv4-mapped
)


def is_public_ip(address: str) -> bool:
    try:
        ip = ipaddress.ip_address(address)
    except ValueError:
        return False
    nets = BLOCKED_V4_NETS if ip.version == 4 else BLOCKED_V6_NETS
    if any(ip in net for net in nets):
        return False
    return ip.is_global and not ip.is_multicast


def is_ip_literal(host: str) -> bool:
    try:
        ipaddress.ip_address(host)
        return True
    except ValueError:
        return False


def redact_url(url: str) -> str:
    """Drop userinfo so credentials in a table URL never reach fetch, the proxy or the artifact.

    Returns an empty string for malformed URLs so callers skip them instead of crashing
    or persisting a credential that could not be parsed out.
    """
    try:
        parts = urlsplit(url)
        if not parts.username and not parts.password:
            return url
        host = parts.hostname or ""
        port = parts.port
    except ValueError:
        return ""
    if ":" in host:
        host = f"[{host}]"
    netloc = host
    if port is not None:
        netloc = f"{netloc}:{port}"
    return urlunsplit((parts.scheme, netloc, parts.path, parts.query, parts.fragment))


def resolves_public_only(host: str) -> bool | None:
    """True when every resolved address is public, False when any is not, None when unresolvable."""
    try:
        infos = socket.getaddrinfo(host, 0, 0, socket.SOCK_STREAM)
    except (OSError, UnicodeError):
        return None
    addrs = [info[4][0].split("%", 1)[0] for info in infos]
    if not addrs:
        return None
    return all(is_public_ip(addr) for addr in addrs)


def is_local_hostname(host: str) -> bool:
    host = host.lower().rstrip(".")
    return (
        not host
        or host == "localhost"
        or host.endswith(".localhost")
        or any(host.endswith(suffix) for suffix in LOCAL_HOST_SUFFIXES)
        or (not is_ip_literal(host) and "." not in host)
    )


def create_public_connection(address, timeout=socket._GLOBAL_DEFAULT_TIMEOUT, source_address=None):
    host, port = address
    host = host.strip("[]")
    if is_local_hostname(host):
        raise OSError(f"blocked local network host: {host}")
    try:
        infos = socket.getaddrinfo(host, port, 0, socket.SOCK_STREAM)
    except OSError:
        raise
    blocked = []
    usable = []
    for info in infos:
        address_ip = info[4][0].split("%", 1)[0]
        if is_public_ip(address_ip):
            usable.append(info)
        else:
            blocked.append(info[4][0])
    if blocked or not usable:
        detail = f": {blocked[0]}" if blocked else ""
        raise OSError(f"blocked non-public network address for {host}{detail}")

    err = None
    for family, socktype, proto, _canonname, sockaddr in usable:
        sock = None
        try:
            sock = socket.socket(family, socktype, proto)
            if timeout is not socket._GLOBAL_DEFAULT_TIMEOUT:
                sock.settimeout(timeout)
            if source_address:
                sock.bind(source_address)
            sock.connect(sockaddr)
            return sock
        except OSError as exc:
            err = exc
            if sock is not None:
                sock.close()
    if err is not None:
        raise err
    raise OSError(f"no public address found for {host}")


class SafeHTTPConnection(http.client.HTTPConnection):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._create_connection = create_public_connection


class SafeHTTPSConnection(http.client.HTTPSConnection):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._create_connection = create_public_connection


class SafeHTTPHandler(HTTPHandler):
    def http_open(self, req):
        return self.do_open(SafeHTTPConnection, req)


class SafeHTTPSHandler(HTTPSHandler):
    def https_open(self, req):
        return self.do_open(SafeHTTPSConnection, req, context=self._context)


class HttpOnlyRedirectHandler(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if urlparse(newurl).scheme not in ("http", "https"):
            raise URLError(f"refusing redirect to non-http scheme: {urlparse(newurl).scheme or '<none>'}")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


class NoFTPHandler(FTPHandler):
    def ftp_open(self, req):
        raise URLError("ftp URLs are not allowed")


class NoFileHandler(FileHandler):
    def file_open(self, req):
        raise URLError("file URLs are not allowed")


class NoDataHandler(DataHandler):
    def data_open(self, req):
        raise URLError("data URLs are not allowed")


SAFE_OPENER = build_opener(
    SafeHTTPHandler(),
    SafeHTTPSHandler(),
    HttpOnlyRedirectHandler(),
    NoFTPHandler(),
    NoFileHandler(),
    NoDataHandler(),
    ProxyHandler({}),
)


def read_limited(resp, limit: int) -> bytes:
    """Read at most limit bytes, failing rather than buffering an unbounded response."""
    content = resp.read(limit + 1)
    if len(content) > limit:
        raise ValueError(f"response exceeds {limit} bytes")
    return content


def normalise_host(url: str) -> str:
    """Lowercase host without www., port, path or trailing slash."""
    url = (url or "").strip()
    if not url:
        return ""
    # The register has typos such as "https.//coinbase.com"; repair the scheme separator.
    url = re.sub(r"^(https?)[.:;]/{1,2}", r"\1://", url, flags=re.I)
    if "://" not in url:
        url = "https://" + url
    try:
        host = (urlparse(url).hostname or "").lower().rstrip(".")
    except ValueError:
        return ""
    if any(ch.isspace() for ch in host):
        return ""
    return host[4:] if host.startswith("www.") else host


def decode_casp_csv(raw: bytes) -> str:
    """ESMA CSV has a UTF-8 BOM; fall back to latin-1 if not valid UTF-8."""
    if raw.startswith(b"\xef\xbb\xbf"):
        raw = raw[3:]
    try:
        return raw.decode("utf-8")
    except UnicodeDecodeError:
        return raw.decode("latin-1")


def _parse_date(value: str) -> date | None:
    for fmt in ("%d/%m/%Y", "%Y-%m-%d"):
        try:
            return datetime.strptime(value.strip(), fmt).date()
        except ValueError:
            continue
    return None


def parse_casp_csv(text: str) -> dict[str, list[dict]]:
    """Index CASP register rows by normalised website host."""
    index: dict[str, list[dict]] = {}
    for row in csv.DictReader(io.StringIO(text)):
        sites = f'{row.get("ae_website") or ""} {row.get("ae_website_platform") or ""}'
        for token in re.split(r"[\s,;|]+", sites):
            host = normalise_host(token)
            if host and "." in host:
                index.setdefault(host, []).append(row)
    return index


def mica_lookup(url: str, index: dict[str, list[dict]], today: date | None = None) -> tuple[str, dict | None]:
    """Return (status, detail) for a RAMPS URL against the CASP index.

    Status: authorised | authorisation_ended | no_host_match.
    no_host_match means no register website/platform host matched; it does NOT
    prove the provider is unregistered (it may use another domain or entity).
    Matches are entity-level: the product scope (e.g. a US-only product of an EU
    group) is not checked.
    Matches exact host, or a CASP host that is a parent domain of the ramp host.
    """
    today = today or date.today()
    host = normalise_host(url)
    rows: list[dict] = []
    match = "host"
    if host in index:
        rows = index[host]
    else:
        matches = [chost for chost in index if host.endswith("." + chost)]
        if matches:
            rows = index[max(matches, key=len)]
            match = "parent_domain"
    if not rows:
        return "no_host_match", None
    active = False
    for r in rows:
        end = _parse_date(r.get("ac_authorisationEndDate") or "")
        if end is None or end >= today:
            active = True
    first = rows[0]
    detail = {
        "match": match,
        "entity": first.get("ae_lei_name", ""),
        "commercial_name": first.get("ae_commercial_name", ""),
        "home_member_state": first.get("ae_homeMemberState", ""),
        "authorisation_date": first.get("ac_authorisationNotificationDate", ""),
        "services": sorted({(r.get("ac_serviceCode") or "").strip() for r in rows if r.get("ac_serviceCode")}),
        "last_update": first.get("ac_lastupdate", ""),
        "note": "entity-level host match; product/region scope not checked",
    }
    return ("authorised" if active else "authorisation_ended"), detail


def load_casp_index(url: str = ESMA_CASP_URL, timeout: int = 30) -> dict[str, list[dict]] | None:
    """Download the ESMA CASP register. Returns None (with a warning) on failure."""
    try:
        req = Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with SAFE_OPENER.open(req, timeout=timeout) as resp:
            raw = read_limited(resp, MAX_CASP_BYTES)
        index = parse_casp_csv(decode_casp_csv(raw))
        if not index:
            raise ValueError("no rows with websites parsed")
        return index
    except Exception as exc:  # degrade gracefully: keep URL checks
        print(f"WARNING: MiCA CASP check skipped ({exc})", file=sys.stderr)
        return None


def parse_ramps_table(md_text: str) -> list[tuple[str, str]]:
    rows = []
    header: list[str] | None = None
    for line in md_text.splitlines():
        if line.startswith("| Provider |"):
            header = [p.strip() for p in line.strip("|").split("|")]
            continue
        if header is not None:
            if not line.startswith("|"):
                break
            if line.startswith("|---"):
                continue
            parts = [p.strip() for p in line.strip("|").split("|")]
            if len(parts) != len(header) or "Provider" not in header:
                continue
            provider_cell = parts[header.index("Provider")]
            match = re.search(r"\*\*(.+?)\*\*", provider_cell)
            name = match.group(1).strip() if match else provider_cell
            url_match = re.search(r"\((https?://[^)]+)\)", provider_cell)
            if not url_match:
                continue
            url = redact_url(url_match.group(1))
            if not url:
                continue
            rows.append((name, url))
    return rows


def build_proxy_url(url: str) -> str:
    """Build the r.jina.ai fallback URL, dropping only the outer scheme."""
    target = re.sub(r"^https?://", "", url, count=1, flags=re.I)
    return f"https://r.jina.ai/http://{target}"


def fetch_url(url: str, timeout: int = 15) -> tuple[bool, int, str | None, str]:
    headers = {"User-Agent": "Mozilla/5.0"}
    try:
        req = Request(url, headers=headers)
        with SAFE_OPENER.open(req, timeout=timeout) as resp:
            content = read_limited(resp, MAX_RESPONSE_BYTES)
        text = content.decode("utf-8", "ignore")
        return True, len(text), None, text
    except (HTTPError, URLError, TimeoutError, Exception) as exc:
        return False, 0, str(exc), ""


def quick_head(url: str, timeout: int = 8) -> tuple[bool, str | None]:
    headers = {"User-Agent": "Mozilla/5.0"}
    try:
        req = Request(url, headers=headers, method="HEAD")
        with SAFE_OPENER.open(req, timeout=timeout):
            return True, None
    except (HTTPError, URLError, TimeoutError, Exception) as exc:
        return False, str(exc)


def detect_notes(text: str, *, allow_not_found: bool = True) -> list[str]:
    notes = []
    lower = text.lower()
    if "just a moment" in lower or "cf-chl" in lower:
        notes.append("cloudflare_challenge")
    if "access denied" in lower or "forbidden" in lower:
        notes.append("access_denied")
    if "enable javascript" in lower:
        notes.append("js_required")
    if allow_not_found and "page not found" in lower:
        notes.append("not_found")
    return notes


def main() -> int:
    ramps_text = RAMPS_MD.read_text()
    rows = parse_ramps_table(ramps_text)
    if not rows:
        print("No ramps found in RAMPS.md", file=sys.stderr)
        return 1

    casp_index = load_casp_index()
    results: list[CheckResult] = []
    for name, url in rows:
        direct_ok, direct_len, direct_err, direct_text = fetch_url(url)
        notes = detect_notes(direct_text, allow_not_found=True)
        if not direct_ok:
            head_ok, head_err = quick_head(url)
            if head_ok:
                direct_ok = True
                direct_err = None
                notes.append("head_ok_only")
            else:
                direct_err = head_err or direct_err
        inner = urlsplit(url)
        inner_host = inner.hostname or ""
        inner_unsafe = (
            inner.scheme not in ("http", "https")
            or is_local_hostname(inner_host)
            or (is_ip_literal(inner_host) and not is_public_ip(inner_host))
            or inner.username
            or inner.password
        )
        if inner_unsafe:
            proxy_ok, proxy_len, proxy_err, proxy_text = False, 0, "skipped: inner URL is not a public http(s) host", ""
            notes.append("proxy_skipped")
        else:
            resolved = resolves_public_only(inner_host) if inner_host else None
            if resolved is False:
                proxy_ok, proxy_len, proxy_err, proxy_text = False, 0, "skipped: inner host resolves to a non-public address", ""
                notes.append("proxy_skipped")
            else:
                proxy_url = build_proxy_url(url)
                proxy_ok, proxy_len, proxy_err, proxy_text = fetch_url(proxy_url)
        notes.extend(detect_notes(proxy_text, allow_not_found=False))
        results.append(
            CheckResult(
                name=name,
                url=url,
                direct_ok=direct_ok,
                direct_error=direct_err,
                direct_len=direct_len,
                proxy_ok=proxy_ok,
                proxy_error=proxy_err,
                proxy_len=proxy_len,
                notes=sorted(set(notes)),
                **(
                    dict(zip(("mica_status", "mica_detail"), mica_lookup(url, casp_index)))
                    if casp_index is not None
                    else {}
                ),
            )
        )
        time.sleep(1)

    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    out_json = ARTIFACTS / "ramps-url-checks.json"
    out_txt = ARTIFACTS / "ramps-url-checks.txt"

    out_json.write_text(json.dumps([asdict(r) for r in results], indent=2))
    out_json.chmod(0o600)

    lines = ["RAMPS URL Verification", "=" * 28, ""]
    for r in results:
        status = "OK" if r.direct_ok else "FAIL"
        proxy = "OK" if r.proxy_ok else "FAIL"
        notes = ", ".join(r.notes) if r.notes else "-"
        lines.append(f"- {r.name}: direct={status} proxy={proxy} notes={notes} mica={r.mica_status}")
    out_txt.write_text("\n".join(lines) + "\n")
    out_txt.chmod(0o600)

    print(out_json)
    print(out_txt)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
