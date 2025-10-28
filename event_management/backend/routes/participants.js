
const express = require('express');
const router = express.Router();
const mysql = require("mysql2");

// DB Connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});

db.connect((err) => {
  if (err) {
    console.error("Database connection error:", err);
    return;
  }
  console.log("Connected to DB (participants.js) ✅");
});

// Get all active participants
router.get("/", (req, res) => {
  db.query("SELECT * FROM Active_Participants_View", (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    res.json(results);
  });
});

// Search by name
router.get("/search", (req, res) => {
  const search = req.query.q || "";
  const query = `
    SELECT * FROM Active_Participants_View
    WHERE Participant_Name LIKE ?
  `;
  db.query(query, [`%${search}%`], (err, results) => {
    if (err) return res.status(500).json({ error: "Search error" });
    res.json(results);
  });
});

// Add new participant
router.post("/", (req, res) => {
  const { Participant_Name, Email, Phone } = req.body;
  const query = "INSERT INTO Participants (Participant_Name, Email, Phone) VALUES (?, ?, ?)";
  db.query(query, [Participant_Name, Email, Phone], (err, result) => {
    if (err) return res.status(400).json({ error: err.sqlMessage });
    res.json({ message: "Participant added", id: result.insertId });
  });
});

// Update participant
router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { Participant_Name, Email, Phone } = req.body;
  const query = `
    UPDATE Participants SET Participant_Name = ?, Email = ?, Phone = ?
    WHERE Participant_ID = ? AND Is_Deleted = FALSE
  `;
  db.query(query, [Participant_Name, Email, Phone, id], (err) => {
    if (err) return res.status(400).json({ error: err.sqlMessage });
    res.json({ message: "Participant updated" });
  });
});

// Soft delete
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  db.query("UPDATE Participants SET Is_Deleted = TRUE WHERE Participant_ID = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json({ message: "Participant soft-deleted" });
  });
});

// Undo delete
router.post("/undo/:id", (req, res) => {
  const { id } = req.params;
  db.query("UPDATE Participants SET Is_Deleted = FALSE WHERE Participant_ID = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.sqlMessage });
    res.json({ message: "Undo successful" });
  });
});

module.exports = router;