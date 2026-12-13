const express=require("express");
const path =require("path");
const mysql=require("mysql2");

const app=express();
const port=3000;

//writte middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "../frontend")));

//database connecting rule
const db=mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "", // write your MySQL password here
    database: "ebro_hotel",
    dateStrings: tru
});
db.connect(err=>{
    if (err) {
        console.log("Database connection failed:", err.message);
        return;
    }
    console.log("Database connected");
});

 const clean = (body = {}, names) => names.map(n => String(body[n] ?? "").trim());
const notFound = res => res.status(404).json({ message: "Reservation not found." });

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

   const asyncHandler = fn => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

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


app.listen(port,()=>{
     console.log(`Server running at http://localhost:${PORT}`)
})
