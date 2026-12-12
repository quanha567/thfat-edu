import { afterAll, afterEach, beforeAll, describe, expect, it } from "bun:test";

import { decodeJwt, exportJWK, exportPKCS8, generateKeyPair, SignJWT, type JWK } from "jose";

import { env } from "./env";
import {
  createFirebaseUser,
  createOrReplaceFirebaseUser,
  deleteFirebaseUser,
  FirebaseRestError,
  generateFirebasePasswordResetLink,
  getFirebaseUidByEmail,
  revokeFirebaseUserSessions,
  updateFirebaseUser,
  verifyFirebaseIdToken,
} from "./firebase";

const PROJECT_ID = "test-project";
const CLIENT_EMAIL = "admin@test-project.iam.gserviceaccount.com";
const KEY_ID = "test-key-id";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const IDENTITY_URL = `https://identitytoolkit.googleapis.com/v1/projects/${PROJECT_ID}`;

type TSigningKey = Awaited<ReturnType<typeof generateKeyPair>>["privateKey"];
type TFetchCall = { url: string; init: RequestInit | undefined };
type TRoute = (call: TFetchCall) => Response;

const originalFetch = globalThis.fetch;
const originalEnv = {
  nodeEnv: env.NODE_ENV,
  projectId: env.FIREBASE_PROJECT_ID,
  clientEmail: env.FIREBASE_CLIENT_EMAIL,
  privateKey: env.FIREBASE_PRIVATE_KEY,
  servicePath: env.FIREBASE_SERVICE_ACCOUNT_PATH,
};

let idTokenKey: TSigningKey;
let jwks: { keys: JWK[] };

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function resolveUrl(input: RequestInfo | URL): string {
  if (typeof input === "string") {
    return input;
  }

  return input instanceof URL ? input.href : input.url;
}

/** Thay `fetch` toàn cục: JWKS và token OAuth có sẵn, route còn lại do từng test cung cấp. */
function mockFetch(route: TRoute = () => jsonResponse({})): TFetchCall[] {
  const calls: TFetchCall[] = [];

  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = resolveUrl(input);
    const call = { url, init };

    calls.push(call);

    if (url === JWKS_URL) {
      return jsonResponse(jwks);
    }

    if (url === TOKEN_URL) {
      return jsonResponse({ access_token: "access-token-1", expires_in: 3600 });
    }

    return route(call);
  }) as unknown as typeof fetch;

  return calls;
}

function identityCalls(calls: TFetchCall[]): TFetchCall[] {
  return calls.filter((call) => call.url.startsWith(IDENTITY_URL));
}

function bodyOf(call: TFetchCall | undefined): Record<string, unknown> {
  return JSON.parse(String(call?.init?.body ?? "{}")) as Record<string, unknown>;
}

type TSignTokenOptions = {
  audience?: string;
  issuer?: string;
  email?: string | null;
  expiresAt?: number;
  key?: TSigningKey;
};

async function signIdToken({
  audience = PROJECT_ID,
  issuer = `https://securetoken.google.com/${PROJECT_ID}`,
  email = "student@example.com",
  expiresAt = Math.floor(Date.now() / 1000) + 3600,
  key = idTokenKey,
}: TSignTokenOptions = {}): Promise<string> {
  return new SignJWT({
    ...(email === null ? {} : { email }),
    email_verified: true,
    name: "Student A",
    picture: "https://example.com/a.png",
  })
    .setProtectedHeader({ alg: "RS256", kid: KEY_ID })
    .setSubject("uid-123")
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(key);
}

beforeAll(async () => {
  const idPair = await generateKeyPair("RS256", { extractable: true });
  const servicePair = await generateKeyPair("RS256", { extractable: true });

  idTokenKey = idPair.privateKey;
  jwks = { keys: [{ ...(await exportJWK(idPair.publicKey)), kid: KEY_ID, alg: "RS256" }] };

  env.FIREBASE_PROJECT_ID = PROJECT_ID;
  env.FIREBASE_CLIENT_EMAIL = CLIENT_EMAIL;
  env.FIREBASE_PRIVATE_KEY = await exportPKCS8(servicePair.privateKey);
  env.FIREBASE_SERVICE_ACCOUNT_PATH = undefined;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  env.NODE_ENV = originalEnv.nodeEnv;
});

afterAll(() => {
  env.NODE_ENV = originalEnv.nodeEnv;
  env.FIREBASE_PROJECT_ID = originalEnv.projectId;
  env.FIREBASE_CLIENT_EMAIL = originalEnv.clientEmail;
  env.FIREBASE_PRIVATE_KEY = originalEnv.privateKey;
  env.FIREBASE_SERVICE_ACCOUNT_PATH = originalEnv.servicePath;
});

describe("verifyFirebaseIdToken", () => {
  it("accepts a valid token and maps its claims", async () => {
    mockFetch();

    const decoded = await verifyFirebaseIdToken(await signIdToken());

    expect(decoded).toEqual({
      uid: "uid-123",
      email: "student@example.com",
      emailVerified: true,
      name: "Student A",
      picture: "https://example.com/a.png",
    });
  });

  it("rejects a token issued for another project (audience)", async () => {
    mockFetch();

    await expect(verifyFirebaseIdToken(await signIdToken({ audience: "other" }))).rejects.toThrow();
  });

  it("rejects a token with a wrong issuer", async () => {
    mockFetch();

    const token = await signIdToken({ issuer: "https://securetoken.google.com/other" });

    await expect(verifyFirebaseIdToken(token)).rejects.toThrow();
  });

  it("rejects an expired token", async () => {
    mockFetch();

    const token = await signIdToken({ expiresAt: Math.floor(Date.now() / 1000) - 60 });

    await expect(verifyFirebaseIdToken(token)).rejects.toThrow();
  });

  it("rejects a token signed with a key that is not in the JWKS", async () => {
    mockFetch();

    const { privateKey } = await generateKeyPair("RS256");

    await expect(verifyFirebaseIdToken(await signIdToken({ key: privateKey }))).rejects.toThrow();
  });

  it("rejects a token without an email", async () => {
    mockFetch();

    await expect(verifyFirebaseIdToken(await signIdToken({ email: null }))).rejects.toThrow(
      "FIREBASE_TOKEN_MISSING_EMAIL",
    );
  });

  it("rejects garbage input", async () => {
    mockFetch();

    await expect(verifyFirebaseIdToken("not-a-jwt")).rejects.toThrow();
  });

  // NODE_ENV phụ thuộc cách chạy test (`bun test` là "test", `bun --filter` là "development"),
  // nên các test dưới đây tự đặt giá trị thay vì giả định.
  it("accepts the mock token only when NODE_ENV is test", async () => {
    env.NODE_ENV = "test";

    const decoded = await verifyFirebaseIdToken("mock-token:a@b.co");

    expect(decoded).toMatchObject({ uid: "mock-uid-a@b.co", email: "a@b.co" });
  });

  it("never accepts the mock token in production", async () => {
    env.NODE_ENV = "production";
    mockFetch();

    await expect(verifyFirebaseIdToken("mock-token:a@b.co")).rejects.toThrow();
  });
});

describe("Identity Toolkit admin calls", () => {
  it("exchanges a signed service-account assertion for an access token", async () => {
    const calls = mockFetch(() => jsonResponse({ localId: "new-uid" }));

    await createFirebaseUser({ email: "a@b.co" });

    const tokenCall = calls.find((call) => call.url === TOKEN_URL);
    const form = new URLSearchParams(String(tokenCall?.init?.body));
    const claims = decodeJwt(form.get("assertion") ?? "");

    expect(form.get("grant_type")).toBe("urn:ietf:params:oauth:grant-type:jwt-bearer");
    expect(claims).toMatchObject({
      iss: CLIENT_EMAIL,
      sub: CLIENT_EMAIL,
      aud: TOKEN_URL,
      scope: "https://www.googleapis.com/auth/identitytoolkit",
    });
  });

  it("reuses the cached access token across calls", async () => {
    const calls = mockFetch(() => jsonResponse({ localId: "x" }));

    await createFirebaseUser({ email: "a@b.co" });
    await deleteFirebaseUser("x");

    expect(calls.filter((call) => call.url === TOKEN_URL).length).toBeLessThanOrEqual(1);
  });

  it("creates a user as verified and returns its uid", async () => {
    const calls = mockFetch(() => jsonResponse({ localId: "new-uid" }));

    const result = await createFirebaseUser({
      email: "a@b.co",
      password: "Secret123@",
      displayName: "A",
    });
    const call = identityCalls(calls)[0];

    expect(result).toEqual({ uid: "new-uid" });
    expect(call?.url).toBe(`${IDENTITY_URL}/accounts`);
    expect(new Headers(call?.init?.headers).get("authorization")).toBe("Bearer access-token-1");
    expect(bodyOf(call)).toEqual({
      email: "a@b.co",
      emailVerified: true,
      password: "Secret123@",
      displayName: "A",
    });
  });

  it("maps update fields to Identity Toolkit names", async () => {
    const calls = mockFetch();

    await updateFirebaseUser({
      uid: "u1",
      email: "n@b.co",
      displayName: "N",
      photoUrl: "https://x/y.png",
      disabled: true,
    });
    const call = identityCalls(calls)[0];

    expect(call?.url).toBe(`${IDENTITY_URL}/accounts:update`);
    expect(bodyOf(call)).toEqual({
      localId: "u1",
      email: "n@b.co",
      displayName: "N",
      photoUrl: "https://x/y.png",
      disableUser: true,
    });
  });

  it("clears the photo when photoUrl is an empty string", async () => {
    const calls = mockFetch();

    await updateFirebaseUser({ uid: "u1", photoUrl: "" });

    expect(bodyOf(identityCalls(calls)[0])).toEqual({
      localId: "u1",
      deleteAttribute: ["PHOTO_URL"],
    });
  });

  it("can re-enable a disabled user (disabled: false is sent)", async () => {
    const calls = mockFetch();

    await updateFirebaseUser({ uid: "u1", disabled: false });

    expect(bodyOf(identityCalls(calls)[0])).toEqual({ localId: "u1", disableUser: false });
  });

  it("revokes sessions by setting validSince to the current time", async () => {
    const calls = mockFetch();
    const before = Math.floor(Date.now() / 1000);

    await revokeFirebaseUserSessions("u1");

    const body = bodyOf(identityCalls(calls)[0]);

    expect(body.localId).toBe("u1");
    expect(Number(body.validSince)).toBeGreaterThanOrEqual(before);
  });

  it("deletes a user", async () => {
    const calls = mockFetch();

    await deleteFirebaseUser("u1");
    const call = identityCalls(calls)[0];

    expect(call?.url).toBe(`${IDENTITY_URL}/accounts:delete`);
    expect(bodyOf(call)).toEqual({ localId: "u1" });
  });

  it("returns the password reset link", async () => {
    const calls = mockFetch(() => jsonResponse({ oobLink: "https://reset.example/link" }));

    const link = await generateFirebasePasswordResetLink("a@b.co");

    expect(link).toBe("https://reset.example/link");
    expect(bodyOf(identityCalls(calls)[0])).toEqual({
      requestType: "PASSWORD_RESET",
      email: "a@b.co",
      returnOobLink: true,
    });
  });

  it("throws when Firebase returns no reset link", async () => {
    mockFetch(() => jsonResponse({}));

    await expect(generateFirebasePasswordResetLink("a@b.co")).rejects.toThrow("reset link");
  });

  it("looks a user up by email and returns null when none exists", async () => {
    mockFetch(() => jsonResponse({ users: [{ localId: "found-uid" }] }));
    expect(await getFirebaseUidByEmail("a@b.co")).toBe("found-uid");

    mockFetch(() => jsonResponse({}));
    expect(await getFirebaseUidByEmail("none@b.co")).toBeNull();
  });

  it("surfaces Firebase error codes as FirebaseRestError", async () => {
    mockFetch(() => jsonResponse({ error: { message: "EMAIL_EXISTS" } }, 400));

    const error = await createFirebaseUser({ email: "a@b.co" }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(FirebaseRestError);
    expect(error).toMatchObject({ code: "EMAIL_EXISTS", status: 400 });
  });

  it("replaces an orphaned account when the email already exists", async () => {
    let createAttempts = 0;
    const calls = mockFetch(({ url }) => {
      if (url === `${IDENTITY_URL}/accounts:lookup`) {
        return jsonResponse({ users: [{ localId: "orphan-uid" }] });
      }

      if (url !== `${IDENTITY_URL}/accounts`) return jsonResponse({});

      createAttempts += 1;

      return createAttempts === 1
        ? jsonResponse({ error: { message: "EMAIL_EXISTS" } }, 400)
        : jsonResponse({ localId: "new-uid" });
    });

    const result = await createOrReplaceFirebaseUser({ email: "a@b.co", password: "Secret123@" });
    const requests = identityCalls(calls);

    expect(result).toEqual({ uid: "new-uid" });
    expect(requests.map((call) => call.url.replace(IDENTITY_URL, ""))).toEqual([
      "/accounts",
      "/accounts:lookup",
      "/accounts:delete",
      "/accounts",
    ]);
    expect(bodyOf(requests[2])).toEqual({ localId: "orphan-uid" });
    expect(bodyOf(requests[3])).toMatchObject({ email: "a@b.co", password: "Secret123@" });
  });

  it("deletes nothing when account creation fails for another reason", async () => {
    const calls = mockFetch(() => jsonResponse({ error: { message: "WEAK_PASSWORD" } }, 400));

    await expect(createOrReplaceFirebaseUser({ email: "a@b.co" })).rejects.toMatchObject({
      code: "WEAK_PASSWORD",
    });
    expect(identityCalls(calls)).toHaveLength(1);
  });
});
