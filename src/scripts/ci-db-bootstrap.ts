import config from "../../payload.config";
import { getPayload } from "payload";

function assertDisposableCiDatabase() {
  if (process.env.CI !== "true" || process.env.GITHUB_ACTIONS !== "true") {
    throw new Error("This bootstrap is restricted to GitHub Actions CI.");
  }
  const raw = process.env.DATABASE_URL;
  if (!raw) throw new Error("DATABASE_URL is required.");
  const url = new URL(raw);
  if (
    url.hostname !== "127.0.0.1" ||
    url.port !== "5432" ||
    url.pathname !== "/boli" ||
    url.username !== "postgres" ||
    url.password !== "postgres"
  ) {
    throw new Error("Refusing to initialize a database outside the disposable GitHub Actions PostgreSQL service.");
  }
  if (!process.env.PAYLOAD_SECRET?.startsWith("ci-only-")) {
    throw new Error("Refusing to run without the CI-only Payload secret marker.");
  }
}

async function main() {
  assertDisposableCiDatabase();
  if (process.env.NODE_ENV !== "development") {
    throw new Error("Schema push is permitted here only in NODE_ENV=development on the disposable CI database.");
  }

  const payload = await getPayload({ config });
  try {
    const existing = await payload.find({
      collection: "users",
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    if (existing.totalDocs !== 0) {
      throw new Error("Expected an empty disposable database before first-admin bootstrap.");
    }

    const email = "ci-admin@example.invalid";
    const password = "ci-only-admin-password-not-for-production";
    const admin = await payload.create({
      collection: "users",
      data: { email, password, name: "CI Integration Admin" },
      overrideAccess: true,
    });
    if (!admin.id || admin.email !== email) {
      throw new Error("Payload did not persist the first administrator.");
    }

    const persisted = await payload.findByID({
      collection: "users",
      id: admin.id,
      depth: 0,
      overrideAccess: true,
    });
    if (persisted.email !== email) {
      throw new Error("First administrator could not be read back from PostgreSQL.");
    }

    console.log("Payload schema push and first-admin bootstrap passed on disposable CI PostgreSQL.");
  } finally {
    await payload.destroy();
  }
}

await main();
