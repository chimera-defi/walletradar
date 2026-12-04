'use client';

import { countClick } from '@/lib/analytics';
import sponsors from '@/lib/sponsors.json';

type Sponsor = { name: string; text: string; url: string };

/** A sold slot shows one labelled text link; an unsold slot renders nothing. */
export function SponsorSlot({ place }: { place: keyof typeof sponsors }) {
  const sponsor = (sponsors as Record<string, Sponsor | null>)[place];
  if (!sponsor) return null;
  const count = () => void countClick(new URL(sponsor.url).hostname.replace(/^www\./, ''), `sponsor-${place}`);
  return (
    <section aria-label="Sponsor" className="rounded-xl border border-border p-4 text-sm">
      <p className="mb-1 text-xs text-muted-foreground">Sponsor</p>
      <a
        href={sponsor.url}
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
