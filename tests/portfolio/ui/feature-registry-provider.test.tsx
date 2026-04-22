/**
 * @jest-environment jsdom
 *
 * FeatureRegistryProvider — tests precede implementation (TDD; I-2 Part A).
 *
 * Contract:
 *   1. Provider mounts; useFeatureRegistry() returns a context value with
 *      registry + findByUiHint + get.
 *   2. findByUiHint("widget") returns widget-hinted entries only.
 *   3. findByUiHint("palette") returns palette-hinted entries only.
 *   4. Calling provider with an explicit registry uses that registry
 *      (supports DI in tests and Part B seeding).
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import {
  FeatureRegistryProvider,
  useFeatureRegistry,
  createSeededRegistry,
} from "../../../apps/web/lib/feature-registry-provider";
import { FeatureRegistry } from "../../../src/portfolio/feature-registry/registry";

function Probe(): JSX.Element {
  const ctx = useFeatureRegistry();
  return (
    <div>
      <span data-testid="size">{ctx.registry.size()}</span>
      <span data-testid="widgets">
        {ctx
          .findByUiHint("widget")
          .map((e) => e.feature_id)
          .join(",")}
      </span>
      <span data-testid="palette">
        {ctx
          .findByUiHint("palette")
          .map((e) => e.feature_id)
          .join(",")}
      </span>
    </div>
  );
}

describe("FeatureRegistryProvider", () => {
  test("mounts and exposes the registry via useFeatureRegistry()", () => {
    render(
      <FeatureRegistryProvider>
        <Probe />
      </FeatureRegistryProvider>,
    );
    const sizeText = screen.getByTestId("size").textContent ?? "0";
    expect(Number(sizeText)).toBeGreaterThanOrEqual(5);
  });

  test("findByUiHint('widget') returns widget entries only", () => {
    render(
      <FeatureRegistryProvider>
        <Probe />
      </FeatureRegistryProvider>,
    );
    const widgets = screen.getByTestId("widgets").textContent ?? "";
    expect(widgets).toContain("portfolio.overview_widget");
    expect(widgets).toContain("portfolio.allocation_widget");
    expect(widgets).not.toContain("data.import_csv");
  });

  test("findByUiHint('palette') returns palette entries only", () => {
    render(
      <FeatureRegistryProvider>
        <Probe />
      </FeatureRegistryProvider>,
    );
    const palette = screen.getByTestId("palette").textContent ?? "";
    expect(palette).toContain("data.import_csv");
    expect(palette).toContain("data.refresh_prices");
    expect(palette).not.toContain("portfolio.overview_widget");
  });

  test("accepts an injected registry (DI)", () => {
    const r = new FeatureRegistry();
    r.register({
      feature_id: "test.only",
      title: "Test Only",
      description: "injected",
      ui_hint: ["widget"],
      risk_level: "low",
      advisory_risk: false,
      consent_required: [],
      kill_switch: true,
      version: "0.1.0",
    });
    render(
      <FeatureRegistryProvider registry={r}>
        <Probe />
      </FeatureRegistryProvider>,
    );
    expect(screen.getByTestId("size").textContent).toBe("1");
    expect(screen.getByTestId("widgets").textContent).toBe("test.only");
  });

  test("createSeededRegistry returns a pre-filled registry with ≥5 entries", () => {
    const r = createSeededRegistry();
    expect(r.size()).toBeGreaterThanOrEqual(5);
    expect(r.get("portfolio.overview_widget")).toBeDefined();
    expect(r.get("chat.ask_question")).toBeDefined();
  });
});
