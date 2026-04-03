"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_model_1 = __importDefault(require("../models/user_model"));
const category_model_1 = require("../models/category_model");
const item_model_1 = require("../models/item_model");
const order_model_1 = require("../models/order_model");
class AdminController {
    // ==================== DASHBOARD STATS ====================
    static async getDashboardStats(_req, res) {
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            // Total orders today
            const totalOrdersToday = await order_model_1.Order.countDocuments({
                ordered_at: { $gte: today }
            });
            // Total revenue today
            const todayOrders = await order_model_1.Order.find({
                ordered_at: { $gte: today }
            });
            const totalRevenueToday = todayOrders.reduce((sum, order) => sum + order.total_amount, 0);
            // Active orders (not_received)
            const activeOrders = await order_model_1.Order.countDocuments({
                order_status: "not_received"
            });
            // Low stock items (stock_quantity < 10)
            const lowStockItems = await item_model_1.Item.countDocuments({
                stock_quantity: { $lt: 10 }
            });
            return res.status(200).json({
                success: true,
                data: {
                    total_orders_today: totalOrdersToday,
                    total_revenue_today: totalRevenueToday,
                    active_orders: activeOrders,
                    low_stock_items: lowStockItems
                }
            });
        }
        catch (error) {
            console.error("Error fetching dashboard stats:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    // ==================== ORDERS ====================
    static async getAllOrders(_req, res) {
        try {
            const orders = await order_model_1.Order.find()
                .sort({ ordered_at: -1 })
                .lean();
            return res.status(200).json({
                success: true,
                data: orders.map(order => ({
                    order_id: order.order_id,
                    user_id: order.user_id,
                    items: order.items.map((item) => ({
                        item_id: item.item_id,
                        name: item.name,
                        price: item.price_at_time,
                        quantity: item.quantity
                    })),
                    total_amount: order.total_amount,
                    status: order.order_status,
                    token_number: order.token_number,
                    created_at: order.ordered_at.toISOString(),
                    received_at: order.received_at?.toISOString() || null
                }))
            });
        }
        catch (error) {
            console.error("Error fetching all orders:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    static async updateOrderStatus(req, res) {
        try {
            const { order_id, status } = req.body;
            if (!order_id || !status) {
                return res.status(400).json({
                    message: "order_id and status are required"
                });
            }
            const validStatuses = ["not_received", "received"];
            if (!validStatuses.includes(status)) {
                return res.status(400).json({
                    message: "Invalid status. Must be one of: " + validStatuses.join(", ")
                });
            }
            const order = await order_model_1.Order.findOne({ order_id });
            if (!order) {
                return res.status(404).json({
                    message: "Order not found"
                });
            }
            order.order_status = status;
            if (status === "received" && !order.received_at) {
                order.received_at = new Date();
            }
            await order.save();
            return res.status(200).json({
                success: true,
                message: "Order status updated successfully"
            });
        }
        catch (error) {
            console.error("Error updating order status:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    // ==================== CATEGORIES ====================
    static async getAllCategories(_req, res) {
        try {
            const categories = await category_model_1.Category.find()
                .sort({ created_at: -1 })
                .lean();
            return res.status(200).json({
                success: true,
                data: categories.map(cat => ({
                    category_id: cat.category_id,
                    name: cat.name,
                    description: cat.description,
                    is_active: cat.is_active
                }))
            });
        }
        catch (error) {
            console.error("Error fetching categories:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    static async createCategory(req, res) {
        try {
            const { name, description } = req.body;
            if (!name) {
                return res.status(400).json({
                    success: false,
                    message: "name is required",
                });
            }
            const normalizedName = name.trim();
            const existingCategory = await category_model_1.Category.findOne({
                name: { $regex: `^${normalizedName}$`, $options: "i" },
            });
            if (existingCategory) {
                return res.status(409).json({
                    success: false,
                    message: "Category already exists",
                });
            }
            const newCategory = await category_model_1.Category.create({
                name: normalizedName,
                description: description?.trim() ?? "",
            });
            return res.status(201).json({
                success: true,
                message: "Category created successfully",
                data: {
                    category_id: newCategory.category_id,
                    name: newCategory.name,
                    description: newCategory.description,
                    is_active: newCategory.is_active,
                },
            });
        }
        catch (error) {
            console.error(error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
    static async updateCategory(req, res) {
        try {
            const { category_id, name, description } = req.body;
            if (!category_id) {
                return res.status(400).json({
                    message: "category_id is required"
                });
            }
            const category = await category_model_1.Category.findOne({ category_id });
            if (!category) {
                return res.status(404).json({
                    message: "Category not found"
                });
            }
            if (name !== undefined) {
                category.name = name.trim();
            }
            if (description !== undefined) {
                category.description = description.trim();
            }
            await category.save();
            return res.status(200).json({
                success: true,
                message: "Category updated successfully",
                data: {
                    category_id: category.category_id,
                    name: category.name,
                    description: category.description,
                    is_active: category.is_active,
                },
            });
        }
        catch (error) {
            console.error("Error updating category:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    static async deleteCategory(req, res) {
        try {
            const { category_id } = req.body;
            if (!category_id) {
                return res.status(400).json({
                    message: "category_id is required"
                });
            }
            // Check if category has items
            const itemsCount = await item_model_1.Item.countDocuments({ category_id });
            if (itemsCount > 0) {
                return res.status(400).json({
                    message: "Cannot delete category with existing items"
                });
            }
            const category = await category_model_1.Category.findOne({ category_id });
            if (!category) {
                return res.status(404).json({
                    message: "Category not found"
                });
            }
            await category_model_1.Category.deleteOne({ category_id });
            return res.status(200).json({
                success: true,
                message: "Category deleted successfully"
            });
        }
        catch (error) {
            console.error("Error deleting category:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    // ==================== ITEMS ====================
    static async getAllItems(_req, res) {
        try {
            const items = await item_model_1.Item.find()
                .sort({ created_at: -1 })
                .lean();
            return res.status(200).json({
                success: true,
                data: items.map(item => ({
                    item_id: item.item_id,
                    category_id: item.category_id,
                    name: item.name,
                    description: item.description,
                    price: item.price,
                    image_url: item.image_url,
                    stock_quantity: item.stock_quantity,
                    is_available: item.is_available,
                    created_at: item.created_at?.toISOString(),
                    updated_at: item.updated_at?.toISOString()
                }))
            });
        }
        catch (error) {
            console.error("Error fetching items:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    static async createItem(req, res) {
        try {
            const { category_id, name, description, price, image_url, stock_quantity } = req.body;
            if (!category_id || !name || !price) {
                return res.status(400).json({
                    success: false,
                    message: "category_id, name, and price are required"
                });
            }
            // Validate category exists
            const category = await category_model_1.Category.findOne({ category_id });
            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: "Category not found",
                });
            }
            const newItem = await item_model_1.Item.create({
                category_id,
                name: name.trim(),
                description: description?.trim() ?? "",
                price,
                image_url: image_url?.trim() ?? "",
                stock_quantity: stock_quantity ?? 0,
            });
            return res.status(201).json({
                success: true,
                message: "Item created successfully",
                data: {
                    item_id: newItem.item_id,
                    category_id: newItem.category_id,
                    name: newItem.name,
                    price: newItem.price,
                    stock_quantity: newItem.stock_quantity,
                    is_available: newItem.is_available,
                },
            });
        }
        catch (error) {
            console.error(error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
    static async updateItem(req, res) {
        try {
            const { item_id, category_id, name, description, price, image_url, stock_quantity, is_available } = req.body;
            if (!item_id) {
                return res.status(400).json({
                    message: "item_id is required"
                });
            }
            const item = await item_model_1.Item.findOne({ item_id });
            if (!item) {
                return res.status(404).json({
                    message: "Item not found"
                });
            }
            if (category_id !== undefined) {
                // Validate category exists
                const category = await category_model_1.Category.findOne({ category_id });
                if (!category) {
                    return res.status(404).json({
                        message: "Category not found"
                    });
                }
                item.category_id = category_id;
            }
            if (name !== undefined) {
                item.name = name.trim();
            }
            if (description !== undefined) {
                item.description = description.trim();
            }
            if (price !== undefined) {
                item.price = price;
            }
            if (image_url !== undefined) {
                item.image_url = image_url.trim();
            }
            if (stock_quantity !== undefined) {
                item.stock_quantity = stock_quantity;
            }
            if (is_available !== undefined) {
                item.is_available = is_available;
            }
            await item.save();
            return res.status(200).json({
                success: true,
                message: "Item updated successfully",
                data: {
                    item_id: item.item_id,
                    category_id: item.category_id,
                    name: item.name,
                    description: item.description,
                    price: item.price,
                    image_url: item.image_url,
                    stock_quantity: item.stock_quantity,
                    is_available: item.is_available,
                },
            });
        }
        catch (error) {
            console.error("Error updating item:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    static async deleteItem(req, res) {
        try {
            const { item_id } = req.body;
            if (!item_id) {
                return res.status(400).json({
                    message: "item_id is required"
                });
            }
            const item = await item_model_1.Item.findOne({ item_id });
            if (!item) {
                return res.status(404).json({
                    message: "Item not found"
                });
            }
            await item_model_1.Item.deleteOne({ item_id });
            return res.status(200).json({
                success: true,
                message: "Item deleted successfully"
            });
        }
        catch (error) {
            console.error("Error deleting item:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    // ==================== USERS ====================
    static async getAllUsers(_req, res) {
        try {
            const users = await user_model_1.default.find()
                .sort({ created_at: -1 })
                .lean();
            // Fetch department names for each user
            const Department = (await Promise.resolve().then(() => __importStar(require("../models/department_model")))).default;
            const departments = await Department.find().lean();
            const deptMap = new Map(departments.map((d) => [d.department_id, d.name]));
            return res.status(200).json({
                success: true,
                data: users.map(user => ({
                    user_id: user.user_id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    year_of_joining: user.year_of_joining,
                    department_name: deptMap.get(user.department_id) || "Unknown",
                    is_active: user.is_active
                }))
            });
        }
        catch (error) {
            console.error("Error fetching users:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    static async createUser(req, res) {
        try {
            const { name, email, role, year_of_joining, department_id } = req.body;
            if (!name || !email || !year_of_joining || !department_id) {
                return res.status(400).json({
                    message: "Name, email, year_of_joining, and department_id are required"
                });
            }
            const existingUser = await user_model_1.default.findOne({ email });
            if (existingUser) {
                return res.status(409).json({
                    message: "User already exists"
                });
            }
            const newUser = await user_model_1.default.create({
                name,
                email,
                role: role ?? "student",
                year_of_joining,
                department_id
            });
            return res.status(201).json({
                success: true,
                message: "User created successfully",
                data: {
                    user_id: newUser.user_id,
                    name: newUser.name,
                    email: newUser.email,
                    role: newUser.role,
                    year_of_joining: newUser.year_of_joining,
                    department_id: newUser.department_id
                }
            });
        }
        catch (error) {
            console.error("Error creating user:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    static async updateUser(req, res) {
        try {
            const { user_id, name, role, is_active } = req.body;
            if (!user_id) {
                return res.status(400).json({
                    message: "user_id is required"
                });
            }
            const user = await user_model_1.default.findOne({ user_id });
            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }
            if (name !== undefined) {
                user.name = name;
            }
            if (role !== undefined) {
                user.role = role;
            }
            if (is_active !== undefined) {
                user.is_active = is_active;
            }
            await user.save();
            return res.status(200).json({
                success: true,
                message: "User updated successfully",
                data: {
                    user_id: user.user_id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    is_active: user.is_active
                }
            });
        }
        catch (error) {
            console.error("Error updating user:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
    static async deleteUser(req, res) {
        try {
            const { user_id } = req.body;
            if (!user_id) {
                return res.status(400).json({
                    message: "user_id is required"
                });
            }
            const user = await user_model_1.default.findOne({ user_id });
            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }
            await user_model_1.default.deleteOne({ user_id });
            return res.status(200).json({
                success: true,
                message: "User deleted successfully"
            });
        }
        catch (error) {
            console.error("Error deleting user:", error);
            return res.status(500).json({
                message: "Internal server error"
            });
        }
    }
}
exports.default = AdminController;
