import { Schema, model, Document } from "mongoose";
import { customAlphabet } from "nanoid";
  
const nanoid = customAlphabet("1234567890abcdefghijklmnopqrstuvwxyz", 10);

export interface IItem extends Document {
  item_id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  stock_quantity: number;
  is_available: boolean;
  created_at: Date;
  updated_at: Date;
}

const itemSchema = new Schema<IItem>(
  {
    item_id: {
      type: String,
      default: () => nanoid(),
      unique: true
    },
    category_id: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true },
    image_url: { type: String, default: "" },
    stock_quantity: { type: Number, default: 0 },
    is_available: { type: Boolean, default: true }
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" }
  }
);

export const Item = model<IItem>("Item", itemSchema);
