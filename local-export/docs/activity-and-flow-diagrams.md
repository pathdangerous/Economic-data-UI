# Macro-Economic Data Platform — Activity & Flow Diagrams

This document contains activity diagrams and flow diagrams for all major user journeys in the application, rendered using Mermaid syntax.

---

## Table of Contents

1. [High-Level Application Flow](#1-high-level-application-flow)
2. [Registration & Onboarding Flow](#2-registration--onboarding-flow)
3. [Login & Authentication Flow](#3-login--authentication-flow)
4. [KYC Verification Flow](#4-kyc-verification-flow)
5. [Data Product Creation — Template-Based](#5-data-product-creation--template-based)
6. [Data Product Creation — Custom Builder](#6-data-product-creation--custom-builder)
7. [Subscription (Tracked Dashboard) Lifecycle](#7-subscription-tracked-dashboard-lifecycle)
8. [One-off Export (Run) Flow](#8-one-off-export-run-flow)
9. [Event Intelligence Flow](#9-event-intelligence-flow)
10. [Feedback Submission Flow](#10-feedback-submission-flow)
11. [Admin Feedback Management Flow](#11-admin-feedback-management-flow)
12. [Navigation Sitemap](#12-navigation-sitemap)

---

## 1. High-Level Application Flow

Overview of how a user moves through the entire platform from first visit to active usage.

```mermaid
flowchart TD
    A[Landing Page] --> B{Has Account?}
    B -->|No| C[Register]
    C --> D[Email Verification]
    D --> E[KYC Wizard]
    B -->|Yes| F[Login]
    F --> G{KYC Approved?}
    E --> G
    G -->|No| H[KYC Pending / Rejected]
    G -->|Yes| I[Dashboard Overview]

    I --> J[Browse Catalog]
    I --> K[My Products]
    I --> L[Tracked Dashboards]
    I --> M[Event Intelligence]
    I --> N[AI Chat]
    I --> O[History]

    J --> P{Create Product}
    K --> P
    P --> Q[Template-Based Wizard]
    P --> R[Custom Builder Wizard]

    Q --> S{Output Type?}
    R --> S
    S -->|Subscribe| T[Tracked Dashboard]
    S -->|One-off Export| U[Run Detail / Download]

    T --> V[Monitor & Auto-Refresh]
    V --> W[Give Feedback]
    U --> W

    W --> X[Admin Reviews Feedback]
```

---

## 2. Registration & Onboarding Flow

```mermaid
flowchart TD
    A[Landing Page] --> B[Click 'Get Started']
    B --> C[Registration Form]
    C --> C1[Enter Name]
    C1 --> C2[Enter Email]
    C2 --> C3[Enter Password]
    C3 --> C4[Select Organization]
    C4 --> D[Submit Registration]

    D --> E{Validation Passes?}
    E -->|No| F[Show Errors]
    F --> C
    E -->|Yes| G[Create User Account]
    G --> H[Generate Email Verification Token]
    H --> I[Send Verification Email]
    I --> J[Show 'Check Your Email' Page]

    J --> K[User Clicks Email Link]
    K --> L{Token Valid & Not Expired?}
    L -->|No| M[Show Error / Resend Link]
    M --> J
    L -->|Yes| N[Mark Email Verified]
    N --> O[Redirect to KYC Wizard]
```

---

## 3. Login & Authentication Flow

```mermaid
flowchart TD
    A[Login Page] --> B[Enter Email & Password]
    B --> C[Submit]

    C --> D{Account Exists?}
    D -->|No| E[Show 'Invalid credentials']
    E --> A

    D -->|Yes| F{Account Active?}
    F -->|No| G[Show 'Account disabled']
    G --> A

    F -->|Yes| H{Email Verified?}
    H -->|No| I[Show 'Please verify email']
    I --> A

    H -->|Yes| J{Password Correct?}
    J -->|No| K[Log Failed Attempt]
    K --> L{Too Many Failures?}
    L -->|Yes| M[Temporary Lockout]
    M --> A
    L -->|No| E

    J -->|Yes| N[Create Session]
    N --> O[Update last_login_at]
    O --> P{KYC Approved?}
    P -->|No| Q[Redirect to KYC Wizard]
    P -->|Yes| R[Redirect to Dashboard]
```

---

## 4. KYC Verification Flow

Four-step identity and compliance verification wizard.

```mermaid
flowchart TD
    A[KYC Wizard Start] --> B[Step 1: Identity]
    B --> B1[Enter Nationality]
    B1 --> B2[Enter Country of Residence]
    B2 --> B3[Enter LinkedIn URL]
    B3 --> C[Step 2: Organization]

    C --> C1[Enter Legal Entity Name]
    C1 --> C2[Select Entity Type]
    C2 --> C3[Enter AUM Size]
    C3 --> D[Step 3: Compliance]

    D --> D1[AML Attestation Checkbox]
    D1 --> D2[Internal Use Attestation]
    D2 --> D3[Terms Agreement]
    D3 --> E[Step 4: Review]

    E --> F[Review All Information]
    F --> G[Submit KYC Application]

    G --> H{Admin Review}
    H -->|Approved| I[kyc_status = 'approved']
    I --> J[Full Access Granted]
    H -->|Rejected| K[kyc_status = 'rejected']
    K --> L[Limited Access / Resubmit]
```

---

## 5. Data Product Creation — Template-Based

```mermaid
flowchart TD
    A[Click 'New Data Product'] --> B[Choose Creation Method]
    B --> C[Template-Based]
    C --> D[Browse Template Catalog]

    D --> D1[Filter by Category]
    D1 --> D2[GDP / Inflation / Labor / External / Fiscal / Financial]
    D2 --> E[Select Template]

    E --> F[Step 1: Regions]
    F --> F1[Pre-filled from Template]
    F1 --> F2[Adjust Region Selection]
    F2 --> G[Step 2: Indicators]
    G --> G1[Pre-filled from Template]
    G1 --> G2[Add / Remove Indicators]
    G2 --> H[Step 3: Date Range]
    H --> H1{Rolling or Fixed?}
    H1 -->|Rolling| H2[Set Window e.g. 5Y, 3Y]
    H1 -->|Fixed| H3[Set Start & End Dates]
    H2 --> I
    H3 --> I

    I[Step 4: Events] --> I1[Enable Event Analysis?]
    I1 -->|Yes| I2[Configure Event Types & Regions]
    I1 -->|No| J
    I2 --> J

    J[Step 5: Sources] --> J1[Auto or Locked Preference]
    J1 --> J2[Select Data Providers]
    J2 --> K[Step 6: Output Type]

    K --> K1{Subscribe or One-off?}
    K1 -->|Subscribe| L[Configure Refresh Policy]
    L --> L1[Set Cadence]
    L1 --> L2[Enable On-Release Trigger]
    L2 --> L3[Configure Alerts]
    L3 --> M[Step 7: Review]

    K1 -->|One-off Export| M

    M --> N[Review Configuration]
    N --> O[Generate Product]

    O --> P{Output Type?}
    P -->|Subscribe| Q[Create Tracked Subscription]
    Q --> R[Redirect to Subscription Detail]
    P -->|One-off| S[Create Run]
    S --> T[Redirect to Run Detail]
```

---

## 6. Data Product Creation — Custom Builder

```mermaid
flowchart TD
    A[Click 'New Data Product'] --> B[Choose Creation Method]
    B --> C[Custom Build]

    C --> D["Step 1: Regions
    Select from G7, BRICS+, Individual Countries"]
    D --> E["Step 2: Indicators
    Browse by Category: GDP, Inflation, Labor, etc.
    Multi-select Indicators"]

    E --> F["Step 3: Date Range"]
    F --> F1{Rolling or Fixed?}
    F1 -->|Rolling| F2["Set Window (1Y–10Y)"]
    F1 -->|Fixed| F3[Pick Start & End Dates]
    F2 --> G
    F3 --> G

    G["Step 4: Events
    Configure Event-based Impact Analysis"] --> G1{Enable?}
    G1 -->|Yes| G2[Select Event Types to Monitor]
    G2 --> G3[Set Impact Regions]
    G1 -->|No| H
    G3 --> H

    H["Step 5: Sources
    FRED, IMF, World Bank, UNData"] --> H1[Set Source Preference]
    H1 -->|Auto| H2[System Picks Best Source]
    H1 -->|Locked| H3[User Pins Specific Sources]
    H2 --> I
    H3 --> I

    I["Step 6: Output Type"] --> I1{Subscribe or One-off?}
    I1 -->|Subscribe| I2[Set Refresh Cadence]
    I2 --> I3[Toggle On-Release Refresh]
    I3 --> I4[Configure In-App & Email Alerts]
    I4 --> J
    I1 -->|One-off Export| J

    J["Step 7: Review & Generate"] --> K[Review All Selections]
    K --> L[Click Generate]
    L --> M{Output Type?}
    M -->|Subscribe| N[New Tracked Subscription Created]
    N --> O["/app/subscriptions/:id"]
    M -->|One-off| P[New Run Created]
    P --> Q["/app/create/run/:id"]
```

---

## 7. Subscription (Tracked Dashboard) Lifecycle

Activity diagram showing the ongoing lifecycle of a tracked subscription.

```mermaid
flowchart TD
    A[Subscription Created] --> B[Status: Fresh]
    B --> C{Auto-Refresh Enabled?}

    C -->|Yes| D[Scheduler Runs at Cadence]
    C -->|No| E[Manual 'Check Now' Only]

    D --> F[Status: Updating]
    E --> F

    F --> G{New Data Found?}
    G -->|Yes — NEW_DATA| H[Ingest New Data Points]
    G -->|Yes — REVISION| I[Apply Data Revision]
    G -->|No| J[No Changes]

    H --> K[Update Provenance Records]
    I --> K
    K --> L[Log Update Entry]
    L --> M[Status: Fresh]
    M --> N[Update last_updated_at & next_check_at]

    J --> O[Status: Fresh — No Change]
    O --> N

    N --> P{User Actions}
    P --> P1[View Dashboard Charts]
    P --> P2[Toggle Event Markers on Chart]
    P --> P3[Review Update Log]
    P --> P4[Check Data Provenance]
    P --> P5[Give Feedback]
    P --> P6[Pause Auto-Refresh]
    P --> P7[Trigger Manual Check Now]

    P6 --> Q[auto_refresh_enabled = false]
    Q --> R[Status may become: Stale]

    P7 --> F

    P5 --> S[Open Feedback Drawer]
```

---

## 8. One-off Export (Run) Flow

```mermaid
flowchart TD
    A[Run Created from Wizard] --> B[Status: Processing]
    B --> C[Fetch Data from Sources]
    C --> D[Build Provenance Records]
    D --> E[Generate Chart Data]
    E --> F[Status: Completed]

    F --> G[Run Detail Page]
    G --> H[View Time Series Charts]
    G --> I[Review Data Provenance Table]
    G --> J[View Event-based Impact Summary]

    G --> K[Download Options]
    K --> K1[Download CSV]
    K --> K2[Download JSON]
    K --> K3[Download Excel]

    K1 --> L[Export Feedback Card Appears]
    K2 --> L
    K3 --> L

    L --> M{Report Data Issue?}
    M -->|Yes| N[Opens Feedback Drawer — Data Issues Tab]
    N --> O[Submit Issue Report]
    M -->|No| P[Done]

    G --> Q[Give Feedback Button]
    Q --> R[Opens Feedback Drawer — Overall Tab]
    R --> S[Submit Feedback]
```

---

## 9. Event Intelligence Flow

```mermaid
flowchart TD
    A[Event Intelligence Section] --> B{Choose View}
    B --> C[Event Feed — Live Timeline]
    B --> D[Event Library — Searchable Database]
    B --> E[Agent Monitor — AI Agent Status]
    B --> F[Evidence Vault — Source Documents]

    subgraph Agent_Cycle["Agent Monitoring Cycle"]
        E --> E1[View Agent State: IDLE / RUNNING / ERROR]
        E1 --> E2[View Processing Stats]
        E2 --> E3[Review Agent Logs]
    end

    subgraph Event_Browsing["Event Browsing"]
        C --> G[Filter by Type / Severity / Region]
        D --> G
        G --> H[Select Event]
        H --> I[Event Detail Page]
    end

    subgraph Event_Analysis["Event Detail Analysis"]
        I --> I1[View Event Summary & Metadata]
        I1 --> I2[View Severity & Tags]
        I2 --> I3[Review Linked Indicators with Confidence]
        I3 --> I4[Review Predicted Impacts Table]
        I4 --> I5["Direction (Up/Down/Neutral)
        Magnitude (Low/Med/High)
        Confidence Score
        Rationale"]
    end

    subgraph Evidence_Review["Evidence Review"]
        F --> F1[Filter by Source Type]
        F1 --> F2["NSO / UN Bulletin / Central Bank / News / Disaster DB"]
        F2 --> F3[View Document Details]
        F3 --> F4[See Linked Events]
        F3 --> F5[See Extracted Entities]
    end

    subgraph Chart_Integration["Dashboard Integration"]
        I --> J[Event Markers on Subscription Charts]
        J --> J1[Toggle Event Markers On/Off]
        J1 --> J2[See ReferenceLine on Date of Event]
        J2 --> J3[Click to Navigate to Event Detail]
    end
```

---

## 10. Feedback Submission Flow

```mermaid
flowchart TD
    A{Feedback Entry Point} --> A1["Subscription Detail
    'Give Feedback' Button"]
    A --> A2["Run Detail
    'Give Feedback' Button"]
    A --> A3["Run Detail — Post-Download
    Export Feedback Card"]
    A --> A4["My Products
    Feedback Icon on Card"]

    A1 --> B[Feedback Drawer Opens — Overall Tab]
    A2 --> B
    A4 --> B
    A3 --> C[Feedback Drawer Opens — Data Issues Tab]

    B --> D{Select Tab}
    D --> E[Overall Rating Tab]
    D --> F[Data Issues Tab]
    D --> G[Dashboard/UX Tab]
    D --> H[Event Summary Tab]
    C --> F

    subgraph Overall["Overall Rating"]
        E --> E1[Set 1–5 Star Rating]
        E1 --> E2[Select Usefulness Tags]
        E2 --> E3["Accurate / Timely / Clear /
        Comprehensive / Novel / Actionable"]
        E3 --> E4[Write Comment]
    end

    subgraph DataIssues["Data Issues"]
        F --> F1[Select Indicator]
        F1 --> F2["Select Issue Type:
        Wrong mapping / Wrong source /
        Missing coverage / Wrong units /
        Frequency mismatch"]
        F2 --> F3[Set Severity: LOW / MED / HIGH]
        F3 --> F4[Enter Expected Source & Code]
        F4 --> F5[Add Notes]
        F5 --> F6[+ Add Another Issue Row]
    end

    subgraph UX["Dashboard/UX"]
        G --> G1["Rate: Filters (1–5)"]
        G1 --> G2["Rate: Charts (1–5)"]
        G2 --> G3["Rate: Performance (1–5)"]
        G3 --> G4["Rate: Layout (1–5)"]
        G4 --> G5[Write UX Comment]
    end

    subgraph EventFeedback["Event Summary"]
        H --> H1["Was the event summary helpful?
        Yes / No"]
        H1 --> H2[Rate Confidence in Predictions 1–5]
        H2 --> H3[Write Event Comment]
    end

    E4 --> I[Submit Feedback]
    F5 --> I
    F6 --> F1
    G5 --> I
    H3 --> I

    I --> J[Feedback Saved with Status: RECEIVED]
    J --> K[Toast Confirmation Shown]
    K --> L[Drawer Closes]
```

---

## 11. Admin Feedback Management Flow

```mermaid
flowchart TD
    A[Admin Navigates to Feedback Inbox] --> B[View Summary Cards]
    B --> B1["Total | Received | In Review | Resolved"]

    B --> C[Filter Feedback]
    C --> C1[Filter by Type: Overall / Data Issue / UX / Event / Summary]
    C --> C2[Filter by Status: Received / In Review / Resolved]
    C --> C3[Filter by Product]

    C1 --> D[View Filtered Results Table]
    C2 --> D
    C3 --> D

    D --> E[Select Feedback Entry]
    E --> F[Detail Drawer Opens]

    F --> G[View Submission Details]
    G --> G1[User Info & Timestamp]
    G1 --> G2[Product & Run Info]
    G2 --> G3[Feedback Content by Type]

    G3 --> H{Feedback Type?}
    H -->|Overall| H1[View Rating, Tags, Comment]
    H -->|Data Issue| H2[View Issue Rows with Indicator / Type / Severity]
    H -->|UX| H3[View Component Ratings]
    H -->|Event| H4[View Helpful Flag & Confidence]

    F --> I[Update Status]
    I --> I1[Set to: Received]
    I --> I2[Set to: In Review]
    I --> I3[Set to: Resolved]

    F --> J[Add Admin Note]
    J --> K[Save Note to Feedback Record]

    I1 --> L[Status Updated — Table Refreshes]
    I2 --> L
    I3 --> L
    K --> L
```

---

## 12. Navigation Sitemap

Complete navigation structure of the application.

```mermaid
flowchart LR
    subgraph Public["Public Pages"]
        LP[Landing Page]
        LG[Login]
        RG[Register]
    end

    subgraph Auth["Auth Flow"]
        KYC[KYC Wizard]
    end

    subgraph Sidebar["Main App — Sidebar Navigation"]
        OV[Overview / Dashboard]
        DB[Dashboards Hub]
        MP[My Products]
        CT[Catalog]
        TS[Tracked Dashboards]
        EI[Event Intelligence]
        NP[New Data Product]
        AC[AI Chat]
        HI[History]
        DR[Data Requests]
        FB[Feedback]
        ST[Settings]
    end

    subgraph EventSub["Event Intelligence Sub-pages"]
        EF[Event Feed]
        EL[Event Library]
        AM[Agent Monitor]
        EV[Evidence Vault]
        ED[Event Detail]
    end

    subgraph Creation["Product Creation"]
        NW[New Product Entry]
        TP[Template Picker]
        CB[Custom Builder]
        CP[Create Product]
    end

    subgraph Detail["Detail Views"]
        PD[Product Detail]
        SD[Subscription Detail]
        RD[Run Detail]
    end

    subgraph Admin["Admin Only"]
        AFI[Feedback Inbox]
    end

    LP --> LG
    LP --> RG
    RG --> KYC
    LG --> OV
    KYC --> OV

    OV --> DB
    OV --> MP
    OV --> CT
    OV --> TS
    OV --> EI
    OV --> NP
    OV --> AC
    OV --> HI
    OV --> DR
    OV --> FB
    OV --> ST

    EI --> EF
    EI --> EL
    EI --> AM
    EI --> EV
    EF --> ED
    EL --> ED

    NP --> NW
    NW --> TP
    NW --> CB
    NW --> CP

    TP --> SD
    TP --> RD
    CB --> SD
    CB --> RD

    MP --> PD
    TS --> SD
    HI --> RD

    OV --> AFI
```

---

## Diagram Legend

| Symbol | Meaning |
|---|---|
| Rectangle | Page or action step |
| Diamond | Decision point |
| Rounded box | Start/end state |
| Subgraph | Grouped feature area |
| Arrow | Flow direction / navigation path |
| Dashed box | Optional or conditional step |
