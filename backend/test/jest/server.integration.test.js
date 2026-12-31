import assert from "node:assert/strict";
import request from "supertest";
import { app } from "../../src/server.js";

describe("backend HTTP integration", () => {
  it("returns a healthy API response", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("returns a JSON 404 for an unknown endpoint", async () => {
    const response = await request(app).get("/api/does-not-exist");
    expect(response.status).toBe(404);
    expect(response.body.message).toBe("Route not found");
  });

  it("rejects invalid reverse-geocoding coordinates", async () => {
    const response = await request(app)
      .get("/api/location/reverse")
      .query({ lat: 999, lng: 0 });
    expect(response.status).toBe(400);
    expect(response.body.message).toMatch(/latitude and longitude/i);
  });

  it("does not silently turn an endpoint failure into a success", async () => {
    const response = await request(app).get("/api/not-a-real-endpoint");
    assert.notEqual(response.status, 200);
  });
});
