
const API_URL = "http://localhost:5000/participants";
let lastDeletedParticipantId = null;
let undoTimeout = null;

// Fetch and render participants
async function fetchParticipants(query = "") {
  const endpoint = query ? `${API_URL}/search?q=${encodeURIComponent(query)}` : API_URL;
  const response = await fetch(endpoint);
  const participants = await response.json();

  const tableBody = document.getElementById("participant-list");
  tableBody.innerHTML = "";

  participants.forEach(p => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${p.Participant_ID}</td>
      <td>${p.Participant_Name}</td>
      <td>${p.Email}</td>
      <td>${p.Phone}</td>
      <td>
        <button onclick='editParticipant(${JSON.stringify(p)})'>Update</button>
        <button onclick='deleteParticipant(${p.Participant_ID})'>Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// Form submission
document.getElementById("participant-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("Participant_ID").value;
  const data = {
    Participant_Name: document.getElementById("Participant_Name").value,
    Email: document.getElementById("Email").value,
    Phone: document.getElementById("Phone").value,
  };

  const method = id ? "PUT" : "POST";
  const url = id ? `${API_URL}/${id}` : API_URL;

  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  const result = await response.json();
  if (!response.ok) {
    showNotification(result.error || "Error occurred", "error");
    return;
  }

  showNotification(result.message || "Saved successfully", "success");
  resetForm();
  fetchParticipants();
});

function editParticipant(p) {
  document.getElementById("Participant_ID").value = p.Participant_ID;
  document.getElementById("Participant_Name").value = p.Participant_Name;
  document.getElementById("Email").value = p.Email;
  document.getElementById("Phone").value = p.Phone;

  document.getElementById("submit-btn").textContent = "Update";
  document.getElementById("cancel-btn").style.display = "inline-block";
}

function resetForm() {
  document.getElementById("participant-form").reset();
  document.getElementById("Participant_ID").value = "";
  document.getElementById("submit-btn").textContent = "Add";
  document.getElementById("cancel-btn").style.display = "none";
}

async function deleteParticipant(id) {
  const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  const result = await response.json();

  if (response.ok) {
    lastDeletedParticipantId = id;
    document.getElementById("undo-notification").style.display = "block";

    undoTimeout = setTimeout(() => {
      document.getElementById("undo-notification").style.display = "none";
      lastDeletedParticipantId = null;
    }, 5000);

    fetchParticipants();
  } else {
    showNotification(result.error || "Delete failed", "error");
  }
}

async function undoDelete() {
  if (!lastDeletedParticipantId) return;
  const response = await fetch(`${API_URL}/undo/${lastDeletedParticipantId}`, { method: "POST" });
  const result = await response.json();

  if (response.ok) {
    showNotification(result.message || "Restored!", "success");
    fetchParticipants();
  } else {
    showNotification(result.error || "Undo failed", "error");
  }

  document.getElementById("undo-notification").style.display = "none";
  lastDeletedParticipantId = null;
  clearTimeout(undoTimeout);
}

// 🔍 Search by name
document.getElementById("search-input").addEventListener("keyup", (e) => {
  const value = e.target.value.trim();
  fetchParticipants(value);
});

function showNotification(msg, type = "success") {
  const note = document.getElementById("notification");
  note.textContent = msg;
  note.className = type;
  note.style.display = "block";
  setTimeout(() => note.style.display = "none", 4000);
}

// Load on page start
fetchParticipants();