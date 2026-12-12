import { readFileSync } from "node:fs";

import { createRemoteJWKSet, importPKCS8, jwtVerify, SignJWT } from "jose";

import { env } from "./env";
import { createModuleLogger } from "./logger";

const firebaseLogger = createModuleLogger("firebase");

const FALLBACK_PROJECT_ID = "thfat-edu-dev";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const ADMIN_SCOPE = "https://www.googleapis.com/auth/identitytoolkit";
const IDENTITY_TOOLKIT_URL = "https://identitytoolkit.googleapis.com/v1/projects";
const SECURETOKEN_JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const ACCESS_TOKEN_REFRESH_MARGIN_MS = 60_000;

type TServiceAccount = {
  projectId: string;
  clientEmail: string;
  privateKey: string;
};

function loadServiceAccount(): TServiceAccount | null {
  if (env.FIREBASE_PROJECT_ID && env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY) {
    return {
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey: env.FIREBASE_PRIVATE_KEY,
    };
  }

  if (env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    const file = JSON.parse(readFileSync(env.FIREBASE_SERVICE_ACCOUNT_PATH, "utf-8")) as Record<
      string,
      string
    >;

    if (file.project_id && file.client_email && file.private_key) {
      return {
        projectId: file.project_id,
        clientEmail: file.client_email,
        privateKey: file.private_key,
      };
    }
  }

  return null;
}

function resolveProjectId(): string {
  return env.FIREBASE_PROJECT_ID ?? loadServiceAccount()?.projectId ?? FALLBACK_PROJECT_ID;
}

function requireServiceAccount(): TServiceAccount {
  const account = loadServiceAccount();

  if (!account) {
    throw new Error(
      "Firebase service account is not configured (FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY).",
    );
  }

  return account;
}

let cachedAccessToken: { value: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  const now = Date.now();

  if (cachedAccessToken && cachedAccessToken.expiresAt - ACCESS_TOKEN_REFRESH_MARGIN_MS > now) {
    return cachedAccessToken.value;
  }

  const account = requireServiceAccount();
  const key = await importPKCS8(account.privateKey, "RS256");
  const assertion = await new SignJWT({ scope: ADMIN_SCOPE })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(account.clientEmail)
    .setSubject(account.clientEmail)
    .setAudience(TOKEN_URL)
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(key);

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  if (!response.ok) {
    throw new Error(`Firebase token exchange failed with status ${response.status}`);
  }

  const payload = (await response.json()) as { access_token?: string; expires_in?: number };

  if (!payload.access_token) {
    throw new Error("Firebase token exchange returned no access token.");
  }

  cachedAccessToken = {
    value: payload.access_token,
    expiresAt: now + (payload.expires_in ?? 3600) * 1000,
  };

  return cachedAccessToken.value;
}

type TFirebaseRestErrorBody = { error?: { message?: string } };

export class FirebaseRestError extends Error {
  constructor(
    public readonly code: string,
    public readonly status: number,
  ) {
    super(`Firebase request failed: ${code}`);
    this.name = "FirebaseRestError";
  }
}

type TIdentityRequestOptions = {
  path: string;
  body: Record<string, unknown>;
};

async function identityRequest<TResponse>({
  path,
  body,
}: TIdentityRequestOptions): Promise<TResponse> {
  const projectId = requireServiceAccount().projectId;
  const response = await fetch(`${IDENTITY_TOOLKIT_URL}/${projectId}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await getAccessToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => ({}))) as TFirebaseRestErrorBody;

    throw new FirebaseRestError(payload.error?.message ?? "UNKNOWN", response.status);
  }

  return (await response.json()) as TResponse;
}

const securetokenJwks = createRemoteJWKSet(new URL(SECURETOKEN_JWKS_URL));

export type TDecodedToken = {
  uid: string;
  email: string;
  emailVerified: boolean;
  name?: string;
  picture?: string;
};

export async function verifyFirebaseIdToken(idToken: string): Promise<TDecodedToken> {
  if (env.NODE_ENV === "test" && idToken.startsWith("mock-token:")) {
    const email = idToken.replace("mock-token:", "").trim();

    return {
      uid: `mock-uid-${email}`,
      email,
      emailVerified: true,
      name: email.split("@")[0] ?? "Mock User",
    };
  }

  const projectId = resolveProjectId();
  const { payload } = await jwtVerify(idToken, securetokenJwks, {
    algorithms: ["RS256"],
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
  });

  if (!payload.sub) {
    throw new Error("FIREBASE_TOKEN_MISSING_SUBJECT: Token does not contain a subject.");
  }

  if (typeof payload.email !== "string" || !payload.email) {
    throw new Error("FIREBASE_TOKEN_MISSING_EMAIL: Token does not contain an email address.");
  }

  return {
    uid: payload.sub,
    email: payload.email,
    emailVerified: payload.email_verified === true,
    name: typeof payload.name === "string" ? payload.name : undefined,
    picture: typeof payload.picture === "string" ? payload.picture : undefined,
  };
}

export type TCreateFirebaseUserOptions = {
  email: string;
  password?: string;
  displayName?: string;
  photoUrl?: string;
};

export async function createFirebaseUser({
  email,
  password,
  displayName,
  photoUrl,
}: TCreateFirebaseUserOptions): Promise<{ uid: string }> {
  const result = await identityRequest<{ localId: string }>({
    path: "/accounts",
    body: {
      email,
      // Tài khoản do hệ thống cấp (admin tạo / mã mời) nên email được coi là đã xác minh.
      emailVerified: true,
      ...(password ? { password } : {}),
      ...(displayName ? { displayName } : {}),
      ...(photoUrl ? { photoUrl } : {}),
    },
  });

  return { uid: result.localId };
}

/**
 * Đăng nhập Google tạo tài khoản Firebase trước khi BE kiểm tra whitelist, nên email chưa được cấp
 * phép vẫn để lại tài khoản mồ côi. Gặp `EMAIL_EXISTS` thì xóa nó rồi tạo lại.
 *
 * CHỈ gọi sau khi đã chắc DB không có email này (kể cả user đã xóa mềm).
 */
export async function createOrReplaceFirebaseUser(
  options: TCreateFirebaseUserOptions,
): Promise<{ uid: string }> {
  try {
    return await createFirebaseUser(options);
  } catch (error) {
    if (!(error instanceof FirebaseRestError) || error.code !== "EMAIL_EXISTS") throw error;

    const orphanUid = await getFirebaseUidByEmail(options.email);

    if (!orphanUid) throw error;

    await deleteFirebaseUser(orphanUid);

    firebaseLogger.warn({ firebaseUid: orphanUid }, "deleted orphaned Firebase account");

    return createFirebaseUser(options);
  }
}

export type TUpdateFirebaseUserOptions = {
  uid: string;
  email?: string;
  password?: string;
  displayName?: string;
  photoUrl?: string;
  disabled?: boolean;
};

export async function updateFirebaseUser({
  uid,
  email,
  password,
  displayName,
  photoUrl,
  disabled,
}: TUpdateFirebaseUserOptions): Promise<void> {
  const clearPhoto = photoUrl === "";

  await identityRequest({
    path: "/accounts:update",
    body: {
      localId: uid,
      ...(email ? { email } : {}),
      ...(password ? { password } : {}),
      ...(displayName ? { displayName } : {}),
      ...(photoUrl ? { photoUrl } : {}),
      ...(clearPhoto ? { deleteAttribute: ["PHOTO_URL"] } : {}),
      ...(disabled !== undefined ? { disableUser: disabled } : {}),
    },
  });
}

export async function generateFirebasePasswordResetLink(email: string): Promise<string> {
  const result = await identityRequest<{ oobLink?: string }>({
    path: "/accounts:sendOobCode",
    body: { requestType: "PASSWORD_RESET", email, returnOobLink: true },
  });

  if (!result.oobLink) {
    throw new Error("Firebase did not return a password reset link.");
  }

  return result.oobLink;
}

export async function deleteFirebaseUser(uid: string): Promise<void> {
  await identityRequest({ path: "/accounts:delete", body: { localId: uid } });
}

export async function revokeFirebaseUserSessions(uid: string): Promise<void> {
  await identityRequest({
    path: "/accounts:update",
    body: { localId: uid, validSince: String(Math.floor(Date.now() / 1000)) },
  });
}

/** Trả `null` nếu không có tài khoản nào dùng email này. */
export async function getFirebaseUidByEmail(email: string): Promise<string | null> {
  const result = await identityRequest<{ users?: { localId: string }[] }>({
    path: "/accounts:lookup",
    body: { email: [email] },
  });

  return result.users?.[0]?.localId ?? null;
}
