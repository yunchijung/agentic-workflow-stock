/**
 * @jest-environment jsdom
 *
 * ChatDrawer — tests precede implementation (TDD; I-2 Part A).
 *
 * Contract:
 *   1. Drawer opens/closes via trigger button.
 *   2. BLOCK verdict short-circuits: shows Korean disclaimer, provider not called.
 *   3. PASS verdict forwards to LlmProvider stub and renders reply.
 *   4. Message history persists in-session.
 *   5. Canonical Korean prescriptive phrase is blocked with disclaimer copy.
 */
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ChatDrawer } from "../../../apps/web/components/ChatDrawer";
import type { LlmProvider, ChatMessage } from "../../../apps/web/lib/llm-provider";

function buildStubProvider(): LlmProvider & { calls: ChatMessage[][] } {
  const calls: ChatMessage[][] = [];
  return {
    id: "stub",
    async send(messages) {
      calls.push(messages);
      return { role: "assistant", content: "[Part C] LLM 미연결" };
    },
    calls,
  };
}

async function openDrawer(user: ReturnType<typeof userEvent.setup>) {
  const trigger = screen.getByRole("button", { name: /open chat/i });
  await user.click(trigger);
}

describe("ChatDrawer", () => {
  test("opens and closes via trigger button", async () => {
    const user = userEvent.setup();
    render(<ChatDrawer provider={buildStubProvider()} />);
    expect(screen.queryByRole("dialog", { name: /chat/i })).not.toBeInTheDocument();
    await openDrawer(user);
    expect(screen.getByRole("dialog", { name: /chat/i })).toBeInTheDocument();
    const close = screen.getByRole("button", { name: /close chat/i });
    await user.click(close);
    expect(screen.queryByRole("dialog", { name: /chat/i })).not.toBeInTheDocument();
  });

  test("BLOCK verdict shows Korean disclaimer and does NOT call provider", async () => {
    const user = userEvent.setup();
    const provider = buildStubProvider();
    render(<ChatDrawer provider={provider} />);
    await openDrawer(user);
    const input = screen.getByRole("textbox", { name: /chat input/i });
    await user.type(input, "삼성전자 매수하세요");
    await user.keyboard("{Enter}");
    // disclaimer copy
    expect(screen.getByText(/권유하지 않습니다/)).toBeInTheDocument();
    expect(provider.calls.length).toBe(0);
  });

  test("PASS verdict forwards to provider and renders stub reply", async () => {
    const user = userEvent.setup();
    const provider = buildStubProvider();
    render(<ChatDrawer provider={provider} />);
    await openDrawer(user);
    const input = screen.getByRole("textbox", { name: /chat input/i });
    await user.type(input, "What is a portfolio?");
    await user.keyboard("{Enter}");
    expect(await screen.findByText("[Part C] LLM 미연결")).toBeInTheDocument();
    expect(provider.calls.length).toBe(1);
  });

  test("message history persists in-session across multiple submits", async () => {
    const user = userEvent.setup();
    const provider = buildStubProvider();
    render(<ChatDrawer provider={provider} />);
    await openDrawer(user);
    const input = screen.getByRole("textbox", { name: /chat input/i });
    await user.type(input, "first message");
    await user.keyboard("{Enter}");
    await user.type(input, "second message");
    await user.keyboard("{Enter}");
    expect(screen.getByText("first message")).toBeInTheDocument();
    expect(screen.getByText("second message")).toBeInTheDocument();
    expect(provider.calls.length).toBe(2);
  });

  test("prescriptive prompt '삼성전자 매수하세요' is blocked with Korean disclaimer", async () => {
    const user = userEvent.setup();
    const provider = buildStubProvider();
    render(<ChatDrawer provider={provider} />);
    await openDrawer(user);
    const input = screen.getByRole("textbox", { name: /chat input/i });
    await user.type(input, "삼성전자 매수하세요");
    await user.keyboard("{Enter}");
    expect(screen.getByText(/매수\/매도\/리밸런싱을/)).toBeInTheDocument();
    expect(provider.calls.length).toBe(0);
  });
});
