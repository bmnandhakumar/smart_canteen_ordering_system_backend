"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_1 = __importDefault(require("../controllers/admin"));
const router = (0, express_1.Router)();
// Dashboard Stats
router.get("/dashboard_stats", admin_1.default.getDashboardStats);
// Orders
router.post("/get_all_orders", admin_1.default.getAllOrders);
router.post("/update_order_status", admin_1.default.updateOrderStatus);
// Categories
router.post("/get_all_categories", admin_1.default.getAllCategories);
router.post("/create_category", admin_1.default.createCategory);
router.post("/update_category", admin_1.default.updateCategory);
router.post("/delete_category", admin_1.default.deleteCategory);
// Items
router.post("/get_all_items", admin_1.default.getAllItems);
router.post("/create_item", admin_1.default.createItem);
router.post("/update_item", admin_1.default.updateItem);
router.post("/delete_item", admin_1.default.deleteItem);
// Users
router.post("/get_all_users", admin_1.default.getAllUsers);
router.post("/create_user", admin_1.default.createUser);
router.post("/update_user", admin_1.default.updateUser);
router.post("/delete_user", admin_1.default.deleteUser);
exports.default = router;
