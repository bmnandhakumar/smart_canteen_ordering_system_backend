import { Schema, model, Document } from "mongoose";
import { customAlphabet } from "nanoid";

const nanoid = customAlphabet("1234567890abcdefghijklmnopqrstuvwxyz", 10);

export interface ICartItem {
  toObject(): any;
  item_id: string;
  quantity: number;
}

export interface ICart extends Document {
  cart_id: string;
  user_id: string;
  items: ICartItem[];
  updated_at: Date;
}

const cartSchema = new Schema<ICart>(
  {
    cart_id: {
      type: String,
      default: () => nanoid(),
      unique: true
    },
    user_id: { type: String, required: true, index: true },
    items: [
      {
        item_id: { type: String, required: true },
        quantity: { type: Number, required: true }
      }
    ]
  },
  {
    timestamps: { createdAt: false, updatedAt: "updated_at" }
  }
);

export const Cart = model<ICart>("Cart", cartSchema);
