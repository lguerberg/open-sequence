'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { EVENTS, identifyByEmail, track } from '@/lib/analytics';

/** What people want sequences for. The value is what PostHog stores; the label is what they read. */
const useCases = [
  { value: 'sales-outbound', label: 'Sales outbound' },
  { value: 'custom-crm', label: 'Sequences in my own CRM or product' },
  { value: 'ai-sdr', label: 'An AI SDR or agent' },
  { value: 'recruiting', label: 'Recruiting' },
  { value: 'customer-success', label: 'Onboarding and renewals' },
  { value: 'other', label: 'Something else' },
] as const;

/**
 * The "Book a demo" form, in a native <dialog>. Any element with `data-demo` opens it (the header,
 * the hero and the closing band). Those are links to `/#demo`, so without JavaScript they still
 * land on the closing band.
 *
 * Sending it identifies the person by email in PostHog, puts the answers on the person, and fires
 * "Demo Requested". The email is never an event property.
 */
export function DemoDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [sent, setSent] = useState(false);
  const [useCase, setUseCase] = useState<string>('');
  const sentRef = useRef(false);
  const useCaseRef = useRef('');
  useCaseRef.current = useCase;

  useEffect(() => {
    const open = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target.closest('[data-demo]') : null;
      if (!el || !ref.current) return;
      e.preventDefault();
      if (!ref.current.open) {
        ref.current.showModal();
        track(EVENTS.DEMO_FORM_OPENED, { Location: (el as HTMLElement).dataset.location });
      }
    };
    document.addEventListener('click', open);
    return () => document.removeEventListener('click', open);
  }, []);

  const onClose = () => {
    if (!sentRef.current) {
      track(EVENTS.DEMO_FORM_CLOSED, { 'Use Case': useCaseRef.current || undefined });
    }
    // Ready for a fresh start next time.
    sentRef.current = false;
    setSent(false);
    setUseCase('');
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get('email') ?? '')
      .trim()
      .toLowerCase();
    const chosen = String(data.get('use_case') ?? '');
    const message = String(data.get('message') ?? '')
      .trim()
      .slice(0, 2000);
    identifyByEmail(email, {
      'Use Case': chosen,
      'Demo Message': message || undefined,
      'Demo Requested At': new Date().toISOString(),
    });
    track(
      EVENTS.DEMO_REQUESTED,
      { 'Use Case': chosen, 'Has Message': message.length > 0, Message: message || undefined },
      { beacon: true }
    );
    sentRef.current = true;
    setSent(true);
    e.currentTarget.reset();
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="demo-title"
      className="demo-dialog m-auto w-[calc(100%-2rem)] max-w-[34rem] rounded-panel border border-border bg-background p-0 text-foreground shadow-[0_24px_80px_rgba(20,32,46,0.25)]"
    >
      <div className="relative p-6 sm:p-8">
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Close"
          className="absolute top-4 right-4 inline-flex size-9 items-center justify-center rounded-control text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
        >
          <svg
            viewBox="0 0 16 16"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>

        {sent ? (
          <div className="py-6 text-center">
            <h2
              id="demo-title"
              className="text-[28px] leading-[1.1] font-semibold tracking-[-0.03em]"
            >
              Thanks. We&apos;ll email you.
            </h2>
            <p className="mt-3 text-[16px] text-ink-2">
              You&apos;ll hear from us within a day to pick a time.
            </p>
            <Button className="mt-7" onClick={() => ref.current?.close()}>
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit}>
            <h2
              id="demo-title"
              className="pr-10 text-[28px] leading-[1.1] font-semibold tracking-[-0.03em]"
            >
              Book a demo
            </h2>
            <p className="mt-2 text-[16px] text-ink-2">We&apos;ll email you to pick a time.</p>

            <label className="mt-6 block">
              <span className="text-[15px] font-medium">Work email</span>
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                placeholder="you@company.com"
                className="mt-2 block h-12 w-full rounded-control border border-border bg-background px-4 text-[16px] outline-none placeholder:text-muted-foreground focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </label>

            <fieldset className="mt-6 min-w-0 border-0 p-0">
              <legend className="text-[15px] font-medium">What do you want sequences for?</legend>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {useCases.map((u) => (
                  <label
                    key={u.value}
                    className="flex cursor-pointer items-center gap-3 rounded-control border border-border px-3.5 py-3 text-[15px] leading-tight transition-colors hover:bg-surface has-[:checked]:border-brand has-[:checked]:bg-brand-soft has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                  >
                    <input
                      type="radio"
                      name="use_case"
                      value={u.value}
                      required
                      checked={useCase === u.value}
                      onChange={() => setUseCase(u.value)}
                      className="size-4 shrink-0 accent-[var(--brand)]"
                    />
                    {u.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="mt-6 block">
              <span className="text-[15px] font-medium">
                Anything else? <span className="font-normal text-muted-foreground">Optional</span>
              </span>
              <textarea
                name="message"
                rows={3}
                maxLength={2000}
                placeholder="Your CRM, how many reps, what you use today…"
                className="mt-2 block w-full resize-y rounded-control border border-border bg-background px-4 py-3 text-[16px] outline-none placeholder:text-muted-foreground focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </label>

            <Button type="submit" size="lg" className="mt-7 w-full">
              Book a demo
            </Button>
          </form>
        )}
      </div>
    </dialog>
  );
}
