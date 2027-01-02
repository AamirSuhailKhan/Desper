import { beforeEach, describe, expect, it, vi } from "vitest";
import { PLAYBOOK_DEFINITIONS } from "@/lib/playbooks/definitions";

const h = vi.hoisted(() => ({
  requireRole: vi.fn(),
  deleteError: null as { message: string } | null,
}));

vi.mock("@/lib/auth/account", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/account")>();
  return { ...actual, requireRole: h.requireRole };
});

vi.mock("@/lib/commercial/admin-client", () => ({
  supabaseAdmin: () => ({
    from: (table: string) => {
      if (table === "pipelines") {
        return {
          select: () => ({
            eq: () => ({
              order: () => ({
                limit: () => ({
                  maybeSingle: async () => ({ data: { id: "pipe-1" }, error: null }),
                }),
              }),
            }),
          }),
        };
      }
      if (table === "pipeline_stages") {
        return {
          select: () => ({
            eq: () => ({
              order: () => ({
                limit: () => ({
                  maybeSingle: async () => ({ data: { id: "stage-1" }, error: null }),
                }),
              }),
            }),
          }),
        };
      }
      if (table === "contacts") {
        return {
          upsert: () => ({
            select: () => ({
              maybeSingle: async () => ({ data: { id: "c-1" }, error: null }),
            }),
          }),
          delete: () => ({
            eq: () => ({
              eq: async () => ({ error: h.deleteError }),
            }),
          }),
        };
      }
      if (table === "deals") {
        return {
          insert: async () => ({ error: null }),
          delete: () => ({
            eq: () => ({
              eq: async () => ({ error: null }),
            }),
          }),
        };
      }
      if (table === "conversations") {
        return {
          delete: () => ({
            eq: () => ({
              eq: async () => ({ error: null }),
            }),
          }),
        };
      }
      throw new Error(`Unexpected table ${table}`);
    },
  }),
}));

import { DELETE as clearSandbox, POST as seedSandbox } from "./route";

describe("onboarding sandbox route", () => {
  beforeEach(() => {
    h.requireRole.mockResolvedValue({ accountId: "acc-1", userId: "u1", role: "admin" });
    h.deleteError = null;
  });

  it("accepts all 12 playbook slugs including clinic and agency", async () => {
    for (let i = 0; i < PLAYBOOK_DEFINITIONS.length; i++) {
      const pb = PLAYBOOK_DEFINITIONS[i];
      h.requireRole.mockResolvedValue({ accountId: "acc-1", userId: `u-seed-${i}`, role: "admin" });
      const res = await seedSandbox(
        new Request("http://localhost/api/onboarding/sandbox", {
          method: "POST",
          body: JSON.stringify({ playbookSlug: pb.slug }),
        }),
      );
      expect(res.status, pb.slug).toBe(200);
      const json = await res.json();
      expect(json.playbookSlug).toBe(pb.slug);
      expect(json.contactsSeeded).toBe(pb.sampleLeads.length);
      expect(json.dealsSeeded).toBe(Math.min(3, pb.sampleLeads.length));
    }
  });

  it("rejects unknown playbook slugs with 400", async () => {
    h.requireRole.mockResolvedValue({ accountId: "acc-1", userId: "u-bad-slug", role: "admin" });
    const res = await seedSandbox(
      new Request("http://localhost/api/onboarding/sandbox", {
        method: "POST",
        body: JSON.stringify({ playbookSlug: "not-real" }),
      }),
    );
    expect(res.status).toBe(400);
  });

  it("returns 500 when clearing sandbox records fails", async () => {
    h.requireRole.mockResolvedValue({ accountId: "acc-1", userId: "u-clear-fail", role: "admin" });
    h.deleteError = { message: "boom" };
    const res = await clearSandbox();
    expect(res.status).toBe(500);
  });
});
