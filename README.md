# CarpoolCampus

A campus carpooling web app built as a 3rd-semester Front End Engineering-II college project. Students can find rides, offer rides, calculate fares, manage bookings, and leave reviews.

Live link: add here

## Features

- Browse and search available campus rides
- Offer a new ride with route, seats, schedule, and fare details
- Book rides, manage upcoming bookings, and edit or cancel posted rides
- Fare calculator for comparing ride costs
- User authentication, profile management, ratings, and reviews
- Toast notifications, modals, FAQs, and responsive navigation drawer

## Tech Used

- **React 18** for building the UI
- **HashRouter** (`react-router-dom`) for client-side routing
- **Context API** (`src/context/AppContext.jsx`) for global state management
- **localStorage** accessed through `src/services/api.js` for persisting rides, users, bookings, and reviews
- **Vite** for development server and production builds
- **Vitest** with **70 tests** for unit and component testing

## Folder Structure

```text
CarpoolCampus-GitHub/
├── public/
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
├── package.json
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
