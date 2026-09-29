# Multi-Organizer Event Management SaaS: The "Super Idea"

This document synthesizes the best aspects of event operations, sponsor CRM, and stall management into a unified blueprint for a multi-tenant Event SaaS platform.

## 1. Core Concept & Business Model
Instead of merely being a ticketing website, this platform is an **Operating System for Event Organizers**. 
* **Public/Attendees:** Free event discovery, RSVP, and ticket purchasing.
* **Organizers:** Pay for operational infrastructure (SaaS subscription + optional transaction fees).

### Subscription Tiers (Example)
* **Starter (Free/Low cost):** Basic event creation, ticketing, small events.
* **Pro:** Unlimited events, basic stall management, sponsor tiers, team seats.
* **Business/Enterprise:** Full Sponsor CRM, visual floor map builder, advanced analytics, white-labeling, custom roles.

## 2. Platform Architecture (Multi-Tenant)
Data must be strictly isolated by the organizer (tenant).
```text
Platform (Super Admin)
 │
 ├── Organizer A (Tenant)
 │    ├── Event 1
 │    │    ├── Attendees
 │    │    ├── Stalls & Vendors
 │    │    ├── Sponsors & Deliverables
 │    │    └── Staff
 │    └── Event 2
 │
 └── Organizer B (Tenant)
      └── Event 3
```
*Database implication:* Every core table (events, sponsors, stalls, attendees) must include an `organization_id` to enforce Row-Level Security (RLS) or application-level isolation.

## 3. Comprehensive Role-Based Access Control (RBAC)
### Platform Level
* **Super Admin:** Manages SaaS billing, approves organizers, global analytics.

### Organizer Level (Workspace)
* **Organization Owner:** Full control over billing, team, and all events.
* **Event Manager:** Manages specific events entirely.
* **Finance Manager:** Handles payouts, expenses, and invoices.
* **Sponsor Manager:** Focuses strictly on sponsor pipelines and deliverables.
* **Stall/Vendor Manager:** Manages venue maps, stall allocation, vendor approvals.
* **Check-in/Staff:** Mobile app access for scanning QR codes on the day of the event.

### External Entities (Portals)
* **Vendor:** Owns a stall, uploads assets, views setup times.
* **Sponsor:** Views fulfillment status, uploads logos/ads, downloads ROI reports.
* **Attendee:** Public user, views schedule, downloads tickets/certificates.

## 4. Key Modules

### A. Event Management & Ticketing
* Multi-tier tickets (Early Bird, VIP).
* Discount codes, capacity limits, waitlists.
* Automated certificate generation post-event.

### B. Stall & Vendor Management (The Venue OS)
Moving beyond "10 stalls left", this module acts as a digital venue manager.
* **Visual Floor Plan:** Drag-and-drop builder for stall placement.
* **Inventory & Categories:** Define stall sizes (6x6, 10x10), categories (Food, Tech, Retail), and packages (include electricity/wifi).
* **Vendor Flow:** Apply -> Approved -> Invoice Paid -> Select Stall on Map -> Upload Assets -> Check-in.
* **Statuses:** Available -> Reserved -> Payment Pending -> Booked -> Active.

### C. Sponsor CRM & Deliverables Tracker
Sponsorships are high-value and require relationship management.
* **CRM Pipeline:** Lead -> Proposal -> Negotiating -> Confirmed -> Contract Signed -> Paid.
* **Sponsor Tiers:** Title, Platinum, Gold, Media Partner.
* **Deliverables Tracker:** Automatically generate a checklist based on the tier (e.g., "Website Logo ✅", "Stage Mention ❌"). Avoids undelivered promises.
* **Asset Collection:** Sponsors log in to upload their logos, which automatically populate the event website based on their tier size.
* **Post-Event ROI Report:** Auto-generate footfall, impressions, and leads for the sponsor to encourage renewal.

### D. Finance & Operations
* Revenue tracking (Tickets + Stalls + Sponsorships).
* Expense tracking (Venue, Catering, Staff).
* Event P&L dashboard.
* Day-of operations: QR scanning, real-time attendance tracking, badge printing.

## 5. Development Roadmap (Phases)

Based on your current Next.js/Node frontend structure, here is the recommended path forward:

* **Phase 1 - Foundation:** Auth, Multi-tenancy (Organizations), basic Event CRUD, Public Event Pages.
* **Phase 2 - Ticketing:** Registration flow, QR codes, basic check-in, Stripe/Razorpay integration.
* **Phase 3 - Stalls MVP:** List-based stall inventory, vendor application forms, vendor payments.
* **Phase 4 - Sponsor CRM:** Sponsor tiers, pipelines, deliverables tracking checklist.
* **Phase 5 - Advanced Operations:** Visual floor plan builder, Staff RBAC, Auto-certificates.
* **Phase 6 - SaaS Billing:** Stripe Billing for Organizer subscriptions (Starter/Pro/Business).

## Next Steps for Your Project
Currently, your project (`frontend`, `packages/types`) has a modern monorepo-style foundation. 
1. **Define the Schema:** We should write out the Prisma/Drizzle schema defining the relationships between `Organization`, `User`, `Event`, `Ticket`, `Stall`, and `Sponsor`.
2. **Dashboard Wireframing:** Design the layout for the Organizer dashboard vs. the Vendor/Sponsor portals.
