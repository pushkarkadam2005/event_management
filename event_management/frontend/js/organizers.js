
const API_URL = "http://localhost:5000/organizers";

// Load on page ready
document.addEventListener("DOMContentLoaded", () => {
  fetchOrganizers();
  document.getElementById("organizerForm").addEventListener("submit", handleFormSubmit);
});

// 🔁 Fetch with filters
async function fetchOrganizers() {
  const searchValue = document.getElementById("searchInput").value;
  const activeOnly = document.getElementById("activeOnlyToggle").checked;

  let url = `${API_URL}?`;
  if (searchValue) url += `search=${encodeURIComponent(searchValue)}&`;
  if (activeOnly) url += `activeOnly=true`;

  const res = await fetch(url);
  const organizers = await res.json();

  const tbody = document.getElementById("organizer-list");
  tbody.innerHTML = "";

  organizers.forEach(org => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${org.Organizer_ID}</td>
      <td>${org.Organizer_Name}</td>
      <td>${org.Contact_Info}</td>
      <td>
        ${org.Is_Deleted ? '<em>Deleted</em>' : `
          <button class="update" onclick="editOrganizer(${org.Organizer_ID}, '${org.Organizer_Name}', '${org.Contact_Info}')">Edit</button>
          <button class="delete" onclick="deleteOrganizer(${org.Organizer_ID})">Delete</button>
        `}
      </td>
    `;
    tbody.appendChild(row);
  });
}

// Handle Add or Update
async function handleFormSubmit(e) {
  e.preventDefault();

  const id = document.getElementById("Organizer_ID").value;
  const name = document.getElementById("Organizer_Name").value;
  const contact = document.getElementById("Contact_Info").value;

  const payload = { Organizer_Name: name, Contact_Info: contact };
  let response;

  try {
    if (id) {
      response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } else {
      response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    const result = await response.json();
    if (!response.ok) throw new Error(result.error);

    showNotification(result.message, "success");
    resetForm();
    fetchOrganizers();
  } catch (err) {
    showNotification(err.message || "Error occurred", "error");
  }
}

// ❌ Soft Delete
async function deleteOrganizer(id) {
  if (!confirm("Are you sure you want to delete this organizer?")) return;

  const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  const result = await res.json();

  if (res.ok) {
    showNotification(result.message, "success");
    fetchOrganizers();
  } else {
    showNotification(result.error || "Delete failed", "error");
  }
}

// ✏️ Edit
function editOrganizer(id, name, contact) {
  document.getElementById("Organizer_ID").value = id;
  document.getElementById("Organizer_Name").value = name;
  document.getElementById("Contact_Info").value = contact;
  document.getElementById("submit-btn").textContent = "Update Organizer";
  document.getElementById("cancel-btn").style.display = "inline-block";
}

// 🔄 Reset
function resetForm() {
  document.getElementById("organizerForm").reset();
  document.getElementById("Organizer_ID").value = "";
  document.getElementById("submit-btn").textContent = "Add Organizer";
  document.getElementById("cancel-btn").style.display = "none";
}

// 🔔 Notification
function showNotification(message, type = "success") {
  const notification = document.getElementById("notification");
  notification.textContent = message;
  notification.className = type === "error" ? "error" : "success";
  notification.style.display = "block";

  setTimeout(() => {
    notification.style.display = "none";
  }, 4000);
}