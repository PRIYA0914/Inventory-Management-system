import BuyerPlannerTask from "../models/BuyerPlannerTask.js";

// Get all tasks for the logged-in user, with optional filters
export const getTasks = async (req, res) => {
  try {
    const { date, view, status, priority } = req.query;
    const filter = { ownerId: req.userId };

    if (date && view) {
      const start = new Date(date);
      let end;

      if (view === "day") {
        // Day: tasks for the specific date
        end = new Date(start);
        end.setDate(end.getDate() + 1);
      } else if (view === "month") {
        // Month: tasks for the whole month
        end = new Date(start.getFullYear(), start.getMonth() + 1, 1);
      } else if (view === "year") {
        // Year: tasks for the whole year
        end = new Date(start.getFullYear() + 1, 0, 1);
      } else {
        // fallback: just use the day
        end = new Date(start);
        end.setDate(end.getDate() + 1);
      }
      filter.dueDate = { $gte: start, $lt: end };
    }

    if (status && status !== "all") filter.status = status;
    if (priority && priority !== "all") filter.priority = priority;

    const tasks = await BuyerPlannerTask.find(filter)
      .populate("supplierOrBuyer")
      .sort({ dueDate: 1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create a new task
export const createTask = async (req, res) => {
  try {
    const task = new BuyerPlannerTask({
      ...req.body,
      ownerId: req.userId
    });
    await task.save();
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update a task
export const updateTask = async (req, res) => {
  try {
    const updated = await BuyerPlannerTask.findOneAndUpdate(
      { _id: req.params.id, ownerId: req.userId },
      req.body,
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Task not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete a task
export const deleteTask = async (req, res) => {
  try {
    const deleted = await BuyerPlannerTask.findOneAndDelete({
      _id: req.params.id,
      ownerId: req.userId
    });
    if (!deleted) return res.status(404).json({ message: "Task not found" });
    res.json({ message: "Task deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Bulk create tasks
export const bulkCreateTasks = async (req, res) => {
  try {
    if (!Array.isArray(req.body)) {
      return res.status(400).json({ message: "Request body must be an array" });
    }
    // Attach ownerId to each task
    const tasksWithOwner = req.body.map(task => ({
      ...task,
      ownerId: req.userId
    }));
    const createdTasks = await BuyerPlannerTask.insertMany(tasksWithOwner);
    res.status(201).json(createdTasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};