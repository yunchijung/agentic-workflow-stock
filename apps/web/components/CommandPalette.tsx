/**
 * CommandPalette — Cmd+K keyboard-driven command palette (I-2 Part A).
 *
 * Tests: tests/portfolio/ui/command-palette.test.tsx (written first).
 *
 * Reads registry entries where ui_hint includes "palette". Handler for
 * `onInvoke` receives the selected FeatureEntry; real handlers will be
 * wired alongside feature registration in Parts B/C.
 */
"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFeatureRegistry } from "../lib/feature-registry-provider";
import type { FeatureEntry } from "../../../src/portfolio/feature-registry/registry";

export interface CommandPaletteProps {
  onInvoke?: (entry: FeatureEntry) => void;
}

export function CommandPalette(props: CommandPaletteProps): JSX.Element {
  const { findByUiHint } = useFeatureRegistry();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const allPaletteEntries = useMemo(() => findByUiHint("palette"), [findByUiHint]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allPaletteEntries;
    return allPaletteEntries.filter((e) =>
      (e.title + " " + e.description).toLowerCase().includes(q),
    );
  }, [allPaletteEntries, query]);

  useEffect(() => {
    function onKey(ev: KeyboardEvent) {
      const isToggle = (ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k";
      if (isToggle) {
        ev.preventDefault();
        setOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      // Focus input on next tick
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  const invoke = useCallback(
    (entry: FeatureEntry) => {
      props.onInvoke?.(entry);
      setOpen(false);
    },
    [props],
  );

  const onInputKey = useCallback(
    (ev: React.KeyboardEvent<HTMLInputElement>) => {
      if (ev.key === "Escape") {
        ev.preventDefault();
        setOpen(false);
      } else if (ev.key === "ArrowDown") {
        ev.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, Math.max(filtered.length - 1, 0)));
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      } else if (ev.key === "Enter") {
        ev.preventDefault();
        const entry = filtered[selectedIndex];
        if (entry) invoke(entry);
      }
    },
    [filtered, selectedIndex, invoke],
  );

  if (!open) return <></>;
  const listId = "command-palette-listbox";

  return (
    <div
      role="dialog"
      aria-label="Command palette"
      aria-modal="true"
      style={dialogStyle}
    >
      <input
        ref={inputRef}
        role="combobox"
        aria-label="Command palette search"
        aria-expanded={true}
        aria-controls={listId}
        aria-activedescendant={filtered[selectedIndex]?.feature_id}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setSelectedIndex(0);
        }}
        onKeyDown={onInputKey}
        placeholder="Type a command…"
        style={inputStyle}
      />
      <div role="status" aria-live="polite" style={{ fontSize: 12, color: "#666" }}>
        {filtered.length} results
      </div>
      <ul role="listbox" id={listId} style={listStyle}>
        {filtered.map((entry, i) => (
          <li
            key={entry.feature_id}
            id={entry.feature_id}
            role="option"
            aria-selected={i === selectedIndex}
            onMouseDown={(ev) => {
              ev.preventDefault();
              invoke(entry);
            }}
            style={{
              padding: "0.5rem 0.75rem",
              background: i === selectedIndex ? "#eef" : "transparent",
              cursor: "pointer",
            }}
          >
            <div style={{ fontWeight: 600 }}>{entry.title}</div>
            <div style={{ fontSize: 12, color: "#666" }}>{entry.description}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const dialogStyle: React.CSSProperties = {
  position: "fixed",
  top: "20%",
  left: "50%",
  transform: "translateX(-50%)",
  width: "min(560px, 90vw)",
  background: "white",
  border: "1px solid #ccc",
  borderRadius: 8,
  padding: "0.75rem",
  boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
  zIndex: 1000,
};
const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "0.5rem 0.75rem",
  fontSize: 16,
  border: "1px solid #ddd",
  borderRadius: 4,
  outline: "none",
};
const listStyle: React.CSSProperties = {
  listStyle: "none",
  margin: "0.5rem 0 0",
  padding: 0,
  maxHeight: 360,
  overflowY: "auto",
};
