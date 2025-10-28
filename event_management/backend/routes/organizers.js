
const express = require("express");
const router = express.Router();
const mysql = require("mysql2");

// DB connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'event_management',
  port: process.env.DB_PORT || 3306,
});

db.connect((err) => {
  if (err) {
    console.error("Database connection error (organizers):", err);
    return;
  }
  console.log("Connected to DB (organizers.js) ✅");
});

// ✅ 1. Get all or active-only organizers (with optional search)
router.get("/", (req, res) => {
  const { search, activeOnly } = req.query;

  let query = "SELECT Organizer_ID, Organizer_Name, Contact_Info, Is_Deleted FROM Organizers";
  const params = [];

  if (activeOnly === "true") {
    query += " WHERE Is_Deleted = FALSE";
  }

  if (search) {
    const keyword = `%${search}%`;
    const condition = " Organizer_Name LIKE ? OR Contact_Info LIKE ? ";

    if (query.includes("WHERE")) {
      query += ` AND (${condition})`;
    } else {
      query += ` WHERE ${condition}`;
    }

    params.push(keyword, keyword);
  }

  db.query(query, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json(results);
  });
});

// ✅ 2. Add new organizer
router.post("/", (req, res) => {
  const { Organizer_Name, Contact_Info } = req.body;

  const query = "INSERT INTO Organizers (Organizer_Name, Contact_Info) VALUES (?, ?)";
  db.query(query, [Organizer_Name, Contact_Info], (err, result) => {
    if (err) return res.status(400).json({ error: err.sqlMessage });
    res.json({ message: "Organizer added successfully", id: result.insertId });
  });
});

// ✅ 3. Update organizer
router.put("/:id", (req, res) => {
  const { Organizer_Name, Contact_Info } = req.body;
  const { id } = req.params;

  const query = `
    UPDATE Organizers
    SET Organizer_Name = ?, Contact_Info = ?
    WHERE Organizer_ID = ? AND Is_Deleted = FALSE
  `;

  db.query(query, [Organizer_Name, Contact_Info, id], (err) => {
    if (err) return res.status(400).json({ error: err.sqlMessage });
    res.json({ message: "Organizer updated successfully" });
  });
});

// ✅ 4. Soft delete
router.delete("/:id", (req, res) => {
  const { id } = req.params;

  db.query("UPDATE Organizers SET Is_Deleted = TRUE WHERE Organizer_ID = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json({ message: "Organizer deleted successfully" });
  });
});

module.exports = router;