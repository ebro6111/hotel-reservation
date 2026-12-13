CREATE DATABASE IF NOT EXISTS ebro_hotel;
USE ebro_hotel;

DROP TABLE IF EXISTS bookings, messages, rooms, customers;

CREATE TABLE customers (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    fullname VARCHAR(100) NOT NULL,
    email    VARCHAR(100) NOT NULL UNIQUE,
    phone    VARCHAR(20)
);

CREATE TABLE rooms (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    name     VARCHAR(50)  NOT NULL UNIQUE,
    price    DECIMAL(8,2) NOT NULL,
    capacity INT          NOT NULL
);

INSERT INTO rooms (name, price, capacity) VALUES
    ('Single Room', 50, 1),
    ('Double Room', 80, 2),
    ('Deluxe Room', 120, 2),
    ('Family Room', 150, 4),
    ('Executive Room', 200, 2),
    ('Presidential Suite', 300, 4);

CREATE TABLE bookings (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT         NOT NULL,
    room_id     INT         NOT NULL,
    checkin     DATE        NOT NULL,
    checkout    DATE        NOT NULL,
    guests      VARCHAR(20) NOT NULL,
    request     TEXT,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id)
);

CREATE TABLE messages (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    customer_id INT          NOT NULL,
    subject     VARCHAR(150) NOT NULL,
    message     TEXT         NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

SHOW TABLES;