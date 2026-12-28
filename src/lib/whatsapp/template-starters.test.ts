import { describe, expect, it } from 'vitest';
import { TEMPLATE_STARTERS } from './template-starters';
import { analyzeUtilityTemplateRisk } from './template-category-guard';
import {
  extractVariableIndices,
  TEMPLATE_LIMITS,
  validateTemplateName,
} from './template-validators';

describe('TEMPLATE_STARTERS', () => {
  it('provides unique valid Meta-safe starter templates', () => {
    const names = new Set<string>();
    expect(TEMPLATE_STARTERS.length).toBeGreaterThanOrEqual(8);

    for (const starter of TEMPLATE_STARTERS) {
      expect(names.has(starter.name)).toBe(false);
      names.add(starter.name);

      expect(() => validateTemplateName(starter.name)).not.toThrow();
      expect(starter.body_text.length).toBeLessThanOrEqual(TEMPLATE_LIMITS.bodyMaxLength);
      expect(starter.footer_text.length).toBeLessThanOrEqual(TEMPLATE_LIMITS.footerMaxLength);
      if (starter.header_text) {
        expect(starter.header_text.length).toBeLessThanOrEqual(
          TEMPLATE_LIMITS.headerTextMaxLength,
        );
      }

      const indices = extractVariableIndices(starter.body_text);
      expect(starter.body_samples.length).toBe(indices.length);

      expect(starter.buttons.length).toBeLessThanOrEqual(TEMPLATE_LIMITS.maxButtonsTotal);
      for (const btn of starter.buttons) {
        expect(btn.text.length).toBeLessThanOrEqual(TEMPLATE_LIMITS.buttonTextMaxLength);
      }
    }
  });

  it('passes Utility-to-Marketing reclassification guard for every Utility starter', () => {
    for (const starter of TEMPLATE_STARTERS) {
      if (starter.category !== 'Utility') continue;
      const risk = analyzeUtilityTemplateRisk(
        starter.category,
        starter.body_text,
        starter.header_text,
      );
      expect(risk.risky, `${starter.id} flagged: ${risk.matchedTerms.join(', ')}`).toBe(false);
    }
  });
});
