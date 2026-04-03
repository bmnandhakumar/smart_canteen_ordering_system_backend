"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Category = void 0;
const mongoose_1 = require("mongoose");
const nanoid_1 = require("nanoid");
const nanoid = (0, nanoid_1.customAlphabet)("1234567890abcdefghijklmnopqrstuvwxyz", 10);
const categorySchema = new mongoose_1.Schema({
    category_id: {
        type: String,
        default: () => nanoid(),
        unique: true
    },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    is_active: { type: Boolean, default: true }
}, {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" }
});
exports.Category = (0, mongoose_1.model)("Category", categorySchema);
