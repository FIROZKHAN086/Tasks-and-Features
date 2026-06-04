import mongoose, { Schema, type HydratedDocument, type Model } from "mongoose";

export interface AdminAttrs {
  name: string;
  email: string;
  passwordHash: string;
  role: "admin";
}

export type AdminDocument = HydratedDocument<AdminAttrs>;

const adminSchema = new Schema<AdminAttrs>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["admin"], default: "admin" }
  },
  { timestamps: true }
);

export const Admin: Model<AdminAttrs> =
  mongoose.models.Admin ?? mongoose.model<AdminAttrs>("Admin", adminSchema);
