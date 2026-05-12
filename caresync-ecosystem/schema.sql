-- ============================================================================
-- DATABASE: caresync_db (PostgreSQL)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- TABLES WITH SOFT DELETE (deleted_at)
-- ============================================================================

-- 1. users
CREATE TABLE users (
   id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   care_id         VARCHAR(20) UNIQUE NOT NULL,
   full_name       VARCHAR(100) NOT NULL,
   email           VARCHAR(150) UNIQUE NOT NULL,
   password_hash   VARCHAR(255) NOT NULL,
   role            VARCHAR(20) NOT NULL CHECK (role IN ('PATIENT','DOCTOR','ADMIN')),
   gender          VARCHAR(20) CHECK (gender IN ('MALE','FEMALE','OTHER')),
   date_of_birth   DATE,
   phone           VARCHAR(20),
   profile_seed    VARCHAR(100),
   is_active       BOOLEAN DEFAULT true,
   created_at      TIMESTAMP DEFAULT NOW(),
   updated_at      TIMESTAMP DEFAULT NOW(),
   deleted_at      TIMESTAMP
);

-- 2. doctors
CREATE TABLE doctors (
   id              UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
   license_id      VARCHAR(50) UNIQUE NOT NULL,
   specialization  VARCHAR(100),
   department      VARCHAR(100),
   years_exp       INTEGER,
   deleted_at      TIMESTAMP
);

-- 3. patients
CREATE TABLE patients (
   id              UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
   blood_group     VARCHAR(5),
   emergency_contact_name    VARCHAR(100),
   emergency_contact_phone   VARCHAR(20),
   assigned_doctor_id        UUID REFERENCES doctors(id) ON DELETE SET NULL,
   deleted_at      TIMESTAMP
);

-- 4. patient_vitals
CREATE TABLE patient_vitals (
   id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   patient_id      UUID REFERENCES patients(id) ON DELETE CASCADE,
   recorded_by     UUID REFERENCES users(id) ON DELETE SET NULL,
   recorded_at     TIMESTAMP DEFAULT NOW(),
   age             INTEGER CHECK (age BETWEEN 1 AND 120),
   sex             SMALLINT CHECK (sex IN (0,1)),
   cp              SMALLINT CHECK (cp BETWEEN 0 AND 3),
   trestbps        INTEGER CHECK (trestbps BETWEEN 60 AND 250),
   chol            INTEGER CHECK (chol BETWEEN 100 AND 600),
   fbs             SMALLINT CHECK (fbs IN (0,1)),
   restecg         SMALLINT CHECK (restecg BETWEEN 0 AND 2),
   thalach         INTEGER CHECK (thalach BETWEEN 50 AND 250),
   exang           SMALLINT CHECK (exang IN (0,1)),
   oldpeak         DECIMAL(4,2) CHECK (oldpeak BETWEEN 0 AND 10),
   slope           SMALLINT CHECK (slope BETWEEN 0 AND 2),
   ca              SMALLINT CHECK (ca BETWEEN 0 AND 3),
   thal            SMALLINT CHECK (thal BETWEEN 1 AND 3),
   glucose         INTEGER,
   height          DECIMAL(5,2),
   weight          DECIMAL(5,2),
   notes           TEXT,
   risk_level      VARCHAR(10),
   prediction_confidence DECIMAL(5,4),
   deleted_at      TIMESTAMP
);

-- 5. risk_assessments
CREATE TABLE risk_assessments (
   id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   patient_id        UUID REFERENCES patients(id) ON DELETE CASCADE,
   vitals_id         UUID REFERENCES patient_vitals(id) ON DELETE SET NULL,
   risk_probability  DECIMAL(5,4) NOT NULL,
   risk_level        VARCHAR(10) NOT NULL,
   prediction        SMALLINT,
   explanation       JSONB,
   model_version     VARCHAR(20) DEFAULT 'RF-v1.0',
   assessed_at       TIMESTAMP DEFAULT NOW(),
   deleted_at        TIMESTAMP
);

-- 6. audit_logs (No soft delete, immutable)
CREATE TABLE audit_logs (
   id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   actor_id             UUID REFERENCES users(id) ON DELETE SET NULL,
   action               VARCHAR(50),
   target_patient_id    UUID REFERENCES patients(id) ON DELETE CASCADE,
   previous_risk_level  VARCHAR(10),
   new_risk_level       VARCHAR(10),
   metadata             JSONB,
   created_at           TIMESTAMP DEFAULT NOW()
);

-- 7. medications
CREATE TABLE medications (
   id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   name            VARCHAR(100) NOT NULL,
   dosage          VARCHAR(50),
   type            VARCHAR(50),
   side_effects    TEXT,
   created_by      UUID REFERENCES users(id) ON DELETE SET NULL,
   deleted_at      TIMESTAMP
);

-- 8. prescriptions
CREATE TABLE prescriptions (
   id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   patient_id      UUID REFERENCES patients(id) ON DELETE CASCADE,
   doctor_id       UUID REFERENCES doctors(id) ON DELETE CASCADE,
   medication_id   UUID REFERENCES medications(id) ON DELETE CASCADE,
   time_slot       VARCHAR(20) CHECK (time_slot IN ('FN','AN','EVE','NIGHT')),
   dosage_qty      VARCHAR(20),
   start_date      DATE,
   end_date        DATE,
   is_active       BOOLEAN DEFAULT true,
   deleted_at      TIMESTAMP
);

-- 9. medication_logs
CREATE TABLE medication_logs (
   id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   prescription_id UUID REFERENCES prescriptions(id) ON DELETE CASCADE,
   patient_id      UUID REFERENCES patients(id) ON DELETE CASCADE,
   log_date        DATE NOT NULL,
   time_slot       VARCHAR(20) CHECK (time_slot IN ('FN','AN','EVE','NIGHT')),
   status          VARCHAR(20) CHECK (status IN ('TAKEN','MISSED','SKIPPED')),
   logged_at       TIMESTAMP DEFAULT NOW(),
   deleted_at      TIMESTAMP
);

-- 10. reports
CREATE TABLE reports (
   id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   patient_id      UUID REFERENCES patients(id) ON DELETE CASCADE,
   uploaded_by     UUID REFERENCES users(id) ON DELETE SET NULL,
   specialty       VARCHAR(100),
   file_name       VARCHAR(255),
   file_path       VARCHAR(500),
   file_type       VARCHAR(20),
   is_pinned       BOOLEAN DEFAULT false,
   uploaded_at     TIMESTAMP DEFAULT NOW(),
   deleted_at      TIMESTAMP
);

-- 11. appointments
CREATE TABLE appointments (
   id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   patient_id      UUID REFERENCES patients(id) ON DELETE CASCADE,
   doctor_id       UUID REFERENCES doctors(id) ON DELETE CASCADE,
   scheduled_at    TIMESTAMP NOT NULL,
   duration_mins   INTEGER DEFAULT 30,
   status          VARCHAR(20) CHECK (status IN ('SCHEDULED','COMPLETED','CANCELLED','RESCHEDULED')),
   notes           TEXT,
   created_at      TIMESTAMP DEFAULT NOW(),
   deleted_at      TIMESTAMP
);

-- 12. access_grants
CREATE TABLE access_grants (
   id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
   patient_id              UUID REFERENCES patients(id) ON DELETE CASCADE,
   doctor_id               UUID REFERENCES doctors(id) ON DELETE CASCADE,
   doctor_license_number   VARCHAR(50),
   status                  VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
   granted_at              TIMESTAMP DEFAULT NOW(),
   revoked_at              TIMESTAMP,
   is_active               BOOLEAN DEFAULT true,
   created_at              TIMESTAMP DEFAULT NOW(),
   updated_at              TIMESTAMP DEFAULT NOW(),
   deleted_at              TIMESTAMP,
   UNIQUE(patient_id, doctor_id)
);


-- ============================================================================
-- INDEXES
-- ============================================================================
CREATE INDEX idx_patient_vitals_patient_id_recorded_at ON patient_vitals(patient_id, recorded_at DESC);
CREATE INDEX idx_risk_assessments_patient_id_assessed_at ON risk_assessments(patient_id, assessed_at DESC);
CREATE INDEX idx_audit_logs_target_patient_id_created_at ON audit_logs(target_patient_id, created_at DESC);
CREATE INDEX idx_appointments_doctor_id_scheduled_at ON appointments(doctor_id, scheduled_at);


-- ============================================================================
-- TRIGGERS & FUNCTIONS
-- ============================================================================

-- Trigger 1: auto-update users.updated_at on any UPDATE
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_modified_column();

-- Trigger 2: auto-generate care_id on INSERT based on role (CS-YYYY-XXXX format)
CREATE SEQUENCE IF NOT EXISTS care_id_seq_patient START 1;
CREATE SEQUENCE IF NOT EXISTS care_id_seq_doctor START 1;
CREATE SEQUENCE IF NOT EXISTS care_id_seq_admin START 1;

CREATE OR REPLACE FUNCTION generate_care_id()
RETURNS TRIGGER AS $$
DECLARE
    seq_val INT;
    curr_year VARCHAR(4);
BEGIN
    curr_year := to_char(CURRENT_DATE, 'YYYY');
    IF NEW.care_id IS NULL OR NEW.care_id = '' THEN
        IF NEW.role = 'PATIENT' THEN
            seq_val := nextval('care_id_seq_patient');
            NEW.care_id := 'CS-' || curr_year || '-P' || lpad(seq_val::text, 4, '0');
        ELSIF NEW.role = 'DOCTOR' THEN
            seq_val := nextval('care_id_seq_doctor');
            NEW.care_id := 'CS-' || curr_year || '-D' || lpad(seq_val::text, 4, '0');
        ELSIF NEW.role = 'ADMIN' THEN
            seq_val := nextval('care_id_seq_admin');
            NEW.care_id := 'CS-' || curr_year || '-A' || lpad(seq_val::text, 4, '0');
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_care_id
BEFORE INSERT ON users
FOR EACH ROW
EXECUTE FUNCTION generate_care_id();
