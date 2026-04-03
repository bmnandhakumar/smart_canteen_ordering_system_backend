"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Item = void 0;
const mongoose_1 = require("mongoose");
const nanoid_1 = require("nanoid");
const nanoid = (0, nanoid_1.customAlphabet)("1234567890abcdefghijklmnopqrstuvwxyz", 10);
const itemSchema = new mongoose_1.Schema({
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
}, {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" }
});
exports.Item = (0, mongoose_1.model)("Item", itemSchema);
