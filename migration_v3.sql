-- ============================================================================
-- CARESYNC DATABASE OVERHAUL v3.0
-- ============================================================================

-- 1. ENUMS
DO $$ BEGIN
    CREATE TYPE med_source AS ENUM ('SELF_LOGGED', 'PRESCRIBED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE med_status AS ENUM ('ACTIVE', 'PAUSED', 'COMPLETED');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. VITALS REFACTOR
-- We'll add new columns and modify existing ones to support the dual-date strategy
ALTER TABLE patient_vitals 
    ADD COLUMN reading_date DATE,
    ADD COLUMN is_historical BOOLEAN DEFAULT FALSE,
    ADD COLUMN vital_type VARCHAR(30),
    ADD COLUMN value DECIMAL(10,2);

-- Migrate existing data if any (mapping trestbps to 'BP' for example)
UPDATE patient_vitals SET 
    reading_date = recorded_at::date,
    vital_type = 'BP',
    value = trestbps,
    is_historical = FALSE
WHERE vital_type IS NULL;

-- 3. MEDICATIONS REFACTOR
-- We'll rename old tables/columns or create new ones as per spec
CREATE TABLE IF NOT EXISTS patient_prescriptions (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id      UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id       UUID REFERENCES doctors(id) ON DELETE SET NULL,
    name            VARCHAR(100) NOT NULL,
    dosage          DECIMAL(10,2),
    dosage_unit     VARCHAR(10),
    frequency       VARCHAR(50),
    time_of_day     VARCHAR(20),
    start_date      DATE NOT NULL,
    end_date        DATE,
    status          med_status DEFAULT 'ACTIVE',
    source          med_source NOT NULL,
    notes           TEXT,
    created_at      TIMESTAMP DEFAULT NOW(),
    deleted_at      TIMESTAMP
);

-- 4. APPOINTMENT REQUESTS
CREATE TABLE IF NOT EXISTS appointment_requests (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id          UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    doctor_id           UUID NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
    preferred_dates     DATE[] NOT NULL,
    preferred_times     TIME[] NOT NULL,
    reason              TEXT,
    status              VARCHAR(20) DEFAULT 'PENDING_DOCTOR',
    appointment_type    VARCHAR(20) DEFAULT 'IN_PERSON',
    created_at          TIMESTAMP DEFAULT NOW(),
    deleted_at          TIMESTAMP
);

-- 5. CALENDAR NOTES
CREATE TABLE IF NOT EXISTS calendar_notes (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id      UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    note_date       DATE NOT NULL,
    content         TEXT NOT NULL,
    is_editable     BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW(),
    deleted_at      TIMESTAMP,
    UNIQUE(patient_id, note_date)
);

-- 6. INDEXES
CREATE INDEX IF NOT EXISTS idx_vitals_patient_reading_date ON patient_vitals(patient_id, reading_date DESC);
CREATE INDEX IF NOT EXISTS idx_vitals_type_date ON patient_vitals(vital_type, reading_date DESC);
CREATE INDEX IF NOT EXISTS idx_notes_patient_date ON calendar_notes(patient_id, note_date);
CREATE INDEX IF NOT EXISTS idx_appt_req_patient_doctor ON appointment_requests(patient_id, doctor_id);
