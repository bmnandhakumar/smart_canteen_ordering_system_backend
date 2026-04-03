import { Router } from 'express';
import AdminController from '../controllers/admin';

const router: Router = Router();

// Dashboard Stats
router.get("/dashboard_stats", AdminController.getDashboardStats);

// Orders
router.post("/get_all_orders", AdminController.getAllOrders);
router.post("/update_order_status", AdminController.updateOrderStatus);

// Categories
router.post("/get_all_categories", AdminController.getAllCategories);
router.post("/create_category", AdminController.createCategory);
router.post("/update_category", AdminController.updateCategory);
router.post("/delete_category", AdminController.deleteCategory);

// Items
router.post("/get_all_items", AdminController.getAllItems);
router.post("/create_item", AdminController.createItem);
router.post("/update_item", AdminController.updateItem);
router.post("/delete_item", AdminController.deleteItem);

// Users
router.post("/get_all_users", AdminController.getAllUsers);
router.post("/create_user", AdminController.createUser);
router.post("/update_user", AdminController.updateUser);
router.post("/delete_user", AdminController.deleteUser);

export default router;
