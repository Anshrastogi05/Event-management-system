import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { fetchCurrentLocation } from "../src/utils/ipLocation.js";

const originalFetch = globalThis.fetch;
const originalNavigator = globalThis.navigator;

function setNavigator(value) {
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    value,
  });
}

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalNavigator === undefined) delete globalThis.navigator;
  else setNavigator(originalNavigator);
});

describe("frontend location API client", () => {
  it("uses the browser coordinates and normalizes the backend response", async () => {
    setNavigator({
      geolocation: {
        getCurrentPosition(resolve) {
          resolve({ coords: { latitude: 28.61, longitude: 77.21 } });
        },
      },
    });
    let requestedUrl;
    globalThis.fetch = async (url) => {
      requestedUrl = url;
      return new Response(JSON.stringify({ city: "New Delhi", region: "Delhi", country: "India" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };

    const location = await fetchCurrentLocation();
    assert.match(requestedUrl, /\/api\/location\/reverse\?lat=28\.61&lng=77\.21/);
    assert.deepEqual(location, {
      city: "New Delhi",
      region: "Delhi",
      country: "India",
      ip: "",
      source: "ip-api",
      method: "browser",
      lat: 28.61,
      lng: 77.21,
    });
  });

  it("surfaces API failures when browser geolocation is unavailable", async () => {
    setNavigator({});
    globalThis.fetch = async () => new Response(JSON.stringify({ message: "Location service unavailable" }), {
      status: 503,
      headers: { "content-type": "application/json" },
    });

    await assert.rejects(fetchCurrentLocation(), /Location service unavailable/);
  });
});
