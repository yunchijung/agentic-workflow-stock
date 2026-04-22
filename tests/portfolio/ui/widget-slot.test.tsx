/**
 * @jest-environment jsdom
 *
 * WidgetSlot — tests precede implementation (TDD; I-2 Part A).
 *
 * Contract:
 *   1. Renders registered widgets whose feature is in the registry with ui_hint "widget".
 *   2. Skips entries not in WIDGET_REGISTRY with a placeholder "Coming in Part B".
 *   3. Error boundary catches a crashing widget without unmounting siblings.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import { WidgetSlot, WIDGET_REGISTRY } from "../../../apps/web/components/WidgetSlot";
import { FeatureRegistryProvider } from "../../../apps/web/lib/feature-registry-provider";
import { FeatureRegistry } from "../../../src/portfolio/feature-registry/registry";

function buildRegistry(...ids: string[]): FeatureRegistry {
  const r = new FeatureRegistry();
  for (const id of ids) {
    r.register({
      feature_id: id,
      title: id,
      description: id,
      ui_hint: ["widget"],
      risk_level: "low",
      advisory_risk: false,
      consent_required: [],
      kill_switch: true,
      version: "0.1.0",
    });
  }
  return r;
}

function GoodWidget() {
  return <div>GOOD_WIDGET_RENDERED</div>;
}
function SiblingWidget() {
  return <div>SIBLING_WIDGET_RENDERED</div>;
}
function CrashingWidget(): JSX.Element {
  throw new Error("boom");
}

describe("WidgetSlot", () => {
  beforeEach(() => {
    WIDGET_REGISTRY.clear();
  });

  test("renders registered widgets for entries with ui_hint='widget'", () => {
    WIDGET_REGISTRY.set("ns.good", GoodWidget);
    render(
      <FeatureRegistryProvider registry={buildRegistry("ns.good")}>
        <WidgetSlot />
      </FeatureRegistryProvider>,
    );
    expect(screen.getByText("GOOD_WIDGET_RENDERED")).toBeInTheDocument();
  });

  test("renders a 'Coming in Part B' placeholder for registered features with no component", () => {
    render(
      <FeatureRegistryProvider registry={buildRegistry("ns.future")}>
        <WidgetSlot />
      </FeatureRegistryProvider>,
    );
    expect(screen.getByText(/Coming in Part B/i)).toBeInTheDocument();
    expect(screen.getByText(/ns\.future/)).toBeInTheDocument();
  });

  test("error boundary isolates a crashing widget without unmounting siblings", () => {
    WIDGET_REGISTRY.set("ns.crash", CrashingWidget);
    WIDGET_REGISTRY.set("ns.sibling", SiblingWidget);
    // Silence React's error noise for this test
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    try {
      render(
        <FeatureRegistryProvider registry={buildRegistry("ns.crash", "ns.sibling")}>
          <WidgetSlot />
        </FeatureRegistryProvider>,
      );
      expect(screen.getByText("SIBLING_WIDGET_RENDERED")).toBeInTheDocument();
      expect(screen.getByText(/Widget failed to load/i)).toBeInTheDocument();
    } finally {
      spy.mockRestore();
    }
  });
});
