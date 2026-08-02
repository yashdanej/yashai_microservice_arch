import express from "express";
import aiRoutes from "./routes/ai.routes.js";
import connectDB from "./config/db.js";
import { attachUser } from "./middleware/attachUser.js";

const app = express();
app.use(express.json());

app.use(attachUser);
app.use("/api/ai", aiRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    connectDB();
  console.log(`AI Service running on port ${PORT}`);
});