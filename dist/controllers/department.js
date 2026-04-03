"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const department_model_1 = __importDefault(require("../models/department_model"));
class DepartmentController {
    static async createDepartment(req, res) {
        try {
            const { name, code } = req.body;
            if (!name || !code) {
                return res.status(400).json({
                    success: false,
                    message: "name and code are required"
                });
            }
            const existingDepartment = await department_model_1.default.findOne({
                $or: [
                    { name: name.trim() },
                    { code: code.trim().toUpperCase() }
                ]
            });
            if (existingDepartment) {
                return res.status(409).json({
                    success: false,
                    message: "Department already exists"
                });
            }
            const newDepartment = await department_model_1.default.create({
                name: name.trim(),
                code: code.trim().toUpperCase(),
            });
            return res.status(201).json({
                success: true,
                message: "Department created successfully",
                data: {
                    department_id: newDepartment.department_id,
                    name: newDepartment.name,
                    code: newDepartment.code,
                    is_active: newDepartment.is_active
                }
            });
        }
        catch (error) {
            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
}
exports.default = DepartmentController;
