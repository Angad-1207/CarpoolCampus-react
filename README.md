# CarpoolCampus (React + Vite)

**Front End Engineering-II (25CSE0203) — Semester 3 Project**  
Chitkara University Institute of Engineering & Technology, Punjab

CarpoolCampus is a peer-to-peer campus carpooling web application for Chitkara University students and faculty commuting along NH-64 (Chandigarh, Mohali, Panchkula, Zirakpur, Patiala, Ambala, and Rajpura). This project converts the original single-file HTML/CSS/JS application (`carpoolcampus (43).html`) into a modular **React 18 + Vite** application while preserving the exact original UI, colour scheme, animations, and functionality.

---

## Features Preserved

- **Verified University Access:** Login and Sign Up validate `@chitkara.edu.in` email addresses with password strength checking.
- **Find a Ride:** Multi-filter sidebar (Trip Type, Morning/Evening slot, Travel Date, City, Max Price slider with `−`/`+` steppers, Vehicle Category, Exact Seats Remaining, My Rides, Saved Rides, Ladies Only, Auto-hide full rides), search bar, and sorting.
- **Offer a Ride:** Trip type switching (auto-swaps origin/destination and time), live passenger card preview, fair-fare calculator suggestion, amenities, and recurring schedule generator (Daily, Weekdays, Weekends, Custom weekdays).
- **Dashboard:** 5-tab interface (Overview, My Bookings, Offered Rides with recurring series & occurrences, Ride History with spent/earned stats & rating modal, Favourite Rides).
- **Privacy Phone Shield:** Driver phone numbers unlock only after a seat is booked.
- **Carpool Fare Calculator:** Interactive calculator splitting fuel cost (`₹105/L`, `15 km/L` Car, `40 km/L` Bike) among driver + passengers.
- **Notifications, Dark Mode & Reviews:** In-app notification bell, persistent light/dark theme toggle, and student reviews marquee.

---

## Tech Stack

- **Frontend:** React 18, React Router (`HashRouter`), JSX, CSS3
- **Build Tool:** Vite 5 (with vendor chunk splitting)
- **Testing:** Vitest + React Testing Library (`@testing-library/react`, `jsdom`)
- **API & Persistence:** Async RESTful service abstraction (`src/services/api.js`) backed by browser `localStorage` (JSON) with custom hooks (`useAsync`, `useDebounce`, `useLocalStorage`)

---

## Project Structure

```text
carpool-campus-react/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
├── .gitignore
├── vercel.json
├── netlify.toml
├── README.md
├── CHO_and_Rubric_Concept_Mapping.md
├── Presentation_and_Viva_Guide.md
├── public/
│   └── assets/
│       └── logo.png
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── styles/
    │   └── main.css
    ├── data/
    │   └── seedData.js
    ├── utils/
    │   ├── helpers.js
    │   ├── rideSchema.js
    │   ├── scroll.js
    │   ├── storage.js
    │   ├── useForm.js
    │   └── validation.js
    ├── context/
    │   └── AppContext.jsx
    ├── hooks/
    │   ├── index.js
    │   ├── useAsync.js
    │   ├── useDebounce.js
    │   └── useLocalStorage.js
    ├── services/
    │   └── api.js
    ├── components/
    │   ├── AnnouncementBar.jsx
    │   ├── FaqSection.jsx
    │   ├── FareCalculator.jsx
    │   ├── Footer.jsx
    │   ├── FormFields.jsx
    │   ├── Navbar.jsx
    │   ├── ReviewsMarquee.jsx
    │   ├── RideCard.jsx
    │   ├── SideDrawer.jsx
    │   ├── ToastContainer.jsx
    │   └── modals/
    │       ├── AuthModals.jsx
    │       ├── BookingModal.jsx
    │       ├── ConfirmModal.jsx
    │       ├── EditRideModal.jsx
    │       ├── EditScheduleModal.jsx
    │       ├── FareInfoModal.jsx
    │       ├── ModalRoot.jsx
    │       ├── RateModal.jsx
    │       └── ReviewModal.jsx
    ├── pages/
    │   ├── AboutPage.jsx
    │   ├── DashboardPage.jsx
    │   ├── FindRidePage.jsx
    │   ├── HomePage.jsx
    │   ├── NotFoundPage.jsx
    │   ├── OfferRidePage.jsx
    │   └── ProfilePage.jsx
    └── tests/
        ├── setup.js
        └── CarpoolCampus.test.jsx
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

### 3. Run React Tests
```bash
npm test
```

### 4. Build for Production
```bash
npm run build
```
Preview the production build locally:
```bash
npm run preview
```

---

## Git & GitHub Workflow

```bash
git init
git add .
git commit -m "Initial React project"
git status
git log
```

---

## Deployment (Vercel / Netlify)

- **Vercel:** Connect your GitHub repository or run `npx vercel`. `vercel.json` is configured with build command `npm run build` and output directory `dist`.
- **Netlify:** Connect your GitHub repository or drag-and-drop the `dist/` folder. `netlify.toml` is configured with `command = "npm run build"` and `publish = "dist"`.
- **Environment Variables:** Copy `.env.example` to `.env` locally, or configure `VITE_APP_NAME`, `VITE_CAMPUS_NAME`, and `VITE_FUEL_PRICE` in your hosting dashboard.
