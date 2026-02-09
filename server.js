// server.js
const express = require("express");
const bodyParser = require("body-parser");
const userRouter = require("./user2"); // your user routes
const db = require("./dbConnect"); // your MySQL connection
require('dotenv').config(); // add this at the very top

const app = express();
const port = 5000;

// Middleware
app.use(bodyParser.json());

// Test database connection
db.connect((err) => {
  if (err) {
    console.error("❌ Database connection failed:", err.stack);
  } else {
    console.log("✅ Connected to users database successfully");
  }
});

// Mount the user routes
app.use("/user2", userRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Unexpected error:", err);
  res.status(500).json({ message: "Internal Server Error" });
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running on http://localhost:${port}`);
});