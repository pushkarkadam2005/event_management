const API_URL = "http://localhost:5000/events";
let lastDeletedEventId = null;
let undoTimeout = null;

// Format dates properly
function formatDateForDisplay(dateString) {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-CA");
}

// Fetch Events (with filters!)
async function fetchEvents() {
    const searchValue = document.getElementById("searchInput").value.trim();
    const sortValue = document.getElementById("sortSelect").value;
    const upcomingOnly = document.getElementById("upcomingToggle").checked;

    const params = new URLSearchParams();

    if (searchValue) params.append("search", searchValue);
    if (sortValue) params.append("sort", sortValue);
    if (upcomingOnly) params.append("upcoming", "true");

    const url = `${API_URL}?${params.toString()}`;
    const response = await fetch(url);
    const events = await response.json();

    const tableBody = document.getElementById("event-list");
    tableBody.innerHTML = "";

    events.forEach(event => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${event.Event_ID}</td>
            <td>${event.Event_Name}</td>
            <td>${formatDateForDisplay(event.Event_Date)}</td>
            <td>${formatDateForDisplay(event.End_Date)}</td>
            <td>${event.Venue_Name || "-"}</td>
            <td>${event.Organizer_Name || "-"}</td>
            <td>${event.Budget || "-"}</td>
            <td>
                <button class="update" onclick="editEvent(${event.Event_ID}, '${event.Event_Name}', '${event.Event_Date}', '${event.End_Date}', '${event.Venue_ID}', '${event.Organizer_ID}', '${event.Budget}')">Update</button>
                <button class="delete" onclick="deleteEvent(${event.Event_ID})">Delete</button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Add / Update Event
document.getElementById("event-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const eventId = document.getElementById("Event_ID").value;
    const eventData = {
        Event_Name: document.getElementById("Event_Name").value,
        Event_Date: document.getElementById("Event_Date").value,
        End_Date: document.getElementById("End_Date").value,
        Venue_ID: document.getElementById("Venue_ID").value || null,
        Organizer_ID: document.getElementById("Organizer_ID").value || null,
        Budget: document.getElementById("Budget").value || null
    };

    if (!eventData.End_Date) {
        showNotification("End Date is required!", "error");
        return;
    }

    try {
        let response;
        if (eventId) {
            response = await fetch(`${API_URL}/${eventId}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(eventData)
            });
        } else {
            response = await fetch(API_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(eventData)
            });
        }

        const result = await response.json();
        if (!response.ok) {
            showNotification(result.error || "Something went wrong.", "error");
            return;
        }

        showNotification(result.message || "Event saved successfully!", "success");
        resetForm();
        fetchEvents();
    } catch (error) {
        console.error("Unexpected error:", error);
        showNotification("Unexpected error occurred.", "error");
    }
});

// Show notifications
function showNotification(message, type = "success") {
    const notification = document.getElementById("notification");
    notification.textContent = message;
    notification.className = type === "error" ? "error" : "success";
    notification.style.display = "block";
    setTimeout(() => {
        notification.style.display = "none";
    }, 4000);
}

// Delete Event
async function deleteEvent(id) {
    const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    const result = await response.json();

    if (response.ok) {
        lastDeletedEventId = id;
        document.getElementById("undo-notification").style.display = "block";

        undoTimeout = setTimeout(() => {
            document.getElementById("undo-notification").style.display = "none";
            lastDeletedEventId = null;
        }, 5000);

        fetchEvents();
    } else {
        showNotification(result.error || "Delete failed", "error");
    }
}

// Undo Delete
async function undoDelete() {
    if (!lastDeletedEventId) return;

    const response = await fetch(`${API_URL}/undo/${lastDeletedEventId}`, {
        method: "POST"
    });

    const result = await response.json();
    if (response.ok) {
        showNotification(result.message || "Undo successful", "success");
        fetchEvents();
    } else {
        showNotification(result.error || "Undo failed", "error");
    }

    document.getElementById("undo-notification").style.display = "none";
    lastDeletedEventId = null;
    clearTimeout(undoTimeout);
}

// Pre-fill form for edit
function editEvent(id, name, startDate, endDate, venueId, organizerId, budget) {
    document.getElementById("Event_ID").value = id;
    document.getElementById("Event_Name").value = name;
    document.getElementById("Event_Date").value = startDate.split("T")[0];
    document.getElementById("End_Date").value = endDate.split("T")[0];
    document.getElementById("Venue_ID").value = venueId !== "null" ? venueId : "";
    document.getElementById("Organizer_ID").value = organizerId !== "null" ? organizerId : "";
    document.getElementById("Budget").value = budget !== "null" ? budget : "";

    document.getElementById("submit-btn").textContent = "Update Event";
    document.getElementById("cancel-btn").style.display = "inline-block";
}

// Reset form to default state
function resetForm() {
    document.getElementById("event-form").reset();
    document.getElementById("Event_ID").value = "";
    document.getElementById("submit-btn").textContent = "Add Event";
    document.getElementById("cancel-btn").style.display = "none";
}

// Initial fetch
fetchEvents();
