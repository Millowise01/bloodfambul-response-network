import { afterEach, describe, expect, it } from "vitest";
import { authenticateCronRequest } from "./cron-auth";

const req = (auth?: string) =>
  new Request("http://local/api/public/jobs/escalate", {
    method: "POST",
    headers: auth ? { authorization: auth } : {},
  });
const saved = { ...process.env };
afterEach(() => {
  process.env = { ...saved };
});

describe("authenticateCronRequest", () => {
  it("fails closed with 500 when CRON_SECRET is not configured", async () => {
    delete process.env["CRON_SECRET"];
    expect((await authenticateCronRequest(req("Bearer anything")))?.status).toBe(500);
  });
  it("rejects a missing or wrong bearer token with 401", async () => {
    process.env["CRON_SECRET"] = "test-current";
    expect((await authenticateCronRequest(req()))?.status).toBe(401);
    expect((await authenticateCronRequest(req("Bearer wrong")))?.status).toBe(401);
  });
  it("accepts the current secret and, during rotation, the previous one", async () => {
    process.env["CRON_SECRET"] = "test-current";
    process.env["CRON_SECRET_PREVIOUS"] = "test-previous";
    expect(await authenticateCronRequest(req("Bearer test-current"))).toBeNull();
    expect(await authenticateCronRequest(req("Bearer test-previous"))).toBeNull();
  });
  it("ignores the old Lovable variable name", async () => {
    delete process.env["CRON_SECRET"];
    process.env["LOVABLE_CRON_SECRET"] = "test-legacy";
    expect((await authenticateCronRequest(req("Bearer test-legacy")))?.status).toBe(500);
  });
});
