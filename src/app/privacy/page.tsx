import type { Metadata } from "next";
import { MarketingShell } from "@/components/marketing/marketing-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Desper Privacy Policy covering India DPDP Act & Rules 2025, WhatsApp Cloud API data processing, Razorpay billing references, sub-processors, retention, and user rights.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <MarketingShell>
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 sm:py-20">
        <div
          role="note"
          className="rounded-xl border border-warning/40 bg-warning/10 p-4 text-xs font-semibold tracking-wide text-foreground"
        >
          [LEGAL COUNSEL REVIEW REQUIRED BEFORE LIVE BILLING] — This Privacy Policy is a
          structured DPDP Rules 2025 draft and must be reviewed by qualified Indian legal counsel
          before live billing opens.
        </div>

        <header className="space-y-2">
          <h1 className="font-display text-3xl font-semibold text-foreground sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="text-xs text-text-tertiary">
            Effective Date: December 27, 2026 · Operator: Desper · Registered Office:{" "}
            [REGISTERED_ADDRESS]
          </p>
        </header>

        <section className="space-y-2 rounded-2xl border border-border bg-surface p-6 text-sm leading-relaxed text-text-secondary">
          <h2 className="text-base font-semibold text-foreground">
            1. Our Role: Data Fiduciary vs. Data Processor
          </h2>
          <p>
            For workspace account credentials, team profiles, and subscription billing records,{" "}
            <strong>Desper acts as a Data Fiduciary</strong> under India&apos;s Digital Personal
            Data Protection (DPDP) Act, 2023 and DPDP Rules, 2025.
          </p>
          <p>
            For customer phone numbers, WhatsApp conversation logs, contact tags, deal records, and
            uploaded media stored inside a customer&apos;s workspace,{" "}
            <strong>the workspace business is the Data Fiduciary</strong> and{" "}
            <strong>Desper acts strictly as a Data Processor</strong> processing that data solely on
            the workspace&apos;s documented instructions.
          </p>
        </section>

        <section className="space-y-2 rounded-2xl border border-border bg-surface p-6 text-sm leading-relaxed text-text-secondary">
          <h2 className="text-base font-semibold text-foreground">2. Information We Collect</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Account &amp; Team Data:</strong> Name, email address, role (owner, admin,
              agent, viewer), authentication session metadata, and workspace settings.
            </li>
            <li>
              <strong>WhatsApp Business API Data (Processed on Behalf of Workspaces):</strong>{" "}
              Customer phone numbers / WhatsApp user IDs, message content and delivery statuses,
              template definitions, opt-in/opt-out consent status, and attachments mirrored to
              private encrypted storage.
            </li>
            <li>
              <strong>Encrypted Integration Credentials:</strong> Meta access tokens, verify tokens,
              optional BYO AI provider keys, and webhook signing secrets encrypted at rest with
              AES-256-GCM.
            </li>
            <li>
              <strong>Billing References:</strong> Plan selection, subscription status, Razorpay
              customer/subscription/order/payment IDs, and currency preference cookie (
              <code>desper_currency</code>). <strong>Desper never collects or stores raw card,
              CVV, UPI PIN, or bank account credentials.</strong>
            </li>
          </ul>
        </section>

        <section className="space-y-2 rounded-2xl border border-border bg-surface p-6 text-sm leading-relaxed text-text-secondary">
          <h2 className="text-base font-semibold text-foreground">3. How We Use Information</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Provide the shared inbox, CRM pipelines, broadcasts, automations, and Cost Guard.</li>
            <li>Deliver inbound/outbound messages through your directly connected Meta WABA.</li>
            <li>Manage subscriptions, invoices, fraud/rate-limit protection, and audit logging.</li>
            <li>Send optional monthly ROI receipts and critical service/security notifications.</li>
            <li>
              We do <strong>not</strong> sell personal data or use workspace customer messages to
              train shared third-party AI models.
            </li>
          </ul>
        </section>

        <section className="space-y-2 rounded-2xl border border-border bg-surface p-6 text-sm leading-relaxed text-text-secondary">
          <h2 className="text-base font-semibold text-foreground">4. Sub-Processors</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Supabase:</strong> Managed PostgreSQL database (with Row-Level Security),
              authentication, realtime sync, and private file storage.
            </li>
            <li>
              <strong>Vercel / Google Cloud:</strong> Application hosting, edge routing, and
              runtime execution.
            </li>
            <li>
              <strong>Meta Platforms, Inc.:</strong> Official WhatsApp Business Cloud API delivery
              and webhook events.
            </li>
            <li>
              <strong>Razorpay:</strong> Subscription billing and payment processing (PCI-DSS
              compliant checkout).
            </li>
            <li>
              <strong>Resend:</strong> Transactional email delivery for monthly ROI receipts and
              account notices.
            </li>
          </ul>
        </section>

        <section className="space-y-2 rounded-2xl border border-border bg-surface p-6 text-sm leading-relaxed text-text-secondary">
          <h2 className="text-base font-semibold text-foreground">
            5. Retention, Security &amp; Breach Notice
          </h2>
          <p>
            Workspace data is isolated per tenant via PostgreSQL Row-Level Security (RLS) and kept
            only as long as your workspace remains active or as required by applicable tax/legal
            records. In the event of a confirmed personal data breach affecting you, Desper will
            notify impacted workspace owners and authorities in accordance with DPDP Rules 2025.
          </p>
        </section>

        <section className="space-y-2 rounded-2xl border border-border bg-surface p-6 text-sm leading-relaxed text-text-secondary">
          <h2 className="text-base font-semibold text-foreground">
            6. Consent, Opt-Out &amp; Your Rights
          </h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>End-Customer Opt-Out:</strong> Workspaces must obtain opt-in consent before
              broadcasting and honor <code>STOP</code> / <code>UNSUBSCRIBE</code> replies
              immediately.
            </li>
            <li>
              <strong>Access, Export &amp; Portability:</strong> Workspace admins can export
              contacts, deals, templates, and conversation metadata anytime from{" "}
              <em>Settings → Plan &amp; Billing</em> — even after cancellation.
            </li>
            <li>
              <strong>Correction &amp; Erasure:</strong> Request correction or account/data deletion
              via workspace settings or by emailing [SUPPORT_EMAIL].
            </li>
          </ul>
        </section>

        <section className="space-y-2 rounded-2xl border border-border bg-surface p-6 text-sm leading-relaxed text-text-secondary">
          <h2 className="text-base font-semibold text-foreground">
            7. Grievance Officer &amp; Contact
          </h2>
          <p className="text-xs text-foreground">
            Support: [SUPPORT_EMAIL] · Grievance Officer: [GRIEVANCE_OFFICER_NAME] (
            [GRIEVANCE_EMAIL]) · Entity: Desper, [REGISTERED_ADDRESS]
          </p>
        </section>
      </div>
    </MarketingShell>
  );
}
