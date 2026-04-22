/**
 * Dashboard page — server component (I-2 Part A).
 *
 * Key property: this file contains NO widget-specific code. It mounts the
 * chrome (CommandPalette, ChatDrawer) and a WidgetSlot. Adding a new widget
 * requires zero edits here — the Hybrid architectural bet in one page.
 */
import React from "react";
import { CommandPalette } from "../../components/CommandPalette";
import { ChatDrawer } from "../../components/ChatDrawer";
import { WidgetSlot } from "../../components/WidgetSlot";

export default function DashboardPage(): JSX.Element {
  return (
    <main style={{ padding: "1.5rem", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ marginBottom: "1rem" }}>
        <h1 style={{ fontSize: "1.5rem", margin: 0 }}>Portfolio Dashboard</h1>
        <p style={{ color: "#666", margin: "0.25rem 0 0" }}>
          Cmd/Ctrl+K — command palette. Chat — bottom-right.
        </p>
      </header>
      <CommandPalette />
      <WidgetSlot />
      <ChatDrawer />
    </main>
  );
}
