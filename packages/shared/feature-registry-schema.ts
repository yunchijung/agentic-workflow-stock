/**
 * Feature Registry — shared schema + JSON Schema descriptor.
 *
 * Source of truth for what a "feature" is across the portfolio product.
 * Referenced by:
 *   - src/portfolio/feature-registry/registry.ts  (runtime validator)
 *   - apps/web (Command Palette listing)
 *   - apps/api (admin kill-switch endpoint)
 *
 * Per P-1 §3: 38 features (FEAT-01..FEAT-38) will seed the registry in Sprint 0.
 */

export type UiHint = "widget" | "palette" | "form" | "drawer" | "modal";
export type RiskLevel = "low" | "medium" | "high";
export type ConsentType =
  | "identity"
  | "broker_credentials"
  | "portfolio_data"
  | "advisory_notice"
  | "marketing";

export interface FeatureEntry {
  /** Dotted path, e.g. `portfolio.overview_widget`. Stable API contract. */
  feature_id: string;
  title: string;
  description: string;
  /** Surfaces where this feature renders / is invoked. */
  ui_hint: UiHint[];
  risk_level: RiskLevel;
  /**
   * If true, any user-visible output from this feature must route through
   * the Prescriptive-Advice Gate (arch §7.1 / HR-01).
   */
  advisory_risk: boolean;
  /** PIPA consents that must be held before this feature activates. */
  consent_required: ConsentType[];
  /** If true, feature can be flipped off via admin kill-switch (FEAT-33). */
  kill_switch: boolean;
  /** Semver — additive changes allowed mid-sprint; breaking = new id. */
  version: string;
}

export const UI_HINTS: readonly UiHint[] = [
  "widget",
  "palette",
  "form",
  "drawer",
  "modal",
] as const;

export const RISK_LEVELS: readonly RiskLevel[] = [
  "low",
  "medium",
  "high",
] as const;

export const CONSENT_TYPES: readonly ConsentType[] = [
  "identity",
  "broker_credentials",
  "portfolio_data",
  "advisory_notice",
  "marketing",
] as const;

/**
 * JSON-Schema representation. Emitted for contract tests and
 * OpenAPI generation in I-2.
 */
export const FEATURE_ENTRY_JSON_SCHEMA = {
  $schema: "https://json-schema.org/draft/2020-12/schema",
  $id: "https://portfolio.local/schemas/feature-entry.json",
  type: "object",
  required: [
    "feature_id",
    "title",
    "description",
    "ui_hint",
    "risk_level",
    "advisory_risk",
    "consent_required",
    "kill_switch",
    "version",
  ],
  additionalProperties: false,
  properties: {
    feature_id: { type: "string", pattern: "^[a-z][a-z0-9_]*(\\.[a-z][a-z0-9_]*)+$" },
    title: { type: "string", minLength: 1, maxLength: 120 },
    description: { type: "string", minLength: 1, maxLength: 500 },
    ui_hint: {
      type: "array",
      minItems: 1,
      items: { type: "string", enum: UI_HINTS as unknown as string[] },
    },
    risk_level: { type: "string", enum: RISK_LEVELS as unknown as string[] },
    advisory_risk: { type: "boolean" },
    consent_required: {
      type: "array",
      items: { type: "string", enum: CONSENT_TYPES as unknown as string[] },
    },
    kill_switch: { type: "boolean" },
    version: { type: "string", pattern: "^\\d+\\.\\d+\\.\\d+$" },
  },
} as const;
