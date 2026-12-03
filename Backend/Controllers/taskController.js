
const Task = require("../Models/Task");

// CREATE TASK (ADMIN)
const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, dueDate } = req.body;

    if (!title || !assignedTo) {
      return res.status(400).json({
        message: "Task title and assigned user are required"
      });
    }

    const task = await Task.create({
      title,
      description,
      assignedTo,
      dueDate
    });

    res.status(201).json({
      message: "Task created successfully",
      task
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET TASKS
const getAllTasks = async (req, res) => {
  try {
    let tasks;

    if (req.user.role === "Admin") {
      tasks = await Task.find()
        .populate("assignedTo", "name email");
    } else {
      tasks = await Task.find({
        assignedTo: req.user.id
      }).populate("assignedTo", "name email");
    }

    res.status(200).json({
      message: "Tasks fetched successfully",
      tasks
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE TASK STATUS
const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Completed"
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid task status"
      });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found"
      });
    }

    // Users can update only their own tasks
    if (
      req.user.role !== "Admin" &&
      task.assignedTo.toString() !== req.user.id
    ) {
      return res.status(403).json({
        message: "You can update only your assigned tasks"
      });
    }

    task.status = status;
    await task.save();

    res.status(200).json({
      message: "Task status updated successfully",
      task
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// EXPORT FUNCTIONS
module.exports = {
  createTask,
  getAllTasks,
  updateTaskStatus
};
