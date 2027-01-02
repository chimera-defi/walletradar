import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';

const frontendRequire = createRequire(new URL('../frontend/package.json', import.meta.url));
const React = frontendRequire('react');
const { renderToStaticMarkup } = frontendRequire('react-dom/server');

type Mod = typeof import('../frontend/src/lib/wallet-data');
let wd: Mod;

beforeAll(async () => {
  const spy = vi.spyOn(process, 'cwd').mockReturnValue(path.resolve(__dirname, '../frontend'));
  wd = await import('../frontend/src/lib/wallet-data');
  spy.mockRestore();
});

function collect(node: unknown, out = { text: [] as string[], hrefs: [] as string[] }) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') {
    out.text.push(String(node));
    return out;
  }
  if (Array.isArray(node)) {
    for (const child of node) collect(child, out);
    return out;
  }
  if (typeof node === 'object' && 'props' in node) {
    const props = (node as { props?: { href?: unknown; children?: unknown } }).props;
    if (typeof props?.href === 'string') out.hrefs.push(props.href);
    collect(props?.children, out);
  }
  return out;
}

describe('hardware wallet companies', () => {
  it('matches the generated company aggregates and renders links for every wallet', async () => {
    const details = fs.readFileSync(
      path.resolve(__dirname, '../data/tables/HARDWARE_WALLETS_DETAILS.md'),
      'utf8'
    );
    const block = details.match(
      /<!-- GENERATED_HARDWARE_COMPANIES_START -->([\s\S]*?)<!-- GENERATED_HARDWARE_COMPANIES_END -->/
    )?.[1] ?? '';
    const generated = block
      .split('\n')
      .filter((line) => line.startsWith('| **'))
      .map((line) => {
        const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
        const header = ['Company', 'Aggregated Score', 'Wallet Count', 'Wallets'];
        const row = Object.fromEntries(header.map((name, index) => [name, cells[index]]));
        return {
          name: row.Company.replace(/\*\*/g, ''),
          score: row['Aggregated Score'],
          count: Number(row['Wallet Count']),
          wallets: row.Wallets.split(',').map((wallet) => wallet.trim()),
        };
      });

    const companies = wd.getHardwareWalletCompanies();
    expect(generated.length).toBeGreaterThan(0);
    expect(companies.map((company) => ({
      name: company.name,
      score: company.aggregatedScore.toFixed(1),
      count: company.walletCount,
      wallets: company.wallets.map((wallet) => wallet.name),
    }))).toEqual(generated);

    const { default: CompaniesPage } = await import('../frontend/src/app/companies/page');
    const { text, hrefs } = collect(CompaniesPage());
    for (const company of companies) {
      expect(text.join(' ')).toContain(company.name);
      expect(text.join(' ')).toContain(company.aggregatedScore.toFixed(1));
      for (const wallet of company.wallets) {
        expect(text.join(' ')).toContain(wallet.name);
        expect(hrefs).toContain(`/wallets/hardware/${wallet.id}`);
      }
    }
  });

  it('renders the breadcrumb trail its BreadcrumbList schema describes', async () => {
    const { default: CompaniesPage } = await import('../frontend/src/app/companies/page');
    const html = renderToStaticMarkup(React.createElement(CompaniesPage));
    expect(html).toContain('aria-label="Breadcrumb"');
    expect(html).toMatch(/aria-current="page">Hardware Wallet Companies</);
  });

  it('keeps the site-wide Open Graph site name and locale', async () => {
    const { metadata } = await import('../frontend/src/app/companies/page');
    const { brand } = await import('../frontend/src/lib/brand');
    expect(metadata.openGraph?.siteName).toBe(brand.displayName);
    expect(metadata.openGraph?.locale).toBe('en_US');
  });
});
