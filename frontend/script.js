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

// admin.html: READ and DELETE 
const rows = $("bookingRows");

async function loadBookings() {
    try {
        const bookings = await api(API);
        rows.replaceChildren();

        if (!bookings.length) showMessage("No reservations yet.", "info");

        bookings.forEach(b => {
            const tr = rows.insertRow();
            // textContent keeps user input from running as HTML
            ["id", ...FIELDS].forEach(f => tr.insertCell().textContent = b[f] ?? "");

            const actions = tr.insertCell();
            actions.className = "text-nowrap";
            actions.innerHTML = `
                <a class="btn btn-sm btn-primary" href="booking.html?id=${Number(b.id)}">Edit</a>
                <button class="btn btn-sm btn-danger">Delete</button>`;
            actions.querySelector("button").onclick = () => deleteBooking(b.id);
        });
    } catch (err) {
        showMessage(err.message, "danger");
    }
}

async function deleteBooking(id) {
    if (!confirm("Delete this reservation?")) return;
    try {
        const result = await api(`${API}/${id}`, "DELETE");
        showMessage(result.message);
        await loadBookings();
    } catch (err) {
        showMessage(err.message, "danger");
    }
}

if (rows) loadBookings();

// index.html: send a contact message 
const contactForm = $("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", async event => {
        event.preventDefault();
        const data = {
            name: $("contactName").value,
            email: $("contactEmail").value,
            subject: $("contactSubject").value,
            message: $("contactMessage").value
        };

        try {
            const result = await api("/api/messages", "POST", data);
            showMessage(result.message, "success", "contactAlert");
            contactForm.reset();
        } catch (err) {
            showMessage(err.message, "danger", "contactAlert");
        }
    });
}

// admin.html: show and delete messages
const messageRows = $("messageRows");

async function loadMessages() {
    try {
        const messages = await api("/api/messages");
        messageRows.replaceChildren();

        messages.forEach(m => {
            const tr = messageRows.insertRow();
            ["id", "name", "email", "subject", "message"].forEach(f => tr.insertCell().textContent = m[f]);

            const button = document.createElement("button");
            button.className = "btn btn-sm btn-danger";
            button.textContent = "Delete";
            button.onclick = async () => {
                if (!confirm("Delete this message?")) return;
                try {
                    await api(`/api/messages/${m.id}`, "DELETE");
                    await loadMessages();
                } catch (err) {
                    showMessage(err.message, "danger");
                }
            };
            tr.insertCell().append(button);
        });
    } catch (err) {
        showMessage(err.message, "danger");
    }
}

if (messageRows) loadMessages();