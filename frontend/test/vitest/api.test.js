import { afterEach, describe, expect, it, vi } from "vitest";
import { requestJson } from "../../src/utils/api.js";

afterEach(() => vi.restoreAllMocks());

describe("frontend API request helper", () => {
  it("returns JSON for a successful endpoint", async () => {
    vi.stubGlobal("fetch", vi.fn(async () =>
      new Response(JSON.stringify({ status: "ok" }), { status: 200 }),
    ));
    await expect(requestJson("/api/health")).resolves.toEqual({ status: "ok" });
  });

  it("throws the server message for a failed endpoint", async () => {
    vi.stubGlobal("fetch", vi.fn(async () =>
      new Response(JSON.stringify({ message: "Events service unavailable" }), {
        status: 503,
      }),
    ));
    await expect(requestJson("/api/events")).rejects.toThrow(
      "Events service unavailable",
    );
  });
});
