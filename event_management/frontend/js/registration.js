const EVENTS_URL = "http://localhost:5000/events";
const REGISTER_URL = "http://localhost:5000/registration/register";
const REGISTRATION_LIST_URL = "http://localhost:5000/registration/all";
const DELETE_REGISTRATION_URL = "http://localhost:5000/registration";

document.addEventListener("DOMContentLoaded", () => {
  loadEventDropdown();
  fetchRegistrations();

  document.getElementById("registrationForm").addEventListener("submit", handleRegister);
  document.getElementById("addParticipant").addEventListener("click", addParticipantField);
  document.getElementById("filterEvent").addEventListener("change", fetchRegistrations);
  document.getElementById("sortOrder").addEventListener("change", fetchRegistrations);
});

async function handleRegister(e) {
  e.preventDefault();
  const eventId = document.getElementById("eventId").value;
  const participantIds = Array.from(document.querySelectorAll(".participantId"))
    .map(input => input.value.trim())
    .filter(val => val !== "");

  if (!eventId || participantIds.length === 0) {
    showNotification("Please select an event and at least one participant ID.", "error");
    return;
  }

  let errors = [];
  for (const participantId of participantIds) {
    try {
      const res = await fetch(REGISTER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participantId, eventId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");
    } catch (error) {
      errors.push(`Participant ${participantId}: ${error.message}`);
    }
  }

  if (errors.length > 0) {
    showNotification(errors.join("\n"), "error");
  } else {
    showNotification("All participants registered successfully!", "success");
  }

  document.getElementById("registrationForm").reset();
  document.getElementById("participantsContainer").innerHTML = `
    <input type="number" class="participantId" placeholder="Participant ID" required>
  `;
  fetchRegistrations();
}

function addParticipantField() {
  const container = document.getElementById("participantsContainer");
  const input = document.createElement("input");
  input.type = "number";
  input.className = "participantId";
  input.placeholder = "Participant ID";
  input.required = true;
  container.appendChild(document.createElement("br"));
  container.appendChild(input);
}

async function loadEventDropdown() {
  try {
    const res = await fetch(EVENTS_URL);
    const events = await res.json();
    document.querySelectorAll(".eventDropdown").forEach(dropdown => {
      dropdown.innerHTML = '<option value="">-- Select Event --</option>';
      events.forEach(e => {
        dropdown.innerHTML += `<option value="${e.Event_ID}">${e.Event_Name}</option>`;
      });
    });
  } catch (error) {
    showNotification("Failed to load events.", "error");
  }
}

async function fetchRegistrations() {
  const eventId = document.getElementById("filterEvent").value;
  const orderBy = document.getElementById("sortOrder").value;

  let url = `${REGISTRATION_LIST_URL}?`;
  if (eventId) url += `eventId=${eventId}&`;
  if (orderBy) url += `orderBy=${orderBy}`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    const table = document.getElementById("registration-list");
    table.innerHTML = "";

    data.forEach(reg => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${reg.Registration_ID}</td>
        <td>${reg.Participant_Name}</td>
        <td>${reg.Event_Name}</td>
        <td>${new Date(reg.Registration_Date).toLocaleString()}</td>
        <td><button class="action-btn" onclick="deleteRegistration(${reg.Registration_ID})">Delete</button></td>
      `;
      table.appendChild(row);
    });
  } catch (error) {
    showNotification("Error fetching registrations", "error");
  }
}

async function deleteRegistration(id) {
  if (!confirm("Are you sure you want to delete this registration?")) return;

  try {
    const res = await fetch(`${DELETE_REGISTRATION_URL}/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to delete registration");

    showNotification("Deleted successfully!", "success");
    fetchRegistrations();
  } catch (error) {
    showNotification(error.message, "error");
  }
}

function showNotification(message, type = "success") {
  const note = document.getElementById("notification");
  note.textContent = message;
  note.className = type;
  note.style.display = "block";
  setTimeout(() => (note.style.display = "none"), 4000);
}
