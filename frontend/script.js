const API = "/api/bookings";
const FIELDS = ["fullname", "email", "phone", "room", "checkin", "checkout", "guests", "request"];
const $ = id => document.getElementById(id);

// Send a request to the server
async function api(url, method = "GET", body) {
    const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body && JSON.stringify(body)
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Request failed.");
    return data;
}

function showMessage(text, type = "success", boxId = "message") {
    $(boxId).className = `alert alert-${type}`;
    $(boxId).textContent = text;
}