const express = require("express");
const path = require("path");
const mysql = require("mysql2");

const app = express();
const PORT = 3000;

const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

// Database connection
const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "", // write your MySQL password here
    database: "ebro_hotel",
    dateStrings: true
});

db.connect(err => {
    if (err) {
        console.log("Database connection failed:", err.message);
        return;
    }
    console.log("Database connected");
});

const clean = (body = {}, names) => names.map(n => String(body[n] ?? "").trim());
const notFound = (res, message = "Reservation not found.") =>
    res.status(404).json({ message });

// JOIN the three tables so the frontend gets names instead of ids
const BOOKINGS = `
    SELECT b.id, c.fullname, c.email, c.phone, r.name AS room,
           b.checkin, b.checkout, b.guests, b.request
    FROM bookings b
    JOIN customers c ON c.id = b.customer_id
    JOIN rooms r ON r.id = b.room_id`;

// Check the form, then find the room id and customer id
async function readBooking(body = {}) {
    const values = clean(body, ["fullname", "email", "phone", "room", "checkin", "checkout", "guests"]);
    const [fullname, email, phone, room, checkin, checkout, guests] = values;

    if (values.some(v => !v)) return { error: "Please fill in all required fields." };
    if (checkout <= checkin) return { error: "Check-out date must be after check-in date." };

    const [rooms] = await db.promise().execute("SELECT id FROM rooms WHERE name = ?", [room]);
    if (!rooms.length) return { error: "Unknown room type." };

    // One customer per email: add a new one or update the old one
    const [customer] = await db.promise().execute(
        `INSERT INTO customers (fullname, email, phone) VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id), fullname = ?, phone = ?`,
        [fullname, email, phone, fullname, phone]
    );

    const request = String(body.request ?? "").trim();
    return { values: [customer.insertId, rooms[0].id, checkin, checkout, guests, request] };
}

app.post("/api/bookings", asyncHandler(async (req, res) => {
    const { values, error } = await readBooking(req.body);
    if (error) return res.status(400).json({ message: error });

    const [result] = await db.promise().execute(
        `INSERT INTO bookings (customer_id, room_id, checkin, checkout, guests, request)
         VALUES (?, ?, ?, ?, ?, ?)`,
        values
    );
    res.status(201).json({ message: "Reservation saved.", id: result.insertId });
}));

app.get("/api/bookings", asyncHandler(async (req, res) => {
    const [rows] = await db.promise().query(`${BOOKINGS} ORDER BY b.id DESC`);
    res.json(rows);
}));

app.get("/api/bookings/:id", asyncHandler(async (req, res) => {
    const [rows] = await db.promise().execute(`${BOOKINGS} WHERE b.id = ?`, [req.params.id]);
    if (!rows.length) return notFound(res);
    res.json(rows[0]);
}));

app.put("/api/bookings/:id", asyncHandler(async (req, res) => {
    const [found] = await db.promise().execute("SELECT id FROM bookings WHERE id = ?", [req.params.id]);
    if (!found.length) return notFound(res);

    const { values, error } = await readBooking(req.body);
    if (error) return res.status(400).json({ message: error });

    await db.promise().execute(
        `UPDATE bookings SET customer_id = ?, room_id = ?, checkin = ?, checkout = ?,
         guests = ?, request = ? WHERE id = ?`,
        [...values, req.params.id]
    );
    res.json({ message: "Reservation updated." });
}));

app.delete("/api/bookings/:id", asyncHandler(async (req, res) => {
    const [result] = await db.promise().execute("DELETE FROM bookings WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) return notFound(res);
    res.json({ message: "Reservation deleted." });
}));

app.post("/api/messages", asyncHandler(async (req, res) => {
    const values = clean(req.body, ["name", "email", "subject", "message"]);
    if (values.some(v => !v)) return res.status(400).json({ message: "Please fill in all fields." });
    const [name, email, subject, message] = values;

    const [customer] = await db.promise().execute(
        `INSERT INTO customers (fullname, email) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`,
        [name, email]
    );
    await db.promise().execute(
        "INSERT INTO messages (customer_id, subject, message) VALUES (?, ?, ?)",
        [customer.insertId, subject, message]
    );
    res.status(201).json({ message: "Your message was sent." });
}));

app.get("/api/messages", asyncHandler(async (req, res) => {
    const [rows] = await db.promise().query(`
        SELECT m.id, c.fullname AS name, c.email, m.subject, m.message
        FROM messages m
        JOIN customers c ON c.id = m.customer_id
        ORDER BY m.id DESC`);
    res.json(rows);
}));

app.delete("/api/messages/:id", asyncHandler(async (req, res) => {
    const [result] = await db.promise().execute("DELETE FROM messages WHERE id = ?", [req.params.id]);
    if (!result.affectedRows) return notFound(res, "Message not found.");
    res.json({ message: "Message deleted." });
}));

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ message: "Server error. Check the terminal." });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});