#!/usr/bin/env python3
"""Regression tests for image_link checks in validate_merchant_feed.py."""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from validate_merchant_feed import image_error, link_problem, validate_pricing  # noqa: E402

SITE = "https://walletradar.org"


class ImageLinkTest(unittest.TestCase):
    def test_existing_public_file_passes(self):
        self.assertIsNone(image_error(f"{SITE}/og-hardware-wallets-table.png"))

    def test_missing_file_fails(self):
        self.assertIsNotNone(image_error(f"{SITE}/og/wallets/hardware.png"))

    def test_paths_outside_public_fail(self):
        for path in ("/../../package.json", "//etc/passwd", "/%2e%2e/%2e%2e/package.json", "/"):
            with self.subTest(path=path):
                self.assertIsNotNone(image_error(SITE + path))

    def test_other_hosts_fail(self):
        self.assertIsNotNone(image_error("http://walletradar.org/og-image.png"))
        self.assertIsNotNone(image_error("https://evil.example/og-image.png"))

    def test_malformed_url_returns_error_without_throwing(self):
        self.assertIsNotNone(image_error("https://[bad"))


class LinkTest(unittest.TestCase):
    def test_links_with_whitespace_or_control_characters_are_rejected(self):
        for url in (
            f"{SITE}/foo bar",
            f"{SITE}/foo\tbar",
            f"{SITE}/foo\nbar",
            f"{SITE}/foo\x00bar",
            f"{SITE}/foo\x7fbar",
        ):
            with self.subTest(url=url):
                self.assertIsNotNone(link_problem(url))
        self.assertIsNone(link_problem(f"{SITE}/wallets/hardware/trezor-safe-3/"))


class MalformedInputTest(unittest.TestCase):
    def test_bad_calendar_date_rejected(self):
        from validate_merchant_feed import validate_pricing  # noqa: E402
        errors = validate_pricing(
            {"Trezor Safe 3": {"price": "59 USD", "source": "s", "last_checked": "2026-02-31"}},
            {"Trezor Safe 3"},
        )
        self.assertTrue(any("last_checked" in e for e in errors))

    def test_malformed_pricing_shapes_return_errors_without_throwing(self):
        from validate_merchant_feed import validate_pricing  # noqa: E402
        for pricing in ([], [1], {"Trezor Safe 3": None}, {"Trezor Safe 3": "x"}, {"Trezor Safe 3": {"price": None, "source": "s", "last_checked": "2026-01-01"}}):
            with self.subTest(pricing=pricing):
                errors = validate_pricing(pricing, {"Trezor Safe 3"})
                self.assertTrue(errors)

    def test_malformed_feed_shapes_are_rejected(self):
        import tempfile
        from pathlib import Path
        import validate_merchant_feed as vm
        original = vm.FEED_FILE
        try:
            for body, pattern in (
                ("<foo/>", "root element"),
                ('<rss version="2.0"></rss>', "missing channel"),
                ('<rss version="2.0"><channel></channel></rss>', "no items"),
            ):
                with tempfile.TemporaryDirectory() as tmp:
                    vm.FEED_FILE = Path(tmp) / "feed.xml"
                    vm.FEED_FILE.write_text(body, encoding="utf-8")
                    errors = vm.validate_feed({})
                    self.assertTrue(any(pattern in e for e in errors), (body, errors))
            original_feed = vm.FEED_FILE
            vm.FEED_FILE = Path(tmp) / "missing.xml"
            self.assertTrue(any("cannot read feed file" in e for e in vm.validate_feed({})))
            vm.FEED_FILE = original_feed
            self.assertTrue(vm.validate_feed(None))
        finally:
            vm.FEED_FILE = original

    def test_symlink_loop_is_reported_not_raised(self):
        import tempfile

        with tempfile.TemporaryDirectory() as tmp:
            public = Path(tmp)
            (public / "a").symlink_to(public / "b")
            (public / "b").symlink_to(public / "a")
            self.assertIsNotNone(image_error(f"{SITE}/a", public))

    def test_symlink_loop_is_reported_not_raised(self):
        import tempfile

        with tempfile.TemporaryDirectory() as tmp:
            public = Path(tmp)
            (public / "a").symlink_to(public / "b")
            (public / "b").symlink_to(public / "a")
            self.assertIsNotNone(image_error(f"{SITE}/a", public))


class PricingShapeTest(unittest.TestCase):
    def test_top_level_json_must_be_an_object(self):
        self.assertEqual(validate_pricing([], set()), ["pricing: top-level JSON value must be an object"])

    def test_entries_and_scalar_fields_must_have_the_expected_types(self):
        errors = validate_pricing(
            {
                "Trezor Safe 3": "59 USD",
                "Ledger Flex": {"price": 249, "source": None, "last_checked": 20261015},
            },
            {"Trezor Safe 3", "Ledger Flex"},
        )
        self.assertIn("pricing: Trezor Safe 3 entry must be an object", errors)
        self.assertTrue(any("Ledger Flex price not USD/EUR" in error for error in errors))
        self.assertIn("pricing: Ledger Flex missing source", errors)
        self.assertIn("pricing: Ledger Flex invalid last_checked: 20261015", errors)


if __name__ == "__main__":
    unittest.main()
