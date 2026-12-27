'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { HardwareWallet, SoftwareWallet } from '@/types/wallets';
import { TAB_RESULT_LABELS } from '@/lib/explore-presets';
import {
  BUDGET_OPTIONS,
  CONNECTIVITY_OPTIONS,
  HARDWARE_PRIORITY_OPTIONS,
  KIND_OPTIONS,
  PICKER_PARAM_KEYS,
  PLATFORM_OPTIONS,
  SOFTWARE_PRIORITY_OPTIONS,
  getPickerDropOptions,
  getPickerResult,
  isPickerComplete,
  parsePickerAnswers,
  pickerAnswersToQuery,
  type PickerAnswers,
  type PickerOption,
} from '@/lib/wallet-picker';
import { cn } from '@/lib/utils';

interface WalletPickerProps {
  softwareWallets: SoftwareWallet[];
  hardwareWallets: HardwareWallet[];
}

function PickerQuestion<T extends string>({
  title,
  options,
  selected,
  onSelect,
}: {
  title: string;
  options: PickerOption<T>[];
  selected?: T;
  onSelect: (value: T) => void;
}) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-base font-medium text-foreground">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected === option.value}
            onClick={() => onSelect(option.value)}
            className={cn(
              'min-h-11 rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
              selected === option.value
                ? 'border-primary bg-primary/10 text-foreground'
                : 'border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground'
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function WalletPicker({ softwareWallets, hardwareWallets }: WalletPickerProps) {
  const [answers, setAnswers] = useState<PickerAnswers>({});
  const [ready, setReady] = useState(false);
  const complete = isPickerComplete(answers);
  const data = useMemo(() => ({ softwareWallets, hardwareWallets }), [softwareWallets, hardwareWallets]);
  const result = useMemo(() => getPickerResult(answers, data), [answers, data]);
  const dropOptions = useMemo(
    () => (result?.empty ? getPickerDropOptions(answers, data) : []),
    [answers, data, result]
  );
  const update = (patch: Partial<PickerAnswers>) => setAnswers((prev) => ({ ...prev, ...patch }));

  useEffect(() => {
    setAnswers(parsePickerAnswers(new URLSearchParams(window.location.search)));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams(window.location.search);
    PICKER_PARAM_KEYS.forEach((key) => params.delete(key));
    new URLSearchParams(pickerAnswersToQuery(answers)).forEach((value, key) => params.set(key, value));
    const query = params.toString();
    const next = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', next);
  }, [answers, ready]);

  return (
    <div className="space-y-8">
      <PickerQuestion
        title="Software or hardware?"
        options={KIND_OPTIONS}
        selected={answers.kind}
        onSelect={(kind) => setAnswers({ kind })}
      />

      {answers.kind === 'software' && (
        <>
          <PickerQuestion
            title="Where do you use it?"
            options={PLATFORM_OPTIONS}
            selected={answers.platform}
            onSelect={(platform) => update({ platform })}
          />
          <PickerQuestion
            title="What matters most?"
            options={SOFTWARE_PRIORITY_OPTIONS}
            selected={answers.softwarePriority}
            onSelect={(softwarePriority) => update({ softwarePriority })}
          />
        </>
      )}

      {answers.kind === 'hardware' && (
        <>
          <PickerQuestion
            title="How should it connect?"
            options={CONNECTIVITY_OPTIONS}
            selected={answers.connectivity}
            onSelect={(connectivity) => update({ connectivity })}
          />
          <PickerQuestion
            title="What matters most?"
            options={HARDWARE_PRIORITY_OPTIONS}
            selected={answers.hardwarePriority}
            onSelect={(hardwarePriority) => update({ hardwarePriority })}
          />
          <PickerQuestion
            title="Budget?"
            options={BUDGET_OPTIONS}
            selected={answers.budget}
            onSelect={(budget) => update({ budget })}
          />
        </>
      )}

      <div className="glass-card p-5" aria-live="polite">
        {!complete || !result ? (
          <p className="text-sm text-muted-foreground">Answer the questions to see matches.</p>
        ) : result.empty ? (
          <div className="space-y-3">
            <div className="space-y-2">
              <p className="font-medium text-foreground">0 matching {TAB_RESULT_LABELS[result.tab]}</p>
              <p className="text-sm text-muted-foreground">No products match these answers. Drop an answer or change one.</p>
            </div>
            {dropOptions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {dropOptions.map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setAnswers(option.answers)}
                    className="min-h-11 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary/50"
                  >
                    Drop {option.answer}
                    <span className="ml-1 text-muted-foreground">
                      ({option.count} {option.count === 1 ? 'match' : 'matches'})
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="font-medium text-foreground">
              {result.count} matching {TAB_RESULT_LABELS[result.tab]}
            </p>
            <Link
              href={result.href}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-primary px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-muted"
            >
              Show {result.count} {result.count === 1 ? 'match' : 'matches'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
