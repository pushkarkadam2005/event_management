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

// Register a participant for an event
router.post("/register", (req, res) => {
  const { participantId, eventId } = req.body;
  const sql = "CALL AddRegistrationProcedure(?, ?)";
  db.query(sql, [participantId, eventId], (err, result) => {
    if (err) {
      console.error("Registration error:", err);
      return res.status(400).json({ error: err.sqlMessage });
    }
    res.json({ success: true, message: "Participant registered successfully" });
  });
});

// Fetch registrations with optional filters and ordering
router.get("/all", (req, res) => {
  const { eventId, orderBy } = req.query;

  let sql = "SELECT * FROM Registration_Details_View";
  const conditions = [];
  const params = [];

  if (eventId) {
    conditions.push("Event_ID = ?");
    params.push(eventId);
  }

  if (conditions.length > 0) {
    sql += " WHERE " + conditions.join(" AND ");
  }

  // 🔧 Map frontend values to column names
  let orderColumn = null;
  if (orderBy === "name") orderColumn = "Participant_Name";
  if (orderBy === "date") orderColumn = "Registration_Date";
  if (orderColumn) sql += ` ORDER BY ${orderColumn}`;

  db.query(sql, params, (err, results) => {
    if (err) {
      console.error("Error fetching registrations:", err);
      return res.status(500).json({ error: err.sqlMessage });
    }
    res.json(results);
  });
});



// Delete registration by ID
router.delete("/:id", (req, res) => {
  const id = req.params.id;
  const sql = "DELETE FROM Registration WHERE Registration_ID = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Error deleting registration:", err);
      return res.status(500).json({ error: err.sqlMessage });
    }
    res.json({ success: true, message: "Registration deleted successfully" });
  });
});

module.exports = router;