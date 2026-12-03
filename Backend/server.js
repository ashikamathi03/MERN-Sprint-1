
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./Config/db");

const userRoutes = require("./routes/userRoutes");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("MERN User Management API is running!");
});

// API routes
app.use("/api/users", userRoutes);
app.use("/api/tasks", taskRoutes);

// Display loaded routes
console.log(
  "Loaded user routes:",
  userRoutes.stack.map(route => route.route?.path)
);

console.log(
  "Loaded task routes:",
  taskRoutes.stack.map(route => route.route?.path)
);

// Server port
const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
