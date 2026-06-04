import jwt, { type SignOptions } from "jsonwebtoken";
import type { Types } from "mongoose";
import { env } from "../config/env.js";

export interface JwtPayload {
  adminId: string;
  email: string;
}

export const signAdminToken = (adminId: Types.ObjectId, email: string): string => {
  type JwtExpiresIn = NonNullable<SignOptions["expiresIn"]>;
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as JwtExpiresIn
  };

  return jwt.sign({ adminId: adminId.toString(), email }, env.JWT_SECRET, options);
};

export const verifyAdminToken = (token: string): JwtPayload => {
  const decoded = jwt.verify(token, env.JWT_SECRET);

  if (typeof decoded === "string" || !("adminId" in decoded) || !("email" in decoded)) {
    throw new Error("Invalid token payload");
  }

  return {
    adminId: String(decoded.adminId),
    email: String(decoded.email)
  };
};
