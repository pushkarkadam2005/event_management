const API_URL = "http://localhost:5000/event_participants";
const EVENTS_URL = "http://localhost:5000/events";
const PARTICIPANTS_URL = "http://localhost:5000/participants";

let lastDeleted = null;
let undoTimeout = null;

// Load dropdowns and mappings
window.addEventListener("DOMContentLoaded", () => {
  loadDropdowns();
  fetchMappings();

  document.getElementById("mapping-form").addEventListener("submit", handleAssign);
});

async function loadDropdowns() {
  const eventRes = await fetch(EVENTS_URL);
  const events = await eventRes.json();

  const participantRes = await fetch(PARTICIPANTS_URL);
  const participants = await participantRes.json();

  const eventSelect = document.getElementById("Event_ID");
  const participantSelect = document.getElementById("Participant_ID");

  eventSelect.innerHTML = '<option value="">-- Select Event --</option>';
  events.forEach(event => {
    eventSelect.innerHTML += `<option value="${event.Event_ID}">${event.Event_Name}</option>`;
  });

  participantSelect.innerHTML = '<option value="">-- Select Participant --</option>';
  participants.forEach(p => {
    participantSelect.innerHTML += `<option value="${p.Participant_ID}">${p.Participant_Name}</option>`;
  });
}

async function fetchMappings() {
  const response = await fetch(API_URL);
  const mappings = await response.json();

  const tableBody = document.getElementById("mapping-list");
  tableBody.innerHTML = "";

  mappings.forEach(m => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${m.Event_Name}</td>
      <td>${m.Participant_Name}</td>
      <td>${m.Email}</td>
      <td>
        <button onclick="deleteMapping(${m.Event_ID}, ${m.Participant_ID})">Remove</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

async function handleAssign(e) {
  e.preventDefault();

  const eventId = document.getElementById("Event_ID").value;
  const participantId = document.getElementById("Participant_ID").value;

  if (!eventId || !participantId) {
    showNotification("Please select both Event and Participant.", "error");
    return;
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ Event_ID: eventId, Participant_ID: participantId })
    });

    const result = await response.json();
    if (!response.ok) {
      showNotification(result.error || "Assignment failed", "error");
      return;
    }

    showNotification(result.message || "Participant assigned!", "success");
    resetForm();
    fetchMappings();

  } catch (err) {
    console.error(err);
    showNotification("Something went wrong!", "error");
  }
}

async function deleteMapping(eventId, participantId) {
  const response = await fetch(`${API_URL}/${eventId}/${participantId}`, {
    method: "DELETE"
  });

  const result = await response.json();
  if (response.ok) {
    lastDeleted = { eventId, participantId };
    document.getElementById("undo-notification").style.display = "block";

    undoTimeout = setTimeout(() => {
      document.getElementById("undo-notification").style.display = "none";
      lastDeleted = null;
    }, 5000);

    fetchMappings();
  } else {
    showNotification(result.error || "Delete failed", "error");
  }
}

async function undoDelete() {
  if (!lastDeleted) return;

  const response = await fetch(`${API_URL}/undo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(lastDeleted)
  });

  const result = await response.json();
  if (response.ok) {
    showNotification(result.message || "Undo successful!", "success");
    fetchMappings();
  } else {
    showNotification(result.error || "Undo failed", "error");
  }

  lastDeleted = null;
  document.getElementById("undo-notification").style.display = "none";
  clearTimeout(undoTimeout);
}

function showNotification(message, type = "success") {
  const notification = document.getElementById("notification");
  notification.textContent = message;
  notification.className = type === "error" ? "error" : "success";
  notification.style.display = "block";

  setTimeout(() => {
    notification.style.display = "none";
  }, 4000);
}

function resetForm() {
  document.getElementById("mapping-form").reset();
  document.getElementById("submit-btn").textContent = "Assign";
  document.getElementById("cancel-btn").style.display = "none";
}
