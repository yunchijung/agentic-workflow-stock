/**
 * Root layout — I-2 Part A.
 *
 * Responsibilities:
 *   - Sets lang="ko-KR" on <html> (Korean is the primary locale).
 *   - Declares a PIPA consent banner slot (no-op component in Part A; Part B
 *     replaces it with the real banner once the consent service exists).
 *   - Mounts FeatureRegistryProvider and LlmProviderContext so every client
 *     child can read the registry and the (stub) LLM provider.
 *
 * TODO(HR-07): mount minor-consent banner component in Part B.
 */
import React from "react";
import { FeatureRegistryProvider } from "../lib/feature-registry-provider";
import { LlmProviderContext, StubLlmProvider } from "../lib/llm-provider";

export const metadata = {
  title: "Portfolio Dashboard",
  description: "Korean retail investor portfolio consolidator (I-2 Part A shell)",
};

function MinorConsentBannerSlot(): JSX.Element {
  // TODO(HR-07): replace with real PIPA minor-consent banner in Part B.
  return <div data-slot="minor-consent-banner" hidden />;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko-KR">
      <body>
        <FeatureRegistryProvider>
          <LlmProviderContext.Provider value={new StubLlmProvider()}>
            <MinorConsentBannerSlot />
            {children}
          </LlmProviderContext.Provider>
        </FeatureRegistryProvider>
      </body>
    </html>
  );
}
