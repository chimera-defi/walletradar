import type { CardAttributes, SourcedAttribute, WalletAttributes } from '@/types/wallets';
import { cn } from '@/lib/utils';

type Tone = 'good' | 'neutral';

interface AttributeView {
  key: string;
  label: string;
  attr?: SourcedAttribute;
  /** value -> [display text, tone]. Values not listed (and "unknown") render as "not evaluated". */
  display: Record<string, [string, Tone]>;
}

const NOT_EVALUATED = 'Not evaluated';

const BUG_BOUNTY: AttributeView['display'] = {
  active: ['Active program', 'good'],
  inactive: ['Program inactive', 'neutral'],
  none: ['No program listed', 'neutral'],
};
const REPRODUCIBLE: AttributeView['display'] = {
  reproducible: ['Reproducible', 'good'],
  sourceavailable: ['Source available, not verified reproducible', 'neutral'],
  nosource: ['No public source', 'neutral'],
  ftbfs: ['Build does not reproduce', 'neutral'],
  nonverifiable: ['Not verifiable', 'neutral'],
  wip: ['Verification in progress', 'neutral'],
};
const CHAIN_VERIFICATION: AttributeView['display'] = {
  supported: ['Supported', 'good'],
  none: ['None listed', 'neutral'],
};
const NETWORK: AttributeView['display'] = {
  Visa: ['Visa', 'neutral'],
  Mastercard: ['Mastercard', 'neutral'],
  Amex: ['Amex', 'neutral'],
};
const KYC: AttributeView['display'] = {
  required: ['KYC required', 'neutral'],
  not_required: ['No KYC required', 'neutral'],
};

const CHIP_LABEL: Record<string, string> = {
  bug: 'Bounty',
  repro: 'Repro',
  chain: 'On-chain',
  network: 'Network',
  kyc: 'KYC',
};

const CHIP_VALUE: Record<string, Record<string, string>> = {
  bug: { active: 'Active', inactive: 'Inactive', none: 'None' },
  repro: {
    reproducible: 'Reproducible',
    sourceavailable: 'Source available',
    nosource: 'No source',
    ftbfs: 'Fails',
    nonverifiable: 'Unverifiable',
    wip: 'In progress',
  },
  chain: { supported: 'Supported', none: 'None' },
  network: { Visa: 'Visa', Mastercard: 'Mastercard', Amex: 'Amex' },
  kyc: { required: 'Required', not_required: 'Not required' },
};

export function walletAttributeViews(a?: WalletAttributes): AttributeView[] {
  return [
    { key: 'bug', label: 'Bug bounty', attr: a?.bugBounty, display: BUG_BOUNTY },
    { key: 'repro', label: 'Reproducible build', attr: a?.reproducibleBuild, display: REPRODUCIBLE },
    { key: 'chain', label: 'On-chain verification', attr: a?.chainVerification, display: CHAIN_VERIFICATION },
  ];
}

export function cardAttributeViews(a?: CardAttributes): AttributeView[] {
  return [
    { key: 'network', label: 'Card network', attr: a?.cardNetwork, display: NETWORK },
    { key: 'kyc', label: 'KYC', attr: a?.kycRequirement, display: KYC },
  ];
}

function ownValue<T>(record: Record<string, T>, key: string): T | undefined {
  return Object.prototype.hasOwnProperty.call(record, key) ? record[key] : undefined;
}

function resolve(view: AttributeView): { text: string; tone: Tone; known: boolean } {
  const entry = view.attr ? ownValue(view.display, view.attr.value) : undefined;
  return entry ? { text: entry[0], tone: entry[1], known: true } : { text: NOT_EVALUATED, tone: 'neutral', known: false };
}

function safeHref(url: string): string | undefined {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? url : undefined;
  } catch {
    return undefined;
  }
}

const toneClass: Record<Tone, string> = {
  good: 'border-green-600/40 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  neutral: 'border-border text-muted-foreground',
};

/** Compact chips for table rows: only evaluated values (nothing is shown for unknown). */
export function AttributeChips({ views, className }: { views: AttributeView[]; className?: string }) {
  const known = views.filter((v) => resolve(v).known);
  if (known.length === 0) return null;
  return (
    <div className={cn('mt-1 flex flex-wrap gap-1', className)}>
      {known.map((v) => {
        const r = resolve(v);
        return (
          <span
            key={v.key}
            className={cn('rounded border px-1.5 py-0.5 text-xs font-normal', toneClass[r.tone])}
            title={`${v.label}: ${r.text} (source: ${v.attr?.sourceUrl}, retrieved ${v.attr?.retrieved})`}
          >
            {ownValue(CHIP_LABEL, v.key) ?? v.label}: {ownValue(ownValue(CHIP_VALUE, v.key) ?? {}, v.attr?.value ?? '') ?? r.text}
          </span>
        );
      })}
    </div>
  );
}

/** Detail-page list: every attribute, unknown shown as "Not evaluated", with source link. */
export function AttributeList({ views }: { views: AttributeView[] }) {
  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {views.map((v) => {
        const r = resolve(v);
        return (
          <div key={v.key} className="rounded-lg border border-border p-3">
            <dt className="text-xs text-muted-foreground">{v.label}</dt>
            <dd className="mt-1 text-sm font-medium">
              <span className={cn('rounded border px-1.5 py-0.5 text-xs', toneClass[r.tone])}>{r.text}</span>
            </dd>
            {r.known && v.attr && (() => {
              const sourceHref = safeHref(v.attr.sourceUrl);
              const evidenceHref = v.attr.evidenceUrl ? safeHref(v.attr.evidenceUrl) : undefined;
              return (
                <dd className="mt-1 text-xs text-muted-foreground">
                  {sourceHref && (
                    <a href={sourceHref} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      Source
                    </a>
                  )}
                  {evidenceHref && (
                    <>
                      {sourceHref ? ' · ' : ''}
                      <a href={evidenceHref} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        Program page
                      </a>
                    </>
                  )}
                  {(sourceHref || evidenceHref) ? ' · ' : ''}
                  {`retrieved ${v.attr.retrieved}`}
                </dd>
              );
            })()}
          </div>
        );
      })}
    </dl>
  );
}
