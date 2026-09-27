<div align="center">
  <div style="background: linear-gradient(to right, #2563eb, #4f46e5, #7c3aed); border-radius: 1rem; padding: 2rem; margin-bottom: 2rem;">
    <h1 style="color: white; font-size: 3rem; margin: 0;">Gatherly</h1>
    <p style="color: #e0e7ff; font-size: 1.2rem; margin-top: 0.5rem;">India's Fastest Growing Modern Event Platform</p>
  </div>
</div>


<div align="center">
  <h3>🔴 Live Demo: <a href="https://event-management-phi-bay.vercel.app/">event-management-phi-bay.vercel.app</a></h3>
</div>

Gatherly is a premium, full-stack event management platform built with modern web technologies. It provides a seamless experience for attendees to discover and book events, while empowering organizers and administrators with powerful dashboards, analytics, and ticketing tools.

---

## ✨ Features

### 🎫 For Attendees
- **Modern Explore Experience:** Browse events with a highly polished, glassmorphic UI.
- **Advanced Filtering:** Real-time filtering by category (Concerts, Conferences, Weddings, B2B), dynamic date ranges, and a fluid price slider.
- **Smart Micro-Interactions:** "Save for Later" wishlists stored securely, smooth page transitions, and interactive ticket carousels.
- **Social Proof / FOMO:** Live indicators showing how many people are attending and "Selling Fast" pulse tags when events hit 80% capacity.
- **Seamless Checkout:** (Coming Soon) UPI, Card, and Net Banking support in INR.

### 🏢 For Organizers
- **Event Management:** Create, edit, publish, and delete events through a stunning organizer dashboard.
- **Smart Ticketing:** Set up multiple ticket tiers, custom capacities, pricing, and virtual or physical venue details.
- **Real-Time Analytics:** Live tracking of ticket sales, revenue, and attendee metrics.
- **QR Check-in:** Built-in scanner tools for contactless event entry.

### 🛡️ For Administrators
- **Global Control:** Full overview of all organizers, payouts, system analytics, and user management.
- **Audit Logs:** Track platform activities and transactions.

---


## 📸 Platform Previews

### 🎟️ Attendee Experience
Explore events, filter by categories, and book tickets instantly.
![Attendee View](docs/screenshots/attendee.png)

### 📊 Organizer Studio
Powerful dashboards to track revenue, manage ticket sales, and view real-time analytics.
![Organizer Dashboard](docs/screenshots/organizer-dashboard.png)
![Organizer Analytics](docs/screenshots/organizer-analytics.png)

### ⚙️ Super Admin Control
Global bird's-eye view of all platform metrics, users, events, and categories.
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

---

## 🏗️ High-Level Architecture

Gatherly follows a decoupled, highly-scalable modern web architecture. To maintain security and operational integrity, the specific database schemas, payment gateway internals, and proprietary microservices are abstracted below.

```mermaid
graph TD
    Client["📱 Client\n(Browser / Mobile Web)"]
    Proxy["⚡ Next.js Proxy\n(Turbopack & Edge Cache)"]
    API["⚙️ Node.js Core API\n(Role-Based Access Control)"]
    DB[("🗄️ Primary Data Store")]
    Ext["💳 Payment & Comms\n(External Gateways)"]

    Client -->|HTTP/2 & WebSockets| Proxy
    Proxy -->|Sanitized REST Calls| API
    API -->|ORM Transactions| DB
    API -.->|Webhooks| Ext
    
    style Client fill:#f8fafc,stroke:#3b82f6,stroke-width:2px,color:#0f172a
    style Proxy fill:#eff6ff,stroke:#6366f1,stroke-width:2px,color:#0f172a
    style API fill:#eef2ff,stroke:#8b5cf6,stroke-width:2px,color:#0f172a
    style DB fill:#faf5ff,stroke:#d946ef,stroke-width:2px,color:#0f172a
    style Ext fill:#f1f5f9,stroke:#94a3b8,stroke-width:2px,stroke-dasharray: 5 5,color:#0f172a
```

### Flow Summary
1. **Presentation Layer:** The Next.js frontend delivers static assets and handles all client-side state, 3D animations, and glassmorphic UI elements.
2. **Proxy / Middleware:** All API requests pass through a secure Next.js proxy layer that handles initial request sanitation and routing.
3. **Core API:** The Node.js backend processes business logic, enforces role-based security (Admin vs Organizer vs Attendee), and manages real-time event analytics.
4. **Data & External:** The core API securely communicates with the primary data store and external gateways (e.g., payment processing) via decoupled channels.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** Next.js 16 (App Router & Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS (Premium Glassmorphism, 3D Transforms, Custom Keyframes)
- **State Management:** React Hooks & Context
- **Storage:** LocalStorage (for wishlists & preferences)

### Backend
- **Framework:** Node.js (Express / Fastify / NestJS)
- **Architecture:** RESTful API connected via Next.js Proxy
- **Authentication:** Role-Based Access Control (JWT / Cookie-based)

---

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Clone the repository
```bash
git clone https://github.com/your-username/gatherly.git
cd gatherly
```

### 2. Start the Backend API
```bash
cd backend
npm install
npm run dev
# The backend will start on http://localhost:3001
```

### 3. Start the Frontend Application
```bash
cd frontend
npm install
npm run dev
# The frontend will start on http://localhost:5174
```

---

## 📁 Project Structure

Gatherly is organized as a monorepo containing the frontend, backend, and shared packages:

```text
gatherly/
├── backend/               # Node.js / NestJS Core API
│   ├── prisma/            # Database schema & migrations
│   └── src/
│       ├── admin/         # Admin routes & controllers
│       ├── auth/          # Authentication & JWT logic
│       ├── events/        # Event management logic
│       ├── registrations/ # Ticketing & checkout logic
│       └── users/         # User profile management
├── frontend/              # Next.js 16 Application
│   ├── public/            # Static assets
│   └── src/
│       ├── app/           # App Router (Pages, Layouts, API proxy)
│       ├── components/    # Reusable React UI components
│       ├── hooks/         # Custom React hooks
│       ├── lib/           # Utility functions & API clients
│       └── types/         # Frontend TypeScript interfaces
└── packages/              # Shared Monorepo Packages
    └── types/             # Shared TypeScript types for API contracts
```

---

## 🎨 UI/UX Highlights

Gatherly was designed with a heavy focus on user experience and visual aesthetics:
- **3D Ticket Carousel:** The landing page features a fully custom, CSS-driven 3D sliding carousel that renders realistic event tickets with dynamic badges.
- **Glassmorphism:** Extensive use of `backdrop-blur`, semi-transparent gradients, and soft shadows to create a modern, iOS-like depth effect.
- **Dynamic Empty States:** Intelligent empty states that react to user searches (e.g., *"We are working hard to bring you the best 'Business' events"*).

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
