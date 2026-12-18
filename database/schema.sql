CREATE TABLE IF NOT EXISTS app_users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(190) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    email_verified BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pending_registrations (
    email VARCHAR(190) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    last_sent_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    attempts INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS households (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS household_memberships (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    household_id BIGINT NOT NULL,
    role ENUM('OWNER','MEMBER') NOT NULL,
    joined_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_household(user_id, household_id),
    FOREIGN KEY(user_id) REFERENCES app_users(id),
    FOREIGN KEY(household_id) REFERENCES households(id)
);

CREATE TABLE IF NOT EXISTS members (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    household_id BIGINT NOT NULL,
    app_user_id BIGINT NULL,
    UNIQUE KEY uq_household_email(household_id, email),
    FOREIGN KEY(household_id) REFERENCES households(id),
    FOREIGN KEY(app_user_id) REFERENCES app_users(id)
);

CREATE TABLE IF NOT EXISTS expenses (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    description VARCHAR(160) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    category VARCHAR(50) NOT NULL DEFAULT 'Other',
    expense_date DATE NOT NULL,
    split_type ENUM('EQUAL','UNEQUAL','PERCENTAGE') NOT NULL DEFAULT 'EQUAL',
    household_id BIGINT NOT NULL,
    paid_by_member_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(household_id) REFERENCES households(id),
    FOREIGN KEY(paid_by_member_id) REFERENCES members(id)
);

CREATE TABLE IF NOT EXISTS expense_shares (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    expense_id BIGINT NOT NULL,
    member_id BIGINT NOT NULL,
    amount_owed DECIMAL(12,2) NOT NULL,
    UNIQUE KEY uq_expense_member(expense_id, member_id),
    FOREIGN KEY(expense_id) REFERENCES expenses(id) ON DELETE CASCADE,
    FOREIGN KEY(member_id) REFERENCES members(id)
);

CREATE TABLE IF NOT EXISTS settlements (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    household_id BIGINT NOT NULL,
    from_member_id BIGINT NOT NULL,
    to_member_id BIGINT NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    settled_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    note VARCHAR(200),
    FOREIGN KEY(household_id) REFERENCES households(id),
    FOREIGN KEY(from_member_id) REFERENCES members(id),
    FOREIGN KEY(to_member_id) REFERENCES members(id)
);

CREATE TABLE IF NOT EXISTS household_invitations (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    household_id BIGINT NOT NULL,
    invited_by_user_id BIGINT NOT NULL,
    invitee_email VARCHAR(190) NOT NULL,
    token VARCHAR(100) NOT NULL UNIQUE,
    status ENUM('PENDING','ACCEPTED','REJECTED','EXPIRED') NOT NULL DEFAULT 'PENDING',
    expires_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_invitation_email_status(invitee_email, status),
    FOREIGN KEY(household_id) REFERENCES households(id),
    FOREIGN KEY(invited_by_user_id) REFERENCES app_users(id)
);

CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    household_id BIGINT NOT NULL,
    sender_id BIGINT NOT NULL,
    recipient_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message VARCHAR(1000) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    read_at DATETIME NULL,
    FOREIGN KEY(household_id) REFERENCES households(id),
    FOREIGN KEY(sender_id) REFERENCES app_users(id),
    FOREIGN KEY(recipient_id) REFERENCES app_users(id)
);