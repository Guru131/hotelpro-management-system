-- ============================================================
-- Hotel / Hostel / PG Management System - Database Schema
-- MySQL 8+
-- ============================================================

CREATE DATABASE IF NOT EXISTS hotel_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hotel_management;

-- ============================================================
-- Roles
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(50) NOT NULL UNIQUE COMMENT 'ADMIN, MANAGER, RECEPTIONIST, TENANT',
    description VARCHAR(255),
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    phone           VARCHAR(20),
    password        VARCHAR(255) NOT NULL,
    profile_photo   VARCHAR(500),
    address         TEXT,
    id_proof_type   VARCHAR(50)  COMMENT 'AADHAAR, PAN, DRIVING_LICENSE, PASSPORT',
    id_proof_number VARCHAR(100),
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Users ↔ Roles (ManyToMany)
CREATE TABLE IF NOT EXISTS user_roles (
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id)  ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id)  ON DELETE CASCADE
);

-- ============================================================
-- Refresh Tokens
-- ============================================================
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    token       VARCHAR(500) NOT NULL UNIQUE,
    user_id     BIGINT NOT NULL,
    expiry_date DATETIME NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================
-- Password Reset Tokens
-- ============================================================
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    token       VARCHAR(500) NOT NULL UNIQUE,
    user_id     BIGINT NOT NULL,
    expiry_date DATETIME NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================
-- Properties (Hostel / PG / Hotel)
-- ============================================================
CREATE TABLE IF NOT EXISTS properties (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(200) NOT NULL,
    type            VARCHAR(50)  NOT NULL COMMENT 'HOSTEL, PG, HOTEL, APARTMENT',
    address         TEXT         NOT NULL,
    city            VARCHAR(100) NOT NULL,
    state           VARCHAR(100),
    pincode         VARCHAR(10),
    contact_phone   VARCHAR(20),
    contact_email   VARCHAR(150),
    total_floors    INT DEFAULT 1,
    description     TEXT,
    amenities       TEXT         COMMENT 'JSON array of amenities',
    photo_url       VARCHAR(500),
    owner_id        BIGINT       NOT NULL  COMMENT 'User with ADMIN/MANAGER role',
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id)
);

-- ============================================================
-- Floors
-- ============================================================
CREATE TABLE IF NOT EXISTS floors (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id BIGINT       NOT NULL,
    floor_number INT         NOT NULL,
    floor_name  VARCHAR(100),
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- ============================================================
-- Rooms
-- ============================================================
CREATE TABLE IF NOT EXISTS rooms (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id     BIGINT       NOT NULL,
    floor_id        BIGINT,
    room_number     VARCHAR(20)  NOT NULL,
    room_type       VARCHAR(50)  NOT NULL COMMENT 'SINGLE, DOUBLE, TRIPLE, DORMITORY',
    ac_type         VARCHAR(20)  NOT NULL COMMENT 'AC, NON_AC',
    capacity        INT          NOT NULL DEFAULT 1,
    monthly_rent    DECIMAL(10,2) NOT NULL,
    security_deposit DECIMAL(10,2) DEFAULT 0,
    status          VARCHAR(30)  NOT NULL DEFAULT 'VACANT' COMMENT 'VACANT, OCCUPIED, RESERVED, MAINTENANCE',
    amenities       TEXT         COMMENT 'JSON of room amenities',
    description     TEXT,
    photo_url       VARCHAR(500),
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    FOREIGN KEY (floor_id)    REFERENCES floors(id)     ON DELETE SET NULL
);

-- ============================================================
-- Beds (for dormitory/sharing rooms)
-- ============================================================
CREATE TABLE IF NOT EXISTS beds (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    room_id     BIGINT      NOT NULL,
    bed_number  VARCHAR(20) NOT NULL,
    status      VARCHAR(30) NOT NULL DEFAULT 'VACANT' COMMENT 'VACANT, OCCUPIED, RESERVED',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE
);

-- ============================================================
-- Bookings
-- ============================================================
CREATE TABLE IF NOT EXISTS bookings (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_number      VARCHAR(50)  NOT NULL UNIQUE,
    tenant_id           BIGINT       NOT NULL,
    room_id             BIGINT       NOT NULL,
    bed_id              BIGINT,
    property_id         BIGINT       NOT NULL,
    check_in_date       DATE         NOT NULL,
    check_out_date      DATE,
    actual_check_in     DATETIME,
    actual_check_out    DATETIME,
    monthly_rent        DECIMAL(10,2) NOT NULL,
    security_deposit    DECIMAL(10,2) DEFAULT 0,
    advance_amount      DECIMAL(10,2) DEFAULT 0,
    status              VARCHAR(30)  NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING, APPROVED, REJECTED, RESERVED, OCCUPIED, CHECKED_OUT, CANCELLED',
    purpose             VARCHAR(255) COMMENT 'Purpose of stay',
    special_requests    TEXT,
    approved_by         BIGINT,
    approved_at         DATETIME,
    remarks             TEXT,
    created_by          BIGINT,
    created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id)   REFERENCES users(id),
    FOREIGN KEY (room_id)     REFERENCES rooms(id),
    FOREIGN KEY (bed_id)      REFERENCES beds(id),
    FOREIGN KEY (property_id) REFERENCES properties(id),
    FOREIGN KEY (created_by)  REFERENCES users(id),
    FOREIGN KEY (approved_by) REFERENCES users(id)
);

-- ============================================================
-- Payments (Rent + Other)
-- ============================================================
CREATE TABLE IF NOT EXISTS payments (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    payment_number      VARCHAR(50)  NOT NULL UNIQUE,
    booking_id          BIGINT       NOT NULL,
    tenant_id           BIGINT       NOT NULL,
    property_id         BIGINT       NOT NULL,
    amount              DECIMAL(10,2) NOT NULL,
    payment_type        VARCHAR(50)  NOT NULL COMMENT 'RENT, SECURITY_DEPOSIT, ADVANCE, MAINTENANCE, OTHER',
    payment_method      VARCHAR(50)  COMMENT 'UPI, CASH, BANK_TRANSFER, CARD, CHEQUE',
    payment_status      VARCHAR(30)  NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING, PAID, OVERDUE, PARTIALLY_PAID, REFUNDED',
    due_date            DATE,
    paid_date           DATETIME,
    billing_month       VARCHAR(7)   COMMENT 'YYYY-MM format',
    transaction_id      VARCHAR(200) COMMENT 'UPI / Bank transaction ref',
    upi_qr_code         TEXT         COMMENT 'Base64 QR code for UPI',
    notes               TEXT,
    late_fee            DECIMAL(10,2) DEFAULT 0,
    discount            DECIMAL(10,2) DEFAULT 0,
    created_at          DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id)  REFERENCES bookings(id),
    FOREIGN KEY (tenant_id)   REFERENCES users(id),
    FOREIGN KEY (property_id) REFERENCES properties(id)
);

-- ============================================================
-- Expenses
-- ============================================================
CREATE TABLE IF NOT EXISTS expenses (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    property_id     BIGINT       NOT NULL,
    category        VARCHAR(100) NOT NULL COMMENT 'MAINTENANCE, ELECTRICITY, WATER, SALARY, SUPPLIES, OTHER',
    description     TEXT,
    amount          DECIMAL(10,2) NOT NULL,
    expense_date    DATE         NOT NULL,
    vendor_name     VARCHAR(200),
    invoice_number  VARCHAR(100),
    attachment_url  VARCHAR(500),
    recorded_by     BIGINT,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (property_id) REFERENCES properties(id),
    FOREIGN KEY (recorded_by) REFERENCES users(id)
);

-- ============================================================
-- Notifications
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT      NOT NULL,
    property_id     BIGINT,
    booking_id      BIGINT,
    payment_id      BIGINT,
    title           VARCHAR(255) NOT NULL,
    message         TEXT        NOT NULL,
    type            VARCHAR(50) NOT NULL COMMENT 'RENT_REMINDER, BOOKING_CONFIRMATION, PAYMENT_RECEIPT, WELCOME, CUSTOM',
    channel         VARCHAR(50) NOT NULL COMMENT 'EMAIL, WHATSAPP, SMS, IN_APP',
    status          VARCHAR(30) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING, SENT, FAILED, READ',
    sent_at         DATETIME,
    read_at         DATETIME,
    error_message   TEXT,
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)     REFERENCES users(id),
    FOREIGN KEY (property_id) REFERENCES properties(id),
    FOREIGN KEY (booking_id)  REFERENCES bookings(id),
    FOREIGN KEY (payment_id)  REFERENCES payments(id)
);

-- ============================================================
-- Audit Logs
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT,
    username        VARCHAR(150),
    action          VARCHAR(100) NOT NULL COMMENT 'CREATE, UPDATE, DELETE, LOGIN, LOGOUT',
    entity_type     VARCHAR(100) NOT NULL COMMENT 'User, Room, Booking, Payment...',
    entity_id       BIGINT,
    old_value       LONGTEXT     COMMENT 'JSON of old state',
    new_value       LONGTEXT     COMMENT 'JSON of new state',
    ip_address      VARCHAR(45),
    user_agent      VARCHAR(500),
    status          VARCHAR(20) DEFAULT 'SUCCESS',
    created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================================
-- Indexes for performance
-- ============================================================
CREATE INDEX idx_bookings_tenant    ON bookings(tenant_id);
CREATE INDEX idx_bookings_room      ON bookings(room_id);
CREATE INDEX idx_bookings_status    ON bookings(status);
CREATE INDEX idx_payments_tenant    ON payments(tenant_id);
CREATE INDEX idx_payments_status    ON payments(payment_status);
CREATE INDEX idx_payments_due_date  ON payments(due_date);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_audit_entity       ON audit_logs(entity_type, entity_id);
