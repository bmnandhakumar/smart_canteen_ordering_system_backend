"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const nanoid_1 = require("nanoid");
const nanoid = (0, nanoid_1.customAlphabet)("1234567890abcdefghijklmnopqrstuvwxyz", 12);
const userSchema = new mongoose_1.Schema({
    user_id: {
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
    email: {
        type: String,
        required: true,
        unique: true,
        index: true,
        lowercase: true,
        trim: true,
    },
    role: {
        type: String,
        enum: ["student", "staff", "admin"],
        default: "student",
    },
    year_of_joining: {
        type: Number,
        required: true,
        min: 2000,
        max: new Date().getFullYear(),
    },
    department_id: {
        type: String,
        required: true,
        ref: "Department",
    },
    is_active: {
        type: Boolean,
        default: true,
    },
}, {
    timestamps: {
        createdAt: "created_at",
        updatedAt: "updated_at",
    },
    versionKey: false,
});
const User = (0, mongoose_1.model)("User", userSchema, "users");
exports.default = User;
