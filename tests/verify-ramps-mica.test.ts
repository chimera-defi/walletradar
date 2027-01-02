/**
 * Offline test for the MiCA CASP helpers in scripts/verify-ramps.py.
 * Shells out to python3 with an inline fixture CSV (UTF-8 BOM). No network.
 */
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const script = path.resolve(__dirname, '../scripts/verify-ramps.py');

const PY = `
import importlib.util, json, sys
from datetime import date
spec = importlib.util.spec_from_file_location("vr", sys.argv[1])
vr = importlib.util.module_from_spec(spec); sys.modules["vr"] = vr; spec.loader.exec_module(vr)
hdr = "ae_homeMemberState,ae_lei_name,ae_commercial_name,ae_website,ac_authorisationNotificationDate,ac_authorisationEndDate,ac_serviceCode,ac_lastupdate\\n"
rows = (
  'AT,Bitpanda GmbH,Bitpanda,https://www.Bitpanda.com/,09/04/2025,,c. exchange,01/01/2026\\n'
  'LU,Coinbase Luxembourg,Coinbase,https.//coinbase.com,20/06/2025,,a. custody,01/01/2026\\n'
  'DE,Old GmbH,OldCo,https://old.example/,01/01/2025,02/02/2025,a. custody,01/01/2026\\n'
)
raw = b"\\xef\\xbb\\xbf" + (hdr + rows).encode("utf-8")
idx = vr.parse_casp_csv(vr.decode_casp_csv(raw))
latin_raw = b"\\xef\\xbb\\xbf" + "ae_website\\nhttps://bitpanda.com,Café GmbH\\n".encode("latin-1")
today = date(2026, 10, 10)
out = {
  "hosts": sorted(idx),
  "latin_bom": sorted(vr.parse_casp_csv(vr.decode_casp_csv(latin_raw))),
  "norm": vr.normalise_host("HTTPS://WWW.Bitpanda.com/path/"),
  "hit": vr.mica_lookup("https://bitpanda.com", idx, today)[0],
  "sub": vr.mica_lookup("https://pay.bitpanda.com/x", idx, today)[1]["match"],
  "ended": vr.mica_lookup("https://www.old.example", idx, today)[0],
  "typo": vr.mica_lookup("https://www.coinbase.com", idx, today)[0],
  "miss": vr.mica_lookup("https://nope.example", idx, today)[0],
  "malformed": [vr.normalise_host("https://[bad"), vr.normalise_host("http://user@[::1")],
  "parse_bad": sorted(vr.parse_casp_csv("ae_website\\nhttps://[bad\\nhttps://good.example/\\n")),
  "space": vr.normalise_host("http://exa mple.com"),
}
print(json.dumps(out))
`;

describe('verify-ramps MiCA CASP check', () => {
  const out = JSON.parse(execFileSync('python3', ['-I', '-c', PY, script], { encoding: 'utf8' }));
  it('normalises hosts, indexes the BOM CSV and reports authorised / ended / missing statuses', () => {
    expect(out.norm).toBe('bitpanda.com');
    expect(out.hosts).toEqual(['bitpanda.com', 'coinbase.com', 'old.example']);
    expect(out.latin_bom).toEqual(['bitpanda.com']);
    expect(out.hit).toBe('authorised');
    expect(out.sub).toBe('parent_domain');
    expect(out.ended).toBe('authorisation_ended');
    expect(out.typo).toBe('authorised');
    expect(out.miss).toBe('no_host_match');
    expect(out.malformed).toEqual(['', '']);
    expect(out.parse_bad).toEqual(['good.example']);
    expect(out.space).toBe('');
  });
});

const PY_NETS = `
import importlib.util, json, sys
spec = importlib.util.spec_from_file_location("vr", sys.argv[1])
vr = importlib.util.module_from_spec(spec); sys.modules["vr"] = vr; spec.loader.exec_module(vr)
blocked = ["2001:20::1", "2001:10::1", "64:ff9b:1::a00:1", "fec0::1", "fc00::1", "fe80::1", "2002::1", "192.0.0.9", "192.31.196.1", "2001:3::1", "3fff::1", "5f00::1"]
allowed = ["2606:4700::1", "1.1.1.1"]
print(json.dumps({h: vr.is_public_ip(h) for h in blocked + allowed}))
`;

describe('verify-ramps public network guard', () => {
  it('blocks special-purpose IPv6 ranges like the link audit does', () => {
    const out = JSON.parse(execFileSync('python3', ['-I', '-c', PY_NETS, script], { encoding: 'utf8' }));
    for (const host of ['2001:20::1', '2001:10::1', '64:ff9b:1::a00:1', 'fec0::1', 'fc00::1', 'fe80::1', '2002::1', '192.0.0.9', '192.31.196.1', '2001:3::1', '3fff::1', '5f00::1']) {
      expect(out[host], host).toBe(false);
    }
    expect(out['2606:4700::1']).toBe(true);
    expect(out['1.1.1.1']).toBe(true);
  });
});

const PY_LIMIT = `
import importlib.util, json, socket, sys, threading
from http.server import BaseHTTPRequestHandler, HTTPServer
spec = importlib.util.spec_from_file_location("vr", sys.argv[1])
vr = importlib.util.module_from_spec(spec); sys.modules["vr"] = vr; spec.loader.exec_module(vr)
vr.create_public_connection = socket.create_connection

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        size = vr.MAX_RESPONSE_BYTES + 1
        self.send_response(200)
        self.send_header("Content-Length", str(size))
        self.end_headers()
        self.wfile.write(b"x" * size)
    def log_message(self, *args):
        pass

server = HTTPServer(("127.0.0.1", 0), Handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
ok, length, error, text = vr.fetch_url(f"http://127.0.0.1:{server.server_port}/")
server.shutdown()

class Fake:
    def __init__(self, data): self.data = data
    def read(self, n=-1): return self.data if n < 0 else self.data[:n]

exact = vr.read_limited(Fake(b"12345"), 5)
try:
    vr.read_limited(Fake(b"123456"), 5); over = None
except ValueError as exc:
    over = str(exc)
print(json.dumps({"ok": ok, "length": length, "error": error, "buffered": len(text), "exact": exact.decode(), "over": over}))
`;

describe('verify-ramps response size limit', () => {
  it('rejects a response larger than the cap instead of buffering it all', () => {
    const out = JSON.parse(execFileSync('python3', ['-I', '-c', PY_LIMIT, script], { encoding: 'utf8', maxBuffer: 1024 * 1024 }));
    expect(out.ok).toBe(false);
    expect(out.length).toBe(0);
    expect(out.error).toContain('response exceeds');
    expect(out.buffered).toBe(0);
    expect(out.exact).toBe('12345');
    expect(out.over).toContain('response exceeds 5 bytes');
  });
});

const PY_PROXY = `
import contextlib, importlib.util, io, json, sys, tempfile
from pathlib import Path
spec = importlib.util.spec_from_file_location("vr", sys.argv[1])
vr = importlib.util.module_from_spec(spec); sys.modules["vr"] = vr; spec.loader.exec_module(vr)
url = "https://example.com/redirect?next=https://target.example/path"
calls = []
def fake_fetch(target, timeout=15):
    calls.append(target)
    return True, 2, None, "ok"
vr.fetch_url = fake_fetch
vr.load_casp_index = lambda: None
vr.time.sleep = lambda _: None
with tempfile.TemporaryDirectory() as tmp:
    tmp_path = Path(tmp)
    vr.RAMPS_MD = tmp_path / "RAMPS.md"
    vr.RAMPS_MD.write_text("| Provider | URL |\\n| --- | --- |\\n| [**Example**](" + url + ") | x |\\n")
    vr.ARTIFACTS = tmp_path / "artifacts"
    with contextlib.redirect_stdout(io.StringIO()):
        vr.main()
    results = json.loads((vr.ARTIFACTS / "ramps-url-checks.json").read_text())
print(json.dumps({"calls": calls, "result_url": results[0]["url"]}))
`;

describe('verify-ramps proxy URL', () => {
  it('strips only the outer scheme so embedded URLs in the query survive', () => {
    const out = JSON.parse(execFileSync('python3', ['-I', '-c', PY_PROXY, script], { encoding: 'utf8' }));
    const url = 'https://example.com/redirect?next=https://target.example/path';
    expect(out.result_url).toBe(url);
    expect(out.calls).toEqual([url, `https://r.jina.ai/http://example.com/redirect?next=https://target.example/path`]);
  });
});

const PY_BAD_URLS = `
import importlib.util, json, sys
spec = importlib.util.spec_from_file_location("vr", sys.argv[1])
vr = importlib.util.module_from_spec(spec); sys.modules["vr"] = vr; spec.loader.exec_module(vr)
md = (
    "| Provider | URL |\\n| --- | --- |\\n"
    "| [**Bad**](https://[bad) | x |\\n"
    "| [**Port**](https://user:pass@example.com:bad/) | x |\\n"
    "| [**Ok**](https://example.com/) | x |\\n"
)
print(json.dumps(vr.parse_ramps_table(md)))
`;

describe('verify-ramps malformed URLs', () => {
  it('skips malformed table URLs instead of crashing or keeping credentials', () => {
    const out = JSON.parse(execFileSync('python3', ['-I', '-c', PY_BAD_URLS, script], { encoding: 'utf8' }));
    expect(out).toEqual([['Ok', 'https://example.com/']]);
  });
});

const PY_PARENT = `
import importlib.util, json, sys
from datetime import date
spec = importlib.util.spec_from_file_location("vr", sys.argv[1])
vr = importlib.util.module_from_spec(spec); sys.modules["vr"] = vr; spec.loader.exec_module(vr)
hdr = "ae_lei_name,ae_website,ac_authorisationEndDate\\n"
rows = (
  "Parent GmbH,https://example.com,02/02/2025\\n"
  "Specific GmbH,https://pay.example.com,\\n"
)
idx = vr.parse_casp_csv(hdr + rows)
status, detail = vr.mica_lookup("https://app.pay.example.com/", idx, date(2026, 10, 10))
print(json.dumps({"status": status, "entity": detail["entity"], "match": detail["match"]}))
`;

describe('verify-ramps parent-domain match', () => {
  it('prefers the most specific register host over a broader parent domain', () => {
    const out = JSON.parse(execFileSync('python3', ['-I', '-c', PY_PARENT, script], { encoding: 'utf8' }));
    expect(out).toEqual({ status: 'authorised', entity: 'Specific GmbH', match: 'parent_domain' });
  });
});

const PY_DNS_GATE = `
import contextlib, importlib.util, io, json, socket, sys, tempfile
from pathlib import Path
spec = importlib.util.spec_from_file_location("vr", sys.argv[1])
vr = importlib.util.module_from_spec(spec); sys.modules["vr"] = vr; spec.loader.exec_module(vr)
real_getaddrinfo = socket.getaddrinfo
def fake_getaddrinfo(host, port, family=0, type_=0, proto=0, flags=0):
    if host == "private.example":
        return [(socket.AF_INET, socket.SOCK_STREAM, 6, "", ("10.1.2.3", port or 0))]
    return real_getaddrinfo(host, port, family, type_, proto, flags)
vr.socket.getaddrinfo = fake_getaddrinfo
calls = []
vr.fetch_url = lambda target, timeout=15: (calls.append(target) or (True, 2, None, "ok"))
vr.load_casp_index = lambda: None
vr.time.sleep = lambda _: None
with tempfile.TemporaryDirectory() as tmp:
    tmp_path = Path(tmp)
    vr.RAMPS_MD = tmp_path / "RAMPS.md"
    vr.RAMPS_MD.write_text("| Provider | URL |\\n| --- | --- |\\n| [**Priv**](https://private.example/) | x |\\n| [**Pub**](https://public.example/) | x |\\n")
    vr.ARTIFACTS = tmp_path / "artifacts"
    with contextlib.redirect_stdout(io.StringIO()):
        vr.main()
    results = json.loads((vr.ARTIFACTS / "ramps-url-checks.json").read_text())
print(json.dumps({"calls": calls, "priv_notes": results[0]["notes"], "pub_calls": results[1]["proxy_ok"]}))
`;

describe('verify-ramps proxy host DNS gate', () => {
  it('skips the proxy when the inner host resolves to a private address, keeps it for public hosts', () => {
    const out = JSON.parse(execFileSync('python3', ['-I', '-c', PY_DNS_GATE, script], { encoding: 'utf8' }));
    expect(out.calls.filter((c) => c.includes('private.example'))).toEqual(['https://private.example/']);
    expect(out.priv_notes).toContain('proxy_skipped');
    expect(out.pub_calls).toBe(true);
  });
});
