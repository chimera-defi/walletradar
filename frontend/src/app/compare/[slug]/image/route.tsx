import { ImageResponse } from 'next/og';
import { getCardPairs } from '@/lib/card-comparisons';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export function generateStaticParams() {
  return getCardPairs().map(({ slug }) => ({ slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pair = getCardPairs().find(p => p.slug === slug);
  if (!pair) throw new Error(`Unknown comparison: ${slug}`);
  return new ImageResponse(<div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%', height: '100%', padding: 70, background: '#0f172a', color: 'white' }}>
    <div style={{ fontSize: 32, color: '#94a3b8' }}>Wallet Radar · Crypto cards</div>
    <div style={{ display: 'flex', fontSize: 64, marginTop: 35 }}>{pair.a.name} vs {pair.b.name}</div>
    <div style={{ display: 'flex', fontSize: 36, marginTop: 35 }}>Scores: {pair.a.score}/100 · {pair.b.score}/100</div>
  </div>, size);
}
