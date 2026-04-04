import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./services/db";
import AdminRoutes from "./routes/admin";
import UserRoutes from "./routes/user";
import DepartmentRoutes from "./routes/department";
import CrowdRoutes from "./routes/crowd";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.use("/user",UserRoutes);
app.use("/admin", AdminRoutes);
app.use("/department", DepartmentRoutes);
app.use("/crowd", CrowdRoutes);


const PORT = process.env.PORT || 3000;  
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
    