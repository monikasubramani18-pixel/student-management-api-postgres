const router = require("express").Router();
const db = require("./db");

const FIELDS = ["name", "reg_no", "email", "phone", "department", "year"];

function validate(req, res, next) {
  const b = req.body || {};
  const errors = FIELDS.filter((f) => !String(b[f] ?? "").trim()).map((f) => `${f} is required`);
  if (b.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) errors.push("email is invalid");
  if (b.phone && !/^\d{10}$/.test(b.phone)) errors.push("phone must be 10 digits");
  if (b.year && ![1, 2, 3, 4].includes(Number(b.year))) errors.push("year must be 1 to 4");
  if (errors.length) return res.status(400).json({ errors });
  req.values = FIELDS.map((f) => String(b[f]).trim());
  next();
}

const notFound = (res) => res.status(404).json({ error: "Student not found" });

router.post("/", validate, async (req, res) => {
  const r = await db.query(
    `INSERT INTO students (${FIELDS}) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
    req.values
  );
  res.status(201).json({ id: r.rows[0].id, message: "Student registered" });
});

router.get("/", async (req, res) => {
  const q = `%${req.query.search || ""}%`;
  const { rows } = await db.query(
    "SELECT * FROM students WHERE name ILIKE $1 OR reg_no ILIKE $1 ORDER BY id DESC",
    [q]
  );
  res.json(rows);
});

router.get("/:id", async (req, res) => {
  const { rows } = await db.query("SELECT * FROM students WHERE id = $1", [req.params.id]);
  rows.length ? res.json(rows[0]) : notFound(res);
});

router.put("/:id", validate, async (req, res) => {
  const sets = FIELDS.map((f, i) => `${f} = $${i + 1}`).join(", ");
  const r = await db.query(`UPDATE students SET ${sets} WHERE id = $7`, [...req.values, req.params.id]);
  r.rowCount ? res.json({ message: "Student updated" }) : notFound(res);
});

router.delete("/:id", async (req, res) => {
  const r = await db.query("DELETE FROM students WHERE id = $1", [req.params.id]);
  r.rowCount ? res.json({ message: "Student deleted" }) : notFound(res);
});

module.exports = router;
