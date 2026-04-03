import { Schema, model, Document } from "mongoose";
import { customAlphabet } from "nanoid";

const nanoid = customAlphabet("1234567890abcdefghijklmnopqrstuvwxyz", 12);

export type OrderStatus = "not_received" | "received";

export interface IOrderItem {
  item_id: string;
  name: string;
  price_at_time: number;
  quantity: number;
  subtotal: number;
}

export interface IOrder extends Document {
  order_id: string;
  user_id: string;
  items: IOrderItem[];
  total_amount: number;
  order_status: OrderStatus;
  token_number: number;
  ordered_at: Date;
  received_at: Date | null;
  updated_at: Date;
}

const orderSchema = new Schema<IOrder>(
  {
    order_id: {
      type: String,
      default: () => nanoid(),
      unique: true
    },
    user_id: { type: String, required: true, index: true },
    items: [
      {
        item_id: { type: String, required: true },
        name: { type: String, required: true },
        price_at_time: { type: Number, required: true },
        quantity: { type: Number, required: true },
        subtotal: { type: Number, required: true }
      }
    ],
    total_amount: { type: Number, required: true },
    order_status: {
      type: String,
      enum: ["not_received", "received"],
      default: "not_received"
    },
    token_number: { type: Number, required: true },
    received_at: { type: Date, default: null }
  },
  {
    timestamps: { createdAt: "ordered_at", updatedAt: "updated_at" }
  }
);

export const Order = model<IOrder>("Order", orderSchema);
