import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET ||= "unit-test-secret";
process.env.MONGO_URI ||= "mongodb://127.0.0.1:27017/eventmanager_test";

const { app } = await import("../src/server.js");
const { buildSeatSectionsFromLayout } = await import("../src/utils/ticketSeats.js");
const { validateSignup } = await import("../src/modules/auth/auth.validator.js");

let listener;
let baseUrl;

before(async () => {
  listener = app.listen(0);
  await new Promise((resolve) => listener.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${listener.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => listener.close((error) => (error ? reject(error) : resolve())));
});

describe("backend HTTP contract", () => {
  it("reports a healthy API", async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: "ok" });
  });

  it("returns JSON for unknown endpoints", async () => {
    const response = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(response.status, 404);
    assert.equal((await response.json()).message, "Route not found");
  });

  it("rejects invalid reverse-geocoding coordinates before calling the provider", async () => {
    const response = await fetch(`${baseUrl}/api/location/reverse?lat=999&lng=0`);
    assert.equal(response.status, 400);
    assert.match((await response.json()).message, /latitude and longitude/i);
  });
});

describe("backend domain validation", () => {
  it("builds sequential seat sections", () => {
    const sections = buildSeatSectionsFromLayout([
      { name: "Premium", rows: 2, seatsPerRow: 3, price: 500 },
    ]);
    assert.deepEqual(sections[0].rows, ["A", "B"]);
    assert.equal(sections[0].price, 500);
  });

  it("rejects invalid signup data", () => {
    let status;
    let payload;
    const req = { body: { name: "A", email: "bad", password: "123" } };
    const res = {
      status(code) {
        status = code;
        return this;
      },
      json(value) {
        payload = value;
      },
    };

    validateSignup(req, res, () => assert.fail("invalid signup reached the controller"));
    assert.equal(status, 400);
    assert.ok(payload.errors.length >= 3);
  });
});
