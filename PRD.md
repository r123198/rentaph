## Product Requirements Document (PRD): **RentPH (Codename)**

**Version:** 1.0

**Status:** Draft / Technical Discovery

**Target Market:** Philippines (Apartments, Pads, Commercial Spaces, and Short-term rentals)

**Primary Goal:** To bridge the "Informality Gap" for local landlords with an affordable, mobile-first, and hyper-localized management tool.




## 1. Executive Summary

RentPH is a lightweight property management platform designed for the Philippine context. It solves the pain points of manual rent collection, complex utility sub-metering math, and disorganized tenant records. The "moat" is its deep integration with local e-wallets (GCash/Maya) and a focus on "offline-first" reliability for areas with poor connectivity.




## 2. Target Audience

* **The "Pad" Owner:** Landlords with 5–20 studio units/rooms in residential areas (e.g., CDO, Cebu, Metro Manila).
* **The Commercial Landlord:** Owners of small commercial buildings with tenants requiring VAT/CWT tracking.
* **The Hybrid Host:** Landlords managing both long-term tenants and short-term (Airbnb-style) units.




## 3. Core Features & Functional Requirements

### **A. Property & Unit Management**

* **Building Hierarchy:** Ability to group "Units" (Pads/Rooms) under a single "Building" (Property).
* **Unit Profiles:** Store unit-specific data: base rent, fixed monthly dues (e.g., Wi-Fi, garbage), and custom utility rates (₱/kWh, ₱/cbm).
* **Status Tracking:** Visual indicators for "Occupied," "Vacant," "Reserved," and "Maintenance."

### **B. Sub-metering & Utility Engine (The "Math Moat")**

* **Reading Input:** Simple interface to enter "Current Reading" for Electric and Water.
* **Automated Calculation:** Database-side calculation: $(Current - Previous) \times Rate + Fixed Fees$.
* **Snapshot Logic:** Store a photo of the physical meter within the reading record to prevent tenant disputes.

### **C. Billing & Payments (Local First)**

* **Integrated E-wallets:** One-tap payment links for **GCash** and **Maya**.
* **Manual Log (Free Tier):** Ability to manually mark "Paid via Cash" or "Bank Transfer."
* **Receipt Generation:** Automatically generate a digital acknowledgment receipt (PDF/Image) that can be sent via Messenger/Viber.

### **D. Tenant Communication**

* **"Free" Reminders:** A "Remind" button that opens the landlord’s local Viber/WhatsApp/Messenger app with a pre-filled invoice message.
* **Premium SMS:** Automated server-side SMS reminders via local gateways (PhilSMS) for Pro users.

### **E. Financials & Compliance**

* **The "BIR Ready" Ledger:** A simplified income/expense report exportable to CSV/PDF for tax filing.
* **CWT Tracking:** Automatic deduction calculation for commercial tenants (5% Withholding Tax).




## 4. Technical Specifications

* **Frontend:** Vite + Vue.js (Mobile-optimized web app).
* **Backend:** Supabase (PostgreSQL for data, Auth for user management).
* **Data Strategy:** * **PostgreSQL Functions:** All billing math is handled in-database (as discussed).
* **Offline Support:** LocalStorage caching for unit lists and pending meter readings.


* **Third-Party APIs:** * **Payment Gateway:** Xendit or PayMongo (QR Ph support).
* **SMS:** PhilSMS or Movider.






## 5. User Experience (UX) Strategy

* **"No-Code" Feel:** The app must feel as easy as writing in a "Blue Book" (Logbook).
* **Language:** Support for Taglish/Local terms (e.g., "Singilin" vs. "Invoice").
* **One-Handed Operation:** Design UI elements (buttons/inputs) to be easily reachable with a thumb, as landlords are often walking through properties while using the app.




## 6. Tiered Pricing Model (The "Cheap Premium" Moat)

| Feature | **Free (Sikat)** | **Premium (Pro)** |
| 
 | 
 | 
 |
| **Unit Limit** | Up to 3 Units | Unlimited |
| **Meter Calculations** | Included | Included + History Graphs |
| **Reminders** | Viber/Manual Share | Automated SMS + Email |
| **Payments** | Manual Logging | GCash/Maya Auto-Reconciliation |
| **Support** | Community/Help Docs | Priority Chat Support |
| **Price** | **₱0** | **₱49 / unit / mo** (Capped at ₱999) |




## 7. Roadmap & Success Metrics

* **Phase 1 (MVP):** Focus on the Sub-metering tool + Manual Ledger for CDO-based landlords.
* **Phase 2:** Integrate PayMongo for automated GCash collection.
* **Phase 3:** Launch the Tenant Portal (Web view for tenants to see their own bills).

**Success Metrics:**

1. **Retention:** Number of landlords who log a meter reading for 3 consecutive months.
2. **Growth:** Referrals from the "Receipt Sharing" feature (Tenants seeing the RentPH branding).
