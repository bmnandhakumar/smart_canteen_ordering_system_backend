import { Schema, model, Document } from "mongoose";
import { customAlphabet } from "nanoid";

const nanoid = customAlphabet("1234567890abcdefghijklmnopqrstuvwxyz", 10);

export interface ICategory extends Document {
  category_id: string;
  name: string;
  description: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    category_id: {
      type: String,
      default: () => nanoid(),
      unique: true
    },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    is_active: { type: Boolean, default: true }
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" }
  }
);

export const Category = model<ICategory>("Category", categorySchema);
