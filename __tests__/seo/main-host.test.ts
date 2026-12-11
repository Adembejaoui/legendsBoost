import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

function req(url: string, host: string) {
  return new NextRequest(url, { headers: { host } });
}

describe("one public host (proxy)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("sends www to the bare domain when APP_URL is the bare domain", async () => {
    vi.stubEnv("APP_URL", "https://legendsboost.com");
    const res = await proxy(req("https://www.legendsboost.com/fr/games?x=1", "www.legendsboost.com"));
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://legendsboost.com/fr/games?x=1");
  });

  it("sends the bare domain to www when APP_URL is www", async () => {
    vi.stubEnv("APP_URL", "https://www.legendsboost.com");
    const res = await proxy(req("https://legendsboost.com/", "legendsboost.com"));
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://www.legendsboost.com/");
  });

  it("leaves the main host and unrelated hosts alone", async () => {
    vi.stubEnv("APP_URL", "https://legendsboost.com");
    for (const host of ["legendsboost.com", "localhost:3000", "something.hostingersite.com"]) {
      const res = await proxy(req(`https://${host}/games`, host));
      expect(res.headers.get("location") ?? "").not.toContain("legendsboost.com/games");
    }
  });
});
