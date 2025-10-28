const express = require("express");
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
    console.error("Database connection failed: " + err.stack);
    return;
  }
  console.log("Connected to database ✅ (events.js)");
});

// GET events with search, sort, upcoming filter
router.get("/", (req, res) => {
  const { search, sort, upcoming } = req.query;

  let baseQuery = upcoming === "true"
    ? "SELECT * FROM Upcoming_Events_View"
    : "SELECT * FROM Event_Details_View";

  let conditions = [];
  let values = [];

  if (search) {
    conditions.push("Event_Name LIKE ?");
    values.push(`%${search}%`);
  }

  if (conditions.length > 0) {
    baseQuery += " WHERE " + conditions.join(" AND ");
  }

  if (sort === "asc" || sort === "desc") {
    baseQuery += ` ORDER BY Event_Date ${sort.toUpperCase()}`;
  }

  db.query(baseQuery, values, (err, results) => {
    if (err) {
      console.error("Error fetching events:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json(results);
  });
});

// ADD event using stored procedure
router.post("/", (req, res) => {
  const { Event_Name, Event_Date, End_Date, Venue_ID, Organizer_ID, Budget } = req.body;

  if (!End_Date) {
    return res.status(400).json({ error: "End_Date is required" });
  }

  const query = "CALL AddEventProcedure(?, ?, ?, ?, ?, ?)";
  const values = [Event_Name, Event_Date, End_Date, Venue_ID, Organizer_ID, Budget];

  db.query(query, values, (err, result) => {
    if (err) {
      console.error("Stored procedure execution failed:", err);
      return res.status(500).json({ error: "Procedure execution failed" });
    }
    res.json({ message: "Event added successfully via procedure!" });
  });
});

// UPDATE event
router.put("/:id", (req, res) => {
  const { Event_Name, Event_Date, End_Date, Venue_ID, Organizer_ID, Budget } = req.body;
  const { id } = req.params;

  if (!End_Date) {
    return res.status(400).json({ error: "End_Date is required" });
  }

  const query = `
    UPDATE Events 
    SET Event_Name=?, Event_Date=?, End_Date=?, Venue_ID=?, Organizer_ID=?, Budget=?
    WHERE Event_ID=?`;
  const values = [Event_Name, Event_Date, End_Date, Venue_ID, Organizer_ID, Budget, id];

  db.query(query, values, (err) => {
    if (err) {
      console.error("Error updating event:", err);
      return res.status(500).json({ error: "Database error" });
    }
    res.json({ message: "Event updated successfully!" });
  });
});

// SOFT DELETE
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  db.query("UPDATE Events SET Is_Deleted = TRUE WHERE Event_ID = ?", [id], (err) => {
    if (err) {
      console.error("Soft delete failed:", err);
      return res.status(500).json({ error: "Could not delete event" });
    }
    res.json({ message: "Event marked as deleted (undo available)" });
  });
});

// UNDO DELETE
router.post("/undo/:id", (req, res) => {
  const { id } = req.params;
  db.query("UPDATE Events SET Is_Deleted = FALSE WHERE Event_ID = ?", [id], (err) => {
    if (err) {
      console.error("Undo failed:", err);
      return res.status(500).json({ error: "Could not undo delete" });
    }
    res.json({ message: "Undo successful, event restored!" });
  });
});

module.exports = router;
