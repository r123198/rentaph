This is a focused **Minimum Viable Product (MVP) PRD**. It strips away the complex "future" features to focus purely on what you need to build right now for the CDO community: a digital replacement for the physical logbook.




# PRD: RentPH MVP (Phase 1)

**Product Vision:** To provide Filipino landlords with a digital "Blue Book" that automates the hardest part of their job: sub-metering math and manual rent tracking.




## 1. Target User (The MVP Persona)

* **The "Kanto" Landlord:** Manages 5–15 pads/rooms.
* **The Problem:** Spends hours every month manually subtracting electricity/water readings on a calculator and texting tenants one by one.
* **The Tech:** Uses a mid-range Android phone and prefers GCash/Viber.




## 2. Scope: The "Free Tier" Features

To keep development lean and operational costs at zero, this MVP focuses on **Local Processing** and **Manual Actions**.

### **A. Unit Management (The Database)**

* **Simple Onboarding:** Create a "Unit" by entering Name (e.g., Room 101) and Base Rent.
* **Utility Rates:** Set a default ₱/kWh (Electric) and ₱/cbm (Water) per building.
* **Tenant Profiles:** Basic fields for Tenant Name and Mobile Number.

### **B. The Sub-Metering Tool (The Core Value)**

* **Reading Input:** A form to enter "Previous" and "Current" meter readings.
* **Auto-Calculation Engine:** * $Electricity Cost = (Current - Previous) \times Rate$
* $Water Cost = (Current - Previous) \times Rate$
* $Total Bill = Base Rent + Elec Cost + Water Cost$


* **Snapshot Validation:** Capability to attach a photo of the meter for record-keeping (stored in Supabase Storage).

### **C. The Manual Ledger (Payment Tracking)**

* **Status Toggles:** A simple "Paid / Unpaid" toggle for each unit per month.
* **Transaction History:** A chronological list showing when a tenant paid and the breakdown of that payment.
* **Manual Receipt:** A "Generate Receipt" button that creates a clean, shareable image/text summary of the bill.

### **D. The "Viber/Messenger" Bridge**

* Instead of automated SMS (which costs money), the MVP will have a **"Share to Viber"** button.
* **Action:** When clicked, it opens the Viber app on the phone with a pre-written message:
> *"Hi [Tenant Name]! Here is your bill for [Month]: Rent: ₱5,000 + Elec: ₱450 + Water: ₱120. Total: ₱5,570. You can pay via GCash to [Landlord Number]. Thank you!"*



## 3. Technical Implementation (MVP Stack)

| Layer | Technology | Role |
| 
 | 
 | 
 |
| **Frontend** | **Vite + Vue 3** | Fast, reactive UI for mobile web. |
| **Styling** | **Tailwind CSS** | For a clean, "professional" look with minimal CSS weight. |
| **Backend** | **Supabase** | Handles Auth, PostgreSQL Database, and Image Storage. |
| **State** | **Pinia** | To manage unit data and calculation states locally. |


## 4. Success Criteria for MVP

1. **Speed:** A landlord should be able to log a meter reading and send a Viber reminder in under **60 seconds**.
2. **Accuracy:** Zero math errors in the sub-metering calculation.
3. **Cost:** **₱0.00** monthly operating cost for the developer (you) while under 50 users.


## 5. Functional Roadmap (Phase 1 Steps)

1. **Week 1:** Setup Supabase schema and Auth (Google/Email Login).
2. **Week 2:** Build the "Unit Dashboard" (List of all pads).
3. **Week 3:** Build the "Meter Reading Form" with the auto-calc logic.
4. **Week 4:** Implement the "Share to Viber" and "Manual Ledger" view.
