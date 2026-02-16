-- =====================================================
-- USERS TABLE with auto-generated full_name
-- =====================================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    full_name VARCHAR(201) GENERATED ALWAYS AS (CONCAT(first_name, ' ', last_name)) STORED,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(10) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT DEFAULT NULL,
    updated_by INT DEFAULT NULL,
    
    CONSTRAINT chk_phone_length CHECK (CHAR_LENGTH(phone) = 10),
    CONSTRAINT chk_email_format CHECK (email REGEXP '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$')
);

-- =====================================================
-- USERS CONTACT TABLE
-- =====================================================
CREATE TABLE users_contact (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    contact_number VARCHAR(15) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    note TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT DEFAULT NULL,
    updated_by INT DEFAULT NULL,
    
    CONSTRAINT fk_contact_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_user_contact_number UNIQUE (user_id, contact_number)
);

-- =====================================================
-- CONTACT ADDRESS TABLE
-- =====================================================
CREATE TABLE contact_address (
    id INT AUTO_INCREMENT PRIMARY KEY,
    contact_id INT NOT NULL,
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pincode VARCHAR(10) NOT NULL,
    country VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT DEFAULT NULL,
    updated_by INT DEFAULT NULL,
    
    CONSTRAINT fk_address_contact FOREIGN KEY (contact_id) REFERENCES users_contact(id) ON DELETE CASCADE
);

-- =====================================================
-- USERS TASK TABLE
-- =====================================================
CREATE TABLE users_task (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    contact_id INT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT DEFAULT NULL,
    updated_by INT DEFAULT NULL,
    
    CONSTRAINT fk_task_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_task_contact FOREIGN KEY (contact_id) REFERENCES users_contact(id) ON DELETE SET NULL
);

-- =====================================================
-- EMAIL LOGS TABLE
-- =====================================================
CREATE TABLE email_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    to_email VARCHAR(255) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    body TEXT NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Trigger to ensure contact belongs to user for tasks
DELIMITER $$
CREATE TRIGGER before_task_insert 
BEFORE INSERT ON users_task
FOR EACH ROW
BEGIN
    DECLARE contact_user_id INT;
    IF NEW.contact_id IS NOT NULL THEN
        SELECT user_id INTO contact_user_id FROM users_contact WHERE id = NEW.contact_id;
        IF contact_user_id != NEW.user_id THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Contact must belong to user';
        END IF;
    END IF;
END$$
DELIMITER ;