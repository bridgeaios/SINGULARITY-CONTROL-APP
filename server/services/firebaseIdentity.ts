import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import fs from "fs";
import path from "path";

export type Role = "Owner" | "Admin" | "Editor" | "Viewer";

export interface VerifiedIdentity {
  uid: string;
  email: string;
  role: Role;
}

const DEFAULT_OWNER_EMAIL = "ryanpcowan@gmail.com";

function emailList(value: string | undefined): string[] {
  return (value || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Roles come only from server configuration, never from the request.
 * An address the provider has not verified gets no privileges: anyone can
 * register a password account under someone else's email.
 */
export function resolveRole(email: string, emailVerified: boolean): Role {
  if (!emailVerified) return "Viewer";
  const normalized = email.toLowerCase();
  const owners = emailList(process.env.AUTH_OWNER_EMAILS);
  if ((owners.length ? owners : [DEFAULT_OWNER_EMAIL]).includes(normalized)) {
    return "Owner";
  }
  if (emailList(process.env.AUTH_ADMIN_EMAILS).includes(normalized)) {
    return "Admin";
  }
  return "Viewer";
}

function adminApp() {
  const existing = getApps()[0];
  if (existing) return existing;
  const { projectId } = JSON.parse(
    fs.readFileSync(
      path.resolve(process.cwd(), "firebase-applet-config.json"),
      "utf-8",
    ),
  );
  return initializeApp({ projectId });
}

/** Returns null for anything that is not a valid, unexpired Firebase ID token. */
export async function verifyFirebaseToken(
  idToken: unknown,
): Promise<VerifiedIdentity | null> {
  if (typeof idToken !== "string" || !idToken) return null;
  try {
    const decoded = await getAuth(adminApp()).verifyIdToken(idToken);
    if (!decoded.email) return null;
    return {
      uid: decoded.uid,
      email: decoded.email,
      role: resolveRole(decoded.email, decoded.email_verified === true),
    };
  } catch (err: any) {
    console.warn(`[AUTH] Token rejected: ${err?.code || err?.message}`);
    return null;
  }
}
