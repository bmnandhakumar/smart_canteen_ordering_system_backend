import { Router } from "express";
import DepartmentController from "../controllers/department";

const router: Router = Router();

router.post("/create_department", DepartmentController.createDepartment);

export default router;
