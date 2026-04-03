import { Schema, model } from "mongoose";
import { customAlphabet } from "nanoid";

const nanoid = customAlphabet(
  "1234567890abcdefghijklmnopqrstuvwxyz",
  12
);

export type UserRole = "student" | "staff" | "admin";

export interface IUser {
  user_id: string;
  name: string;
  email: string;
  role: UserRole;
  year_of_joining: number;
  department_id: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

const userSchema = new Schema<IUser>(
  {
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
  },
  {
    timestamps: {
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
    versionKey: false,
  }
);

const User = model<IUser>("User", userSchema, "users");

export default User;
