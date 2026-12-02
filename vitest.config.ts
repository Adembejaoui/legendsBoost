import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./__tests__/setup.ts'],
    include: ['__tests__/**/*.test.ts'],
    // Each database test file builds its own in-memory Postgres with every
    // migration; with many files in parallel that is slow, not wrong, so the
    // default 5 s / 10 s limits gave random timeouts (2026-12-02).
    testTimeout: 30_000,
    hookTimeout: 120_000,
    // next-intl imports "next/navigation" without an extension, which plain
    // Node cannot resolve; let Vite process it like app code.
    server: { deps: { inline: ['next-intl'] } },
  },
  resolve: {
    alias: {
      '@': new URL('./', import.meta.url).pathname,
    },
  },
})