/**
 * Feature Registry — runtime store + validator.
 *
 * Tests: tests/portfolio/feature-registry/registry.test.ts (written first).
 *
 * Extension contract for I-2 and beyond:
 *   - New feature = new `FeatureEntry` registered via seed script
 *     (no dashboard code change required). See handoff doc §5.
 *   - Schema evolution = additive only mid-sprint; breaking changes
 *     require a new `feature_id` (P-1 §12 Risk #19).
 */
import {
  ConsentType,
  FeatureEntry,
  RISK_LEVELS,
  RiskLevel,
  UI_HINTS,
  UiHint,
} from "../../../packages/shared/feature-registry-schema";

export type { FeatureEntry } from "../../../packages/shared/feature-registry-schema";

export class DuplicateFeatureError extends Error {
  constructor(feature_id: string) {
    super(`Feature already registered: ${feature_id}`);
    this.name = "DuplicateFeatureError";
  }
}

export class InvalidFeatureSchemaError extends Error {
  constructor(reason: string) {
    super(`Invalid feature schema: ${reason}`);
    this.name = "InvalidFeatureSchemaError";
  }
}

export interface GateMetadata {
  feature_id: string;
  requires_gate: boolean;
  risk_level: RiskLevel;
}

const FEATURE_ID_RE = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/;
const SEMVER_RE = /^\d+\.\d+\.\d+$/;

function validate(entry: FeatureEntry): void {
  const required: (keyof FeatureEntry)[] = [
    "feature_id",
    "title",
    "description",
    "ui_hint",
    "risk_level",
    "advisory_risk",
    "consent_required",
    "kill_switch",
    "version",
  ];
  for (const field of required) {
    if (entry[field] === undefined || entry[field] === null) {
      throw new InvalidFeatureSchemaError(`missing required field: ${field}`);
    }
  }
  if (!FEATURE_ID_RE.test(entry.feature_id)) {
    throw new InvalidFeatureSchemaError(
      `feature_id must be dotted lowercase (got: ${entry.feature_id})`,
    );
  }
  if (!SEMVER_RE.test(entry.version)) {
    throw new InvalidFeatureSchemaError(
      `version must be semver (got: ${entry.version})`,
    );
  }
  if (!Array.isArray(entry.ui_hint) || entry.ui_hint.length === 0) {
    throw new InvalidFeatureSchemaError("ui_hint must be a non-empty array");
  }
  for (const h of entry.ui_hint) {
    if (!UI_HINTS.includes(h as UiHint)) {
      throw new InvalidFeatureSchemaError(`unknown ui_hint: ${h}`);
    }
  }
  if (!RISK_LEVELS.includes(entry.risk_level)) {
    throw new InvalidFeatureSchemaError(
      `unknown risk_level: ${entry.risk_level}`,
    );
  }
  if (typeof entry.advisory_risk !== "boolean") {
    throw new InvalidFeatureSchemaError("advisory_risk must be boolean");
  }
  if (!Array.isArray(entry.consent_required)) {
    throw new InvalidFeatureSchemaError("consent_required must be an array");
  }
}

export class FeatureRegistry {
  private readonly store = new Map<string, FeatureEntry>();

  register(entry: FeatureEntry): void {
    validate(entry);
    if (this.store.has(entry.feature_id)) {
      throw new DuplicateFeatureError(entry.feature_id);
    }
    this.store.set(entry.feature_id, Object.freeze({ ...entry }));
  }

  get(feature_id: string): FeatureEntry | undefined {
    return this.store.get(feature_id);
  }

  size(): number {
    return this.store.size;
  }

  findByUiHint(hint: UiHint): FeatureEntry[] {
    return [...this.store.values()].filter((e) => e.ui_hint.includes(hint));
  }

  findByConsent(c: ConsentType): FeatureEntry[] {
    return [...this.store.values()].filter((e) =>
      e.consent_required.includes(c),
    );
  }

  getGateMetadata(feature_id: string): GateMetadata | undefined {
    const e = this.store.get(feature_id);
    if (!e) return undefined;
    return {
      feature_id: e.feature_id,
      requires_gate: e.advisory_risk === true,
      risk_level: e.risk_level,
    };
  }

  all(): FeatureEntry[] {
    return [...this.store.values()];
  }
}
