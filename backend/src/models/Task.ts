import mongoose, { Schema, type HydratedDocument, type Model, type Types } from "mongoose";

export interface TaskAttrs {
  firstName: string;
  phone: string;
  notes: string;
  agentId: Types.ObjectId;
  uploadBatchId?: Types.ObjectId;
  sourceRowIndex?: number;
  source: "upload" | "manual";
  manualGroupId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type TaskDocument = HydratedDocument<TaskAttrs>;

const taskSchema = new Schema<TaskAttrs>(
  {
    firstName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    notes: { type: String, default: "", trim: true },
    agentId: { type: Schema.Types.ObjectId, ref: "Agent", required: true, index: true },
    uploadBatchId: { type: Schema.Types.ObjectId, ref: "UploadBatch", index: true },
    sourceRowIndex: { type: Number },
    source: { type: String, enum: ["upload", "manual"], default: "upload", index: true },
    manualGroupId: { type: String, index: true }
  },
  { timestamps: true }
);

export const Task: Model<TaskAttrs> =
  mongoose.models.Task ?? mongoose.model<TaskAttrs>("Task", taskSchema);
