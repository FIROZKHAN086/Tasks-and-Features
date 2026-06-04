import { Types } from "mongoose";
import { env } from "../config/env.js";
import { Admin } from "../models/Admin.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { HttpError } from "../utils/httpError.js";
import { verifyAdminToken } from "../utils/jwt.js";

export const requireAuth = asyncHandler(async (request, _response, next) => {
  const token = request.cookies[env.COOKIE_NAME] as string | undefined;

  if (!token) {
    throw new HttpError(401, "Authentication required");
  }

  const payload = verifyAdminToken(token);
  const admin = await Admin.findById(payload.adminId);

  if (!admin) {
    throw new HttpError(401, "Admin account no longer exists");
  }

  request.admin = {
    id: new Types.ObjectId(admin._id),
    email: admin.email,
    name: admin.name
  };

  next();
});
