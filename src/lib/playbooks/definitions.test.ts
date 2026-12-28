import { describe, expect, it } from "vitest";
import { PLAYBOOK_DEFINITIONS, getPlaybookBySlug } from "./definitions";

describe("vertical playbook definitions", () => {
  it("ships all 12 vertical playbooks with unique slugs, pipelines, and Meta-safe button labels", () => {
    expect(PLAYBOOK_DEFINITIONS).toHaveLength(12);
    const slugs = new Set<string>();
    const pipelines = new Set<string>();

    for (const pb of PLAYBOOK_DEFINITIONS) {
      expect(slugs.has(pb.slug)).toBe(false);
      slugs.add(pb.slug);
      expect(pipelines.has(pb.pipelineName)).toBe(false);
      pipelines.add(pb.pipelineName);

      expect(pb.stages.length).toBeGreaterThanOrEqual(5);
      expect(pb.tags.length).toBeGreaterThanOrEqual(4);
      expect(pb.quickReplies).toHaveLength(4);
      expect(pb.sampleLeads).toHaveLength(5);
      expect(pb.draftFlow.nodes.length).toBeGreaterThanOrEqual(1);

      for (const node of pb.draftFlow.nodes) {
        const buttons = node.config.buttons as Array<{ id: string; title: string }> | undefined;
        if (buttons) {
          expect(buttons.length).toBeLessThanOrEqual(3);
          for (const btn of buttons) {
            expect(btn.title.length).toBeLessThanOrEqual(20);
          }
        }
      }
    }

    expect(getPlaybookBySlug("travel-tourism")?.pipelineName).toBe("Travel Bookings");
    expect(getPlaybookBySlug("restaurants-food")?.pipelineName).toBe("Reservations & Catering");
    expect(getPlaybookBySlug("spas-salons")?.pipelineName).toBe("Salon Bookings");
    expect(getPlaybookBySlug("health-wellness")?.pipelineName).toBe("Wellness Consults");
    expect(getPlaybookBySlug("beauty-cosmetics")?.pipelineName).toBe("Beauty Orders & Consults");
    expect(getPlaybookBySlug("automotive-dealers")?.pipelineName).toBe("Showroom & Test Drives");
    expect(getPlaybookBySlug("home-decor")?.pipelineName).toBe("Furnishing Orders");
    expect(getPlaybookBySlug("agency-client-leads")?.pipelineName).toBe("Agency Client Pipeline");
    expect(getPlaybookBySlug("missing")).toBeUndefined();
  });
});
