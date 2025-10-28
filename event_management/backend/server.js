require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Default test route
app.get("/", (req, res) => {
  res.send("Server is running...");
});

// Mount modular routes
const eventsRoutes = require("./routes/events");
app.use("/events", eventsRoutes);

const venuesRoutes = require("./routes/venues");
app.use("/venues", venuesRoutes);  // ← Must be present

const participantsRoutes = require("./routes/participants");
app.use("/participants", participantsRoutes);

const eventParticipantsRoutes = require("./routes/event_participants");
app.use("/event_participants", eventParticipantsRoutes);

const registrationRoutes = require('./routes/registration');
app.use('/registration', registrationRoutes);

const organizerRoutes = require("./routes/organizers");
app.use("/organizers", organizerRoutes);




// Plug in others later like:
// const venuesRoutes = require("./routes/venues");
// app.use("/venues", venuesRoutes);

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
