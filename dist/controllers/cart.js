"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const cart_model_1 = require("../models/cart_model");
const item_model_1 = require("../models/item_model");
class CartController {
    static async getCart(req, res) {
        try {
            const { user_id } = req.body;
            if (!user_id) {
                return res.status(400).json({
                    success: false,
                    message: "user_id is required",
                });
            }
            let cart = await cart_model_1.Cart.findOne({ user_id });
            if (!cart) {
                cart = await cart_model_1.Cart.create({ user_id, items: [] });
            }
            // Get all item_ids from cart
            const itemIds = cart.items.map(i => i.item_id);
            const items = await item_model_1.Item.find({
                item_id: { $in: itemIds }
            });
            const itemMap = new Map(items.map(item => [item.item_id, item]));
            let totalPrice = 0;
            const populatedItems = cart.items.map(cartItem => {
                const item = itemMap.get(cartItem.item_id);
                const price = item?.price ?? 0;
                totalPrice += price * cartItem.quantity;
                return {
                    ...cartItem.toObject(),
                    name: item?.name ?? "",
                    price
                };
            });
            console.log({
                ...cart.toObject(),
                items: populatedItems,
                totalPrice
            });
            return res.status(200).json({
                success: true,
                message: "Cart retrieved successfully",
                data: {
                    ...cart.toObject(),
                    items: populatedItems,
                    totalPrice
                }
            });
        }
        catch (error) {
            return res.status(500).json({
                success: false,
                message: "Internal server error",
                error: error instanceof Error ? error.message : "Unknown error"
            });
        }
    }
    static async addCartItem(req, res) {
        try {
            const { user_id, item_id, quantity } = req.body;
            console.log(req.body);
            if (!user_id || !item_id || !quantity) {
                return res.status(400).json({
                    success: false,
                    message: "user_id, item_id and quantity are required",
                });
            }
            let cart = await cart_model_1.Cart.findOne({ user_id });
            if (!cart) {
                cart = await cart_model_1.Cart.create({
                    user_id,
                    items: [{ item_id, quantity }],
                });
                return res.status(200).json({
                    success: true,
                    message: "Item added to cart",
                    data: cart,
                });
            }
            const existingItem = cart.items.find((item) => item.item_id === item_id);
            if (existingItem) {
                existingItem.quantity += quantity;
            }
            if (!existingItem) {
                cart.items.push({
                    item_id, quantity,
                    toObject: function () {
                        throw new Error("Function not implemented.");
                    }
                });
            }
            await cart.save();
            return res.status(200).json({
                success: true,
                message: "Item added to cart",
                data: cart,
            });
        }
        catch {
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
    static async removeCartItem(req, res) {
        try {
            const { user_id, item_id } = req.body;
            if (!user_id || !item_id) {
                return res.status(400).json({
                    success: false,
                    message: "user_id and item_id are required",
                });
            }
            const cart = await cart_model_1.Cart.findOne({ user_id });
            if (!cart) {
                return res.status(404).json({
                    success: false,
                    message: "Cart not found",
                });
            }
            const itemIndex = cart.items.findIndex((item) => item.item_id === item_id);
            if (itemIndex === -1) {
                return res.status(404).json({
                    success: false,
                    message: "Item not found in cart",
                });
            }
            // 🔹 Decrease quantity
            cart.items[itemIndex].quantity -= 1;
            // 🔹 Remove item completely if quantity becomes 0
            if (cart.items[itemIndex].quantity <= 0) {
                cart.items.splice(itemIndex, 1);
            }
            await cart.save();
            return res.status(200).json({
                success: true,
                message: "Item updated in cart",
                data: cart,
            });
        }
        catch {
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
    static async getItemsByIds(req, res) {
        try {
            const { item_ids } = req.body;
            if (!item_ids || !Array.isArray(item_ids) || item_ids.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "item_ids array is required",
                });
            }
            const items = await item_model_1.Item.find({
                item_id: { $in: item_ids },
                is_available: true
            }).select("item_id category_id name description price image_url stock_quantity is_available");
            return res.status(200).json({
                success: true,
                data: items,
            });
        }
        catch (error) {
            return res.status(500).json({
                success: false,
                message: "Failed to fetch items",
            });
        }
    }
    static async deleteAllCartItems(req, res) {
        try {
            const { user_id } = req.body;
            console.log(req.body);
            if (!user_id) {
                return res.status(400).json({
                    success: false,
                    message: "user_id is required",
                });
            }
            const cart = await cart_model_1.Cart.findOne({ user_id });
            if (!cart) {
                return res.status(404).json({
                    success: false,
                    message: "Cart not found",
                });
            }
            cart.items = [];
            await cart.save();
            return res.status(200).json({
                success: true,
                message: "All items deleted from cart",
                data: cart,
            });
        }
        catch {
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    }
}
exports.default = CartController;
