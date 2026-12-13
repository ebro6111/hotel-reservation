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
// booking.html: CREATE and UPDATE 
const form = $("bookingForm");

if (form) {
    const id = new URLSearchParams(location.search).get("id"); // booking.html?id=3 means edit

    if (!id) {
        const today = new Date().toLocaleDateString("en-CA");
        $("checkin").min = $("checkout").min = today;
    } else {
        $("formTitle").textContent = "Edit Reservation";
        $("submitBtn").textContent = "Save Changes";
        api(`${API}/${id}`)
            .then(booking => FIELDS.forEach(f => $(f).value = booking[f] ?? ""))
            .catch(err => showMessage(err.message, "danger"));
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();
        const booking = Object.fromEntries(FIELDS.map(f => [f, $(f).value]));

        try {
            const result = await api(id ? `${API}/${id}` : API, id ? "PUT" : "POST", booking);
            showMessage(result.message);
            if (id) location.href = "admin.html";
            else form.reset();
        } catch (err) {
            showMessage(err.message, "danger");
        }
    });
}