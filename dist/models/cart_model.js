"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Cart = void 0;
const mongoose_1 = require("mongoose");
const nanoid_1 = require("nanoid");
const nanoid = (0, nanoid_1.customAlphabet)("1234567890abcdefghijklmnopqrstuvwxyz", 10);
const cartSchema = new mongoose_1.Schema({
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
}, {
    timestamps: { createdAt: false, updatedAt: "updated_at" }
});
exports.Cart = (0, mongoose_1.model)("Cart", cartSchema);
