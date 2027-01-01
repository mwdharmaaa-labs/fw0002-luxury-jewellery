import { type FormEvent, useState } from 'react';
import { CheckIcon, ChevronDownIcon } from '@/components/Icons';
import { bookAppointment } from '@/core/api';
import type { AppointmentRecord } from '@/core/types';

const BOUTIQUES = [
  'Geneva - Rue du Rhone',
  'Paris - Place Vendome',
  'Singapore - Orchard Road',
  'Jakarta - Senayan Salon',
  'Tokyo - Ginza Flagship',
];

const TIME_SLOTS = ['10:30', '12:00', '14:00', '15:30', '17:00'];

export function AppointmentSection() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [boutique, setBoutique] = useState(BOUTIQUES[0]);
  const [preferredDate, setPreferredDate] = useState('2027-02-14');
  const [preferredTime, setPreferredTime] = useState('14:00');
  const [interest, setInterest] = useState('Private Viewing');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<AppointmentRecord | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { appointment } = await bookAppointment({
        fullName,
        email,
        phone,
        boutique,
        preferredDate,
        preferredTime,
        interest,
        notes,
      });
      setConfirmation(appointment);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to schedule appointment.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="appointments" className="mx-auto max-w-7xl px-6 py-24 lg:px-10">
      <div className="grid grid-cols-1 gap-12 border border-[#DDD3BF] bg-[#FFFFFF] lg:grid-cols-12">
        <div className="flex flex-col justify-between bg-[#0D281E] p-8 text-[#F4EFE4] lg:col-span-5 lg:p-12">
          <div>
            <p className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#DFC285]">
              Private Salon
            </p>
            <h2 className="mt-3 font-serif text-4xl leading-tight text-[#F8F3E8]">
              Arrange a private viewing
            </h2>
            <p className="mt-5 text-sm leading-7 text-[#C8D4CC]">
              Experience our Muzo Reserve and High Jewellery pieces in total privacy with a senior gemmologist across five international salons.
            </p>
          </div>

          <ul className="mt-10 space-y-2.5 border-t border-[#C6A15B]/25 pt-6 text-xs tracking-[0.14em] uppercase text-[#DFC285]">
            {BOUTIQUES.map((loc) => (
              <li key={loc}>{loc}</li>
            ))}
          </ul>
        </div>

        <div className="p-8 lg:col-span-7 lg:p-12">
          {confirmation ? (
            <div className="flex h-full flex-col items-start justify-center py-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#0D281E] text-[#DFC285]">
                <CheckIcon className="h-6 w-6" />
              </div>
              <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#8C6D32]">
                Appointment Logged
              </p>
              <h3 className="mt-2 font-serif text-4xl text-[#0D281E]">
                We look forward to welcoming you.
              </h3>
              <p className="mt-3 max-w-md text-sm leading-6 text-[#5A655E]">
                Reference <span className="font-mono font-semibold text-[#0D281E]">{confirmation.referenceCode}</span> is confirmed for {confirmation.boutique} on {confirmation.preferredDate} at {confirmation.preferredTime}.
              </p>
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="mt-6 border border-[#0D281E] px-6 py-2.5 text-xs font-medium tracking-[0.18em] uppercase text-[#0D281E] hover:bg-[#0D281E] hover:text-[#DFC285]"
              >
                Book Another Slot
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="border border-[#9E3A33]/35 bg-[#FDF3F2] px-4 py-2.5 text-xs text-[#7B2721]">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                    Full Name
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Marcus Chen"
                    className="w-full border border-[#C9BEA8] bg-[#F6F2EA]/50 px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                    Email
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="marcus@example.com"
                    className="w-full border border-[#C9BEA8] bg-[#F6F2EA]/50 px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                    Salon Location
                  </label>
                  <div className="relative">
                    <select
                      value={boutique}
                      onChange={(e) => setBoutique(e.target.value)}
                      className="w-full appearance-none border border-[#C9BEA8] bg-[#F6F2EA]/50 py-2.5 pl-3.5 pr-10 text-sm focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
                    >
                      {BOUTIQUES.map((loc) => (
                        <option key={loc} value={loc}>
                          {loc}
                        </option>
                      ))}
                    </select>
                    <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C6D32]" />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                    Phone (Optional)
                  </label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+62 812 0000 0000"
                    className="w-full border border-[#C9BEA8] bg-[#F6F2EA]/50 px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                    Preferred Date
                  </label>
                  <input
                    required
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full border border-[#C9BEA8] bg-[#F6F2EA]/50 px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                    Time Slot
                  </label>
                  <div className="relative">
                    <select
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                      className="w-full appearance-none border border-[#C9BEA8] bg-[#F6F2EA]/50 py-2.5 pl-3.5 pr-10 text-sm focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                    <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C6D32]" />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                    Consultation
                  </label>
                  <div className="relative">
                    <select
                      value={interest}
                      onChange={(e) => setInterest(e.target.value)}
                      className="w-full appearance-none border border-[#C9BEA8] bg-[#F6F2EA]/50 py-2.5 pl-3.5 pr-10 text-sm focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
                    >
                      <option value="Private Viewing">Private Viewing</option>
                      <option value="High Jewellery">High Jewellery</option>
                      <option value="Bespoke Commission">Bespoke Commission</option>
                      <option value="Bridal Solitaire">Bridal Solitaire</option>
                    </select>
                    <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C6D32]" />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                  Pieces of Interest (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share specific creations or sizing requirements"
                  className="w-full border border-[#C9BEA8] bg-[#F6F2EA]/50 px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#0D281E] py-3.5 text-xs font-semibold tracking-[0.22em] uppercase text-[#DFC285] transition-colors hover:bg-[#1B4332] disabled:opacity-50 sm:w-auto sm:px-10"
              >
                {submitting ? 'Scheduling...' : 'Request Appointment'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
