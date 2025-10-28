const express = require('express');
const router = express.Router();
const mysql = require("mysql2");
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});
db.connect((err) => {
  if (err) {
    console.error("Database connection error (registration):", err);
    return;
  }
  console.log("Connected to DB (registration.js) ✅");
});

// 🔍 GET all or search venues
router.get('/', (req, res) => {
  const search = req.query.search || "";
  const query = `
    SELECT * FROM Venues 
    WHERE Is_Deleted = FALSE AND Venue_Name LIKE ? 
    ORDER BY Venue_Name ASC
  `;
  db.query(query, [`%${search}%`], (err, results) => {
    if (err) {
      console.error("Error fetching venues:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

// 📄 GET venue by ID
router.get('/:id', (req, res) => {
  const query = `
    SELECT * FROM Venues 
    WHERE Venue_ID = ? AND Is_Deleted = FALSE
  `;
  db.query(query, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ error: "Database error" });
    if (results.length === 0) return res.status(404).json({ message: "Venue not found" });
    res.json(results[0]);
  });
});

// ➕ ADD venue (via stored procedure)
router.post('/', (req, res) => {
  const { Venue_Name, Address, Capacity, Availability_Status } = req.body;
  const query = "CALL AddVenueProcedure(?, ?, ?, ?)";
  db.query(query, [Venue_Name, Address, Capacity, Availability_Status], (err) => {
    if (err) {
      console.error("Add venue error:", err);
      return res.status(500).json({ error: "Could not add venue" });
    }
    res.json({ message: "Venue added successfully" });
  });
});

// ✏️ UPDATE venue
router.put('/:id', (req, res) => {
  const { Venue_Name, Address, Capacity, Availability_Status } = req.body;
  const query = `
    UPDATE Venues 
    SET Venue_Name = ?, Address = ?, Capacity = ?, Availability_Status = ? 
    WHERE Venue_ID = ? AND Is_Deleted = FALSE
  `;
  db.query(query, [Venue_Name, Address, Capacity, Availability_Status, req.params.id], (err) => {
    if (err) {
      console.error("Update venue error:", err);
      return res.status(500).json({ error: "Could not update venue" });
    }
    res.json({ message: "Venue updated successfully" });
  });
});

// ❌ SOFT DELETE venue
router.delete('/:id', (req, res) => {
  const query = "UPDATE Venues SET Is_Deleted = TRUE WHERE Venue_ID = ?";
  db.query(query, [req.params.id], (err) => {
    if (err) {
      console.error("Soft delete error:", err);
      return res.status(500).json({ error: "Could not delete venue" });
    }
    res.json({ message: "Venue deleted successfully" });
  });
});

// ♻️ UNDO DELETE
router.post('/undo/:id', (req, res) => {
  const query = "UPDATE Venues SET Is_Deleted = FALSE WHERE Venue_ID = ?";
  db.query(query, [req.params.id], (err) => {
    if (err) {
      console.error("Undo delete error:", err);
      return res.status(500).json({ error: "Could not undo delete" });
    }
    res.json({ message: "Venue restored successfully" });
  });
});

module.exports = router;
