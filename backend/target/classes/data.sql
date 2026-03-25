-- ============================================================
-- Seed / Sample Data for Hotel Management System
-- ============================================================
USE hotel_management;

-- Roles
INSERT IGNORE INTO roles (name, description) VALUES
('ADMIN',        'System Administrator - full access'),
('MANAGER',      'Property Manager - manage property and staff'),
('RECEPTIONIST', 'Front desk operations - bookings and check-in'),
('TENANT',       'Tenant/Resident - view own bookings and payments');

-- Admin user (password = Admin@123  BCrypt encoded)
INSERT IGNORE INTO users (name, email, phone, password, address, is_active) VALUES
('Super Admin',  'admin@hotel.com',      '9000000001', '$2a$12$mGRDXxLdXn9Bh2.Pd9UtueYHqTiqPmU1MVu1fU3gXCkIRSbbBxeVe', 'Hotel HQ, Mumbai', TRUE),
('John Manager', 'manager@hotel.com',    '9000000002', '$2a$12$mGRDXxLdXn9Bh2.Pd9UtueYHqTiqPmU1MVu1fU3gXCkIRSbbBxeVe', 'Hotel HQ, Delhi',  TRUE),
('Alice Recept', 'receptionist@hotel.com', '9000000003', '$2a$12$mGRDXxLdXn9Bh2.Pd9UtueYHqTiqPmU1MVu1fU3gXCkIRSbbBxeVe', 'Hotel HQ, Pune', TRUE),
('Rahul Tenant', 'tenant@hotel.com',     '9000000004', '$2a$12$mGRDXxLdXn9Bh2.Pd9UtueYHqTiqPmU1MVu1fU3gXCkIRSbbBxeVe', 'MG Road, Bangalore', TRUE),
('Priya Shah',   'priya@tenant.com',     '9000000005', '$2a$12$mGRDXxLdXn9Bh2.Pd9UtueYHqTiqPmU1MVu1fU3gXCkIRSbbBxeVe', 'Koramangala, Bangalore', TRUE);

-- Role assignments
INSERT IGNORE INTO user_roles (user_id, role_id) VALUES
(1, (SELECT id FROM roles WHERE name='ADMIN')),
(1, (SELECT id FROM roles WHERE name='MANAGER')),
(2, (SELECT id FROM roles WHERE name='MANAGER')),
(3, (SELECT id FROM roles WHERE name='RECEPTIONIST')),
(4, (SELECT id FROM roles WHERE name='TENANT')),
(5, (SELECT id FROM roles WHERE name='TENANT'));

-- Sample Property
INSERT IGNORE INTO properties (name, type, address, city, state, pincode, contact_phone, contact_email, total_floors, description, owner_id, is_active)
VALUES ('Sunrise Hostel', 'HOSTEL', '12, MG Road, Koramangala', 'Bangalore', 'Karnataka', '560034',
        '9811223344', 'sunrise@hostel.com', 3, 'Modern hostel with Wi-Fi and meals', 1, TRUE);

-- Floors
INSERT IGNORE INTO floors (property_id, floor_number, floor_name) VALUES
(1, 1, 'Ground Floor'),
(1, 2, 'First Floor'),
(1, 3, 'Second Floor');

-- Rooms
INSERT IGNORE INTO rooms (property_id, floor_id, room_number, room_type, ac_type, capacity, monthly_rent, security_deposit, status, amenities, is_active) VALUES
(1, 1, '101', 'SINGLE', 'NON_AC', 1, 6000.00, 6000.00, 'VACANT', '["Wi-Fi","Cupboard","Fan"]', TRUE),
(1, 1, '102', 'DOUBLE', 'AC',     2, 9000.00, 9000.00, 'VACANT', '["Wi-Fi","AC","Cupboard","TV"]', TRUE),
(1, 2, '201', 'SINGLE', 'AC',     1, 8000.00, 8000.00, 'VACANT', '["Wi-Fi","AC","Cupboard"]', TRUE),
(1, 2, '202', 'DORMITORY', 'NON_AC', 4, 4000.00, 4000.00, 'VACANT', '["Wi-Fi","Fan","Locker"]', TRUE),
(1, 3, '301', 'TRIPLE', 'AC',     3, 10000.00, 10000.00, 'VACANT', '["Wi-Fi","AC","Balcony"]', TRUE);

-- Beds for Dormitory room
INSERT IGNORE INTO beds (room_id, bed_number, status) VALUES
(4, 'A', 'VACANT'), (4, 'B', 'VACANT'), (4, 'C', 'VACANT'), (4, 'D', 'VACANT');
