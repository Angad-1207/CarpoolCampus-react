# CarpoolCampus

A campus carpooling web application built exclusively for **Chitkara University, Punjab** students and faculty as a 3rd-semester **Front End Engineering-II** college project. Students can search directional campus commutes, offer one-way or round-trip rides, calculate fair fuel-split fares, book seats, and manage their rides and bookings.

## Live Links

- **Vercel**: https://carpoolcampus-react.vercel.app
- **Netlify**: https://carpoolcampus-react.netlify.app

## Features

- **Directional Route Search**: Search `City → Chitkara` (morning) or `Chitkara → City` (evening) across Chandigarh, Mohali, Zirakpur, Panchkula, Patiala, Ambala, and Rajpura, with support for campus aliases (e.g., *Chitkara University*, *Chitkara Rajpura Campus (NH-64)*, *Picasso Block*, *Le Corbusier*, *Turing Block*) and city localities.
- **Round-Trip (2-Way) Support**: Round-trip listings appear in both morning (`City → Chitkara`) and evening (`Chitkara → City`) searches with the matching leg's departure/return time.
- **Advanced Filtering & URL Sync**: Filter by trip type, morning/evening slot, date, city, max price, vehicle category, seats, saved rides, offered rides, and Ladies Only commute, with URL query parameter synchronization (`from`, `to`, `date`, `saved`).
- **Offer & Recurring Rides**: Post one-way or round-trip rides with suggested fuel-split pricing, amenities, and recurring weekday schedules.
- **Booking & Privacy Phone Shield**: Book seats, cancel bookings with automatic seat restoration, and keep driver phone numbers hidden until a seat is booked.
- **Fare Calculator**: Interactive calculator on the Home page to estimate fair per-seat fuel-split costs for cars and bikes.
- **Dashboard, Profile & Reviews**: Manage booked rides, offered rides, recurring schedules, favourites, driver ratings, and student reviews, plus light/dark theme toggle and toast notifications.

## Tech Stack

- **React 18** for building the component-based UI
- **React Router v6 (`HashRouter`)** for client-side routing
- **Context API** (`src/context/AppContext.jsx`) for global state management
- **localStorage** accessed through `src/services/api.js` for persisting rides, bookings, users, schedules, and reviews
- **Vite** for fast development and production builds
- **Vitest & React Testing Library** with **83 tests** covering utilities, directional search, validation, hooks, API services, Context state, and UI components
- **Vercel & Netlify** configured for SPA deployment (`vercel.json`, `netlify.toml`, `public/_redirects`)

## Folder Structure

```text
CarpoolCampus-GitHub/
├── public/
│   ├── assets/
│   └── _redirects
├── src/
│   ├── components/
│   │   ├── modals/
│   │   │   ├── AuthModals.jsx
│   │   │   ├── BookingModal.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── EditRideModal.jsx
│   │   │   ├── EditScheduleModal.jsx
│   │   │   ├── FareInfoModal.jsx
│   │   │   ├── ModalRoot.jsx
│   │   │   ├── RateModal.jsx
│   │   │   └── ReviewModal.jsx
│   │   ├── AnnouncementBar.jsx
│   │   ├── FaqSection.jsx
│   │   ├── FareCalculator.jsx
│   │   ├── Footer.jsx
│   │   ├── FormFields.jsx
│   │   ├── Navbar.jsx
│   │   ├── ReviewsMarquee.jsx
│   │   ├── RideCard.jsx
│   │   ├── SideDrawer.jsx
│   │   └── ToastContainer.jsx
│   ├── context/
│   │   └── AppContext.jsx
│   ├── data/
│   │   └── seedData.js
│   ├── hooks/
│   │   ├── useAsync.js
│   │   ├── useDebounce.js
│   │   ├── useForm.js
│   │   └── useLocalStorage.js
│   ├── pages/
│   │   ├── AboutPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── FindRidePage.jsx
│   │   ├── HomePage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── OfferRidePage.jsx
│   │   └── ProfilePage.jsx
│   ├── services/
│   │   └── api.js
│   ├── styles/
│   │   └── main.css
│   ├── tests/
│   │   ├── CarpoolCampus.test.jsx
│   │   └── setup.js
│   ├── utils/
│   │   ├── helpers.js
│   │   ├── rideSchema.js
│   │   ├── scroll.js
│   │   ├── storage.js
│   │   └── validation.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── netlify.toml
├── package.json
├── vercel.json
├── vite.config.js
└── README.md
```

## How to Run

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Run the test suite:
   ```bash
   npm test
   ```
4. Build for production:
   ```bash
   npm run build
   ```
