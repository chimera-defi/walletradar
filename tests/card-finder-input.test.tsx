// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from '../frontend/node_modules/react/index.js';
import { createRoot } from '../frontend/node_modules/react-dom/client.js';
import { act } from '../frontend/node_modules/react/index.js';
import { CardFinder } from '../frontend/src/app/cards/find/CardFinder';
import type { CryptoCard } from '../frontend/src/types/wallets';

const hoisted = vi.hoisted(() => {
  let params = new URLSearchParams('');
  return {
    get params() { return params; },
    setParams(p: URLSearchParams) { params = p; },
    reset() { params = new URLSearchParams(''); },
  };
});

vi.mock('../frontend/node_modules/next/navigation.js', () => ({
  useRouter: () => ({
    replace: (url: string) => {
      hoisted.setParams(new URLSearchParams(url.split('?')[1] ?? ''));
    },
  }),
  usePathname: () => '/cards/find',
  useSearchParams: () => hoisted.params,
}));

function card(overrides: Partial<CryptoCard>): CryptoCard {
  return { id: 'c', name: 'C', attributes: undefined, score: 80, methodologyVersion: '1', scoreBreakdown: [],
    cardType: 'debit', custody: 'self', businessSupport: 'no', region: 'US', regionCode: 'US', regionCodes: ['US'],
    usAvailability: 'supported', lastVerified: null, cashBack: '2%', cashBackMax: 2, annualFee: '$0', fxFee: '0%',
    rewards: 'Cash', provider: 'P', providerUrl: 'https://example.com', status: 'active', bestFor: '', recommendation: 'recommended', type: 'card', ...overrides };
}

let host: HTMLDivElement | null = null;
let root: ReturnType<typeof createRoot> | null = null;
beforeEach(() => { hoisted.reset(); });
afterEach(() => { act(() => root?.unmount()); host?.remove(); root = null; vi.restoreAllMocks(); });

describe('card finder inputs', () => {
  it('snaps out-of-range typed values to the clamped ones the finder uses', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => { root!.render(React.createElement(CardFinder, { cards: [card({})] })); });

    const inputs = () => Array.from(document.querySelectorAll('input[type="number"]')) as HTMLInputElement[];
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
    const type = async (el: HTMLInputElement, value: string) => {
      await act(async () => { setter.call(el, value); el.dispatchEvent(new Event('input', { bubbles: true })); });
      await act(async () => { root!.render(React.createElement(CardFinder, { cards: [card({})] })); });
    };

    const spend = inputs()[0];
    await type(spend, '999999999');
    expect(spend.value).toBe('1000000');
    expect(hoisted.params.get('spend')).toBe('1000000');

    await type(spend, '-50');
    expect(spend.value).toBe('0');
    expect(hoisted.params.get('spend')).toBe('0');

    await type(spend, '1500');
    expect(spend.value).toBe('1500');
    expect(hoisted.params.get('spend')).toBe('1500');

    const foreign = inputs()[1];
    await type(foreign, '105');
    expect(foreign.value).toBe('100');
    expect(hoisted.params.get('foreign')).toBe('100');

    await type(foreign, '20.5');
    expect(foreign.value).toBe('20.5');
    expect(hoisted.params.get('foreign')).toBe('20.5');
  });

  it('ignores a region value outside the allowed options', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    const euOnly = card({ id: 'eu-only', regionCodes: ['EU'], usAvailability: 'excluded' });
    await act(async () => { root!.render(React.createElement(CardFinder, { cards: [euOnly] })); });

    const select = document.querySelector('select') as HTMLSelectElement;
    const bogus = document.createElement('option');
    bogus.value = 'XX';
    bogus.textContent = 'XX';
    select.appendChild(bogus);
    await act(async () => {
      select.value = 'XX';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await act(async () => { root!.render(React.createElement(CardFinder, { cards: [euOnly] })); });

    expect(select.value).toBe('US');
    expect(hoisted.params.get('region')).toBe('US');
    expect(document.body.textContent).toContain('1 unavailable in this region');
  });

  it('snaps typed values that overflow to Infinity to the clamped ones', async () => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => { root!.render(React.createElement(CardFinder, { cards: [card({})] })); });

    // A browser number field keeps valid float syntax whose Number() overflows
    // (e.g. typing 1e999); jsdom sanitizes it to "", so stub the value getter
    // for the dispatch, then drop the stub so the re-render reads the real value.
    const typeOverflow = async (el: HTMLInputElement, value: string) => {
      let stored = value;
      const prototypeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')!.set!;
      Object.defineProperty(el, 'value', {
        configurable: true,
        get: () => stored,
        set: (next: string) => { stored = next; prototypeSetter.call(el, next); },
      });
      await act(async () => { el.dispatchEvent(new Event('input', { bubbles: true })); });
      delete (el as unknown as Record<string, unknown>).value;
      await act(async () => { root!.render(React.createElement(CardFinder, { cards: [card({})] })); });
    };

    const inputs = () => Array.from(document.querySelectorAll('input[type="number"]')) as HTMLInputElement[];

    await typeOverflow(inputs()[0], '1e999');
    expect(inputs()[0].value).toBe('1000000');
    expect(hoisted.params.get('spend')).toBe('1000000');

    await typeOverflow(inputs()[0], '-1e999');
    expect(inputs()[0].value).toBe('0');
    expect(hoisted.params.get('spend')).toBe('0');

    await typeOverflow(inputs()[1], '1e999');
    expect(inputs()[1].value).toBe('100');
    expect(hoisted.params.get('foreign')).toBe('100');
  });
});
