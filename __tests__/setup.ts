import '@testing-library/jest-dom/vitest'

import { vi } from "vitest";

// The booster "Complete" Riot check is tested on its own
// (__tests__/orders/completion-check.test.ts); other tests assume the target
// is confirmed so they exercise the completion flow itself.
vi.mock("@/lib/orders/completion-check", () => ({
  checkCompletion: vi.fn(async () => ({ result: "reached", detail: "test" })),
  assertBoosterCompletionConfirmed: vi.fn(async () => {}),
  COMPLETION_FRESHNESS_MS: 15 * 60_000,
}));

// Site languages (2026-11-23): components render in English in tests.
// Language-aware links and router behave like the plain Next.js ones (which
// tests mock themselves), and translation hooks read messages/en.json.
vi.mock("@/i18n/navigation", async () => {
  const link = await import("next/link");
  const nav = await import("next/navigation");
  return {
    Link: link.default,
    useRouter: nav.useRouter,
    usePathname: () => (typeof window === "undefined" ? "/" : window.location.pathname),
    redirect: (h: unknown) => {
      throw new Error(`redirect ${JSON.stringify(h)}`);
    },
    getPathname: ({ href }: { href: string }) => href,
  };
});
vi.mock("next-intl", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next-intl")>();
  const { createTranslator } = await import("use-intl/core");
  const messages = (await import("@/messages/en.json")).default;
  return {
    ...actual,
    useLocale: () => "en",
    useTranslations: (namespace?: string) => createTranslator({ locale: "en", messages, namespace: namespace as never }),
  };
});

// "Spend more, save more" (2026-12-02) is off by default in tests so exact
// totals elsewhere stay simple; __tests__/payments/volume-discount.test.ts
// tests it with explicit tiers.
vi.mock("@/lib/pricing/volume-discount", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/pricing/volume-discount")>()),
  DEFAULT_VOLUME_TIERS: [],
}));

// next/font only works inside Next.js: components get plain class names in tests.
vi.mock("@/lib/fonts", () => ({ display: { className: "font-display" }, reading: { className: "font-reading" } }));
