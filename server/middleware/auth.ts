import { Request, Response, NextFunction } from "express";
import { Role, verifyFirebaseToken } from "../services/firebaseIdentity.js";

export interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email: string;
    role: Role;
  };
}

/**
 * Requires a verified Firebase ID token. There is deliberately no fallback
 * identity and no environment switch that turns this off.
 */
export const authMiddleware = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) => {
  const match = /^Bearer (\S+)$/i.exec(req.headers.authorization || "");
  const identity = match ? await verifyFirebaseToken(match[1]) : null;

  if (!identity) {
    return res.status(401).json({
      error: "UNAUTHORIZED: Sign in required",
    });
  }

  req.user = identity;
  next();
};

export const requireRole = (roles: Role[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        error: "FORBIDDEN: Insufficient Governance Permissions",
        required: roles,
        actual: req.user?.role || "none",
      });
    }
    next();
  };
};
