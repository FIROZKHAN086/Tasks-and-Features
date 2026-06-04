import mongoose, { Schema, type HydratedDocument, type Model } from "mongoose";

export interface AgentAttrs {
  name: string;
  email: string;
  mobileCountryCode: string;
  mobileNumber: string;
  passwordHash: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type AgentDocument = HydratedDocument<AgentAttrs>;

const agentSchema = new Schema<AgentAttrs>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobileCountryCode: { type: String, required: true, trim: true },
    mobileNumber: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Agent: Model<AgentAttrs> =
  mongoose.models.Agent ?? mongoose.model<AgentAttrs>("Agent", agentSchema);
