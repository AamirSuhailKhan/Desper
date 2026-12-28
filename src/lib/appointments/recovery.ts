export interface RecoveryAppointmentLike {
  status: 'pending' | 'confirmed' | 'rescheduled' | 'completed' | 'cancelled' | 'no_show';
  provider_id: string;
}

export interface RecoveryProviderLike {
  id: string;
  fee_inr: number | null;
}

export interface ShowUpStats {
  total: number;
  activeCount: number;
  completedCount: number;
  noShowCount: number;
  cancelledCount: number;
  /** `null` when no appointments have reached completed or no_show yet. */
  showUpRatePct: number | null;
  /** Sum of provider fees on no-show appointments (only for providers with `fee_inr`). */
  atRiskFeeInr: number;
  /** Sum of provider fees on completed appointments (only for providers with `fee_inr`). */
  completedFeeInr: number;
}

export function computeShowUpStats(
  appointments: readonly RecoveryAppointmentLike[],
  providers: readonly RecoveryProviderLike[],
): ShowUpStats {
  const feeMap = new Map<string, number>();
  for (const p of providers) {
    if (typeof p.fee_inr === 'number' && Number.isFinite(p.fee_inr) && p.fee_inr > 0) {
      feeMap.set(p.id, p.fee_inr);
    }
  }

  let activeCount = 0;
  let completedCount = 0;
  let noShowCount = 0;
  let cancelledCount = 0;
  let atRiskFeeInr = 0;
  let completedFeeInr = 0;

  for (const a of appointments) {
    const fee = feeMap.get(a.provider_id) ?? 0;
    if (a.status === 'completed') {
      completedCount += 1;
      completedFeeInr += fee;
    } else if (a.status === 'no_show') {
      noShowCount += 1;
      atRiskFeeInr += fee;
    } else if (a.status === 'cancelled') {
      cancelledCount += 1;
    } else {
      activeCount += 1;
    }
  }

  const denominator = completedCount + noShowCount;
  const showUpRatePct =
    denominator > 0
      ? Math.round((completedCount / denominator) * 1000) / 10
      : null;

  return {
    total: appointments.length,
    activeCount,
    completedCount,
    noShowCount,
    cancelledCount,
    showUpRatePct,
    atRiskFeeInr: Math.round(atRiskFeeInr),
    completedFeeInr: Math.round(completedFeeInr),
  };
}

export function buildRescheduleWhatsAppUrl(input: {
  patientName: string;
  patientPhone: string;
  clinicName: string;
  providerName: string;
  slotLabel: string;
  bookingUrl: string;
}): string {
  const digits = input.patientPhone.replace(/\D+/g, '');
  const message =
    `Hi ${input.patientName}, we missed you at ${input.clinicName} for your ${input.providerName} slot (${input.slotLabel}). ` +
    `No worries — pick a new open slot anytime here: ${input.bookingUrl}`;
  const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(message)}`;
}
