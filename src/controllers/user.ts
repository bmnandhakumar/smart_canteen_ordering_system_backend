import { Request, Response } from "express";
import User from "../models/user_model";
import Department from "../models/department_model";
import { Category } from "../models/category_model";
import { Item } from "../models/item_model";

class UserController {

  static async getUserByEmail( req: Request,res: Response): Promise<Response> {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          success: false,
          message: "email is required",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const user = await User.findOne({ email: normalizedEmail });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const department = await Department.findOne({
        department_id: user.department_id,
      });

      if (!department) {
        return res.status(404).json({
          success: false,
          message: "Department not found",
        });
      }

      console.log("User found:", user);

      return res.status(200).json({
        success: true,
        message: "User retrieved successfully",
        data: {
          user_id: user.user_id,
          name: user.name,
          email: user.email,
          role: user.role,
          year_of_joining: user.year_of_joining,
          department_id: department.department_id,
          department_name: department.name,
          is_active: user.is_active,
        },
      });

    } catch (error) {
      console.error(error);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }


  static async getCategories( req: Request,res: Response): Promise<Response> {
    try {
        console.log(req.body);
      const categories = await Category.find({
        is_active: true
      }).sort({ created_at: -1 });

      return res.status(200).json({
        success: true,
        message: "Categories retrieved successfully",
        data: categories
      });

    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }

  static async getItemsByCategoryId( req: Request, res: Response ): Promise<Response> {
    try {
      const { category_id } = req.body;

      if (!category_id) {
        return res.status(400).json({
          success: false,
          message: "category_id is required",
        });
      }

      const items = await Item.find({
        category_id,
        is_available: true,
      }).sort({ created_at: -1 });

      return res.status(200).json({
        success: true,
        message: "Items retrieved successfully",
        data: items.map((item) => ({
          item_id: item.item_id,
          category_id: item.category_id,
          name: item.name,
          description: item.description,
          price: item.price,
          image_url: item.image_url,
          stock_quantity: item.stock_quantity,
          is_available: item.is_available,
          created_at: item.created_at,
          updated_at: item.updated_at,
        })),
      });

    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
  

}

export default UserController;
