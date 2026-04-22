/**
 * @jest-environment jsdom
 *
 * CommandPalette — tests precede implementation (TDD; I-2 Part A).
 *
 * Contract:
 *   1. Cmd+K opens the palette.
 *   2. Typing filters entries by substring on title/description.
 *   3. Enter invokes the selected entry's handler.
 *   4. Esc closes the palette.
 *   5. Only entries with ui_hint including "palette" are listed
 *      (widget-only entries must not appear).
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CommandPalette } from "../../../apps/web/components/CommandPalette";
import { FeatureRegistryProvider } from "../../../apps/web/lib/feature-registry-provider";
import { FeatureRegistry } from "../../../src/portfolio/feature-registry/registry";

function buildRegistry(): FeatureRegistry {
  const r = new FeatureRegistry();
  r.register({
    feature_id: "data.import_csv",
    title: "Import CSV",
    description: "Upload a broker CSV",
    ui_hint: ["palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: ["portfolio_data"],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "data.refresh_prices",
    title: "Refresh Prices",
    description: "Pull latest KRX quotes",
    ui_hint: ["palette"],
    risk_level: "low",
    advisory_risk: false,
    consent_required: [],
    kill_switch: true,
    version: "0.1.0",
  });
  r.register({
    feature_id: "portfolio.overview_widget",
    title: "Portfolio Overview",
    description: "Widget showing total value",
    ui_hint: ["widget"], // NOT palette — must be hidden
    risk_level: "low",
    advisory_risk: false,
    consent_required: ["portfolio_data"],
    kill_switch: true,
    version: "0.1.0",
  });
  return r;
}

function renderPalette(onInvoke = jest.fn()): ReturnType<typeof render> & {
  onInvoke: jest.Mock;
} {
  const result = render(
    <FeatureRegistryProvider registry={buildRegistry()}>
      <CommandPalette onInvoke={onInvoke} />
    </FeatureRegistryProvider>,
  );
  return Object.assign(result, { onInvoke });
}

describe("CommandPalette", () => {
  test("Cmd+K opens the palette", async () => {
    const user = userEvent.setup();
    renderPalette();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.keyboard("{Meta>}k{/Meta}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveFocus();
  });

  test("typing filters entries by substring", async () => {
    const user = userEvent.setup();
    renderPalette();
    await user.keyboard("{Control>}k{/Control}"); // Ctrl+K also opens
    const input = screen.getByRole("combobox");
    await user.type(input, "refresh");
    expect(screen.getByText("Refresh Prices")).toBeInTheDocument();
    expect(screen.queryByText("Import CSV")).not.toBeInTheDocument();
  });

  test("Enter invokes the selected entry's handler", async () => {
    const user = userEvent.setup();
    const { onInvoke } = renderPalette();
    await user.keyboard("{Control>}k{/Control}");
    const input = screen.getByRole("combobox");
    await user.type(input, "import");
    await user.keyboard("{Enter}");
    expect(onInvoke).toHaveBeenCalledTimes(1);
    expect(onInvoke.mock.calls[0][0].feature_id).toBe("data.import_csv");
  });

  test("Esc closes the palette", async () => {
    const user = userEvent.setup();
    renderPalette();
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  test("entries shown are only those with ui_hint including 'palette'", async () => {
    const user = userEvent.setup();
    renderPalette();
    await user.keyboard("{Control>}k{/Control}");
    expect(screen.getByText("Import CSV")).toBeInTheDocument();
    expect(screen.getByText("Refresh Prices")).toBeInTheDocument();
    expect(screen.queryByText("Portfolio Overview")).not.toBeInTheDocument();
  });
});
