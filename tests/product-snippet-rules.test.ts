/**
 * Google product-snippet rules: a Product needs review, aggregateRating or offers
 * with real values. Unverified or missing prices must not be presented as offers.
 */
import { describe, it, expect } from 'vitest';
import { generateWalletProductSchema } from '../frontend/src/lib/seo';

describe('hardware Product offers', () => {
  it('keeps Product with a real verified price', () => {
    const schema = generateWalletProductSchema(
      { name: 'Example Key', score: 80, price: 149, priceText: '~$149', active: 'active' },
      'hardware',
      'https://walletradar.org/wallets/hardware/example-key/'
    );
    expect(schema['@type']).toBe('Product');
    expect(schema.offers).toMatchObject({ '@type': 'Offer', price: '149', priceCurrency: 'USD' });
    expect(schema.offers.availability).toBe('https://schema.org/InStock');
  });

  it('retypes the block when the price is unverified instead of inventing an offer', () => {
    const schema = generateWalletProductSchema(
      { name: 'Example Key', score: 80, price: 160, priceText: '~$160‡', active: 'active', priceUnverified: true },
      'hardware',
      'https://walletradar.org/wallets/hardware/example-key/'
    );
    expect(schema['@type']).not.toBe('Product');
    expect(schema).not.toHaveProperty('offers');
  });

  it('never claims InStock for an inactive product', () => {
    const schema = generateWalletProductSchema(
      { name: 'Example Key', score: 80, price: 59, priceText: '~$59', active: 'inactive' },
      'hardware',
      'https://walletradar.org/wallets/hardware/example-key/'
    );
    expect(schema.offers.availability).toBe('https://schema.org/OutOfStock');
  });

  it('keeps InStock for a sold product with private activity data', () => {
    const schema = generateWalletProductSchema(
      { name: 'Example Key', score: 80, price: 160, priceText: '~€160', active: 'private' },
      'hardware',
      'https://walletradar.org/wallets/hardware/example-key/'
    );
    expect(schema.offers.availability).toBe('https://schema.org/InStock');
  });
});
