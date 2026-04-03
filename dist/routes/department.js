"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const department_1 = __importDefault(require("../controllers/department"));
const router = (0, express_1.Router)();
router.post("/create_department", department_1.default.createDepartment);
exports.default = router;
