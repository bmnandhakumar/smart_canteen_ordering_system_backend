"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Order = void 0;
const mongoose_1 = require("mongoose");
const nanoid_1 = require("nanoid");
const nanoid = (0, nanoid_1.customAlphabet)("1234567890abcdefghijklmnopqrstuvwxyz", 12);
const orderSchema = new mongoose_1.Schema({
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
}, {
    timestamps: { createdAt: "ordered_at", updatedAt: "updated_at" }
});
exports.Order = (0, mongoose_1.model)("Order", orderSchema);
