import bcrypt from "bcryptjs";
import { env } from "../config/env.js";
import { Admin } from "../models/Admin.js";

export const bootstrapAdmin = async (): Promise<void> => {
  const existingAdmin = await Admin.findOne({ email: env.ADMIN_EMAIL.toLowerCase() });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);
    await Admin.create({
      name: env.ADMIN_NAME,
      email: env.ADMIN_EMAIL,
      passwordHash,
      role: "admin"
    });
  }

  console.log("Admin bootstrap verified");
};
