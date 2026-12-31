import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { requestJson } from "../src/utils/api.js";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("frontend API request helper", () => {
  it("throws the server message for a failed endpoint", async () => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ message: "Events service unavailable" }), {
        status: 503,
        headers: { "content-type": "application/json" },
      });

    await assert.rejects(
      requestJson("/api/events"),
      /Events service unavailable/,
    );
  });
});
