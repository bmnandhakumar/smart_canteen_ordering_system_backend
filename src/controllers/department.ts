import { Request, Response } from "express";
import Department from "../models/department_model";

class DepartmentController {

  static async createDepartment(
    req: Request,
    res: Response
  ): Promise<Response> {
    try {
      const { name, code } = req.body;

      if (!name || !code) {
        return res.status(400).json({
          success: false,
          message: "name and code are required"
        });
      }

      const existingDepartment = await Department.findOne({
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

      const newDepartment = await Department.create({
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

    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }

}

export default DepartmentController;
