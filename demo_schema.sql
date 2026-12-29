-- New synthetic demo DB only. Does not drop or truncate anything.
CREATE TABLE IF NOT EXISTS donors (
    donor_id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, age INTEGER,
    blood_group VARCHAR(3) NOT NULL, city VARCHAR(100), phone VARCHAR(30),
    available BOOLEAN DEFAULT FALSE, created_at TIMESTAMP DEFAULT NOW(), state VARCHAR(100)
);
CREATE TABLE IF NOT EXISTS blood_requests (
    request_id SERIAL PRIMARY KEY, requester_name VARCHAR(100) NOT NULL,
    blood_group VARCHAR(3) NOT NULL, units INTEGER NOT NULL, hospital_name VARCHAR(100),
    city VARCHAR(100), urgency VARCHAR(20) DEFAULT 'Normal', status VARCHAR(20) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT NOW(), state VARCHAR(100)
);
CREATE TABLE IF NOT EXISTS donor_health_screening (
    screening_id SERIAL PRIMARY KEY, donor_id INTEGER REFERENCES donors(donor_id),
    diabetes BOOLEAN, hypertension BOOLEAN, heart_condition BOOLEAN,
    current_medication BOOLEAN, recent_illness BOOLEAN, recent_surgery BOOLEAN,
    consent_to_share BOOLEAN NOT NULL DEFAULT FALSE, screening_date TIMESTAMP DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS notifications (
    notification_id SERIAL PRIMARY KEY, donor_id INTEGER REFERENCES donors(donor_id),
    request_id INTEGER REFERENCES blood_requests(request_id), message TEXT,
    is_read BOOLEAN DEFAULT FALSE, created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS demo_donors_location ON donors (state, city, blood_group);
CREATE INDEX IF NOT EXISTS demo_requests_created ON blood_requests (created_at);
