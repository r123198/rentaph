This is a fantastic aesthetic choice. **Japandi** (Japan + Scandi) is perfect for a property management app because it uses "functional minimalism." It feels clean and professional but avoids the "cold" feeling of typical enterprise software.

Since we are going **Mobile-First**, the design will focus on large touch targets, high-contrast typography for outdoor readability, and a "warm" neutral palette to reduce eye strain for landlords using the app all day.



# Design & UI/UX Specification: RentPH (Japandi Edition)

## 1. Design Philosophy

* **Shibui (Simple Beauty):** Everything that doesn't need to be there is removed.
* **Hygge (Coziness):** Using soft textures and warm neutrals (from your palette) to make "rent collection" feel less stressful.
* **Intentionality:** Every button has a clear purpose; no cluttered sidebars.



## 2. Color Palette & Typography

Using the colors from your provided image, here is the functional mapping:

| Element | Hex Code | Purpose |
|  |  |  |
| **Primary Background** | `#F3F0E8` | Base app background (Off-white/Warm). |
| **Cards & Surfaces** | `#E6E4E0` | Elevated containers for Units and Readings. |
| **Primary Action** | `#606C5A` | Main buttons (Save, Send Receipt). Earthy green feels stable. |
| **Secondary Action** | `#DCB482` | Highlights, "Paid" status, or active tabs. |
| **Heading Text** | `#5E5E5E` | Soft charcoal for high readability without harshness. |
| **Body Text** | `#8F837A` | Muted brown for secondary details and descriptions. |

**Typography:**

* **System Font:** `Inter` or `Geist` (Sans-serif). Clean, geometric, and professional.
* **Weights:** Bold for currency/amounts, Medium for labels, Regular for metadata.



## 3. UI Components & Layout (Mobile-First)

### **A. The "Zen" Dashboard (Home)**

* **Top Bar:** Minimalist greeting ("Good Morning, Rafael") with a simple profile icon.
* **Summary Card:** A single `#E0CFC3` card showing "Total Collected This Month" and "Pending Units."
* **Unit List:** Vertical scroll of cards. Each card shows the Unit Name, Tenant Name, and a status pill (e.g., `#606C5A` for Paid, `#C09E85` for Overdue).

### **B. The "Reading" Entry (Modal/Page)**

* **Visual Step-Indicator:** "Step 1: Electric" -> "Step 2: Water."
* **Large Numeric Keypad:** Inputs should be large enough to tap easily while walking.
* **The "Calculated Preview" Sticky Bar:** As they type the current reading, a sticky footer at the bottom updates in real-time showing the total bill in a bold `#606C5A` font.

### **C. The Ledger Table**

* **Minimalist Rows:** Instead of heavy borders, use subtle color alternating (`#F3F0E8` and `#E6E4E0`).
* **Quick Actions:** Swipe left on a row to reveal "Mark as Paid," swipe right to "Share Receipt."



## 4. Professional UX Additions (What you might have missed)

### **1. "Ghost" Empty States**

When a landlord first signs up, don't show an empty screen. Use a Japandi-style illustration (minimalist plant or house line-art) with a clear button: *"Add your first unit to get started."*

### **2. Receipt "Share Card" Generation**

Instead of just sending text to Viber, the app should generate a **clean, aesthetic image card**. It looks more professional and acts as a "Social Proof" for your app.

* *Design:* Unit name, date, breakdown of fees, and a "Powered by RentPH" watermark at the bottom.

### **3. Low-Light Mode (Outdoor Utility)**

Landlords often check meters in dark hallways or under bright sun.

* **High Contrast Mode:** A toggle to switch text to `#000000` and backgrounds to pure white for better visibility in the Philippine sun.

### **4. Unit "Health" Indicators**

A small dot next to a unit:

* **Green:** Paid early.
* **Yellow:** Due in 3 days.
* **Red:** Overdue.



## 5. Layout Structure (Sitemap)

1. **Dashboard (`/`):** Overview + Unit List.
2. **Unit Detail (`/unit/:id`):** Full history, Tenant info, Meter settings.
3. **Add Reading (`/read`):** The 2-step wizard.
4. **Settings (`/settings`):** Global rates (kwh/cbm), Profile, Export Data.
