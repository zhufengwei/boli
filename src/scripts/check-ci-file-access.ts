import sharp from "sharp";

const baseURL = process.env.CI_BASE_URL ?? "http://127.0.0.1:3210";
const adminEmail = "ci-admin@example.invalid";
const adminPassword = "ci-only-admin-password-not-for-production";
type UploadedDocument = { id: string | number; filename: string; url: string; sizes?: Record<string, { url?: string }> };

function assertCiDatabase() {
  if (process.env.CI !== "true" || process.env.GITHUB_ACTIONS !== "true") {
    throw new Error("File access integration checks are restricted to GitHub Actions CI.");
  }
  const databaseURL = new URL(process.env.DATABASE_URL ?? "");
  if (
    databaseURL.hostname !== "127.0.0.1" ||
    databaseURL.port !== "5432" ||
    databaseURL.pathname !== "/boli" ||
    databaseURL.username !== "postgres" ||
    databaseURL.password !== "postgres"
  ) {
    throw new Error("Refusing file access checks outside disposable CI PostgreSQL.");
  }
}

async function expectStatus(label: string, response: Response, expected: number) {
  if (response.status !== expected) {
    throw new Error(`${label}: expected HTTP ${expected}, received HTTP ${response.status}.`);
  }
}

async function expectDenied(label: string, response: Response) {
  if (![401, 403, 404].includes(response.status)) {
    throw new Error(`${label}: expected a denied response (401/403/404), received HTTP ${response.status}.`);
  }
}

async function expectAnonymousCreateDenied(collection: string) {
  const response = await fetch(new URL(`/api/${collection}`, baseURL), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  await expectDenied(`Anonymous ${collection} create must be denied`, response);
}

async function expectAnonymousGlobalUpdateDenied(globalSlug: string) {
  const response = await fetch(new URL(`/api/globals/${globalSlug}`, baseURL), {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  await expectDenied(`Anonymous ${globalSlug} update must be denied`, response);
}

async function expectAnonymousGlobalReadDenied(globalSlug: string, token: string) {
  const response = await fetch(new URL(`/api/globals/${globalSlug}`, baseURL));
  await expectDenied(`Anonymous ${globalSlug} read must be denied`, response);
  await expectStatus(`Administrator ${globalSlug} read must remain available`, await fetch(new URL(`/api/globals/${globalSlug}`, baseURL), { headers: { authorization: `JWT ${token}` } }), 200);
}

async function login() {
  const response = await fetch(new URL("/api/users/login", baseURL), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: adminEmail, password: adminPassword }),
  });
  await expectStatus("CI administrator login", response, 200);
  const body = await response.json();
  if (!body.token) throw new Error("CI administrator login did not return a token.");
  return body.token as string;
}

async function createAdminDocument(collection: string, token: string, data: Record<string, unknown>, query = "") {
  const response = await fetch(new URL(`/api/${collection}${query}`, baseURL), {
    method: "POST",
    headers: { authorization: `JWT ${token}`, "content-type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new Error(`Administrator fixture creation for ${collection} failed with HTTP ${response.status}: ${await response.text()}`);
  }
  const body = await response.json();
  const doc = body.doc ?? body;
  if (!doc.id) throw new Error(`Administrator fixture creation for ${collection} returned no ID.`);
  return doc as { id: string | number };
}

async function expectAnonymousDocumentReadDenied(collection: string, id: string | number, query = "") {
  const response = await fetch(new URL(`/api/${collection}/${id}${query}`, baseURL));
  await expectDenied(`Anonymous ${collection} document read must be denied`, response);
}

function fileForm(fileName: string, mimeType: string, bytes: Uint8Array, fields: Record<string, unknown>) {
  const form = new FormData();
  const arrayBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(arrayBuffer).set(bytes);
  form.append("file", new Blob([arrayBuffer], { type: mimeType }), fileName);
  form.append("_payload", JSON.stringify(fields));
  return form;
}

async function expectAnonymousUploadDenied(collection: "media" | "factory-files", fileName: string, mimeType: string, bytes: Uint8Array, fields: Record<string, unknown>) {
  const response = await fetch(new URL(`/api/${collection}`, baseURL), {
    method: "POST",
    body: fileForm(fileName, mimeType, bytes, fields),
  });
  await expectDenied(`Anonymous ${collection} upload must be denied`, response);
}

async function upload(collection: "media" | "factory-files", token: string, fileName: string, mimeType: string, bytes: Uint8Array, fields: Record<string, unknown>): Promise<UploadedDocument> {
  const response = await fetch(new URL(`/api/${collection}`, baseURL), {
    method: "POST",
    headers: { authorization: `JWT ${token}` },
    body: fileForm(fileName, mimeType, bytes, fields),
  });
  if (!response.ok) {
    throw new Error(`Upload to ${collection} failed with HTTP ${response.status}: ${await response.text()}`);
  }
  const body = await response.json();
  const doc = body.doc ?? body;
  if (!doc.id || !doc.filename || !doc.url) {
    throw new Error(`Upload to ${collection} did not return id, filename and URL.`);
  }
  return doc as UploadedDocument;
}

async function requestFile(url: string, token?: string) {
  return fetch(new URL(url, baseURL), {
    headers: token ? { authorization: `JWT ${token}` } : undefined,
    redirect: "manual",
  });
}

async function expectAnonymousMutationDenied(collection: "media" | "factory-files", id: string | number, token: string) {
  const update = await fetch(new URL(`/api/${collection}/${id}`, baseURL), {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ public: true }),
  });
  await expectDenied(`Anonymous ${collection} update must be denied`, update);
  const remove = await fetch(new URL(`/api/${collection}/${id}`, baseURL), { method: "DELETE" });
  await expectDenied(`Anonymous ${collection} delete must be denied`, remove);
  await expectStatus(`Administrator must still read ${collection} after anonymous mutation attempts`, await fetch(new URL(`/api/${collection}/${id}`, baseURL), { headers: { authorization: `JWT ${token}` } }), 200);
}

async function assertAnonymousCreateDenied(collection: string) {
  const response = await fetch(new URL(`/api/${collection}`, baseURL), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  await expectDenied(`Anonymous ${collection} create must be denied`, response);
}

async function assertAnonymousMutationDenied(collection: "media" | "factory-files", id: string | number, token: string) {
  const update = await fetch(new URL(`/api/${collection}/${id}`, baseURL), {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ public: true }),
  });
  await expectDenied(`Anonymous ${collection} update must be denied`, update);
  const remove = await fetch(new URL(`/api/${collection}/${id}`, baseURL), { method: "DELETE" });
  await expectDenied(`Anonymous ${collection} delete must be denied`, remove);
  await expectStatus(`Administrator must still read ${collection} after anonymous mutation attempts`, await fetch(new URL(`/api/${collection}/${id}`, baseURL), { headers: { authorization: `JWT ${token}` } }), 200);
}

async function assertAnonymousUploadDenied(collection: "media" | "factory-files", fileName: string, mimeType: string, bytes: Uint8Array, fields: Record<string, unknown>) {
  const response = await fetch(new URL(`/api/${collection}`, baseURL), {
    method: "POST",
    body: fileForm(fileName, mimeType, bytes, fields),
  });
  await expectDenied(`Anonymous ${collection} upload must be denied`, response);
}

async function assertPrivatePublicLifecycle(collection: "media" | "factory-files", token: string, fileName: string, mimeType: string, bytes: Uint8Array, fields: Record<string, unknown>) {
  const doc = await upload(collection, token, fileName, mimeType, bytes, { ...fields, public: false });
  const privateURL = String(doc.url);
  await expectDenied(`${collection} private file must deny anonymous access`, await requestFile(privateURL));
  await expectStatus(`${collection} private file must allow administrator access`, await requestFile(privateURL, token), 200);
  await expectDenied(`${collection} private metadata must deny anonymous access`, await fetch(new URL(`/api/${collection}/${doc.id}`, baseURL)));
  await expectStatus(`${collection} private metadata must allow administrator access`, await fetch(new URL(`/api/${collection}/${doc.id}`, baseURL), { headers: { authorization: `JWT ${token}` } }), 200);
  await expectAnonymousMutationDenied(collection, doc.id, token);
  await assertAnonymousMutationDenied(collection, doc.id, token);

  const makePublic = await fetch(new URL(`/api/${collection}/${doc.id}`, baseURL), {
    method: "PATCH",
    headers: { authorization: `JWT ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ public: true }),
  });
  await expectStatus(`${collection} public visibility update`, makePublic, 200);
  await expectStatus(`${collection} public file must allow anonymous access`, await requestFile(privateURL), 200);
  await expectStatus(`${collection} public metadata must allow anonymous access`, await fetch(new URL(`/api/${collection}/${doc.id}`, baseURL)), 200);

  const revokePublic = await fetch(new URL(`/api/${collection}/${doc.id}`, baseURL), {
    method: "PATCH",
    headers: { authorization: `JWT ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ public: false }),
  });
  await expectStatus(`${collection} visibility revocation`, revokePublic, 200);
  await expectDenied(`${collection} revoked file must deny anonymous access`, await requestFile(privateURL));
  await expectDenied(`${collection} revoked metadata must deny anonymous access`, await fetch(new URL(`/api/${collection}/${doc.id}`, baseURL)));
}

async function main() {
  assertCiDatabase();
  const token = await login();

  const visibleSeries = await createAdminDocument("product-series", token, {
    code: "CI-PUBLIC",
    name: "CI Public Category",
    visible: true,
  }, "?locale=en");
  const hiddenSeries = await createAdminDocument("product-series", token, {
    code: "CI-HIDDEN",
    name: "CI Hidden Category",
    visible: false,
  }, "?locale=en");
  const draftProduct = await createAdminDocument("products", token, {
    name: "CI Draft Product",
    slug: "ci-draft-product",
    series: visibleSeries.id,
    published: false,
    _status: "draft",
  }, "?draft=true");
  const publishedProduct = await createAdminDocument("products", token, {
    name: "CI Published Product",
    slug: "ci-published-product",
    series: visibleSeries.id,
    published: true,
    _status: "published",
  });
  const draftPage = await createAdminDocument("site-pages", token, {
    title: "CI Draft Page",
    slug: "ci-draft-page",
    published: false,
  });
  const publishedPage = await createAdminDocument("site-pages", token, {
    title: "CI Published Page",
    slug: "ci-published-page",
    published: true,
  });

  await expectAnonymousDocumentReadDenied("products", draftProduct.id, "?draft=true");
  await expectStatus("Anonymous published product read", await fetch(new URL(`/api/products/${publishedProduct.id}`, baseURL)), 200);
  await expectStatus("Administrator draft product read", await fetch(new URL(`/api/products/${draftProduct.id}?draft=true`, baseURL), { headers: { authorization: `JWT ${token}` } }), 200);
  await expectAnonymousDocumentReadDenied("product-series", hiddenSeries.id, "?locale=en");
  await expectStatus("Anonymous visible product category read", await fetch(new URL(`/api/product-series/${visibleSeries.id}?locale=en`, baseURL)), 200);
  await expectAnonymousDocumentReadDenied("site-pages", draftPage.id);
  await expectStatus("Anonymous published site page read", await fetch(new URL(`/api/site-pages/${publishedPage.id}`, baseURL)), 200);
  for (const collection of ["categories", "media-categories", "model-images"]) {
    await expectDenied(`Anonymous legacy ${collection} reads must be denied`, await fetch(new URL(`/api/${collection}`, baseURL)));
  }

  for (const collection of ["products", "product-series", "site-pages", "categories", "media-categories", "model-images"]) {
    await expectAnonymousCreateDenied(collection);
  }

  for (const globalSlug of ["homepage", "site-settings", "factory-page", "compliance", "quality-page", "about-page", "nomi-listing"]) {
    await expectAnonymousGlobalUpdateDenied(globalSlug);
  }

  for (const globalSlug of ["homepage", "site-settings", "factory-page", "compliance", "quality-page", "about-page", "nomi-listing"]) {
    await expectAnonymousGlobalReadDenied(globalSlug, token);
  }

  for (const collection of ["products", "product-series", "site-pages", "categories", "media-categories", "model-images"]) {
    await assertAnonymousCreateDenied(collection);
  }

  // A valid 1x1 PNG exercises Payload's real upload pipeline and generated
  // image variants without checking in binary fixtures.
  const png = Uint8Array.from(await sharp({
    create: {
      width: 2000,
      height: 1200,
      channels: 4,
      background: { r: 32, g: 96, b: 64, alpha: 1 },
    },
  }).png().toBuffer());
  await assertAnonymousUploadDenied("media", "ci-anonymous-upload.png", "image/png", png, { alt: "Anonymous upload must be rejected", public: true });
  await expectAnonymousUploadDenied("media", "ci-anonymous-upload.png", "image/png", png, { alt: "Anonymous upload must be rejected", public: true });
  const media = await upload("media", token, "ci-private-image.png", "image/png", png, {
    alt: "Disposable CI private image",
    public: "false",
  });
  const privateOriginal = String(media.url);
  await expectDenied("Private Media original must deny anonymous access", await requestFile(privateOriginal));
  await expectStatus("Private Media original must allow administrator access", await requestFile(privateOriginal, token), 200);
  await expectDenied("Private Media metadata must deny anonymous access", await fetch(new URL(`/api/media/${media.id}`, baseURL)));
  await expectAnonymousMutationDenied("media", media.id, token);
  await assertAnonymousMutationDenied("media", media.id, token);

  const cardURL = media.sizes?.card?.url;
  const wideURL = media.sizes?.wide?.url;
  if (!cardURL || !wideURL) throw new Error(`Payload upload did not generate both card and wide image variants: ${JSON.stringify(media.sizes)}; document=${JSON.stringify(media)}`);
  await expectDenied("Private Media card variant must deny anonymous access", await requestFile(String(cardURL)));
  await expectDenied("Private Media wide variant must deny anonymous access", await requestFile(String(wideURL)));
  await expectStatus("Private Media card variant must allow administrator access", await requestFile(String(cardURL), token), 200);

  const makeMediaPublic = await fetch(new URL(`/api/media/${media.id}`, baseURL), {
    method: "PATCH",
    headers: { authorization: `JWT ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ public: true }),
  });
  await expectStatus("Media visibility update", makeMediaPublic, 200);
  await expectStatus("Public Media original must allow anonymous access", await requestFile(privateOriginal), 200);
  await expectStatus("Public Media metadata must allow anonymous access", await fetch(new URL(`/api/media/${media.id}`, baseURL)), 200);
  await expectStatus("Public Media card variant must allow anonymous access", await requestFile(String(cardURL)), 200);
  await expectStatus("Public Media wide variant must allow anonymous access", await requestFile(String(wideURL)), 200);

  const revokeMediaPublic = await fetch(new URL(`/api/media/${media.id}`, baseURL), {
    method: "PATCH",
    headers: { authorization: `JWT ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ public: false }),
  });
  await expectStatus("Media visibility revocation", revokeMediaPublic, 200);
  await expectDenied("Revoked Media original must deny anonymous access", await requestFile(privateOriginal));
  await expectDenied("Revoked Media metadata must deny anonymous access", await fetch(new URL(`/api/media/${media.id}`, baseURL)));
  await expectDenied("Revoked Media card variant must deny anonymous access", await requestFile(String(cardURL)));
  await expectDenied("Revoked Media wide variant must deny anonymous access", await requestFile(String(wideURL)));

  const pdf = Uint8Array.from(Buffer.from("255044462d312e340a312030206f626a3c3c2f547970652f436174616c6f673e3e656e646f626a0a747261696c65723c3c2f526f6f742031203020523e3e0a2525454f46", "hex"));
  await expectAnonymousUploadDenied("factory-files", "ci-anonymous-report.pdf", "application/pdf", pdf, { title: "Anonymous upload must be rejected", kind: "report", public: true });
  await assertPrivatePublicLifecycle("factory-files", token, "ci-private-report.pdf", "application/pdf", pdf, {
    title: "Disposable CI private PDF",
    kind: "report",
  });

  const mp4 = Uint8Array.from(Buffer.from("AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAMUbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAA+gAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAj90cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAA+gAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAPoAAAAAAABAAAAAAG3bWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAABAAAAAQABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABYm1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAASJzdGJsAAAAvnN0c2QAAAAAAAAAAQAAAK5hdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABFUxhdmM2MS4xOS4xMDEgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAANGF2Y0MBZAAK/+EAF2dkAAqs2V7ARAAAAwAEAAADAAg8SJZYAQAGaOvjyyLA/fj4AAAAABBwYXNwAAAAAQAAAAEAAAAUYnRydAAAAAAAABYoAAAAAAAAABhzdHRzAAAAAAAAAAEAAAABAABAAAAAABxzdHNjAAAAAAAAAAEAAAABAAAAAQAAAAEAAAAUc3RzegAAAAAAAALFAAAAAQAAABRzdGNvAAAAAAAAAAEAAANEAAAAYXVkdGEAAABZbWV0YQAAAAAAAAAhaGRscgAAAAAAAAAAbWRpcmFwcGwAAAAAAAAAAAAAAAAsaWxzdAAAACSpdG9vAAAAHGRhdGEAAAABAAAAAExhdmY2MS43LjEwMwAAAAhmcmVlAAACzW1kYXQAAAKtBgX//6ncRem95tlIt5Ys2CDZI+7veDI2NCAtIGNvcmUgMTY0IHIzMTA4IDMxZTE5ZjkgLSBILjI2NC9NUEVHLTQgQVZDIGNvZGVjIC0gQ29weWxlZnQgMjAwMy0yMDIzIC0gaHR0cDovL3d3dy52aWRlb2xhbi5vcmcveDI2NC5odG1sIC0gb3B0aW9uczogY2FiYWM9MSByZWY9MyBkZWJsb2NrPTE6MDowIGFuYWx5c2U9MHgzOjB4MTEzIG1lPWhleCBzdWJtZT03IHBzeT0xIHBzeV9yZD0xLjAwOjAuMDAgbWl4ZWRfcmVmPTEgbWVfcmFuZ2U9MTYgY2hyb21hX21lPTEgdHJlbGxpcz0xIDh4OGRjdD0xIGNxbT0wIGRlYWR6b25lPTIxLDExIGZhc3RfcHNraXA9MSBjaHJvbWFfcXBfb2Zmc2V0PS0yIHRocmVhZHM9MSBsb29rYWhlYWRfdGhyZWFkcz0xIHNsaWNlZF90aHJlYWRzPTAgbnI9MCBkZWNpbWF0ZT0xIGludGVybGFjZWQ9MCBibHVyYXlfY29tcGF0PTAgY29uc3RyYWluZWRfaW50cmE9MCBiZnJhbWVzPTMgYl9weXJhbWlkPTIgYl9hZGFwdD0xIGJfYmlhcz0wIGRpcmVjdD0xIHdlaWdodGI9MSBvcGVuX2dvcD0wIHdlaWdodHA9MiBrZXlpbnQ9MjUwIGtleWludF9taW49MSBzY2VuZWN1dD00MCBpbnRyYV9yZWZyZXNoPTAgcmNfbG9va2FoZWFkPTQwIHJjPWNyZiBtYnRyZWU9MSBjcmY9MjMuMCBxY29tcD0wLjYwIHFwbWluPTAgcXBtYXg9NjkgcXBzdGVwPTQgaXBfcmF0aW89MS40MCBhcT0xOjEuMDAAgAAAABBliIQAFf/+98nvwKbr29+B", "base64"));
  await assertPrivatePublicLifecycle("factory-files", token, "ci-private-video.mp4", "video/mp4", mp4, {
    title: "Disposable CI private video",
    kind: "video",
  });

  console.log("Media originals + card/wide variants and FactoryFiles PDF/video private-public-revoked HTTP access passed.");
}

await main();
