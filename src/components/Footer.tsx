import { type FormEvent, useState } from 'react';
import { BrandMark } from '@/components/BrandMark';
import { subscribeNewsletter } from '@/core/api';

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubscribe(e: FormEvent) {
    e.preventDefault();
    setStatus(null);
    setSubmitting(true);
    try {
      const res = await subscribeNewsletter(email);
      setStatus({ type: 'ok', text: res.message });
      if (!res.alreadySubscribed) setEmail('');
    } catch (err) {
      setStatus({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to subscribe.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="border-t border-[#C6A15B]/25 bg-[#081C15] text-[#C8D4CC]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandMark tone="light" />
            <p className="mt-5 max-w-xs text-sm leading-6 text-[#A8B8AE]">
              Certified Colombian emeralds and architectural 18k yellow gold, composed in our Geneva workshop.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-xs lg:col-span-4">
            <div>
              <p className="mb-3 font-medium tracking-[0.2em] uppercase text-[#DFC285]">
                Collections
              </p>
              <ul className="space-y-2 text-[#A8B8AE]">
                <li>Muzo Reserve</li>
                <li>Palais Gold</li>
                <li>High Jewellery</li>
                <li>Bespoke Commissions</li>
              </ul>
            </div>
            <div>
              <p className="mb-3 font-medium tracking-[0.2em] uppercase text-[#DFC285]">
                Salons
              </p>
              <ul className="space-y-2 text-[#A8B8AE]">
                <li>Geneva</li>
                <li>Paris</li>
                <li>Singapore</li>
                <li>Jakarta / Tokyo</li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-4">
            <p className="mb-3 text-xs font-medium tracking-[0.2em] uppercase text-[#DFC285]">
              Private Journal
            </p>
            <p className="mb-4 text-xs leading-6 text-[#A8B8AE]">
              Receive seasonal vault previews and private salon invitations.
            </p>
            <form onSubmit={handleSubscribe} className="flex flex-col gap-2.5 sm:flex-row">
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Newsletter email"
                className="flex-1 border border-[#C6A15B]/35 bg-[#0D281E] px-3.5 py-2.5 text-sm text-[#F4EFE4] placeholder:text-[#7D9085] focus:border-[#DFC285] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#C6A15B] px-5 py-2.5 text-xs font-semibold tracking-[0.18em] uppercase text-[#081C15] transition-colors hover:bg-[#DFC285] disabled:opacity-50"
              >
                {submitting ? '...' : 'Join'}
              </button>
            </form>
            {status && (
              <p
                className={`mt-2.5 text-xs ${
                  status.type === 'ok' ? 'text-[#DFC285]' : 'text-[#E39D96]'
                }`}
              >
                {status.text}
              </p>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-[#C6A15B]/20 pt-6 text-[11px] tracking-[0.12em] uppercase text-[#7D9085] sm:flex-row">
          <span>2027 Veral Fine Jewellery Maison</span>
          <span>GIA &amp; SSEF Certified Provenance</span>
        </div>
      </div>
    </footer>
  );
}
