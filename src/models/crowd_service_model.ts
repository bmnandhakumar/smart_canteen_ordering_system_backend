import { Schema, model, Document } from "mongoose";

export interface ICrowdService extends Document {
  people: number;
  level: string;
  updated_at: Date;
}

const crowdServiceSchema = new Schema<ICrowdService>({
  people: { type: Number, required: true, default: 0 },
  level: { type: String, required: true, default: "LOW", enum: ["LOW", "MEDIUM", "HIGH"] }
}, {
  timestamps: { createdAt: false, updatedAt: "updated_at" }
});

export const CrowdService = model<ICrowdService>("CrowdService", crowdServiceSchema);
