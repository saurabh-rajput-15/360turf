# The Arcade – Turf, Courts, Gear & Academy

A modern, high-conversion sports venue platform for **The Arcade**, featuring multi-court slot booking with real-time hold timers, equipment rentals, mock payments, downloadable match tickets, WhatsApp notification previews, and an integrated sports academy with coach attendance and progress logs.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The following architectural decisions have been aligned based on your feedback:
> - **Data Persistence & Backend**: Operating in rich interactive demo mode with persistent `localStorage` data and realistic seeds. Supabase/cloud integration will be plugged in later without UI rewrites.
> - **Visual Aesthetic**: Distinctive warm cream canvas (`#fffaf0`) paired with saturated retro-sports color blocks (Forest Teal, Hot Pink, Lavender, Warm Peach, and Ochre), geometric editorial badges, and fluid Motion transitions.
> - **Interactive Enhancements Included**:
>   1. Equipment rental add-ons during slot reservation (rackets, bats, balls, protective gear).
>   2. Printable and downloadable booking match pass and fee receipt with simulated QR code.
>   3. WhatsApp confirmation simulator with formatted text preview and direct `wa.me` share link.
>   4. Coach attendance tracking with student skill progress notes in the Academy admin.

---

## 1. Overview & Core Concept

**The Arcade** is a community sports destination featuring four premier facilities:
1. **360 Cricket Turf**: Floodlit 5-a-side pitch with box cricket netting (hourly slots up to 11 PM).
2. **Badminton Hall**: Indoor wooden sprung courts with tournament lighting.
3. **Pickleball Court**: Modern cushioned paddle court for doubles and casual singles.
4. **Bowling Machine**: High-precision cricket bowling machine in 30-minute automated sessions.

Additionally, **Healthy Sports Academy** operates professional training batches for children and adults in Cricket, Football, Basketball, Badminton, and Skating with batch enrollment, fee installments, attendance registers, and coach report cards.

---

## 2. User Experience & Visual Design

### Key User Flows

```
[Landing Page] ──► Browse Facilities / "Open Right Now" Quick Slots
       │
       ├──► [Facility & Slot Selector] ──► Choose Day (9-day window)
       │                                     └──► Pick Entry Time (Peak / Off-Peak badges)
       │                                           └──► Select Duration & Equipment Add-ons
       │                                                 └──► 10-Minute Hold & Phone Auth (OTP 1234)
       │                                                       └──► Mock Checkout (Full / 50% Deposit)
       │                                                             └──► Booking Confirmed Screen
       │                                                                   ├── Download / Print Pass
       │                                                                   └── WhatsApp Share Preview
       │
       ├──► [Healthy Sports Academy] ──► Select Sport & Batch ──► Student Enrolment Form ──► Fee Payment ──► Receipt
       │
       ├──► [My Bookings & Passes] ──► View Active Slots, Enrolments, Cancel with Dynamic Refund %
       │
       └──► [Venue Admin Console] ──► Revenue KPIs, Slot Blocker / Walk-in Booker, Coach Attendance & Student Notes
```

### Visual Identity & Theme
- **Canvas & Surfaces**:
  - Main Canvas: `#fffaf0` (editorial warm cream)
  - Soft Surface: `#faf5e8`
  - Elevated Cards: `#f5f0e0`
  - Strong Border & Dividers: `#ebe6d6` / `#e5e5e5`
  - Text: High-contrast ink `#0a0a0a` for headings; `#3a3a3a` for body; `#6a6a6a` for muted metadata.
- **Sport-Specific Accent Palette**:
  - Turf: Deep Forest Teal (`#1a3a3a`) with crisp white contrast.
  - Badminton: Vibrant Court Pink (`#ff4d8b`) with crisp white contrast.
  - Pickleball: Retro Lavender (`#b8a4ed`) with deep ink contrast.
  - Bowling Machine: Sunset Peach (`#ffb084`) with deep ink contrast.
  - Academy: Golden Ochre (`#e8b94a`) with deep ink contrast.
  - Availability Tags: Mint Fresh (`#a4d4c5`).
- **Hero Artwork**:
  - Distinctive pure-CSS layered geometric art depicting stylized floodlight terrain, ball trajectory, ochre sun, and floating live availability badges ("Today 7:00 PM · Free", "Peak 5–10 PM").
- **Motion & Micro-interactions**:
  - Smooth modal spring transitions via `motion/react`.
  - 10-minute hold live countdown bar with animated ticking state.
  - Ripple slot selection with price updates in sticky bottom summary bar.

---

## 3. Key Product Decisions & Trade-Offs

- **Client-Side Demo State with LocalStorage**:
  - *Decision*: Full-featured in-memory state engine mirrored to `localStorage`. Pre-seeded with realistic today/tomorrow bookings, closed maintenance windows, and academy student rosters.
  - *Why*: Allows instant testing of complete edge cases (slot conflicts, hold expiration, cancellation refund tiers, coach attendance) without needing remote API keys or network latency.
- **Dynamic Multi-Slot Duration Calculation**:
  - *Decision*: Choosing an entry time prompts a modal calculating consecutive available slots (e.g. 1 hr, 2 hr, 3 hr) with accurate off-peak vs peak rate blending.
- **Flexible Equipment Add-on System**:
  - *Decision*: Checkboxes for relevant gear (e.g. Yonex rackets for badminton, SS Kashmir willow bat for cricket) with per-item pricing cleanly itemized on the final receipt.
- **Cancellation Refund Policy Engine**:
  - *Decision*: Automated sliding refund formula based on lead time (>24 hrs = 100% refund, 6–24 hrs = 50% refund, <6 hrs = 0% refund), reflected directly in user UI and admin revenue ledger.

---

## 4. Technical Architecture & Data Strategy

### System & Component Hierarchy

```
┌────────────────────────────────────────────────────────────────────────┐
│                              app/page.tsx                              │
│                      (Active View Controller: S.view)                  │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │
    ┌───────────────────────────────┼──────────────────────────────┬───────────────────────────────┐
    ▼                               ▼                              ▼                               ▼
┌────────────────────────┐  ┌────────────────────────┐  ┌────────────────────────┐  ┌────────────────────────┐
│     LandingView        │  │      BookingFlow       │  │      AcademyView       │  │       AdminView        │
│ - Hero & Geometric Art │  │ - Facility Selector    │  │ - Sports Cards         │  │ - Revenue Stats KPI    │
│ - "Open Right Now" Row │  │ - 9-Day Date Chips     │  │ - Batch Seat Counters  │  │ - Slot Blocker &       │
│ - Sport Feature Cards  │  │ - Interactive Slot Grid│  │ - Enrolment Modal      │  │   Walk-in Cash Entry   │
│ - Pricing Breakdown    │  │ - Equipment Add-ons    │  │ - Payment & Receipt    │  │ - Coach Attendance &   │
│ - Academy Banner & How │  │ - 10-Min Hold Drawer   │  │                        │  │   Student Notes Panel  │
│ - Footer Navigation    │  │ - Mock Gateway & Phone │  │                        │  │ - Master Bookings Log  │
└────────────────────────┘  └───────────┬────────────┘  └────────────────────────┘  └────────────────────────┘
                                        │
                                        ▼
                        ┌────────────────────────────────┐
                        │      Interactive Modals        │
                        │ - Duration & End Time Modal    │
                        │ - Equipment Rental Selector    │
                        │ - OTP Login Simulation         │
                        │ - Mock UPI/Card Checkout Modal │
                        │ - Printable Match Pass / Ticket│
                        │ - WhatsApp Share Simulator     │
                        └────────────────────────────────┘
```

### State Store Structure (`arcade_store_v1`)

```typescript
interface ArcadeStore {
  userPhone: string | null;
  activeHold: {
    facilityId: string;
    dateIso: string;
    startMin: number;
    endMin: number;
    amount: number;
    equipment: EquipmentItem[];
    expiresAt: number;
  } | null;
  bookings: BookingRecord[];
  academyEnrolments: AcademyEnrolment[];
  coachNotes: Record<string, StudentNote[]>; // studentId -> notes[]
  attendanceRecords: Record<string, boolean>; // "date|studentId" -> isPresent
  blockedSlots: Record<string, boolean>; // "facility|date|min" -> isBlocked
}
```

### Verification & Testing Plan
- Test facility switching across Turf, Badminton, Pickleball, Bowling Machine.
- Test 9-day date chip navigation and dynamic peak/off-peak price calculation.
- Test equipment add-on selection, checkout hold timer, and mock payment confirmation.
- Test ticket pass generation and print preview.
- Test WhatsApp share text generator and copy/open link.
- Test admin controls: slot blocking, walk-in reservations, coach attendance toggles, and student feedback notes.
- Verify zero build/lint errors with `compile_applet` and `lint_applet`.
