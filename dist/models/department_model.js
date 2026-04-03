"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const nanoid_1 = require("nanoid");
const nanoid = (0, nanoid_1.customAlphabet)("1234567890abcdefghijklmnopqrstuvwxyz", 10);
const departmentSchema = new mongoose_1.Schema({
    department_id: {
        type: String,
        default: () => nanoid(),
        unique: true,
        index: true,
    },
    name: {
        type: String,
        required: true,
        trim: true,
    },
    code: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true,
    },
    is_active: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" },
    versionKey: false,
});
const Department = (0, mongoose_1.model)("Department", departmentSchema, "departments");
exports.default = Department;
