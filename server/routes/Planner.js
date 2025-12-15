import express from "express";
import authMiddleware from "../Middleware/AuthMiddleware.js";
import * as PlannerController from "../controllers/PlannerController.js";

const router = express.Router();

router.get("/", authMiddleware, PlannerController.getTasks);
router.post("/", authMiddleware, PlannerController.createTask);
router.put("/:id", authMiddleware, PlannerController.updateTask);
router.delete("/:id", authMiddleware, PlannerController.deleteTask);
router.post("/bulk", authMiddleware, PlannerController.bulkCreateTasks);

export default router;