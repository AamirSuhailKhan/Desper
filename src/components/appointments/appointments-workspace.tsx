"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Loader2,
  Plus,
  Send,
  Share2,
  Stethoscope,
  UserCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  buildRescheduleWhatsAppUrl,
  computeShowUpStats,
} from "@/lib/appointments/recovery";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ProviderRow {
  id: string;
  name: string;
  department: string;
  slot_duration_minutes: number;
  fee_inr: number | null;
  working_days: number[];
  day_start_time: string;
  day_end_time: string;
  break_start_time: string | null;
  break_end_time: string | null;
  is_active: boolean;
}

interface AppointmentRow {
  id: string;
  provider_id: string;
  contact_id: string | null;
  patient_name: string;
  patient_phone: string;
  reason: string | null;
  source: string;
  slot_start: string;
  slot_end: string;
  status: "pending" | "confirmed" | "rescheduled" | "completed" | "cancelled" | "no_show";
  booking_code: string;
  confirmation_sent_at: string | null;
  reminder_sent_at: string | null;
  notes: string | null;
  appointment_providers:
    | { id: string; name: string; department: string; slot_duration_minutes: number }
    | null;
}

interface WaitlistRow {
  id: string;
  provider_id: string | null;
  patient_name: string;
  patient_phone: string;
  preferred_date: string | null;
  reason: string | null;
  status: string;
  offered_slot_start: string | null;
  appointment_providers: { id: string; name: string; department: string } | null;
}

interface DailyReportPreview {
  dateStr: string;
  clinicName: string;
  bookedCount: number;
  cancelledCount: number;
  upcomingCount: number;
  availableSlotsCount: number;
  waitlistWaitingCount: number;
  hourlyBreakdown: Array<{ hour: number; label: string; count: number }>;
}

interface BookingSettings {
  public_slug: string;
  clinic_name: string;
  timezone: string;
  booking_enabled: boolean;
  reminder_hours_before: number;
  confirmation_template_name: string | null;
  reminder_template_name: string | null;
  template_language: string;
  disclaimer: string;
  whatsapp_booking_enabled?: boolean;
  daily_report_enabled?: boolean;
  daily_report_hour?: number;
  daily_report_email?: string | null;
  daily_report_whatsapp_phone?: string | null;
}

interface OpenSlot {
  startIso: string;
  endIso: string;
  label: string;
}

const WEEKDAYS = [
  { id: 1, label: "Mon" },
  { id: 2, label: "Tue" },
  { id: 3, label: "Wed" },
  { id: 4, label: "Thu" },
  { id: 5, label: "Fri" },
  { id: 6, label: "Sat" },
  { id: 0, label: "Sun" },
];

const STATUS_BADGE: Record<AppointmentRow["status"], string> = {
  pending: "border-[#F2C313] bg-[#FFF8DC] text-[#17181A]",
  confirmed: "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D]",
  rescheduled: "border-[#BAE6FD] bg-[#F0F9FF] text-[#0369A1]",
  completed: "border-[#DADCE0] bg-[#F4F5F6] text-[#17181A]",
  cancelled: "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]",
  no_show: "border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]",
};

function todayDateInput(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function fmtWhen(iso: string, tz: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: tz,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));
}

export function AppointmentsWorkspace() {
  const [tab, setTab] = useState<"schedule" | "waitlist" | "report" | "providers" | "settings">("schedule");
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState<ProviderRow[]>([]);
  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [waitlist, setWaitlist] = useState<WaitlistRow[]>([]);
  const [dailyReport, setDailyReport] = useState<DailyReportPreview | null>(null);
  const [waitName, setWaitName] = useState("");
  const [waitPhone, setWaitPhone] = useState("");
  const [waitDate, setWaitDate] = useState("");
  const [waitProviderId, setWaitProviderId] = useState("");
  const [waitReason, setWaitReason] = useState("");
  const [waitSaving, setWaitSaving] = useState(false);
  const [settings, setSettings] = useState<BookingSettings>({
    public_slug: "my-clinic",
    clinic_name: "My Clinic",
    timezone: "Asia/Kolkata",
    booking_enabled: true,
    reminder_hours_before: 24,
    confirmation_template_name: "",
    reminder_template_name: "",
    template_language: "en",
    disclaimer:
      "For medical emergencies, call emergency services immediately — do not wait for WhatsApp confirmation.",
    whatsapp_booking_enabled: true,
    daily_report_enabled: true,
    daily_report_hour: 8,
    daily_report_email: "",
    daily_report_whatsapp_phone: "",
  });

  // Filters
  const [filterDate, setFilterDate] = useState<string>("");
  const [filterProvider, setFilterProvider] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");

  // Book appointment modal
  const [bookOpen, setBookOpen] = useState(false);
  const [sendingReminders, setSendingReminders] = useState(false);
  const [sendingRecoveryId, setSendingRecoveryId] = useState<string | null>(null);
  const [bookProviderId, setBookProviderId] = useState("");
  const [bookDate, setBookDate] = useState(todayDateInput);
  const [bookSlots, setBookSlots] = useState<OpenSlot[]>([]);
  const [bookSlotIso, setBookSlotIso] = useState("");
  const [bookName, setBookName] = useState("");
  const [bookPhone, setBookPhone] = useState("");
  const [bookReason, setBookReason] = useState("");
  const [bookSendWa, setBookSendWa] = useState(true);
  const [bookSaving, setBookSaving] = useState(false);

  // Add doctor form
  const [provName, setProvName] = useState("");
  const [provDept, setProvDept] = useState("General OPD");
  const [provDur, setProvDur] = useState(30);
  const [provFee, setProvFee] = useState("500");
  const [provStart, setProvStart] = useState("09:00");
  const [provEnd, setProvEnd] = useState("17:00");
  const [provBreakStart, setProvBreakStart] = useState("13:00");
  const [provBreakEnd, setProvBreakEnd] = useState("14:00");
  const [provDays, setProvDays] = useState<number[]>([1, 2, 3, 4, 5, 6]);
  const [provSaving, setProvSaving] = useState(false);

  const [settingsSaving, setSettingsSaving] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (filterDate) qs.set("date", filterDate);
      if (filterProvider) qs.set("providerId", filterProvider);
      if (filterStatus) qs.set("status", filterStatus);

      const [aptRes, provRes, setRes, waitRes, repRes] = await Promise.all([
        fetch(`/api/appointments?${qs.toString()}`),
        fetch("/api/appointments/providers"),
        fetch("/api/appointments/settings"),
        fetch("/api/appointments/waitlist"),
        fetch("/api/appointments/daily-report"),
      ]);

      if (aptRes.ok) {
        const d = await aptRes.json();
        setAppointments(d.appointments ?? []);
      }
      if (provRes.ok) {
        const d = await provRes.json();
        const list: ProviderRow[] = d.providers ?? [];
        setProviders(list);
        if (!bookProviderId && list.length > 0) {
          setBookProviderId(list[0].id);
        }
      }
      if (setRes.ok) {
        const d = await setRes.json();
        if (d.settings) setSettings(d.settings);
      }
      if (waitRes.ok) {
        const d = await waitRes.json();
        setWaitlist(d.waitlist ?? []);
      }
      if (repRes.ok) {
        const d = await repRes.json();
        setDailyReport(d.report ?? null);
      }
    } catch {
      toast.error("Could not load appointments — check database migration 084.");
    } finally {
      setLoading(false);
    }
  }, [filterDate, filterProvider, filterStatus, bookProviderId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  // Fetch live slots whenever modal opens / provider or date changes
  useEffect(() => {
    if (!bookOpen || !bookProviderId || !bookDate) return;
    let cancelled = false;
    setBookSlotIso("");
    fetch(`/api/appointments/slots?providerId=${bookProviderId}&date=${bookDate}`)
      .then((r) => (r.ok ? r.json() : { slots: [] }))
      .then((d) => {
        if (!cancelled) setBookSlots(d.slots ?? []);
      })
      .catch(() => {
        if (!cancelled) setBookSlots([]);
      });
    return () => {
      cancelled = true;
    };
  }, [bookOpen, bookProviderId, bookDate]);

  const recoveryStats = useMemo(
    () => computeShowUpStats(appointments, providers),
    [appointments, providers],
  );

  const bookingUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/book/${settings.public_slug}`
      : `/book/${settings.public_slug}`;

  const handleCopyBookingLink = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(bookingUrl).then(() => {
      setCopiedLink(true);
      toast.success("Patient booking link copied!");
      window.setTimeout(() => setCopiedLink(false), 1800);
    });
  };

  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Book your appointment at ${settings.clinic_name} here: ${bookingUrl}`,
  )}`;

  async function handleSendDueReminders() {
    setSendingReminders(true);
    try {
      const res = await fetch("/api/appointments/reminders/send-due", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Could not send reminders right now.");
        return;
      }
      if (data.sent > 0) {
        toast.success(`Sent ${data.sent} appointment reminder${data.sent > 1 ? "s" : ""}.`);
        void loadAll();
      } else if (data.checked === 0) {
        toast.info("No upcoming reminders are due right now.");
      } else {
        toast.info(
          `Checked ${data.checked}: ${data.skippedOptedOut ?? 0} opted out, ${data.failed ?? 0} skipped (check WhatsApp setup).`,
        );
      }
    } finally {
      setSendingReminders(false);
    }
  }

  async function handleCreateAppointment(e: React.FormEvent) {
    e.preventDefault();
    if (!bookProviderId || !bookSlotIso) {
      toast.error("Please select a doctor and an available time slot.");
      return;
    }
    setBookSaving(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: bookProviderId,
          patientName: bookName,
          patientPhone: bookPhone,
          slotStart: bookSlotIso,
          reason: bookReason || null,
          sendConfirmation: bookSendWa,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to book appointment");
        return;
      }
      toast.success(
        data.notification?.sent
          ? `Booked (${data.appointment.booking_code}) & sent WhatsApp confirmation!`
          : `Booked (${data.appointment.booking_code})!`,
      );
      setBookOpen(false);
      setBookName("");
      setBookPhone("");
      setBookReason("");
      setBookSlotIso("");
      void loadAll();
    } finally {
      setBookSaving(false);
    }
  }

  async function handleSendRecoveryNudge(id: string) {
    setSendingRecoveryId(id);
    try {
      const res = await fetch(`/api/appointments/${id}/send-recovery`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || "Could not send recovery nudge.");
        return;
      }
      if (data.sent) {
        toast.success("Sent WhatsApp reschedule nudge!");
      } else if (data.skippedReason === "opted_out") {
        toast.info("Skipped — this contact opted out (STOP).");
      } else if (data.skippedReason === "no_whatsapp_config") {
        toast.info("Connect WhatsApp in Settings to send automatically, or use Rebook via WhatsApp.");
      } else {
        toast.error("WhatsApp send failed — try Rebook via WhatsApp.");
      }
    } finally {
      setSendingRecoveryId(null);
    }
  }

  async function handleStatusChange(id: string, status: AppointmentRow["status"]) {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Could not update status");
      return;
    }
    if (status === "cancelled" && data.waitlist?.notified > 0) {
      toast.success(
        `Cancelled — notified ${data.waitlist.notified} waitlisted patient${data.waitlist.notified === 1 ? "" : "s"}!`,
      );
    } else {
      toast.success(`Marked as ${status.replace("_", " ")}`);
    }
    void loadAll();
  }

  async function handleAddWaitlist(e: React.FormEvent) {
    e.preventDefault();
    setWaitSaving(true);
    try {
      const res = await fetch("/api/appointments/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName: waitName,
          patientPhone: waitPhone,
          providerId: waitProviderId || null,
          preferredDate: waitDate || null,
          reason: waitReason || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not add to waitlist");
        return;
      }
      toast.success(`Added ${waitName} to smart waitlist!`);
      setWaitName("");
      setWaitPhone("");
      setWaitDate("");
      setWaitReason("");
      void loadAll();
    } finally {
      setWaitSaving(false);
    }
  }

  async function handleRemoveWaitlist(id: string) {
    const res = await fetch(`/api/appointments/waitlist/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Could not remove waitlist entry");
      return;
    }
    toast.success("Removed from waitlist");
    void loadAll();
  }

  async function handleAddProvider(e: React.FormEvent) {
    e.preventDefault();
    setProvSaving(true);
    try {
      const res = await fetch("/api/appointments/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: provName,
          department: provDept,
          slotDurationMinutes: provDur,
          feeInr: provFee.trim() ? Number(provFee) : null,
          workingDays: provDays,
          dayStartTime: provStart,
          dayEndTime: provEnd,
          breakStartTime: provBreakStart || null,
          breakEndTime: provBreakEnd || null,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not add doctor");
        return;
      }
      toast.success(`Added ${provName}`);
      setProvName("");
      void loadAll();
    } finally {
      setProvSaving(false);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSettingsSaving(true);
    try {
      const res = await fetch("/api/appointments/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          publicSlug: settings.public_slug,
          clinicName: settings.clinic_name,
          timezone: settings.timezone,
          bookingEnabled: settings.booking_enabled,
          reminderHoursBefore: Number(settings.reminder_hours_before),
          confirmationTemplateName: settings.confirmation_template_name || null,
          reminderTemplateName: settings.reminder_template_name || null,
          templateLanguage: settings.template_language || "en",
          disclaimer: settings.disclaimer,
          whatsappBookingEnabled: settings.whatsapp_booking_enabled ?? true,
          dailyReportEnabled: settings.daily_report_enabled ?? true,
          dailyReportHour: Number(settings.daily_report_hour ?? 8),
          dailyReportEmail: settings.daily_report_email || "",
          dailyReportWhatsappPhone: settings.daily_report_whatsapp_phone || "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not save settings");
        return;
      }
      setSettings(data.settings);
      toast.success("Booking settings saved!");
    } finally {
      setSettingsSaving(false);
    }
  }

  const toggleWorkingDay = (dayId: number) => {
    setProvDays((prev) =>
      prev.includes(dayId)
        ? prev.length > 1
          ? prev.filter((d) => d !== dayId)
          : prev
        : [...prev, dayId],
    );
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 md:flex-row md:items-end">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Appointments
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Manage clinic doctors, salon stylists, wellness consultations, or test-drive slots with
            double-booking protection and WhatsApp reminders.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={sendingReminders}
            onClick={() => void handleSendDueReminders()}
            className="gap-1.5"
          >
            {sendingReminders ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Send className="size-3.5" aria-hidden="true" />
            )}
            <span>Send due reminders</span>
          </Button>
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-muted"
          >
            <Share2 className="size-3.5" aria-hidden="true" />
            <span>Share on WhatsApp</span>
          </a>
          <Button variant="outline" size="sm" onClick={handleCopyBookingLink} className="gap-1.5">
            {copiedLink ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            <span>Copy booking link</span>
          </Button>
          <Link
            href={`/book/${settings.public_slug}`}
            target="_blank"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-foreground hover:bg-surface-muted"
          >
            <span>Open link</span>
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </Link>
          <Button size="sm" onClick={() => setBookOpen(true)} className="gap-1.5">
            <Plus className="size-3.5" />
            <span>Book appointment</span>
          </Button>
        </div>
      </div>

      {/* KPI Strip — Show-Up & No-Show Revenue Protection */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span>Show-up rate</span>
            <CalendarDays className="size-3.5" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-foreground tabular-nums">
            {recoveryStats.showUpRatePct !== null
              ? `${recoveryStats.showUpRatePct}%`
              : "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-text-secondary">
            {recoveryStats.total} shown
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span>Active / Confirmed</span>
            <UserCheck className="size-3.5" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-foreground tabular-nums">
            {recoveryStats.activeCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span>Completed</span>
            <Check className="size-3.5" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-foreground tabular-nums">
            {recoveryStats.completedCount}
          </p>
          {recoveryStats.completedFeeInr > 0 && (
            <p className="mt-0.5 text-[11px] font-medium text-status-good tabular-nums">
              ₹{recoveryStats.completedFeeInr.toLocaleString("en-IN")} fee value
            </p>
          )}
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center justify-between text-xs text-text-secondary">
            <span>No-shows</span>
            <Clock className="size-3.5" aria-hidden="true" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-foreground tabular-nums">
            {recoveryStats.noShowCount}
          </p>
          <p className="mt-0.5 text-[11px] text-text-secondary tabular-nums">
            {recoveryStats.atRiskFeeInr > 0
              ? `₹${recoveryStats.atRiskFeeInr.toLocaleString("en-IN")} at risk`
              : `${recoveryStats.cancelledCount} cancelled`}
          </p>
        </div>
      </div>

      {recoveryStats.noShowCount > 0 && filterStatus !== "no_show" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-warning/40 bg-warning/10 px-4 py-3 text-xs">
          <p className="text-foreground">
            <strong>
              {recoveryStats.noShowCount} missed slot{recoveryStats.noShowCount === 1 ? "" : "s"}
            </strong>{" "}
            ready for recovery
            {recoveryStats.atRiskFeeInr > 0
              ? ` (~₹${recoveryStats.atRiskFeeInr.toLocaleString("en-IN")} recoverable fee value)`
              : ""}
            . Send a polite reschedule link in one click.
          </p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setTab("schedule");
              setFilterStatus("no_show");
            }}
          >
            Recover no-shows
          </Button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-border text-sm font-medium">
        {(
          [
            { id: "schedule", label: "Schedule" },
            {
              id: "waitlist",
              label: `Waitlist (${waitlist.filter((w) => w.status === "waiting" || w.status === "offered").length})`,
            },
            { id: "report", label: "Daily report" },
            { id: "providers", label: `Doctors & hours (${providers.length})` },
            { id: "settings", label: "Booking settings" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "border-b-2 px-4 py-2.5 transition-colors",
              tab === item.id
                ? "border-primary text-foreground"
                : "border-transparent text-text-secondary hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* SCHEDULE TAB */}
      {tab === "schedule" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-surface p-3">
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs text-foreground"
            />
            <Button variant="outline" size="sm" onClick={() => setFilterDate(todayDateInput())}>
              Today
            </Button>
            {filterDate ? (
              <Button variant="ghost" size="sm" onClick={() => setFilterDate("")}>
                All dates
              </Button>
            ) : null}
            <select
              value={filterProvider}
              onChange={(e) => setFilterProvider(e.target.value)}
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs text-foreground"
            >
              <option value="">All doctors</option>
              {providers.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.department})
                </option>
              ))}
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs text-foreground"
            >
              <option value="">All statuses</option>
              <option value="confirmed">Confirmed</option>
              <option value="rescheduled">Rescheduled</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="no_show">No-show</option>
            </select>
          </div>

          {loading ? (
            <div className="rounded-xl border border-border bg-surface p-8 text-center text-sm text-text-secondary">
              Loading appointments...
            </div>
          ) : providers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center">
              <Stethoscope className="mx-auto size-8 text-text-tertiary" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-foreground">
                Add your first doctor or department
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Set consultation hours and slot duration so patients can book directly.
              </p>
              <Button size="sm" className="mt-4" onClick={() => setTab("providers")}>
                Add doctor
              </Button>
            </div>
          ) : appointments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-text-secondary">
              No appointments match the current filters. Click{" "}
              <strong className="text-foreground">Book appointment</strong> or share your booking
              link.
            </div>
          ) : (
            <div className="space-y-2.5">
              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-surface p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-foreground">
                        {apt.booking_code}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase",
                          STATUS_BADGE[apt.status],
                        )}
                      >
                        {apt.status.replace("_", " ")}
                      </span>
                      <span className="text-xs text-text-secondary">
                        {fmtWhen(apt.slot_start, settings.timezone)}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {apt.patient_name}{" "}
                      <span className="font-normal text-text-secondary">
                        · +{apt.patient_phone}
                      </span>
                    </p>
                    <p className="text-xs text-text-secondary">
                      {apt.appointment_providers?.name || "Doctor"} (
                      {apt.appointment_providers?.department || "OPD"})
                      {apt.reason ? ` · ${apt.reason}` : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {apt.status === "no_show" || apt.status === "cancelled" ? (
                      <>
                        <a
                          href={buildRescheduleWhatsAppUrl({
                            patientName: apt.patient_name,
                            patientPhone: apt.patient_phone,
                            clinicName: settings.clinic_name,
                            providerName: apt.appointment_providers?.name || "our team",
                            slotLabel: fmtWhen(apt.slot_start, settings.timezone),
                            bookingUrl,
                          })}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground hover:bg-surface-muted"
                        >
                          <Share2 className="size-3" aria-hidden="true" />
                          <span>Rebook via WhatsApp</span>
                        </a>
                        <Button
                          variant="default"
                          size="sm"
                          disabled={sendingRecoveryId === apt.id}
                          onClick={() => void handleSendRecoveryNudge(apt.id)}
                          className="gap-1"
                        >
                          {sendingRecoveryId === apt.id ? (
                            <Loader2 className="size-3 animate-spin" />
                          ) : (
                            <Send className="size-3" aria-hidden="true" />
                          )}
                          <span>Send nudge</span>
                        </Button>
                      </>
                    ) : apt.status !== "completed" ? (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStatusChange(apt.id, "completed")}
                        >
                          Complete
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStatusChange(apt.id, "no_show")}
                        >
                          No-show
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-danger"
                          onClick={() => handleStatusChange(apt.id, "cancelled")}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}

      {/* WAITLIST TAB */}
      {tab === "waitlist" ? (
        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.25fr]">
          <form
            onSubmit={handleAddWaitlist}
            className="space-y-3 rounded-xl border border-border bg-surface p-5 text-xs"
          >
            <div>
              <h2 className="font-display text-base font-bold text-foreground">
                Add to Smart Waitlist
              </h2>
              <p className="mt-1 text-text-secondary">
                When a booked slot is cancelled, waiting patients get a WhatsApp alert automatically. First reply <strong>YES</strong> books it atomically.
              </p>
            </div>
            <label className="block space-y-1">
              <span className="font-medium text-foreground">Patient name</span>
              <input
                required
                value={waitName}
                onChange={(e) => setWaitName(e.target.value)}
                placeholder="Neha Kapoor"
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium text-foreground">WhatsApp number</span>
              <input
                required
                value={waitPhone}
                onChange={(e) => setWaitPhone(e.target.value)}
                placeholder="+91 9876543210"
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="font-medium text-foreground">Doctor (optional)</span>
                <select
                  value={waitProviderId}
                  onChange={(e) => setWaitProviderId(e.target.value)}
                  className="h-9 w-full rounded-md border border-border bg-background px-2 text-xs"
                >
                  <option value="">Any doctor</option>
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-foreground">Preferred date</span>
                <input
                  type="date"
                  value={waitDate}
                  onChange={(e) => setWaitDate(e.target.value)}
                  className="h-9 w-full rounded-md border border-border bg-background px-2 text-xs"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="font-medium text-foreground">Reason (optional)</span>
              <input
                value={waitReason}
                onChange={(e) => setWaitReason(e.target.value)}
                placeholder="Follow-up visit"
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              />
            </label>
            <Button type="submit" disabled={waitSaving} className="w-full">
              {waitSaving ? "Adding..." : "Add to waitlist"}
            </Button>
          </form>

          <div className="space-y-2.5">
            {waitlist.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-xs text-text-secondary">
                No patients on the waitlist yet. Add patients who want earlier cancelled slots.
              </div>
            ) : (
              waitlist.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">{w.patient_name}</span>
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase",
                          w.status === "booked"
                            ? "border-[#BBF7D0] bg-[#ECFDF3] text-[#15803D]"
                            : w.status === "offered"
                              ? "border-[#F2C313] bg-[#FFF8DC] text-[#17181A]"
                              : "border-[#DADCE0] bg-[#F4F5F6] text-[#4E535B]",
                        )}
                      >
                        {w.status.replace("_", " ")}
                      </span>
                    </div>
                    <p className="text-text-secondary">
                      +{w.patient_phone} · {w.appointment_providers?.name || "Any doctor"}
                      {w.preferred_date ? ` · ${w.preferred_date}` : " · Next open slot"}
                    </p>
                  </div>
                  {(w.status === "waiting" || w.status === "offered") && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-danger"
                      onClick={() => void handleRemoveWaitlist(w.id)}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}

      {/* DAILY REPORT TAB */}
      {tab === "report" ? (
        <div className="max-w-3xl space-y-5 rounded-xl border border-border bg-surface p-6">
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              Daily Clinic Owner Report {dailyReport ? `— ${dailyReport.dateStr}` : ""}
            </h2>
            <p className="mt-1 text-xs text-text-secondary">
              Automatically emailed or sent on WhatsApp every morning at your configured hour (default 8:00 AM).
            </p>
          </div>
          {!dailyReport ? (
            <p className="text-xs text-text-secondary">Loading today&apos;s summary...</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {[
                  { label: "Booked", value: dailyReport.bookedCount },
                  { label: "Upcoming", value: dailyReport.upcomingCount },
                  { label: "Open slots", value: dailyReport.availableSlotsCount },
                  { label: "Cancelled", value: dailyReport.cancelledCount },
                  { label: "Waitlist", value: dailyReport.waitlistWaitingCount },
                ].map((m) => (
                  <div key={m.label} className="rounded-lg border border-border bg-background p-3 text-center">
                    <p className="font-display text-2xl font-bold tabular-nums text-foreground">
                      {m.value}
                    </p>
                    <p className="text-[11px] text-text-secondary">{m.label}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-foreground">Appointments by Hour</h3>
                <div className="space-y-1.5">
                  {dailyReport.hourlyBreakdown.map((h) => {
                    const max = Math.max(1, ...dailyReport.hourlyBreakdown.map((x) => x.count));
                    const pct = Math.round((h.count / max) * 100);
                    return (
                      <div key={h.hour} className="flex items-center gap-3 text-xs">
                        <span className="w-12 shrink-0 text-text-secondary tabular-nums">
                          {h.label}
                        </span>
                        <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-[width] duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-6 text-right font-semibold tabular-nums text-foreground">
                          {h.count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      ) : null}

      {/* PROVIDERS TAB */}
      {tab === "providers" ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
          <form
            onSubmit={handleAddProvider}
            className="space-y-4 rounded-xl border border-border bg-surface p-5"
          >
            <h2 className="font-display text-base font-bold text-foreground">
              Add doctor / department
            </h2>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-medium text-foreground">Doctor name</span>
                <input
                  required
                  value={provName}
                  onChange={(e) => setProvName(e.target.value)}
                  placeholder="Dr. Asha Verma"
                  className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-medium text-foreground">Department</span>
                  <input
                    required
                    value={provDept}
                    onChange={(e) => setProvDept(e.target.value)}
                    placeholder="Cardiology"
                    className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-foreground">Fee (₹ optional)</span>
                  <input
                    type="number"
                    min={0}
                    value={provFee}
                    onChange={(e) => setProvFee(e.target.value)}
                    className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="block space-y-1">
                  <span className="font-medium text-foreground">Slot min</span>
                  <select
                    value={provDur}
                    onChange={(e) => setProvDur(Number(e.target.value))}
                    className="h-9 w-full rounded-md border border-border bg-background px-2 text-xs"
                  >
                    {[10, 15, 20, 30, 45, 60].map((m) => (
                      <option key={m} value={m}>
                        {m} min
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-foreground">Start</span>
                  <input
                    type="time"
                    value={provStart}
                    onChange={(e) => setProvStart(e.target.value)}
                    className="h-9 w-full rounded-md border border-border bg-background px-2 text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-foreground">End</span>
                  <input
                    type="time"
                    value={provEnd}
                    onChange={(e) => setProvEnd(e.target.value)}
                    className="h-9 w-full rounded-md border border-border bg-background px-2 text-xs"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-medium text-foreground">Break start</span>
                  <input
                    type="time"
                    value={provBreakStart}
                    onChange={(e) => setProvBreakStart(e.target.value)}
                    className="h-9 w-full rounded-md border border-border bg-background px-2 text-xs"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-foreground">Break end</span>
                  <input
                    type="time"
                    value={provBreakEnd}
                    onChange={(e) => setProvBreakEnd(e.target.value)}
                    className="h-9 w-full rounded-md border border-border bg-background px-2 text-xs"
                  />
                </label>
              </div>
              <div className="space-y-1.5">
                <span className="font-medium text-foreground">Working days</span>
                <div className="flex flex-wrap gap-1.5">
                  {WEEKDAYS.map((day) => {
                    const active = provDays.includes(day.id);
                    return (
                      <button
                        key={day.id}
                        type="button"
                        onClick={() => toggleWorkingDay(day.id)}
                        className={cn(
                          "rounded-md border px-2.5 py-1 text-[11px] font-semibold",
                          active
                            ? "border-[#17181A] bg-[#FFD426] text-[#17181A]"
                            : "border-border bg-background text-text-secondary",
                        )}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <Button type="submit" disabled={provSaving} className="w-full">
              {provSaving ? "Saving..." : "Add doctor"}
            </Button>
          </form>

          <div className="space-y-3">
            {providers.map((p) => (
              <div key={p.id} className="rounded-xl border border-border bg-surface p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-foreground">{p.name}</p>
                    <p className="text-xs text-text-secondary">
                      {p.department} · {p.slot_duration_minutes} min slots
                      {p.fee_inr != null ? ` · ₹${p.fee_inr}` : ""}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold",
                      p.is_active
                        ? "bg-[#ECFDF3] text-[#15803D]"
                        : "bg-surface-muted text-text-tertiary",
                    )}
                  >
                    {p.is_active ? "Active" : "Paused"}
                  </span>
                </div>
                <p className="mt-2 text-xs text-text-secondary">
                  Hours: {p.day_start_time.slice(0, 5)}–{p.day_end_time.slice(0, 5)}
                  {p.break_start_time && p.break_end_time
                    ? ` (break ${p.break_start_time.slice(0, 5)}–${p.break_end_time.slice(0, 5)})`
                    : ""}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* SETTINGS TAB */}
      {tab === "settings" ? (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-2xl space-y-4 rounded-xl border border-border bg-surface p-6 text-xs"
        >
          <h2 className="font-display text-base font-bold text-foreground">
            Public booking link &amp; WhatsApp reminders
          </h2>
          <label className="block space-y-1">
            <span className="font-medium text-foreground">Hospital / Clinic Name</span>
            <input
              required
              value={settings.clinic_name}
              onChange={(e) => setSettings({ ...settings, clinic_name: e.target.value })}
              className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </label>
          <label className="block space-y-1">
            <span className="font-medium text-foreground">Public Booking Slug</span>
            <div className="flex items-center gap-2">
              <span className="text-text-secondary">/book/</span>
              <input
                required
                value={settings.public_slug}
                onChange={(e) =>
                  setSettings({ ...settings, public_slug: e.target.value.toLowerCase() })
                }
                className="h-9 flex-1 rounded-md border border-border bg-background px-3 font-mono text-sm"
              />
            </div>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-medium text-foreground">Timezone</span>
              <input
                value={settings.timezone}
                onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium text-foreground">Reminder lead (hours before)</span>
              <input
                type="number"
                min={1}
                max={72}
                value={settings.reminder_hours_before}
                onChange={(e) =>
                  setSettings({ ...settings, reminder_hours_before: Number(e.target.value) })
                }
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              />
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-medium text-foreground">Confirmation Meta template (opt.)</span>
              <input
                value={settings.confirmation_template_name ?? ""}
                onChange={(e) =>
                  setSettings({ ...settings, confirmation_template_name: e.target.value })
                }
                placeholder="apt_confirmation"
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium text-foreground">Reminder Meta template (opt.)</span>
              <input
                value={settings.reminder_template_name ?? ""}
                onChange={(e) =>
                  setSettings({ ...settings, reminder_template_name: e.target.value })
                }
                placeholder="apt_reminder"
                className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="font-medium text-foreground">Non-emergency disclaimer</span>
            <textarea
              rows={2}
              value={settings.disclaimer}
              onChange={(e) => setSettings({ ...settings, disclaimer: e.target.value })}
              className="w-full rounded-md border border-border bg-background p-2.5 text-sm"
            />
          </label>
          <label className="flex items-center gap-2 font-medium text-foreground">
            <input
              type="checkbox"
              checked={settings.booking_enabled}
              onChange={(e) => setSettings({ ...settings, booking_enabled: e.target.checked })}
            />
            <span>Enable public patient booking page</span>
          </label>
          <div className="space-y-3 border-t border-border pt-4">
            <h3 className="text-xs font-semibold text-foreground">
              In-Chat WhatsApp Booking &amp; Daily Owner Report
            </h3>
            <label className="flex items-center gap-2 font-medium text-foreground">
              <input
                type="checkbox"
                checked={settings.whatsapp_booking_enabled ?? true}
                onChange={(e) =>
                  setSettings({ ...settings, whatsapp_booking_enabled: e.target.checked })
                }
              />
              <span>Enable in-chat WhatsApp booking, reschedule, cancel &amp; waitlist YES auto-reply</span>
            </label>
            <label className="flex items-center gap-2 font-medium text-foreground">
              <input
                type="checkbox"
                checked={settings.daily_report_enabled ?? true}
                onChange={(e) =>
                  setSettings({ ...settings, daily_report_enabled: e.target.checked })
                }
              />
              <span>Send daily clinic owner summary automatically</span>
            </label>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="block space-y-1">
                <span className="font-medium text-foreground">Report hour (0–23)</span>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={settings.daily_report_hour ?? 8}
                  onChange={(e) =>
                    setSettings({ ...settings, daily_report_hour: Number(e.target.value) })
                  }
                  className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-foreground">Owner email (opt.)</span>
                <input
                  type="email"
                  value={settings.daily_report_email ?? ""}
                  onChange={(e) =>
                    setSettings({ ...settings, daily_report_email: e.target.value })
                  }
                  placeholder="owner@clinic.com"
                  className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="font-medium text-foreground">Owner WhatsApp (opt.)</span>
                <input
                  value={settings.daily_report_whatsapp_phone ?? ""}
                  onChange={(e) =>
                    setSettings({ ...settings, daily_report_whatsapp_phone: e.target.value })
                  }
                  placeholder="+919876543210"
                  className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                />
              </label>
            </div>
          </div>
          <Button type="submit" disabled={settingsSaving}>
            {settingsSaving ? "Saving..." : "Save settings"}
          </Button>
        </form>
      ) : null}

      {/* BOOK APPOINTMENT MODAL */}
      {bookOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-foreground">
                Book patient appointment
              </h2>
              <button
                type="button"
                aria-label="Close booking dialog"
                onClick={() => setBookOpen(false)}
                className="rounded-md p-1 text-text-secondary hover:bg-surface-muted"
              >
                <X className="size-4" />
              </button>
            </div>
            <form onSubmit={handleCreateAppointment} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-medium text-foreground">Doctor</span>
                  <select
                    required
                    value={bookProviderId}
                    onChange={(e) => setBookProviderId(e.target.value)}
                    className="h-9 w-full rounded-md border border-border bg-background px-2 text-xs"
                  >
                    <option value="">Select doctor</option>
                    {providers
                      .filter((p) => p.is_active)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-foreground">Date</span>
                  <input
                    required
                    type="date"
                    value={bookDate}
                    onChange={(e) => setBookDate(e.target.value)}
                    className="h-9 w-full rounded-md border border-border bg-background px-2 text-xs"
                  />
                </label>
              </div>

              <div className="space-y-1.5">
                <span className="font-medium text-foreground">Available slots</span>
                {bookSlots.length === 0 ? (
                  <p className="rounded-md border border-dashed border-border p-2.5 text-text-secondary">
                    No open slots for this date.
                  </p>
                ) : (
                  <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto">
                    {bookSlots.map((slot) => (
                      <button
                        key={slot.startIso}
                        type="button"
                        onClick={() => setBookSlotIso(slot.startIso)}
                        className={cn(
                          "rounded-md border px-2.5 py-1.5 font-semibold",
                          bookSlotIso === slot.startIso
                            ? "border-[#17181A] bg-[#FFD426] text-[#17181A]"
                            : "border-border bg-background text-foreground hover:bg-surface-muted",
                        )}
                      >
                        {slot.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="font-medium text-foreground">Patient name</span>
                  <input
                    required
                    value={bookName}
                    onChange={(e) => setBookName(e.target.value)}
                    placeholder="Ravi Kumar"
                    className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium text-foreground">WhatsApp number</span>
                  <input
                    required
                    value={bookPhone}
                    onChange={(e) => setBookPhone(e.target.value)}
                    placeholder="+919876543210"
                    className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="font-medium text-foreground">Visit reason (optional)</span>
                <input
                  value={bookReason}
                  onChange={(e) => setBookReason(e.target.value)}
                  placeholder="Routine checkup / follow-up"
                  className="h-9 w-full rounded-md border border-border bg-background px-3 text-sm"
                />
              </label>
              <label className="flex items-center gap-2 text-foreground">
                <input
                  type="checkbox"
                  checked={bookSendWa}
                  onChange={(e) => setBookSendWa(e.target.checked)}
                />
                <span>Send WhatsApp confirmation (respects STOP opt-out)</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setBookOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={bookSaving || !bookSlotIso}>
                  {bookSaving ? "Booking..." : "Confirm booking"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
