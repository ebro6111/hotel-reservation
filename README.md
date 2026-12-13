# 🏨 Ebro Hotel — Reservation & Contact Management System

A full-stack hotel room reservation and customer inquiry management web application built with **Node.js**, **Express**, **MySQL**, and vanilla **JavaScript** (with Bootstrap UI).

---

## ✨ Features

* **Room Reservations (CRUD):**
  * Create new bookings with automatic customer deduplication (`ON DUPLICATE KEY UPDATE` by email).
  * View all bookings with joined customer and room details.
  * Edit existing reservations via URL query parameters (`booking.html?id=<id>`).
  * Delete reservations from the admin dashboard.
* **Contact & Inquiry Management:**
  * Guests can submit inquiries from the landing page (`index.html`).
  * Admins can view and delete customer messages in `admin.html`.
* **Validation & Safety:**
  * Server-side field validation and date ordering checks (`checkout > checkin`).
  * Parameterized SQL queries and XSS-safe DOM rendering (`textContent`).

---

## 🛠️ Tech Stack

* **Backend:** Node.js, Express.js, `mysql2`
* **Database:** MySQL or MariaDB (`ebro_hotel`)
* **Frontend:** HTML5, CSS3, Bootstrap 5, Vanilla JavaScript (`Fetch API`)

---

## 📁 Project Structure

```text
hotelBooking/
├── backend/
│   ├── server.js              # Express server, API routes, MySQL connection
│   ├── booking.sql            # Database schema and room seed data
│   └── package.json           # Backend dependencies
├── frontend/
│   ├── bootstrap-5.3.8-dist/  # Local Bootstrap files
│   ├── img/                   # Hotel and room images
│   ├── index.html             # Landing page and contact form
│   ├── booking.html           # Create and edit reservation form
│   ├── admin.html             # Admin dashboard (bookings and messages)
│   ├── script.js              # API calls and DOM manipulation
│   └── style.css              # Custom styles
├── .gitignore
└── README.md
```

---

## 🗄️ Database Relationships

```text
customers  1 ──── N  bookings  N ──── 1  rooms
customers  1 ──── N  messages
```

---

## 🚀 Getting Started

 Open http://localhost:3000 (the admin page is at `/admin.html`).



## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings` | Create a reservation |
| GET | `/api/bookings` | List all reservations |
| GET | `/api/bookings/:id` | Get one reservation |
| PUT | `/api/bookings/:id` | Update a reservation |
| DELETE | `/api/bookings/:id` | Delete a reservation |
| POST | `/api/messages` | Send a message |
| GET | `/api/messages` | List all messages |
| DELETE | `/api/messages/:id` | Delete a message |

