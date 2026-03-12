Here is the consolidated **Technical Blueprint and PRD Addendum** for the RentPH MVP. This document aligns your Japandi design vision with the Vite + Vue + Supabase stack, optimized for the Philippine landscape.




# 🏗️ RentPH: Technical Stack & Architecture

This stack is chosen to maintain a **₱0/mo operating cost** while providing a professional, "snappy" experience on mobile devices.

## 1. Core Development Stack

| Layer | Tech Choice | Implementation Role |
| 
 | 
 | 
 |
| **Frontend Framework** | **Vite + Vue 3 (Script Setup)** | High-speed build tool and reactive framework for the dashboard. |
| **State Management** | **Pinia** | Stores tenant data and "pending" meter readings for offline persistence. |
| **Styling Engine** | **Tailwind CSS** | Used to implement the **Japandi** palette via custom theme configuration. |
| **Database & Auth** | **Supabase** | PostgreSQL for the ledger, GoTrue for Auth (Phone/Email), and Storage for meter photos. |
| **Icons** | **Phosphor Icons** | Minimalist, thin-line icons that perfectly match the Japandi aesthetic. |




## 2. Japandi Design Implementation (Tailwind Config)

To ensure the UI is consistent, add these specific colors from your provided image to your `tailwind.config.js`:

```javascript
// tailwind.config.js
export default {
  theme: {
    extend: {
      colors: {
        japandi: {
          bg: '#F3F0E8',     // Primary Background
          surface: '#E6E4E0', // Cards / Modals
          accent: '#DCB482',  // Highlights / Active State
          primary: '#606C5A', // Green Buttons / Success
          text: '#5E5E5E',    // Headings
          muted: '#8F837A',   // Body text / Labels
          danger: '#C09E85',  // Overdue / Alert
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'], // Professional, clean sans-serif
      }
    }
  }
}

```




## 3. Data Architecture (The "Math" Logic)

To keep the app free and professional, we use **PostgreSQL Generated Columns**. This ensures that even if the frontend is offline, the "Source of Truth" for the math is always the database.

**Logic Flow:**

1. **Input:** Landlord enters `curr_electric` on the Vue form.
2. **Compute:** The database automatically runs `(curr_electric - prev_electric) * rate`.
3. **Output:** The UI reactively updates the "Total Balance" using Supabase Real-time subscriptions.




## 4. MVP Feature Priority (Phase 1)

Since we are aiming for an MVP, here is the "Minimum" list of technical components to build:

### **The "Quick-Bill" Workflow**

* **Smart Defaults:** When adding a new reading, the app automatically pulls the *Previous Reading* from the last entry so the user only types one number.
* **Viber Deep-Link:** A function that formats a string and uses `window.open("viber://forward?text=" + message)` to avoid server-side costs.
* **Manual Ledger View:** A simple list filtered by `is_paid = false` to show the landlord exactly who to "collect" from today.




## 5. Things I added (Missing gaps for PH market)

* **QR Ph Generator:** Even in the Free Tier, you can use a library like `qrcode.vue` to display a static QR Ph code (your GCash QR) so tenants can scan and pay instantly.
* **Photo Evidence:** A simple `input type="file" capture="environment"` to allow landlords to take a photo of the meter. This reduces "reklamo" (complaints) from tenants about billing errors.
* **PWA Support:** Use `vite-plugin-pwa` so landlords can "Add to Home Screen." It will look and feel like a native app without the cost of Apple/Google Developer fees.


