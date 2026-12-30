import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  requireRole: vi.fn(),
  existingContacts: [] as Array<{ id: string; phone: string; name?: string | null; email?: string | null; company?: string | null }>,
  insertedContacts: [] as Array<Record<string, unknown>>,
  existingTags: [] as Array<{ id: string; name: string }>,
  insertedTags: [] as Array<Record<string, unknown>>,
  contactTagLinks: [] as Array<{ contact_id: string; tag_id: string }>,
  jobs: [] as Array<Record<string, unknown>>,
}));

vi.mock("@/lib/auth/account", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/account")>();
  return { ...actual, requireRole: h.requireRole };
});

vi.mock("@/lib/commercial/admin-client", () => ({
  supabaseAdmin: () => ({
    from: (table: string) => {
      if (table === "contacts") {
        return {
          select: () => ({
            eq: () => ({
              in: async (_col: string, phones: string[]) => ({
                data: h.existingContacts.filter((c) => phones.includes(c.phone)),
                error: null,
              }),
            }),
          }),
          update: () => ({
            eq: () => ({
              eq: async () => ({ error: null }),
            }),
          }),
          insert: (rows: Array<Record<string, unknown>>) => ({
            select: async () => {
              const created = rows.map((row, i) => {
                h.insertedContacts.push(row);
                return { id: `new-c-${i + 1}`, phone: row.phone };
              });
              return { data: created, error: null };
            },
          }),
        };
      }
      if (table === "tags") {
        return {
          select: () => ({
            eq: async () => ({ data: h.existingTags, error: null }),
          }),
          insert: (rows: Array<Record<string, unknown>>) => ({
            select: async () => {
              const created = rows.map((row, i) => {
                h.insertedTags.push(row);
                return { id: `tag-${i + 1}`, name: row.name };
              });
              return { data: created, error: null };
            },
          }),
        };
      }
      if (table === "contact_tags") {
        return {
          upsert: async (rows: Array<{ contact_id: string; tag_id: string }>) => {
            h.contactTagLinks.push(...rows);
            return { error: null };
          },
        };
      }
      if (table === "migration_jobs") {
        return {
          insert: async (row: Record<string, unknown>) => {
            h.jobs.push(row);
            return { error: null };
          },
        };
      }
      return {};
    },
  }),
}));

import { POST } from "./route";

describe("POST /api/switch/import", () => {
  beforeEach(() => {
    h.requireRole.mockReset();
    h.existingContacts = [];
    h.insertedContacts = [];
    h.existingTags = [];
    h.insertedTags = [];
    h.contactTagLinks = [];
    h.jobs = [];
  });

  it("blocks imports lacking mandatory DPDP opt-in consent attestation", async () => {
    h.requireRole.mockResolvedValue({ accountId: "acc-1", userId: "u1", role: "admin" });
    const res = await POST(
      new Request("http://localhost/api/switch/import", {
        method: "POST",
        body: JSON.stringify({
          sourcePlatform: "wati",
          duplicateRule: "skip",
          consentAttested: false,
          rows: [{ phone: "9820000101", name: "Raj" }],
        }),
      }),
    );
    expect(res.status).toBe(400);
    expect((await res.json()).code).toBe("CONSENT_ATTESTATION_REQUIRED");
  });

  it("normalizes E.164 phones, logs desper_switch consent, attaches tags, and emits failed-rows CSV", async () => {
    h.requireRole.mockResolvedValue({ accountId: "acc-1", userId: "u1", role: "admin" });
    const res = await POST(
      new Request("http://localhost/api/switch/import", {
        method: "POST",
        body: JSON.stringify({
          sourcePlatform: "interakt",
          duplicateRule: "skip",
          consentAttested: true,
          rows: [
            { phone: "9820000101", name: "Raj", tags: ["VIP"] },
            { phone: "invalid", name: "Bad" },
          ],
        }),
      }),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.importedRows).toBe(1);
    expect(json.failedRows).toBe(1);
    expect(json.failedCsv).toContain("invalid");
    expect(h.insertedContacts[0].consent_status).toBe("opted_in");
    expect(h.insertedContacts[0].consent_source).toBe("desper_switch:interakt");
    expect(h.insertedTags).toHaveLength(1);
    expect(h.contactTagLinks).toEqual([{ contact_id: "new-c-1", tag_id: "tag-1" }]);
    expect(h.jobs).toHaveLength(1);
  });

  it("merges tags onto existing contacts when duplicateRule is merge_tags", async () => {
    h.requireRole.mockResolvedValue({ accountId: "acc-1", userId: "u1", role: "admin" });
    h.existingContacts = [{ id: "existing-1", phone: "919820000101", name: "Raj" }];
    const res = await POST(
      new Request("http://localhost/api/switch/import", {
        method: "POST",
        body: JSON.stringify({
          sourcePlatform: "wati",
          duplicateRule: "merge_tags",
          consentAttested: true,
          rows: [{ phone: "9820000101", name: "Raj", tags: ["Migrated"] }],
        }),
      }),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.importedRows).toBe(0);
    expect(json.skippedDupes).toBe(1);
    expect(h.contactTagLinks).toEqual([{ contact_id: "existing-1", tag_id: "tag-1" }]);
  });
});
