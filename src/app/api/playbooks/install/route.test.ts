import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError } from "@/lib/auth/account";

const h = vi.hoisted(() => ({
  requireRole: vi.fn(),
  existingInstall: null as Record<string, unknown> | null,
  dealCount: 0,
  flowShouldFail: false,
  installRace23505: false,
  installLookups: 0,
  deletedTables: [] as string[],
}));

vi.mock("@/lib/auth/account", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/auth/account")>();
  return { ...actual, requireRole: h.requireRole };
});

vi.mock("@/lib/commercial/admin-client", () => ({
  supabaseAdmin: () => ({
    from: (table: string) => {
      if (table === "playbook_installs") {
        return {
          select: () => ({
            eq: () => ({
              eq: () => ({
                maybeSingle: async () => {
                  h.installLookups++;
                  if (h.installRace23505 && h.installLookups > 1) {
                    return {
                      data: { id: "inst-winner", playbook_slug: "real-estate-closer" },
                      error: null,
                    };
                  }
                  return { data: h.existingInstall, error: null };
                },
              }),
            }),
          }),
          insert: (row: Record<string, unknown>) => ({
            select: () => ({
              single: async () =>
                h.installRace23505
                  ? { data: null, error: { code: "23505", message: "duplicate key" } }
                  : { data: { id: "inst-1", ...row }, error: null },
            }),
          }),
          delete: () => ({
            eq: () => ({
              eq: async () => {
                h.deletedTables.push(table);
                return { error: null };
              },
            }),
          }),
        };
      }
      if (table === "pipelines") {
        return {
          insert: () => ({
            select: () => ({
              single: async () => ({ data: { id: "pipe-1" }, error: null }),
            }),
          }),
          delete: () => ({
            eq: () => ({
              eq: async () => {
                h.deletedTables.push(table);
                return { error: null };
              },
            }),
          }),
        };
      }
      if (table === "pipeline_stages" || table === "flow_nodes") {
        return { insert: async () => ({ error: null }) };
      }
      if (table === "tags") {
        return {
          select: () => ({
            eq: () => ({
              ilike: () => ({
                maybeSingle: async () => ({ data: null, error: null }),
              }),
            }),
          }),
          insert: () => ({
            select: () => ({
              single: async () => ({ data: { id: "tag-1" }, error: null }),
            }),
          }),
          delete: () => ({
            in: () => ({
              eq: async () => {
                h.deletedTables.push(table);
                return { error: null };
              },
            }),
          }),
        };
      }
      if (table === "quick_replies") {
        return {
          insert: () => ({
            select: () => ({
              single: async () => ({ data: { id: "qr-1" }, error: null }),
            }),
          }),
          delete: () => ({
            in: () => ({
              eq: async () => {
                h.deletedTables.push(table);
                return { error: null };
              },
            }),
          }),
        };
      }
      if (table === "flows") {
        return {
          insert: () => ({
            select: () => ({
              single: async () =>
                h.flowShouldFail
                  ? { data: null, error: { message: "quota reached" } }
                  : { data: { id: "flow-1" }, error: null },
            }),
          }),
          delete: () => ({
            eq: () => ({
              eq: async () => {
                h.deletedTables.push(table);
                return { error: null };
              },
            }),
          }),
        };
      }
      if (table === "deals") {
        return {
          select: () => ({
            eq: () => ({
              eq: async () => ({ count: h.dealCount, error: null }),
            }),
          }),
        };
      }
      return {};
    },
  }),
}));

import { POST as installPlaybook } from "./route";
import { DELETE as rollbackPlaybook } from "../[installId]/route";

describe("playbook install & safe rollback", () => {
  beforeEach(() => {
    h.requireRole.mockReset();
    h.existingInstall = null;
    h.dealCount = 0;
    h.flowShouldFail = false;
    h.installRace23505 = false;
    h.installLookups = 0;
    h.deletedTables = [];
  });

  it("denies non-admin callers with 403", async () => {
    h.requireRole.mockRejectedValue(new ForbiddenError("Admin role required"));
    const res = await installPlaybook(
      new Request("http://localhost/api/playbooks/install", {
        method: "POST",
        body: JSON.stringify({ playbookSlug: "real-estate-closer" }),
      }),
    );
    expect(res.status).toBe(403);
  });

  it("is idempotent on re-install", async () => {
    h.requireRole.mockResolvedValue({ accountId: "acc-1", userId: "u1", role: "admin" });
    h.existingInstall = { id: "inst-existing", playbook_slug: "real-estate-closer" };
    const res = await installPlaybook(
      new Request("http://localhost/api/playbooks/install", {
        method: "POST",
        body: JSON.stringify({ playbookSlug: "real-estate-closer" }),
      }),
    );
    expect(res.status).toBe(200);
    expect((await res.json()).status).toBe("already_installed");
  });

  it("falls back gracefully with a warning when flow creation fails", async () => {
    h.requireRole.mockResolvedValue({ accountId: "acc-1", userId: "u1", role: "admin" });
    h.flowShouldFail = true;
    const res = await installPlaybook(
      new Request("http://localhost/api/playbooks/install", {
        method: "POST",
        body: JSON.stringify({ playbookSlug: "coaching-admissions" }),
      }),
    );
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.warning).toBeTruthy();
    expect(json.install.created_flow_id).toBeNull();
  });

  it("blocks rollback with 409 when active deals exist in the pipeline", async () => {
    const installId = "11111111-1111-4111-8111-111111111111";
    h.requireRole.mockResolvedValue({ accountId: "acc-1", userId: "u1", role: "admin" });
    h.existingInstall = {
      id: installId,
      created_pipeline_id: "pipe-1",
      created_flow_id: "flow-1",
      created_tag_ids: [],
      created_quick_reply_ids: [],
    };
    h.dealCount = 3;
    const res = await rollbackPlaybook(new Request(`http://localhost/api/playbooks/${installId}`, { method: "DELETE" }), {
      params: Promise.resolve({ installId }),
    });
    expect(res.status).toBe(409);
    expect(h.deletedTables).toEqual([]);
  });

  it("rejects non-UUID installId on rollback with 400", async () => {
    h.requireRole.mockResolvedValue({ accountId: "acc-1", userId: "u1", role: "admin" });
    const res = await rollbackPlaybook(new Request("http://localhost/api/playbooks/not-a-uuid", { method: "DELETE" }), {
      params: Promise.resolve({ installId: "not-a-uuid" }),
    });
    expect(res.status).toBe(400);
  });

  it("cleans up orphans and returns already_installed on concurrent 23505 race", async () => {
    h.requireRole.mockResolvedValue({ accountId: "acc-1", userId: "u1", role: "admin" });
    h.installRace23505 = true;
    const res = await installPlaybook(
      new Request("http://localhost/api/playbooks/install", {
        method: "POST",
        body: JSON.stringify({ playbookSlug: "real-estate-closer" }),
      }),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.status).toBe("already_installed");
    expect(json.install.id).toBe("inst-winner");
    expect(h.deletedTables).toEqual(expect.arrayContaining(["pipelines", "flows", "tags", "quick_replies"]));
  });
});
