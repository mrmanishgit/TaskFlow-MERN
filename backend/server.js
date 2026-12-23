const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();
const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "32kb" }));
app.get("/", (req,res) => res.json({ message: "TaskFlow API" }));
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));
app.use((req,res) => res.status(404).json({message:"Not found"}));
app.use((err,req,res,next) => {
  if (res.headersSent) return next(err);
  console.error(err.message);
  const status = err.type === "entity.parse.failed" ? 400 :
    err.type === "entity.too.large" ? 413 : 500;
  res.status(status).json({message:"Request failed"});
});
const PORT = process.env.PORT || 5000;
if (require.main === module) {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error("Set MONGO_URI and JWT_SECRET in .env"); process.exit(1);
  }
  mongoose.connect(process.env.MONGO_URI).then(() => {
    console.log("MongoDB connected successfully");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  }).catch(err => { console.error("Database connection failed:", err.message); process.exit(1); });
}

module.exports = app;
