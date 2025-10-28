const express = require('express');
const router = express.Router();
const mysql = require("mysql2");

// DB connection
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});

db.connect((err) => {
  if (err) {
    console.error("Database connection error (event_participants):", err);
    return;
  }
  console.log("Connected to DB (event_participants.js) ✅");
});

// GET all mappings from view
router.get("/", (req, res) => {
  db.query("SELECT * FROM Event_Participants_View", (err, results) => {
    if (err) {
      console.error("Fetch mappings error:", err);
      return res.status(500).json({ error: "Failed to fetch mappings" });
    }
    res.json(results);
  });
});

// Assign participant to event
router.post("/", (req, res) => {
  const { Event_ID, Participant_ID } = req.body;

  const query = "INSERT INTO Event_Participants (Event_ID, Participant_ID) VALUES (?, ?)";
  db.query(query, [Event_ID, Participant_ID], (err, result) => {
    if (err) {
      console.error("Assignment error:", err);
      return res.status(400).json({ error: err.sqlMessage });
    }
    res.json({ message: "Participant assigned to event!" });
  });
});

// Remove participant from event
router.delete("/:eventId/:participantId", (req, res) => {
  const { eventId, participantId } = req.params;

  const query = "DELETE FROM Event_Participants WHERE Event_ID = ? AND Participant_ID = ?";
  db.query(query, [eventId, participantId], (err, result) => {
    if (err) {
      console.error("Delete mapping error:", err);
      return res.status(500).json({ error: "Failed to delete mapping" });
    }
    res.json({ message: "Mapping removed (undo available)" });
  });
});

// Undo delete mapping
router.post("/undo", (req, res) => {
  const { eventId, participantId } = req.body;

  const query = "INSERT INTO Event_Participants (Event_ID, Participant_ID) VALUES (?, ?)";
  db.query(query, [eventId, participantId], (err, result) => {
    if (err) {
      console.error("Undo mapping error:", err);
      return res.status(400).json({ error: err.sqlMessage });
    }
    res.json({ message: "Undo successful — mapping restored!" });
  });
});

module.exports = router;
