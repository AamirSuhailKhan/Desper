"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CalendarDays, CheckCircle2, Clock, Stethoscope } from "lucide-react";

import { ZestLogo } from "@/components/brand/zest-logo";
import { cn } from "@/lib/utils";

interface PublicClinic {
  slug: string;
  name: string;
  timezone: string;
  disclaimer: string;
}

interface PublicProvider {
  id: string;
  name: string;
  department: string;
  slot_duration_minutes: number;
  fee_inr: number | null;
}

interface OpenSlot {
  startIso: string;
  endIso: string;
  label: string;
}

interface ConfirmedBooking {
  bookingCode: string;
  providerName: string;
  department: string;
  clinicName: string;
  slotStart: string;
  timezone: string;
  whatsappConfirmed: boolean;
}

function defaultDate(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function PublicBookingClient({ slug }: { slug: string }) {
  const [clinic, setClinic] = useState<PublicClinic | null>(null);
  const [providers, setProviders] = useState<PublicProvider[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);

  const [providerId, setProviderId] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [slots, setSlots] = useState<OpenSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotIso, setSlotIso] = useState("");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [reason, setReason] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/public/book/${encodeURIComponent(slug)}`)
      .then(async (res) => {
        if (!res.ok) {
          setNotFound(true);
          return;
        }
        const data = await res.json();
        setClinic(data.clinic);
        const list: PublicProvider[] = data.providers ?? [];
        setProviders(list);
        if (list.length > 0) setProviderId(list[0].id);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (!providerId || !date || notFound) return;
    let cancelled = false;
    setSlotsLoading(true);
    setSlotIso("");
    fetch(
      `/api/public/book/${encodeURIComponent(slug)}/slots?providerId=${providerId}&date=${date}`,
    )
      .then((res) => (res.ok ? res.json() : { slots: [] }))
      .then((data) => {
        if (!cancelled) setSlots(data.slots ?? []);
      })
      .catch(() => {
        if (!cancelled) setSlots([]);
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, providerId, date, notFound]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!slotIso) {
      setError("Please select an available time slot.");
      return;
    }
    if (!consent) {
      setError("Please confirm WhatsApp consent to continue.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/public/book/${encodeURIComponent(slug)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId,
          patientName: name,
          patientPhone: phone,
          slotStart: slotIso,
          reason: reason || null,
          consentAccepted: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not confirm booking.");
        return;
      }
      setConfirmed(data.booking);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F5F6] px-4 py-8 text-[#17181A] sm:py-12">
      <div className="mx-auto max-w-xl space-y-5">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Desper homepage">
            <ZestLogo size="sm" />
          </Link>
          <span className="rounded-full border border-[#DADCE0] bg-white px-3 py-1 text-[11px] font-semibold text-[#4E535B]">
            Online appointment booking
          </span>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#DADCE0] bg-white p-10 text-center text-sm text-[#62666D]">
            Loading clinic schedule...
          </div>
        ) : notFound || !clinic ? (
          <div className="rounded-2xl border border-[#DADCE0] bg-white p-8 text-center">
            <h1 className="font-display text-xl font-bold">Booking page unavailable</h1>
            <p className="mt-2 text-sm text-[#62666D]">
              This appointment link is not active yet. Please contact the clinic directly.
            </p>
          </div>
        ) : confirmed ? (
          <div className="rounded-2xl border-2 border-[#FFD426] bg-white p-7 text-center shadow-sm">
            <CheckCircle2 className="mx-auto size-12 text-[#15803D]" aria-hidden="true" />
            <h1 className="mt-3 font-display text-2xl font-bold">Appointment confirmed!</h1>
            <p className="mt-1 text-sm text-[#4E535B]">{confirmed.clinicName}</p>
            <div className="mt-5 space-y-2 rounded-xl border border-[#E4E7EB] bg-[#F8F9FA] p-4 text-left text-sm">
              <div className="flex justify-between">
                <span className="text-[#62666D]">Booking ID</span>
                <span className="font-mono font-bold text-[#17181A]">{confirmed.bookingCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#62666D]">Doctor</span>
                <span className="font-semibold">
                  {confirmed.providerName} ({confirmed.department})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#62666D]">Time</span>
                <span className="font-semibold">
                  {new Intl.DateTimeFormat("en-IN", {
                    timeZone: confirmed.timezone,
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  }).format(new Date(confirmed.slotStart))}
                </span>
              </div>
            </div>
            <p className="mt-4 text-xs text-[#62666D]">
              {confirmed.whatsappConfirmed
                ? "Confirmation sent to your WhatsApp number. Reply STOP anytime to opt out."
                : "Please save your Booking ID above for reception check-in."}
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmed(null);
                setSlotIso("");
                setReason("");
              }}
              className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-[#CFD4DC] bg-white px-5 text-xs font-semibold hover:bg-[#F4F5F6]"
            >
              Book another appointment
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-2xl border border-[#DADCE0] bg-white p-6 shadow-sm"
          >
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight">{clinic.name}</h1>
              <p className="mt-1 text-xs text-[#62666D]">
                Pick a doctor, date, and open time slot below.
              </p>
            </div>

            {clinic.disclaimer ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-3 text-xs leading-relaxed text-[#991B1B]">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{clinic.disclaimer}</span>
              </div>
            ) : null}

            {/* 1. Doctor selector */}
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#17181A]">
                <Stethoscope className="size-3.5" aria-hidden="true" />
                <span>1. Choose doctor</span>
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {providers.map((p) => {
                  const selected = p.id === providerId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setProviderId(p.id)}
                      className={cn(
                        "rounded-xl border p-3 text-left transition-all",
                        selected
                          ? "border-[#E6BE1A] bg-[#FFF8DC]/80 ring-1 ring-[#FFD426]"
                          : "border-[#DADCE0] bg-white hover:border-[#17181A]/40",
                      )}
                    >
                      <p className="text-sm font-bold text-[#17181A]">{p.name}</p>
                      <p className="text-[11px] text-[#4E535B]">
                        {p.department} · {p.slot_duration_minutes} min
                        {p.fee_inr != null ? ` · ₹${p.fee_inr}` : ""}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Date + slots */}
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#17181A]">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                <span>2. Choose date &amp; time slot</span>
              </label>
              <input
                type="date"
                required
                min={defaultDate()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-[#CFD4DC] bg-white px-3 text-sm"
              />
              {slotsLoading ? (
                <p className="text-xs text-[#62666D]">Checking open slots...</p>
              ) : slots.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[#DADCE0] p-3 text-xs text-[#62666D]">
                  No slots open on this date. Please pick another day.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {slots.map((slot) => (
                    <button
                      key={slot.startIso}
                      type="button"
                      onClick={() => setSlotIso(slot.startIso)}
                      className={cn(
                        "inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold transition-colors",
                        slotIso === slot.startIso
                          ? "border-[#17181A] bg-[#FFD426] text-[#17181A]"
                          : "border-[#CFD4DC] bg-white text-[#17181A] hover:bg-[#F4F5F6]",
                      )}
                    >
                      <Clock className="size-3" aria-hidden="true" />
                      <span>{slot.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Patient info */}
            <div className="space-y-3 text-xs">
              <p className="font-bold text-[#17181A]">3. Patient details</p>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="h-10 w-full rounded-lg border border-[#CFD4DC] bg-white px-3 text-sm"
              />
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="WhatsApp number (e.g. 9876543210)"
                className="h-10 w-full rounded-lg border border-[#CFD4DC] bg-white px-3 text-sm"
              />
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Reason for visit (optional, keep brief)"
                className="h-10 w-full rounded-lg border border-[#CFD4DC] bg-white px-3 text-sm"
              />
              <label className="flex items-start gap-2 leading-relaxed text-[#4E535B]">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I consent to receive appointment confirmation and reminder updates on WhatsApp.
                  Reply <strong>STOP</strong> anytime to opt out.
                </span>
              </label>
            </div>

            {error ? (
              <p className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#DC2626]">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting || !slotIso}
              className="flex h-11 w-full items-center justify-center rounded-lg border border-[#E5B800] bg-[#FFD426] text-sm font-bold text-[#17181A] transition-colors hover:bg-[#F2C313] disabled:opacity-50"
            >
              {submitting ? "Confirming..." : "Confirm appointment"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
