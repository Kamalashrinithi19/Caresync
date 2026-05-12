# CareSync: Intelligent Healthcare Management Platform
## System Documentation Report

### 1. System Architecture
The CareSync ecosystem is built on a modern microservices architecture, integrating a high-performance Spring Boot backend with a specialized Flask ML microservice and a responsive React frontend.

```mermaid
graph TD
    User((User))
    subgraph "Frontend Layer (React 18 + Vite)"
        React[CareSync Dashboard]
        Framer[Framer Motion Animations]
        Tailwind[Tailwind CSS Styling]
    end
    subgraph "Backend Layer (Spring Boot 3.3)"
        Spring[CareSync API Service]
        Security[Spring Security + JWT]
        JPA[Spring Data JPA]
        Postgres[(PostgreSQL DB)]
    end
    subgraph "ML Intelligence Layer (Flask)"
        Flask[Prediction Service]
        Model[Random Forest Classifier]
        Scaler[Standard Scaler]
    end

    User <--> React
    React <--> Spring
    Spring <--> Postgres
    Spring -- "REST (JSON)" --> Flask
    Flask -- "Joblib" --> Model
    Spring -- "SSE" --> React
```

---

### 2. Database Architecture (ERD)
The database uses a specialized schema to handle role-based access and detailed clinical records.

```mermaid
erDiagram
    USERS ||--o| DOCTORS : "is a"
    USERS ||--o| PATIENTS : "is a"
    PATIENTS ||--o{ APPOINTMENTS : "books"
    DOCTORS ||--o{ APPOINTMENTS : "manages"
    PATIENTS ||--o{ PATIENT_VITALS : "records"
    PATIENT_VITALS ||--o| RISK_ASSESSMENTS : "triggers"
    PATIENTS ||--o{ MEDICATION_LOGS : "logs"

    USERS {
        uuid id PK
        string email UNIQUE
        string password_hash
        string role "DOCTOR | PATIENT | ADMIN"
        timestamp created_at
    }
    PATIENTS {
        uuid id PK, FK
        date date_of_birth
        string gender
        string blood_group
        string emergency_contact_name
        string emergency_contact_phone
    }
    DOCTORS {
        uuid id PK, FK
        string license_id UNIQUE
        string specialization
        string department
        int years_exp
    }
    PATIENT_VITALS {
        uuid id PK
        uuid patient_id FK
        float age
        float trestbps "Blood Pressure"
        float chol "Cholesterol"
        string risk_level "CRITICAL | MODERATE | LOW"
    }
    RISK_ASSESSMENTS {
        uuid id PK
        uuid vitals_id FK
        float risk_probability
        string risk_level
        text explanation "XAI Feature Importances"
    }
```

---

### 3. Dataflow Diagram (Clinical Prediction Flow)
Tracing the journey of patient vitals from input to real-time risk assessment.

```mermaid
sequenceDiagram
    participant P as Doctor/Patient
    participant F as React Frontend
    participant B as Spring Boot Backend
    participant M as Flask ML Service
    participant D as PostgreSQL

    P->>F: Submit Vitals Data
    F->>B: POST /api/vitals (JSON)
    B->>D: Save Vitals (Initial State: PENDING)
    B-->>F: 201 Created
    
    rect rgb(244, 242, 255)
        Note over B, M: Asynchronous ML Processing
        B->>M: POST /predict (Vitals Features)
        M->>M: Apply Random Forest Inference
        M-->>B: Return Prediction + Confidence + XAI
    end

    B->>D: Update Vitals with Risk Level
    B->>D: Create RiskAssessment Record
    B->>F: SSE Notification: "RISK_UPDATE"
    F->>P: Display Dynamic Risk Badge & Details
```

---

### 4. Output Images
*Screenshots captured from the live application environment.*

| Screen | Description |
| :--- | :--- |
| **Login Portal** | Secure gateway with institutional branding. |
| **Registration** | Multi-step role-specific enrollment workflow. |
| **Patient View** | Real-time health metrics and recovery trends. |

#### Login Portal
![Login Portal](file:///C:/Users/kamalashrinithi/.gemini/antigravity/brain/1337fc7b-c8f0-4f37-a64e-16d30d177d35/login_page_1777955622556.png)

#### Registration Workflow
![Registration Workflow](file:///C:/Users/kamalashrinithi/.gemini/antigravity/brain/1337fc7b-c8f0-4f37-a64e-16d30d177d35/signup_page_1777955643234.png)

#### Patient Dashboard
![Patient Dashboard](file:///C:/Users/kamalashrinithi/.gemini/antigravity/brain/1337fc7b-c8f0-4f37-a64e-16d30d177d35/dashboard_1777955681114.png)
