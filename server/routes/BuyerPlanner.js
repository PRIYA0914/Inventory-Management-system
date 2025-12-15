import express from "express";
import authMiddleware from "../Middleware/AuthMiddleware.js";
import * as BuyerPlannerController from "../controllers/BuyerPlannerController.js";

const router = express.Router();

router.get("/", authMiddleware, BuyerPlannerController.getTasks);
router.post("/", authMiddleware, BuyerPlannerController.createTask);
router.put("/:id", authMiddleware, BuyerPlannerController.updateTask);
router.delete("/:id", authMiddleware, BuyerPlannerController.deleteTask);
router.post("/bulk", authMiddleware, BuyerPlannerController.bulkCreateTasks);

export default router;