"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_model_1 = __importDefault(require("../models/user_model"));
const item_model_1 = require("../models/item_model");
const cart_model_1 = require("../models/cart_model");
const order_model_1 = require("../models/order_model");
class OrderController {
    static async placeOrder(req, res) {
        try {
            const { user_id, items, total_amount } = req.body;
            // a) Request Validation
            if (!user_id) {
                return res.status(400).json({
                    success: false,
                    message: "user_id is required"
                });
            }
            if (!items || !Array.isArray(items) || items.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Items array cannot be empty"
                });
            }
            // Validate each item has required fields
            for (const item of items) {
                if (!item.item_id || !item.quantity || !item.price) {
                    return res.status(400).json({
                        success: false,
                        message: "Each item must have item_id, quantity, and price"
                    });
                }
                if (item.quantity <= 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Quantity must be greater than 0"
                    });
                }
            }
            if (!total_amount || total_amount <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "total_amount must be greater than 0"
                });
            }
            // b) User Validation
            const user = await user_model_1.default.findOne({ user_id });
            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }
            // c) Item Validation & Stock Check
            const itemIds = items.map(i => i.item_id);
            const fetchedItems = await item_model_1.Item.find({
                item_id: { $in: itemIds },
                is_available: true
            });
            if (fetchedItems.length !== items.length) {
                return res.status(404).json({
                    success: false,
                    message: "One or more items not found or not available"
                });
            }
            // Check stock availability
            const itemMap = new Map(fetchedItems.map(item => [item.item_id, item]));
            for (const reqItem of items) {
                const fetchedItem = itemMap.get(reqItem.item_id);
                if (!fetchedItem || fetchedItem.stock_quantity < reqItem.quantity) {
                    return res.status(400).json({
                        success: false,
                        message: `Insufficient stock for ${fetchedItem?.name || reqItem.item_id}`
                    });
                }
            }
            // d) Calculate Totals & Validate
            let calculatedTotal = 0;
            const orderItems = [];
            for (const reqItem of items) {
                const fetchedItem = itemMap.get(reqItem.item_id);
                const subtotal = fetchedItem.price * reqItem.quantity;
                calculatedTotal += subtotal;
                orderItems.push({
                    item_id: reqItem.item_id,
                    name: fetchedItem.name,
                    price_at_time: fetchedItem.price,
                    quantity: reqItem.quantity,
                    subtotal
                });
            }
            // Verify total amount matches
            if (Math.abs(calculatedTotal - total_amount) > 0.01) {
                return res.status(400).json({
                    success: false,
                    message: "Total amount does not match calculated total"
                });
            }
            // e) Generate Token Number (global incrementing)
            const latestOrder = await order_model_1.Order.findOne().sort({ token_number: -1 });
            const nextTokenNumber = latestOrder ? latestOrder.token_number + 1 : 1;
            // f) Create Order
            const newOrder = await order_model_1.Order.create({
                user_id,
                items: orderItems,
                total_amount: calculatedTotal,
                order_status: "not_received",
                token_number: nextTokenNumber
            });
            // g) Update Stock Quantities
            for (const reqItem of items) {
                await item_model_1.Item.updateOne({ item_id: reqItem.item_id }, { $inc: { stock_quantity: -reqItem.quantity } });
            }
            // h) Clear User Cart
            const cart = await cart_model_1.Cart.findOne({ user_id });
            if (cart) {
                cart.items = [];
                await cart.save();
            }
            // i) Return Response
            return res.status(201).json({
                success: true,
                data: {
                    order_id: newOrder.order_id,
                    status: "confirmed",
                    estimated_prep_time: 15,
                    created_at: newOrder.ordered_at.toISOString()
                }
            });
        }
        catch (error) {
            console.error("Error placing order:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
    static async getOrders(req, res) {
        try {
            const { user_id } = req.body;
            console.log("Fetching orders for user_id:", user_id);
            if (!user_id) {
                return res.status(400).json({
                    success: false,
                    message: "user_id is required"
                });
            }
            const orders = await order_model_1.Order.find({ user_id })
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
                        quantity: item.quantity,
                        subtotal: item.subtotal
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
            console.error("Error fetching orders:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
    static async getOrderById(req, res) {
        try {
            const { user_id, order_id } = req.body;
            if (!user_id || !order_id) {
                return res.status(400).json({
                    success: false,
                    message: "user_id and order_id are required"
                });
            }
            const order = await order_model_1.Order.findOne({ user_id, order_id }).lean();
            if (!order) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found"
                });
            }
            return res.status(200).json({
                success: true,
                data: {
                    order_id: order.order_id,
                    user_id: order.user_id,
                    items: order.items.map((item) => ({
                        item_id: item.item_id,
                        name: item.name,
                        price: item.price_at_time,
                        quantity: item.quantity,
                        subtotal: item.subtotal
                    })),
                    total_amount: order.total_amount,
                    status: order.order_status,
                    token_number: order.token_number,
                    created_at: order.ordered_at.toISOString(),
                    received_at: order.received_at?.toISOString() || null
                }
            });
        }
        catch (error) {
            console.error("Error fetching order:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
}
exports.default = OrderController;
