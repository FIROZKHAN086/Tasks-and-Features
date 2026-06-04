import { Router } from "express";
import { latestDistribution, distributeFile } from "../controllers/uploadController.js";
import { requireAuth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

export const uploadRoutes = Router();

uploadRoutes.use(requireAuth);
uploadRoutes.post("/uploads/distribute", upload.single("file"), distributeFile);
uploadRoutes.get("/distributions/latest", latestDistribution);
