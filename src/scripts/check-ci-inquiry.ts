import config from "../../payload.config";
import { getPayload } from "payload";

async function main() {
  if (process.env.CI !== "true" || process.env.GITHUB_ACTIONS !== "true") {
    throw new Error("This integration check is restricted to GitHub Actions CI.");
  }
  const databaseURL = new URL(process.env.DATABASE_URL ?? "");
  if (
    databaseURL.hostname !== "127.0.0.1" ||
    databaseURL.port !== "5432" ||
    databaseURL.pathname !== "/boli" ||
    databaseURL.username !== "postgres" ||
    databaseURL.password !== "postgres"
  ) {
    throw new Error("Refusing to query a database outside the disposable CI PostgreSQL service.");
  }

  const baseURL = process.env.CI_BASE_URL ?? "http://127.0.0.1:3210";
  const loginResponse = await fetch(new URL("/api/users/login", baseURL), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "ci-admin@example.invalid",
      password: "ci-only-admin-password-not-for-production",
    }),
  });
  if (!loginResponse.ok) {
    throw new Error(`First-admin login failed with HTTP ${loginResponse.status}.`);
  }
  const login = await loginResponse.json();
  if (!login.token) throw new Error("Payload login response did not contain an auth token.");

  const meResponse = await fetch(new URL("/api/users/me", baseURL), {
    headers: { authorization: `JWT ${login.token}` },
  });
  if (!meResponse.ok) throw new Error(`Authenticated admin session failed with HTTP ${meResponse.status}.`);
  const me = await meResponse.json();
  if (me.user?.email !== "ci-admin@example.invalid" || !me.user?.id) {
    throw new Error("Authenticated user endpoint returned the wrong account or omitted its ID.");
  }

  const authenticatedUserCreate = await fetch(new URL("/api/users", baseURL), {
    method: "POST",
    headers: {
      authorization: `JWT ${login.token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      email: "ci-second-admin@example.invalid",
      password: "ci-only-second-admin-password",
      name: "Must Not Be Created",
    }),
  });
  if (authenticatedUserCreate.status !== 403) {
    throw new Error(`Authenticated administrator must not create another user; received HTTP ${authenticatedUserCreate.status}.`);
  }

  const anonymousUserCreate = await fetch(new URL("/api/users", baseURL), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "ci-unauthorized-admin@example.invalid",
      password: "ci-only-unauthorized-password",
      name: "Unauthorized Admin",
    }),
  });
  if (anonymousUserCreate.status !== 403) {
    throw new Error(`Anonymous administrator creation must be forbidden; received HTTP ${anonymousUserCreate.status}.`);
  }

  const invalidJson = await fetch(new URL("/api/inquiries", baseURL), {
    method: "POST",
    headers: { "content-type": "application/json", "x-real-ip": "203.0.113.42" },
    body: "{invalid-json",
  });
  if (invalidJson.status !== 400) {
    throw new Error(`Malformed inquiry JSON must return HTTP 400; received HTTP ${invalidJson.status}.`);
  }

  const missingFields = await fetch(new URL("/api/inquiries", baseURL), {
    method: "POST",
    headers: { "content-type": "application/json", "x-real-ip": "203.0.113.43" },
    body: JSON.stringify({ name: "Incomplete Buyer" }),
  });
  if (missingFields.status !== 400) {
    throw new Error(`Incomplete inquiry must return HTTP 400; received HTTP ${missingFields.status}.`);
  }

  const oversized = await fetch(new URL("/api/inquiries", baseURL), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "content-length": "20001",
      "x-real-ip": "203.0.113.44",
    },
    body: "x".repeat(20001),
  });
  if (oversized.status !== 413) {
    throw new Error(`Oversized inquiry must return HTTP 413; received HTTP ${oversized.status}.`);
  }

  const email = `ci-inquiry-${Date.now()}@example.invalid`;
  const response = await fetch(new URL("/api/inquiries", baseURL), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-real-ip": "203.0.113.41",
    },
    body: JSON.stringify({
      name: "CI Integration Buyer",
      company: "Disposable CI Fixture Ltd",
      email,
      country: "US",
      interest: "Glassware",
      models: "CI-MODEL-01",
      quantity: "500",
      language: "en",
      message: "Disposable PostgreSQL inquiry persistence test.",
      sourcePage: "/ci-integration",
    }),
  });
  if (response.status !== 201) {
    throw new Error(`Inquiry endpoint failed with HTTP ${response.status}: ${await response.text()}`);
  }

  const payload = await getPayload({ config });
  try {
    const saved = await payload.find({
      collection: "inquiries",
      where: { email: { equals: email } },
      limit: 2,
      depth: 0,
      overrideAccess: true,
    });
    if (saved.totalDocs !== 1) throw new Error("Inquiry endpoint did not persist exactly one PostgreSQL record.");
    const inquiry = saved.docs[0];
    if (
      inquiry.name !== "CI Integration Buyer" ||
      inquiry.company !== "Disposable CI Fixture Ltd" ||
      inquiry.country !== "US" ||
      inquiry.models !== "CI-MODEL-01" ||
      inquiry.quantity !== "500" ||
      inquiry.status !== "new" ||
      inquiry.sourcePage !== "/ci-integration"
    ) {
      throw new Error("Persisted inquiry fields do not match the submitted payload.");
    }
    console.log("Payload admin login/session and anonymous inquiry HTTP-to-PostgreSQL persistence passed.");
  } finally {
    await payload.destroy();
  }
}

await main();
