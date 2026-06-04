import mongoose, { Schema, type HydratedDocument, type Model, type Types } from "mongoose";

export interface DistributionSummaryItem {
  agentId: Types.ObjectId;
  agentName: string;
  count: number;
}

export interface UploadBatchAttrs {
  fileName: string;
  totalRows: number;
  uploadedBy: Types.ObjectId;
  distributionSummary: DistributionSummaryItem[];
  createdAt: Date;
  updatedAt: Date;
}

export type UploadBatchDocument = HydratedDocument<UploadBatchAttrs>;

const distributionSummarySchema = new Schema<DistributionSummaryItem>(
  {
    agentId: { type: Schema.Types.ObjectId, ref: "Agent", required: true },
    agentName: { type: String, required: true },
    count: { type: Number, required: true }
  },
  { _id: false }
);

const uploadBatchSchema = new Schema<UploadBatchAttrs>(
  {
    fileName: { type: String, required: true },
    totalRows: { type: Number, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
    distributionSummary: { type: [distributionSummarySchema], default: [] }
  },
  { timestamps: true }
);

export const UploadBatch: Model<UploadBatchAttrs> =
  mongoose.models.UploadBatch ?? mongoose.model<UploadBatchAttrs>("UploadBatch", uploadBatchSchema);
