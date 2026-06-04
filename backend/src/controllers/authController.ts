import bcrypt from "bcryptjs";
import { z } from "zod";
import { env } from "../config/env.js";
import { Admin } from "../models/Admin.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";
import { signAdminToken } from "../utils/jwt.js";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000
} as const;

export const login = asyncHandler(async (request, response) => {
  const credentials = loginSchema.parse(request.body);
  const admin = await Admin.findOne({ email: credentials.email.toLowerCase() });

  if (!admin) {
    throw new HttpError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(credentials.password, admin.passwordHash);

  if (!isPasswordValid) {
    throw new HttpError(401, "Invalid email or password");
  }

  const token = signAdminToken(admin._id, admin.email);
  response.cookie(env.COOKIE_NAME, token, cookieOptions);
  response.status(200).json({
    admin: {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email
    }
  });
});

export const logout = asyncHandler(async (_request, response) => {
  response.clearCookie(env.COOKIE_NAME, cookieOptions);
  response.status(200).json({ message: "Logged out successfully" });
});

export const me = asyncHandler(async (request, response) => {
  if (!request.admin) {
    throw new HttpError(401, "Authentication required");
  }

  response.status(200).json({ admin: request.admin });
});
