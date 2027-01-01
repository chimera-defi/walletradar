'use client';

import { countClick } from '@/lib/analytics';
import sponsors from '@/lib/sponsors.json';

type Sponsor = { name: string; text: string; url: string };

function parseHttpsUrl(url: string): URL | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** A sold slot shows one labelled text link; an unsold slot renders nothing. */
export function SponsorSlot({ place }: { place: keyof typeof sponsors }) {
  const sponsor = (sponsors as Record<string, Sponsor | null>)[place];
  const url = sponsor ? parseHttpsUrl(sponsor.url) : null;
  if (!sponsor || !url) return null;
  const count = () => void countClick(url.hostname.replace(/^www\./, ''), `sponsor-${place}`);
  return (
    <section aria-label="Sponsor" className="rounded-xl border border-border p-4 text-sm">
      <p className="mb-1 text-xs text-muted-foreground">Sponsor</p>
      <a
        href={url.href}
        target="_blank"
        rel="sponsored noopener"
        className="font-medium text-primary hover:underline"
        onClick={count}
        onAuxClick={event => { if (event.button === 1) count(); }}
      >
        {sponsor.name}
      </a>
      <p className="mt-1 text-muted-foreground">{sponsor.text}</p>
    </section>
  );
}
