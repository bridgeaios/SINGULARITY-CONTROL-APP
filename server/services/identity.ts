import crypto from "crypto";

export interface IdentityToken {
  sub: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
  jti: string;
}

const SECRET = process.env.GOVERNANCE_SIGNING_KEY || "sovereign-default-secret";

export class IdentityService {
  private static sessions: Map<string, IdentityToken> = new Map();

  static generateToken(email: string, role: string): string {
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + 3600; // 1 hour
    const jti = crypto.randomUUID();

    // Explicit Super Admin Authorization
    let assignedRole = role;
    if (email.toLowerCase() === "ryanpcowan@gmail.com") {
      assignedRole = "Owner";
    }

    const token: IdentityToken = {
      sub: crypto.createHash("sha256").update(email).digest("hex"),
      email,
      role: assignedRole,
      iat,
      exp,
      jti,
    };

    const header = Buffer.from(
      JSON.stringify({ alg: "HS256", typ: "JWT" }),
    ).toString("base64url");
    const payload = Buffer.from(JSON.stringify(token)).toString("base64url");
    const signature = crypto
      .createHmac("sha256", SECRET)
      .update(`${header}.${payload}`)
      .digest("base64url");

    this.sessions.set(jti, token);
    return `${header}.${payload}.${signature}`;
  }

  static verifyToken(tokenStr: string): IdentityToken | null {
    try {
      const [header, payload, signature] = tokenStr.split(".");
      if (!header || !payload || !signature) return null;

      const expectedSignature = crypto
        .createHmac("sha256", SECRET)
        .update(`${header}.${payload}`)
        .digest("base64url");
      if (signature !== expectedSignature) return null;

      const token = JSON.parse(
        Buffer.from(payload, "base64url").toString(),
      ) as IdentityToken;

      if (token.exp < Math.floor(Date.now() / 1000)) {
        this.sessions.delete(token.jti);
        return null;
      }

      if (!this.sessions.has(token.jti)) return null;

      return token;
    } catch (e) {
      return null;
    }
  }

  static invalidateToken(jti: string) {
    this.sessions.delete(jti);
  }
}
