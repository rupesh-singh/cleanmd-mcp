import { describe, expect, it, vi } from "vitest";
import {
  APIMARKET_ENDPOINT,
  callCleanMdApi,
  RAPIDAPI_ENDPOINT,
  RAPIDAPI_HOST,
  resolveProvider,
} from "../src/client.js";

describe("cleanmd-mcp client", () => {
  it("resolves API.market credentials when APIMARKET_API_KEY is set", () => {
    const resolved = resolveProvider({ APIMARKET_API_KEY: "apim-key-123" });
    expect(resolved.provider).toBe("apimarket");
    expect(resolved.endpoint).toBe(APIMARKET_ENDPOINT);
    expect(resolved.headers["x-api-market-key"]).toBe("apim-key-123");
  });

  it("resolves RapidAPI credentials when RAPIDAPI_KEY is set", () => {
    const resolved = resolveProvider({ RAPIDAPI_KEY: "rapid-key-456" });
    expect(resolved.provider).toBe("rapidapi");
    expect(resolved.endpoint).toBe(RAPIDAPI_ENDPOINT);
    expect(resolved.headers["X-RapidAPI-Key"]).toBe("rapid-key-456");
    expect(resolved.headers["X-RapidAPI-Host"]).toBe(RAPIDAPI_HOST);
  });

  it("throws a helpful setup error when no credentials are provided", () => {
    expect(() => resolveProvider({})).toThrow(/RAPIDAPI_KEY.*APIMARKET_API_KEY/);
  });

  it("calls CleanMD API and returns structured Markdown response", async () => {
    const mockFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          ok: true,
          source: "url",
          finalUrl: "https://example.com",
          upstreamStatus: 200,
          markdown: "# Example Domain",
          truncated: false,
          originalChars: 16,
          metadata: {
            title: "Example Domain",
            author: null,
            excerpt: null,
            siteName: null,
            publishedAt: null,
            lang: "en",
            wordCount: 2,
            approxTokens: 4,
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    ) as unknown as typeof fetch;

    const result = await callCleanMdApi(
      { url: "https://example.com" },
      { RAPIDAPI_KEY: "test-key" },
      mockFetch
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.markdown).toBe("# Example Domain");
      expect(result.metadata.approxTokens).toBe(4);
    }
  });

  it("surfaces clean API error messages on non-2xx responses", async () => {
    const mockFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          ok: false,
          errorCode: "PLAN_UPGRADE_REQUIRED",
          message: "RAG chunking requires PRO plan.",
        }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      )
    ) as unknown as typeof fetch;

    await expect(
      callCleanMdApi(
        { url: "https://example.com", chunk: true },
        { RAPIDAPI_KEY: "test-key" },
        mockFetch
      )
    ).rejects.toThrow(/PLAN_UPGRADE_REQUIRED.*PRO plan/);
  });
});
