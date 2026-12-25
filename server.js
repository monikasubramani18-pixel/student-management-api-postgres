const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/students", require("./routes"));

app.use((err, req, res, next) => {
  if (err.code === "23505") return res.status(409).json({ error: "reg_no already exists" });
  if (err.status === 400) return res.status(400).json({ error: "Invalid JSON" });
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

const PORT = process.env.PORT || 3000;

db.query("SELECT 1")
  .then(() => {
    console.log("PostgreSQL connected");
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("PostgreSQL connection failed:", err.message);
    process.exit(1);
  });
