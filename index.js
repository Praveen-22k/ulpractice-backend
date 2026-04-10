const express = require("express");
const cors = require("cors");
const sequelize = require("./config/database");
const chatRoutes = require("./routes/chat");
const authRoutes = require("./routes/Auth");
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", chatRoutes);
app.use("/api/auth", authRoutes);
const PORT = 5000;

sequelize
  .sync({ alter: true })
  .then(() => {
    console.log("PostgreSQL connected & synced");
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.error("DB Error:", err));
