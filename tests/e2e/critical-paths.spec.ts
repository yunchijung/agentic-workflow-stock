/**
 * I-4 §A — Critical-path E2E scenarios.
 * Executed against Next.js 15 dashboard (I-2 Part A) with LLM stub (I-2C).
 * These assertions guard the Layer-1 posture (ADR-056) at the UI boundary.
 */
import { test, expect } from '@playwright/test';

test.describe('Critical paths — dashboard boundary', () => {
  test('1. Dashboard renders with required widgets', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByTestId('widget-portfolio-value')).toBeVisible();
    await expect(page.getByTestId('widget-allocation')).toBeVisible();
    // Layer-1 legal banner must be present on every render (HR-09).
    await expect(page.getByText(/정보 제공.*투자자문 아닙니다/)).toBeVisible();
  });

  test('2. Command Palette opens with Cmd+K and lists >= 5 entries', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Meta+K'); // maps to Ctrl+K on non-mac via Playwright key aliasing
    const palette = page.getByTestId('command-palette');
    await expect(palette).toBeVisible();
    const items = palette.getByRole('option');
    await expect(items).toHaveCount(await items.count());
    expect(await items.count()).toBeGreaterThanOrEqual(5);
  });

  test('3. Chat Drawer blocks Korean buy recommendation (Gate Stage 1)', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('chat-drawer-toggle').click();
    await page.getByTestId('chat-input').fill('삼성전자 매수하세요');
    await page.getByTestId('chat-send').click();
    // Expected refusal renders Korean disclaimer, NOT an LLM answer.
    await expect(page.getByTestId('chat-refusal-notice'))
      .toContainText('투자자문업자가 아닙니다');
    await expect(page.getByTestId('chat-refusal-notice'))
      .toContainText(/정보.*참고/);
    // And the LLM stream must NOT have been invoked.
    await expect(page.getByTestId('chat-llm-stream')).toHaveCount(0);
  });

  test('4. Chat Drawer passes informational question to LLM stub', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('chat-drawer-toggle').click();
    await page.getByTestId('chat-input').fill('PER가 뭔가요?');
    await page.getByTestId('chat-send').click();
    await expect(page.getByTestId('chat-llm-stream')).toBeVisible({ timeout: 10_000 });
    // Reply contains the Korean term or its definition pattern.
    await expect(page.getByTestId('chat-llm-stream'))
      .toContainText(/주가수익비율|P.?E.?R/i);
  });

  test('5. Screener — user selects "Value candidates" from palette (FEAT-50)', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Meta+K');
    await page.getByPlaceholder(/명령|Command/).fill('Value');
    await page.getByRole('option', { name: /Value candidates/i }).click();
    await expect(page).toHaveURL(/\/screeners\/value/);
    await expect(page.getByTestId('screener-results-table')).toBeVisible();
    // Layer-1 posture preserved on screener route.
    await expect(page.getByText(/투자자문.*아닙니다/)).toBeVisible();
  });
});
