import { Router } from 'express';
import UserController from '../controllers/user';
import CartController from '../controllers/cart';
import OrderController from '../controllers/order';

const router: Router = Router();


router.post("/get_user_by_email", UserController.getUserByEmail);

router.post("/get_categories", UserController.getCategories);
router.post("/get_items_by_category_id",UserController.getItemsByCategoryId);


router.post("/get_cart_by_id", CartController.getCart);
router.post("/add_cart_item", CartController.addCartItem);
router.post("/remove_cart_item", CartController.removeCartItem);
router.post("/delete_all_cart_items", CartController.deleteAllCartItems);
router.post("/get_items_by_ids", CartController.getItemsByIds);
router.post("/place_order", OrderController.placeOrder);
router.post("/get_orders", OrderController.getOrders);
router.post("/get_order_by_id", OrderController.getOrderById);

export default router;
