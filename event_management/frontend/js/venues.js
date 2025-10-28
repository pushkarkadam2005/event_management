const API_URL = "http://localhost:5000/venues";
let lastDeletedVenueId = null;

document.addEventListener('DOMContentLoaded', function () {
  fetchVenues();
  document.getElementById('venueForm').addEventListener('submit', function (e) {
    e.preventDefault();
    saveVenue();
  });
  document.getElementById('searchBox').addEventListener('input', fetchVenues);
});

async function fetchVenues() {
  const searchTerm = document.getElementById('searchBox').value.trim();
  const url = searchTerm ? `${API_URL}?search=${encodeURIComponent(searchTerm)}` : API_URL;

  try {
    const res = await fetch(url);
    const venues = await res.json();
    populateVenuesTable(venues);
  } catch (err) {
    console.error("Error fetching venues:", err);
  }
}

function populateVenuesTable(venues) {
  const tbody = document.querySelector("#venuesTable tbody");
  tbody.innerHTML = "";

  venues.forEach(venue => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${venue.Venue_ID}</td>
      <td>${venue.Venue_Name}</td>
      <td>${venue.Address}</td>
      <td>${venue.Capacity}</td>
      <td>${venue.Availability_Status ? "Available" : "Not Available"}</td>
      <td>
        <button onclick="editVenue(${JSON.stringify(venue)})">Edit</button>
        <button onclick="deleteVenue(${venue.Venue_ID})">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

async function saveVenue() {
  const id = document.getElementById("venueId").value;
  const venueData = {
    Venue_Name: document.getElementById("venueName").value,
    Address: document.getElementById("address").value,
    Capacity: parseInt(document.getElementById("capacity").value),
    Availability_Status: document.getElementById("availabilityStatus").value === "1"
  };

  let method = id ? "PUT" : "POST";
  let url = id ? `${API_URL}/${id}` : API_URL;

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(venueData)
    });

    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "Error saving venue");

    resetForm();
    fetchVenues();
  } catch (err) {
    console.error("Save error:", err);
  }
}

function editVenue(venue) {
  document.getElementById("venueId").value = venue.Venue_ID;
  document.getElementById("venueName").value = venue.Venue_Name;
  document.getElementById("address").value = venue.Address;
  document.getElementById("capacity").value = venue.Capacity;
  document.getElementById("availabilityStatus").value = venue.Availability_Status ? "1" : "0";
}

async function deleteVenue(id) {
  if (!confirm("Are you sure you want to delete this venue?")) return;

  try {
    const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    const result = await res.json();
    if (!res.ok) throw new Error(result.error || "Delete failed");

    fetchVenues();
  } catch (err) {
    console.error("Delete error:", err);
  }
}

function resetForm() {
  document.getElementById("venueForm").reset();
  document.getElementById("venueId").value = "";
  document.getElementById("availabilityStatus").value = "1";
}
