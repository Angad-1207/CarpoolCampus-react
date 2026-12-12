<div align="center">

# 🚗 CarpoolCampus

### Commute Together. Share the Ride. Split the Cost.

A student-focused carpooling platform designed for the **Chitkara University, Rajpura campus**.

[![Live Website](https://img.shields.io/badge/Live%20Website-Visit%20CarpoolCampus-8B0000?style=for-the-badge&logo=vercel&logoColor=white)](https://carpoolcampus-react.vercel.app)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)


</div>

---

## 📌 About the Project

**CarpoolCampus** is a campus-oriented ride-sharing web application created to make daily commuting to and from Chitkara University more convenient and economical. It brings student drivers and riders together on one platform, helping them discover available rides, share travel expenses, and manage their commute.

Students can publish one-way or round-trip rides, search by strict route direction and departure details, estimate fair fuel-split fares, reserve seats, save favourite rides, and manage their activity through a personal dashboard.

The project focuses on a practical campus commute scenario, with routes covering **Chandigarh, Mohali, Zirakpur, Panchkula, Patiala, Ambala, and Rajpura**.

> **Project scope:** This is an academic frontend demonstration. Application data is stored in the individual browser using `localStorage`; it is not connected to a shared production backend or database. Different browsers and devices do not share accounts, rides, or bookings.

## 🌐 Live Demo

**Website:** [https://carpoolcampus-react.vercel.app](https://carpoolcampus-react.vercel.app)

The application is deployed on **Vercel**. Open the live website to explore the interface and try the available frontend workflows.

**GitHub Repository:** [Angad-1207/CarpoolCampus-react](https://github.com/Angad-1207/CarpoolCampus-react)

## ✨ Key Features

### 🔎 Find a Ride
- **Strict directional route search:** Searching `Chitkara → Ambala` shows only rides travelling from campus to Ambala; `Ambala → Chitkara` shows only city-to-campus rides.
- **Round-trip (2-way) leg filtering:** Round-trip listings appear in both morning (`City → Chitkara`) and evening (`Chitkara → City`) searches with the matching departure/return time, without duplicating ride cards.
- Recognizes Chitkara campus aliases (*Chitkara University*, *Chitkara Rajpura Campus (NH-64)*, *Main Gate Rajpura*, *Le Corbusier*, *Picasso Block*, *Turing Block*) and specific city localities.
- Filter rides by trip type, morning/evening slot, travel date, city, vehicle, available seats, maximum fare, Ladies Only commute, offered rides, and saved rides.
- Sort results by earliest departure, lowest fare, or highest driver rating, with URL query synchronization (`from`, `to`, `date`, `saved`).

### 🚘 Offer a Ride & Embedded Fare Calculator
- Organized into two click-to-open accordion sections: **Offer a Ride** and **Fare Calculator**.
- Estimate a suggested per-seat fare using route distance, vehicle type (car or bike), one-way/round-trip selection, fuel price (default ₹105/L), and passenger sharing.
- Automatically transfer calculated fare values (trip type, city, origin, destination, vehicle, seats, and price) directly into the Offer Ride form.
- Publish one-way or round-trip listings with amenities and recurring weekday schedules.
- Edit or cancel your offered rides from the dashboard.

### 🎫 Booking Management
- Book available seats on listed rides.
- Cancel bookings and restore the corresponding seat availability automatically.
- View booking activity and ride details from the dashboard.
- **Privacy Phone Shield:** Driver contact details remain hidden while browsing and unlock only after a seat is booked.

### 📊 Personal Dashboard
- View an overview of ride and booking activity.
- Manage offered rides and booked rides.
- Review ride history, including completed and cancelled activity, with smart empty-state links to Find a Ride or Offer a Ride.
- Access favourite rides, saved rides, recurring schedules, and notifications.

### 👤 Home Page, Profile & Student Experience
- Home page features **About CarpoolCampus & 24x7 Campus Safety Directory**, popular routes, student reviews marquee, and FAQs.
- Sign-up validation for official `@chitkara.edu.in` email addresses.
- Manage profile and vehicle information, and add ratings and reviews.
- Opens in **light mode** by default, with a dark mode toggle remembered in `localStorage`.
- Responsive navigation, side drawer (with direct section navigation), modals, and toast notifications.

## 🧭 Application Pages

| Page | Route | Purpose |
|---|---|---|
| Home | `/#/` | Introduction, features, popular routes, About CarpoolCampus & Safety Directory, reviews, and FAQs |
| Find a Ride | `/#/find-ride` | Directional ride search, round-trip leg filtering, and filters |
| Offer a Ride | `/#/offer-ride` | Accordion layout with the Offer Ride form and embedded Fare Calculator |
| Dashboard | `/#/dashboard` | Manage bookings, offered rides, favourites, schedules, and history |
| Profile | `/#/profile` | View and update profile information |
| About | `/#/about` | Learn about CarpoolCampus |

The application uses **HashRouter**, so page navigation is represented by hash-based URLs.

## 🛠️ Technology Stack

| Technology | Usage |
|---|---|
| React 18 | Component-based user interface |
| JavaScript (ES Modules) | Application logic |
| React Router DOM 6 | Client-side page navigation (`HashRouter`) |
| Context API | Shared application state |
| HTML5 | Semantic application structure |
| CSS3 | Styling, Flexbox/Grid layouts, responsive design, and light/dark themes |
| Vite 5 | Development server and production build |
| Browser localStorage | Local persistence of application data |
| Vitest | Unit and integration test runner (83 tests) |
| React Testing Library | Component and interaction testing |
| Vercel | Website deployment |

## 🧠 Project Architecture

The codebase is organized by responsibility to keep the application maintainable and easy to understand.

```text
CarpoolCampus-GitHub/
│
├── public/
│   └── assets/                 # Static assets such as the project logo
│
├── src/
│   ├── components/             # Reusable UI components
│   │   ├── AboutSection.jsx    # Home page About & 24x7 Safety Directory
│   │   ├── AnnouncementBar.jsx
│   │   ├── FaqSection.jsx
│   │   ├── FareCalculator.jsx  # Standalone & embedded fare calculator
│   │   ├── Footer.jsx
│   │   ├── FormFields.jsx
│   │   ├── Navbar.jsx
│   │   ├── ReviewsMarquee.jsx
│   │   ├── RideCard.jsx
│   │   ├── SideDrawer.jsx
│   │   └── ToastContainer.jsx
│   │
│   ├── modals/                 # Application modal components
│   │   ├── AuthModals.jsx
│   │   ├── BookingModal.jsx
│   │   ├── ConfirmModal.jsx
│   │   ├── EditRideModal.jsx
│   │   ├── EditScheduleModal.jsx
│   │   ├── FareInfoModal.jsx
│   │   ├── ModalRoot.jsx
│   │   ├── RateModal.jsx
│   │   └── ReviewModal.jsx
│   │
│   ├── context/
│   │   └── AppContext.jsx      # Shared state and application actions
│   │
│   ├── data/
│   │   └── seedData.js         # Initial rides, reviews, FAQs, and constants
│   │
│   ├── hooks/                  # Reusable custom React hooks
│   │   ├── useAsync.js
│   │   ├── useDebounce.js
│   │   ├── useForm.js
│   │   └── useLocalStorage.js
│   │
│   ├── pages/                  # Page-level components
│   │   ├── AboutPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── FindRidePage.jsx
│   │   ├── HomePage.jsx
│   │   ├── NotFoundPage.jsx
│   │   ├── OfferRidePage.jsx
│   │   └── ProfilePage.jsx
│   │
│   ├── services/
│   │   └── api.js              # Data-access service layer
│   │
│   ├── styles/
│   │   └── main.css            # Global styles and themes
│   │
│   ├── tests/                  # Vitest and React Testing Library tests
│   │   ├── CarpoolCampus.test.jsx
│   │   └── setup.js
│   │
│   ├── utils/                  # Shared helpers, validation, and storage
│   │   ├── helpers.js
│   │   ├── rideSchema.js
│   │   ├── scroll.js
│   │   ├── storage.js
│   │   └── validation.js
│   │
│   ├── App.jsx                 # Main app layout and route definitions
│   └── main.jsx                # React application entry point
│
├── .env.example                # Example environment configuration
├── index.html
├── package.json
├── package-lock.json
├── vercel.json                 # Vercel build and SPA rewrite configuration
├── vite.config.js
└── README.md
```

## ⚙️ Run the Project Locally

### Prerequisites

Make sure the following are installed:

- [Node.js](https://nodejs.org/) (18 or later recommended)
- npm (included with Node.js)
- [Git](https://git-scm.com/) (to clone the repository)

### 1. Clone the repository

```bash
git clone https://github.com/Angad-1207/CarpoolCampus-react.git
```

### 2. Open the project folder

```bash
cd CarpoolCampus-react
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables (optional)

The project includes an `.env.example` file. You can create a local `.env` file if you want to customize the available settings.

```env
VITE_APP_NAME=CarpoolCampus
VITE_CAMPUS_NAME=Chitkara University, Punjab
VITE_FUEL_PRICE=105
```

The application has defaults for these settings, so environment configuration is not required for a basic local run.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite in your terminal (usually `http://localhost:5173`).

## 🧪 Run Tests

Run the test suite once (**83 passing tests**):

```bash
npm test
```

Run tests in watch mode while developing:

```bash
npm run test:watch
```

The test suite uses **Vitest** and **React Testing Library** to check utility functions, directional route matching, round-trip filtering, form validation, service operations, custom hooks, component rendering, Context state, and end-to-end workflows.

## 🏗️ Create a Production Build

Build the application:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

Vite generates the production-ready files in the `dist/` directory.

## ☁️ Deployment on Vercel

This repository includes a `vercel.json` configuration for deploying the Vite single-page application.

1. Push the project to your GitHub repository.
2. Sign in to [Vercel](https://vercel.com/) using your GitHub account.
3. Select **Add New → Project**.
4. Import `Angad-1207/CarpoolCampus-react`.
5. Keep the project root directory as the repository root.
6. Confirm the build settings:

   | Setting | Value |
   |---|---|
   | Framework Preset | Vite |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |
   | Install Command | `npm install` |

7. Deploy the project.

The included `vercel.json` rewrites application requests to `index.html`, allowing the single-page application to load correctly.

**Live deployment:** [carpoolcampus-react.vercel.app](https://carpoolcampus-react.vercel.app)

## 🔐 Data, Privacy & Demo Limitations

CarpoolCampus is currently a frontend academic demonstration, so please keep the following in mind:

- **Browser-local data:** Rides, bookings, user details, favourites, schedules, reviews, and preferences are persisted in browser storage.
- **No shared database:** Data created in one browser or device is not automatically available to another user.
- **Demo authentication:** The current client-side authentication flow is intended for demonstration, not production identity or access security.
- **No real transactions:** The fare calculator estimates cost sharing; the application does not process payments.
- **No live tracking:** Ride coordination is represented through the available frontend workflows; GPS tracking and live driver location are not provided.
- **Production readiness:** A real-world launch would require a secure backend, database, server-side authentication and authorization, input validation, and appropriate privacy and safety controls.

**Please do not use real passwords or sensitive personal information when trying the demo.**

## 🚀 Future Improvements

Potential next steps for evolving the project beyond its current frontend-demo scope:

- Connect a backend API and shared database.
- Implement secure server-side authentication and authorization.
- Add verified booking workflows across multiple users and devices.
- Introduce real-time ride updates and notifications.
- Add optional map-based route visualization.
- Improve production monitoring, accessibility, and automated deployment checks.

## 👥 Submitted By (Team Members)

| Name | Roll Number |
|---|---|
| **Amya Khanna** | `2510990279` |
| **Bavika Arora** | `2510991167` |
| **Jasmeet Kaur** | `2510991052` |
| **Angad Singh Walia** | `2510990376` |

## 👨‍💻 Project Information

| Detail | Information |
|---|---|
| Project Name | CarpoolCampus |
| Project Type | Campus Carpooling Web Application |
| Course | Front End Engineering-II (`25CSE0203`) |
| Programme & Semester | B.E. CSE, 3rd Semester (Batch 2025) |
| University | Chitkara University, Punjab |
| Repository | [CarpoolCampus-react](https://github.com/Angad-1207/CarpoolCampus-react) |
| Live Website | [carpoolcampus-react.vercel.app](https://carpoolcampus-react.vercel.app) |

## 🤝 Contributing

This repository is maintained as an academic project. Suggestions, bug reports, and improvements are welcome through GitHub Issues or Pull Requests.

1. Fork the repository.
2. Create a feature branch.
3. Make and test your changes.
4. Submit a Pull Request describing the update.

## 📄 License

No open-source license has currently been specified for this repository. Unless a license is added, the project remains subject to the default copyright rules.

---

<div align="center">

**Built with ❤️ for the Chitkara University community.**

### CarpoolCampus — Better Commutes, Together. 🚗

</div>
