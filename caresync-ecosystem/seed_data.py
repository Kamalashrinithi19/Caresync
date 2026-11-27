import os
import mysql.connector
import bcrypt
import argparse

# Config
DB_CONFIG = {
    "host": os.environ["CARESYNC_DB_HOST"],
    "user": os.environ["CARESYNC_DB_USER"],
    "password": os.environ["CARESYNC_DB_PASSWORD"],
    "database": os.environ["CARESYNC_DB_NAME"],
}

def hash_password(password):
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def init_tables(cursor):
    print("Initializing tables if not exist...")
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id BIGINT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(50) NOT NULL
        );
    """)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS patient_record (
            id BIGINT AUTO_INCREMENT PRIMARY KEY,
            user_id BIGINT NOT NULL,
            glucose INT,
            bmi FLOAT,
            age INT,
            systolicbp INT,
            risk_score FLOAT,
            risk_level INT,
            is_clinical_entry BOOLEAN,
            is_doctor_verified BOOLEAN,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
    """)

def seed():
    parser = argparse.ArgumentParser()
    parser.add_argument("--reset", action="store_true", help="Clear DB before seeding")
    args = parser.parse_args()

    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cursor = conn.cursor()

        init_tables(cursor)

        if args.reset:
            print("Resetting database...")
            cursor.execute("SET FOREIGN_KEY_CHECKS = 0;")
            cursor.execute("TRUNCATE TABLE patient_record;")
            cursor.execute("TRUNCATE TABLE users;")
            cursor.execute("SET FOREIGN_KEY_CHECKS = 1;")

        # 1. Seed Doctor
        seed_password = os.environ["CARESYNC_SEED_USER_PASSWORD"]
        doctor_pass = hash_password(seed_password)
        cursor.execute("""
            INSERT INTO users (name, email, password, role) 
            VALUES ('Dr. Kamalam', 'dr.shri@caresync.com', %s, 'ROLE_DOCTOR')
        """, (doctor_pass,))
        
        # 2. Seed Stable Patients
        patient_pass = hash_password(seed_password)
        patients = [
            ('Alice Smith', 'alice@example.com'),
            ('Bob Jones', 'bob@example.com'),
            ('Charlie Brown', 'charlie@example.com'),
            ('Diana Prince', 'diana@example.com'),
            ('Edward Norton', 'edward@example.com'),
            ('Fiona Apple', 'fiona@example.com'),
            ('George Miller', 'george@example.com'),
            ('Hannah Lee', 'hannah@example.com')
        ]

        for name, email in patients:
            cursor.execute("""
                INSERT INTO users (name, email, password, role) 
                VALUES (%s, %s, %s, 'ROLE_PATIENT')
            """, (name, email, patient_pass))
            uid = cursor.lastrowid
            # Normal Vitals
            cursor.execute("""
                INSERT INTO patient_record (user_id, glucose, bmi, age, systolicbp, risk_score, risk_level, is_clinical_entry, is_doctor_verified)
                VALUES (%s, 100, 22.5, 25, 120, 0.1, 0, false, false)
            """, (uid,))

        # 3. Seed CRITICAL Patient
        cursor.execute("""
            INSERT INTO users (name, email, password, role) 
            VALUES ('Critical Case', 'critical.two@caresync.com', %s, 'ROLE_PATIENT')
        """, (patient_pass,))
        crit_id = cursor.lastrowid
        # Trigger riskLevel 2 (High Glucose + BMI)
        cursor.execute("""
            INSERT INTO patient_record (user_id, glucose, bmi, age, systolicbp, risk_score, risk_level, is_clinical_entry, is_doctor_verified)
            VALUES (%s, 198, 38.5, 55, 160, 0.85, 2, false, false)
        """, (crit_id,))

        conn.commit()
        print("Successfully seeded 1 Doctor and 9 Patients (1 Critical).")
        cursor.close()
        conn.close()

    except Exception as e:
        print(f"Error seeding data: {e}")

if __name__ == '__main__':
    seed()
