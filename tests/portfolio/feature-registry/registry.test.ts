/**
 * Feature Registry — TDD Tests (written BEFORE implementation per tdd_enforcer.py).
 *
 * Coverage: 6+ cases matching I-1 acceptance criteria.
 * Runner: Jest (configured at monorepo root in Sprint 0).
 */
import {
  FeatureRegistry,
  FeatureEntry,
  DuplicateFeatureError,
  InvalidFeatureSchemaError,
} from "../../../src/portfolio/feature-registry/registry";

const validEntry: FeatureEntry = {
  feature_id: "portfolio.overview_widget",
  title: "Portfolio Overview",
  description: "Dashboard overview widget (static value in Sprint 1).",
  ui_hint: ["widget"],
  risk_level: "low",
  advisory_risk: false,
  consent_required: ["portfolio_data"],
  kill_switch: true,
  version: "0.1.0",
};

describe("FeatureRegistry", () => {
  let registry: FeatureRegistry;

  beforeEach(() => {
    registry = new FeatureRegistry();
  });

  test("1. registers a feature with a valid schema", () => {
    registry.register(validEntry);
    expect(registry.size()).toBe(1);
    expect(registry.get("portfolio.overview_widget")).toEqual(validEntry);
  });

  test("2. throws on duplicate feature_id", () => {
    registry.register(validEntry);
    expect(() => registry.register(validEntry)).toThrow(DuplicateFeatureError);
  });

  test("3. lookup by feature_id returns the entry", () => {
    registry.register(validEntry);
    const found = registry.get("portfolio.overview_widget");
    expect(found).toBeDefined();
    expect(found?.title).toBe("Portfolio Overview");
  });

  test("4. lookup by ui_hint returns filtered list", () => {
    registry.register(validEntry);
    registry.register({
      ...validEntry,
      feature_id: "portfolio.add_transaction",
      ui_hint: ["palette", "form"],
    });
    const widgets = registry.findByUiHint("widget");
    expect(widgets).toHaveLength(1);
    expect(widgets[0].feature_id).toBe("portfolio.overview_widget");

    const forms = registry.findByUiHint("form");
    expect(forms).toHaveLength(1);
    expect(forms[0].feature_id).toBe("portfolio.add_transaction");
  });

  test("5. advisory_risk=true triggers gate metadata", () => {
    registry.register({
      ...validEntry,
      feature_id: "analytics.projection",
      advisory_risk: true,
      risk_level: "high",
    });
    const meta = registry.getGateMetadata("analytics.projection");
    expect(meta).toBeDefined();
    expect(meta?.requires_gate).toBe(true);
    expect(meta?.risk_level).toBe("high");
  });

  test("5b. advisory_risk=false does NOT require gate", () => {
    registry.register(validEntry);
    const meta = registry.getGateMetadata("portfolio.overview_widget");
    expect(meta?.requires_gate).toBe(false);
  });

  test("6. invalid schema — missing required field — throws descriptive error", () => {
    const broken = { ...validEntry } as Partial<FeatureEntry>;
    delete (broken as { feature_id?: string }).feature_id;
    expect(() =>
      registry.register(broken as FeatureEntry),
    ).toThrow(InvalidFeatureSchemaError);
    expect(() => registry.register(broken as FeatureEntry)).toThrow(
      /feature_id/,
    );
  });

  test("7. invalid schema — unknown ui_hint — throws", () => {
    expect(() =>
      registry.register({
        ...validEntry,
        feature_id: "x.y",
        ui_hint: ["hologram" as unknown as "widget"],
      }),
    ).toThrow(InvalidFeatureSchemaError);
  });
});
